import { authStore } from "../store/authStore";

const BASE_URL = "https://ai-interviewer-backend-1-7bq3.onrender.com";

function getAuthHeaders(): Record<string, string> {
  const { token } = authStore.getState();
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
}

export async function apiPost(url: string, body: any) {
  const res = await fetch(`${BASE_URL}${url}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || "Request failed");
  }
  return res.json();
}

export async function apiGet(url: string) {
  const res = await fetch(`${BASE_URL}${url}`, {
    headers: { ...getAuthHeaders() },
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || "Request failed");
  }
  return res.json();
}

export async function apiUpload(url: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}${url}`, {
    method: "POST",
    headers: { ...getAuthHeaders() },
    body: formData,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Upload failed" }));
    throw new Error(error.detail || "Upload failed");
  }
  return res.json();
}