import React from "react";
import {
  CheckSquare,
  Sparkles,
  Calendar,
  User,
  LogOut,
  PlusCircle,
  Trash2,
} from "lucide-react";
import { ActiveTab, ChatMessage, UserProfile } from "../types";

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  chatSessions: { [sessionId: string]: ChatMessage[] };
  activeSessionId: string;
  onSelectSession: (sessionId: string) => void;
  onCreateNewTopic: () => void;
  onDeleteSession: (sessionId: string) => void;
  userProfile: UserProfile;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "home", label: "Home", icon: CheckSquare },
  { id: "ai", label: "Assistant", icon: Sparkles },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "profile", label: "Profile", icon: User },
];

export const DesktopSidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  chatSessions,
  activeSessionId,
  onSelectSession,
  onCreateNewTopic,
  onDeleteSession,
  userProfile,
  onSignOut,
}) => {
  const sessionIds = Object.keys(chatSessions);

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 shrink-0 justify-between">
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-2 pt-1">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
            C
          </div>
          <div>
            <h2 className="font-bold text-base text-slate-900 dark:text-white leading-tight">
              Clutch AI
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Student Workspace</p>
          </div>
        </div>

        <nav className="space-y-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              Conversations
            </span>
            <button
              onClick={onCreateNewTopic}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg transition"
              title="New conversation"
            >
              <PlusCircle className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1 max-h-[180px] overflow-y-auto custom-scrollbar">
            {sessionIds.map((sessionId, index) => {
              const msgs = chatSessions[sessionId] || [];
              const firstUserMsg = msgs.find((m) => m.isUser)?.content;
              const title = firstUserMsg
                ? firstUserMsg.trim().split(/\s+/).slice(0, 5).join(" ")
                : `Topic #${index + 1}`;
              const isActive = activeSessionId === sessionId;

              return (
                <div
                  key={sessionId}
                  className={`flex items-center justify-between gap-1 rounded-xl px-3 min-h-[40px] text-sm transition group ${
                    isActive
                      ? "bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-medium"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <button
                    onClick={() => {
                      onSelectSession(sessionId);
                      setActiveTab("ai");
                    }}
                    className="flex-1 text-left truncate py-2"
                  >
                    {title}
                  </button>
                  {sessionIds.length > 1 && (
                    <button
                      onClick={() => onDeleteSession(sessionId)}
                      className="p-1.5 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                      title="Delete conversation"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-3">
        <div className="flex items-center gap-3">
          <img
            src={userProfile.avatar}
            alt={userProfile.displayName || "User"}
            className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {userProfile.displayName || "Student"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {userProfile.email}
            </p>
          </div>
        </div>

        <button
          onClick={onSignOut}
          className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-900/50 text-sm font-medium transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
};

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
}) => {
  return (
    <nav className="md:hidden bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-2 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] flex justify-around items-center shrink-0 z-40">
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`min-h-[44px] min-w-[64px] flex flex-col items-center justify-center gap-1 rounded-xl px-3 py-1 transition ${
              isActive
                ? "text-blue-600 dark:text-blue-400 font-semibold"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-xs">{label}</span>
          </button>
        );
      })}
    </nav>
  );
};
