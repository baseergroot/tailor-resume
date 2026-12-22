"use strict";

import { NormalizedJobSchema, type RawJob, type NormalizedJob, type Profile } from "./types";

/**
 * Normalize a RawJob from any source into a NormalizedJob.
 * Strips HTML from description, ensures all required fields are present.
 */
export function normalizeJob(raw: RawJob): NormalizedJob {
  // Strip HTML from description safely (simple tag removal)
  const stripHtml = (html: string) => html.replace(/<[^>]*>/g, "").trim();

  const remote = raw.remote ?? false;

  // Convert postedAt to Date object if it's a string, otherwise use as-is
  const postedAtDate = raw.postedAt
    ? typeof raw.postedAt === "string"
      ? new Date(raw.postedAt)
      : raw.postedAt
    : null;

  return {
    id: raw.id || "",
    source: raw.source,
    title: raw.title,
    company: raw.company,
    location: raw.location,
    remote,
    description: stripHtml(raw.description),
    applyUrl: raw.applyUrl,
    postedAt: postedAtDate,
    salary: raw.salary ?? undefined,
    attribution: raw.attribution ?? { label: raw.source, url: "" },
  };
}

function titleMatchScore(jobTitle: string, targetTitles: string[]): number {
  if (!targetTitles.length || !jobTitle) return 0;

  const jobLower = jobLowerCase(jobTitle);
  for (const target of targetTitles) {
    const targetLower = target.toLowerCase();
    if (jobLower.includes(targetLower) || targetLower.includes(jobLower)) {
      return 25; // good match
    }
  }

  // partial token overlap
  const jobTokens = jobLower.split(/\s+/);
  let matches = 0;
  for (const token of jobTokens) {
    if (token.length > 3) {
      for (const target of targetTitles) {
        const targetLower = target.toLowerCase();
        if (targetLower.includes(token) || token.includes(targetLower)) {
          matches++;
          break;
        }
      }
    }
  }
  if (matches > 0) return Math.min(20, matches * 5);
  return 0;
}

export function normalise(s: string): string {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

function jobLowerCase(s: string): string {
  return normalise(s);
}

function skillsOverlapScore(
  jobDescription: string,
  profileSkills: string[]
): { score: number; found: string[]; missing: string[] } {
  if (!jobDescription || !profileSkills.length) {
    return { score: 0, found: [], missing: [...profileSkills] };
  }

  const jobLower = jobDescription.toLowerCase();
  const found: string[] = [];
  const missing: string[] = [];

  for (const skill of profileSkills) {
    const skillLower = skill.toLowerCase();
    if (jobLower.includes(skillLower)) {
      found.push(skill);
    } else {
      missing.push(skill);
    }
  }

  // Score based on fraction of profile skills found
  const total = profileSkills.length || 1;
  const foundCount = found.length;
  const baseScore = (foundCount / total) * 100;

  // Cap at 80 for skills-only match (leave room for title/seniority/location)
  return {
    score: Math.min(80, baseScore),
    found,
    missing,
  };
}

function seniorityFitScore(
  jobSeniority?: string,
  profileSeniority: "intern" | "junior" | "mid" | "senior" = "mid"
): number {
  if (!jobSeniority) return 5; // neutral if not specified

  const jobMap: Record<string, number> = {
    intern: 1,
    junior: 2,
    mid: 3,
    senior: 4,
  };

  const jobLevel = (jobSeniority.toLowerCase().match(/\b(intern|junior|mid|senior)\b/) || [])[1]
    .toLowerCase();

  if (!jobLevel) return 5;

  const jobNum = jobMap[jobLevel] ?? 3;
  const profNum = jobMap[profileSeniority] ?? 3;

  // If job level >= profile level, give higher score
  if (jobNum >= profNum) return 10;
  return 5;
}

function locationFitScore(
  jobLocation: string,
  profileLocation: string | null,
  remotePreferred: boolean
): number {
  if (!jobLocation && !profileLocation) return 10; // both unknown, neutral
  if (remotePreferred && jobLocation === null) return 8; // remote-friendly

  if (!jobLocation || !profileLocation) return 2;

  const jobLocLower = jobLocation.toLowerCase();
  const profLocLower = profileLocation.toLowerCase();

  // Exact match
  if (jobLocLower === profLocLower) return 10;
  // Substring match (e.g. profile has "San Francisco", job has "San Francisco, CA")
  if (profLocLower.includes(jobLocLower) || jobLocLower.includes(profLocLower))
    return 7;
  return 3;
}

export function deduplicateJobs(jobs: NormalizedJob[]): NormalizedJob[] {
  const seen = new Set<string>();
  const result: NormalizedJob[] = [];

  for (const job of jobs) {
    const key = `${normalise(job.title)}|${normalise(job.company)}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(job);
    }
  }

  return result;
}

export function scoreJobs(
  jobs: NormalizedJob[],
  profile: Profile
): { job: NormalizedJob; score: number; matchedSkills: string[]; missingSkills: string[] }[] {
  // First dedupe
  const deduped = deduplicateJobs(jobs);

  const scores: {
    job: NormalizedJob;
    score: number;
    matchedSkills: string[];
    missingSkills: string[];
  }[] = [];

  for (const job of deduped) {
    // Skills overlap
    const { score: skillScore, found: foundSkills, missing: missingSkills } =
      skillsOverlapScore(job.description, profile.skills);

    // Title match
    const titleScore = titleMatchScore(job.title, profile.targetTitles);

    // Seniority fit
    const seniorityScore = seniorityFitScore(
      job.salary ? undefined : undefined,
      profile.seniority
    );
    // Note: we don't have explicit seniority in the job from sources,
    // so we skip seniority-based scoring or infer from title

    // Location fit
    const locationScore = locationFitScore(
      job.location,
      profile.location,
      profile.remotePreferred
    );

    // Weighted total: skills (50%) + title (25%) + location (25%)
    const totalScore = Math.round(
      skillScore * 0.5 + titleScore * 0.25 + locationScore * 0.25 + seniorityScore * 0.05
    );

    scores.push({
      job,
      score: totalScore,
      matchedSkills: foundSkills,
      missingSkills,
    });
  }

  // Sort by score descending
  scores.sort((a, b) => b.score - a.score);

  // Return top 30
  return scores.slice(0, 30);
}