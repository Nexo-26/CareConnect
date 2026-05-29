import time
import random
import redis
from typing import Optional
from backend.app.config.config import settings

class CacheAndOTPManager:
    """Manages Redis connection for OTPs, caching, and token blacklists with local in-memory fallbacks."""
    def __init__(self):
        self.use_redis = False
        self.redis_client = None
        
        # Local state backups for fallback mode
        self.memory_otp = {}        # key -> (otp, expiry)
        self.memory_blacklist = set() # set of tuples: (jti, expiry)
        self.memory_cache = {}      # key -> (value, expiry)
        
        if settings.REDIS_URL:
            try:
                # Set a low timeout so it fails fast instead of blocking
                self.redis_client = redis.from_url(
                    settings.REDIS_URL, 
                    decode_responses=True, 
                    socket_connect_timeout=2
                )
                self.redis_client.ping()
                self.use_redis = True
                print("Successfully connected to Redis cache & broker.")
            except Exception as e:
                print(f"Redis is not available. Falling back to local in-memory store. Error: {e}")

    def set_otp(self, key: str, otp: str, ttl: int = 300) -> None:
        """Stores a OTP for a telephone or email verification."""
        if self.use_redis:
            try:
                self.redis_client.setex(f"otp:{key}", ttl, otp)
                return
            except Exception:
                pass
        self.memory_otp[key] = (otp, time.time() + ttl)

    def get_otp(self, key: str) -> Optional[str]:
        """Retrieves a pending OTP if valid and not expired."""
        if self.use_redis:
            try:
                return self.redis_client.get(f"otp:{key}")
            except Exception:
                pass
        
        if key in self.memory_otp:
            otp, expiry = self.memory_otp[key]
            if time.time() < expiry:
                return otp
            else:
                del self.memory_otp[key]
        return None

    def delete_otp(self, key: str) -> None:
        """Clears an OTP code after verification."""
        if self.use_redis:
            try:
                self.redis_client.delete(f"otp:{key}")
                return
            except Exception:
                pass
        if key in self.memory_otp:
            del self.memory_otp[key]

    def blacklist_token(self, jti: str, ttl: int) -> None:
        """Blacklists a JWT tokenId upon logout."""
        if self.use_redis:
            try:
                self.redis_client.setex(f"blacklist:{jti}", ttl, "1")
                return
            except Exception:
                pass
        self.memory_blacklist.add((jti, time.time() + ttl))

    def is_token_blacklisted(self, jti: str) -> bool:
        """Checks if a JWT tokenId exists in the active blacklist."""
        if self.use_redis:
            try:
                return bool(self.redis_client.exists(f"blacklist:{jti}"))
            except Exception:
                pass
        
        now = time.time()
        # Prune expired items
        self.memory_blacklist = {item for item in self.memory_blacklist if item[1] > now}
        
        for item in self.memory_blacklist:
            if item[0] == jti:
                return True
        return False

    def get_cache(self, key: str) -> Optional[str]:
        """Gets serialized cached data."""
        if self.use_redis:
            try:
                return self.redis_client.get(f"cache:{key}")
            except Exception:
                pass
        if key in self.memory_cache:
            val, expiry = self.memory_cache[key]
            if time.time() < expiry:
                return val
            else:
                del self.memory_cache[key]
        return None

    def set_cache(self, key: str, value: str, ttl: int = 300) -> None:
        """Caches serialized JSON data with a TTL."""
        if self.use_redis:
            try:
                self.redis_client.setex(f"cache:{key}", ttl, value)
                return
            except Exception:
                pass
        self.memory_cache[key] = (value, time.time() + ttl)

    def delete_cache(self, key: str) -> None:
        """Invalidates a cache entry."""
        if self.use_redis:
            try:
                self.redis_client.delete(f"cache:{key}")
                return
            except Exception:
                pass
        if key in self.memory_cache:
            del self.memory_cache[key]

cache_manager = CacheAndOTPManager()

def generate_otp_code() -> str:
    """Generates a 6-digit numeric OTP code."""
    return "".join(random.choices("0123456789", k=6))
