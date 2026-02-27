export default function AIStatus({
  speaking,
  thinking,
}: {
  speaking: boolean;
  thinking?: boolean;
}) {
  let status = "idle";
  let label = "AI Ready";
  let icon = "🤖";

  if (thinking) {
    status = "thinking";
    label = "AI Thinking...";
    icon = "🧠";
  } else if (speaking) {
    status = "speaking";
    label = "AI Speaking...";
    icon = "🔊";
  }

  return (
    <div className={`ai-status ai-status--${status}`}>
      <div className="ai-status__icon">{icon}</div>
      <span className="ai-status__label">{label}</span>
      {(speaking || thinking) && (
        <div className="ai-status__wave">
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
        </div>
      )}
    </div>
  );
}