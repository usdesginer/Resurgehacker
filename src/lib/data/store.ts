import { connection } from "next/server";
import { DEFAULT_PLATFORM_SETTINGS } from "@/lib/constants";
import { getSupabaseServiceClient } from "@/lib/supabase/server";
import type {
  Category,
  ContactMessage,
  Expert,
  FaqItem,
  MarketplaceDatabase,
  MarketplaceStats,
  ModerationStatus,
  PlatformImageSlot,
  PlatformSettings,
  QuoteRequest,
  QuoteStatus,
  Review,
} from "@/lib/types";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mapExpertRow(
  e: Record<string, unknown>,
  categorySlugs: string[]
): Expert {
  return {
    id: String(e.id),
    slug: String(e.slug),
    fullName: String(e.full_name),
    email: String(e.email),
    profileImage: e.profile_image ? String(e.profile_image) : null,
    jobTitle: String(e.job_title),
    shortDescription: String(e.short_description),
    biography: String(e.biography),
    skills: Array.isArray(e.skills) ? e.skills.map(String) : [],
    certifications: Array.isArray(e.certifications)
      ? e.certifications.map(String)
      : [],
    experienceYears: Number(e.experience_years ?? 5),
    experienceSummary: String(e.experience_summary || ""),
    location: String(e.location || "Remote / Global"),
    responseTime: String(e.response_time || "< 24h"),
    rating: Number(e.rating || 0),
    reviewCount: Number(e.review_count || 0),
    verified: Boolean(e.verified),
    featured: Boolean(e.featured),
    categorySlugs,
    createdAt: String(e.created_at),
  };
}

export async function getMarketplaceData(options?: {
  includePrivateAdminData?: boolean;
}): Promise<MarketplaceDatabase> {
  await connection();
  const supabase = getSupabaseServiceClient();
  const includeAdmin = Boolean(options?.includePrivateAdminData);

  const [
    { data: categories, error: catErr },
    { data: experts, error: expErr },
    { data: expertCategories },
    { data: reviews },
    { data: faqItems },
    { data: settingsRow },
    quotesRes,
    contactsRes,
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("experts")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("expert_categories").select("*"),
    supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("faq_items")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("platform_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle(),
    includeAdmin
      ? supabase
          .from("quote_requests")
          .select("*")
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as Record<string, unknown>[] }),
    includeAdmin
      ? supabase
          .from("contact_messages")
          .select("*")
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as Record<string, unknown>[] }),
  ]);

  if (catErr) throw new Error(`Failed to fetch categories: ${catErr.message}`);
  if (expErr) throw new Error(`Failed to fetch experts: ${expErr.message}`);

  const catSlugById = new Map(
    (categories || []).map((c) => [String(c.id), String(c.slug)])
  );
  const expertCatMap = new Map<string, string[]>();
  for (const link of expertCategories || []) {
    const slug = catSlugById.get(String(link.category_id));
    if (!slug) continue;
    const arr = expertCatMap.get(String(link.expert_id)) || [];
    arr.push(slug);
    expertCatMap.set(String(link.expert_id), arr);
  }

  const mappedExperts: Expert[] = (experts || []).map((e) =>
    mapExpertRow(e, expertCatMap.get(String(e.id)) || [])
  );

  const expertNameMap = new Map(
    mappedExperts.map((e) => [e.id, e.fullName])
  );

  return {
    categories: (categories || []).map((c) => ({
      id: String(c.id),
      name: String(c.name),
      slug: String(c.slug),
      description: String(c.description),
      scopeNotes: String(c.scope_notes || ""),
      image: c.image ? String(c.image) : null,
      iconName: (c.icon_name || "shield") as Category["iconName"],
      sortOrder: Number(c.sort_order ?? 0),
    })),
    experts: mappedExperts,
    reviews: (reviews || []).map((r) => ({
      id: String(r.id),
      expertId: String(r.expert_id),
      customerName: String(r.customer_name),
      serviceCategory: String(r.service_category || ""),
      rating: Number(r.rating),
      review: String(r.review),
      moderationStatus: r.moderation_status as ModerationStatus,
      createdAt: String(r.created_at),
    })),
    quoteRequests: (quotesRes.data || []).map((q) => ({
      id: String(q.id),
      customerName: String(q.customer_name),
      customerEmail: String(q.customer_email),
      expertId: q.expert_id ? String(q.expert_id) : null,
      expertName: q.expert_id
        ? expertNameMap.get(String(q.expert_id)) || null
        : null,
      serviceCategory: String(q.service_category),
      description: String(q.description),
      budgetRange: String(q.budget_range || "Not sure yet"),
      authorizationConfirmed: Boolean(q.authorization_confirmed),
      status: q.status as QuoteStatus,
      createdAt: String(q.created_at),
    })),
    contactMessages: (contactsRes.data || []).map((m) => ({
      id: String(m.id),
      fullName: String(m.full_name),
      email: String(m.email),
      company: String(m.company || ""),
      subject: String(m.subject),
      message: String(m.message),
      status: (m.status === "resolved" ? "resolved" : "new") as
        | "new"
        | "resolved",
      createdAt: String(m.created_at),
    })),
    faqItems: (faqItems || []).map((f) => ({
      id: String(f.id),
      question: String(f.question),
      answer: String(f.answer),
      sortOrder: Number(f.sort_order ?? 0),
      published: Boolean(f.published),
    })),
    platformSettings: settingsRow
      ? {
          logoUrl: settingsRow.logo_url ? String(settingsRow.logo_url) : null,
          heroImageUrl:
            String(settingsRow.hero_image_url || "") ||
            DEFAULT_PLATFORM_SETTINGS.heroImageUrl,
          trustImageUrl:
            String(settingsRow.trust_image_url || "") ||
            DEFAULT_PLATFORM_SETTINGS.trustImageUrl,
          directoryBannerUrl:
            String(settingsRow.directory_banner_url || "") ||
            DEFAULT_PLATFORM_SETTINGS.directoryBannerUrl,
          updatedAt:
            String(settingsRow.updated_at || "") ||
            DEFAULT_PLATFORM_SETTINGS.updatedAt,
        }
      : DEFAULT_PLATFORM_SETTINGS,
  };
}

export async function getCategoriesWithCounts(): Promise<Category[]> {
  const db = await getMarketplaceData();
  const verifiedExperts = db.experts.filter((e) => e.verified);
  return db.categories
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((cat) => ({
      ...cat,
      expertCount: verifiedExperts.filter((e) =>
        e.categorySlugs.includes(cat.slug)
      ).length,
    }));
}

export async function getExperts(options?: {
  includeUnverified?: boolean;
  query?: string;
  category?: string;
  sort?: "top-rated" | "most-reviewed" | "newest";
}): Promise<Expert[]> {
  const db = await getMarketplaceData();
  let list = options?.includeUnverified
    ? db.experts.slice()
    : db.experts.filter((e) => e.verified);

  if (options?.category && options.category !== "all") {
    list = list.filter((e) => e.categorySlugs.includes(options.category!));
  }

  if (options?.query?.trim()) {
    const q = options.query.trim().toLowerCase();
    list = list.filter(
      (e) =>
        e.fullName.toLowerCase().includes(q) ||
        e.jobTitle.toLowerCase().includes(q) ||
        e.shortDescription.toLowerCase().includes(q) ||
        e.skills.some((s) => s.toLowerCase().includes(q)) ||
        e.categorySlugs.some((c) => c.toLowerCase().includes(q))
    );
  }

  const sort = options?.sort || "top-rated";
  list.sort((a, b) => {
    if (sort === "most-reviewed") return b.reviewCount - a.reviewCount;
    if (sort === "newest")
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return b.rating - a.rating || b.reviewCount - a.reviewCount;
  });

  return list;
}

export async function getExpertBySlug(slug: string): Promise<{
  expert: Expert;
  reviews: Review[];
  categories: Category[];
} | null> {
  const db = await getMarketplaceData();
  const expert = db.experts.find((e) => e.slug === slug);
  if (!expert) return null;

  const reviews = db.reviews
    .filter((r) => r.expertId === expert.id && r.moderationStatus === "approved")
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  const categories = db.categories.filter((c) =>
    expert.categorySlugs.includes(c.slug)
  );

  return { expert, reviews, categories };
}

export async function getMarketplaceStats(): Promise<MarketplaceStats> {
  const db = await getMarketplaceData();
  const totalExperts = db.experts.length;
  const verifiedExperts = db.experts.filter((e) => e.verified).length;
  const verifiedPercentage =
    totalExperts > 0 ? Math.round((verifiedExperts / totalExperts) * 100) : 0;

  const rated = db.experts.filter((e) => e.verified && e.rating > 0);
  const averageRating =
    rated.length > 0
      ? Number(
          (rated.reduce((acc, e) => acc + e.rating, 0) / rated.length).toFixed(2)
        )
      : 0;
  const totalReviews = db.experts
    .filter((e) => e.verified)
    .reduce((acc, e) => acc + e.reviewCount, 0);

  return {
    totalExperts: verifiedExperts,
    verifiedExperts,
    verifiedPercentage,
    averageRating,
    totalReviews,
    responseGoal: "24h",
  };
}

export async function createExpert(input: {
  fullName: string;
  email: string;
  jobTitle: string;
  shortDescription: string;
  biography: string;
  skills: string[];
  certifications: string[];
  experienceYears: number;
  experienceSummary: string;
  location: string;
  responseTime: string;
  categorySlugs: string[];
  verified?: boolean;
  featured?: boolean;
  profileImage?: string | null;
}): Promise<Expert> {
  const supabase = getSupabaseServiceClient();
  const baseSlug = slugify(input.fullName) || `expert-${Date.now()}`;

  const { data: existingSlug } = await supabase
    .from("experts")
    .select("slug")
    .eq("slug", baseSlug)
    .maybeSingle();

  const finalSlug = existingSlug
    ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`
    : baseSlug;

  const { data, error } = await supabase
    .from("experts")
    .insert({
      slug: finalSlug,
      full_name: input.fullName,
      email: input.email,
      profile_image: input.profileImage || null,
      job_title: input.jobTitle,
      short_description: input.shortDescription,
      biography: input.biography,
      skills: input.skills,
      certifications: input.certifications,
      experience_years: input.experienceYears,
      experience_summary: input.experienceSummary,
      location: input.location || "Remote / Global",
      response_time: input.responseTime || "< 24h",
      verified: Boolean(input.verified),
      featured: Boolean(input.featured),
      rating: 0,
      review_count: 0,
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to register expert.");
  }

  if (input.categorySlugs.length > 0) {
    const { data: cats } = await supabase
      .from("categories")
      .select("id, slug")
      .in("slug", input.categorySlugs);
    if (cats?.length) {
      await supabase
        .from("expert_categories")
        .insert(cats.map((c) => ({ expert_id: data.id, category_id: c.id })));
    }
  }

  return mapExpertRow(data, input.categorySlugs);
}

export async function updateExpertStatus(
  id: string,
  patch: { verified?: boolean; featured?: boolean }
): Promise<Expert | null> {
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("experts")
    .update(patch)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error || !data) return null;

  const { data: links } = await supabase
    .from("expert_categories")
    .select("categories(slug)")
    .eq("expert_id", id);

  const slugs = (links || [])
    .map((l) => {
      const cat = l.categories as { slug?: string } | { slug?: string }[] | null;
      if (Array.isArray(cat)) return cat[0]?.slug;
      return cat?.slug;
    })
    .filter((s): s is string => Boolean(s));

  return mapExpertRow(data, slugs);
}

export async function deleteExpert(id: string): Promise<boolean> {
  const supabase = getSupabaseServiceClient();
  const { error } = await supabase.from("experts").delete().eq("id", id);
  return !error;
}

export async function createQuoteRequest(input: {
  customerName: string;
  customerEmail: string;
  expertId?: string | null;
  serviceCategory: string;
  description: string;
  budgetRange?: string;
  authorizationConfirmed: boolean;
}): Promise<QuoteRequest> {
  const supabase = getSupabaseServiceClient();

  const { data, error } = await supabase
    .from("quote_requests")
    .insert({
      customer_name: input.customerName,
      customer_email: input.customerEmail,
      expert_id: input.expertId || null,
      service_category: input.serviceCategory,
      description: input.description,
      budget_range: input.budgetRange || "Not sure yet",
      authorization_confirmed: input.authorizationConfirmed,
      status: "pending",
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to submit quote request.");
  }

  let expertName: string | null = null;
  if (data.expert_id) {
    const { data: exp } = await supabase
      .from("experts")
      .select("full_name")
      .eq("id", data.expert_id)
      .maybeSingle();
    expertName = exp?.full_name || null;
  }

  return {
    id: String(data.id),
    customerName: String(data.customer_name),
    customerEmail: String(data.customer_email),
    expertId: data.expert_id ? String(data.expert_id) : null,
    expertName,
    serviceCategory: String(data.service_category),
    description: String(data.description),
    budgetRange: String(data.budget_range),
    authorizationConfirmed: Boolean(data.authorization_confirmed),
    status: data.status as QuoteStatus,
    createdAt: String(data.created_at),
  };
}

export async function updateQuoteStatus(
  id: string,
  status: QuoteStatus
): Promise<QuoteRequest | null> {
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("quote_requests")
    .update({ status })
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error || !data) return null;

  let expertName: string | null = null;
  if (data.expert_id) {
    const { data: exp } = await supabase
      .from("experts")
      .select("full_name")
      .eq("id", data.expert_id)
      .maybeSingle();
    expertName = exp?.full_name || null;
  }

  return {
    id: String(data.id),
    customerName: String(data.customer_name),
    customerEmail: String(data.customer_email),
    expertId: data.expert_id ? String(data.expert_id) : null,
    expertName,
    serviceCategory: String(data.service_category),
    description: String(data.description),
    budgetRange: String(data.budget_range),
    authorizationConfirmed: Boolean(data.authorization_confirmed),
    status: data.status as QuoteStatus,
    createdAt: String(data.created_at),
  };
}

export async function createReview(input: {
  expertId: string;
  customerName: string;
  serviceCategory: string;
  rating: number;
  review: string;
  moderationStatus?: ModerationStatus;
}): Promise<Review> {
  const supabase = getSupabaseServiceClient();
  const status: ModerationStatus = input.moderationStatus || "pending";
  const { data, error } = await supabase
    .from("reviews")
    .insert({
      expert_id: input.expertId,
      customer_name: input.customerName,
      service_category: input.serviceCategory,
      rating: input.rating,
      review: input.review,
      moderation_status: status,
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to submit review.");
  }

  return {
    id: String(data.id),
    expertId: String(data.expert_id),
    customerName: String(data.customer_name),
    serviceCategory: String(data.service_category || ""),
    rating: Number(data.rating),
    review: String(data.review),
    moderationStatus: data.moderation_status as ModerationStatus,
    createdAt: String(data.created_at),
  };
}

export async function moderateReview(
  id: string,
  moderationStatus: ModerationStatus
): Promise<Review | null> {
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("reviews")
    .update({ moderation_status: moderationStatus })
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error || !data) return null;

  return {
    id: String(data.id),
    expertId: String(data.expert_id),
    customerName: String(data.customer_name),
    serviceCategory: String(data.service_category || ""),
    rating: Number(data.rating),
    review: String(data.review),
    moderationStatus: data.moderation_status as ModerationStatus,
    createdAt: String(data.created_at),
  };
}

export async function deleteReview(id: string): Promise<boolean> {
  const supabase = getSupabaseServiceClient();
  const { error } = await supabase.from("reviews").delete().eq("id", id);
  return !error;
}

export async function createCategory(input: {
  name: string;
  description: string;
  scopeNotes: string;
  iconName?: Category["iconName"];
}): Promise<Category> {
  const supabase = getSupabaseServiceClient();
  const slug = slugify(input.name) || `category-${Date.now()}`;

  const { count } = await supabase
    .from("categories")
    .select("id", { count: "exact", head: true });

  const { data, error } = await supabase
    .from("categories")
    .insert({
      name: input.name,
      slug,
      description: input.description,
      scope_notes: input.scopeNotes,
      icon_name: input.iconName || "shield",
      sort_order: (count ?? 0) + 1,
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to create category.");
  }

  return {
    id: String(data.id),
    name: String(data.name),
    slug: String(data.slug),
    description: String(data.description),
    scopeNotes: String(data.scope_notes || ""),
    iconName: (data.icon_name || "shield") as Category["iconName"],
    sortOrder: Number(data.sort_order ?? 0),
  };
}

export async function createContactMessage(input: {
  fullName: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
}): Promise<ContactMessage> {
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .insert({
      full_name: input.fullName,
      email: input.email,
      company: input.company || "",
      subject: input.subject,
      message: input.message,
      status: "new",
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to send contact message.");
  }

  return {
    id: String(data.id),
    fullName: String(data.full_name),
    email: String(data.email),
    company: String(data.company || ""),
    subject: String(data.subject),
    message: String(data.message),
    status: (data.status === "resolved" ? "resolved" : "new") as
      | "new"
      | "resolved",
    createdAt: String(data.created_at),
  };
}

export async function updateContactStatus(
  id: string,
  status: "new" | "resolved"
): Promise<ContactMessage | null> {
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .update({ status })
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error || !data) return null;

  return {
    id: String(data.id),
    fullName: String(data.full_name),
    email: String(data.email),
    company: String(data.company || ""),
    subject: String(data.subject),
    message: String(data.message),
    status: (data.status === "resolved" ? "resolved" : "new") as
      | "new"
      | "resolved",
    createdAt: String(data.created_at),
  };
}

export async function createFaqItem(input: {
  question: string;
  answer: string;
}): Promise<FaqItem> {
  const supabase = getSupabaseServiceClient();
  const { count } = await supabase
    .from("faq_items")
    .select("id", { count: "exact", head: true });

  const { data, error } = await supabase
    .from("faq_items")
    .insert({
      question: input.question,
      answer: input.answer,
      sort_order: (count ?? 0) + 1,
      published: true,
    })
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to add FAQ item.");
  }

  return {
    id: String(data.id),
    question: String(data.question),
    answer: String(data.answer),
    sortOrder: Number(data.sort_order ?? 0),
    published: Boolean(data.published),
  };
}

export async function getPlatformSettings(): Promise<PlatformSettings> {
  await connection();
  const supabase = getSupabaseServiceClient();
  const { data } = await supabase
    .from("platform_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (!data) return DEFAULT_PLATFORM_SETTINGS;

  return {
    logoUrl: data.logo_url ? String(data.logo_url) : null,
    heroImageUrl:
      String(data.hero_image_url || "") ||
      DEFAULT_PLATFORM_SETTINGS.heroImageUrl,
    trustImageUrl:
      String(data.trust_image_url || "") ||
      DEFAULT_PLATFORM_SETTINGS.trustImageUrl,
    directoryBannerUrl:
      String(data.directory_banner_url || "") ||
      DEFAULT_PLATFORM_SETTINGS.directoryBannerUrl,
    updatedAt:
      String(data.updated_at || "") || DEFAULT_PLATFORM_SETTINGS.updatedAt,
  };
}

export async function updatePlatformSettings(
  patch: Partial<Omit<PlatformSettings, "updatedAt">>
): Promise<PlatformSettings> {
  const current = await getPlatformSettings();
  const next: PlatformSettings = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("platform_settings")
    .upsert(
      {
        id: "default",
        logo_url: next.logoUrl,
        hero_image_url: next.heroImageUrl,
        trust_image_url: next.trustImageUrl,
        directory_banner_url: next.directoryBannerUrl,
        updated_at: next.updatedAt,
      },
      { onConflict: "id" }
    )
    .select()
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Failed to update platform settings.");
  }

  return {
    logoUrl: data.logo_url ? String(data.logo_url) : null,
    heroImageUrl: String(data.hero_image_url),
    trustImageUrl: String(data.trust_image_url),
    directoryBannerUrl: String(data.directory_banner_url),
    updatedAt: String(data.updated_at),
  };
}

const MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "image/avif": "avif",
};

export async function savePlatformImageUpload(
  file: File,
  slot: PlatformImageSlot
): Promise<{ url: string; settings: PlatformSettings }> {
  const ext = MIME_TO_EXT[file.type];
  if (!ext) {
    throw new Error(
      "Unsupported file type. Please upload PNG, JPG, WEBP, AVIF, or SVG."
    );
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be 5 MB or smaller.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const safeSlot = slot.replace(/[^a-zA-Z0-9_-]/g, "");
  const filename = `${safeSlot}-${Date.now()}.${ext}`;
  const storagePath = `branding/${filename}`;

  const supabase = getSupabaseServiceClient();
  const { error: uploadError } = await supabase.storage
    .from("platform-assets")
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Storage upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from("platform-assets")
    .getPublicUrl(storagePath);

  if (!data?.publicUrl) {
    throw new Error("Failed to obtain public URL for uploaded asset.");
  }

  const settings = await updatePlatformSettings({ [slot]: data.publicUrl });
  return { url: data.publicUrl, settings };
}
