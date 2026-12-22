"use strict";

import { fetchJobs as fetchAdzuna } from "./sources/adzuna";
import { fetchJobs as fetchJooble } from "./sources/jooble";
import { fetchJobs as fetchRemotive } from "./sources/remotive";
import { fetchJobs as fetchArbeitnow } from "./sources/arbeitnow";
import { fetchJobs as fetchAts } from "./sources/ats";
import type { RawJob } from "./types";

/**
 * RawJob - a job as returned by any source adapter,
 * before normalization. Every adapter must set the `source` field.
 */
export type { RawJob };

/**
 * Call all 5 job sources with Promise.allSettled so one failure
 * never blocks the others. Each source already sets `source` on its
 * returned jobs.
 */
export async function fetchAllSources(): Promise<RawJob[]> {
  const sourcePromises = [
    fetchAdzuna(""),
    fetchJooble("", "United States"),
    fetchRemotive(),
    fetchArbeitnow(),
    fetchAts(),
  ];

  const results = await Promise.allSettled(sourcePromises);
  const allRawJobs: RawJob[] = [];

  for (const result of results) {
    if (result.status === "fulfilled") {
      const jobs = result.value ?? [];
      allRawJobs.push(...jobs);
    } else {
      console.log("[jobs fetch] Source error:", result.reason);
      // don't push anything for this source
    }
  }

  return allRawJobs;
}