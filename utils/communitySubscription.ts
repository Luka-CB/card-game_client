export type CommunitySubscriptionState = "new" | "requested" | "confirmed";
const KEY = "jokerclash:community-state";
export const COMMUNITY_EVENT = "jokerclash:community-changed";
export const DISMISS_KEY = "jokerclash:community-dismissed";
const LEGACY_KEY = "jokerclash:community-requested";
const REQUEST_TTL = 15 * 60 * 1000;
const CONFIRMED_TTL = 30 * 24 * 60 * 60 * 1000;
let fallback: { state: CommunitySubscriptionState; expiresAt: number } | null = null;

export function readCommunityState(): CommunitySubscriptionState {
  let value = fallback;
  try {
    const raw = localStorage.getItem(KEY);
    value = raw ? JSON.parse(raw) : null;
  } catch { /* storage unavailable */ }
  if (!value || value.expiresAt <= Date.now()) return "new";
  return value.state === "confirmed" || value.state === "requested" ? value.state : "new";
}

export function setCommunityState(state: CommunitySubscriptionState) {
  fallback = { state, expiresAt: Date.now() + (state === "confirmed" ? CONFIRMED_TTL : REQUEST_TTL) };
  try {
    if (state === "new") {
      localStorage.removeItem(KEY);
      localStorage.removeItem(DISMISS_KEY);
    } else {
      localStorage.setItem(KEY, JSON.stringify(fallback));
    }
    localStorage.removeItem(LEGACY_KEY);
    localStorage.removeItem("jokerclash: community-requested");
  } catch { /* in-memory fallback */ }
  window.dispatchEvent(new Event(COMMUNITY_EVENT));
}

export function dismissCommunityBanner() {
  try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {}
  window.dispatchEvent(new Event(COMMUNITY_EVENT));
}

export function isCommunityBannerDismissed() {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return at > 0 && Date.now() - at < 7 * 24 * 60 * 60 * 1000;
  } catch { return false; }
}
