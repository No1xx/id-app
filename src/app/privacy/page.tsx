import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata: Metadata = {
  title: "Privacy",
  description: "IDRoute collects as little personal information as possible. Questionnaire answers stay on your device.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen px-4 py-6 sm:px-6">
      <section className="paper-shadow mx-auto max-w-3xl rounded-[1.75rem] border border-[var(--line)] bg-[var(--paper)] px-5 py-8 sm:px-10 sm:py-12">
        <Logo />
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-[var(--brand)]">Privacy</p>
        <h1 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">The safest personal document is one IDRoute never receives.</h1>
        <div className="mt-8 space-y-5 text-base leading-7 text-[var(--muted)]">
          <p>IDRoute is independent navigation software. It is not a government agency and it does not verify your identity.</p>
          <p>The questionnaire asks only yes/no and status questions such as whether you have a document and whether it is current. Answers stay in this browser session. We do not ask for Social Security numbers, driver-license numbers, uploads, scans, or biometrics.</p>
          <p>Reference data — jurisdictions, official sources, and encoded rules — is public government information stored so we can show you a route. It is not your personal file.</p>
          <p>If we cannot derive an answer from verified, published sources, IDRoute will say the requirements are unavailable rather than guess.</p>
          <p>Do not rely on IDRoute as legal advice or as a determination of eligibility to vote or to obtain identification. Always confirm current requirements with the linked official source.</p>
        </div>
        <Link href="/" className="mt-10 inline-flex min-h-12 items-center rounded-full bg-[var(--ink)] px-6 font-bold text-white">Back to IDRoute</Link>
      </section>
    </main>
  );
}
