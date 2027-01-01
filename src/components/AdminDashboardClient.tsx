"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FolderPlus,
  HelpCircle,
  Image as ImageIcon,
  LogOut,
  Mail,
  MessageSquareCheck,
  MessageSquarePlus,
  Plus,
  Radio,
  RotateCcw,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import type {
  Category,
  ContactMessage,
  Expert,
  FaqItem,
  MarketplaceStats,
  ModerationStatus,
  PlatformImageSlot,
  PlatformSettings,
  QuoteRequest,
  QuoteStatus,
  Review,
} from "@/lib/types";
import { VerifiedBadge } from "@/components/VerifiedBadge";

type AdminTab =
  | "experts"
  | "register"
  | "quotes"
  | "reviews"
  | "messages"
  | "content"
  | "branding";

const BRANDING_SLOTS: {
  slot: PlatformImageSlot;
  title: string;
  description: string;
  defaultValue: string | null;
  previewBg: string;
}[] = [
  {
    slot: "logoUrl",
    title: "Platform Logo",
    description:
      "Displayed in the navigation bar and footer. Recommended: transparent PNG or SVG (max 5 MB).",
    defaultValue: null,
    previewBg: "bg-[#101B32]",
  },
  {
    slot: "heroImageUrl",
    title: "Homepage Hero Background",
    description:
      "Wide background photograph behind the main homepage search & headline section.",
    defaultValue: "/images/hero-cybersecurity.jpg",
    previewBg: "bg-[#091426]",
  },
  {
    slot: "trustImageUrl",
    title: "Trust & Server-Room Image",
    description:
      "Shown in the homepage Trust & Verification section and About page header.",
    defaultValue: "/images/trust-server-room.jpg",
    previewBg: "bg-[#091426]",
  },
  {
    slot: "directoryBannerUrl",
    title: "Find Experts Header Banner",
    description:
      "Wide background image for the Security Services / Find Experts directory header.",
    defaultValue: "/images/directory-banner.jpg",
    previewBg: "bg-[#091426]",
  },
];

export function AdminDashboardClient({
  adminEmail,
  initialExperts,
  initialCategories,
  initialQuotes,
  initialReviews,
  initialContacts,
  initialFaqs,
  initialStats,
  initialSettings,
}: {
  adminEmail: string;
  initialExperts: Expert[];
  initialCategories: Category[];
  initialQuotes: QuoteRequest[];
  initialReviews: Review[];
  initialContacts: ContactMessage[];
  initialFaqs: FaqItem[];
  initialStats: MarketplaceStats;
  initialSettings: PlatformSettings;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>("experts");
  const [experts, setExperts] = useState<Expert[]>(initialExperts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [quotes, setQuotes] = useState<QuoteRequest[]>(initialQuotes);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [contacts, setContacts] = useState<ContactMessage[]>(initialContacts);
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs);
  const [settings, setSettings] = useState<PlatformSettings>(initialSettings);
  const [realtimeLive, setRealtimeLive] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<PlatformImageSlot | null>(
    null
  );
  const [brandingError, setBrandingError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  // Register Expert form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [biography, setBiography] = useState("");
  const [skills, setSkills] = useState("OWASP, Penetration Testing");
  const [certifications, setCertifications] = useState("OSCP, CISSP");
  const [experienceYears, setExperienceYears] = useState(6);
  const [experienceSummary, setExperienceSummary] = useState("");
  const [location, setLocation] = useState("Remote / Global");
  const [responseTime, setResponseTime] = useState("< 12h");
  const [selectedCats, setSelectedCats] = useState<string[]>([
    initialCategories[0]?.slug || "web-database-security",
  ]);
  const [verified, setVerified] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [savingExpert, setSavingExpert] = useState(false);
  const [expertError, setExpertError] = useState<string | null>(null);

  // Add FAQ state
  const [faqQ, setFaqQ] = useState("");
  const [faqA, setFaqA] = useState("");

  // Add Category state
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Add Client Testimony state
  const [testimonyCustomerName, setTestimonyCustomerName] = useState("");
  const [testimonyExpertId, setTestimonyExpertId] = useState(
    initialExperts[0]?.id || ""
  );
  const [testimonyCategory, setTestimonyCategory] = useState(
    initialCategories[0]?.name || "Web & Database Security"
  );
  const [testimonyRating, setTestimonyRating] = useState(5);
  const [testimonyText, setTestimonyText] = useState("");
  const [testimonyPublishNow, setTestimonyPublishNow] = useState(true);
  const [savingTestimony, setSavingTestimony] = useState(false);
  const [testimonyError, setTestimonyError] = useState<string | null>(null);
  const [reviewExpertFilter, setReviewExpertFilter] = useState<string>("all");

  // Quick Per-Expert Review Modal state (launched from any expert row)
  const [modalExpert, setModalExpert] = useState<Expert | null>(null);
  const [modalCustomerName, setModalCustomerName] = useState("");
  const [modalCategory, setModalCategory] = useState(
    initialCategories[0]?.name || "Web & Database Security"
  );
  const [modalRating, setModalRating] = useState(5);
  const [modalReviewText, setModalReviewText] = useState("");
  const [modalPublishNow, setModalPublishNow] = useState(true);
  const [savingModalReview, setSavingModalReview] = useState(false);
  const [modalReviewError, setModalReviewError] = useState<string | null>(null);

  function getPrimaryCategoryName(expert?: Expert | null): string {
    if (!expert) return categories[0]?.name || "Web & Database Security";
    const matched = categories.find((c) => expert.categorySlugs.includes(c.slug));
    return matched?.name || categories[0]?.name || "Web & Database Security";
  }

  function openExpertReviewModal(expert: Expert) {
    setModalExpert(expert);
    setModalCustomerName("");
    setModalCategory(getPrimaryCategoryName(expert));
    setModalRating(5);
    setModalReviewText("");
    setModalPublishNow(true);
    setModalReviewError(null);
  }

  const pendingQuotesCount = quotes.filter((q) => q.status === "pending").length;
  const pendingReviewsCount = reviews.filter(
    (r) => r.moderationStatus === "pending"
  ).length;
  const verifiedCount = experts.filter((e) => e.verified).length;
  const ratedVerified = experts.filter((e) => e.verified && e.rating > 0);
  const liveAverageRating =
    ratedVerified.length > 0
      ? ratedVerified.reduce((acc, e) => acc + e.rating, 0) /
        ratedVerified.length
      : initialStats.averageRating;

  const refreshAdminLists = useCallback(async () => {
    try {
      const [expRes, quoteRes, revRes, msgRes, catRes, faqRes, setRes] =
        await Promise.all([
          fetch("/api/experts?includeUnverified=true&sort=newest"),
          fetch("/api/quotes"),
          fetch("/api/reviews"),
          fetch("/api/contact"),
          fetch("/api/categories"),
          fetch("/api/faqs"),
          fetch("/api/platform-settings"),
        ]);

      if (expRes.ok) {
        const d = await expRes.json();
        if (Array.isArray(d.experts)) setExperts(d.experts);
      }
      if (quoteRes.ok) {
        const d = await quoteRes.json();
        if (Array.isArray(d.quoteRequests)) setQuotes(d.quoteRequests);
      }
      if (revRes.ok) {
        const d = await revRes.json();
        if (Array.isArray(d.reviews)) setReviews(d.reviews);
      }
      if (msgRes.ok) {
        const d = await msgRes.json();
        if (Array.isArray(d.contactMessages)) setContacts(d.contactMessages);
      }
      if (catRes.ok) {
        const d = await catRes.json();
        if (Array.isArray(d.categories)) setCategories(d.categories);
      }
      if (faqRes.ok) {
        const d = await faqRes.json();
        if (Array.isArray(d.faqItems)) setFaqs(d.faqItems);
      }
      if (setRes.ok) {
        const d = await setRes.json();
        if (d.settings) setSettings(d.settings);
      }
    } catch {
      // Ignore transient network errors during realtime refresh
    }
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    const scheduleSync = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        void refreshAdminLists();
        router.refresh();
      }, 250);
    };

    const channel = supabase
      .channel("admin-realtime-dashboard")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "quote_requests" },
        scheduleSync
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "experts" },
        scheduleSync
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reviews" },
        scheduleSync
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "contact_messages" },
        scheduleSync
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "categories" },
        scheduleSync
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "faq_items" },
        scheduleSync
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "platform_settings" },
        scheduleSync
      )
      .subscribe((status) => {
        setRealtimeLive(status === "SUBSCRIBED");
      });

    return () => {
      if (timer) clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [refreshAdminLists, router]);

  async function handleSignOut() {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  }

  async function handleDeleteExpert(id: string, name: string) {
    const res = await fetch(`/api/experts/${id}`, { method: "DELETE" });
    if (res.ok) {
      setExperts((prev) => prev.filter((e) => e.id !== id));
      setBanner(`Removed expert "${name}".`);
      router.refresh();
    }
  }

  async function handleContactStatus(id: string, status: "new" | "resolved") {
    const res = await fetch(`/api/contact/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const { contactMessage } = await res.json();
      setContacts((prev) =>
        prev.map((m) => (m.id === id ? contactMessage : m))
      );
      setBanner(`Contact message marked as ${status}.`);
    }
  }

  function toggleCategory(slug: string) {
    setSelectedCats((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  async function handleRegisterExpert(e: FormEvent) {
    e.preventDefault();
    setExpertError(null);
    setSavingExpert(true);
    try {
      const res = await fetch("/api/experts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          jobTitle,
          shortDescription,
          biography: biography || shortDescription,
          skills,
          certifications,
          experienceYears,
          experienceSummary:
            experienceSummary ||
            `${experienceYears}+ years delivering authorised cybersecurity assessments.`,
          location,
          responseTime,
          categorySlugs: selectedCats,
          verified,
          featured,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setExpertError(data.error || "Unable to register expert.");
        return;
      }
      setExperts((prev) => [data.expert, ...prev]);
      setBanner(
        `Registered ${data.expert.fullName} (${
          data.expert.verified ? "Verified" : "Pending approval"
        }).`
      );
      setFullName("");
      setEmail("");
      setJobTitle("");
      setShortDescription("");
      setBiography("");
      setExperienceSummary("");
      setActiveTab("experts");
      router.refresh();
    } catch {
      setExpertError("Network error while registering expert.");
    } finally {
      setSavingExpert(false);
    }
  }

  async function handleToggleExpert(
    id: string,
    patch: { verified?: boolean; featured?: boolean }
  ) {
    const res = await fetch(`/api/experts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const { expert } = await res.json();
      setExperts((prev) => prev.map((e) => (e.id === id ? { ...e, ...expert } : e)));
      setBanner("Expert status updated.");
    }
  }

  async function handleQuoteStatus(id: string, status: QuoteStatus) {
    const res = await fetch(`/api/quotes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const { quote } = await res.json();
      setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, ...quote } : q)));
      setBanner(`Quote ${id} marked as ${status}.`);
      router.refresh();
    }
  }

  async function handleReviewModeration(
    id: string,
    moderationStatus: ModerationStatus
  ) {
    const res = await fetch(`/api/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moderationStatus }),
    });
    if (res.ok) {
      const { review } = await res.json();
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...review } : r))
      );
      setBanner(`Review marked as ${moderationStatus}.`);
      router.refresh();
    }
  }

  async function handleCreateTestimony(e: FormEvent) {
    e.preventDefault();
    setTestimonyError(null);
    const resolvedExpertId = testimonyExpertId || experts[0]?.id || "";
    if (!resolvedExpertId) {
      setTestimonyError("Register at least one expert before adding a client testimony.");
      return;
    }

    setSavingTestimony(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expertId: resolvedExpertId,
          customerName: testimonyCustomerName,
          serviceCategory: testimonyCategory,
          rating: testimonyRating,
          review: testimonyText,
          moderationStatus: testimonyPublishNow ? "approved" : "pending",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTestimonyError(data.error || "Unable to save client testimony.");
        return;
      }
      setReviews((prev) => [data.review, ...prev]);
      setTestimonyCustomerName("");
      setTestimonyText("");
      setTestimonyRating(5);
      setBanner(
        testimonyPublishNow
          ? `Published client testimony from "${data.review.customerName}".`
          : `Saved client testimony from "${data.review.customerName}" as pending.`
      );
      await refreshAdminLists();
      router.refresh();
    } catch {
      setTestimonyError("Network error while saving client testimony.");
    } finally {
      setSavingTestimony(false);
    }
  }

  async function handleDeleteReview(id: string, customerName: string) {
    const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setBanner(`Removed testimony from "${customerName}".`);
      await refreshAdminLists();
      router.refresh();
    }
  }

  async function handleModalReviewSubmit(e: FormEvent) {
    e.preventDefault();
    if (!modalExpert) return;
    setModalReviewError(null);
    setSavingModalReview(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expertId: modalExpert.id,
          customerName: modalCustomerName,
          serviceCategory: modalCategory,
          rating: modalRating,
          review: modalReviewText,
          moderationStatus: modalPublishNow ? "approved" : "pending",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setModalReviewError(data.error || "Unable to save customer review.");
        return;
      }
      setReviews((prev) => [data.review, ...prev]);
      const targetName = modalExpert.fullName;
      setModalExpert(null);
      setBanner(
        modalPublishNow
          ? `Published customer review for ${targetName}.`
          : `Saved pending customer review for ${targetName}.`
      );
      await refreshAdminLists();
      router.refresh();
    } catch {
      setModalReviewError("Network error while saving customer review.");
    } finally {
      setSavingModalReview(false);
    }
  }

  async function handleAddFaq(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: faqQ, answer: faqA }),
    });
    if (res.ok) {
      const { faqItem } = await res.json();
      setFaqs((prev) => [...prev, faqItem]);
      setFaqQ("");
      setFaqA("");
      setBanner("FAQ item added to homepage.");
    }
  }

  async function handleAddCategory(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: catName, description: catDesc }),
    });
    if (res.ok) {
      const { category } = await res.json();
      setCategories((prev) => [...prev, category]);
      setCatName("");
      setCatDesc("");
      setBanner(`Category "${category.name}" created.`);
    }
  }

  return (
    <div className="space-y-8">
      {/* Authenticated Session & Realtime Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-5 py-3.5 shadow-sm sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-semibold text-[#17233A]">
            Signed in as <span className="text-[#1769E8]">{adminEmail}</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold ${
              realtimeLive
                ? "bg-[#18B99A]/10 text-[#0E856E]"
                : "bg-slate-100 text-[#66748A]"
            }`}
          >
            <Radio className="h-3 w-3" />
            {realtimeLive ? "Realtime Live" : "Connecting Realtime..."}
          </span>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#17233A] hover:bg-[#F3F6FC] cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign out</span>
        </button>
      </div>

      {/* Live KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#66748A]">
            Verified Experts
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-[#17233A]">
            {verifiedCount}
            <span className="ml-2 text-sm font-normal text-[#66748A]">
              / {experts.length} total
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#66748A]">
            Pending Quotes
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-[#1769E8]">
            {pendingQuotesCount}
            <span className="ml-2 text-sm font-normal text-[#66748A]">
              / {quotes.length} total
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#66748A]">
            Reviews to Moderate
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-[#18B99A]">
            {pendingReviewsCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#66748A]">
            Average Rating
          </p>
          <p className="mt-2 font-heading text-3xl font-bold text-[#17233A]">
            {liveAverageRating.toFixed(1)}/5
          </p>
        </div>
      </div>

      {banner && (
        <div className="flex items-center justify-between rounded-xl border border-[#18B99A]/30 bg-[#18B99A]/10 px-4 py-3 text-sm font-medium text-[#0E856E]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#18B99A]" />
            {banner}
          </span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3">
        {[
          { id: "experts", label: `Experts (${experts.length})`, icon: UserCheck },
          { id: "register", label: "Register New Expert", icon: UserPlus },
          { id: "quotes", label: `Quote Requests (${quotes.length})`, icon: ClipboardList },
          {
            id: "reviews",
            label: `Testimonials & Reviews (${reviews.length})`,
            icon: MessageSquareCheck,
          },
          {
            id: "messages",
            label: `Messages (${contacts.length})`,
            icon: Mail,
          },
          { id: "content", label: "Categories & FAQs", icon: FolderPlus },
          { id: "branding", label: "Branding & Images", icon: ImageIcon },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-[#1769E8] text-white shadow-sm"
                  : "bg-white text-[#17233A] border border-[#E2E8F0] hover:bg-[#F3F6FC]"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Experts Management */}
      {activeTab === "experts" && (
        <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-6 py-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-[#17233A]">
                Expert Roster &amp; Verification Approvals
              </h2>
              <p className="text-xs text-[#66748A]">
                Only verified experts appear in the public Find Experts directory.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("register")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1769E8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1358C4] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Register Expert
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F3F6FC] text-xs font-semibold uppercase tracking-wider text-[#66748A]">
                <tr>
                  <th className="px-6 py-3">Expert</th>
                  <th className="px-6 py-3">Specialisation</th>
                  <th className="px-6 py-3">Rating</th>
                  <th className="px-6 py-3">Verification</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {experts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-10 text-center text-sm text-[#66748A]"
                    >
                      No experts registered yet. Click &ldquo;Register Expert&rdquo;
                      to add your first verified specialist.
                    </td>
                  </tr>
                ) : (
                  experts.map((expert) => (
                    <tr key={expert.id} className="hover:bg-[#F3F6FC]/50">
                      <td className="px-6 py-4">
                        <p className="font-semibold text-[#17233A]">{expert.fullName}</p>
                        <p className="text-xs text-[#66748A]">{expert.email}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-xs font-medium text-[#17233A]">
                          {expert.jobTitle}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#66748A]">
                          {expert.location}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold text-[#17233A]">
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {expert.rating.toFixed(1)} ({expert.reviewCount})
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {expert.verified ? (
                          <VerifiedBadge label="Verified" />
                        ) : (
                          <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                            Pending Review
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleExpert(expert.id, {
                                verified: !expert.verified,
                              })
                            }
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              expert.verified
                                ? "border border-[#E2E8F0] bg-white text-[#66748A] hover:text-[#17233A]"
                                : "bg-[#18B99A] text-white hover:bg-[#139E83]"
                            }`}
                          >
                            {expert.verified ? "Revoke" : "Approve"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleExpert(expert.id, {
                                featured: !expert.featured,
                              })
                            }
                            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                              expert.featured
                                ? "border-[#1769E8] bg-[#1769E8]/10 text-[#1769E8]"
                                : "border-[#E2E8F0] text-[#66748A]"
                            }`}
                          >
                            {expert.featured ? "Featured" : "Feature"}
                          </button>
                          <button
                            type="button"
                            onClick={() => openExpertReviewModal(expert)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#C5E4D6] bg-[#EDF7F2] px-2.5 py-1.5 text-xs font-semibold text-[#166E4E] hover:bg-[#DDF1E7] cursor-pointer"
                          >
                            <MessageSquarePlus className="h-3.5 w-3.5" />
                            <span>Add Review</span>
                          </button>
                          <Link
                            href={`/experts/${expert.slug}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-semibold text-[#17233A] hover:text-[#1769E8]"
                          >
                            <span>Profile</span>
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteExpert(expert.id, expert.fullName)
                            }
                            aria-label={`Remove ${expert.fullName}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Register New Expert */}
      {activeTab === "register" && (
        <form
          onSubmit={handleRegisterExpert}
          className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8 space-y-5"
        >
          <div>
            <h2 className="font-heading text-xl font-bold text-[#17233A]">
              Register a Cybersecurity Expert
            </h2>
            <p className="mt-1 text-sm text-[#66748A]">
              Add a new specialist profile to the ResurgeHacker directory and assign
              their authorised service categories.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
                Full name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Nadia Al-Khoury"
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
                Professional email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="expert@domain.com"
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
                Job title / specialisation
              </label>
              <input
                type="text"
                required
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g. Cloud & Network Penetration Tester"
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
                  Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
                  Years exp.
                </label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
              Short card summary
            </label>
            <input
              type="text"
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="One-sentence summary shown on directory cards..."
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
              Full biography
            </label>
            <textarea
              rows={3}
              value={biography}
              onChange={(e) => setBiography(e.target.value)}
              placeholder="Detailed background, methodology, and deliverables..."
              className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
                Skills (comma-separated)
              </label>
              <input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
                Certifications (comma-separated)
              </label>
              <input
                type="text"
                value={certifications}
                onChange={(e) => setCertifications(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#17233A]">
                Response time
              </label>
              <input
                type="text"
                value={responseTime}
                onChange={(e) => setResponseTime(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2.5 text-sm focus:border-[#1769E8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-[#17233A]">
              Assigned service categories
            </span>
            <div className="grid gap-2 sm:grid-cols-3">
              {categories.map((cat) => (
                <label
                  key={cat.id}
                  className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F3F6FC] px-3 py-2 text-xs font-medium text-[#17233A] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedCats.includes(cat.slug)}
                    onChange={() => toggleCategory(cat.slug)}
                    className="rounded text-[#1769E8]"
                  />
                  <span>{cat.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm text-[#17233A] cursor-pointer">
              <input
                type="checkbox"
                checked={verified}
                onChange={(e) => setVerified(e.target.checked)}
                className="h-4 w-4 rounded text-[#18B99A]"
              />
              <span>Identity &amp; credentials verified (publish immediately)</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-[#17233A] cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 rounded text-[#1769E8]"
              />
              <span>Featured expert</span>
            </label>
          </div>

          {expertError && <p className="text-xs text-red-600">{expertError}</p>}

          <button
            type="submit"
            disabled={savingExpert}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1769E8] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1358C4] disabled:opacity-60 cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{savingExpert ? "Registering..." : "Register Expert"}</span>
          </button>
        </form>
      )}

      {/* TAB 3: Quote Requests */}
      {activeTab === "quotes" && (
        <div className="space-y-4">
          {quotes.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#66748A]">
              No quote requests yet. New requests submitted by visitors will appear here
              in real time.
            </div>
          ) : (
            quotes.map((quote) => (
              <div
                key={quote.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#66748A]">
                        {quote.id}
                      </span>
                      <span className="rounded-full bg-[#F3F6FC] px-2.5 py-0.5 text-xs font-semibold text-[#1769E8]">
                        {quote.serviceCategory}
                      </span>
                      <span className="rounded-full bg-[#18B99A]/10 px-2.5 py-0.5 text-xs font-medium text-[#0E856E]">
                        {quote.budgetRange}
                      </span>
                    </div>
                    <h3 className="mt-2 font-heading text-base font-bold text-[#17233A]">
                      {quote.customerName}{" "}
                      <span className="font-normal text-sm text-[#66748A]">
                        ({quote.customerEmail})
                      </span>
                    </h3>
                    {quote.expertName && (
                      <p className="mt-0.5 text-xs font-medium text-[#1769E8]">
                        Requested expert: {quote.expertName}
                      </p>
                    )}
                    <p className="mt-2 text-sm text-[#66748A]">{quote.description}</p>
                  </div>

                  <div className="shrink-0">
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#66748A]">
                      Status
                    </label>
                    <select
                      value={quote.status}
                      onChange={(e) =>
                        handleQuoteStatus(quote.id, e.target.value as QuoteStatus)
                      }
                      className="rounded-lg border border-[#E2E8F0] bg-[#F3F6FC] px-3 py-2 text-xs font-semibold text-[#17233A]"
                    >
                      <option value="pending">Pending</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="accepted">Accepted</option>
                      <option value="declined">Declined</option>
                    </select>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: Client Testimonials & Review Moderation */}
      {activeTab === "reviews" && (
        <div className="space-y-6">
          {/* Add Client Testimony Form */}
          <form
            onSubmit={handleCreateTestimony}
            className="space-y-4 rounded-2xl border border-[#DCE3DF] bg-white p-6 shadow-sm sm:p-8"
          >
            <div>
              <h2 className="font-heading text-xl font-bold text-[#0B1918]">
                Add Client Testimony
              </h2>
              <p className="mt-1 text-sm text-[#52635F]">
                Publish verified client testimonials to the homepage &ldquo;What clients
                say&rdquo; section and the assigned expert&apos;s profile.
              </p>
            </div>

            {experts.length === 0 ? (
              <div className="rounded-xl border border-[#DCE3DF] bg-[#F5F4EE] p-5 text-sm text-[#52635F]">
                <p className="font-medium text-[#0B1918]">
                  Register an expert first to link client testimonials.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("register")}
                  className="primary-button mt-3 inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Register New Expert</span>
                </button>
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="admin-testimony-client"
                      className="mb-1.5 block text-sm font-medium text-[#0B1918]"
                    >
                      Client name &amp; role
                    </label>
                    <input
                      id="admin-testimony-client"
                      type="text"
                      required
                      value={testimonyCustomerName}
                      onChange={(e) => setTestimonyCustomerName(e.target.value)}
                      placeholder="e.g. Sarah K., VP of Engineering"
                      className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] focus:border-[#16835C] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-testimony-expert"
                      className="mb-1.5 block text-sm font-medium text-[#0B1918]"
                    >
                      Expert
                    </label>
                    <select
                      id="admin-testimony-expert"
                      value={testimonyExpertId || experts[0]?.id || ""}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setTestimonyExpertId(nextId);
                        const chosen = experts.find((ex) => ex.id === nextId);
                        if (chosen) {
                          setTestimonyCategory(getPrimaryCategoryName(chosen));
                        }
                      }}
                      className="w-full rounded-lg border border-[#DCE3DF] bg-[#F5F4EE] px-3.5 py-2.5 text-sm font-medium text-[#0B1918] focus:border-[#16835C] focus:bg-white focus:outline-none"
                    >
                      {experts.map((exp) => (
                        <option key={exp.id} value={exp.id}>
                          {exp.fullName} — {exp.jobTitle}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="admin-testimony-category"
                      className="mb-1.5 block text-sm font-medium text-[#0B1918]"
                    >
                      Service category
                    </label>
                    <select
                      id="admin-testimony-category"
                      value={testimonyCategory}
                      onChange={(e) => setTestimonyCategory(e.target.value)}
                      className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] focus:border-[#16835C] focus:outline-none"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                      <option value="Cybersecurity Engagement">
                        Cybersecurity Engagement
                      </option>
                    </select>
                  </div>

                  <div>
                    <span className="mb-1.5 block text-sm font-medium text-[#0B1918]">
                      Rating
                    </span>
                    <div className="flex h-[42px] items-center gap-2 rounded-lg border border-[#DCE3DF] bg-[#F5F4EE] px-3.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setTestimonyRating(star)}
                          aria-label={`Set rating to ${star} stars`}
                          className="cursor-pointer"
                        >
                          <Star
                            className={`h-4.5 w-4.5 ${
                              star <= testimonyRating
                                ? "fill-amber-500 text-amber-500"
                                : "text-[#CBD5E1]"
                            }`}
                          />
                        </button>
                      ))}
                      <span className="ml-2 text-xs font-semibold text-[#0B1918]">
                        {testimonyRating}/5
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-testimony-text"
                    className="mb-1.5 block text-sm font-medium text-[#0B1918]"
                  >
                    Client testimony
                  </label>
                  <textarea
                    id="admin-testimony-text"
                    rows={3}
                    required
                    value={testimonyText}
                    onChange={(e) => setTestimonyText(e.target.value)}
                    placeholder="Enter the client's feedback on the security engagement, reporting quality, and outcomes..."
                    className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] focus:border-[#16835C] focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-2 text-sm text-[#0B1918] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={testimonyPublishNow}
                    onChange={(e) => setTestimonyPublishNow(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#16835C]"
                  />
                  <span>Publish immediately (approved for homepage &amp; expert profile)</span>
                </label>

                {testimonyError && (
                  <p className="text-xs text-red-600">{testimonyError}</p>
                )}

                <button
                  type="submit"
                  disabled={savingTestimony}
                  className="primary-button inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>{savingTestimony ? "Saving testimony..." : "Save Client Testimony"}</span>
                </button>
              </>
            )}
          </form>

          {/* Per-Expert Review Coverage & Filter */}
          {experts.length > 0 && (
            <div className="rounded-2xl border border-[#DCE3DF] bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-heading text-sm font-bold text-[#0B1918]">
                    Select an Expert to Review or Filter
                  </h3>
                  <p className="text-xs text-[#52635F]">
                    Click any expert below to select them in the form above and filter
                    their existing reviews.
                  </p>
                </div>
                {reviewExpertFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => setReviewExpertFilter("all")}
                    className="text-xs font-semibold text-[#16835C] hover:underline cursor-pointer"
                  >
                    Show all experts
                  </button>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {experts.map((exp) => {
                  const expReviewCount = reviews.filter(
                    (r) => r.expertId === exp.id
                  ).length;
                  const active = reviewExpertFilter === exp.id;
                  return (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => {
                        const next = active ? "all" : exp.id;
                        setReviewExpertFilter(next);
                        setTestimonyExpertId(exp.id);
                        setTestimonyCategory(getPrimaryCategoryName(exp));
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "border-[#17302C] bg-[#17302C] text-[#55E6B0]"
                          : "border-[#DCE3DF] bg-[#F5F4EE] text-[#0B1918] hover:border-[#16835C]"
                      }`}
                    >
                      <span>{exp.fullName}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                          active
                            ? "bg-white/15 text-white"
                            : expReviewCount === 0
                            ? "bg-amber-100 text-amber-800"
                            : "bg-white text-[#52635F]"
                        }`}
                      >
                        {expReviewCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Existing Testimonials & Reviews */}
          <div className="space-y-4">
            {(() => {
              const filteredReviews =
                reviewExpertFilter === "all"
                  ? reviews
                  : reviews.filter((r) => r.expertId === reviewExpertFilter);

              if (filteredReviews.length === 0) {
                return (
                  <div className="rounded-2xl border border-[#DCE3DF] bg-white p-10 text-center text-sm text-[#52635F]">
                    {reviewExpertFilter === "all"
                      ? "No client testimonials or reviews yet."
                      : "No reviews recorded for this expert yet. Use the form above to add one."}
                  </div>
                );
              }

              return filteredReviews.map((rev) => {
                const expertName =
                  experts.find((e) => e.id === rev.expertId)?.fullName ||
                  "Assigned expert";
                return (
                  <div
                    key={rev.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DCE3DF] bg-white p-6 shadow-sm sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#0B1918]">
                          {rev.customerName}
                        </span>
                        <span className="text-xs text-[#52635F]">
                          • {rev.serviceCategory}
                        </span>
                        <span className="text-xs font-medium text-[#17302C]">
                          • Expert: {expertName}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="h-3.5 w-3.5 fill-amber-500" />
                          ))}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            rev.moderationStatus === "approved"
                              ? "bg-[#EDF7F2] text-[#166E4E]"
                              : rev.moderationStatus === "rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {rev.moderationStatus}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-[#52635F]">
                        &ldquo;{rev.review}&rdquo;
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleReviewModeration(rev.id, "approved")}
                        className="rounded-lg bg-[#17302C] px-3 py-1.5 text-xs font-semibold text-[#55E6B0] hover:bg-[#0B1918] cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewModeration(rev.id, "rejected")}
                        className="rounded-lg border border-[#DCE3DF] px-3 py-1.5 text-xs font-semibold text-[#52635F] hover:text-red-600 cursor-pointer"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id, rev.customerName)}
                        aria-label={`Delete testimony from ${rev.customerName}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}

      {/* TAB 4B: Contact Messages */}
      {activeTab === "messages" && (
        <div className="space-y-4">
          {contacts.length === 0 ? (
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#66748A]">
              No contact enquiries yet.
            </div>
          ) : (
            contacts.map((msg) => (
              <div
                key={msg.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:flex-row sm:items-start"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-[#17233A]">
                      {msg.fullName}
                    </span>
                    <span className="text-xs text-[#66748A]">({msg.email})</span>
                    {msg.company && (
                      <span className="rounded-full bg-[#F3F6FC] px-2.5 py-0.5 text-[11px] font-medium text-[#17233A]">
                        {msg.company}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        msg.status === "resolved"
                          ? "bg-[#18B99A]/15 text-[#0E856E]"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {msg.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#1769E8]">
                    {msg.subject}
                  </p>
                  <p className="mt-2 text-sm text-[#66748A]">{msg.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleContactStatus(
                      msg.id,
                      msg.status === "resolved" ? "new" : "resolved"
                    )
                  }
                  className="shrink-0 rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#17233A] hover:bg-[#F3F6FC] cursor-pointer"
                >
                  {msg.status === "resolved" ? "Reopen" : "Mark resolved"}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 5: Categories & FAQs */}
      {activeTab === "content" && (
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-5">
            <h2 className="font-heading text-lg font-bold text-[#17233A]">
              Service Categories ({categories.length})
            </h2>
            <ul className="space-y-2 text-sm">
              {categories.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between rounded-lg bg-[#F3F6FC] px-3.5 py-2.5"
                >
                  <span className="font-medium text-[#17233A]">{c.name}</span>
                  <span className="text-xs text-[#66748A]">/{c.slug}</span>
                </li>
              ))}
            </ul>
            <form onSubmit={handleAddCategory} className="space-y-3 border-t border-[#E2E8F0] pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#66748A]">
                Add Category
              </h3>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Category name"
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Short description"
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#1769E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1358C4] cursor-pointer"
              >
                Add Category
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm space-y-5">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[#17233A]">
              <HelpCircle className="h-5 w-5 text-[#1769E8]" />
              Homepage FAQs ({faqs.length})
            </h2>
            <ul className="space-y-2 text-xs">
              {faqs.map((f) => (
                <li key={f.id} className="rounded-lg bg-[#F3F6FC] p-3">
                  <p className="font-semibold text-[#17233A]">{f.question}</p>
                  <p className="mt-1 text-[#66748A]">{f.answer}</p>
                </li>
              ))}
            </ul>
            <form onSubmit={handleAddFaq} className="space-y-3 border-t border-[#E2E8F0] pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#66748A]">
                Add FAQ Item
              </h3>
              <input
                type="text"
                required
                value={faqQ}
                onChange={(e) => setFaqQ(e.target.value)}
                placeholder="Question"
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                required
                value={faqA}
                onChange={(e) => setFaqA(e.target.value)}
                placeholder="Answer"
                className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#101B32] px-4 py-2 text-xs font-semibold text-white hover:bg-[#17233A] cursor-pointer"
              >
                Add FAQ
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 6: Branding & Platform Images */}
      {activeTab === "branding" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
            <h2 className="font-heading text-xl font-bold text-[#17233A]">
              Platform Branding &amp; Images
            </h2>
            <p className="mt-1 text-sm text-[#66748A]">
              Upload your custom logo, homepage hero background, trust section image,
              and directory banner. Changes take effect immediately across the site.
            </p>
            {brandingError && (
              <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
                {brandingError}
              </p>
            )}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {BRANDING_SLOTS.map((item) => {
              const currentUrl = settings[item.slot];
              const isUploading = uploadingSlot === item.slot;
              return (
                <div
                  key={item.slot}
                  className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-heading text-base font-bold text-[#17233A]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#66748A]">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`mt-4 flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-[#E2E8F0] ${item.previewBg}`}
                    >
                      {currentUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={currentUrl}
                          alt={item.title}
                          className={
                            item.slot === "logoUrl"
                              ? "max-h-20 w-auto max-w-[240px] object-contain p-3"
                              : "h-full w-full object-cover"
                          }
                        />
                      ) : (
                        <div className="text-center text-xs text-slate-300">
                          <p className="font-semibold text-white">
                            Default RH Shield + Wordmark
                          </p>
                          <p className="mt-1 text-[11px] text-slate-400">
                            No custom logo uploaded yet
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                    <label className="inline-flex items-center gap-2 rounded-lg bg-[#1769E8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1358C4] transition-colors cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>
                        {isUploading ? "Uploading..." : "Upload new image"}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/avif"
                        disabled={isUploading}
                        className="sr-only"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (!file) return;
                          setBrandingError(null);
                          setUploadingSlot(item.slot);
                          try {
                            const fd = new FormData();
                            fd.append("file", file);
                            fd.append("slot", item.slot);
                            const res = await fetch("/api/uploads", {
                              method: "POST",
                              body: fd,
                            });
                            const data = await res.json();
                            if (!res.ok) {
                              setBrandingError(
                                data.error || "Image upload failed."
                              );
                              return;
                            }
                            setSettings(data.settings);
                            setBanner(`${item.title} updated.`);
                            router.refresh();
                          } catch {
                            setBrandingError("Network error while uploading image.");
                          } finally {
                            setUploadingSlot(null);
                          }
                        }}
                      />
                    </label>

                    <button
                      type="button"
                      disabled={isUploading || currentUrl === item.defaultValue}
                      onClick={async () => {
                        setBrandingError(null);
                        const res = await fetch("/api/platform-settings", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            [item.slot]: item.defaultValue,
                          }),
                        });
                        if (res.ok) {
                          const data = await res.json();
                          setSettings(data.settings);
                          setBanner(`${item.title} reset to default.`);
                          router.refresh();
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#66748A] hover:text-[#17233A] disabled:opacity-40 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset default</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Per-Expert Customer Review Modal */}
      {modalExpert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1918]/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-expert-review-modal-title"
        >
          <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DCE3DF] bg-white p-6 shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={() => setModalExpert(null)}
              aria-label="Close review modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[#52635F] transition-colors hover:bg-[#F5F4EE] hover:text-[#0B1918] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-5">
              <span className="section-eyebrow text-[#16835C]">
                Customer Review
              </span>
              <h3
                id="admin-expert-review-modal-title"
                className="mt-1 font-heading text-xl font-bold text-[#0B1918]"
              >
                Add review for {modalExpert.fullName}
              </h3>
              <p className="mt-1 text-xs text-[#52635F]">
                {modalExpert.jobTitle} • Current rating: {modalExpert.rating.toFixed(1)} (
                {modalExpert.reviewCount} reviews)
              </p>
            </div>

            <form onSubmit={handleModalReviewSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="modal-review-customer"
                  className="mb-1.5 block text-sm font-medium text-[#0B1918]"
                >
                  Customer name &amp; role
                </label>
                <input
                  id="modal-review-customer"
                  type="text"
                  required
                  value={modalCustomerName}
                  onChange={(e) => setModalCustomerName(e.target.value)}
                  placeholder="e.g. Alex M., CTO"
                  className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] focus:border-[#16835C] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="modal-review-category"
                    className="mb-1.5 block text-sm font-medium text-[#0B1918]"
                  >
                    Service category
                  </label>
                  <select
                    id="modal-review-category"
                    value={modalCategory}
                    onChange={(e) => setModalCategory(e.target.value)}
                    className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] focus:border-[#16835C] focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                    <option value="Cybersecurity Engagement">
                      Cybersecurity Engagement
                    </option>
                  </select>
                </div>

                <div>
                  <span className="mb-1.5 block text-sm font-medium text-[#0B1918]">
                    Rating
                  </span>
                  <div className="flex h-[42px] items-center gap-1.5 rounded-lg border border-[#DCE3DF] bg-[#F5F4EE] px-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setModalRating(star)}
                        aria-label={`Set modal rating to ${star} stars`}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`h-4.5 w-4.5 ${
                            star <= modalRating
                              ? "fill-amber-500 text-amber-500"
                              : "text-[#CBD5E1]"
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-1.5 text-xs font-semibold text-[#0B1918]">
                      {modalRating}/5
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="modal-review-text"
                  className="mb-1.5 block text-sm font-medium text-[#0B1918]"
                >
                  Customer review
                </label>
                <textarea
                  id="modal-review-text"
                  rows={3}
                  required
                  value={modalReviewText}
                  onChange={(e) => setModalReviewText(e.target.value)}
                  placeholder={`Share client feedback for ${modalExpert.fullName}...`}
                  className="w-full rounded-lg border border-[#DCE3DF] bg-white px-3.5 py-2.5 text-sm text-[#0B1918] focus:border-[#16835C] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-[#0B1918] cursor-pointer">
                <input
                  type="checkbox"
                  checked={modalPublishNow}
                  onChange={(e) => setModalPublishNow(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#16835C]"
                />
                <span>
                  Publish immediately (updates expert rating &amp; public profile)
                </span>
              </label>

              {modalReviewError && (
                <p className="text-xs text-red-600">{modalReviewError}</p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalExpert(null)}
                  className="rounded-lg border border-[#DCE3DF] px-4 py-2 text-xs font-semibold text-[#52635F] hover:text-[#0B1918] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingModalReview}
                  className="primary-button inline-flex items-center gap-1.5 rounded-lg px-5 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>
                    {savingModalReview ? "Saving review..." : "Save Customer Review"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
