import React, { useEffect, useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";
import { LogOut, Moon, Sun } from "lucide-react";
import {
  auth,
  emailRegister,
  emailSignIn,
  googleSignIn,
  googleSignOut,
  mapAuthError,
  reconnectGoogleCalendar,
} from "./lib/firebaseAuth";
import { AuthScreen, LoginStep } from "./components/AuthScreen";
import { DesktopSidebar, MobileBottomNav } from "./components/Navigation";
import { HomeScreen } from "./screens/HomeScreen";
import { AssistantScreen } from "./screens/AssistantScreen";
import { CalendarScreen } from "./screens/CalendarScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import {
  AVATARS,
  ActiveTab,
  ChatMessage,
  Task,
  TaskCategory,
  ThemeMode,
  UserProfile,
} from "./types";
import {
  formatCurrentTimeLabel,
  formatLocalDate,
  formatSlotTime,
  isValidDateString,
  parseDateTimeToISO,
} from "./utils/date";
import { getApiUrl } from "./utils/api";

const TAB_TITLES: Record<ActiveTab, string> = {
  home: "Tasks",
  ai: "Assistant",
  calendar: "Calendar",
  profile: "Profile",
};

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem("clutch_theme");
    return saved === "light" || saved === "dark" ? saved : "dark";
  });

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState("");
  const [loginStep, setLoginStep] = useState<LoginStep>("email");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [regUsername, setRegUsername] = useState("");
  const [regAge, setRegAge] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [onboardAge, setOnboardAge] = useState("");
  const [onboardPhone, setOnboardPhone] = useState("");
  const [pendingGoogleData, setPendingGoogleData] = useState<{
    user: any;
    token: string | undefined;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [userProfile, setUserProfile] = useState<UserProfile>({
    displayName: "",
    email: "",
    phone: "",
    avatar: AVATARS[0],
    aiTone: "Professional & Encouraging",
    aiInstructions: "",
  });

  const [tasks, setTasks] = useState<Task[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatSessions, setChatSessions] = useState<{ [sessionId: string]: ChatMessage[] }>({});
  const [activeSessionId, setActiveSessionId] = useState("session-1");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const [selectedCalDate, setSelectedCalDate] = useState(() => formatLocalDate(new Date()));
  const [calendarMonth, setCalendarMonth] = useState(() => new Date().getMonth());
  const [calendarYear, setCalendarYear] = useState(() => new Date().getFullYear());

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [calendarNeedsReconnect, setCalendarNeedsReconnect] = useState(false);
  const loadedUserRef = useRef<string | null>(null);

  const showToast = (msg: string, duration = 3500) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), duration);
  };

  // Apply light/dark theme class to root element and native StatusBar
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("clutch_theme", theme);

    if (Capacitor.isNativePlatform()) {
      StatusBar.setStyle({
        style: theme === "dark" ? Style.Dark : Style.Light,
      }).catch(() => {});
      StatusBar.setBackgroundColor({
        color: theme === "dark" ? "#0f172a" : "#ffffff",
      }).catch(() => {});
    }
  }, [theme]);

  // Native Android lifecycle: hide splash screen & handle hardware back button
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    SplashScreen.hide().catch(() => {});

    const backListener = CapApp.addListener("backButton", () => {
      setActiveTab((current) => {
        if (current !== "home") {
          return "home";
        }
        CapApp.exitApp();
        return current;
      });
    });

    return () => {
      backListener.then((handle) => handle.remove()).catch(() => {});
    };
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  // Listen for Firebase auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        const email = (user.email || "").toLowerCase();
        setCurrentUserEmail(email);
        const storedToken = localStorage.getItem(`clutch_google_token_${email}`) || undefined;
        const storedProfile = localStorage.getItem(`clutch_profile_${email}`);

        if (storedProfile) {
          const parsed: UserProfile = JSON.parse(storedProfile);
          if (storedToken && !parsed.accessToken) {
            parsed.accessToken = storedToken;
          }
          setUserProfile(parsed);
          setIsAuthenticated(true);
        } else if (user.providerData.some((p) => p.providerId === "google.com")) {
          setPendingGoogleData({ user, token: storedToken });
          setUserProfile((prev) => ({
            ...prev,
            displayName: user.displayName || email.split("@")[0] || "Student",
            email,
            phone: "",
            avatar: user.photoURL || prev.avatar,
            accessToken: storedToken,
          }));
          setIsAuthenticated(false);
          setLoginStep("onboarding");
        } else {
          const fallbackProfile: UserProfile = {
            displayName: user.displayName || email.split("@")[0] || "Student",
            email,
            phone: "",
            avatar: AVATARS[0],
            aiTone: "Professional & Encouraging",
            aiInstructions: "",
            username: email.split("@")[0] || "student",
          };
          localStorage.setItem(`clutch_profile_${email}`, JSON.stringify(fallbackProfile));
          setUserProfile(fallbackProfile);
          setIsAuthenticated(true);
        }
      } else {
        setIsAuthenticated(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Load user tasks & chat sessions when authenticated
  useEffect(() => {
    if (isAuthenticated && currentUserEmail) {
      const storedProfile = localStorage.getItem(`clutch_profile_${currentUserEmail}`);
      if (storedProfile) {
        setUserProfile(JSON.parse(storedProfile));
      }

      const storedTasks = localStorage.getItem(`clutch_tasks_${currentUserEmail}`);
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      } else {
        setTasks([]);
        localStorage.setItem(`clutch_tasks_${currentUserEmail}`, JSON.stringify([]));
      }

      const storedSessions = localStorage.getItem(`clutch_chat_sessions_${currentUserEmail}`);
      const sessionsData = storedSessions ? JSON.parse(storedSessions) : {};

      if (Object.keys(sessionsData).length === 0) {
        const defaultSession: ChatMessage[] = [
          {
            id: "ai-init",
            sender: "Clutch AI",
            content: `Welcome, ${currentUserEmail.split("@")[0]}! Ask me any study question, or tell me to schedule a task (for example: *"Add math review tomorrow at 2:30 PM"*).`,
            timestamp: formatCurrentTimeLabel(),
            isUser: false,
            type: "system",
          },
        ];
        const initialSessions = { "session-1": defaultSession };
        setChatSessions(initialSessions);
        setActiveSessionId("session-1");
        setChatMessages(defaultSession);
        localStorage.setItem(
          `clutch_chat_sessions_${currentUserEmail}`,
          JSON.stringify(initialSessions)
        );
      } else {
        setChatSessions(sessionsData);
        const firstId = Object.keys(sessionsData)[0];
        setActiveSessionId(firstId);
        setChatMessages(sessionsData[firstId] || []);
      }

      loadedUserRef.current = currentUserEmail;
    } else {
      loadedUserRef.current = null;
    }
  }, [isAuthenticated, currentUserEmail]);

  useEffect(() => {
    if (isAuthenticated && currentUserEmail && loadedUserRef.current === currentUserEmail) {
      localStorage.setItem(`clutch_tasks_${currentUserEmail}`, JSON.stringify(tasks));
    }
  }, [tasks, isAuthenticated, currentUserEmail]);

  useEffect(() => {
    if (isAuthenticated && currentUserEmail && loadedUserRef.current === currentUserEmail) {
      localStorage.setItem(
        `clutch_chat_sessions_${currentUserEmail}`,
        JSON.stringify(chatSessions)
      );
    }
  }, [chatSessions, isAuthenticated, currentUserEmail]);

  useEffect(() => {
    if (isAuthenticated && currentUserEmail && loadedUserRef.current === currentUserEmail) {
      localStorage.setItem(`clutch_profile_${currentUserEmail}`, JSON.stringify(userProfile));
    }
  }, [userProfile, isAuthenticated, currentUserEmail]);

  useEffect(() => {
    if (chatSessions[activeSessionId]) {
      setChatMessages(chatSessions[activeSessionId]);
    }
  }, [activeSessionId, chatSessions]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, isGeneratingAI]);

  const handleEmailNext = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const trimmed = loginEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setLoginError("Please enter a valid email address.");
      return;
    }
    setLoginStep("password");
  };

  const handleGoogleSuccess = (user: any, token: string | undefined) => {
    const email = (user.email || "").toLowerCase();
    const storedProfile = localStorage.getItem(`clutch_profile_${email}`);
    if (storedProfile) {
      const profile: UserProfile = JSON.parse(storedProfile);
      if (token) {
        profile.accessToken = token;
        localStorage.setItem(`clutch_profile_${email}`, JSON.stringify(profile));
        localStorage.setItem(`clutch_google_token_${email}`, token);
      }
      setUserProfile(profile);
      setCurrentUserEmail(email);
      setIsAuthenticated(true);
      setActiveTab("home");
    } else {
      setPendingGoogleData({ user, token });
      setLoginStep("onboarding");
    }
  };

  const triggerGoogleLogin = async () => {
    setLoginStep("loading");
    setLoginError(null);
    try {
      const result = await googleSignIn();
      setCalendarNeedsReconnect(!result.token);
      handleGoogleSuccess(result.user, result.token);
    } catch (err: any) {
      setLoginError(mapAuthError(err));
      setLoginStep("email");
    }
  };

  const handleReconnectCalendar = async () => {
    try {
      const result = await reconnectGoogleCalendar();
      if (result.token) {
        const email = (result.user.email || currentUserEmail).toLowerCase();
        localStorage.setItem(`clutch_google_token_${email}`, result.token);
        setUserProfile((prev) => ({ ...prev, accessToken: result.token }));
        setCalendarNeedsReconnect(false);
        showToast("Google Calendar connected.");
      } else {
        showToast("Calendar permission was not granted. Please try again.");
      }
    } catch (err: any) {
      showToast(mapAuthError(err));
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!loginPassword) {
      setLoginError("Please enter your password.");
      return;
    }
    const emailKey = loginEmail.toLowerCase().trim();
    setLoginStep("loading");
    try {
      const user = await emailSignIn(emailKey, loginPassword);
      const resolvedEmail = (user.email || emailKey).toLowerCase();
      setCurrentUserEmail(resolvedEmail);
      const storedProfile = localStorage.getItem(`clutch_profile_${resolvedEmail}`);
      if (storedProfile) {
        setUserProfile(JSON.parse(storedProfile));
      } else {
        const prof: UserProfile = {
          displayName: user.displayName || resolvedEmail.split("@")[0],
          email: resolvedEmail,
          phone: "",
          avatar: AVATARS[0],
          aiTone: "Professional & Encouraging",
          aiInstructions: "",
          username: resolvedEmail.split("@")[0],
        };
        setUserProfile(prof);
        localStorage.setItem(`clutch_profile_${resolvedEmail}`, JSON.stringify(prof));
      }
      setIsAuthenticated(true);
      setLoginStep("email");
      setLoginPassword("");
      setActiveTab("home");
    } catch (err: any) {
      setLoginError(mapAuthError(err));
      setLoginStep("password");
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!regUsername.trim()) {
      setLoginError("Please enter your full name.");
      return;
    }
    if (!regAge.trim() || isNaN(Number(regAge)) || Number(regAge) <= 0) {
      setLoginError("Please enter a valid age.");
      return;
    }
    if (!regEmail.trim() || !regEmail.includes("@")) {
      setLoginError("Please enter a valid email address.");
      return;
    }
    if (!regPassword || regPassword.length < 6) {
      setLoginError("Password must be at least 6 characters.");
      return;
    }

    const emailKey = regEmail.toLowerCase().trim();
    setLoginStep("loading");
    try {
      await emailRegister(emailKey, regPassword, regUsername.trim());
      const customProfile: UserProfile = {
        displayName: regUsername.trim(),
        email: emailKey,
        phone: "",
        avatar: AVATARS[0],
        aiTone: "Professional & Encouraging",
        aiInstructions: "",
        age: Number(regAge),
        username: regUsername.trim(),
      };
      localStorage.setItem(`clutch_profile_${emailKey}`, JSON.stringify(customProfile));
      setCurrentUserEmail(emailKey);
      setUserProfile(customProfile);
      setIsAuthenticated(true);
      setLoginStep("email");
      setRegUsername("");
      setRegAge("");
      setRegEmail("");
      setRegPassword("");
      setActiveTab("home");
    } catch (err: any) {
      setLoginError(mapAuthError(err));
      setLoginStep("register");
    }
  };

  const handleOnboardingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!onboardAge.trim() || isNaN(Number(onboardAge)) || Number(onboardAge) <= 0) {
      setLoginError("Please enter a valid age.");
      return;
    }
    if (!pendingGoogleData) {
      setLoginStep("email");
      return;
    }

    const { user, token } = pendingGoogleData;
    const email = (user.email || "").toLowerCase();
    const finalProfile: UserProfile = {
      displayName: user.displayName || email.split("@")[0] || "Student",
      email,
      phone: onboardPhone.trim(),
      avatar: user.photoURL || AVATARS[0],
      aiTone: "Professional & Encouraging",
      aiInstructions: "",
      age: Number(onboardAge),
      username: email.split("@")[0] || "student",
      accessToken: token,
    };

    localStorage.setItem(`clutch_profile_${email}`, JSON.stringify(finalProfile));
    if (token) {
      localStorage.setItem(`clutch_google_token_${email}`, token);
    }
    setUserProfile(finalProfile);
    setCurrentUserEmail(email);
    setLoginStep("email");
    setOnboardAge("");
    setOnboardPhone("");
    setIsAuthenticated(true);
    setActiveTab("home");
  };

  const handleSignOut = async () => {
    try {
      await googleSignOut();
    } catch {
      // Ignore sign-out errors if already signed out
    }
    loadedUserRef.current = null;
    setIsAuthenticated(false);
    setCurrentUserEmail("");
    setTasks([]);
    setChatMessages([]);
    setChatSessions({});
    setPendingGoogleData(null);
    setCalendarNeedsReconnect(false);
    setLoginStep("email");
    setLoginEmail("");
    setLoginPassword("");
    setLoginError(null);
  };

  const clearExpiredCalendarToken = () => {
    if (currentUserEmail) {
      localStorage.removeItem(`clutch_google_token_${currentUserEmail}`);
    }
    setUserProfile((prev) => ({ ...prev, accessToken: undefined }));
    setCalendarNeedsReconnect(true);
    showToast("Google Calendar session expired. Please reconnect your account.", 5000);
  };

  const syncTaskToGoogleCalendar = async (
    taskId: string,
    title: string,
    category: string,
    date: string,
    time: string,
    token: string
  ) => {
    try {
      const startISO = parseDateTimeToISO(date, time);
      const endISO = new Date(new Date(startISO).getTime() + 60 * 60 * 1000).toISOString();
      const response = await fetch(
        "https://www.googleapis.com/calendar/v3/calendars/primary/events",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            summary: `Clutch: ${title}`,
            description: `Category: ${category}. Synced from Clutch AI.`,
            start: { dateTime: startISO },
            end: { dateTime: endISO },
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data?.id) {
          setTasks((prev) =>
            prev.map((t) => (t.id === taskId ? { ...t, googleEventId: data.id } : t))
          );
        }
        setCalendarNeedsReconnect(false);
        showToast(`Synced "${title}" to Google Calendar.`);
      } else if (response.status === 401 || response.status === 403) {
        clearExpiredCalendarToken();
      } else {
        showToast("Task saved locally, but Google Calendar sync failed.");
      }
    } catch {
      showToast("Task saved locally. Could not reach Google Calendar.");
    }
  };

  const deleteGoogleCalendarEvent = async (eventId: string, token: string) => {
    try {
      const response = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(
          eventId
        )}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response.status === 401 || response.status === 403) {
        clearExpiredCalendarToken();
      } else if (!response.ok && response.status !== 404 && response.status !== 410) {
        showToast("Task removed locally, but could not remove it from Google Calendar.");
      }
    } catch {
      showToast("Task removed locally. Could not reach Google Calendar.");
    }
  };

  const handleAddTask = (
    title: string,
    category: TaskCategory,
    date: string,
    time: string
  ) => {
    if (!title.trim()) return;
    const taskId = Date.now().toString();
    const newTask: Task = {
      id: taskId,
      title: title.trim(),
      category,
      isCompleted: false,
      createdAt: new Date().toISOString(),
      dueDate: date,
      dueTime: time,
    };
    setTasks((prev) => [...prev, newTask]);
    if (userProfile.accessToken) {
      syncTaskToGoogleCalendar(
        taskId,
        newTask.title,
        category,
        date,
        time,
        userProfile.accessToken
      );
    }
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isCompleted: !t.isCompleted } : t))
    );
  };

  const handleDeleteTask = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (target?.googleEventId && userProfile.accessToken) {
      deleteGoogleCalendarEvent(target.googleEventId, userProfile.accessToken);
    }
  };

  const handleCreateNewTopic = () => {
    const newSessionId = `session-${Date.now()}`;
    const initialMessages: ChatMessage[] = [
      {
        id: "system-welcome",
        sender: "Clutch AI",
        content: "New conversation started. How can I help you?",
        timestamp: formatCurrentTimeLabel(),
        isUser: false,
        type: "system",
      },
    ];
    setChatSessions((prev) => ({ ...prev, [newSessionId]: initialMessages }));
    setActiveSessionId(newSessionId);
    setChatMessages(initialMessages);
  };

  const handleDeleteSession = (sessionId: string) => {
    const keys = Object.keys(chatSessions);
    if (keys.length <= 1) return;
    const updated = { ...chatSessions };
    delete updated[sessionId];
    setChatSessions(updated);
    if (activeSessionId === sessionId) {
      setActiveSessionId(Object.keys(updated)[0]);
    }
  };

  const handleSendAIMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const prompt = chatInput.trim();
    if (!prompt || isGeneratingAI) return;

    setChatInput("");
    const timestamp = formatCurrentTimeLabel();
    const updatedHistory: ChatMessage[] = [
      ...(chatSessions[activeSessionId] || []),
      {
        id: Date.now().toString(),
        sender: userProfile.displayName || "You",
        content: prompt,
        timestamp,
        isUser: true,
      },
    ];

    setChatSessions((prev) => ({ ...prev, [activeSessionId]: updatedHistory }));
    setChatMessages(updatedHistory);
    setIsGeneratingAI(true);

    try {
      const clientDate = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      const response = await fetch(getApiUrl("/api/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientDate,
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `Tone: '${userProfile.aiTone}'. Custom instructions: ${
                    userProfile.aiInstructions || "None"
                  }.`,
                },
              ],
            },
            ...updatedHistory
              .filter((m) => m.type !== "system")
              .map((m) => ({
                role: m.isUser ? "user" : "model",
                parts: [{ text: m.content }],
              })),
          ],
        }),
      });

      if (!response.ok) {
        throw new Error("Assistant request failed");
      }

      const rawJsonData = await response.json();
      const rawText = rawJsonData.candidates?.[0]?.content?.parts?.[0]?.text;
      let assistantReply = "Sorry, I couldn't understand that response. Please try again.";

      if (typeof rawText === "string" && rawText.trim()) {
        try {
          const parsed = JSON.parse(rawText.trim());
          assistantReply = parsed.assistantReply || "Done.";

          if (
            parsed.isCalendarTask &&
            typeof parsed.taskTitle === "string" &&
            parsed.taskTitle.trim()
          ) {
            const rawDate = typeof parsed.dateTarget === "string" ? parsed.dateTarget.trim() : "";
            const rawHour = parsed.hourSlot;
            const rawMinute = parsed.minuteSlot;
            const validHour =
              typeof rawHour === "number" &&
              Number.isInteger(rawHour) &&
              rawHour >= 0 &&
              rawHour <= 23
                ? rawHour
                : 12;
            const validMinute =
              typeof rawMinute === "number" &&
              Number.isInteger(rawMinute) &&
              rawMinute >= 0 &&
              rawMinute <= 59
                ? rawMinute
                : 0;
            const validCategory: TaskCategory = ["University", "Coding", "General"].includes(
              parsed.category
            )
              ? parsed.category
              : "General";

            if (isValidDateString(rawDate)) {
              handleAddTask(
                parsed.taskTitle.trim(),
                validCategory,
                rawDate,
                formatSlotTime(validHour, validMinute)
              );
            }
          }
        } catch {
          assistantReply = rawText;
        }
      }

      const finalHistory: ChatMessage[] = [
        ...updatedHistory,
        {
          id: (Date.now() + 1).toString(),
          sender: "Clutch AI",
          content: assistantReply,
          timestamp: formatCurrentTimeLabel(),
          isUser: false,
        },
      ];
      setChatSessions((prev) => ({ ...prev, [activeSessionId]: finalHistory }));
      setChatMessages(finalHistory);
    } catch {
      const errorHistory: ChatMessage[] = [
        ...updatedHistory,
        {
          id: (Date.now() + 1).toString(),
          sender: "Clutch AI",
          content:
            "I couldn't reach the assistant right now. Please check your internet connection and try again.",
          timestamp: formatCurrentTimeLabel(),
          isUser: false,
        },
      ];
      setChatSessions((prev) => ({ ...prev, [activeSessionId]: errorHistory }));
      setChatMessages(errorHistory);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Profile saved.");
  };

  if (!isAuthenticated) {
    return (
      <AuthScreen
        loginStep={loginStep}
        setLoginStep={setLoginStep}
        loginEmail={loginEmail}
        setLoginEmail={setLoginEmail}
        loginPassword={loginPassword}
        setLoginPassword={setLoginPassword}
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        loginError={loginError}
        setLoginError={setLoginError}
        regUsername={regUsername}
        setRegUsername={setRegUsername}
        regAge={regAge}
        setRegAge={setRegAge}
        regEmail={regEmail}
        setRegEmail={setRegEmail}
        regPassword={regPassword}
        setRegPassword={setRegPassword}
        onboardAge={onboardAge}
        setOnboardAge={setOnboardAge}
        onboardPhone={onboardPhone}
        setOnboardPhone={setOnboardPhone}
        onGoogleLogin={triggerGoogleLogin}
        onEmailNext={handleEmailNext}
        onPasswordSubmit={handlePasswordSubmit}
        onRegisterSubmit={handleRegisterSubmit}
        onOnboardingSubmit={handleOnboardingSubmit}
        onCancelOnboarding={handleSignOut}
      />
    );
  }

  const todayStr = formatLocalDate(new Date());

  return (
    <div className="min-h-dvh h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex overflow-hidden">
      <DesktopSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        chatSessions={chatSessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onCreateNewTopic={handleCreateNewTopic}
        onDeleteSession={handleDeleteSession}
        userProfile={userProfile}
        onSignOut={handleSignOut}
      />

      <div className="flex-1 flex flex-col h-dvh overflow-hidden relative">
        <header className="px-4 sm:px-6 py-3 pt-[calc(0.75rem+env(safe-area-inset-top))] bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">
            {TAB_TITLES[activeTab]}
          </h1>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-red-500 transition"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {calendarNeedsReconnect && (
          <div className="mx-4 sm:mx-6 mt-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 px-4 py-2.5 rounded-xl text-sm text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3 shrink-0">
            <span>Google Calendar access expired or disconnected.</span>
            <button
              type="button"
              onClick={handleReconnectCalendar}
              className="min-h-[36px] px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shrink-0 transition"
            >
              Reconnect
            </button>
          </div>
        )}

        {toastMessage && (
          <div className="mx-4 sm:mx-6 mt-3 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-4 py-2.5 rounded-xl text-sm text-blue-800 dark:text-blue-200 text-center font-medium shrink-0">
            {toastMessage}
          </div>
        )}

        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {activeTab === "home" && (
            <HomeScreen
              todayStr={todayStr}
              tasks={tasks}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeTab === "ai" && (
            <AssistantScreen
              chatSessions={chatSessions}
              activeSessionId={activeSessionId}
              onSelectSession={setActiveSessionId}
              onCreateNewTopic={handleCreateNewTopic}
              chatMessages={chatMessages}
              chatInput={chatInput}
              setChatInput={setChatInput}
              isGeneratingAI={isGeneratingAI}
              onSendMessage={handleSendAIMessage}
              chatScrollRef={chatScrollRef}
            />
          )}

          {activeTab === "calendar" && (
            <CalendarScreen
              tasks={tasks}
              selectedCalDate={selectedCalDate}
              setSelectedCalDate={setSelectedCalDate}
              calendarMonth={calendarMonth}
              setCalendarMonth={setCalendarMonth}
              calendarYear={calendarYear}
              setCalendarYear={setCalendarYear}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeTab === "profile" && (
            <ProfileScreen
              userProfile={userProfile}
              setUserProfile={setUserProfile}
              onSaveProfile={handleSaveProfile}
              theme={theme}
              onToggleTheme={toggleTheme}
              onReconnectCalendar={handleReconnectCalendar}
              onSignOut={handleSignOut}
            />
          )}
        </main>

        <MobileBottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
    </div>
  );
}
