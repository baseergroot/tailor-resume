"use strict";

import { NormalizedJobSchema, type RawJob } from "@/lib/jobs/types";
import type { FetchJobsResult } from "@/lib/jobs/types";

const JOOBLE_TIMEOUT_MS = 8000;

export interface JoobleJob extends RawJob {
  source: "jooble";
}

export async function fetchJobs(keywords: string, location: string = "United States"): Promise<RawJob[]> {
  const apiKey = process.env.JOOBLE_API_KEY;

  if (!apiKey) {
    console.log("[jooble] Skipped: missing JOOBLE_API_KEY");
    return [];
  }

  const body = JSON.stringify({ keywords, location });

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), JOOBLE_TIMEOUT_MS);

    const response = await fetch(`https://jooble.org/api/${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      console.log(`[jooble] API responded ${response.status}`);
      return [];
    }

    const data = await response.json();
    const jobs: RawJob[] = Array.isArray(data) ? data : [];

    return jobs
      .filter(
        (j: any) =>
          j.title && j.company && j.description && j.link
      )
      .map(
        (j: any): RawJob => ({
          id: `${"jooble"}${j.id || ""}`,
          source: "jooble",
          title: j.title || "Unknown",
          company: j.company || "Unknown",
          location: j.location || "",
          description: j.description || "",
          applyUrl: j.link || "",
          postedAt: j.date ? new Date(j.date) : null,
          remote: (j.description || "").toLowerCase().includes("remote"),
          attribution: { label: "Jooble", url: `https://jooble.org/api/${apiKey}` },
        })
      );
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      console.log("[jooble] Request timed out after 8s");
    } else {
      console.log("[jooble] Fetch error:", error instanceof Error ? error.message : error);
    }
    return [];
  }
}