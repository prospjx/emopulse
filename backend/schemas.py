from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, computed_field


class MoodEntryCreate(BaseModel):
    """Request payload for submitting a daily emotional check-in."""

    user_id: int
    energy: int = Field(ge=1, le=5)
    stress: int = Field(ge=1, le=5)
    confidence: int = Field(ge=1, le=5)
    mood: str = Field(min_length=1, max_length=50)
    journal_entry: str | None = None


class MoodEntryResponse(BaseModel):
    """Serialized mood check-in returned by the API."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    energy: int
    stress: int
    confidence: int
    mood: str
    journal_entry: str | None
    sentiment_label: str | None
    sentiment_score: float | None
    created_at: datetime

    @computed_field
    @property
    def resiliency_score(self) -> int:
        """Compute emotional resiliency score as confidence + energy - stress."""
        return self.confidence + self.energy - self.stress


class AnalyticsResponse(BaseModel):
    """Aggregated emotional wellness metrics across all check-ins."""

    total_check_ins: int
    average_energy: float
    average_stress: float
    average_confidence: float
    average_resiliency_score: float
    average_sentiment_score: float | None
    mood_distribution: dict[str, int]
    high_risk_alerts: int
