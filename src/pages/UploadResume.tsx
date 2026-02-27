import { useState, useRef } from "react";
import { uploadResume } from "../services/interviewApi";
import { interviewStore } from "../store/interviewStore";

export default function UploadResume({ onNext }: { onNext: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [resumeData, setResumeData] = useState<any>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    if (!f.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF file only");
      return;
    }
    setFile(f);
    setError("");
    setResumeData(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const res = await uploadResume(file);
      interviewStore.setState({
        sessionId: res.session_id,
        resumeData: res.resume_data,
      });
      setResumeData(res.resume_data);
    } catch (err: any) {
      setError(err.message || "Failed to upload resume");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="page page--upload">
      <div className="upload-container">
        <div className="upload-header">
          <h1 className="upload-header__title">
            AI Interview<span className="accent">er</span>
          </h1>
          <p className="upload-header__subtitle">
            Upload your resume and get interviewed by an AI. Speech-to-speech
            interaction with real-time evaluation.
          </p>
        </div>

        <div
          className={`drop-zone ${dragActive ? "drop-zone--active" : ""} ${
            file ? "drop-zone--has-file" : ""
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            style={{ display: "none" }}
            onChange={(e) => {
              if (e.target.files?.[0]) handleFile(e.target.files[0]);
            }}
          />
          {file ? (
            <div className="drop-zone__file-info">
              <span className="drop-zone__file-icon">📄</span>
              <span className="drop-zone__file-name">{file.name}</span>
              <span className="drop-zone__file-size">
                ({(file.size / 1024).toFixed(1)} KB)
              </span>
            </div>
          ) : (
            <div className="drop-zone__placeholder">
              <span className="drop-zone__upload-icon">☁️</span>
              <p>Drag & drop your resume here</p>
              <p className="drop-zone__hint">or click to browse (PDF only)</p>
            </div>
          )}
        </div>

        {error && <div className="error-message">⚠️ {error}</div>}

        {file && !resumeData && (
          <button
            className="btn btn--primary btn--large btn--full"
            onClick={handleUpload}
            disabled={uploading}
          >
            {uploading ? "⏳ Analyzing Resume..." : "📤 Upload & Analyze"}
          </button>
        )}

        {uploading && (
          <div className="upload-progress">
            <div className="upload-progress__bar">
              <div className="upload-progress__fill"></div>
            </div>
            <p>Parsing resume and extracting information...</p>
          </div>
        )}

        {resumeData && (
          <div className="resume-analysis">
            <h2 className="resume-analysis__title">✅ Resume Analysis</h2>

            {/* Profile Header */}
            {(resumeData.name || resumeData.email || resumeData.phone) && (
              <div className="ra-card ra-card--profile">
                <div className="ra-card__icon">👤</div>
                <div className="ra-card__body">
                  {resumeData.name && (
                    <h3 className="ra-card__name">{resumeData.name}</h3>
                  )}
                  <div className="ra-card__contact">
                    {resumeData.email && <span>📧 {resumeData.email}</span>}
                    {resumeData.phone && <span>📱 {resumeData.phone}</span>}
                  </div>
                </div>
              </div>
            )}

            {/* Summary */}
            {resumeData.summary && (
              <div className="ra-card">
                <div className="ra-card__header">
                  <span className="ra-card__header-icon">📋</span>
                  <h4>Professional Summary</h4>
                </div>
                <p className="ra-card__text">{resumeData.summary}</p>
              </div>
            )}

            {/* Skills */}
            {resumeData.skills?.length > 0 && (
              <div className="ra-card">
                <div className="ra-card__header">
                  <span className="ra-card__header-icon">🛠️</span>
                  <h4>Skills</h4>
                </div>
                <div className="skill-tags">
                  {resumeData.skills.map((s: string, i: number) => (
                    <span key={i} className="skill-tag">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Experience */}
            {resumeData.experience?.length > 0 && (
              <div className="ra-card">
                <div className="ra-card__header">
                  <span className="ra-card__header-icon">💼</span>
                  <h4>Experience</h4>
                </div>
                <ul className="ra-list">
                  {resumeData.experience.map((e: string, i: number) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Projects */}
            {resumeData.projects?.length > 0 && (
              <div className="ra-card">
                <div className="ra-card__header">
                  <span className="ra-card__header-icon">🚀</span>
                  <h4>Projects</h4>
                </div>
                <ul className="ra-list">
                  {resumeData.projects.map((p: string, i: number) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Education */}
            {resumeData.education?.length > 0 && (
              <div className="ra-card">
                <div className="ra-card__header">
                  <span className="ra-card__header-icon">🎓</span>
                  <h4>Education</h4>
                </div>
                <ul className="ra-list">
                  {resumeData.education.map((e: string, i: number) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Interests */}
            {resumeData.interests?.length > 0 && (
              <div className="ra-card">
                <div className="ra-card__header">
                  <span className="ra-card__header-icon">⭐</span>
                  <h4>Interests</h4>
                </div>
                <div className="skill-tags">
                  {resumeData.interests.map((s: string, i: number) => (
                    <span key={i} className="skill-tag skill-tag--interest">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <button
              className="btn btn--primary btn--large btn--full"
              onClick={onNext}
              style={{ marginTop: "1.5rem" }}
            >
              🎤 Start Interview
            </button>
          </div>
        )}

        <div className="features">
          <div className="feature-card">
            <span className="feature-card__icon">🎯</span>
            <h3>Smart Questions</h3>
            <p>AI generates questions based on your resume skills and projects</p>
          </div>
          <div className="feature-card">
            <span className="feature-card__icon">🗣️</span>
            <h3>Speech-to-Speech</h3>
            <p>Speak your answers naturally, AI responds with voice</p>
          </div>
          <div className="feature-card">
            <span className="feature-card__icon">📊</span>
            <h3>Detailed Report</h3>
            <p>Get scored feedback on every answer after the interview</p>
          </div>
        </div>
      </div>
    </div>
  );
}