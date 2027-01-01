"use client";
import { useEffect, useState } from "react";
import { COMMUNITY_EVENT, readCommunityState, isCommunityBannerDismissed, type CommunitySubscriptionState } from "@/utils/communitySubscription";

export function useCommunitySubscription() {
  const [state, setState] = useState<CommunitySubscriptionState>("new");
  const [dismissed, setDismissed] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    function sync() {
      setState(readCommunityState());
      setDismissed(isCommunityBannerDismissed());
      setReady(true);
    }
    sync();
    window.addEventListener(COMMUNITY_EVENT, sync);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
    const timer = window.setInterval(sync, 15000);
    return () => {
      window.removeEventListener(COMMUNITY_EVENT, sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
      window.clearInterval(timer);
    };
  }, []);
  return { state, dismissed, ready };
}
