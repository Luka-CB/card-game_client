"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

import {
  FaUsers,
  FaLock,
  FaLink,
  FaUserFriends,
  FaArrowRight,
} from "react-icons/fa";

import useUserStore from "@/store/user/userStore";
import styles from "./PrivateRoomPromo.module.scss";

const PrivateRoomPromo = () => {
  const t = useTranslations("PrivateRoomPromo");
  const user = useUserStore((state) => state.user);

  const features = [
    {
      key: "private",
      icon: FaLock,
    },
    {
      key: "invite",
      icon: FaLink,
    },
    {
      key: "friends",
      icon: FaUserFriends,
    },
  ] as const;

  return (
    <section
      className={styles.section}
      aria-labelledby="private-room-promo-title"
    >
      <div className={styles.container}>
        <div className={styles.intro}>
          <div className={styles.header_icon}>
            <FaUsers aria-hidden="true" />
          </div>

          <div className={styles.heading}>
            <span className={styles.eyebrow}>{t("eyebrow")}</span>

            <h2 id="private-room-promo-title">{t("title")}</h2>

            <p>{t("description")}</p>
          </div>
        </div>

        <div className={styles.features}>
          {features.map(({ key, icon: Icon }) => (
            <div key={key} className={styles.feature}>
              <div className={styles.feature_icon}>
                <Icon aria-hidden="true" />
              </div>

              <div className={styles.feature_content}>
                <h3>{t(`features.${key}.title`)}</h3>

                <p>{t(`features.${key}.description`)}</p>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.actions}>
          <Link href="/rooms?create=private" className={styles.primary_button}>
            <FaLock aria-hidden="true" />

            <span>{t("button")}</span>

            <FaArrowRight className={styles.arrow} aria-hidden="true" />
          </Link>

          <p className={styles.hint}>
            {!user || user.isGuest ? t("guestHint") : t("memberHint")}
          </p>
        </div>
      </div>
    </section>
  );
};

export default PrivateRoomPromo;
