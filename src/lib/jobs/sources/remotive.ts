"use strict";

import { NormalizedJobSchema, type RawJob } from "@/lib/jobs/types";
import type { FetchJobsResult } from "@/lib/jobs/types";

const REMOTIVE_TIMEOUT_MS = 8000;
const REMOTIVE_URL = "https://remotive.com/api/remote-jobs";

let lastRemotiveFetch = 0;
const MIN_REMOTIVE_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours

export interface RemotiveJob extends RawJob {
  source: "remotive";
}

export async function fetchJobs(): Promise<RawJob[]> {
  const now = Date.now();

  // Enforce 6-hour minimum interval
  if (now - lastRemotiveFetch < MIN_REMOTIVE_INTERVAL_MS) {
    const waitTime = Math.ceil((MIN_REMOTIVE_INTERVAL_MS - (now - lastRemotiveFetch)) / 60000);
    console.log(`[remotive] Skipped: must wait ${waitTime} more minutes (6h cooldown)`);
    return [];
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REMOTIVE_TIMEOUT_MS);

    const response = await fetch(REMOTIVE_URL, {
      signal: controller.signal,
      // Cache for at least 6 hours on the client side
      // Cache-Control: max-age=21600
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      console.log(`[remotive] API responded ${response.status}`);
      return [];
    }

    const data = await response.json();
    const jobs: RawJob[] = Array.isArray(data) ? data : [];

    lastRemotiveFetch = Date.now();

    return jobs
      .filter(
        (j: any) =>
          j.title && j.company_name && j.description && j.tags
      )
      .map(
        (j: any): RawJob => ({
          id: `${"remotive"}${j.id || ""}`,
          source: "remotive",
          title: j.title || "Unknown",
          company: j.company_name || "Unknown",
          location: j.location || "",
          description: j.description || "",
          applyUrl: j.url || "",
          postedAt: j.published_at ? new Date(j.published_at).toISOString.toISOString() : null,
          remote: j.tags?.includes("Remote") || (j.description || "").toLowerCase().includes("remote"),
          attribution: { label: "Remotive", url: REMOTIVE_URL },
        })
      );
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      console.log("[remotive] Request timed out after 8s");
    } else {
      console.log("[remotive] Fetch error:", error instanceof Error ? error.message : error);
    }
    return [];
  }
}