import { apiPost, apiGet, apiUpload } from "./api";

export function googleLogin(token: string) {
  return apiPost("/api/auth/google", { token });
}

export function getHistory() {
  return apiGet("/api/history");
}

export function uploadResume(file: File) {
  return apiUpload("/api/resume", file);
}

export function startInterview(sessionId: string) {
  return apiPost("/api/interview/start", { session_id: sessionId });
}

export function sendAnswer(sessionId: string, answer: string) {
  return apiPost("/api/interview/answer", {
    session_id: sessionId,
    answer,
  });
}

export function skipQuestion(sessionId: string) {
  return apiPost("/api/interview/skip", { session_id: sessionId });
}

export function endInterview(sessionId: string) {
  return apiPost("/api/interview/end", { session_id: sessionId });
}

export function getReport(sessionId: string) {
  return apiGet(`/api/report/${sessionId}`);
}