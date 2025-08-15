// type User = {
//   name: string;
//   email: string;
//   image?: string;
//   accountId: string;
// };

enum assistantType {
  General = "General",
  CustomerSupport = "Customer Support",
  SalesLeadGeneration = "Sales & Lead Generation",
  TechnicalSupport = "Technical Support",
}

export type Companion = {
  $id: string;
  name: string;
  assistantType: assistantType;
  topic: string;
  firstMessage?: string; // Add firstMessage property
  bookmarked: boolean;
  author_id?: string;
  voice?: string;
  style?: string;
};

export interface CreateCompanion {
  name: string;
  assistantType: string;
  topic: string;
  voice: string;
  style: string;
  firstMessage: string; // Make it required for creation
  currentUserId: string | null;
}

export interface GetAllCompanions {
  limit?: number;
  page?: number;
  assistantType?: string | string[];
  topic?: string | string[];
}

interface BuildClient {
  key?: string;
  sessionToken?: string;
}

interface CreateUser {
  email: string;
  name: string;
  image?: string;
  accountId: string;
}

interface SearchParams {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

interface Avatar {
  userName: string;
  width: number;
  height: number;
  className?: string;
}

export interface SavedMessage {
  role: "user" | "system" | "assistant";
  content: string;
}

export interface CompanionComponentProps {
  companionId: string;
  assistantType: string;
  topic: string;
  name: string;
  userName: string;
  userImage: string;
  voice: string;
  style: string;
  firstMessage: string; // Add firstMessage to props
  currentUserId: string | null;
  hideMicrophone?: boolean; // Add hideMicrophone prop
}

export interface SessionReportData {
    session_start_time: string;
    session_end_time: string;
    transcript: SavedMessage[];
    summary: string;
    key_topics: string[];
    performance_analysis: string;
    user_sentiment: string;
}

export type SessionHistoryItem = {
  id: string; // Unique ID for the session history entry itself
  companions: Companion; // The nested companion data
  created_at: string; // Timestamp of the session
  user_internal_id: string; // User ID associated with the session
};


// Re-exporting Vapi's Message type to make it globally available
import { Message } from "@vapi-ai/web/dist/api";
export type { Message };
