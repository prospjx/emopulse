import { useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

const MOOD_EMOJI = {
  Happy: "😊",
  Neutral: "😐",
  Sad: "😔",
  Frustrated: "😡",
  Anxious: "😰",
};

export default function Dashboard() {
  const [moods, setMoods] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const [moodsRes, analyticsRes] = await Promise.all([
          fetch(`${API_BASE}/moods`),
          fetch(`${API_BASE}/analytics`),
        ]);
        if (!moodsRes.ok || !analyticsRes.ok) {
          throw new Error("Failed to fetch dashboard data.");
        }
        const [moodsData, analyticsData] = await Promise.all([
          moodsRes.json(),
          analyticsRes.json(),
        ]);
        if (active) {
          setMoods(moodsData);
          setAnalytics(analyticsData);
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

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const latestMood = moods[0];
  const recentTrend = moods.slice(0, 7).reverse();

  return (
    <main className="page">
      <header className="header">
        <div>
          <p className="eyebrow">EmoPulse</p>
          <h1>Emotional Wellness Dashboard</h1>
        </div>
        <span className="badge">Student Overview</span>
      </header>

      {loading && <p className="status">Loading wellness data...</p>}
      {error && <p className="status error">{error}</p>}

      {!loading && !error && (
        <section className="grid">
          <article className="card">
            <h2>Current Mood</h2>
            {latestMood ? (
              <div className="metric-block">
                <p className="mood-value">
                  <span>{MOOD_EMOJI[latestMood.mood] || "🙂"}</span>
                  <span>{latestMood.mood}</span>
                </p>
                <p className="meta">
                  Energy {latestMood.energy}/5 · Stress {latestMood.stress}/5 · Confidence{" "}
                  {latestMood.confidence}/5
                </p>
                {latestMood.sentiment_label && (
                  <p className="meta">
                    Sentiment: <strong>{latestMood.sentiment_label}</strong> (
                    {latestMood.sentiment_score})
                  </p>
                )}
              </div>
            ) : (
              <p className="empty">No check-ins recorded yet.</p>
            )}
          </article>

          <article className="card">
            <h2>Resiliency Score</h2>
            <p className="big-number">
              {latestMood ? latestMood.resiliency_score : (analytics?.average_resiliency_score ?? 0)}
            </p>
            <p className="meta">
              Formula: confidence + energy − stress
              {analytics ? ` · Avg: ${analytics.average_resiliency_score}` : ""}
            </p>
          </article>

          <article className="card wide">
            <h2>Mood Trend</h2>
            {recentTrend.length > 0 ? (
              <ul className="trend-list">
                {recentTrend.map((entry) => (
                  <li key={entry.id} className="trend-item">
                    <span className="trend-emoji">
                      {MOOD_EMOJI[entry.mood] || "🙂"} {entry.mood}
                    </span>
                    <span className="trend-score">Score: {entry.resiliency_score}</span>
                    <span className="trend-date">
                      {new Date(entry.created_at).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty">Submit mood check-ins to see your trend.</p>
            )}
          </article>
        </section>
      )}
    </main>
  );
}
