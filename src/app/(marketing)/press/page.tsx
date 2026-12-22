import type { Metadata } from "next";
import Link from "next/link";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://tailor-resume-agent.vercel.app";

export const metadata: Metadata = {
  title: "HireFit Press Kit | About, Stats, and Media Resources",
  description:
    "Official HireFit press kit with company overview, statistics, founder information, and media resources for journalists and bloggers covering AI, job search, and career technology.",
  alternates: {
    canonical: "/press",
  },
};

export default function PressPage() {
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
        <span className="mx-2">/</span>
        <span className="text-mm-ink">Press</span>
      </nav>

      {/* Hero */}
      <section className="px-4 pt-6 pb-12 max-w-3xl mx-auto text-center">
        <h1 className="mm-heading-lg text-mm-ink mb-6">
          HireFit Press Kit
        </h1>
        <p className="text-base sm:text-lg text-mm-steel leading-relaxed max-w-2xl mx-auto">
          Official resources for journalists and bloggers covering HireFit, AI resume tailoring, and job search technology.
        </p>
      </section>

      {/* Company Overview */}
      <section className="max-w-3xl mx-auto px-4 sm:px-8 pb-12">
        <h2 className="mm-heading-md text-mm-ink mb-6">
          About HireFit
        </h2>
        <div className="bg-mm-surface border border-mm-hairline rounded-lg p-6">
          <p className="text-mm-steel text-sm leading-relaxed mb-4">
            HireFit is a free AI-powered resume tailoring platform that helps job seekers optimize their resumes for Applicant Tracking Systems (ATS) and land more interviews. Founded to democratize access to ATS optimization, HireFit offers tools including ATS scoring, job description analysis, gap detection, resume rewriting, and cover letter generation—all without requiring signups.
          </p>
          <p className="text-mm-steel text-sm leading-relaxed">
            <strong>Mission:</strong> To level the playing field for job seekers by making ATS optimization accessible to everyone, regardless of background or resources.
          </p>
        </div>
      </section>

      {/* Key Statistics */}
      <section className="max-w-3xl mx-auto px-4 sm:px-8 pb-12">
        <h2 className="mm-heading-md text-mm-ink mb-6">
          Key Statistics
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="mm-card bg-mm-surface border border-mm-hairline rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-mm-primary">+2,000</div>
            <div className="text-mm-steel mt-2">+ job seekers</div>
          </div>
          <div className="mm-card bg-mm-surface border border-mm-hairline rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-mm-primary">67%</div>
            <div className="text-mm-steel mt-2">Avg ATS pass rate</div>
          </div>
          <div className="mm-card bg-mm-surface border border-mm-hairline rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-mm-primary">under 60</div>
            <div className="text-mm-steel mt-2">seconds to ATS score</div>
          </div>
          <div className="mm-card bg-mm-surface border border-mm-hairline rounded-lg p-4 text-center">
            <div className="text-3xl font-bold text-mm-primary">5</div>
            <div className="text-mm-steel mt-2">AI resume tools</div>
          </div>
        </div>
      </section>

      {/* Media Resources */}
      <section className="max-w-3xl mx-auto px-4 sm:px-8 pb-12">
        <h2 className="mm-heading-md text-mm-ink mb-6">
          Media Resources
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: "Press Release",
              description: "Official HireFit press release with company milestones and product updates",
              href: "/press/press-release",
              type: "download",
            },
            {
              title: "High-Resolution Logo",
              description: "PNG and SVG versions of the HireFit logo for print and digital use",
              href: "/press/logo",
              type: "asset",
            },
            {
              title: "Screenshots & UI Assets",
              description: "Screen captures and mockups of the HireFit platform",
              href: "/press/screenshots",
              type: "asset",
            },
            {
              title: "Expert Quotes",
              description: "Pre-approved quotes from the HireFit team on job search, AI, and career topics",
              href: "/press/quotes",
              type: "quote",
            },
          ].map((resource) => (
            <div
              key={resource.href}
              className="mm-card bg-mm-surface border border-mm-hairline rounded-lg p-4 hover:border-mm-primary transition-colors"
            >
              <h3 className="text-mm-ink mb-2">
                {resource.title}
              </h3>
              <p className="text-xs text-mm-muted">
                {resource.description}
              </p>
              {resource.type === "download" && (
                <a
                  href={resource.href}
                  className="mt-2 text-mm-primary underline hover:text-mm-primary-dark transition-colors text-sm"
                >
                  Download →
                </a>
              )}
              {resource.type === "asset" && (
                <a
                  href={resource.href}
                  className="mt-2 text-mm-primary underline hover:text-mm-primary-dark transition-colors text-sm"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Download →
                </a>
              )}
              {resource.type === "quote" && (
                <a
                  href={resource.href}
                  className="mt-2 text-mm-primary underline hover:text-mm-primary-dark transition-colors text-sm"
                >
                  Request Quote →
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Contact & Interview Requests */}
      <section className="mm-card-coral mx-4 sm:mx-8 mb-12 sm:mb-20 text-center py-10 sm:py-12 px-6">
        <h2 className="mm-heading-md mb-4">
          Interview & Collaboration Requests
        </h2>
        <p className="text-sm mb-6 mx-auto">
          Media inquiries, expert interview requests, and collaboration opportunities are welcome. Please use the contact form below or email press@hirefit.live for fastest response.
        </p>
        <div className="space-y-4 max-w-md mx-auto">
          <div>
            <h3 className="text-sm font-medium text-mm-ink mb-2">Email</h3>
            <p className="text-xs text-mm-muted">press@hirefit.live</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-mm-ink mb-2">Response Time</h3>
            <p className="text-xs text-mm-muted">Within 48 business hours</p>
          </div>
        </div>
      </section>

      {/* Related Resources */}
      <section className="border-t border-mm-hairline bg-mm-surface py-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-8 text-center">
          <h2 className="mm-heading-sm text-mm-ink mb-6">
            Related Resources
          </h2>
          <div className="flex flex-wrap justify-center gap-2 mb-4">
            <Link
              href="/resources"
              className="mm-btn mm-btn-secondary text-sm px-4 py-2"
            >
              All Tools & Resources
            </Link>
            <Link
              href="/guides/tailor-resume-to-job-description"
              className="mm-btn mm-btn-secondary text-sm px-4 py-2"
            >
              Resume Tailoring Guide
            </Link>
            <Link
              href="/tools/ats-scoring"
              className="mm-btn mm-btn-secondary text-sm px-4 py-2"
            >
              Free ATS Score Check
            </Link>
          </div>
          <Link
            href="/tools"
            className="mm-btn mm-btn-secondary text-sm px-4 py-2 inline-block"
          >
            View All Tools
          </Link>
        </div>
      </section>
    </main>
  );
}