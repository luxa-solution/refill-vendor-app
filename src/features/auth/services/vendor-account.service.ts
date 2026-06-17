import { apiClient, authTokenStorage } from "@/core/api";
import { ApiResponse } from "@/shared/types/api.types";

import {
    CreateVendorProfileRequest,
    CreateVendorProfileResponse,
} from "../types/vendor-account.types";

type UnknownRecord = Record<string, unknown>;

// Swagger documents the vendor creation endpoint as POST /api/vendor/create
const CREATE_VENDOR_PROFILE_PATH = "/api/vendor/create";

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

const normalizeCreateVendorProfileResponse = (
  value: unknown,
): CreateVendorProfileResponse => {
  const data = asRecord(value) ?? {};
  const idCandidate = data.id ?? data.vendorId ?? data._id;

  return {
    id: typeof idCandidate === "string" ? idCandidate : "",
    message: typeof data.message === "string" ? data.message : undefined,
  };
};

export const vendorAccountService = {
  createVendorProfile: async (
    payload: CreateVendorProfileRequest,
  ): Promise<CreateVendorProfileResponse> => {
    const token = await authTokenStorage.getToken();
    if (!token) {
      // Provide a clear error early so the UI shows why the request will be rejected.
      throw new Error("Missing auth token. Please sign in and try again.");
    }

    const formData = new FormData();
    formData.append("vendor", JSON.stringify(payload.vendor));

    payload.vendorImages.forEach((image) => {
      formData.append("vendorImages", {
        uri: image.uri,
        name: image.name,
        type: image.type,
      } as any);
    });

    const response = await apiClient.request<
      ApiResponse<CreateVendorProfileResponse> | CreateVendorProfileResponse
    >(CREATE_VENDOR_PROFILE_PATH, {
      method: "POST",
      body: formData,
      token,
      // Temporarily increase timeout to 3 minutes to capture server response
      // for large uploads while we implement client-side compression.
      timeoutMs: 180000,
    });

    return normalizeCreateVendorProfileResponse(unwrapResponse(response));
  },
};
