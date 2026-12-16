import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  signInWithCredential,
  GoogleAuthProvider,
  User,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { Capacitor } from "@capacitor/core";
import { SocialLogin } from "@capgo/capacitor-social-login";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const CALENDAR_SCOPE = "https://www.googleapis.com/auth/calendar.events";

const WEB_CLIENT_ID =
  (import.meta as any).env?.VITE_GOOGLE_WEB_CLIENT_ID ||
  "926875129160-456odeumut7fgh3pd46pqof5jb2269p4.apps.googleusercontent.com";

let nativeSocialInitialized = false;

async function ensureNativeSocialInitialized() {
  if (nativeSocialInitialized) return;
  await SocialLogin.initialize({
    google: {
      webClientId: WEB_CLIENT_ID,
      mode: "online",
    },
  });
  nativeSocialInitialized = true;
}

function createGoogleProvider(forceConsent = false): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.addScope("https://www.googleapis.com/auth/userinfo.email");
  provider.addScope("https://www.googleapis.com/auth/userinfo.profile");
  provider.addScope(CALENDAR_SCOPE);
  if (forceConsent) {
    provider.setCustomParameters({ prompt: "consent select_account" });
  }
  return provider;
}

export function mapAuthError(error: any): string {
  const code = error?.code || "";
  switch (code) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password. Please check and try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Please sign in instead.";
    case "auth/weak-password":
      return "Password must be at least 6 characters long.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in was cancelled. Please try again.";
    case "auth/popup-blocked":
      return "Pop-up was blocked by your browser. Please allow pop-ups and try again.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    default:
      return error?.message || "Something went wrong during sign-in. Please try again.";
  }
}

export const googleSignIn = async (
  forceConsent = false
): Promise<{ user: User; token: string | undefined }> => {
  if (Capacitor.isNativePlatform()) {
    await ensureNativeSocialInitialized();
    const res = await SocialLogin.login({
      provider: "google",
      options: {
        scopes: ["email", "profile", CALENDAR_SCOPE],
        forceRefreshToken: forceConsent,
      },
    });
    const payload: any = res.result;
    const idToken: string | undefined = payload?.idToken || undefined;
    const accessToken: string | undefined = payload?.accessToken?.token || undefined;

    if (!idToken) {
      throw new Error("Native Google sign-in did not return an ID token.");
    }
    const credential = GoogleAuthProvider.credential(idToken, accessToken);
    const firebaseResult = await signInWithCredential(auth, credential);
    return { user: firebaseResult.user, token: accessToken };
  }

  const provider = createGoogleProvider(forceConsent);
  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  return { user: result.user, token: credential?.accessToken || undefined };
};

export const reconnectGoogleCalendar = async (): Promise<{
  user: User;
  token: string | undefined;
}> => {
  return googleSignIn(true);
};

export const emailSignIn = async (
  email: string,
  password: string
): Promise<User> => {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
};

export const emailRegister = async (
  email: string,
  password: string,
  displayName: string
): Promise<User> => {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName.trim()) {
    await updateProfile(result.user, { displayName: displayName.trim() });
  }
  return result.user;
};

export const googleSignOut = async (): Promise<void> => {
  if (Capacitor.isNativePlatform()) {
    try {
      await ensureNativeSocialInitialized();
      await SocialLogin.logout({ provider: "google" });
    } catch {
      // Ignore if not signed in natively
    }
  }
  await signOut(auth);
};
