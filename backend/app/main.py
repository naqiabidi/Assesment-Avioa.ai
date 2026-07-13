from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
from app.config.settings import settings
from app.api.router import api_router
from app.api.routes import health
from app.database.connection import engine
from app.models import Base

"""
FastAPI main entry point.
Initializes CORS middlewares, routes registries, database checks, exception handlers, and lifespans.
"""

app = FastAPI(
    title=settings.APP_NAME,
    description="Production-grade AI-First CRM API backend for pharmaceutical field representatives.",
    version="1.0.0",
    debug=settings.DEBUG,
)

# CORS Policy Config: Allow local React Vite dev servers
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", 
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register top-level non-prefixed routes (such as health check)
app.include_router(health.router)

# Register prefixed master API router
app.include_router(api_router, prefix=settings.API_PREFIX)

@app.on_event("startup")
def startup_setup():
    """
    Validates database connectivity on server start and compiles schema tables.
    """
    try:
        # Check connection
        connection = engine.connect()
        connection.close()
        print("Database connectivity verified successfully.")
        
        # Automatic table creation for development ease
        Base.metadata.create_all(bind=engine)
        print("Database tables created successfully.")
    except Exception as e:
        print(f"Database connection or initialization failure: {e}")

# --- GLOBAL ERROR HANDLING ---

@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    """
    Catch standard FastAPI/Starlette HTTPExceptions and format output.
    """
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "detail": exc.detail,
            "error_code": "HTTP_ERROR"
        }
    )

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """
    Catch Pydantic validation failures (422 Unprocessable Entity) and format errors.
    """
    formatted_errors = []
    for error in exc.errors():
        formatted_errors.append({
            "field": ".".join(map(str, error.get("loc", []))),
            "message": error.get("msg"),
            "type": error.get("type")
        })
    
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": "Validation failure on incoming payload fields.",
            "errors": formatted_errors,
            "error_code": "VALIDATION_ERROR"
        }
    )

@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    """
    Fallback catcher for unexpected internal runtime failures (500 Internal Server Error).
    """
    # Log the traceback details if debug is enabled
    if settings.DEBUG:
        import traceback
        traceback.print_exc()
        
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "An unexpected server error occurred. Please contact administrator.",
            "error_code": "INTERNAL_SERVER_ERROR"
        }
    )

@app.get("/")
def read_root():
    return {
        "message": f"Welcome to the {settings.APP_NAME} Backend API. Refer to /docs for Swagger documentation."
    }
