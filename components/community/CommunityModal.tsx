"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import styles from "./Community.module.scss";
import { FiBell, FiX } from "react-icons/fi";
import SubscriptionForm from "./SubscriptionForm";

interface CommunityModalProps {
  onClose: () => void;
}

export default function CommunityModal({ onClose }: CommunityModalProps) {
  const t = useTranslations("Community");

  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.modal}
      aria-labelledby="community-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const rect = event.currentTarget.getBoundingClientRect();

          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          ) {
            onClose();
          }
        }
      }}
    >
      <div className={styles.modal_content}>
        <button
          type="button"
          className={styles.close_button}
          onClick={onClose}
          aria-label={t("close")}
        >
          <FiX aria-hidden="true" />
        </button>

        <div className={styles.modal_header}>
          <div className={styles.icon_box}>
            <FiBell aria-hidden="true" />
          </div>

          <h2 id="community-modal-title">{t("modal.title")}</h2>

          <p>{t("modal.description")}</p>
        </div>

        <SubscriptionForm onClose={onClose} />
      </div>
    </dialog>
  );
}
