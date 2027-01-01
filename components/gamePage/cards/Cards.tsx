"use client";

import { useEffect, useState } from "react";
import Card from "./card/Card";
import styles from "./Cards.module.scss";
import useSocket from "@/hooks/useSocket";
import useRoomStore from "@/store/gamePage/roomStore";
import useFilterStore from "@/store/gamePage/filterStore";
import { Room } from "@/utils/interfaces";
import { useTranslations } from "next-intl";
import GuestModal from "@/components/gamePage/GuestModal";
import EmptyLobby from "@/components/community/EmptyLobby";

interface GetRoomsPayload {
  rooms: Room[];
  totalRoomsCount: number;
}

const Cards = () => {
  const t = useTranslations("Community");

  const { rooms, setRooms } = useRoomStore();
  const { checkedFilters } = useFilterStore();

  const [hasLoaded, setHasLoaded] = useState(false);

  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    const requestRooms = () => {
      const latestFilters = useFilterStore.getState().checkedFilters;
      socket.emit("getRooms", latestFilters);
    };

    const handleRooms = (data: Room[] | GetRoomsPayload) => {
      if (Array.isArray(data)) {
        setRooms(data, data.length);
      } else {
        setRooms(data.rooms, data.totalRoomsCount);
      }

      setHasLoaded(true);
    };

    socket.on("getRooms", handleRooms);

    socket.io.on("reconnect", requestRooms);

    return () => {
      socket.off("getRooms", handleRooms);
      socket.io.off("reconnect", requestRooms);
    };
  }, [socket, setRooms]);

  useEffect(() => {
    if (!socket) return;
    socket.emit("getRooms", checkedFilters);
  }, [socket, checkedFilters]);

  const validRooms = (rooms || []).filter((room) => room && room.id);

  return (
    <>
      <GuestModal />

      <div className={styles.room_cards}>
        {validRooms.length > 0 ? (
          validRooms.map((room) => <Card key={room.id} room={room} />)
        ) : hasLoaded ? (
          <EmptyLobby />
        ) : (
          <p className={styles.empty_message} role="status">
            {t("actions.loading")}
          </p>
        )}
      </div>
    </>
  );
};

export default Cards;
