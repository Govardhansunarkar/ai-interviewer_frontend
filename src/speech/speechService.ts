import { initSTT } from "./sttManager";

let initialized = false;

export async function initSpeech(
  onTranscript: (text: string) => void
): Promise<boolean> {
  if (initialized) return true;

  // Load voices
  if (window.speechSynthesis) {
    window.speechSynthesis.getVoices();
    await new Promise((r) => setTimeout(r, 200));
    window.speechSynthesis.getVoices();
  }

  const sttReady = initSTT(onTranscript);
  initialized = true;
  return sttReady !== false;
}

export function isSpeechSupported(): boolean {
  const hasSTT =
    !!(window as any).SpeechRecognition ||
    !!(window as any).webkitSpeechRecognition;
  const hasTTS = !!window.speechSynthesis;
  return hasSTT && hasTTS;
}