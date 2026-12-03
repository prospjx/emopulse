import re

from textblob import TextBlob

_NEGATIVE_WELLNESS_WORDS = frozenset({
    "anxious",
    "depressed",
    "drained",
    "exhausted",
    "frustrated",
    "hopeless",
    "lonely",
    "overwhelmed",
    "panicked",
    "sad",
    "stressed",
    "tired",
    "upset",
    "worried",
})

_POSITIVE_WELLNESS_WORDS = frozenset({
    "calm",
    "confident",
    "energized",
    "grateful",
    "happy",
    "hopeful",
    "motivated",
    "peaceful",
    "proud",
    "relaxed",
    "relieved",
})


def analyze_sentiment(text: str | None) -> tuple[str | None, float | None]:
    """Analyze journal entry text and return (sentiment_label, polarity_score)."""
    if not text or not text.strip():
        return None, None

    score = round(float(TextBlob(text).sentiment.polarity), 2)

    # Fall back to wellness-domain keywords when TextBlob's general lexicon returns 0.0.
    if score == 0.0:
        tokens = set(re.findall(r"[a-z]+", text.lower()))
        pos_hits = len(tokens & _POSITIVE_WELLNESS_WORDS)
        neg_hits = len(tokens & _NEGATIVE_WELLNESS_WORDS)
        if pos_hits != neg_hits:
            score = round(max(-1.0, min(1.0, (pos_hits - neg_hits) * 0.3)), 2)

    if score >= 0.05:
        label = "positive"
    elif score <= -0.05:
        label = "negative"
    else:
        label = "neutral"

    return label, score
