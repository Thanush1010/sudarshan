#!/usr/bin/env python3
"""
Seed script to populate initial data for The Residency website
"""
import asyncio
import sys
import os
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent.parent / 'backend'))

from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from datetime import datetime, timezone
import uuid
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent.parent / 'backend'
load_dotenv(ROOT_DIR / '.env')

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def seed_database():
    # Connect to MongoDB
    mongo_url = os.environ['MONGO_URL']
    db_name = os.environ['DB_NAME']
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    print("🌱 Starting database seeding...")
    
    # 1. Create Admin User
    print("\n📝 Creating admin user...")
    admin_email = "admin@theresidency.com"
    existing_admin = await db.admins.find_one({"email": admin_email})
    
    if not existing_admin:
        admin_data = {
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password": pwd_context.hash("admin123"),
            "name": "Admin User",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.admins.insert_one(admin_data)
        print(f"✅ Admin user created: {admin_email} / admin123")
    else:
        print(f"ℹ️  Admin user already exists: {admin_email}")
    
    # 2. Add Sample Gallery Media
    print("\n📸 Adding sample gallery media...")
    media_count = await db.media_items.count_documents({})
    
    if media_count == 0:
        sample_media = [
            {
                "id": str(uuid.uuid4()),
                "type": "image",
                "url": "https://images.unsplash.com/photo-1758448755778-90ebf4d0f1e7?crop=entropy&cs=srgb&fm=jpg&q=85",
                "caption": "Elegant living room with modern furnishings",
                "upload_date": datetime.now(timezone.utc).isoformat(),
                "cloudinary_public_id": None
            },
            {
                "id": str(uuid.uuid4()),
                "type": "image",
                "url": "https://images.unsplash.com/photo-1768144092684-c1a5dd6c7aad?crop=entropy&cs=srgb&fm=jpg&q=85",
                "caption": "Spacious interior with natural lighting",
                "upload_date": datetime.now(timezone.utc).isoformat(),
                "cloudinary_public_id": None
            },
            {
                "id": str(uuid.uuid4()),
                "type": "image",
                "url": "https://images.unsplash.com/photo-1753577397032-84547293171d?crop=entropy&cs=srgb&fm=jpg&q=85",
                "caption": "Modern architecture exterior view",
                "upload_date": datetime.now(timezone.utc).isoformat(),
                "cloudinary_public_id": None
            },
            {
                "id": str(uuid.uuid4()),
                "type": "image",
                "url": "https://images.unsplash.com/photo-1768820787189-b3fa0489ea79?crop=entropy&cs=srgb&fm=jpg&q=85",
                "caption": "Stunning building facade at sunset",
                "upload_date": datetime.now(timezone.utc).isoformat(),
                "cloudinary_public_id": None
            }
        ]
        
        await db.media_items.insert_many(sample_media)
        print(f"✅ Added {len(sample_media)} sample media items")
    else:
        print(f"ℹ️  Gallery already has {media_count} items")
    
    # 3. Add Sample Nearby Locations
    print("\n📍 Adding sample nearby locations...")
    locations_count = await db.nearby_locations.count_documents({})
    
    if locations_count == 0:
        sample_locations = [
            {
                "id": str(uuid.uuid4()),
                "name": "City Shopping Center",
                "description": "Major shopping mall with 200+ stores, restaurants, and entertainment options. Just 5 minutes away.",
                "image_url": "https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&q=80",
                "maps_link": "https://maps.google.com/?q=shopping+center",
                "display_order": 1
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Central Hospital",
                "description": "24/7 emergency care and comprehensive medical services. Located 10 minutes from the residency.",
                "image_url": "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&q=80",
                "maps_link": "https://maps.google.com/?q=hospital",
                "display_order": 2
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Metro Station",
                "description": "Direct metro access with connections to all major city districts. 3-minute walk from the residency.",
                "image_url": "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80",
                "maps_link": "https://maps.google.com/?q=metro+station",
                "display_order": 3
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Riverside Park",
                "description": "Beautiful green space with walking trails, playgrounds, and picnic areas. Perfect for family outings.",
                "image_url": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80",
                "maps_link": "https://maps.google.com/?q=park",
                "display_order": 4
            },
            {
                "id": str(uuid.uuid4()),
                "name": "International School",
                "description": "Top-rated school offering international curriculum. Bus pickup service available for residents.",
                "image_url": "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&q=80",
                "maps_link": "https://maps.google.com/?q=international+school",
                "display_order": 5
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Fine Dining District",
                "description": "Diverse collection of restaurants offering cuisines from around the world. 7 minutes by car.",
                "image_url": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80",
                "maps_link": "https://maps.google.com/?q=restaurants",
                "display_order": 6
            }
        ]
        
        await db.nearby_locations.insert_many(sample_locations)
        print(f"✅ Added {len(sample_locations)} sample locations")
    else:
        print(f"ℹ️  Already have {locations_count} locations")
    
    # 4. Add Sample Approved Comments
    print("\n💬 Adding sample comments...")
    comments_count = await db.comments.count_documents({})
    
    if comments_count == 0:
        sample_comments = [
            {
                "id": str(uuid.uuid4()),
                "name": "Sarah Johnson",
                "email": "sarah.j@email.com",
                "comment_text": "Living here has been absolutely wonderful! The facilities are top-notch, and the staff is incredibly responsive. The location is perfect - close to everything we need.",
                "status": "approved",
                "created_at": datetime.now(timezone.utc).isoformat(),
                "moderated_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Michael Chen",
                "email": "m.chen@email.com",
                "comment_text": "The Residency exceeded all our expectations. Beautiful modern design, spacious apartments, and a great community atmosphere. Highly recommend!",
                "status": "approved",
                "created_at": datetime.now(timezone.utc).isoformat(),
                "moderated_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Emma Rodriguez",
                "email": "emma.r@email.com",
                "comment_text": "We've been residents for over a year now and couldn't be happier. The maintenance team is efficient, the amenities are fantastic, and it's a safe, family-friendly environment.",
                "status": "approved",
                "created_at": datetime.now(timezone.utc).isoformat(),
                "moderated_at": datetime.now(timezone.utc).isoformat()
            }
        ]
        
        await db.comments.insert_many(sample_comments)
        print(f"✅ Added {len(sample_comments)} sample comments")
    else:
        print(f"ℹ️  Already have {comments_count} comments")
    
    # 5. Add Default Content
    print("\n📄 Setting up default content...")
    hero_content = await db.residency_content.find_one({"section": "hero"})
    if not hero_content:
        await db.residency_content.insert_one({
            "id": str(uuid.uuid4()),
            "section": "hero",
            "content": "Experience Luxury Living",
            "last_updated": datetime.now(timezone.utc).isoformat()
        })
        print("✅ Added hero content")
    
    about_content = await db.residency_content.find_one({"section": "about"})
    if not about_content:
        default_about = """Welcome to The Residency, where luxury meets comfort in perfect harmony.

Our state-of-the-art facility offers residents a premium living experience with modern amenities, thoughtfully designed spaces, and a vibrant community atmosphere.

With attention to every detail, we've created an environment that feels like home while providing the convenience and elegance of upscale living.

Located in a prime area with easy access to essential services, shopping, dining, and entertainment, The Residency combines the best of both worlds – peaceful residential living with urban convenience."""
        
        await db.residency_content.insert_one({
            "id": str(uuid.uuid4()),
            "section": "about",
            "content": default_about,
            "last_updated": datetime.now(timezone.utc).isoformat()
        })
        print("✅ Added about content")
    
    client.close()
    print("\n✨ Database seeding completed successfully!")
    print("\n🔑 Admin Login Credentials:")
    print("   Email: admin@theresidency.com")
    print("   Password: admin123")
    print("\n🌐 Access the website:")
    print("   Public Site: https://stay-moderated.preview.emergentagent.com")
    print("   Admin Login: https://stay-moderated.preview.emergentagent.com/admin/login")

if __name__ == "__main__":
    asyncio.run(seed_database())
