from fastapi import FastAPI

app = FastAPI(title="EmoPulse API")


@app.get("/health")
def health_check() -> dict[str, str]:
    """Return service health status for monitoring and automated checks."""
    return {"status": "healthy"}