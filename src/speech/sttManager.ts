type TranscriptCallback = (text: string) => void;

let recognition: any = null;
let onTranscriptCallback: TranscriptCallback | null = null;
let isListening = false;
let fullTranscript = "";

export function initSTT(onTranscript: TranscriptCallback): boolean {
  onTranscriptCallback = onTranscript;

  const SpeechRecognition =
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.error("Speech Recognition not supported in this browser");
    return false;
  }

  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = "en-US";

  recognition.onresult = (event: any) => {
    let interimTranscript = "";
    let finalTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcript;
      } else {
        interimTranscript += transcript;
      }
    }

    if (finalTranscript) {
      fullTranscript += finalTranscript;
    }

    const current = fullTranscript + interimTranscript;
    if (onTranscriptCallback && current) {
      onTranscriptCallback(current.trim());
    }
  };

  recognition.onerror = (event: any) => {
    console.error("STT Error:", event.error);
    if (event.error === "not-allowed") {
      alert("Microphone access denied. Please allow microphone access.");
    }
  };

  recognition.onend = () => {
    if (isListening) {
      try {
        recognition.start();
      } catch (_e) {
        /* ignore */
      }
    }
  };

  return true;
}

export function startSTT() {
  if (!recognition) return;
  fullTranscript = "";
  isListening = true;
  try {
    recognition.start();
  } catch (_e) {
    /* ignore */
  }
}

export function stopSTT(): string {
  isListening = false;
  if (recognition) {
    try {
      recognition.stop();
    } catch (_e) {
      /* ignore */
    }
  }
  const result = fullTranscript.trim();
  return result;
}

export function resetTranscript() {
  fullTranscript = "";
}

export function getTranscript(): string {
  return fullTranscript.trim();
}