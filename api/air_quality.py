from http.server import BaseHTTPRequestHandler
import json
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from utils.data_fetcher import download_csv, clean_dataframe
import pandas as pd

# Dataset URL
AIR_QUALITY_URL = "https://datos.cali.gov.co/dataset/b1cf1a85-56f5-4fc4-9ec1-136290315a5c/resource/6a0b0d95-a57d-48dd-b85e-43939aeb5d40/download/2013_ene_01_2020_pance.csv"

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            # Download and process data
            df = download_csv(AIR_QUALITY_URL)
            
            if df is None:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps({
                    'error': 'Failed to download air quality data'
                }).encode())
                return
            
            # Clean data
            df = clean_dataframe(df)
            
            total_measurements = len(df)
            columns = df.columns.tolist()
            
            # Find pollutant columns (PM10, H2S, etc.)
            pollutant_cols = [col for col in columns if any(p in col.upper() for p in ['PM10', 'PM2.5', 'H2S', 'SO2', 'NO2', 'CO', 'O3'])]
            
            # Find date/time column
            date_col = None
            for col in columns:
                if 'fecha' in col.lower() or 'date' in col.lower() or 'time' in col.lower():
                    date_col = col
                    break
            
            # Calculate statistics for each pollutant
            pollutant_stats = {}
            for col in pollutant_cols:
                try:
                    pollutant_stats[col] = {
                        'mean': float(df[col].mean()) if pd.notna(df[col].mean()) else 0,
                        'max': float(df[col].max()) if pd.notna(df[col].max()) else 0,
                        'min': float(df[col].min()) if pd.notna(df[col].min()) else 0,
                        'std': float(df[col].std()) if pd.notna(df[col].std()) else 0
                    }
                except:
                    pass
            
            # Yearly trend for main pollutant (PM10 if available)
            yearly_trend = {}
            if date_col and pollutant_cols:
                try:
                    df[date_col] = pd.to_datetime(df[date_col], errors='coerce')
                    main_pollutant = pollutant_cols[0]
                    
                    yearly_avg = df.groupby(df[date_col].dt.year)[main_pollutant].mean()
                    yearly_trend = {
                        'years': [int(year) for year in yearly_avg.index if pd.notna(year)],
                        'values': [float(val) if pd.notna(val) else 0 for val in yearly_avg.values],
                        'pollutant': main_pollutant
                    }
                except Exception as e:
                    print(f"Error processing yearly trend: {e}")
            
            # Prepare response
            response_data = {
                'success': True,
                'data': {
                    'total_measurements': total_measurements,
                    'pollutant_stats': pollutant_stats,
                    'yearly_trend': yearly_trend,
                    'available_pollutants': pollutant_cols,
                    'columns': columns,
                    'data_range': '2013-2020',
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
