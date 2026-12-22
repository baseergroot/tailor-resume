import type { Metadata } from "next";
import Link from "next/link";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://tailor-resume-agent.vercel.app";

export const metadata: Metadata = {
  title: "HireFit Scholarship for Job Seekers - $1,000 Award",
  description:
    "Apply for the HireFit $1,000 Scholarship for job seekers pursuing tech careers. No essay required. Awarded based on career goals and commitment to professional development. Application open to students and career changers worldwide.",
  alternates: {
    canonical: "/scholarship",
  },
};

export default function ScholarshipPage() {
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
        <span className="text-mm-ink">Scholarship</span>
      </nav>

      {/* Hero */}
      <section className="px-4 pt-6 pb-12 max-w-3xl mx-auto text-center">
        <h1 className="mm-heading-lg text-mm-ink mb-6">
          HireFit $1,000 Scholarship for Job Seekers
        </h1>
        <p className="text-base sm:text-lg text-mm-steel leading-relaxed max-w-2xl mx-auto">
          We believe cost should not be a barrier to career growth. The HireFit Scholarship supports students and career changers pursuing tech roles by removing financial friction and providing resources to help you succeed.
        </p>
      </section>

      {/* Application Section */}
      <section className="max-w-3xl mx-auto px-4 sm:px-8 pb-12">
        <h2 className="mm-heading-md text-mm-ink mb-6">
          $1,000 Scholarship Award
        </h2>
        <div className="bg-mm-surface border border-mm-hairline rounded-lg p-6">
          <ul className="space-y-4 text-mm-steel text-sm">
            <li className="flex items-start">
              <span className="w-4 h-4 rounded-full bg-mm-primary flex items-center justify-center text-mm-on-primary mt-1.5 flex-shrink-0">
                1
              </span>
              <div className="ml-4">
                <h3 className="text-base font-semibold text-mm-ink">
                  $1,000 award for tuition, certifications, or career resources
                </h3>
                <p className="text-sm text-mm-muted">
                  One-time award to help with education costs, certifications, or tools that support your tech career journey.
                </p>
              </div>
            </li>
            <li className="flex items-start">
              <span className="w-4 h-4 rounded-full bg-mm-primary flex items-center justify-center text-mm-on-primary mt-1.5 flex-shrink-0">
                2
              </span>
              <div className="ml-4">
                <h3 className="text-base font-semibold text-mm-ink">
                  No essay required
                </h3>
                <p className="text-sm text-mm-muted">
                  We understand job seekers have enough on their plates. No essay — just a simple application form.
                </p>
              </div>
            </li>
            <li className="flex items-start">
              <span className="w-4 h-4 rounded-full bg-mm-primary flex items-center justify-center text-mm-on-primary mt-1.5 flex-shrink-0">
                3
              </span>
              <div className="ml-4">
                <h3 className="text-base font-semibold text-mm-ink">
                  Open to all tech career stages
                </h3>
                <p className="text-sm text-mm-muted">
                  Students, recent graduates, and career changers welcome. No age or location restrictions.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </section>

      {/* Application Form */}
      <section className="mm-card-coral mx-4 sm:mx-8 mb-12 sm:mb-20 text-center py-10 sm:py-12 px-6">
        <h2 className="mm-heading-md mb-4">
          Apply for the Scholarship
        </h2>
        <p className="text-sm mb-6 mx-auto">
          Ready to take the next step in your tech career? Apply now for your chance to win the $1,000 HireFit Scholarship.
        </p>
        <Link
          href="https://hirefit.live/scholarship-apply"
          className="mm-btn mm-btn-primary px-8 py-3 text-lg w-full sm:w-auto"
          target="_blank"
          rel="noopener noreferrer"
        >
          Apply Now →
        </Link>
        <p className="text-xs text-mm-muted mt-4">
          Application deadline: December 31, 2026. Winner announced: January 15, 2027.
        </p>
      </section>

      {/* Why HireFit Provides This Scholarship */}
      <section className="max-w-3xl mx-auto px-4 sm:px-8 pb-12">
        <h2 className="mm-heading-md text-mm-ink mb-6">
          Why We Created This Scholarship
        </h2>
        <div className="bg-mm-surface border border-mm-hairline rounded-lg p-6">
          <p className="text-mm-steel text-sm leading-relaxed">
            At HireFit, we're committed to making career advancement accessible to everyone. We know that breaking into tech or changing careers involves costs — from certification courses to interview attire to tools that help you get your foot in the door. This scholarship is our small way of removing one barrier so more talented people can pursue fulfilling tech careers.
          </p>
          <p className="text-mm-steel text-sm leading-relaxed mt-4">
            Beyond the financial award, we want to build a community of job seekers who support each other. Scholarship recipients will be invited to a private community group to share resources, job leads, and encouragement throughout their job search journey.
          </p>
        </div>
      </section>

      {/* Related Resources */}
      <section className="border-t border-mm-hairline bg-mm-surface py-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-8 text-center">
          <h2 className="mm-heading-sm text-mm-ink mb-6">
            Resources to Support Your Job Search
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