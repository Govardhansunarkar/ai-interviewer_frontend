import { useState, useCallback } from "react";
import {
  startInterview,
  sendAnswer,
  skipQuestion,
  endInterview,
  getReport,
} from "../services/interviewApi";
import { interviewStore, ReportData } from "../store/interviewStore";

export function useInterview() {
  const [question, setQuestion] = useState("");
  const [questionNum, setQuestionNum] = useState(0);
  const [category, setCategory] = useState("");
  const [isFinished, setIsFinished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [lastScore, setLastScore] = useState(0);
  const [endReason, setEndReason] = useState("");

  const start = useCallback(async (sessionId: string) => {
    setLoading(true);
    try {
      const res = await startInterview(sessionId);
      setQuestion(res.question);
      setQuestionNum(res.question_number);
      setCategory(res.category);
      setIsFinished(false);
      return res.question;
    } finally {
      setLoading(false);
    }
  }, []);

  const submitAnswer = useCallback(
    async (sessionId: string, answer: string) => {
      setLoading(true);
      try {
        const res = await sendAnswer(sessionId, answer);
        setFeedback(res.analysis || "");
        setLastScore(res.score);
        interviewStore.addAnswer(answer);

        if (res.is_finished) {
          setIsFinished(true);
          setEndReason(res.end_reason || "");
          setQuestion("");
          return null;
        }

        setQuestion(res.next_question);
        setQuestionNum(res.question_number);
        setCategory(res.category);
        return res.next_question;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const skip = useCallback(async (sessionId: string) => {
    setLoading(true);
    try {
      const res = await skipQuestion(sessionId);

      if (res.is_finished) {
        setIsFinished(true);
        setEndReason(res.end_reason || "");
        setQuestion("");
        return null;
      }

      setQuestion(res.next_question);
      setQuestionNum(res.question_number);
      setCategory(res.category);
      return res.next_question;
    } finally {
      setLoading(false);
    }
  }, []);

  const end = useCallback(async (sessionId: string) => {
    await endInterview(sessionId);
    setIsFinished(true);
  }, []);

  const fetchReport = useCallback(
    async (sessionId: string): Promise<ReportData> => {
      const report = await getReport(sessionId);
      interviewStore.setState({ report });
      return report;
    },
    []
  );

  return {
    question,
    questionNum,
    category,
    isFinished,
    loading,
    feedback,
    lastScore,
    endReason,
    start,
    submitAnswer,
    skip,
    end,
    fetchReport,
  };
}