import os
from supabase import create_client, Client
from typing import Optional

# Initialize Supabase client
def get_supabase_client() -> Optional[Client]:
    """
    Create and return a Supabase client instance.
    
    Returns:
        Supabase client or None if credentials are missing
    """
    url = os.environ.get("SUPABASE_URL")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    
    if not url or not key:
        print("Warning: Supabase credentials not found in environment variables")
        return None
    
    return create_client(url, key)

def cache_data(table: str, data: dict, key: str) -> bool:
    """
    Cache processed data in Supabase.
    
    Args:
        table: Table name
        data: Data to cache
        key: Unique key for the cache entry
        
    Returns:
        True if successful, False otherwise
    """
    try:
        client = get_supabase_client()
        if not client:
            return False
        
        # Upsert data
        client.table(table).upsert({
            'cache_key': key,
            'data': data,
            'updated_at': 'now()'
        }).execute()
        
        return True
    except Exception as e:
        print(f"Error caching data: {str(e)}")
        return False

def get_cached_data(table: str, key: str, max_age_hours: int = 24) -> Optional[dict]:
    """
    Retrieve cached data from Supabase.
    
    Args:
        table: Table name
        key: Cache key
        max_age_hours: Maximum age of cache in hours
        
    Returns:
        Cached data or None if not found or expired
    """
    try:
        client = get_supabase_client()
        if not client:
            return None
        
        # Query cache
        result = client.table(table).select('*').eq('cache_key', key).execute()
        
        if not result.data:
            return None
        
        # Check if cache is still valid
        # TODO: Implement cache expiration check
        
        return result.data[0].get('data')
    except Exception as e:
        print(f"Error retrieving cached data: {str(e)}")
        return None
