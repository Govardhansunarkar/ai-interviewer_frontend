export default function TranscriptView({
  transcript,
  feedback,
}: {
  transcript: string;
  feedback?: string;
}) {
  return (
    <div className="transcript-view">
      <div className="transcript-view__section">
        <h3 className="transcript-view__title">📝 Your Answer</h3>
        <div className="transcript-view__content">
          {transcript ? (
            <p>{transcript}</p>
          ) : (
            <p className="transcript-view__placeholder">
              Start speaking to see your answer here...
            </p>
          )}
        </div>
      </div>
      {feedback && (
        <div className="transcript-view__feedback">
          <h4>💬 Feedback</h4>
          <p>{feedback}</p>
        </div>
      )}
    </div>
  );
}