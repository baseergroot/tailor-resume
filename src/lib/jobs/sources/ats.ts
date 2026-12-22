"use strict";

import { NormalizedJobSchema, type RawJob } from "@/lib/jobs/types";
import type { FetchJobsResult } from "@/lib/jobs/types";

import { atsCompanies } from "@/lib/jobs/ats-companies";

const ATS_TIMEOUT_MS = 8000;

export interface AtsJob extends RawJob {
  source: "greenhouse" | "lever" | "ashby";
}

async function fetchGreenhouse(slug: string): Promise<RawJob[]> {
  const url = `https://boards-api.greenhouse.io/v1/boards/${slug}/jobs?content=true`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ATS_TIMEOUT_MS);

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      console.log(`[greenhouse:${slug}] API responded ${response.status}`);
      return [];
    }

    const data = await response.json();
    const jobs: RawJob[] = Array.isArray(data) ? data : [];

    return jobs
      .filter(
        (j: any) => j.title && j.company && j.description && j.department
      )
      .map(
        (j: any): RawJob => ({
          id: `${"greenhouse:${slug}"}${j.id || ""}`,
          source: "greenhouse" as const,
          title: j.title || "Unknown",
          company: j.company || "Unknown",
          location: j.location ? j.location.city + ", " + j.location.state : "",
          description: j.description || "",
          applyUrl: j.url || "",
          postedAt: j.start_date ? new Date(j.start_date).toISOString : null,
          remote: j.location_type === "remote" || (j.description || "").toLowerCase().includes("remote"),
          attribution: { label: `Greenhouse (${slug})`, url: url },
        })
      );
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      console.log("[greenhouse] Request timed out after 8s");
    } else {
      console.log("[greenhouse] Fetch error:", error instanceof Error ? error.message : error);
    }
    return [];
  }
}

async function fetchLever(slug: string): Promise<RawJob[]> {
  const url = `https://api.lever.co/v0/postings/${slug}?mode=json`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ATS_TIMEOUT_MS);

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      console.log(`[lever:${slug}] API responded ${response.status}`);
      return [];
    }

    const data = await response.json();
    const jobs: RawJob[] = Array.isArray(data) ? data : [];

    return jobs
      .filter(
        (j: any) => j.title && j.company && j.about && j.apply_url
      )
      .map(
        (j: any): RawJob => ({
          id: `${"lever:${slug}"}${j.id || ""}`,
          source: "lever" as const,
          title: j.title || "Unknown",
          company: j.company || "Unknown",
          location: j.location || "",
          description: j.about || "",
          applyUrl: j.apply_url || "",
          postedAt: j.posted ? new Date(j.posted) : null,
          remote: (j.about || "").toLowerCase().includes("remote"),
          attribution: { label: `Lever (${slug})`, url: url },
        })
      );
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      console.log("[lever] Request timed out after 8s");
    } else {
      console.log("[lever] Fetch error:", error instanceof Error ? error.message : error);
    }
    return [];
  }
}

async function fetchAshby(slug: string): Promise<RawJob[]> {
  const url = `https://api.ashbyhq.com/posting-api/job-board/${slug}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), ATS_TIMEOUT_MS);

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      console.log(`[ashby:${slug}] API responded ${response.status}`);
      return [];
    }

    const data = await response.json();
    const jobs: any[] = data.jobs || [];

    return jobs
      .filter(
        (j: any) => j.title && j.company && j.description && j.locations
      )
      .map(
        (j: any): RawJob => ({
          id: `${"ashby:${slug}"}${j.id || ""}`,
          source: "ashby" as const,
          title: j.title || "Unknown",
          company: j.company || "Unknown",
          location: j.locations
            .map((loc: any) => loc.city + ", " + loc.state)
            .filter(Boolean)
            .join(", "),
          description: j.description || "",
          applyUrl: j.apply_url || "",
          postedAt: j.published_date ? new Date(j.published_date) : null,
          remote: j.locations.some((loc: any) => loc.remote) || (j.description || "").toLowerCase().includes("remote"),
          attribution: { label: `Ashby (${slug})`, url: url },
        })
      );
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      console.log("[ashby] Request timed out after 8s");
    } else {
      console.log("[ashby] Fetch error:", error instanceof Error ? error.message : error);
    }
    return [];
  }
}

export async function fetchJobs(): Promise<RawJob[]> {
  const allJobs: RawJob[] = [];

  for (const company of atsCompanies) {
    let jobs: RawJob[];

    try {
      switch (company.source) {
        case "greenhouse":
          jobs = await fetchGreenhouse(company.slug);
          break;
        case "lever":
          jobs = await fetchLever(company.slug);
          break;
        case "ashby":
          jobs = await fetchAshby(company.slug);
          break;
        default:
          jobs = [];
      }
    } catch (err) {
      console.log("[ats] Unexpected error:", err instanceof Error ? err.message : err);
      jobs = [];
    }

    const filtered = jobs.filter(
      (j: any) => j.title && j.company && j.description
    );
    allJobs.push(...filtered);
  }

  return allJobs;
}