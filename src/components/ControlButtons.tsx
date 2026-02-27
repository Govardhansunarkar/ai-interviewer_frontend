export default function ControlButtons({
  onSubmit,
  onSkip,
  onEnd,
  listening,
  speaking,
  loading,
  hasTranscript,
}: {
  onSubmit: () => void;
  onSkip: () => void;
  onEnd: () => void;
  listening: boolean;
  speaking: boolean;
  loading: boolean;
  hasTranscript: boolean;
}) {
  return (
    <div className="control-buttons">
      <button
        className="btn btn--primary btn--large"
        onClick={onSubmit}
        disabled={!hasTranscript || speaking || loading}
      >
        {loading ? "⏳ Processing..." : "✅ Submit Answer"}
      </button>
      <button
        className="btn btn--secondary"
        onClick={onSkip}
        disabled={speaking || loading}
      >
        ⏭️ Skip Question
      </button>
      <button
        className="btn btn--danger"
        onClick={onEnd}
        disabled={loading}
      >
        🛑 End Interview
      </button>
    </div>
  );
}