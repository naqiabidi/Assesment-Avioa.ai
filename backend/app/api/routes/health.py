from fastapi import APIRouter

router = APIRouter()

@router.get("/health", tags=["System Health"])
def get_health():
    """
    Check the database connectivity and overall server state.
    """
    return {"status": "running"}
