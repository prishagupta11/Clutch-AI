import React from "react";

export type LoginStep = "email" | "password" | "register" | "onboarding" | "loading";

interface AuthScreenProps {
  loginStep: LoginStep;
  setLoginStep: (step: LoginStep) => void;
  loginEmail: string;
  setLoginEmail: (email: string) => void;
  loginPassword: string;
  setLoginPassword: (password: string) => void;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  loginError: string | null;
  setLoginError: (err: string | null) => void;
  regUsername: string;
  setRegUsername: (val: string) => void;
  regAge: string;
  setRegAge: (val: string) => void;
  regEmail: string;
  setRegEmail: (val: string) => void;
  regPassword: string;
  setRegPassword: (val: string) => void;
  onboardAge: string;
  setOnboardAge: (val: string) => void;
  onboardPhone: string;
  setOnboardPhone: (val: string) => void;
  onGoogleLogin: () => void;
  onEmailNext: (e: React.FormEvent) => void;
  onPasswordSubmit: (e: React.FormEvent) => void;
  onRegisterSubmit: (e: React.FormEvent) => void;
  onOnboardingSubmit: (e: React.FormEvent) => void;
  onCancelOnboarding: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  loginStep,
  setLoginStep,
  loginEmail,
  setLoginEmail,
  loginPassword,
  setLoginPassword,
  showPassword,
  setShowPassword,
  loginError,
  setLoginError,
  regUsername,
  setRegUsername,
  regAge,
  setRegAge,
  regEmail,
  setRegEmail,
  regPassword,
  setRegPassword,
  onboardAge,
  setOnboardAge,
  onboardPhone,
  setOnboardPhone,
  onGoogleLogin,
  onEmailNext,
  onPasswordSubmit,
  onRegisterSubmit,
  onOnboardingSubmit,
  onCancelOnboarding,
}) => {
  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex justify-center items-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
        <div className="flex flex-col items-center mb-6 text-center select-none">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-bold text-2xl shadow-md mb-4">
            C
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            {loginStep === "register"
              ? "Create your account"
              : loginStep === "onboarding"
              ? "Finish setup"
              : "Welcome to Clutch AI"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-xs">
            {loginStep === "register"
              ? "Set up your student productivity workspace"
              : loginStep === "onboarding"
              ? "Add a few quick details to personalize your profile"
              : "Organize tasks, plan your calendar, and study smarter"}
          </p>
        </div>

        {loginStep === "email" && (
          <div className="space-y-5">
            <button
              type="button"
              onClick={onGoogleLogin}
              className="w-full min-h-[48px] flex items-center justify-center gap-3 py-3 px-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-semibold rounded-xl border border-slate-300 dark:border-slate-700 text-sm transition shadow-sm"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.8z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.9C3.5 21.3 7.4 24 12 24z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center gap-3 select-none">
              <span className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
              <span className="text-xs text-slate-400 font-medium uppercase tracking-wide">
                Or use email
              </span>
              <span className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
            </div>

            <form onSubmit={onEmailNext} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    setLoginError(null);
                  }}
                  placeholder="you@university.edu"
                  className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 rounded-xl px-4 py-2.5 text-sm focus:outline-none transition"
                />
              </div>

              {loginError && (
                <div className="text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-950/40 p-3 rounded-xl border border-red-200 dark:border-red-900/50">
                  {loginError}
                </div>
              )}

              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setLoginStep("register");
                    setLoginError(null);
                  }}
                  className="min-h-[44px] px-2 text-blue-600 dark:text-blue-400 font-semibold text-sm hover:underline"
                >
                  Create account
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition shadow-sm"
                >
                  Next
                </button>
              </div>
            </form>
          </div>
        )}

        {loginStep === "password" && (
          <form onSubmit={onPasswordSubmit} className="space-y-4">
            <button
              type="button"
              onClick={() => {
                setLoginStep("email");
                setLoginPassword("");
                setLoginError(null);
              }}
              className="min-h-[44px] inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-sm text-slate-700 dark:text-slate-300 max-w-full"
            >
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {loginEmail ? loginEmail.charAt(0).toUpperCase() : "U"}
              </span>
              <span className="truncate max-w-[200px]">{loginEmail}</span>
            </button>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  setLoginError(null);
                }}
                placeholder="Enter your password"
                className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 rounded-xl px-4 py-2.5 text-sm focus:outline-none transition"
                autoFocus
              />
            </div>

            <label className="inline-flex items-center gap-2.5 min-h-[44px] cursor-pointer text-sm text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded"
              />
              <span>Show password</span>
            </label>

            {loginError && (
              <div className="text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-950/40 p-3 rounded-xl border border-red-200 dark:border-red-900/50">
                {loginError}
              </div>
            )}

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setLoginStep("email");
                  setLoginPassword("");
                  setLoginError(null);
                }}
                className="min-h-[44px] px-3 text-slate-600 dark:text-slate-400 font-semibold text-sm hover:text-slate-900 dark:hover:text-white"
              >
                Back
              </button>
              <button
                type="submit"
                className="min-h-[44px] bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition shadow-sm"
              >
                Sign in
              </button>
            </div>
          </form>
        )}

        {loginStep === "register" && (
          <form onSubmit={onRegisterSubmit} className="space-y-4">
            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1 custom-scrollbar">
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={regUsername}
                  onChange={(e) => {
                    setRegUsername(e.target.value);
                    setLoginError(null);
                  }}
                  placeholder="Alex Johnson"
                  className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                  Age
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={120}
                  value={regAge}
                  onChange={(e) => {
                    setRegAge(e.target.value);
                    setLoginError(null);
                  }}
                  placeholder="20"
                  className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => {
                    setRegEmail(e.target.value);
                    setLoginError(null);
                  }}
                  placeholder="you@university.edu"
                  className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => {
                    setRegPassword(e.target.value);
                    setLoginError(null);
                  }}
                  placeholder="At least 6 characters"
                  className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                />
              </div>
            </div>

            {loginError && (
              <div className="text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-950/40 p-3 rounded-xl border border-red-200 dark:border-red-900/50">
                {loginError}
              </div>
            )}

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setLoginStep("email");
                  setLoginError(null);
                }}
                className="min-h-[44px] px-3 text-slate-600 dark:text-slate-400 font-semibold text-sm hover:text-slate-900 dark:hover:text-white"
              >
                Back
              </button>
              <button
                type="submit"
                className="min-h-[44px] bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition shadow-sm"
              >
                Create account
              </button>
            </div>
          </form>
        )}

        {loginStep === "onboarding" && (
          <form onSubmit={onOnboardingSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                Your age
              </label>
              <input
                type="number"
                required
                min={1}
                max={120}
                value={onboardAge}
                onChange={(e) => {
                  setOnboardAge(e.target.value);
                  setLoginError(null);
                }}
                placeholder="21"
                className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                Phone number (optional)
              </label>
              <input
                type="tel"
                value={onboardPhone}
                onChange={(e) => {
                  setOnboardPhone(e.target.value);
                  setLoginError(null);
                }}
                placeholder="+1 555 010 2030"
                className="w-full min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 focus:border-blue-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
              />
            </div>

            {loginError && (
              <div className="text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-950/40 p-3 rounded-xl border border-red-200 dark:border-red-900/50">
                {loginError}
              </div>
            )}

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={onCancelOnboarding}
                className="min-h-[44px] px-3 text-slate-600 dark:text-slate-400 font-semibold text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition shadow-sm"
              >
                Continue
              </button>
            </div>
          </form>
        )}

        {loginStep === "loading" && (
          <div className="py-8 flex flex-col items-center text-center space-y-4">
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Signing you in...
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
