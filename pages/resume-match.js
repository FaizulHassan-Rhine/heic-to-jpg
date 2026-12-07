import { FileSearch } from "lucide-react";
import SEO from "../components/SEO";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";

export default function ResumeMatchPage() {
  return (
    <>
      <SEO
        title="Resume Match"
        url="/resume-match"
        description="Compare your resume with job descriptions and get AI-powered match insights, keyword gaps, and ATS improvement suggestions."
        keywords="resume match, ATS checker, resume score, job description match, resume keyword analyzer"
        noindex
      />

      <ToolPageShell wide>
        <ToolPageHeader
          align="start"
          icon={FileSearch}
          badge="AI resume tool"
          title="Resume Match"
          description="Compare your resume with a job description and get match insights, keyword gaps, and ATS suggestions."
        />
        <div className="overflow-hidden rounded-xl border border-border-strong bg-card shadow-sm">
          <iframe
            src="https://match-resumes.vercel.app/"
            title="Resume Match"
            className="block h-[calc(100vh-16rem)] min-h-[560px] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allow="clipboard-read; clipboard-write"
          />
        </div>
      </ToolPageShell>
    </>
  );
}
