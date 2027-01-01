import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

const SERVICE_LINKS = [
  { name: "Web & Database Security", slug: "web-database-security" },
  { name: "Network Security", slug: "network-security" },
  { name: "Mobile App Security", slug: "mobile-app-security" },
  { name: "Database Access Assessments", slug: "database-access" },
  { name: "Crypto Recovery", slug: "crypto-recovery" },
  { name: "Crypto Wallet Recovery", slug: "crypto-wallet-recovery" },
];

export function Footer({ logoUrl }: { logoUrl?: string | null }) {
  return (
    <footer className="border-t border-white/10 bg-[#0B1918] text-[#B8C7C3]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 rounded-lg text-white">
              <BrandMark logoUrl={logoUrl} />
            </Link>
            <p className="text-sm leading-relaxed text-[#9FB2AD]">
              Professional cybersecurity experts and authorised security services.
              Vetted identities, written scope agreements, and transparent reporting.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#17302C] px-3 py-1 text-xs font-medium text-[#E2ECE9]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#55E6B0]" />
              100% Authorised Engagements
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="section-eyebrow mb-4 text-white">Services</h3>
            <ul className="space-y-2.5 text-sm">
              {SERVICE_LINKS.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="text-[#9FB2AD] transition-colors hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="section-eyebrow mb-4 text-white">Company</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/experts" className="text-[#9FB2AD] transition-colors hover:text-white">
                  Find Experts
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-[#9FB2AD] transition-colors hover:text-white">
                  About &amp; Verification
                </Link>
              </li>
              <li>
                <Link href="/get-a-quote" className="text-[#9FB2AD] transition-colors hover:text-white">
                  Start Assessment
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-[#9FB2AD] transition-colors hover:text-white">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h3 className="section-eyebrow mb-4 text-white">Contact &amp; Support</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/contact" className="text-[#9FB2AD] transition-colors hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/get-a-quote" className="text-[#9FB2AD] transition-colors hover:text-white">
                  Request a Scoped Assessment
                </Link>
              </li>
              <li className="pt-2 text-xs text-[#9FB2AD]">
                Support: <span className="text-white">security@resurgehacker.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#9FB2AD] sm:flex-row">
          <p>&copy; 2026 ResurgeHacker. All rights reserved.</p>
          <p>
            All engagements require explicit written owner authorisation and defined scope.
          </p>
        </div>
      </div>
    </footer>
  );
}
