import CommunityAction from "@/components/community/CommunityAction";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Unsubscribe | JokerClash",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CommunityUnsubscribePage() {
  return <CommunityAction action="unsubscribe" />;
}
