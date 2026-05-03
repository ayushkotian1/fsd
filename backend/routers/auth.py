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
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=f"Service unavailable: {str(e)}")
    except Exception as e:
        error_msg = str(e)
        # Provide more specific error messages
        if "already registered" in error_msg.lower() or "user_already_exists" in error_msg:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")
        elif "password" in error_msg.lower():
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Password does not meet requirements")
        else:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Signup error: {error_msg}")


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
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=f"Service unavailable: {str(e)}")
    except Exception as e:
        error_msg = str(e)
        # Provide more specific error messages
        if "Invalid login credentials" in error_msg or "invalid_credentials" in error_msg:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
        else:
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=f"Login error: {error_msg}")
