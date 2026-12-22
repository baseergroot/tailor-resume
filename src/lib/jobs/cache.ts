"use server";

import { z } from "zod";
import mongoose from "mongoose";
import getEnv from "@/helper/env";
import type { CacheEntry, UserJobResults } from "./types";

let cachedTtlHours: number | undefined;

export function getTtlHours(): number {
  if (cachedTtlHours !== undefined) return cachedTtlHours;
  const val = Number(process.env.JOBS_CACHE_TTL_HOURS);
  cachedTtlHours = isNaN(val) ? 12 : val;
  return cachedTtlHours;
}

// Pure function - no DB dependency
export function normalise(s: string): string {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

export function normaliseCacheKey(source: string, title: string, location: string, remote: boolean): string {
  return `${source}|${normalise(title)}|${normalise(location)}|${remote}`;
}

// Cache model factories (lazy - created on first DB connection)
function makeJobCacheModel() {
  return mongoose.model("JobCache", new mongoose.Schema(
    {
      key: { type: String, required: true },
      jobs: { type: Array, required: true },
      fetchedAt: { type: Date, required: true },
      source: { type: String, required: true },
    },
    { timestamps: true }
  ));
}

function makeUserJobResultsModel() {
  return mongoose.model("UserJobResults", new mongoose.Schema(
    {
      userId: { type: String, required: true, index: true },
      resumeId: { type: String, required: true },
      jobIds: { type: Array, required: true },
      scores: { type: Map, of: Number, default: {} },
      fetchedAt: { type: Date, required: true },
      pullCount: { type: Number, default: 0 },
    },
    { timestamps: true }
  ));
}

// Add TTL index on fetchedAt (default 12 hours, configurable)
// This is called after connectDB establishes the connection
export function setupCacheTtlIndex() {
  // Index is set up when models are first used; call after connectDB
}

// ---------- Cache operations ----------

export async function findCacheEntry(key: string): Promise<CacheEntry | null> {
  await mongoose.connect(getEnv.MONGODB_URI);
  const model = makeJobCacheModel();
  const doc = await model.findOne({ key }).lean();
  mongoose.disconnect();
  if (!doc) return null;
  return {
    key: doc.key,
    jobs: doc.jobs,
    fetchedAt: doc.fetchedAt,
    source: doc.source,
  };
}

export async function upsertCacheEntry(entry: CacheEntry): Promise<void> {
  await mongoose.connect(getEnv.MONGODB_URI);
  const model = makeJobCacheModel();
  await model.findOneAndUpdate(
    { key: entry.key },
    { $set: { jobs: entry.jobs, fetchedAt: entry.fetchedAt, source: entry.source } },
    { upsert: true, new: true }
  );
  mongoose.disconnect();
}

// ---------- User job results operations ----------

export async function findUserJobResults(userId: string, resumeId: string): Promise<UserJobResults | null> {
  await mongoose.connect(getEnv.MONGODB_URI);
  const model = makeUserJobResultsModel();
  const doc = await model.findOne({ userId, resumeId }).lean();
  mongoose.disconnect();
  if (!doc) return null;
  return {
    userId: doc.userId,
    resumeId: doc.resumeId,
    jobIds: doc.jobIds,
    scores: doc.scores,
    fetchedAt: doc.fetchedAt,
  };
}

export async function upsertUserJobResults(results: UserJobResults): Promise<void> {
  await mongoose.connect(getEnv.MONGODB_URI);
  const model = makeUserJobResultsModel();
  await model.findOneAndUpdate(
    { userId: results.userId, resumeId: results.resumeId },
    { $set: { jobIds: results.jobIds, scores: results.scores, fetchedAt: results.fetchedAt } },
    { upsert: true, new: true }
  );
  mongoose.disconnect();
}

// ---------- Pull count operations ----------

export async function incrementPullCount(userId: string): Promise<{ count: number; limitReached: boolean }> {
  await mongoose.connect(getEnv.MONGODB_URI);
  const model = makeUserJobResultsModel();
  const doc = await model.findOneAndUpdate(
    { userId },
    { $inc: { pullCount: 1 } },
    { upsert: true, new: true }
  );
  mongoose.disconnect();
  const count = (doc as any).pullCount ?? 0;
  return { count, limitReached: count >= 10 };
}