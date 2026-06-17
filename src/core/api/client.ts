import env from "@/core/config/env";

import { ApiError, ApiErrorPayload, RequestOptions } from "./types";

const DEFAULT_TIMEOUT_MS = 15000;

const isFormData = (value: unknown): value is FormData => {
  return typeof FormData !== "undefined" && value instanceof FormData;
};

const normalizeErrorPayload = (value: unknown): ApiErrorPayload | undefined => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    return { message: trimmed };
  }

  if (!value || typeof value !== "object") return undefined;

  const payload = value as Record<string, unknown>;
  const directMessage =
    typeof payload.message === "string"
      ? payload.message
      : typeof payload.error === "string"
        ? payload.error
        : typeof payload.detail === "string"
          ? payload.detail
          : typeof payload.title === "string"
            ? payload.title
            : undefined;

  let nestedMessage: string | undefined;
  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    const first = payload.errors[0];
    if (typeof first === "string") {
      nestedMessage = first;
    } else if (first && typeof first === "object") {
      const firstObj = first as Record<string, unknown>;
      if (typeof firstObj.message === "string") {
        nestedMessage = firstObj.message;
      }
    }
  }

  const message = directMessage ?? nestedMessage;
  if (!message) return undefined;

  return {
    message,
    statusCode:
      typeof payload.statusCode === "number" ? payload.statusCode : undefined,
    error: typeof payload.error === "string" ? payload.error : undefined,
    errors:
      payload.errors && typeof payload.errors === "object"
        ? (payload.errors as Record<string, string[] | string>)
        : undefined,
  };
};

const parseResponseBody = async (response: Response): Promise<unknown> => {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();
  return text.length > 0 ? text : null;
};

export const apiClient = {
  request: async <T>(
    path: string,
    options: RequestOptions = {},
  ): Promise<T> => {
    const {
      body,
      token,
      timeoutMs = DEFAULT_TIMEOUT_MS,
      headers,
      ...rest
    } = options;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const requestHeaders: Record<string, string> = {
        Accept: "application/json",
        ...(headers as Record<string, string> | undefined),
      };

      let requestBody: BodyInit | undefined;

      if (typeof body !== "undefined") {
        if (isFormData(body)) {
          requestBody = body;
        } else {
          requestHeaders["Content-Type"] = "application/json";
          requestBody = JSON.stringify(body);
        }
      }

      if (token) {
        requestHeaders.Authorization = `Bearer ${token}`;
      }

      // Build final request URL. Handle mixed API versioning on the backend
      // (some controllers live under /api/v1, others under /api). If the
      // configured base includes `/api/v1` but the requested path targets
      // a non-v1 `/api/...` route (e.g. `/api/vendor/...`), drop the
      // trailing `/api/v1` from the base so we don't end up with
      // `/api/v1/api/...`.
      let baseUrl = env.apiBaseUrl;
      if (
        baseUrl.endsWith("/api/v1") &&
        path.startsWith("/api/") &&
        !path.startsWith("/api/v1/")
      ) {
        baseUrl = baseUrl.replace(/\/api\/v1$/, "");
      }

      const url = `${baseUrl}${path}`;

      const response = await fetch(url, {
        ...rest,
        headers: requestHeaders,
        body: requestBody,
        signal: controller.signal,
      });

      const parsed = await parseResponseBody(response);

      if (!response.ok) {
        const normalized = normalizeErrorPayload(parsed);
        const fallbackMessage = `Request failed (${response.status} ${response.statusText})`;
        throw new ApiError(
          normalized?.message ?? fallbackMessage,
          response.status,
          normalized,
        );
      }

      return parsed as T;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      if (error instanceof Error && error.name === "AbortError") {
        throw new ApiError("Request timeout. Please try again.", 408);
      }

      throw new ApiError("Network error. Please check your connection.", 0);
    } finally {
      clearTimeout(timeout);
    }
  },
};
