from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.database import Base, get_db
from backend.main import app
from backend.models import User

engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


def setup_function():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    with TestingSessionLocal() as db:
        db.add(User(id=1, name="Demo Student", email="student@emopulse.local", role="student"))
        db.commit()


client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}


def test_mood_checkin_sentiment_and_analytics():
    res_pos = client.post(
        "/mood",
        json={
            "user_id": 1,
            "energy": 4,
            "stress": 2,
            "confidence": 4,
            "mood": "Happy",
            "journal_entry": "Today was wonderful and exciting!",
        },
    )
    assert res_pos.status_code == 201
    pos_data = res_pos.json()
    assert pos_data["resiliency_score"] == 6
    assert pos_data["sentiment_label"] == "positive"

    res_neg = client.post(
        "/mood",
        json={
            "user_id": 1,
            "energy": 2,
            "stress": 4,
            "confidence": 2,
            "mood": "Anxious",
            "journal_entry": "I feel overwhelmed and worried",
        },
    )
    assert res_neg.status_code == 201
    neg_data = res_neg.json()
    assert neg_data["resiliency_score"] == 0
    assert neg_data["sentiment_label"] == "negative"

    moods_res = client.get("/moods")
    assert moods_res.status_code == 200
    assert len(moods_res.json()) == 2

    analytics_res = client.get("/analytics")
    assert analytics_res.status_code == 200
    analytics = analytics_res.json()
    assert analytics["total_check_ins"] == 2
    assert analytics["high_risk_alerts"] == 1
    assert analytics["mood_distribution"] == {"Happy": 1, "Anxious": 1}
