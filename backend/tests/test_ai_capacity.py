import asyncio

from app.ai.capacity import InferenceCapacity


def test_inference_capacity_bounds_concurrent_work_and_releases_slots():
    async def scenario():
        capacity = InferenceCapacity(max_inflight=2)
        admitted = await asyncio.gather(*(capacity.try_acquire() for _ in range(20)))
        assert sum(admitted) == 2
        assert capacity.active == 2
        await capacity.release()
        assert await capacity.try_acquire() is True
        assert capacity.active == 2
        await capacity.release()
        await capacity.release()
        assert capacity.active == 0

    asyncio.run(scenario())
