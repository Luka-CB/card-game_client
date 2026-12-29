import CommunityAction from "@/components/community/CommunityAction";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Confirm subscription | JokerClash",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CommunityVerifyPage() {
  return <CommunityAction action="verify" />;
}
