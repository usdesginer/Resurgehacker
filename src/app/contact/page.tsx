import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, ShieldCheck } from "lucide-react";
import { ContactFormClient } from "@/components/ContactFormClient";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach the ResurgeHacker operations and verification team for business enquiries, expert applications, or trust questions.",
};

export default function ContactPage() {
  return (
    <>
      <section className="bg-[#0B1918] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="section-eyebrow text-[#9AC5B8]">Contact &amp; Support</span>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl">
            Contact ResurgeHacker
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[#B8C7C3]">
            Have a question about expert verification, enterprise assessments, or scope
            authorisation? Send our team a message.
          </p>
        </div>
      </section>

      <section className="bg-[#F5F4EE] py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="rounded-2xl border border-[#DCE3DF] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            <h2 className="font-heading text-xl font-bold text-[#0B1918]">
              Send us a message
            </h2>
            <p className="mt-1 mb-6 text-sm text-[#52635F]">
              Looking for a project estimate from a specialist?{" "}
              <Link href="/get-a-quote" className="font-semibold text-[#16835C] hover:underline">
                Start our guided assessment scope
              </Link>{" "}
              instead.
            </p>
            <ContactFormClient />
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-[#DCE3DF] bg-white p-6 shadow-sm">
              <Mail className="h-5 w-5 text-[#17302C]" />
              <h3 className="mt-3 font-heading text-base font-bold text-[#0B1918]">
                Direct channels
              </h3>
              <p className="mt-1 text-sm text-[#52635F]">
                General &amp; business enquiries:{" "}
                <span className="font-medium text-[#0B1918]">
                  security@resurgehacker.com
                </span>
              </p>
              <p className="mt-1 text-sm text-[#52635F]">
                Expert verification team:{" "}
                <span className="font-medium text-[#0B1918]">
                  vetting@resurgehacker.com
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE3DF] bg-white p-6 shadow-sm">
              <Clock className="h-5 w-5 text-[#16835C]" />
              <h3 className="mt-3 font-heading text-base font-bold text-[#0B1918]">
                Response goal
              </h3>
              <p className="mt-1 text-sm text-[#52635F]">
                Quote requests and support enquiries are reviewed within 24 hours by our
                marketplace team.
              </p>
            </div>

            <div className="rounded-2xl bg-[#17302C] p-6 text-white">
              <ShieldCheck className="h-5 w-5 text-[#55E6B0]" />
              <h3 className="mt-3 font-heading text-base font-bold">
                Authorised work only
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#B8C7C3]">
                Please never transmit sensitive credentials, private keys, or seed
                phrases via contact forms.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
