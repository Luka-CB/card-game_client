import axios from "axios";
import api from "./axios";

export interface CommunityPreferences {
  playerAvailability: boolean;
  communityEvents: boolean;
  platformUpdates: boolean;
}

export interface CommunitySubscribeInput {
  email: string;
  locale: string;
  consent: boolean;
  preferences: CommunityPreferences;
}

interface CommunityResponse {
  success: boolean;
  code: string;
}

export const DEFAULT_COMMUNITY_PREFERENCES: CommunityPreferences = {
  playerAvailability: true,
  communityEvents: true,
  platformUpdates: false,
};

export async function subscribeCommunity(
  input: CommunitySubscribeInput,
): Promise<CommunityResponse> {
  const { data } = await api.post<CommunityResponse>(
    "/community/subscribe",
    input,
  );

  return data;
}

export async function verifyCommunity(
  token: string,
): Promise<CommunityResponse> {
  const { data } = await api.post<CommunityResponse>("/community/verify", {
    token,
  });

  return data;
}

export async function unsubscribeCommunity(
  token: string,
): Promise<CommunityResponse> {
  const { data } = await api.post<CommunityResponse>("/community/unsubscribe", {
    token,
  });

  return data;
}

export function getCommunityErrorCode(error: unknown): string {
  if (axios.isAxiosError<CommunityResponse>(error)) {
    return error.response?.data?.code || "COMMUNITY_TEMPORARILY_UNAVAILABLE";
  }

  return "COMMUNITY_TEMPORARILY_UNAVAILABLE";
}
