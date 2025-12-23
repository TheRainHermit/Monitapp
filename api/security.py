from http.server import BaseHTTPRequestHandler
import json
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from utils.data_fetcher import download_csv, clean_dataframe
import pandas as pd

# Dataset URL
HOMICIDES_URL = "https://datos.cali.gov.co/dataset/a1fd4244-c7f5-497d-9626-0bc80dd4ddaf/resource/a6facb1f-d401-4326-8f8b-3bf287045aba/download/homicidios_comunes_segun_dia_de_ocurrencia_1993_2021-2.csv"

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            # Download and process data
            df = download_csv(HOMICIDES_URL)
            
            if df is None:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps({
                    'error': 'Failed to download homicide data'
                }).encode())
                return
            
            # Clean data
            df = clean_dataframe(df)
            
            total_homicides = len(df)
            columns = df.columns.tolist()
            
            # Find date column
            date_col = None
            for col in columns:
                if 'fecha' in col.lower() or 'date' in col.lower() or 'dia' in col.lower():
                    date_col = col
                    break
            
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
                except Exception as e:
                    print(f"Error processing yearly trend: {e}")
            
            # Day of week distribution
            day_of_week_dist = {}
            if date_col:
                try:
                    day_counts = df.groupby(df[date_col].dt.dayofweek).size()
                    day_names = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
                    day_of_week_dist = {
                        'days': [day_names[int(day)] for day in day_counts.index if pd.notna(day)],
                        'counts': [int(count) for count in day_counts.values]
                    }
                except Exception as e:
                    print(f"Error processing day of week: {e}")
            
            # Monthly distribution (average across all years)
            monthly_dist = {}
            if date_col:
                try:
                    month_counts = df.groupby(df[date_col].dt.month).size()
                    month_names = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 
                                 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
                    monthly_dist = {
                        'months': [month_names[int(month)-1] for month in month_counts.index if pd.notna(month)],
                        'counts': [int(count) for count in month_counts.values]
                    }
                except Exception as e:
                    print(f"Error processing monthly distribution: {e}")
            
            # Find zone/location column if available
            zone_col = None
            for col in columns:
                if 'zona' in col.lower() or 'barrio' in col.lower() or 'comuna' in col.lower():
                    zone_col = col
                    break
            
            # Zone distribution
            zone_dist = {}
            if zone_col:
                try:
                    zone_counts = df[zone_col].value_counts().head(10)
                    zone_dist = {
                        'zones': zone_counts.index.tolist(),
                        'counts': zone_counts.values.tolist()
                    }
                except:
                    pass
            
            # Prepare response
            response_data = {
                'success': True,
                'data': {
                    'total_homicides': total_homicides,
                    'yearly_trend': yearly_trend,
                    'day_of_week_distribution': day_of_week_dist,
                    'monthly_distribution': monthly_dist,
                    'zone_distribution': zone_dist,
                    'columns': columns,
                    'data_range': '1993-2021',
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
