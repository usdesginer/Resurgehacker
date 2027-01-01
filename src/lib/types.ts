export type UserRole = "admin" | "expert" | "customer";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  scopeNotes: string;
  image?: string | null;
  iconName:
    | "globe-lock"
    | "network"
    | "smartphone"
    | "database"
    | "coins"
    | "wallet"
    | "shield";
  sortOrder: number;
  expertCount?: number;
}

export interface Expert {
  id: string;
  slug: string;
  fullName: string;
  email: string;
  profileImage?: string | null;
  jobTitle: string;
  shortDescription: string;
  biography: string;
  skills: string[];
  certifications: string[];
  experienceYears: number;
  experienceSummary: string;
  location: string;
  responseTime: string;
  rating: number;
  reviewCount: number;
  verified: boolean;
  featured: boolean;
  categorySlugs: string[];
  createdAt: string;
}

export type ModerationStatus = "pending" | "approved" | "rejected";

export interface Review {
  id: string;
  expertId: string;
  customerName: string;
  serviceCategory: string;
  rating: number;
  review: string;
  moderationStatus: ModerationStatus;
  createdAt: string;
}

export type QuoteStatus = "pending" | "reviewed" | "accepted" | "declined";

export interface QuoteRequest {
  id: string;
  customerName: string;
  customerEmail: string;
  expertId?: string | null;
  expertName?: string | null;
  serviceCategory: string;
  description: string;
  budgetRange: string;
  authorizationConfirmed: boolean;
  status: QuoteStatus;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  company: string;
  subject: string;
  message: string;
  status: "new" | "resolved";
  createdAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  published: boolean;
}

export interface MarketplaceStats {
  totalExperts: number;
  verifiedExperts: number;
  verifiedPercentage: number;
  averageRating: number;
  totalReviews: number;
  responseGoal: string;
}

export type PlatformImageSlot =
  | "logoUrl"
  | "heroImageUrl"
  | "trustImageUrl"
  | "directoryBannerUrl";

export interface PlatformSettings {
  logoUrl: string | null;
  heroImageUrl: string;
  trustImageUrl: string;
  directoryBannerUrl: string;
  updatedAt: string;
}

export interface MarketplaceDatabase {
  categories: Category[];
  experts: Expert[];
  reviews: Review[];
  quoteRequests: QuoteRequest[];
  contactMessages: ContactMessage[];
  faqItems: FaqItem[];
  platformSettings: PlatformSettings;
}
