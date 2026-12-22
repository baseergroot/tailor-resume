import { z } from "zod";

export interface RawJob {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  applyUrl: string;
  postedAt?: string | null;
  salary?: string | null;
  remote?: boolean;
  source: string;
  attribution?: { label: string; url: string };
}

export type FetchJobsResult = RawJob[];

export const RawJobSchema = z.object({
  id: z.string(),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  description: z.string(),
  apply_url: z.string(),
  posted_at: z.string().nullable().optional(),
  salary: z.string().nullable().optional(),
  remote: z.boolean().optional(),
  source: z.string(),
  attribution: z
    .object({
      label: z.string(),
      url: z.string().url(),
    })
    .optional(),
});

export type NormalizedJob = z.infer<typeof NormalizedJobSchema>;

export const NormalizedJobSchema = z.object({
  id: z.string(),
  source: z.string(),
  title: z.string(),
  company: z.string(),
  location: z.string(),
  remote: z.boolean().default(false),
  description: z.string(),
  applyUrl: z.string(),
  postedAt: z.date().nullable(),
  salary: z.string().nullable().optional(),
  attribution: z
    .object({
      label: z.string(),
      url: z.string().url(),
    })
    .optional(),
});

export type Job = NormalizedJob & {
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
};

export type Profile = {
  targetTitles: string[];
  skills: string[];
  seniority: "intern" | "junior" | "mid" | "senior";
  location: string | null;
  remotePreferred: boolean;
};

export type CacheEntry = {
  key: string;
  jobs: NormalizedJob[];
  fetchedAt: Date;
  source: string;
};

export type UserJobResults = {
  userId: string;
  resumeId: string;
  jobIds: string[];
  scores: Record<string, number>;
  fetchedAt: Date;
};

export const ProfileSchema = z.object({
  targetTitles: z.array(z.string()).max(4),
  skills: z.array(z.string()).max(25),
  seniority: z.enum(["intern", "junior", "mid", "senior"]),
  location: z.string().nullable(),
  remotePreferred: z.boolean(),
});

export const CacheEntrySchema = z.object({
  key: z.string(),
  jobs: z.array(NormalizedJobSchema),
  fetchedAt: z.date(),
  source: z.string(),
});

export const UserJobResultsSchema = z.object({
  userId: z.string(),
  resumeId: z.string(),
  jobIds: z.array(z.string()),
  scores: z.record(z.number()),
  fetchedAt: z.date(),
});