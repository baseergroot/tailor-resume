"use strict";

import { NormalizedJobSchema, type RawJob } from "@/lib/jobs/types";
import type { FetchJobsResult } from "@/lib/jobs/types";

const ARBEITNOW_TIMEOUT_MS = 8000;
const ARBEITNOW_URL = "https://www.arbeitnow.com/api/job-board-api";

export interface ArbeitnowJob extends RawJob {
  source: "arbeitnow";
}

export async function fetchJobs(): Promise<RawJob[]> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ARBEITNOW_TIMEOUT_MS);

    const response = await fetch(ARBEITNOW_URL, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      console.log(`[arbeitnow] API responded ${response.status}`);
      return [];
    }

    const data = await response.json();
    const jobs: RawJob[] = Array.isArray(data) ? data : [];

    return jobs
      .filter(
        (j: any) =>
          j.title && j.company && j.location && j.description && j.job_apply_link
      )
      .map(
        (j: any): RawJob => ({
          id: `${"arbeitnow"}${j.id || ""}`,
          source: "arbeitnow",
          title: j.title || "Unknown",
          company: j.company || "Unknown",
          location: j.location || "",
          description: j.description || "",
          applyUrl: j.job_apply_link || "",
          postedAt: j.posted_date ? new Date(j.posted_date).toISOString.toISOString() : null,
          remote: (j.description || "").toLowerCase().includes("remote"),
          attribution: { label: "Arbeitnow", url: ARBEITNOW_URL },
        })
      );
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      console.log("[arbeitnow] Request timed out after 8s");
    } else {
      console.log("[arbeitnow] Fetch error:", error instanceof Error ? error.message : error);
    }
    return [];
  }
}