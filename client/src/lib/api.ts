import type { ApiResponse, ProgressData, SyncResponseData, UserPublic } from "@english/shared";

async function request<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(path, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
    });
    const data = (await res.json()) as ApiResponse<T>;
    return data;
  } catch {
    return {
      ok: false,
      error: { code: "NETWORK_ERROR", message: "ບໍ່ສາມາດເຊື່ອມຕໍ່ Server ໄດ້ (ເຮັດວຽກແບບ Offline)" },
    };
  }
}

export const api = {
  me: () => request<{ user: UserPublic }>("/api/auth/me"),

  register: (payload: { email: string; displayName?: string; password: string }) =>
    request<{ user: UserPublic }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ user: UserPublic }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  requestOtp: (email: string) =>
    request<{ sent: boolean; provider: string; devCode?: string }>("/api/auth/otp/request", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  verifyOtp: (payload: { email: string; code: string; displayName?: string }) =>
    request<{ user: UserPublic }>("/api/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  googleAuthStatus: () =>
    request<{ configured: boolean; redirectUri: string }>("/api/auth/google/status"),

  updateProfile: (payload: { displayName?: string; avatarUrl?: string | null }) =>
    request<{ user: UserPublic }>("/api/auth/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  logout: () =>
    request<{ loggedOut: boolean }>("/api/auth/logout", {
      method: "POST",
    }),

  syncProgress: (progress: ProgressData, clientVersion?: number) =>
    request<SyncResponseData>("/api/progress/sync", {
      method: "POST",
      body: JSON.stringify({ progress, clientVersion }),
    }),

  saveInk: (word: string, ink: number[][][], score: number) =>
    request<{ saved: boolean; updatedAt: number }>(
      `/api/progress/ink/${encodeURIComponent(word)}`,
      {
        method: "PUT",
        body: JSON.stringify({ ink, score }),
      }
    ),

  loadInk: (word: string) =>
    request<{ ink: number[][][] | null; score: number; updatedAt: number }>(
      `/api/progress/ink/${encodeURIComponent(word)}`
    ),

  aiChat: (payload: {
    message: string;
    mode: "chat" | "grammar" | "translate";
    history?: { role: "user" | "assistant"; text: string }[];
  }) =>
    request<{ reply: string; provider: string }>("/api/ai/chat", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
