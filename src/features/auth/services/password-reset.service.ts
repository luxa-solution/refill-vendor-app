import { apiClient } from "@/core/api";
import { ApiResponse } from "@/shared/types/api.types";

import {
    RequestPasswordResetRequest,
    RequestPasswordResetResponse,
    ResetPasswordRequest,
    ResetPasswordResponse,
    VerifyPasswordResetOtpRequest,
    VerifyPasswordResetOtpResponse,
} from "../types/password-reset.types";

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

const normalizeRequestResetCodeResponse = (
  value: unknown,
): RequestPasswordResetResponse => {
  const data = asRecord(value) ?? {};

  const challengeToken =
    data.challengeToken ?? data.challenge_token ?? data.token ?? data.challenge;

  return {
    message:
      typeof data.message === "string"
        ? data.message
        : "Reset code sent successfully.",
    challengeToken:
      typeof challengeToken === "string" ? challengeToken : undefined,
  };
};

const normalizeVerifyResetOtpResponse = (
  value: unknown,
): VerifyPasswordResetOtpResponse => {
  const data = asRecord(value) ?? {};

  const resetToken = data.resetToken ?? data.reset_token ?? data.token;

  return {
    message:
      typeof data.message === "string"
        ? data.message
        : "Code verified successfully.",
    resetToken: typeof resetToken === "string" ? resetToken : undefined,
  };
};

const normalizeResetPasswordResponse = (
  value: unknown,
): ResetPasswordResponse => {
  const data = asRecord(value) ?? {};

  return {
    message:
      typeof data.message === "string"
        ? data.message
        : "Password reset successfully.",
  };
};

export const passwordResetService = {
  requestResetCode: async (
    payload: RequestPasswordResetRequest,
  ): Promise<RequestPasswordResetResponse> => {
    const requestBody = {
      phoneNumber: payload.phone.replace(/\D/g, ""),
    };

    const response = await apiClient.request<
      ApiResponse<RequestPasswordResetResponse> | RequestPasswordResetResponse
    >("/auth/forgot-password", {
      method: "POST",
      body: requestBody,
    });

    return normalizeRequestResetCodeResponse(unwrapResponse(response));
  },

  verifyResetOtp: async (
    payload: VerifyPasswordResetOtpRequest,
  ): Promise<VerifyPasswordResetOtpResponse> => {
    const phoneNumber = payload.phone.replace(/\D/g, "");
    const params = new URLSearchParams({
      phoneNumber: String(phoneNumber),
      otp: String(payload.otp),
    });

    const response = await apiClient.request<
      | ApiResponse<VerifyPasswordResetOtpResponse>
      | VerifyPasswordResetOtpResponse
    >(`/auth/verify-otp?${params.toString()}`, {
      method: "POST",
    });

    return normalizeVerifyResetOtpResponse(unwrapResponse(response));
  },

  resetPassword: async (
    payload: ResetPasswordRequest,
  ): Promise<ResetPasswordResponse> => {
    const requestBody = {
      phoneNumber: payload.phone.replace(/\D/g, ""),
      newPassword: payload.newPassword,
      otp: payload.otp,
    };

    const response = await apiClient.request<
      ApiResponse<ResetPasswordResponse> | ResetPasswordResponse
    >("/auth/reset-password", {
      method: "POST",
      body: requestBody,
    });

    return normalizeResetPasswordResponse(unwrapResponse(response));
  },
};
