from fastapi import APIRouter

router = APIRouter()


@router.get("/health", tags=["Health"], operation_id="healthCheck")
async def health() -> dict[str, str]:
    return {"status": "ok"}
