"use client";

import { useTranslations } from "next-intl";
import styles from "./Community.module.scss";
import { useState } from "react";
import { FiBell, FiUsers, FiX } from "react-icons/fi";
import CommunityModal from "./CommunityModal";

import { useCommunitySubscription } from "./useCommunitySubscription";
import { dismissCommunityBanner } from "@/utils/communitySubscription";

export default function CommunityBanner() {
  const t = useTranslations("Community");

  const { state, dismissed, ready } = useCommunitySubscription();
  const [modalOpen, setModalOpen] = useState(false);
  const visible = ready && state === "new" && !dismissed;

  return (
    <>
      {visible && (
        <section
          className={styles.banner}
          aria-labelledby="community-banner-title"
        >
          <div className={styles.icon_box}>
            <FiUsers aria-hidden="true" />
          </div>

          <div className={styles.banner_content}>
            <h2 id="community-banner-title">{t("banner.title")}</h2>

            <p>{t("banner.description")}</p>
          </div>

          <button
            type="button"
            className={styles.primary_button}
            onClick={() => setModalOpen(true)}
          >
            <FiBell aria-hidden="true" />
            {t("subscribe")}
          </button>

          <button
            type="button"
            className={styles.dismiss_button}
            onClick={dismissCommunityBanner}
            aria-label={t("dismiss")}
          >
            <FiX aria-hidden="true" />
          </button>
        </section>
      )}

      {modalOpen && <CommunityModal onClose={() => setModalOpen(false)} />}
    </>
  );
}
