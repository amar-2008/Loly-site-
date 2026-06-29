export interface UserProfile {
  fullName: string;
  country: string;
  age: number;
  gender?: string;
  isGuest: boolean;
  joinedAt: string;
  membershipId: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "amora";
  text: string;
  timestamp: string;
  type?: "text" | "pdf" | "image" | "voice";
  fileName?: string;
  fileSize?: string;
  audioUrl?: string; // If there is an associated voice output
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  lastActive: string;
  messages: ChatMessage[];
}

export interface BookInfo {
  title: string;
  author: string;
  pages?: number;
  language?: string;
  summary?: string;
  genre?: string;
}

export interface BookDiscussionSession {
  id: string;
  bookTitle: string;
  bookAuthor: string;
  isUploaded: boolean;
  fileName?: string;
  createdAt: string;
  messages: ChatMessage[];
  evaluationQuestions?: {
    id: number;
    question: string;
    choices?: string[];
    userAnswer?: string;
    correctAnswer?: string;
  }[];
  evaluationScore?: number;
  certificateEarned?: boolean;
}

export interface NovelDraft {
  id: string;
  title: string;
  genre: string;
  mainCharacter: string;
  secondaryCharacters: string;
  language: "ar" | "en";
  outline?: string;
  chapters: {
    id: number;
    title: string;
    content: string;
  }[];
  createdAt: string;
  isCompleted: boolean;
}

export interface ReadingCertificate {
  id: string;
  fullName: string;
  country: string;
  date: string;
  bookTitle: string;
  bookAuthor: string;
  certificateNumber: string;
  earnedAt: string;
}

export interface AppState {
  theme: "light" | "dark";
  language: "ar" | "en";
  user: UserProfile | null;
  activeView: "welcome" | "hub" | "amora-ai" | "books" | "creative" | "certificate-view";
}
