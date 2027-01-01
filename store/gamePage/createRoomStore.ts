"use client";

import { create } from "zustand";

type RoomType = "betting" | "classic" | "nines";
type RoomVisibility = "public" | "private";

interface CreateRoomStore {
  toggleCreateRoomModal: {
    toggle: boolean;
    type: RoomType | null;
    visibility: RoomVisibility;
  };

  setToggleCreateRoom: (
    toggle: boolean,
    type: RoomType | null,
    visibility?: RoomVisibility,
  ) => void;
}

const useCreateRoomStore = create<CreateRoomStore>((set) => ({
  toggleCreateRoomModal: {
    toggle: false,
    type: null,
    visibility: "public",
  },

  setToggleCreateRoom: (toggle, type, visibility = "public") =>
    set({ toggleCreateRoomModal: { toggle, type, visibility } }),
}));

export default useCreateRoomStore;
