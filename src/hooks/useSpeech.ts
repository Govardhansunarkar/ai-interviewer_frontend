import { useEffect, useState, useRef, useCallback } from "react";
import { initSpeech } from "../speech/speechService";
import { speakText, stopSpeaking } from "../speech/ttsManager";
import { startSTT, stopSTT, resetTranscript } from "../speech/sttManager";

export function useSpeech() {
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [ready, setReady] = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    initSpeech((text) => {
      setTranscript(text);
    }).then((ok) => {
      setReady(ok);
    });
  }, []);

  const speak = useCallback(async (text: string) => {
    setSpeaking(true);
    await speakText(text);
    setSpeaking(false);
  }, []);

  const startListening = useCallback(() => {
    resetTranscript();
    setTranscript("");
    setListening(true);
    startSTT();
  }, []);

  const stopListening = useCallback(() => {
    setListening(false);
    const finalText = stopSTT();
    return finalText;
  }, []);

  const cancelSpeech = useCallback(() => {
    stopSpeaking();
    setSpeaking(false);
  }, []);

  return {
    transcript,
    listening,
    speaking,
    ready,
    speak,
    startListening,
    stopListening,
    cancelSpeech,
    setTranscript,
  };
}