import { useEffect, useState, useRef, useCallback } from "react";
import { useSpeech } from "../hooks/useSpeech";
import { useInterview } from "../hooks/useInterview";
import { interviewStore } from "../store/interviewStore";
import QuestionView from "../components/QuestionView";
import TranscriptView from "../components/TranscriptView";
import AIStatus from "../components/AIStatus";
import MicIndicator from "../components/MicIndicator";
import ControlButtons from "../components/ControlButtons";

export default function Interview({ onFinish }: { onFinish: () => void }) {
  const {
    transcript,
    listening,
    speaking,
    ready,
    speak,
    startListening,
    stopListening,
    cancelSpeech,
    setTranscript,
  } = useSpeech();

  const {
    question,
    questionNum,
    category,
    isFinished,
    loading,
    feedback,
    start,
    submitAnswer,
    skip,
    end,
  } = useInterview();

  const [elapsedTime, setElapsedTime] = useState(0);
  const [started, setStarted] = useState(false);
  const [processing, setProcessing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionId = interviewStore.getState().sessionId;

  // Timer
  useEffect(() => {
    if (started && !isFinished) {
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [started, isFinished]);

  // Auto-end after 20 minutes max
  useEffect(() => {
    if (elapsedTime >= 1200 && !isFinished) {
      handleEnd();
    }
  }, [elapsedTime, isFinished]);

  // Start interview
  useEffect(() => {
    if (!ready || started) return;

    const init = async () => {
      try {
        const firstQuestion = await start(sessionId);
        setStarted(true);
        if (firstQuestion) {
          await speak(firstQuestion);
          startListening();
        }
      } catch (err) {
        console.error("Failed to start interview:", err);
      }
    };

    init();
  }, [ready]);

  // Handle finish
  useEffect(() => {
    if (isFinished) {
      cancelSpeech();
      if (timerRef.current) clearInterval(timerRef.current);
      setTimeout(() => onFinish(), 1500);
    }
  }, [isFinished]);

  const handleSubmit = useCallback(async () => {
    const finalTranscript = stopListening();
    const answer = finalTranscript || transcript;

    if (!answer.trim()) return;

    setProcessing(true);
    try {
      const nextQ = await submitAnswer(sessionId, answer);
      setTranscript("");

      if (nextQ) {
        await speak(nextQ);
        startListening();
      }
    } catch (err) {
      console.error("Submit error:", err);
    } finally {
      setProcessing(false);
    }
  }, [transcript, sessionId]);

  const handleSkip = useCallback(async () => {
    stopListening();
    setTranscript("");
    setProcessing(true);

    try {
      const nextQ = await skip(sessionId);
      if (nextQ) {
        await speak(nextQ);
        startListening();
      }
    } catch (err) {
      console.error("Skip error:", err);
    } finally {
      setProcessing(false);
    }
  }, [sessionId]);

  const handleEnd = useCallback(async () => {
    stopListening();
    cancelSpeech();
    await end(sessionId);
  }, [sessionId]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (!started) {
    return (
      <div className="page page--interview">
        <div className="interview-loading">
          <div className="spinner"></div>
          <h2>Preparing your interview...</h2>
          <p>Generating questions based on your resume</p>
        </div>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="page page--interview">
        <div className="interview-loading">
          <h2>✅ Interview Complete!</h2>
          <p>Preparing your report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page page--interview">
      <div className="interview-container">
        {/* Top Bar */}
        <div className="interview-topbar">
          <div className="interview-topbar__timer">
            ⏱️ {formatTime(elapsedTime)}
          </div>
          <h2 className="interview-topbar__title">AI Interview</h2>
          <div className="interview-topbar__remaining">
            Q{questionNum}
          </div>
        </div>

        {/* Question */}
        {question && (
          <QuestionView
            question={question}
            questionNumber={questionNum}
            category={category}
          />
        )}

        {/* Status Area */}
        <div className="interview-status">
          <AIStatus speaking={speaking} thinking={processing || loading} />
          <MicIndicator listening={listening} />
        </div>

        {/* Transcript */}
        <TranscriptView transcript={transcript} feedback={feedback} />

        {/* Controls */}
        <ControlButtons
          onSubmit={handleSubmit}
          onSkip={handleSkip}
          onEnd={handleEnd}
          listening={listening}
          speaking={speaking}
          loading={processing || loading}
          hasTranscript={!!transcript.trim()}
        />
      </div>
    </div>
  );
}