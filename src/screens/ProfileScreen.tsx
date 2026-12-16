import React from "react";
import { Calendar, LogOut, Moon, Sun } from "lucide-react";
import { AVATARS, ThemeMode, UserProfile } from "../types";

interface ProfileScreenProps {
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  onSaveProfile: (e: React.FormEvent) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onReconnectCalendar: () => void;
  onSignOut: () => void;
}

const AI_TONES: UserProfile["aiTone"][] = [
  "Professional & Encouraging",
  "Concise & Technical",
  "Motivating Coach",
  "Friendly Peer",
];

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  userProfile,
  setUserProfile,
  onSaveProfile,
  theme,
  onToggleTheme,
  onReconnectCalendar,
  onSignOut,
}) => {
  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-6 custom-scrollbar">
      {/* Avatar Picker */}
      <div className="flex flex-col items-center space-y-4">
        <img
          src={userProfile.avatar}
          alt={userProfile.displayName || "Profile"}
          className="w-20 h-20 rounded-full object-cover border-2 border-blue-600 shadow-md"
        />
        <div className="flex gap-3">
          {AVATARS.map((av, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setUserProfile((prev) => ({ ...prev, avatar: av }))}
              aria-label={`Choose avatar ${idx + 1}`}
              className={`min-h-[44px] min-w-[44px] rounded-full p-0.5 border-2 transition ${
                userProfile.avatar === av
                  ? "border-blue-600 scale-105"
                  : "border-transparent hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              <img
                src={av}
                alt={`Avatar option ${idx + 1}`}
                className="w-10 h-10 rounded-full object-cover"
              />
            </button>
          ))}
        </div>
      </div>

      {/* Appearance & Calendar Connection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Appearance
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {theme === "dark" ? "Dark mode" : "Light mode"}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium inline-flex items-center gap-2 transition"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Google Calendar
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {userProfile.accessToken ? "Connected" : "Not connected"}
            </p>
          </div>
          <button
            type="button"
            onClick={onReconnectCalendar}
            className="min-h-[44px] px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium inline-flex items-center gap-1.5 shrink-0 transition"
          >
            <Calendar className="w-4 h-4" />
            <span>{userProfile.accessToken ? "Refresh" : "Connect"}</span>
          </button>
        </div>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={onSaveProfile}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
              Display name
            </label>
            <input
              type="text"
              required
              value={userProfile.displayName}
              onChange={(e) =>
                setUserProfile((prev) => ({ ...prev, displayName: e.target.value }))
              }
              className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
              Phone number
            </label>
            <input
              type="tel"
              value={userProfile.phone}
              onChange={(e) =>
                setUserProfile((prev) => ({ ...prev, phone: e.target.value }))
              }
              placeholder="Optional"
              className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
              Username
            </label>
            <input
              type="text"
              value={userProfile.username || ""}
              onChange={(e) =>
                setUserProfile((prev) => ({ ...prev, username: e.target.value }))
              }
              className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
              Age
            </label>
            <input
              type="number"
              min={1}
              max={120}
              value={userProfile.age || ""}
              onChange={(e) =>
                setUserProfile((prev) => ({
                  ...prev,
                  age: Number(e.target.value) || undefined,
                }))
              }
              className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
            Email
          </label>
          <input
            type="email"
            disabled
            value={userProfile.email}
            className="w-full min-h-[44px] bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-500 cursor-not-allowed"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
            Assistant tone
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {AI_TONES.map((tone) => (
              <button
                key={tone}
                type="button"
                onClick={() => setUserProfile((prev) => ({ ...prev, aiTone: tone }))}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-medium border text-left transition ${
                  userProfile.aiTone === tone
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                }`}
              >
                {tone}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
            Custom instructions for Assistant
          </label>
          <textarea
            rows={3}
            value={userProfile.aiInstructions}
            onChange={(e) =>
              setUserProfile((prev) => ({ ...prev, aiInstructions: e.target.value }))
            }
            placeholder="e.g., Keep study explanations short with bullet points"
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none resize-none"
          />
        </div>

        <button
          type="submit"
          className="w-full min-h-[48px] bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition shadow-sm"
        >
          Save Profile
        </button>
      </form>

      <button
        type="button"
        onClick={onSignOut}
        className="md:hidden w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 font-semibold text-sm transition"
      >
        <LogOut className="w-4 h-4" />
        <span>Sign out</span>
      </button>
    </div>
  );
};
