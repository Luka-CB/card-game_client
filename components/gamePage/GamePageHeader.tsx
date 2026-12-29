"use client";

import useCreateRoomStore from "@/store/gamePage/createRoomStore";
import styles from "./GamePageHeader.module.scss";
import { FaUsers, FaPlus, FaFilter } from "react-icons/fa6";
import { SiAirtable } from "react-icons/si";
import Filters from "./filters/Filters";
import useFilterStore from "@/store/gamePage/filterStore";
import useRoomStore from "@/store/gamePage/roomStore";
import Search from "./cards/search/Search";
import useUserStore from "@/store/user/userStore";
import useGuestModalStore from "@/store/gamePage/guestModalStore";
import GuestModal from "./GuestModal";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useEffect, useRef } from "react";

interface propsIFace {
  type: "classic" | "nines" | "betting";
  createPrivateOnLoad?: boolean;
}

const GamePageHeader: React.FC<propsIFace> = ({
  type,
  createPrivateOnLoad = false,
}) => {
  const t = useTranslations("GamePage.header");

  const { setToggleCreateRoom } = useCreateRoomStore();
  const { toggleFilterOptions, checkedFilters } = useFilterStore();
  const { rooms, totalRoomsCount } = useRoomStore();
  const { usersOnline } = useUserStore();
  const { user } = useUserStore();
  const { openGuestModal } = useGuestModalStore();

  const router = useRouter();
  const handledPrivateRequest = useRef(false);

  useEffect(() => {
    if (!createPrivateOnLoad) {
      handledPrivateRequest.current = false;
      return;
    }

    if (!user || handledPrivateRequest.current) {
      return;
    }

    handledPrivateRequest.current = true;

    if (user.isGuest) {
      openGuestModal();
    } else {
      setToggleCreateRoom(true, "classic", "private");
    }

    router.replace("/rooms", { scroll: false });
  }, [createPrivateOnLoad, user, openGuestModal, setToggleCreateRoom, router]);

  const hasActiveFilters =
    checkedFilters.classic ||
    checkedFilters.nines ||
    (!user?.isGuest && checkedFilters.betting) ||
    checkedFilters.public ||
    checkedFilters.private ||
    checkedFilters.chat ||
    Object.values(checkedFilters.penalties).some(Boolean);

  const isFilterDisabled = totalRoomsCount <= 5 && !hasActiveFilters;

  const handleCreateRoom = () => {
    if (user?.isGuest) {
      openGuestModal();
      return;
    }
    setToggleCreateRoom(true, type);
  };

  return (
    <>
      <GuestModal />
      <header className={styles.header}>
        <div className={styles.col1}>
          {(usersOnline?.length > 500 || user?.isAdmin) && (
            <>
              <div className={styles.item}>
                <div className={styles.indicator} />
                <FaUsers className={styles.icon} />
                <small>{t("players")}</small>
                <b>{usersOnline?.length || 0}</b>
              </div>

              <div className={styles.divider}></div>
            </>
          )}
          <div className={styles.item}>
            <SiAirtable className={styles.icon} />
            <small>{t("rooms")}</small>
            <b>{rooms?.length || 0}</b>
          </div>
        </div>
        <div className={styles.col2}>
          <div
            className={isFilterDisabled ? styles.disabled : styles.filter}
            onClick={(e) => {
              e.stopPropagation();
            }}
            title={isFilterDisabled ? t("filter.disabled") : ""}
          >
            <span>{t("filter.label")}</span>
            <button
              className={styles.filter_btn}
              disabled={isFilterDisabled}
              onClick={toggleFilterOptions}
            >
              <FaFilter className={styles.icon} />
            </button>
            <Filters />
          </div>
          <div className={styles.col}>
            <Search roomsLength={totalRoomsCount || 0} />
            <button className={styles.create_btn} onClick={handleCreateRoom}>
              <FaPlus className={styles.icon} />
              <span>{t("btn")}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
};

export default GamePageHeader;
