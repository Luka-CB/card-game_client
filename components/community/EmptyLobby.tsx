"use client";

import { useTranslations } from "next-intl";
import styles from "./Community.module.scss";
import { useState } from "react";
import { FiBell, FiUsers, FiCheckCircle, FiMail } from "react-icons/fi";
import CommunityModal from "./CommunityModal";

import { useCommunitySubscription } from "./useCommunitySubscription";

export default function EmptyLobby() {
  const t = useTranslations("Community");

  const { state, ready } = useCommunitySubscription();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <section className={styles.empty_lobby}>
        <div className={styles.empty_icon}>
          <FiUsers aria-hidden="true" />
        </div>

        <h2>{t("emptyLobby.title")}</h2>

        <p>{t("emptyLobby.description")}</p>

        {ready && (state === "new" ? (
        <button
          type="button"
          className={styles.primary_button}
          onClick={() => setModalOpen(true)}
        >
          <FiBell aria-hidden="true" />
          {t("subscribe")}
        </button>

        ) : (
          <div role="status">
            {state === "confirmed" ? <FiCheckCircle aria-hidden="true" /> : <FiMail aria-hidden="true" />}
            <p>{t(`browserState.${state}`)}</p>
            <button type="button" className={styles.secondary_button} onClick={() => setModalOpen(true)}>
              {t("browserState.anotherEmail")}
            </button>
          </div>
        ))}

        <small>{t("emptyLobby.hint")}</small>
      </section>

      {modalOpen && <CommunityModal onClose={() => setModalOpen(false)} />}
    </>
  );
}
