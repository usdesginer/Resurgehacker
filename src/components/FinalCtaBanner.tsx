import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function FinalCtaBanner() {
  return (
    <section className="relative overflow-hidden bg-[#0B1918] py-16 sm:py-20">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(23,48,44,0.85),transparent_60%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <span className="section-eyebrow inline-block rounded-full border border-white/15 bg-[#17302C] px-3.5 py-1 text-[#B8D8CE]">
          Get Started Today
        </span>
        <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Ready to secure your business?
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-base text-[#B8C7C3] sm:text-lg">
          Find the right cybersecurity professional for your needs. Browse verified
          specialists or request a scoped quote today.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link
            href="/experts"
            className="primary-button inline-flex w-full items-center justify-center gap-2 rounded-lg px-6 py-3.5 text-sm font-semibold shadow-sm sm:w-auto"
          >
            <span>Find an expert</span>
            <ArrowRight className="btn-arrow h-4 w-4" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex w-full items-center justify-center rounded-lg border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
          >
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
