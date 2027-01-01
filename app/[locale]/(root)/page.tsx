import type { Metadata } from "next";
import styles from "./page.module.scss";
import Banner from "@/components/home/Banner";
import Auth from "@/components/auth/Auth";
import DisplayRoomCards from "@/components/home/displayCards/DisplayRoomCards";

import CommunityBanner from "@/components/community/CommunityBanner";

import { localizedMetadata } from "../metadata";
import PrivateRoomPromo from "@/components/home/PrivateRoomPromo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return localizedMetadata(locale, "", {
    title: "Joker Clash",
    description: "Joker Card Game",
  });
}

export default function Home() {
  return (
    <main className={styles.container}>
      <Banner />
      <CommunityBanner />
      <DisplayRoomCards />
      <PrivateRoomPromo />
      <Auth />
    </main>
  );
}
