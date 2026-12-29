"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import {
  FaUsers,
  FaShareAlt,
  FaCopy,
  FaCheck,
  FaLock,
  FaTimes,
} from "react-icons/fa";
import styles from "./InviteModal.module.scss";

interface InviteModalProps {
  roomName: string;
  inviteUrl: string;
  onClose: () => void;
}

type Feedback = "idle" | "copied" | "shared" | "copyError" | "shareError";

export default function InviteModal({
  roomName,
  inviteUrl,
  onClose,
}: InviteModalProps) {
  const t = useTranslations("RoomInvite");

  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();

  const [mounted, setMounted] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>("idle");

  useEffect(() => {
    setMounted(true);

    setCanShare(typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [mounted]);

  useEffect(() => {
    if (feedback === "idle") return;

    const timeout = window.setTimeout(() => {
      setFeedback("idle");
    }, 3500);

    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const selectLink = () => {
    inputRef.current?.focus();
    inputRef.current?.select();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setFeedback("copied");
    } catch {
      selectLink();
      setFeedback("copyError");
    }
  };

  const handleShare = async () => {
    if (isSharing) return;

    const shareData = {
      title: t("shareTitle"),
      text: t("shareText", { roomName }),
      url: inviteUrl,
    };

    try {
      if (
        typeof navigator.share !== "function" ||
        (typeof navigator.canShare === "function" &&
          !navigator.canShare(shareData))
      ) {
        await handleCopy();
        return;
      }

      setIsSharing(true);

      await navigator.share(shareData);

      setFeedback("shared");
    } catch (error: unknown) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }

      setFeedback("shareError");
    } finally {
      setIsSharing(false);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className={styles.content}>
        <button
          type="button"
          className={styles.close_button}
          onClick={onClose}
          aria-label={t("close")}
        >
          <FaTimes />
        </button>

        <div className={styles.header}>
          <div className={styles.header_icon}>
            <FaUsers />
          </div>

          <div>
            <h2 id={titleId}>{t("title")}</h2>
            <p>{t("description")}</p>
          </div>
        </div>

        <div className={styles.room_info}>
          <FaLock />

          <div>
            <span>{t("privateRoom")}</span>
            <strong>{roomName}</strong>
          </div>
        </div>

        <div className={styles.link_section}>
          <label htmlFor={`${titleId}-link`}>{t("linkLabel")}</label>

          <div className={styles.link_wrapper}>
            <input
              ref={inputRef}
              id={`${titleId}-link`}
              type="text"
              value={inviteUrl}
              readOnly
              spellCheck={false}
              autoComplete="off"
              onFocus={(event) => event.currentTarget.select()}
            />

            <button
              type="button"
              className={styles.icon_button}
              onClick={handleCopy}
              aria-label={t("copy")}
            >
              {feedback === "copied" ? <FaCheck /> : <FaCopy />}
            </button>
          </div>
        </div>

        <div className={styles.actions} data-single={!canShare}>
          {canShare && (
            <button
              type="button"
              className={styles.primary_button}
              onClick={handleShare}
              disabled={isSharing}
            >
              <FaShareAlt />

              {isSharing ? t("sharing") : t("share")}
            </button>
          )}

          <button
            type="button"
            className={
              canShare ? styles.secondary_button : styles.primary_button
            }
            onClick={handleCopy}
          >
            {feedback === "copied" ? <FaCheck /> : <FaCopy />}

            {feedback === "copied" ? t("copied") : t("copy")}
          </button>
        </div>

        <div
          className={styles.feedback}
          role="status"
          aria-live="polite"
          data-error={feedback === "copyError" || feedback === "shareError"}
        >
          {feedback !== "idle" && t(`feedback.${feedback}`)}
        </div>

        <p className={styles.footer}>{t("footer")}</p>
      </div>
    </dialog>,
    document.body,
  );
}
