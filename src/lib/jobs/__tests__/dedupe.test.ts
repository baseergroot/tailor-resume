// Test: deduplicateJobs - pure function logic
// Removes duplicates based on normalized title+company

function deduplicateJobs(jobs: Array<{
  id: string;
  source: string;
  title: string;
  company: string;
  location: string;
  remote: boolean;
  description: string;
  applyUrl: string;
  postedAt: Date;
  attribution: { label: string; url: string };
}>): Array<{
  id: string;
  source: string;
  title: string;
  company: string;
  location: string;
  remote: boolean;
  description: string;
  applyUrl: string;
  postedAt: Date;
  attribution: { label: string; url: string };
}> {
  const seen = new Set<string>();
  const result: Array<{
    id: string;
    source: string;
    title: string;
    company: string;
    location: string;
    remote: boolean;
    description: string;
    applyUrl: string;
    postedAt: Date;
    attribution: { label: string; url: string };
  }> = [];

  for (const job of jobs) {
    const key = `${job.title.toLowerCase().trim()}|${job.company.toLowerCase().trim()}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(job);
    }
  }

  return result;
}

describe("deduplicateJobs", () => {
  it("should remove duplicates based on title+company normalization", () => {
    const jobs = [
      {
        id: "1", source: "adzuna", title: "Software Engineer", company: "Test Corp",
        location: "SF", remote: false, description: "Build software",
        applyUrl: "http://example.com/1", postedAt: new Date(),
        attribution: { label: "Test", url: "http://example.com" },
      },
      {
        id: "2", source: "adzuna", title: "Software Engineer", company: "Test Corp",
        location: "NYC", remote: false, description: "Build software",
        applyUrl: "http://example.com/2", postedAt: new Date(),
        attribution: { label: "Test", url: "http://example.com" },
      },
      {
        id: "3", source: "adzuna", title: "Data Scientist", company: "Other Corp",
        location: "SF", remote: false, description: "Data science",
        applyUrl: "http://example.com/3", postedAt: new Date(),
        attribution: { label: "Test", url: "http://example.com" },
      },
    ];

    const result = deduplicateJobs(jobs);
    expect(result.length).toBe(2);
    const titles = result.map((j) => j.title);
    expect(titles).toContain("Software Engineer");
    expect(titles).toContain("Data Scientist");
  });

  it("should keep jobs with different companies even if same title", () => {
    const jobs = [
      {
        id: "1", source: "adzuna", title: "Engineer", company: "Company A",
        location: "SF", remote: false, description: "Engineer role",
        applyUrl: "http://example.com/1", postedAt: new Date(),
        attribution: { label: "Test", url: "http://example.com" },
      },
      {
        id: "2", source: "adzuna", title: "Engineer", company: "Company B",
        location: "NYC", remote: false, description: "Engineer role",
        applyUrl: "http://example.com/2", postedAt: new Date(),
        attribution: { label: "Test", url: "http://example.com" },
      },
    ];

    const result = deduplicateJobs(jobs);
    expect(result.length).toBe(2);
  });

  it("should handle empty array", () => {
    expect(deduplicateJobs([]).length).toBe(0);
  });

  it("should handle single job", () => {
    const jobs = [
      {
        id: "1", source: "adzuna", title: "Engineer", company: "Company A",
        location: "SF", remote: false, description: "Engineer role",
        applyUrl: "http://example.com/1", postedAt: new Date(),
        attribution: { label: "Test", url: "http://example.com" },
      },
    ];
    expect(deduplicateJobs(jobs).length).toBe(1);
  });
});