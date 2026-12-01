export interface ScheduledPost {
  id: string;
  companyId: string;
  instagramAccountId: string;
  mediaUrls: string[];
  coverUrl?: string | null;
  mediaType: "IMAGE" | "REEL" | "CAROUSEL" | "STORY";
  caption?: string | null;
  scheduledAt: string;
  status: "DRAFT" | "SCHEDULED" | "PROCESSING" | "PUBLISHED" | "FAILED";
  instagramMediaId?: string | null;
  publishedUrl?: string | null;
  errorMessage?: string | null;
  instagramAccount?: {
    id: string;
    username: string;
    profilePictureUrl?: string | null;
  };
}

export interface PostingDashboardProps {
  initialAccountId: string;
  accounts: Array<{
    id: string;
    username: string;
    profilePictureUrl?: string | null;
  }>;
}

export const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export type ViewMode = "month" | "board" | "list";

export type MediaTypeFilter = "ALL" | "IMAGE" | "REEL" | "CAROUSEL" | "STORY";

export interface CalendarGridDay {
  date: Date;
  isCurrentMonth: boolean;
}

