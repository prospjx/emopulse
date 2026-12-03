import { useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const MOOD_EMOJI = {
  Happy: "😊",
  Neutral: "😐",
  Sad: "😔",
  Frustrated: "😡",
  Anxious: "😰",
};

export default function Admin() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAnalytics() {
      try {
        const res = await fetch(`${API_BASE}/analytics`);
        if (!res.ok) {
          throw new Error("Failed to fetch admin analytics.");
        }
        const data = await res.json();
        if (active) {
          setAnalytics(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to connect to backend.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAnalytics();
    return () => {
      active = false;
    };
  }, []);

  const topMood = analytics?.mood_distribution
    ? Object.entries(analytics.mood_distribution).sort((a, b) => b[1] - a[1])[0]?.[0]
    : null;

  return (
    <main className="page">
      <header className="header">
        <div>
          <p className="eyebrow">EmoPulse</p>
          <h1>Admin Overview</h1>
        </div>
        <span className="badge">Wellness Team</span>
      </header>

      {loading && <p className="status">Loading analytics...</p>}
      {error && <p className="status error">{error}</p>}

      {!loading && !error && analytics && (
        <section className="grid">
          <article className="card">
            <h2>Number of Check-ins</h2>
            <p className="big-number">{analytics.total_check_ins}</p>
            <p className="meta">Total recorded student entries</p>
          </article>

          <article className="card">
            <h2>High Risk Alerts</h2>
            <p className="big-number alert-number">{analytics.high_risk_alerts}</p>
            <p className="meta">Triggered by high stress, low resiliency, or negative sentiment</p>
          </article>

          <article className="card">
            <h2>Average Mood</h2>
            {topMood ? (
              <>
                <p className="mood-value">
                  <span>{MOOD_EMOJI[topMood] || "🙂"}</span>
                  <span>{topMood}</span>
                </p>
                <p className="meta">
                  Avg Resiliency: {analytics.average_resiliency_score} · Avg Stress:{" "}
                  {analytics.average_stress}/5
                </p>
              </>
            ) : (
              <p className="empty">No mood data yet.</p>
            )}
          </article>
        </section>
      )}
    </main>
  );
}
