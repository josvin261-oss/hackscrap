export type EventCategory =
  | "flagship"
  | "global"
  | "ysws"
  | "athena"
  | "upcoming";

export type EventMotif =
  | "train"
  | "island"
  | "game"
  | "campfire"
  | "hardware"
  | "woods"
  | "snow"
  | "pirate"
  | "cafe"
  | "athena"
  | "kitchen"
  | "global"
  | "trail"
  | "spark";

export interface EventPhoto {
  id: string;
  src: string;
  caption: string;
  addedBy?: string;
  isUserUploaded?: boolean;
}

export interface HackClubEvent {
  id: string;
  title: string;
  tagline: string;
  year: number;
  dateRange: string;
  sortKey: string;
  location: string;
  category: EventCategory;
  accentColor: string;
  bgTint: string;
  motif: EventMotif;
  officialUrl: string;
  summary: string;
  highlights: string[];
  coverImage?: string;
  photos?: EventPhoto[];
  status?: "past" | "live" | "upcoming";
  isUserSubmitted?: boolean;
}

export interface UserArchiveData {
  attendedIds: string[];
  userPhotos: Record<string, EventPhoto[]>;
  customEvents: HackClubEvent[];
}
