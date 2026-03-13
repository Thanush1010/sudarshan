from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File, Request
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
from datetime import datetime, timezone, timedelta
import os
import logging
from pathlib import Path
import uuid
import cloudinary
import cloudinary.uploader
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

# Rate limiting
limiter = Limiter(key_func=get_remote_address)

# Cloudinary configuration
cloudinary.config(
    cloud_name=os.environ.get('CLOUDINARY_CLOUD_NAME', ''),
    api_key=os.environ.get('CLOUDINARY_API_KEY', ''),
    api_secret=os.environ.get('CLOUDINARY_API_SECRET', '')
)

app = FastAPI()
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

api_router = APIRouter(prefix="/api")

# Models
class AdminCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class AdminUser(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    created_at: str

class MediaItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    type: str  # 'image' or 'video'
    url: str
    caption: Optional[str] = None
    upload_date: str
    cloudinary_public_id: Optional[str] = None

class MediaCreate(BaseModel):
    type: str
    url: str
    caption: Optional[str] = None
    cloudinary_public_id: Optional[str] = None

class Comment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    email: str
    comment_text: str
    status: str  # 'pending', 'approved', 'rejected'
    created_at: str
    moderated_at: Optional[str] = None

class CommentCreate(BaseModel):
    name: str
    email: EmailStr
    comment_text: str

class CommentStatusUpdate(BaseModel):
    status: str  # 'approved' or 'rejected'

class NearbyLocation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    description: str
    image_url: str
    maps_link: str
    display_order: int = 0

class NearbyLocationCreate(BaseModel):
    name: str
    description: str
    image_url: str
    maps_link: str
    display_order: int = 0

class ResidencyContent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    section: str  # 'hero', 'about'
    content: str
    last_updated: str

class ResidencyContentUpdate(BaseModel):
    content: str

# Helper functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_admin(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    admin = await db.admins.find_one({"email": email}, {"_id": 0})
    if admin is None:
        raise credentials_exception
    return admin

# AUTH ROUTES
@api_router.post("/auth/register", response_model=AdminUser)
async def register_admin(admin_data: AdminCreate):
    # Check if admin already exists
    existing_admin = await db.admins.find_one({"email": admin_data.email})
    if existing_admin:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    admin_dict = {
        "id": str(uuid.uuid4()),
        "email": admin_data.email,
        "password": get_password_hash(admin_data.password),
        "name": admin_data.name,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.admins.insert_one(admin_dict)
    return AdminUser(**{k: v for k, v in admin_dict.items() if k != 'password'})

@api_router.post("/auth/login", response_model=Token)
async def login(form_data: AdminLogin):
    admin = await db.admins.find_one({"email": form_data.email})
    if not admin or not verify_password(form_data.password, admin["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": admin["email"]})
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.get("/auth/me", response_model=AdminUser)
async def get_current_user(current_admin: dict = Depends(get_current_admin)):
    return AdminUser(**current_admin)

# ADMIN - MEDIA ROUTES
@api_router.post("/admin/media", response_model=MediaItem)
async def create_media(media_data: MediaCreate, current_admin: dict = Depends(get_current_admin)):
    media_dict = {
        "id": str(uuid.uuid4()),
        "type": media_data.type,
        "url": media_data.url,
        "caption": media_data.caption,
        "upload_date": datetime.now(timezone.utc).isoformat(),
        "cloudinary_public_id": media_data.cloudinary_public_id
    }
    
    await db.media_items.insert_one(media_dict)
    return MediaItem(**media_dict)

@api_router.get("/admin/media", response_model=List[MediaItem])
async def get_all_media(current_admin: dict = Depends(get_current_admin)):
    media_items = await db.media_items.find({}, {"_id": 0}).sort("upload_date", -1).to_list(1000)
    return [MediaItem(**item) for item in media_items]

@api_router.delete("/admin/media/{media_id}")
async def delete_media(media_id: str, current_admin: dict = Depends(get_current_admin)):
    media = await db.media_items.find_one({"id": media_id})
    if not media:
        raise HTTPException(status_code=404, detail="Media not found")
    
    # Delete from Cloudinary if public_id exists
    if media.get("cloudinary_public_id"):
        try:
            cloudinary.uploader.destroy(media["cloudinary_public_id"])
        except Exception as e:
            logging.error(f"Error deleting from Cloudinary: {e}")
    
    await db.media_items.delete_one({"id": media_id})
    return {"message": "Media deleted successfully"}

# ADMIN - COMMENT ROUTES
@api_router.get("/admin/comments", response_model=List[Comment])
async def get_all_comments(
    status_filter: Optional[str] = None,
    current_admin: dict = Depends(get_current_admin)
):
    query = {}
    if status_filter:
        query["status"] = status_filter
    
    comments = await db.comments.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return [Comment(**comment) for comment in comments]

@api_router.patch("/admin/comments/{comment_id}/status")
async def update_comment_status(
    comment_id: str,
    status_update: CommentStatusUpdate,
    current_admin: dict = Depends(get_current_admin)
):
    if status_update.status not in ['approved', 'rejected']:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    result = await db.comments.update_one(
        {"id": comment_id},
        {
            "$set": {
                "status": status_update.status,
                "moderated_at": datetime.now(timezone.utc).isoformat()
            }
        }
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Comment not found")
    
    return {"message": "Comment status updated"}

@api_router.delete("/admin/comments/{comment_id}")
async def delete_comment(comment_id: str, current_admin: dict = Depends(get_current_admin)):
    result = await db.comments.delete_one({"id": comment_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Comment not found")
    return {"message": "Comment deleted"}

# ADMIN - NEARBY LOCATIONS ROUTES
@api_router.post("/admin/locations", response_model=NearbyLocation)
async def create_location(location_data: NearbyLocationCreate, current_admin: dict = Depends(get_current_admin)):
    location_dict = {
        "id": str(uuid.uuid4()),
        "name": location_data.name,
        "description": location_data.description,
        "image_url": location_data.image_url,
        "maps_link": location_data.maps_link,
        "display_order": location_data.display_order
    }
    
    await db.nearby_locations.insert_one(location_dict)
    return NearbyLocation(**location_dict)

@api_router.get("/admin/locations", response_model=List[NearbyLocation])
async def get_all_locations_admin(current_admin: dict = Depends(get_current_admin)):
    locations = await db.nearby_locations.find({}, {"_id": 0}).sort("display_order", 1).to_list(1000)
    return [NearbyLocation(**loc) for loc in locations]

@api_router.put("/admin/locations/{location_id}", response_model=NearbyLocation)
async def update_location(
    location_id: str,
    location_data: NearbyLocationCreate,
    current_admin: dict = Depends(get_current_admin)
):
    result = await db.nearby_locations.update_one(
        {"id": location_id},
        {"$set": location_data.model_dump()}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Location not found")
    
    updated_location = await db.nearby_locations.find_one({"id": location_id}, {"_id": 0})
    return NearbyLocation(**updated_location)

@api_router.delete("/admin/locations/{location_id}")
async def delete_location(location_id: str, current_admin: dict = Depends(get_current_admin)):
    result = await db.nearby_locations.delete_one({"id": location_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Location not found")
    return {"message": "Location deleted"}

# ADMIN - CONTENT ROUTES
@api_router.get("/admin/content/{section}", response_model=ResidencyContent)
async def get_content_admin(section: str, current_admin: dict = Depends(get_current_admin)):
    content = await db.residency_content.find_one({"section": section}, {"_id": 0})
    if not content:
        # Create default content
        default_content = {
            "id": str(uuid.uuid4()),
            "section": section,
            "content": "",
            "last_updated": datetime.now(timezone.utc).isoformat()
        }
        await db.residency_content.insert_one(default_content)
        return ResidencyContent(**default_content)
    return ResidencyContent(**content)

@api_router.put("/admin/content/{section}", response_model=ResidencyContent)
async def update_content(
    section: str,
    content_data: ResidencyContentUpdate,
    current_admin: dict = Depends(get_current_admin)
):
    result = await db.residency_content.update_one(
        {"section": section},
        {
            "$set": {
                "content": content_data.content,
                "last_updated": datetime.now(timezone.utc).isoformat()
            }
        },
        upsert=True
    )
    
    updated_content = await db.residency_content.find_one({"section": section}, {"_id": 0})
    return ResidencyContent(**updated_content)

# PUBLIC ROUTES
@api_router.get("/gallery", response_model=List[MediaItem])
async def get_gallery(skip: int = 0, limit: int = 20):
    media_items = await db.media_items.find(
        {},
        {"_id": 0}
    ).sort("upload_date", -1).skip(skip).limit(limit).to_list(limit)
    return [MediaItem(**item) for item in media_items]

@api_router.get("/comments", response_model=List[Comment])
async def get_approved_comments(skip: int = 0, limit: int = 50):
    comments = await db.comments.find(
        {"status": "approved"},
        {"_id": 0}
    ).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    return [Comment(**comment) for comment in comments]

@api_router.post("/comments", response_model=Comment)
@limiter.limit("5/minute")
async def submit_comment(request: Request, comment_data: CommentCreate):
    # Sanitize input
    comment_dict = {
        "id": str(uuid.uuid4()),
        "name": comment_data.name[:100],  # Limit name length
        "email": comment_data.email,
        "comment_text": comment_data.comment_text[:1000],  # Limit comment length
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "moderated_at": None
    }
    
    await db.comments.insert_one(comment_dict)
    return Comment(**comment_dict)

@api_router.get("/locations", response_model=List[NearbyLocation])
async def get_locations():
    locations = await db.nearby_locations.find({}, {"_id": 0}).sort("display_order", 1).to_list(1000)
    return [NearbyLocation(**loc) for loc in locations]

@api_router.get("/content/{section}")
async def get_content(section: str):
    content = await db.residency_content.find_one({"section": section}, {"_id": 0})
    if not content:
        return {"section": section, "content": ""}
    return {"section": content["section"], "content": content["content"]}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

@app.on_event("startup")
async def startup_db_client():
    # Create indexes for better performance
    await db.comments.create_index("status")
    await db.comments.create_index("created_at")
    await db.media_items.create_index("upload_date")
    await db.nearby_locations.create_index("display_order")
    logger.info("Database indexes created")