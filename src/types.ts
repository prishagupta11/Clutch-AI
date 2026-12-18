export type TaskCategory = "University" | "Coding" | "General";

export type ActiveTab = "home" | "ai" | "calendar" | "profile";

export type ThemeMode = "light" | "dark";

export interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  isCompleted: boolean;
  createdAt: string;
  dueDate: string;
  dueTime: string;
  googleEventId?: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  content: string;
  timestamp: string;
  isUser: boolean;
  type?: "system" | "normal";
}

export interface UserProfile {
  displayName: string;
  email: string;
  phone: string;
  avatar: string;
  aiTone: "Professional & Encouraging" | "Concise & Technical" | "Motivating Coach" | "Friendly Peer";
  aiInstructions: string;
  age?: number;
  username?: string;
  accessToken?: string;
}

export const AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
];
