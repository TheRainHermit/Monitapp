from http.server import BaseHTTPRequestHandler
import json
import sys
import os

# Add the api directory to the path so we can import utils
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from utils.data_fetcher import download_csv, clean_dataframe
import pandas as pd

# Dataset URL
TRAFFIC_ACCIDENTS_URL = "https://datos.cali.gov.co/dataset/75c089ba-7df3-4816-b80f-c69c6e5362ae/resource/b5e009ef-8739-487d-bb0a-ffab613ce5cb/download/lesionados-en-santiago-de-cali-del-2016-2025.csv"

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            # Download and process data
            df = download_csv(TRAFFIC_ACCIDENTS_URL)
            
            if df is None:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps({
                    'error': 'Failed to download data'
                }).encode())
                return
            
            # Clean data
            df = clean_dataframe(df)
            
            # Analyze data
            total_injuries = len(df)
            
            # Get column names for analysis
            columns = df.columns.tolist()
            
            # Try to find date and actor type columns
            date_col = None
            actor_col = None
            
            for col in columns:
                if 'fecha' in col.lower() or 'date' in col.lower():
                    date_col = col
                if 'actor' in col.lower() or 'tipo' in col.lower():
                    actor_col = col
            
            # Yearly trend
            yearly_trend = {}
            if date_col:
                try:
                    df[date_col] = pd.to_datetime(df[date_col], errors='coerce')
                    yearly_counts = df.groupby(df[date_col].dt.year).size()
                    yearly_trend = {
                        'years': [int(year) for year in yearly_counts.index if pd.notna(year)],
                        'counts': [int(count) for count in yearly_counts.values]
                    }
                except:
                    pass
            
            # Actor type distribution
            actor_distribution = {}
            if actor_col:
                try:
                    actor_counts = df[actor_col].value_counts().head(10)
                    actor_distribution = {
                        'types': actor_counts.index.tolist(),
                        'counts': actor_counts.values.tolist()
                    }
                except:
                    pass
            
            # Monthly trend for current year
            monthly_trend = {}
            if date_col:
                try:
                    current_year_df = df[df[date_col].dt.year == 2024]
                    if len(current_year_df) > 0:
                        monthly_counts = current_year_df.groupby(current_year_df[date_col].dt.month).size()
                        monthly_trend = {
                            'months': [int(month) for month in monthly_counts.index],
                            'counts': [int(count) for count in monthly_counts.values]
                        }
                except:
                    pass
            
            # Prepare response
            response_data = {
                'success': True,
                'data': {
                    'total_injuries': total_injuries,
                    'yearly_trend': yearly_trend,
                    'actor_distribution': actor_distribution,
                    'monthly_trend_2024': monthly_trend,
                    'columns': columns,
                    'last_updated': pd.Timestamp.now().isoformat()
                }
            }
            
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps(response_data).encode())
            
        except Exception as e:
            self.send_response(500)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps({
                'error': str(e)
            }).encode())
