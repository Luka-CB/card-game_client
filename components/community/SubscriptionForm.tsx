"use client";

import useUserStore from "@/store/user/userStore";
import {
  CommunityPreferences,
  DEFAULT_COMMUNITY_PREFERENCES,
  getCommunityErrorCode,
  subscribeCommunity,
} from "@/utils/communityApi";

import { readCommunityState, setCommunityState } from "@/utils/communitySubscription";
import styles from "./Community.module.scss";

import { useLocale, useTranslations } from "next-intl";
import { useState, type SubmitEvent } from "react";
import { FiCheckCircle, FiMail } from "react-icons/fi";

interface SubscriptionFormProps {
  onClose: () => void;
}

export default function SubscriptionForm({ onClose }: SubscriptionFormProps) {
  const t = useTranslations("Community");
  const locale = useLocale();

  const user = useUserStore((state) => state.user);

  const [email, setEmail] = useState(
    user && !user.isGuest ? user.email || "" : "",
  );

  const [preferences, setPreferences] = useState<CommunityPreferences>({
    ...DEFAULT_COMMUNITY_PREFERENCES,
  });

  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const hasPreferences = Object.values(preferences).some(Boolean);

  function togglePreference(key: keyof CommunityPreferences) {
    setPreferences((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(normalizedEmail)
    ) {
      setError("COMMUNITY_INVALID_EMAIL");
      return;
    }

    if (!consent) {
      setError("COMMUNITY_CONSENT_REQUIRED");
      return;
    }

    if (!hasPreferences) {
      setError("COMMUNITY_INVALID_PREFERENCES");
      return;
    }

    try {
      setLoading(true);

      const response = await subscribeCommunity({
        email: normalizedEmail,
        locale,
        consent,
        preferences,
      });

      if (!response.success) {
        setError(response.code);
        return;
      }

      if (readCommunityState() !== "confirmed") setCommunityState("requested");

      setSubmitted(true);
    } catch (error) {
      setError(getCommunityErrorCode(error));
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className={styles.success_state}>
        <FiCheckCircle className={styles.success_icon} aria-hidden="true" />

        <h3>{t("success.title")}</h3>

        <p>{t("success.description")}</p>

        <button
          type="button"
          className={styles.primary_button}
          onClick={onClose}
        >
          {t("close")}
        </button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label htmlFor="community-email">{t("form.email")}</label>

        <div className={styles.input_wrapper}>
          <FiMail aria-hidden="true" />

          <input
            id="community-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder={t("form.emailPlaceholder")}
            value={email}
            maxLength={254}
            required
            disabled={loading}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
      </div>

      <fieldset className={styles.preferences} disabled={loading}>
        <legend>{t("form.preferences")}</legend>

        {(
          ["playerAvailability", "communityEvents", "platformUpdates"] as const
        ).map((key) => (
          <label key={key} className={styles.checkbox_label}>
            <input
              type="checkbox"
              checked={preferences[key]}
              onChange={() => togglePreference(key)}
            />

            <span>{t(`form.${key}`)}</span>
          </label>
        ))}
      </fieldset>

      <div className={styles.consent}>
        <div className={styles.checkbox_label}>
          <input
            id="community-consent"
            name="community-consent"
            type="checkbox"
            checked={consent}
            disabled={loading}
            required
            onChange={(event) => setConsent(event.currentTarget.checked)}
          />

          <label htmlFor="community-consent">{t("form.consent")}</label>
        </div>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {t.has(`errors.${error}`)
            ? t(`errors.${error}`)
            : t("errors.COMMUNITY_TEMPORARILY_UNAVAILABLE")}
        </p>
      )}

      <button
        type="submit"
        className={styles.primary_button}
        disabled={loading || !consent || !hasPreferences || !email.trim()}
      >
        {loading ? t("form.sending") : t("subscribe")}
      </button>

      <small className={styles.form_note}>{t("form.note")}</small>
    </form>
  );
}
