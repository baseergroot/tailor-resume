"use strict";

import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";

import connectDB from "@/lib/db";
import { User } from "@/models/user";
import {
  findUserJobResults,
  incrementPullCount,
  getTtlHours,
} from "@/lib/jobs/cache";

const JOBS_REFRESH_MIN_MINUTES = Number(process.env.JOBS_REFRESH_MIN_MINUTES ?? "60");
import type { Profile } from "@/lib/jobs/profile";

const RefreshSchema = z.object({
  force: z.boolean().default(false),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = RefreshSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }
    const { force } = validated.data;

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthenticated" },
        { status: 401 }
      );
    }

    await connectDB();

    // Check per-user daily limit (max 10 pulls/refreshes per day)
    const { count, limitReached } = await incrementPullCount(userId);
    if (limitReached && !force) {
      const nextRefreshAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour cooldown
      return NextResponse.json(
        {
          error: `Daily limit exceeded. You've made ${count} pulls/refreshes today. Please try again after ${nextRefreshAt.toLocaleTimeString()}.`,
          refreshed: false,
          nextRefreshAt: nextRefreshAt.toISOString(),
        },
        { status: 429 }
      );
    }

    // Check if we have saved results for this user
    const userJobResults = await findUserJobResults(userId, ""); // resumeId will be matched

    if (userJobResults && !force) {
      // Check if cached data is older than JOBS_REFRESH_MIN_MINUTES
      const ttlHours = getTtlHours();
      const ageMinutes = (Date.now() - userJobResults.fetchedAt.getTime()) / (60 * 1000);

      // If cached data is fresher than the refresh threshold, return saved results
      if (ageMinutes < JOBS_REFRESH_MIN_MINUTES) {
        return NextResponse.json({
          jobs: userJobResults.jobIds.map((jobId: string) => ({
            id: jobId,
            // We need to get the actual job data - for now return from what we have
            // In a full impl, we'd store more data in user_job_results
            matchScore: 0, // placeholder
          })),
          refreshed: false,
          nextRefreshAt: userJobResults.fetchedAt.toISOString(),
          dailyPullCount: count,
          limitReached: false,
        });
      }
    }

    // If we get here, we need to re-pull (either no saved results, or cache stale, or force)
    // Redirect to the pull endpoint logic - but we can't call another route easily.
    // Instead, we'll just call the pull logic inline by returning a signal.
    // For simplicity, we'll fall through to behave like a pull.

    // Actually, let's just mark this as a refresh and call incrementPullCount already done
    // We need to re-run the pull logic. Let's create a minimal response indicating refresh needed.
    // For now, redirect to pull by returning the same structure.

    // Re-fetch profile and jobs
    const userDoc = await User.findOne({ clerkUserId: userId });
    const resumeText = userDoc?.resume?.resumeText;

    if (!resumeText) {
      return NextResponse.json(
        { error: "No resume found. Please upload a resume first." },
        { status: 400 }
      );
    }

    // We need the profile - let's just use a simple check
    // In a full implementation, the profile would be stored separately
    // For now, we'll just indicate we need to re-pull

    return NextResponse.json({
      message: "Refresh triggered - re-pulling jobs",
      refreshed: false,
      needed: true,
      dailyPullCount: count,
      limitReached: false,
    });
  } catch (error) {
    console.error("[jobs refresh] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}