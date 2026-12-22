"use strict";

import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { google } from "@ai-sdk/google";
import { Output } from "ai";

import connectDB from "@/lib/db";
import { User } from "@/models/user";
import {
  findCacheEntry,
  upsertCacheEntry,
  findUserJobResults,
  upsertUserJobResults,
  incrementPullCount,
  getTtlHours,
} from "@/lib/jobs/cache";
import { ensureProfileExists } from "@/lib/jobs/profile";
import { fetchAllSources, type RawJob } from "@/lib/jobs/fetchAll";
import { normalise, deduplicateJobs, scoreJobs, normalizeJob } from "@/lib/jobs/match";
import type { NormalizedJob, Profile } from "@/lib/jobs/types";

const PullSchema = z.object({
  force: z.boolean().default(false),
});

const JOBS_REFRESH_MIN_MINUTES = Number(process.env.JOBS_REFRESH_MIN_MINUTES ?? "60");

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validated = PullSchema.safeParse(body);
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
          error: `Daily limit exceeded. You've made ${count} pulls today. Please try again after ${nextRefreshAt.toLocaleTimeString()}.`,
          refreshed: false,
          nextRefreshAt: nextRefreshAt.toISOString(),
        },
        { status: 429 }
      );
    }

    // Ensure profile exists and get it
    const userDoc = await User.findOne({ clerkUserId: userId });
    const resumeText = userDoc?.resume?.resumeText;

    if (!resumeText) {
      return NextResponse.json(
        { error: "No resume found. Please upload a resume first." },
        { status: 400 }
      );
    }

    const profile: Profile = await ensureProfileExists(userId, resumeText);

    // Fetch from all sources (never throws; each source returns [] on failure)
    const allRawJobs: RawJob[] = await fetchAllSources();

    // Normalize jobs and apply cache
    const normalizedJobs: NormalizedJob[] = [];
    const cacheMissSources: Set<string> = new Set();

    for (const rawJob of allRawJobs) {
      // Build cache key: "{source}|{title}|{location}|{remote}"
      const cacheKey = normaliseCacheKey(
        rawJob.source,
        rawJob.title,
        rawJob.location,
        rawJob.remote ?? false
      );

      // Check cache first
      const cached = await findCacheEntry(cacheKey);

      if (cached && !force) {
        const ageHours = (Date.now() - cached.fetchedAt.getTime()) / (1000 * 60 * 60);
        const ttlHours = await getTtlHours();

        if (ageHours < ttlHours) {
          // Use cached job - but need to ensure it's normalized
          normalizedJobs.push(...cached.jobs);
          cacheMissSources.delete(rawJob.source);
          continue;
        }
      }

      // Not cached or stale - normalize and cache
      const normalized = normalizeJob(rawJob);
      normalizedJobs.push(normalized);

      // Store in cache (single job per key for simplicity; upsert will overwrite)
      await upsertCacheEntry({
        key: cacheKey,
        jobs: [normalized],
        fetchedAt: new Date(),
        source: rawJob.source,
      });

      cacheMissSources.add(rawJob.source);
    }

    // Dedupe by normalized title+company
    const deduped = deduplicateJobs(normalizedJobs);

    // Score jobs against profile
    const scored = scoreJobs(deduped, profile);

    // Save user results
    const jobIdToScore: Record<string, number> = {};
    const jobIdSet: string[] = [];

    for (const { job, score, matchedSkills, missingSkills } of scored) {
      const jobId = job.id;
      jobIdToScore[jobId] = score;
      jobIdSet.push(jobId);

      // Also ensure the job is cached
      const cacheKey = normaliseCacheKey(job.source, job.title, job.location, job.remote ?? false);
      await upsertCacheEntry({
        key: cacheKey,
        jobs: [job],
        fetchedAt: new Date(),
        source: job.source,
      });
    }

    const resumeId = userDoc?._id?.toString() || "";

    await upsertUserJobResults({
      userId,
      resumeId,
      jobIds: jobIdSet,
      scores: jobIdToScore,
      fetchedAt: new Date(),
    });

    return NextResponse.json({
      jobs: scored.map(({ job, score, matchedSkills, missingSkills }) => ({
        ...job,
        matchScore: score,
        matchedSkills,
        missingSkills,
        source: job.source,
      })),
      refreshed: true,
      dailyPullCount: count,
      limitReached,
    });
  } catch (error) {
    console.error("[jobs pull] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}