"use client";

import { useState, useEffect } from "react";
import { auth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { useSearchParams, usePathname, redirect } from "next/navigation";

import { fetchUserResume } from "@/actions/fetchUserResume";
import { incrementPullCount } from "@/lib/jobs/cache";
import type { NormalizedJob } from "@/lib/jobs/types";

interface JobCardProps {
  job: NormalizedJob & {
    matchScore: number;
    matchedSkills: string[];
    missingSkills: string[];
  };
  onTailor: (jobId: string, jobTitle: string, jobDescription: string) => void;
  onApply: (applyUrl: string) => void;
}

function JobCard({ job, onTailor, onApply }: JobCardProps) {
  const { title, company, location, remote, matchScore, matchedSkills, missingSkills, source, attribution, applyUrl } = job;

  return (
    <Card className="p-4 sm:p-6 border-mm-hairline">
      <CardHeader>
        <CardTitle className="flex-1">
          {title}
          {remote && (
            <Badge variant="default" className="text-[10px] font-semibold px-2 py-0.5">
              Remote
            </Badge>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="text-sm text-mm-steel">{company}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-mm-muted">{location}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-mm-muted">Match: {matchScore}%</span>
        </div>

        {matchedSkills.length > 0 && (
          <div>
            <span className="text-[10px] text-mm-steel">Found: </span>
            <span className="flex flex-wrap gap-1">
              {matchedSkills.slice(0, 3).map((s) => (
                <Badge key={s} variant="outline" className="text-[10px]">
                  {s}
                </Badge>
              ))}
            </span>
          </div>
        )}

        {missingSkills.length > 0 && (
          <div>
            <span className="text-[10px] text-mm-muted">Missing: </span>
            <span className="flex flex-wrap gap-1">
              {missingSkills.slice(0, 3).map((s) => (
                <Badge key={s} variant="outline" className="text-[10px] border-destructive">
                  {s}
                </Badge>
              ))}
            </span>
          </div>
        )}

        <div className="text-xs text-mm-muted">
          {attribution?.label || source}
        </div>
      </CardContent>

      <CardFooter className="flex gap-2">
        <Button
          onClick={() => onTailor(job.id, title, job.description)}
          className="flex-1 mm-btn mm-btn-primary text-sm"
        >
          Tailor my resume
        </Button>
        <Button
          onClick={() => onApply(applyUrl)}
          className="mm-btn mm-btn-secondary text-sm"
        >
          Apply
        </Button>
      </CardFooter>
    </Card>
  );
}

export default function JobsPage() {
  const { isLoaded, isSignedIn, userId } = auth();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // useNavigate replaced with redirect from next/navigation
// redirect() takes a URL string

  // Extract job prefill params from URL
  const jobTitle = searchParams.get("jobTitle") || "";
  const jobDescription = searchParams.get("jobDescription") || "";

  // Store prefilled job description in state for the tailor flow
  const [resumeText, setResumeText] = useState<string | null>(null);
  const [jobs, setJobs] = useState<
    Array<NormalizedJob & {
      matchScore: number;
      matchedSkills: string[];
      missingSkills: string[];
    }>
  >(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastFetched, setLastFetched] = useState<string | null>(null);
  const [cooldownActive, setCooldownActive] = useState(false);
  const [pullCount, setPullCount] = useState(0);

  // Fetch resume text on mount for authenticated users
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !userId) return;

    const loadResume = async () => {
      try {
        const result = await fetchUserResume();
        setResumeText(result.resumeText);
        setError(result.error);
      } catch (err) {
        console.error("Failed to fetch resume:", err);
        setError("Failed to fetch resume");
      }
    };

    loadResume();
  }, [isLoaded, isSignedIn, userId]);

  const handlePull = async () => {
    setLoading(true);
    setError("");

    try {
      const { count, limitReached } = await incrementPullCount(userId);
      setPullCount(count);

      if (limitReached && !false) {
        setError(
          `Daily limit exceeded. You've made ${count} pulls today. Please try again later.`,
        );
        setCooldownActive(true);
        setLastFetched(new Date().toLocaleTimeString());
        setLoading(false);
        return;
      }

      const result = await fetch("/api/jobs/pull", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: false }),
      });

      const data = await result.json();

      if (result.status === 429) {
        setError(data.error || "Daily limit exceeded");
        setCooldownActive(true);
        setPullCount(data.dailyPullCount ?? count);
        setLastFetched(new Date().toLocaleTimeString());
        setLoading(false);
        return;
      }

      if (!result.ok) {
        setError(data.error || "Failed to pull jobs");
        setLoading(false);
        return;
      }

      setJobs(data.jobs);
      setLastFetched(new Date().toLocaleTimeString());
      setCooldownActive(false);
    } catch (err) {
      setError("Failed to pull jobs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    setError("");

    try {
      const result = await fetch("/api/jobs/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: false }),
      });

      const data = await result.json();

      if (data.needed) {
        setJobs(data.jobs as any);
        setLastFetched(new Date().toLocaleTimeString());
        setCooldownActive(false);
      } else if (data.refreshed) {
        setLastFetched(
          data.nextRefreshAt
            ? new Date(data.nextRefreshAt).toLocaleTimeString()
            : new Date().toLocaleTimeString(),
        );
        setCooldownActive(false);
      } else if (data.error) {
        setError(data.error);
      }
    } catch (err) {
      setError("Failed to refresh jobs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // If we have job prefill params in URL, store them for later use
  useEffect(() => {
    // The job description prefill is handled by navigating to dashboard with params
    // We just store them; the tailor flow will read them from the URL
  }, [jobTitle, jobDescription]);

  // On first render with no jobs, check if we have saved results we should show
  // This is handled by the pull flow

  if (!isLoaded) {
    return (
      <main className="min-h-screen bg-mm-canvas">
        <div className="max-w-3xl mx-auto px-4 sm:px-8 py-10 space-y-8 text-center">
          <div className="mm-card p-6">Loading…</div>
        </div>
      </main>
    );
  }

  if (!isSignedIn) {
    return (
      <main className="min-h-screen bg-mm-canvas">
        <div className="max-w-3xl mx-auto px-4 sm:px-8 py-10 space-y-8 text-center">
          <p className="text-mm-steel">
            Sign in to see related jobs for your resume.
          </p>
          <Button
            onClick={() => redirect("/sign-in")}
            className="mm-btn mm-btn-primary w-full"
          >
            Sign in with Google
          </Button>
        </div>
      </main>
    );
  }

  // Check if user has a resume
  if (!resumeText) {
    return (
      <main className="min-h-screen bg-mm-canvas">
        <div className="max-w-3xl mx-auto px-4 sm:px-8 py-10 space-y-8 text-center">
          <div className="mm-card p-6">
            <h2 className="mm-heading-lg text-mm-ink mb-2">Upload Your Resume</h2>
            <p className="text-mm-steel mb-6">
              Upload your resume to see jobs that fit your skills and experience.
            </p>
            <Button
              onClick={() => redirect("/dashboard")}
              className="mm-btn mm-btn-primary w-full"
            >
              Go to Dashboard
            </Button>
          </div>
        </div>
      </main>
    );
  }

  // Check cooldown state
  useEffect(() => {
    // Cooldown is set by handlePull when limit is reached
  }, [pullCount, cooldownActive, lastFetched]);

  return (
    <main className="min-h-screen bg-mm-canvas">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-10 space-y-8">

        {/* Job card area */}
        {jobs && jobs.length > 0 && (
          <div>
            <Card className="mm-card">
              <CardHeader>
                <CardTitle>Related Jobs</CardTitle>
              </CardHeader>
              <CardContent>
                {jobs.map((job, i) => (
                  <JobCard
                    key={i}
                    job={job}
                    onTailor={(
                      jobId: string,
                      jobTitle: string,
                      jobDescription: string,
                    ) => {
                      // Navigate to dashboard with job prefill params
                      // The ResumeAnalyzer reads these search params on mount
                      redirect(`/dashboard?jobTitle=${encodeURIComponent(
                        jobTitle,
                      )}&jobDescription=${encodeURIComponent(
                        jobDescription,
                      )}&jobId=${jobId}`)
                    }}
                    onApply={ (applyUrl: string) => {
                      window.open(applyUrl, "_blank", "noopener,noreferrer");
                    }}
                  />
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Empty state - no jobs found */}
        {(!jobs || jobs.length === 0) &&
          !loading &&
          !error &&
          !lastFetched &&
          !cooldownActive && (
          <div className="empty-state text-center py-12">
            <p className="text-mm-steel text-lg">
              No jobs found matching your profile.
            </p>
            <p className="text-mm-muted mt-2">
              Try pulling jobs again or update your resume.
            </p>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="space-y-4 pt-8">
            <Card className="mm-card">
              <CardContent>
                <p className="text-mm-steel">Loading jobs…</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Error state */}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Pull jobs section - shown when no results yet */}
        {(!jobs || jobs.length === 0) &&
          !loading &&
          !error &&
          !cooldownActive &&
          !lastFetched && (
          <Card className="mm-card">
            <CardHeader>
              <CardTitle>Pull Related Jobs</CardTitle>
              <CardDescription>
                Find jobs that match your resume skills and experience. This may take a moment, and we cache results to protect your API quotas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={handlePull} className="mm-btn mm-btn-primary w-full">
                {loading ? "Pulling…" : "Pull Related Jobs"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Refresh button with cooldown state - shown after at least one pull */}
        {lastFetched && !cooldownActive && !loading && (
          <div className="mt-4">
            <Button
              onClick={handleRefresh}
              className="mm-btn mm-btn-secondary w-full text-sm"
            >
              Refresh jobs
            </Button>
            <p className="text-xs text-mm-steel mt-1">
              Last checked {lastFetched}
            </p>
          </div>
        )}

        {/* Cooldown state - shown when daily limit was reached */}
        {cooldownActive && !loading && (
          <div className="mt-4">
            <p className="text-xs text-mm-steel">
              Already up to date, checked {lastFetched} ago.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}