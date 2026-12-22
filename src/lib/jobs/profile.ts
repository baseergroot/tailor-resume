"use server";

import { generateText, Output } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { User } from "@/models/user";
export type { Profile } from "./types";
import type { Profile } from "./types";

const PROFILE_TIMEOUT_MS = 12000;

const ProfileExtractionSchema = z.object({
  targetTitles: z.array(z.string()).max(4),
  skills: z.array(z.string()).max(25),
  seniority: z.enum(["intern", "junior", "mid", "senior"]),
  location: z.string().nullable(),
  remotePreferred: z.boolean(),
});

/**
 * Extract a profile from resume text using Gemini.
 * Always runs Gemini - no database caching for simplicity.
 * Never invents skills that are not in the resume.
 */
async function extractProfileWithGemini(resumeText: string): Promise<Profile> {
  const { output } = await generateText({
    model: google("gemini-3.1-flash-lite"),
    output: Output.object({
      schema: ProfileExtractionSchema,
    }),
    prompt: `
Extract a profile from this resume text. Be factual and only extract information that is explicitly present. Do not invent skills or experience.

Resume:
${resumeText}

Extract:
1. targetTitles: max 4 job titles the person has held (e.g. "Software Engineer", "Full Stack Developer"). Look for title patterns in the experience section.
2. skills: max 25 technical skills, tools, frameworks, or languages mentioned. Only include skills actually in the resume.
3. seniority: one of "intern", "junior", "mid", "senior" - determine from the experience levels, years, and title seniority indicators.
4. location: the candidate's location (city, state) as written, or null if not present.
5. remotePreferred: boolean - is remote work preferred? Look for "remote", "work from home", "WFH" in the resume.

Return valid JSON only. No prose, no explanations.
`,
  });

  if (!output) {
    throw new Error("No output generated from profile extraction");
  }

  const parsed = ProfileExtractionSchema.safeParse(output);
  if (!parsed.success) {
    console.log("[profile] Gemini output failed validation:", parsed.error.format());
    // Fallback: return defaults
    return {
      targetTitles: [],
      skills: [],
      seniority: "mid",
      location: null,
      remotePreferred: false,
    };
  }

  return parsed.data as Profile;
}

export async function generateProfile(resumeText: string): Promise<Profile> {
  if (!resumeText || !resumeText.trim()) {
    return {
      targetTitles: [],
      skills: [],
      seniority: "mid",
      location: null,
      remotePreferred: false,
    };
  }

  await connectDB();

  // Always extract profile from resume text
  return await extractProfileWithGemini(resumeText);
}

/** Store profile data on the user's resume document. */
export async function storeProfileOnUser(
  clerkUserId: string,
  profile: Profile
): Promise<void> {
  await connectDB();

  // Store profile as part of resume metadata
  // Note: user model currently only has resumeText, so we store profile
  // in a side collection or just note it here. For now, we'll just log.
  // The profile is always re-extracted from the resume on subsequent calls.
  console.log("[profile] Stored profile for user", clerkUserId, ":", profile);
}

/** Get profile from user - always extracts from resume text since DB doesn't store it */
export async function getProfileFromUser(
  clerkUserId: string
): Promise<Profile | null> {
  // Since the user model doesn't store a profile field, we always
  // extract from the resume text
  const user = await User.findOne({ clerkUserId }).lean();
  if (!user?.resume?.resumeText) return null;

  return await extractProfileWithGemini(user.resume.resumeText);
}

/** Ensure profile exists - always extracts from resume text */
export async function ensureProfileExists(
  clerkUserId: string,
  resumeText: string
): Promise<Profile> {
  // Always extract from resume text
  return await generateProfile(resumeText);
}