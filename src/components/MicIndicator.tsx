export default function MicIndicator({
  listening,
}: {
  listening: boolean;
}) {
  return (
    <div className={`mic-indicator ${listening ? "mic-indicator--active" : ""}`}>
      <div className="mic-indicator__icon">
        {listening ? "🎤" : "🎙️"}
      </div>
      <span className="mic-indicator__label">
        {listening ? "Listening... Speak now" : "Mic Off"}
      </span>
      {listening && (
        <div className="mic-indicator__pulse">
          <span></span>
          <span></span>
          <span></span>
        </div>
      )}
    </div>
  );
}