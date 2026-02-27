export default function QuestionView({
  question,
  questionNumber,
  category,
}: {
  question: string;
  questionNumber: number;
  category: string;
}) {
  const categoryColors: Record<string, string> = {
    technical: "#3b82f6",
    behavioral: "#8b5cf6",
    project: "#10b981",
    skill: "#f59e0b",
    general: "#6b7280",
  };

  return (
    <div className="question-view">
      <div className="question-view__header">
        <div className="question-view__number">
          Question {questionNumber}
        </div>
        <span
          className="question-view__category"
          style={{ backgroundColor: categoryColors[category] || "#6b7280" }}
        >
          {category}
        </span>
      </div>
      <p className="question-view__text">{question}</p>
    </div>
  );
}