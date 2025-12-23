import os
import requests
import pandas as pd
from io import StringIO
from typing import Optional

def download_csv(url: str) -> Optional[pd.DataFrame]:
    """
    Download and parse a CSV file from a URL.
    
    Args:
        url: The URL of the CSV file
        
    Returns:
        DataFrame with the CSV data, or None if download fails
    """
    try:
        response = requests.get(url, timeout=30)
        response.raise_for_status()
        
        # Parse CSV
        csv_data = StringIO(response.text)
        df = pd.read_csv(csv_data)
        
        return df
    except Exception as e:
        print(f"Error downloading CSV from {url}: {str(e)}")
        return None

def clean_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    """
    Clean a DataFrame by removing null values and standardizing column names.
    
    Args:
        df: Input DataFrame
        
    Returns:
        Cleaned DataFrame
    """
    # Remove completely empty rows
    df = df.dropna(how='all')
    
    # Standardize column names (lowercase, replace spaces with underscores)
    df.columns = df.columns.str.lower().str.replace(' ', '_')
    
    return df

def aggregate_by_date(df: pd.DataFrame, date_column: str, value_column: str, 
                     agg_func: str = 'count') -> dict:
    """
    Aggregate data by date.
    
    Args:
        df: Input DataFrame
        date_column: Name of the date column
        value_column: Name of the value column to aggregate
        agg_func: Aggregation function ('count', 'sum', 'mean', etc.)
        
    Returns:
        Dictionary with dates and aggregated values
    """
    try:
        # Convert to datetime
        df[date_column] = pd.to_datetime(df[date_column], errors='coerce')
        
        # Group by date
        if agg_func == 'count':
            result = df.groupby(df[date_column].dt.date)[value_column].count()
        elif agg_func == 'sum':
            result = df.groupby(df[date_column].dt.date)[value_column].sum()
        elif agg_func == 'mean':
            result = df.groupby(df[date_column].dt.date)[value_column].mean()
        else:
            result = df.groupby(df[date_column].dt.date)[value_column].count()
        
        return {
            'dates': [str(date) for date in result.index],
            'values': result.tolist()
        }
    except Exception as e:
        print(f"Error aggregating data: {str(e)}")
        return {'dates': [], 'values': []}
