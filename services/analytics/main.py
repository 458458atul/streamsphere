from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import random

app = FastAPI(title="StreamSphere Recommendation Service")

# Pydantic models for request/response validation
class WatchHistoryItem(BaseModel):
    contentId: str
    progress: int  # in seconds

class RecommendationRequest(BaseModel):
    userId: str
    watchHistory: List[WatchHistoryItem]
    availableContentIds: List[str]  # IDs of content available in catalog

class RecommendationResponse(BaseModel):
    recommendedContentIds: List[str]
    strategy: str

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "recommendations"}

@app.post("/recommend", response_model=RecommendationResponse)
def get_recommendations(request: RecommendationRequest):
    try:
        # 1. Filter out already watched content
        watched_ids = {item.contentId for item in request.watchHistory}
        unwatched_content = [cid for cid in request.availableContentIds if cid not in watched_ids]
        
        # 2. Cold start fallback: If no watch history or no unwatched content, return random selection
        if not request.watchHistory or not unwatched_content:
            if not request.availableContentIds:
                return RecommendationResponse(recommendedContentIds=[], strategy="empty_catalog")
            
            # Return up to 5 random items for new users or users who watched everything
            random_picks = random.sample(
                request.availableContentIds, 
                min(5, len(request.availableContentIds))
            )
            return RecommendationResponse(
                recommendedContentIds=random_picks, 
                strategy="cold_start_random"
            )
        
        # 3. Basic personalized logic (Mocked for now)
        random.shuffle(unwatched_content)
        recommendations = unwatched_content[:5]
        
        return RecommendationResponse(
            recommendedContentIds=recommendations, 
            strategy="basic_personalized"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))