export type DriveKind = "image" | "video";

export interface DriveItem {
  id: string;
  name: string;
  /** Display title derived from the file name (extension and separators removed). */
  title: string;
  mimeType: string;
  kind: DriveKind;
  createdTime?: string;
  modifiedTime?: string;
  width?: number;
  height?: number;
  /** Video duration in milliseconds, when Drive has processed the video. */
  durationMs?: number;
  size?: number;
  /** Server-proxied thumbnail (never a raw, expiring Drive URL). */
  thumbnailUrl: string;
  /** Server-proxied full-size image (images only). */
  fullUrl?: string;
  /** Drive preview/embed URL (videos), used as iframe fallback. */
  previewUrl?: string;
  /** Same-origin streaming URL (videos), used by the HTML5 player. */
  streamUrl?: string;
}

export interface DriveListResponse {
  ok: boolean;
  items: DriveItem[];
  nextPageToken?: string;
  total: number;
  /** Machine-readable error code for clear fallback states. */
  error?: DriveErrorCode;
  message?: string;
}

export type DriveErrorCode =
  | "NOT_CONFIGURED"
  | "FOLDER_NOT_FOUND"
  | "PERMISSION_DENIED"
  | "QUOTA_EXCEEDED"
  | "UPSTREAM_ERROR"
  | "NETWORK_ERROR";

export interface ExperienceItem {
  role: string;
  company: string;
  type?: string;
  /** Fill in from the CV. Hidden when empty. */
  period?: string;
  location?: string;
  highlights: string[];
}

export interface SkillGroup {
  title: string;
  icon: "megaphone" | "palette" | "code";
  skills: string[];
}

export interface ProjectItem {
  title: string;
  stack: string[];
  description: string;
  /** Optional links — shown only when set. */
  repoUrl?: string;
  liveUrl?: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: "mail" | "globe" | "linkedin" | "github" | "facebook" | "instagram" | "youtube" | "phone";
}
