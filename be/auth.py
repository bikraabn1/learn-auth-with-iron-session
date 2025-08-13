from jose import JWTError, jwt
from fastapi import APIRouter, Request, Response, HTTPException
from dotenv import load_dotenv
from datetime import datetime, timedelta
from pydantic import BaseModel
from fastapi_sessions.frontends.implementations import SessionCookie, CookieParameters
from fastapi_sessions.backends.implementations import InMemoryBackend
from fastapi_sessions.session_verifier import SessionVerifier
from uuid import UUID, uuid4
import os

router = APIRouter(prefix="/auth", tags=["auth"])

load_dotenv()

account = {"username": "admin123", "password": "admin123"}


class AccountPayload(BaseModel):
    username: str
    password: str


cookie_params = CookieParameters()

cookie = SessionCookie(
    cookie_name="access_token",
    identifier="general_verifier",
    auto_error=True,
    secret_key=os.getenv("COOKIES_SECRET_KEY"),
    cookie_params=cookie_params,
)

backend = InMemoryBackend[UUID, AccountPayload]()


class BasicVerifier(SessionVerifier[UUID, AccountPayload]):
    def __init__(
        self,
        *,
        identifier: str,
        auto_error: bool,
        backend: InMemoryBackend[UUID, AccountPayload],
        auto_http_exception: HTTPException,
    ):
        self._identifier = identifier
        self._auto_error = auto_error
        self._backend = backend
        self._auto_http_exception = auto_http_exception

    @property
    def identifier(self):
        return self._identifier

    @property
    def backend(self):
        return self._backend

    @property
    def auto_error(self):
        return self._auto_error

    @property
    def auto_http_exception(self):
        return self._auto_http_exception

    def verify_session(self, model: AccountPayload) -> bool:
        """If the session exists, it is valid"""
        return True


verifier = BasicVerifier(
    identifier="general_verifier",
    auto_error=True,
    backend=backend,
    auto_http_exception=HTTPException(status_code=403, detail="invalid session"),
)


def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=30)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, os.getenv("JWT_SECRET_KEY"), algorithm="HS256")

    return encoded_jwt


def verify_access_token(token: str):
    try:
        payload = jwt.decode(token, os.getenv("JWT_SECRET_KEY"), algorithms=["HS256"])
    except JWTError:
        return None

@router.post("/login-with-session")
async def login_with_session(req: AccountPayload, res: Response):
    if(req.username != account["username"] or req.password != account["password"]):
        raise HTTPException(status_code=401, detail="Username or password invalid")

    session = uuid4()
    data = AccountPayload(username=req.username, password=req.password)

    await backend.create(session, data)
    cookie.attach_to_response(res, session)
    return {
        "message" : f"Login Successfully, session create for {req.username}"
    }


@router.post("/login-jwt")
def login_with_jwt(req: AccountPayload, res: Response):
    if req.username != account["username"] or req.password != account["password"]:
        raise HTTPException(
            status_code=401,
            detail="Invalid Username or Password",
        )

    token = create_access_token({"sub": req.username})

    res.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        samesite="lax",
        secure=False,
        max_age=timedelta(minutes=30),
    )

    return {"message": "Login Successfully"}


@router.get("/verify-auth")
def verify_token(req: Request):
    token = req.cookies.get("access_token")

    if not token:
        raise HTTPException(status_code=401, detail="Not Authenticated")

    payload = verify_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Token Invalid")

    return {"username": req.get("sub")}
