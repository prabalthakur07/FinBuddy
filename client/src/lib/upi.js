// UPI helpers for "pay a contact, then record it" without FinBuddy ever
// touching money, PINs or bank credentials.
//
// Why no `upi://pay?am=...` button: since April 2024 NPCI requires UPI apps
// to decline person-to-person payments started from another app's intent
// link, and they decline only after the PIN is entered. So FinBuddy offers
// the flows that do work: a personal UPI QR to scan (amount typed in the
// UPI app), copying the UPI ID, or opening the UPI app itself.

export const UPI_ID_PATTERN = /^[a-z0-9._-]{2,256}@[a-z][a-z0-9]{1,64}$/;

export const normalizeUpiId = (value) => String(value || "").trim().toLowerCase();
export const isValidUpiId = (value) => UPI_ID_PATTERN.test(normalizeUpiId(value));

// Same content as the personal QR a UPI app shows: payee address and name only.
export const personalQrPayload = ({ upiId, name }) => {
  const params = new URLSearchParams({ pa: normalizeUpiId(upiId), pn: name || "", cu: "INR" });
  return `upi://pay?${params.toString().replace(/\+/g, "%20")}`;
};

// UTR / UPI reference numbers are 12 digits.
export const isValidUtr = (value) => /^\d{12}$/.test(String(value || "").trim());

export const UPI_APPS = [
  {
    id: "google-pay",
    name: "Google Pay",
    color: "#1a73e8",
    androidPackage: "com.google.android.apps.nbu.paisa.user",
    iosScheme: "gpay://",
  },
  {
    id: "phonepe",
    name: "PhonePe",
    color: "#5f259f",
    androidPackage: "com.phonepe.app",
    iosScheme: "phonepe://",
  },
  {
    id: "paytm",
    name: "Paytm",
    color: "#00baf2",
    androidPackage: "net.one97.paytm",
    iosScheme: "paytmmp://",
  },
  {
    id: "bhim",
    name: "BHIM",
    color: "#f47920",
    androidPackage: "in.org.npci.upiapp",
    iosScheme: "bhim://",
  },
];

export const detectPlatform = () => {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  if (/android/i.test(ua)) return "android";
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  return "desktop";
};

// Opens the app's home screen. On Android an intent URL falls back to the
// Play Store listing when the app is not installed.
export const appLaunchUrl = (app, platform) => {
  if (platform === "android") {
    const store = encodeURIComponent(`https://play.google.com/store/apps/details?id=${app.androidPackage}`);
    return `intent://#Intent;package=${app.androidPackage};S.browser_fallback_url=${store};end`;
  }
  if (platform === "ios") return app.iosScheme;
  return null;
};

// Which statement source an app maps to when the payment is recorded.
export const sourceForApp = (appId) =>
  ["google-pay", "phonepe", "paytm"].includes(appId) ? appId : "upi";
