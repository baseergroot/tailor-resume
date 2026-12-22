"use strict";

import { NormalizedJobSchema, type RawJob } from "@/lib/jobs/types";
import type { FetchJobsResult } from "@/lib/jobs/types";

const ADZUNA_TIMEOUT_MS = 8000;
const ADZUNA_BASE = "https://api.adzuna.com/v1/api/jobs";

export interface AdzunaJob extends RawJob {
  source: "adzuna";
}

export async function fetchJobs(query: string): Promise<RawJob[]> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;

  if (!appId || !appKey) {
    console.log("[adzuna] Skipped: missing ADZUNA_APP_ID or ADZUNA_APP_KEY");
    return [];
  }

  const url = new URL(`${ADZUNA_BASE}/us/search/1`);
  url.searchParams.set("app_id", appId);
  url.searchParams.set("app_key", appKey);
  url.searchParams.set("what", query);
  url.searchParams.set("where", "United States");
  url.searchParams.set("results_per_page", "50");

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ADZUNA_TIMEOUT_MS);

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      console.log(`[adzuna] API responded ${response.status}`);
      return [];
    }

    const data = await response.json();
    const results = data.results ?? [];

    const jobs: RawJob[] = results
      .filter((r: any) => r.title && r.company && r.description && r.redirect_url)
      .map((r: any) => {
        const id = r.id || r.identifier || "";
        const location = r.location || "";
        const remote = r.location_type === "remote" || r.description.toLowerCase().includes("remote");
        return {
          id: `${"adzuna"}${id}`,
          source: "adzuna",
          title: r.title,
          company: r.company,
          location,
          description: r.description || "",
          applyUrl: r.redirect_url || "",
          postedAt: r.created_at ? new Date(r.created_at).toISOString() : null,
          remote,
          attribution: { label: "Adzuna", url: url.toString() },
        };
      });

    return jobs;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      console.log("[adzuna] Request timed out after 8s");
    } else {
      console.log("[adzuna] Fetch error:", error instanceof Error ? error.message : error);
    }
    return [];
  }
}