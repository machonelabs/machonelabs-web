import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { StartFlow } from "@/components/StartFlow";

export const metadata: Metadata = {
  title: "Start your project",
  description:
    "Answer a few quick questions and get a suggested plan for your website, app, SaaS or AI automation from Mach One Labs.",
  alternates: { canonical: "/start" },
};

export default function StartPage() {
  return (
    <div className="start-shell">
      <header className="start-top">
        <Link href="/" className="brand" aria-label="Mach One Labs home">
          <LogoMark />
          <span>Mach One Labs</span>
        </Link>
        <div className="header-right">
          <ThemeToggle />
          <Link href="/" className="start-close" aria-label="Close and go back to the homepage">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </Link>
        </div>
      </header>
      <main>
        <StartFlow />
      </main>
    </div>
  );
}
