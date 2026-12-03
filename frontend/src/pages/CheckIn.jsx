import { useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const MOODS = [
  { label: "Happy", emoji: "😊" },
  { label: "Neutral", emoji: "😐" },
  { label: "Sad", emoji: "😔" },
  { label: "Frustrated", emoji: "😡" },
  { label: "Anxious", emoji: "😰" },
];

export default function CheckIn({ onSubmitted }) {
  const [energy, setEnergy] = useState(3);
  const [stress, setStress] = useState(3);
  const [confidence, setConfidence] = useState(3);
  const [mood, setMood] = useState("Neutral");
  const [journalEntry, setJournalEntry] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API_BASE}/mood`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: 1,
          energy: Number(energy),
          stress: Number(stress),
          confidence: Number(confidence),
          mood,
          journal_entry: journalEntry.trim() || null,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || "Failed to submit check-in.");
      }

      const saved = await response.json();
      setResult(saved);
      setJournalEntry("");
      if (onSubmitted) {
        onSubmitted();
      }
    } catch (err) {
      setError(err.message || "Unable to submit check-in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page">
      <header className="header">
        <div>
          <p className="eyebrow">EmoPulse</p>
          <h1>Daily Check-In</h1>
        </div>
        <span className="badge">Student</span>
      </header>

      <form className="card form" onSubmit={handleSubmit}>
        <div className="field">
          <label>Mood</label>
          <div className="mood-picker">
            {MOODS.map((item) => (
              <button
                key={item.label}
                type="button"
                className={`mood-option ${mood === item.label ? "active" : ""}`}
                onClick={() => setMood(item.label)}
              >
                <span>{item.emoji}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label htmlFor="energy">Energy ({energy}/5)</label>
          <input
            id="energy"
            type="range"
            min="1"
            max="5"
            value={energy}
            onChange={(e) => setEnergy(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="stress">Stress ({stress}/5)</label>
          <input
            id="stress"
            type="range"
            min="1"
            max="5"
            value={stress}
            onChange={(e) => setStress(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="confidence">Confidence ({confidence}/5)</label>
          <input
            id="confidence"
            type="range"
            min="1"
            max="5"
            value={confidence}
            onChange={(e) => setConfidence(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="journal">Journal Entry</label>
          <textarea
            id="journal"
            rows="4"
            placeholder="How was your day?"
            value={journalEntry}
            onChange={(e) => setJournalEntry(e.target.value)}
          />
        </div>

        <button className="submit-btn" type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Check-In"}
        </button>

        {error && <p className="status error">{error}</p>}

        {result && (
          <div className="success-box">
            <strong>Check-in saved!</strong> Resiliency Score: {result.resiliency_score}
            {result.sentiment_label && (
              <>
                {" "}
                · Sentiment: {result.sentiment_label} ({result.sentiment_score})
              </>
            )}
          </div>
        )}
      </form>
    </main>
  );
}
