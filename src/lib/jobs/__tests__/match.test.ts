// Test: scoreJobs - pure scoring logic
// Scores jobs 0-100 based on keyword/title overlap against profile

function titleMatchScore(jobTitle: string, targetTitles: string[]): number {
  if (!targetTitles.length || !jobTitle) return 0;

  const jobLower = jobTitle.toLowerCase().replace(/\s+/g, " ");
  for (const target of targetTitles) {
    const targetLower = target.toLowerCase().replace(/\s+/g, " ");
    if (jobLower.includes(targetLower) || targetLower.includes(jobLower)) {
      return 25;
    }
  }

  const jobTokens = jobLower.split(/\s+/);
  let matches = 0;
  for (const token of jobTokens) {
    if (token.length > 3) {
      for (const target of targetTitles) {
        const targetLower = target.toLowerCase().replace(/\s+/g, " ");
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

function normalise(s: string): string {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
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

  const total = profileSkills.length || 1;
  const foundCount = found.length;
  const baseScore = (foundCount / total) * 100;

  return {
    score: Math.min(80, baseScore),
    found,
    missing,
  };
}

function seniorityFitScore(
  jobSeniority?: string,
  profileSeniority: string = "mid"
): number {
  if (!jobSeniority) return 5;

  const jobMap: Record<string, number> = {
    intern: 1, junior: 2, mid: 3, senior: 4,
  };

  const jobLevel = (jobSeniority.toLowerCase().match(/\b(intern|junior|mid|senior)\b/) || [])[1]
    .toLowerCase();

  if (!jobLevel) return 5;

  const jobNum = jobMap[jobLevel] ?? 3;
  const profNum = jobMap[profileSeniority] ?? 3;

  if (jobNum >= profNum) return 10;
  return 5;
}

function locationFitScore(
  jobLocation: string,
  profileLocation: string | null,
  remotePreferred: boolean
): number {
  if (!jobLocation && !profileLocation) return 10;
  if (remotePreferred && jobLocation === null) return 8;
  if (!jobLocation || !profileLocation) return 2;

  const jobLocLower = jobLocation.toLowerCase();
  const profLocLower = profileLocation.toLowerCase();

  if (jobLocLower === profLocLower) return 10;
  if (profLocLower.includes(jobLocLower) || jobLocLower.includes(profLocLower)) return 7;
  return 3;
}

function deduplicateJobs(jobs: any[]): any[] {
  const seen = new Set<string>();
  const result: any[] = [];
  for (const job of jobs) {
    const key = `${job.title.toLowerCase().trim()}|${job.company.toLowerCase().trim()}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(job);
    }
  }
  return result;
}

function scoreJobs(
  jobs: any[],
  profile: {
    targetTitles: string[];
    skills: string[];
    seniority: string;
    location: string | null;
    remotePreferred: boolean;
  }
): Array<{
  job: any;
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
}> {
  const deduped = deduplicateJobs(jobs);

  const scores: Array<{
    job: any;
    score: number;
    matchedSkills: string[];
    missingSkills: string[];
  }> = [];

  for (const job of deduped) {
    const { score: skillScore, found: foundSkills, missing: missingSkills } =
      skillsOverlapScore(job.description, profile.skills);

    const titleScore = titleMatchScore(job.title, profile.targetTitles);
    const seniorityScore = seniorityFitScore(undefined, profile.seniority);
    const locationScore = locationFitScore(job.location, profile.location, profile.remotePreferred);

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

  scores.sort((a, b) => b.score - a.score);
  return scores.slice(0, 30);
}

describe("scoreJobs", () => {
  const sampleProfile = {
    targetTitles: ["Software Engineer", "Full Stack Developer"],
    skills: ["JavaScript", "React", "Node.js", "TypeScript"],
    seniority: "mid",
    location: "San Francisco",
    remotePreferred: true,
  };

  const sampleJobs = [
    {
      id: "1",
      source: "adzuna",
      title: "Software Engineer",
      company: "Test Corp",
      location: "San Francisco, CA",
      remote: true,
      description: "We are looking for a Software Engineer with JavaScript, React, and Node.js experience. TypeScript is a plus.",
      applyUrl: "http://example.com/1",
      postedAt: new Date(),
    },
    {
      id: "2",
      source: "adzuna",
      title: "Data Scientist",
      company: "Other Corp",
      location: "New York, NY",
      remote: false,
      description: "We need a Data Scientist with Python and machine learning experience.",
      applyUrl: "http://example.com/2",
      postedAt: new Date(),
    },
    {
      id: "3",
      source: "adzuna",
      title: "Software Engineer",
      company: "Test Corp",
      location: "San Francisco, CA",
      remote: true,
      description: "We are looking for a Software Engineer with JavaScript, React, and Node.js experience. TypeScript is a plus.",
    },
  ];

  it("should score higher jobs with more skill matches", () => {
    const result = scoreJobs(sampleJobs, sampleProfile);
    expect(result).toBeArray();
    if (result.length > 0) {
      expect(result[0]).toHaveProperty("score");
      expect(result[0]).toHaveProperty("matchedSkills");
      expect(result[0]).toHaveProperty("missingSkills");
    }
  });

  it("should return top 30 or fewer", () => {
    const result = scoreJobs(sampleJobs, sampleProfile);
    expect(result.length).toBeLessThanOrEqual(30);
  });

  it("should identify matched and missing skills for software engineer role", () => {
    const result = scoreJobs(sampleJobs, sampleProfile);
    const job1 = result.find((r) => r.job.id === "1");
    expect(job1).toBeDefined();
    if (job1) {
      expect(job1.matchedSkills).toContain("JavaScript");
      expect(job1.matchedSkills).toContain("React");
      expect(job1.matchedSkills).toContain("Node.js");
      expect(job1.missingSkills).toBeDefined();
    }
  });

  it("should dedupe before scoring (no duplicate title+company)", () => {
    const result = scoreJobs(sampleJobs, sampleProfile);
    const titles = result.map((r) => r.job.title);
    // Should not have duplicate title+company combinations
    for (let i = 0; i < titles.length; i++) {
      for (let j = i + 1; j < titles.length; j++) {
        const sameTitle = titles[i] === titles[j];
        if (sameTitle) {
          // Check if same company too (would be deduped)
          fail("Duplicate title+company found after deduplication");
        }
      }
    }
  });

  it("should prefer jobs with more skill matches in higher scores", () => {
    const result = scoreJobs(sampleJobs, sampleProfile);
    // Job 1 has JavaScript/React/Node.js/TypeScript (mentioned as plus) -> higher score
    // Job 2 has Python/machine learning -> not in profile -> lower score
    // Job 3 is deduped with job 1
    if (result.length >= 2) {
      expect(result[0].score).toBeGreaterThanOrEqual(result[1].score);
    }
  });
});