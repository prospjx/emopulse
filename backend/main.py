from collections import Counter
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, status
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import Alert, MoodEntry, User
from .schemas import AnalyticsResponse, MoodEntryCreate, MoodEntryResponse


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Ensure database tables exist when the application starts."""
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="EmoPulse API", lifespan=lifespan)


@app.get("/health")
def health_check() -> dict[str, str]:
    """Return service health status for monitoring and automated checks."""
    return {"status": "healthy"}


@app.post("/mood", response_model=MoodEntryResponse, status_code=status.HTTP_201_CREATED)
def create_mood_entry(payload: MoodEntryCreate, db: Session = Depends(get_db)) -> MoodEntry:
    """Record a daily mood check-in and trigger a wellness alert if risk is high."""
    user = db.get(User, payload.user_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    entry = MoodEntry(
        user_id=payload.user_id,
        energy=payload.energy,
        stress=payload.stress,
        confidence=payload.confidence,
        mood=payload.mood,
        journal_entry=payload.journal_entry,
    )
    db.add(entry)

    resiliency_score = payload.confidence + payload.energy - payload.stress
    if resiliency_score <= 1 or payload.stress == 5:
        db.add(
            Alert(
                user_id=payload.user_id,
                risk_level="high",
                message=(
                    f"High stress ({payload.stress}/5) or low resiliency score "
                    f"({resiliency_score}) detected."
                ),
            )
        )

    db.commit()
    db.refresh(entry)
    return entry


@app.get("/moods", response_model=list[MoodEntryResponse])
def list_mood_entries(
    user_id: int | None = None,
    db: Session = Depends(get_db),
) -> list[MoodEntry]:
    """Return mood check-ins ordered from newest to oldest, optionally filtered by user."""
    query = db.query(MoodEntry)
    if user_id is not None:
        query = query.filter(MoodEntry.user_id == user_id)
    return query.order_by(MoodEntry.created_at.desc(), MoodEntry.id.desc()).all()


@app.get("/analytics", response_model=AnalyticsResponse)
def get_analytics(db: Session = Depends(get_db)) -> AnalyticsResponse:
    """Return aggregated mood, resiliency, and high-risk alert metrics."""
    entries = db.query(MoodEntry).all()
    total = len(entries)

    if total == 0:
        return AnalyticsResponse(
            total_check_ins=0,
            average_energy=0.0,
            average_stress=0.0,
            average_confidence=0.0,
            average_resiliency_score=0.0,
            mood_distribution={},
            high_risk_alerts=0,
        )

    avg_energy = round(sum(e.energy for e in entries) / total, 2)
    avg_stress = round(sum(e.stress for e in entries) / total, 2)
    avg_confidence = round(sum(e.confidence for e in entries) / total, 2)
    avg_resiliency = round(
        sum(e.confidence + e.energy - e.stress for e in entries) / total,
        2,
    )
    mood_counts = dict(Counter(e.mood for e in entries))
    high_risk_alerts = db.query(Alert).filter(Alert.risk_level == "high").count()

    return AnalyticsResponse(
        total_check_ins=total,
        average_energy=avg_energy,
        average_stress=avg_stress,
        average_confidence=avg_confidence,
        average_resiliency_score=avg_resiliency,
        mood_distribution=mood_counts,
        high_risk_alerts=high_risk_alerts,
    )