const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest(path, options = {}) {
  const { body, headers, ...requestOptions } = options;
  const requestHeaders = new Headers(headers);
  const isFormData = body instanceof FormData;

  if (body !== undefined && !isFormData) {
    requestHeaders.set("Content-Type", "application/json");
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...requestOptions,
      credentials: "include",
      headers: requestHeaders,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      "Cannot reach the API. Check the backend startup logs and verify MongoDB is running.",
      0,
    );
  }

  if (response.status === 204) {
    return null;
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    if (response.status >= 500) {
      throw new ApiError(
        "The API is unavailable. Check that the backend is running and MongoDB is connected.",
        response.status,
      );
    }
    throw new ApiError("The server returned an unreadable response.", response.status);
  }

  if (!response.ok) {
    throw new ApiError(payload.error || "The request could not be completed.", response.status);
  }

  return payload;
}
