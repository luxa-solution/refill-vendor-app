import { apiClient, authTokenStorage } from "@/core/api";
import { ApiResponse } from "@/shared/types/api.types";

import {
    LoginRequest,
    LoginResponse,
    SignupRequest,
    SignupResponse,
    VerifyOtpRequest,
    VerifyOtpResponse,
} from "../types/auth-api.types";

type UnknownRecord = Record<string, unknown>;

const unwrapResponse = <T>(response: ApiResponse<T> | T): T => {
  if (
    response &&
    typeof response === "object" &&
    "data" in (response as Record<string, unknown>)
  ) {
    return (response as ApiResponse<T>).data;
  }

  return response as T;
};

const asRecord = (value: unknown): UnknownRecord | null => {
  if (!value || typeof value !== "object") return null;
  return value as UnknownRecord;
};

const normalizeVerifyOtpResponse = (value: unknown): VerifyOtpResponse => {
  const data = asRecord(value);

  if (!data) {
    return { verified: true, message: "OTP verified successfully." };
  }

  const verified =
    typeof data.verified === "boolean"
      ? data.verified
      : typeof data.success === "boolean"
        ? data.success
        : true;

  return {
    verified,
    message: typeof data.message === "string" ? data.message : undefined,
  };
};

const normalizeLoginResponse = (value: unknown): LoginResponse => {
  const data = asRecord(value);
  if (!data) {
    throw new Error("Invalid login response payload.");
  }

  const tokenCandidate =
    data.token ?? data.accessToken ?? data.jwt ?? data.authToken;

  const token = typeof tokenCandidate === "string" ? tokenCandidate : "";
  if (!token) {
    throw new Error("Missing auth token in login response.");
  }

  const userCandidate = asRecord(data.user) ?? asRecord(data.vendor) ?? {};

  return {
    token,
    user: {
      id: String(userCandidate.id ?? ""),
      firstName: String(userCandidate.firstName ?? userCandidate.name ?? ""),
      lastName: String(userCandidate.lastName ?? ""),
      phone: String(userCandidate.phone ?? userCandidate.phoneNumber ?? ""),
      role:
        userCandidate.role === "admin" || userCandidate.role === "vendor"
          ? userCandidate.role
          : "vendor",
    },
  };
};

export const authService = {
  signup: async (payload: SignupRequest): Promise<SignupResponse> => {
    const requestBody = {
      firstName: payload.firstName,
      lastName: payload.lastName,
      phoneNumber: payload.phone,
      password: payload.password,
      roles: ["VENDOR"],
    };

    const response = await apiClient.request<
      ApiResponse<SignupResponse> | SignupResponse
    >("/auth/register", {
      method: "POST",
      body: requestBody,
    });

    return unwrapResponse(response);
  },

  testOtp: async (payload: { phone: string; otp: string }): Promise<void> => {
    const requestBody = {
      phoneNumber: payload.phone.replace(/\D/g, ""),
      otp: String(payload.otp),
    };

    await apiClient.request("/auth/test-otp", {
      method: "POST",
      body: requestBody,
    });
  },

  verifyOtp: async (payload: VerifyOtpRequest): Promise<VerifyOtpResponse> => {
    const phoneNumber = payload.phone.replace(/\D/g, "");
    const params = new URLSearchParams({
      phoneNumber: String(phoneNumber),
      otp: String(payload.otp),
    });

    const response = await apiClient.request<
      ApiResponse<VerifyOtpResponse> | VerifyOtpResponse
    >(`/auth/verify-otp?${params.toString()}`, {
      method: "POST",
    });

    return normalizeVerifyOtpResponse(unwrapResponse(response));
  },

  login: async (payload: LoginRequest): Promise<LoginResponse> => {
    const requestBody = {
      phoneNumber: payload.phone,
      password: payload.password,
    };

    const response = await apiClient.request<
      ApiResponse<LoginResponse> | LoginResponse
    >("/auth/login", {
      method: "POST",
      body: requestBody,
    });

    const data = normalizeLoginResponse(unwrapResponse(response));

    if (data.token) {
      await authTokenStorage.setToken(data.token);
    }

    return data;
  },

  logout: async (): Promise<void> => {
    await authTokenStorage.clearToken();
  },
};
