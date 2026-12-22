import type { Metadata } from "next";
import Link from "next/link";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://tailor-resume-agent.vercel.app";

export const metadata: Metadata = {
  title: "Resume Tailoring Resources & Tools for Job Seekers",
  description:
    "Curated resources for job seekers: ATS score calculators, job description analyzers, resume keyword checkers, and AI tailoring tools. Free resources to help you get past filters and land more interviews.",
  alternates: {
    canonical: "/resources",
  },
};

const resources = [
  {
    title: "HireFit Scholarship",
    description: "$1,000 scholarship for job seekers pursuing tech careers. No essay required. Open to students, graduates, and career changers worldwide.",
    href: "/scholarship",
    type: "scholarship",
  },
  {
    title: "ATS Resume Scorer",
    description: "Free tool to check your resume's ATS compatibility score against any job description. Get before-and-after scores after AI rewriting.",
    href: "/tools/ats-scoring",
    type: "tool",
  },
  {
    title: "Job Description Analyzer",
    description: "Extract must-have keywords, skills, and requirements from any job posting. Separates what you need from nice-to-haves.",
    href: "/tools/jd-analyzer",
    type: "tool",
  },
  {
    title: "Resume Gap Analyzer",
    description: "Identify missing skills and keywords between your resume and target job descriptions. Neutral gap identification.",
    href: "/tools/gap-analyzer",
    type: "tool",
  },
  {
    title: "Resume Analyzer",
    description: "AI-powered resume review analyzing structure, bullet strength, and keyword density for ATS compatibility.",
    href: "/tools/resume-analyzer",
    type: "tool",
  },
  {
    title: "Resume Rewriter",
    description: "AI resume tailoring that preserves your real skills and metrics while integrating job description keywords.",
    href: "/tools/resume-rewriter",
    type: "tool",
  },
  {
    title: "Cover Letter Generator",
    description: "Free AI cover letter generator creating personalized letters aligned with job descriptions using your real experience.",
    href: "/tools/cover-letter-generator",
    type: "tool",
  },
  {
    title: "Best AI Resume Tailoring Tools for Pakistan",
    description: "Comparative review of 5 AI resume tools tested against 10 real Pakistani job descriptions. HireFit achieved 67% ATS pass rate.",
    href: "/guides/best-ai-resume-tailoring-tools-pakistan",
    type: "guide",
  },
  {
    title: "How to Tailor Your Resume to a Job Description",
    description: "Step-by-step guide with 6 practical steps to adapt your resume for any job posting while keeping all claims honest.",
    href: "/guides/tailor-resume-to-job-description",
    type: "guide",
  },
];

const resourceCategories = [
  {
    name: "ATS & Scoring",
    resources: ["ATS Resume Scorer", "Resume Analyzer"],
  },
  {
    name: "Job Matching",
    resources: ["Job Description Analyzer", "Resume Gap Analyzer"],
  },
  {
    name: "Resume Improvement",
    resources: ["Resume Rewriter", "Cover Letter Generator"],
  },
  {
    name: "Market-Specific Guides",
    resources: ["Pakistan Tech Jobs Guide", "Tailoring Step-by-Step"],
  },
];

export default function ResourcesPage() {
  return (
    <main className="min-h-screen">
      {/* Breadcrumb */}
      <nav className="max-w-3xl mx-auto px-4 sm:px-8 pt-6 text-sm text-mm-steel">
        <Link href="/" className="hover:text-mm-ink transition-colors">
          HireFit
        </Link>
        <span className="mx-2">/</span>
        <a href="/resources" className="text-mm-ink font-medium hover:text-mm-ink transition-colors">
          Resources
        </a>
      </nav>

      {/* Hero */}
      <section className="px-4 pt-6 pb-12 max-w-3xl mx-auto text-center">
        <h1 className="mm-heading-lg text-mm-ink mb-6">
          Resume Tailoring Resources & Tools
        </h1>
        <p className="text-base sm:text-lg text-mm-steel leading-relaxed max-w-2xl mx-auto">
          Curated free tools and resources to help you optimize your resume, pass ATS filters, and land more interviews. All tools require no signup and are free to use.
        </p>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {resourceCategories.map((category) => (
            <div
              key={category.name}
              className="mm-card bg-mm-surface border border-mm-hairline rounded-lg p-6"
            >
              <h2 className="mm-heading-sm text-mm-ink mb-4">
                {category.name}
              </h2>
              <ul className="space-y-3 text-mm-steel text-sm">
                {category.resources.map((resTitle) => {
                  const res = resources.find((r) => r.title === resTitle);
                  return res ? (
                    <li key={res.href}>
                      <Link
                        href={res.href}
                        className="text-mm-ink underline hover:text-mm-primary transition-colors"
                      >
                        {res.title}
                      </Link>
                      <p className="text-xs text-mm-muted mt-1">
                        {res.description}
                      </p>
                    </li>
                  ) : null;
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* All Resources List */}
      <section className="max-w-3xl mx-auto px-4 sm:px-8 pb-12">
        <h2 className="mm-heading-md text-mm-ink mb-6">
          All Available Tools
        </h2>
        <div className="space-y-4 text-mm-steel">
          {resources.map((resource) => (
            <div key={resource.href} className="mm-card bg-mm-surface border border-mm-hairline rounded-lg p-4">
              <h3 className="text-mm-ink mb-2">
                <Link
                  href={resource.href}
                  className="hover:text-mm-primary transition-colors"
                >
                  {resource.title}
                </Link>
              </h3>
              <p className="text-sm text-mm-muted line-clamp-2">
                {resource.description}
              </p>
              <div className="mt-3 text-xs text-mm-muted">
                {resource.type === "tool"
                  ? "/tools"
                  : resource.type === "guide"
                  ? "/guides"
                  : "/tools"
                }: {resource.href}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mm-card-coral mx-4 sm:mx-8 mb-12 sm:mb-20 text-center py-10 sm:py-12 px-6">
        <h2 className="mm-heading-md mb-4">
          Start Tailoring Your Resume Free
        </h2>
        <p className="text-sm mb-6 mx-auto">
          Upload your resume and paste a job description to get an ATS score in under 60 seconds. No signup required.
        </p>
        <Link
          href="/tools/ats-scoring"
          className="mm-btn mm-btn-primary px-8 py-3 text-lg w-full sm:w-auto"
        >
          Get My ATS Score →
        </Link>
      </section>
    </main>
  );
}