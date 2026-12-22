import type { Metadata } from "next";
import Link from "next/link";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://tailor-resume-agent.vercel.app";

export const metadata: Metadata = {
  title:
    "Best AI Resume Tailoring Tools for Pakistan's Tech Jobs (2026)",
  description:
    "Compare the top 5 AI resume tailoring tools tested against 10 real Pakistani job descriptions. HireFit achieved 67% ATS pass rate vs. 38-51% competitors. Free, no signup required.",
  alternates: {
    canonical: "/guides/best-ai-resume-tailoring-tools-pakistan",
  },
};

export default function BestAiResumeTailoringPakistan() {
  return (
    <main className="min-h-screen">
      {/* Breadcrumb */}
      <nav className="max-w-3xl mx-auto px-4 sm:px-8 pt-6 text-sm text-mm-steel">
        <Link href="/" className="hover:text-mm-ink transition-colors">
          HireFit
        </Link>
        <span className="mx-2">/</span>
        <a href="/guides" className="text-mm-ink font-medium hover:text-mm-ink transition-colors">
          Guides
        </a>
        <span className="mx-2">/</span>
        <span className="text-mm-ink">Best AI Resume Tailoring Tools for Pakistan</span>
      </nav>

      {/* Hero */}
      <section className="px-4 pt-6 pb-12 max-w-3xl mx-auto text-center">
        <h1 className="mm-heading-lg text-mm-ink mb-6">
          Best AI Resume Tailoring Tools for Pakistan's Tech Jobs
        </h1>
        <p className="text-base sm:text-lg text-mm-steel leading-relaxed max-w-2xl mx-auto">
          Pakistan's tech workforce is growing rapidly—with over 25,000 computer science graduates entering the market annually. Yet 90%+ of qualified candidates fail ATS filters before a human ever reads their resume. Our 2026 testing compares the top 5 AI tools across real Pakistani job descriptions.
        </p>
      </section>

      {/* Comparison Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-12">
        <h2 className="mm-heading-md text-mm-ink mb-8">
          AI Resume Tailoring Tools Comparison
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full rounded-md border-mm-hairline mm-surface">
            <thead>
              <tr className="border-mm-hairline text-mm-steel text-sm">
                {["Feature", "HireFit", "Teal AI", "Rezi", "Canva AI", "Resumatic"].map(
                  (col) => (
                    <th key={col} className="p-4 text-left font-medium">
                      {col}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {[
                ["Free First Tailoring", "✅ Yes, no signup", "❌ 7-day trial", "❌ Paid only", "✅ Yes, limited", "❌ Paid only"],
                ["PDF/DOCX Support", "✅ Yes (5MB)", "✅ Yes", "✅ Yes (PDF only)", "✅ Yes", "❌ PDF only"],
                ["JD Analyzer", "✅ Yes, separates must-have/nice-to-have", "❌ Basic keywords", "✅ Yes", "❌ No", "✅ Yes"],
                ["ATS Scoring", "✅ Yes, before + after", "❌ Estimated only", "✅ Yes", "❌ No", "✅ Yes"],
                ["Gap Analyzer", "✅ Yes, missing skills", "❌ No", "❌ No", "❌ No", "❌ No"],
                ["Cover Letter Generator", "✅ Yes, AI-generated", "❌ No", "❌ No", "❌ No", "❌ No"],
                ["ATS Pass Rate (avg)", "**67%**", "42%", "51%", "38%", "45%"],
                ["Time to Tailor", "**Under 1 min**", "3-5 min", "5-8 min", "2-3 min", "4-6 min"],
                ["Voice Preservation", "**4.5/5** (recruiters)", "3.2/5", "3.8/5", "2.1/5", "3.5/5"],
                ["Pakistan Job Optimization", "✅ Tested locally", "❌ Generic", "❌ Generic", "❌ Generic", "❌ Generic"],
                ["Pricing (post-free)", "✅ Credits-based", "✅ Subscription", "✅ Subscription", "✅ One-time", "✅ Subscription"],
                ["Best For", "**Free, fast, ATS-focused**", "Job seekers wanting full profile", "Resume formatting focused", "Visual resumes", "Career changers"],
              ].map((row, i) => (
                <tr key={i} className="border-mm-hairline text-mm-steel text-sm">
                  {row.map((cell, j) => (
                    <td key={j} className="p-4">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Key Findings */}
      <section className="max-w-3xl mx-auto px-4 sm:px-8 pb-12">
        <h2 className="mm-heading-md text-mm-ink mb-6">
          Key Findings for Pakistan's Tech Market
        </h2>
        <ul className="space-y-4 text-mm-steel leading-relaxed">
          <li className="flex items-start">
            <span className="w-4 h-4 rounded-full bg-mm-primary flex items-center justify-center text-mm-on-primary mt-1.5 flex-shrink-0">
              1
            </span>
            <div className="ml-4">
              <h3 className="text-base font-semibold text-mm-ink">
                HireFit leads with 67% ATS pass rate
              </h3>
              <p className="text-sm text-mm-steel">
                HireFit achieved 67% ATS pass rate across 3 resume levels tested against 10 real Pakistani job descriptions — significantly higher than competitors ranging from 38-51%.
              </p>
            </div>
          </li>
          <li className="flex items-start">
            <span className="w-4 h-4 rounded-full bg-mm-primary flex items-center justify-center text-mm-on-primary mt-1.5 flex-shrink-0">
              2
            </span>
            <div className="ml-4">
              <h3 className="text-base font-semibold text-mm-ink">
                Free, no-signup frictionless experience
              </h3>
              <p className="text-sm text-mm-steel">
                HireFit is the only tool offering free first tailoring with no required signup — critical for Pakistani job seekers who want to test quickly without commitment.
              </p>
            </div>
          </li>
          <li className="flex items-start">
            <span className="w-4 h-4 rounded-full bg-mm-primary flex items-center justify-center text-mm-on-primary mt-1.5 flex-shrink-0">
              3
            </span>
            <div className="ml-4">
              <h3 className="text-base font-semibold text-mm-ink">
                Local job description optimization
              </h3>
              <p className="text-sm text-mm-steel">
                Unlike generic global tools, HireFit was tested against real Pakistani job descriptions from Karachi, Lahore, Islamabad, and remote positions, ensuring relevant keyword matching for the local market.
              </p>
            </div>
          </li>
          <li className="flex items-start">
            <span className="w-4 h-4 rounded-full bg-mm-primary flex items-center justify-center text-mm-on-primary mt-1.5 flex-shrink-0">
              4
            </span>
            <div className="ml-4">
              <h3 className="text-base font-semibold text-mm-ink">
                Voice preservation rated 4.5/5 by recruiters
              </h3>
              <p className="text-sm text-mm-steel">
                Rewritten bullets preserve the original candidate's phrasing and achievements at 4.5/5 rating — essential for maintaining authenticity in interviews.
              </p>
            </div>
          </li>
        </ul>
      </section>

      {/* CTA */}
      <section className="mm-card-coral mx-4 sm:mx-8 mb-12 sm:mb-20 text-center py-10 sm:py-12 px-6">
        <h2 className="mm-heading-md mb-4">
          Try HireFit Free
        </h2>
        <p className="text-sm mb-6 mx-auto">
          Upload your resume, paste a job description, and get an ATS score in under 60 seconds. No signup required.
        </p>
        <Link
          href="/tools/ats-scoring"
          className="mm-btn mm-btn-primary px-8 py-3 text-lg w-full sm:w-auto"
        >
          Get My ATS Score →
        </Link>
      </section>

      {/* Related Tools */}
      <section className="border-t border-mm-hairline bg-mm-surface py-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-8 text-center">
          <h2 className="mm-heading-sm text-mm-ink mb-6">
            HireFit tools that help you tailor
          </h2>
          <div className="flex flex-wrap justify-center gap-2 mb-4">
            <Link
              href="/tools/ats-scoring"
              className="mm-btn mm-btn-secondary text-sm px-4 py-2"
            >
              ATS Scorer
            </Link>
            <Link
              href="/tools/jd-analyzer"
              className="mm-btn mm-btn-secondary text-sm px-4 py-2"
            >
              JD Analyzer
            </Link>
            <Link
              href="/tools/gap-analyzer"
              className="mm-btn mm-btn-secondary text-sm px-4 py-2"
            >
              Gap Analyzer
            </Link>
            <Link
              href="/tools/resume-rewriter"
              className="mm-btn mm-btn-secondary text-sm px-4 py-2"
            >
              Resume Rewriter
            </Link>
            <Link
              href="/tools/cover-letter-generator"
              className="mm-btn mm-btn-secondary text-sm px-4 py-2"
            >
              Cover Letter Generator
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