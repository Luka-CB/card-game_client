import type { Metadata } from "next";
import GamePageHeader from "@/components/gamePage/GamePageHeader";
import styles from "./page.module.scss";
import CreateRoom from "@/components/gamePage/CreateRoom";
import Cards from "@/components/gamePage/cards/Cards";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

interface RoomsPageProps {
  searchParams: Promise<{ create?: string | string[] }>;
}

export default async function Classic({ searchParams }: RoomsPageProps) {
  const params = await searchParams;

  return (
    <main className={styles.container}>
      <GamePageHeader
        type="classic"
        createPrivateOnLoad={params.create === "private"}
      />
      <Cards />

      <CreateRoom />
    </main>
  );
}
