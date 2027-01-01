"use client";

import { useLocale, useTranslations } from "next-intl";
import styles from "./Community.module.scss";
import { useEffect, useState } from "react";
import {
  getCommunityErrorCode,
  unsubscribeCommunity,
  verifyCommunity,
} from "@/utils/communityApi";
import { FiAlertCircle, FiCheckCircle, FiMail } from "react-icons/fi";
import Link from "next/link";
import { setCommunityState } from "@/utils/communitySubscription";

interface CommunityActionProps {
  action: "verify" | "unsubscribe";
}

type ActionStatus = "initializing" | "ready" | "loading" | "success" | "error";

export default function CommunityAction({ action }: CommunityActionProps) {
  const t = useTranslations("Community");
  const locale = useLocale();

  const [token, setToken] = useState("");
  const [status, setStatus] = useState<ActionStatus>("initializing");

  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));

    const receivedToken = params.get("token") || "";

    if (!/^[a-f0-9]{64}$/.test(receivedToken)) {
      setError("COMMUNITY_INVALID_TOKEN");
      setStatus("error");
      return;
    }

    setToken(receivedToken);
    setStatus("ready");
  }, []);

  async function handleAction() {
    if (!token || status === "loading") return;

    setStatus("loading");
    setError("");

    try {
      const response =
        action === "verify"
          ? await verifyCommunity(token)
          : await unsubscribeCommunity(token);

      if (!response.success) {
        setError(response.code);
        setStatus("error");
        return;
      }

      setCommunityState(action === "verify" ? "confirmed" : "new");

      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      );

      setToken("");
      setStatus("success");
    } catch (error) {
      setError(getCommunityErrorCode(error));
      setStatus("error");
    }
  }

  const canRetry =
    status === "error" &&
    Boolean(token) &&
    (error === "COMMUNITY_TEMPORARILY_UNAVAILABLE" ||
      error === "COMMUNITY_RATE_LIMITED");

  return (
    <div className={styles.action_page}>
      <section className={styles.action_card} aria-live="polite">
        <div className={styles.action_icon}>
          {status === "success" ? (
            <FiCheckCircle aria-hidden="true" />
          ) : status === "error" ? (
            <FiAlertCircle aria-hidden="true" />
          ) : (
            <FiMail aria-hidden="true" />
          )}
        </div>

        <h1>
          {status === "success"
            ? t(`actions.${action}.successTitle`)
            : t(`actions.${action}.title`)}
        </h1>

        {status === "initializing" && <p>{t("actions.loading")}</p>}

        {(status === "ready" || status === "loading") && (
          <>
            <p>{t(`actions.${action}.description`)}</p>

            <button
              type="button"
              className={styles.primary_button}
              disabled={status === "loading"}
              onClick={handleAction}
            >
              {status === "loading"
                ? t("actions.loading")
                : t(`actions.${action}.button`)}
            </button>
          </>
        )}

        {status === "ready" && /Android/i.test(navigator.userAgent) && (
          <a
            className={styles.secondary_button}
            href={`jokernative://community-${action}?token=${encodeURIComponent(token)}`}
          >
            {t("actions.openApp")}
          </a>
        )}

        {status === "success" && (
          <p>{t(`actions.${action}.successDescription`)}</p>
        )}

        {status === "error" && (
          <>
            <p className={styles.error} role="alert">
              {t.has(`errors.${error}`)
                ? t(`errors.${error}`)
                : t("errors.COMMUNITY_TEMPORARILY_UNAVAILABLE")}
            </p>

            {canRetry && (
              <button
                type="button"
                className={styles.primary_button}
                onClick={handleAction}
              >
                {t("actions.retry")}
              </button>
            )}
          </>
        )}

        <Link href={`/${locale}`} className={styles.secondary_button}>
          {t("actions.backHome")}
        </Link>
      </section>
    </div>
  );
}
