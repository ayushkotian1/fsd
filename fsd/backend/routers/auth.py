from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from database import get_supabase

router = APIRouter(prefix="/auth", tags=["Authentication"])


class AuthRequest(BaseModel):
    email: str
    password: str


@router.post("/signup")
async def signup(req: AuthRequest):
    try:
        supabase = get_supabase()
        supabase.auth.sign_up({"email": req.email, "password": req.password})
        return {"message": "User created successfully"}
    except RuntimeError as e:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/login")
async def login(req: AuthRequest):
    try:
        supabase = get_supabase()
        response = supabase.auth.sign_in_with_password({"email": req.email, "password": req.password})
        return {
            "message": "Login successful",
            "access_token": response.session.access_token if response.session else None,
        }
    except RuntimeError as e:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(e))
