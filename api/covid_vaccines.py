from http.server import BaseHTTPRequestHandler
import json
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from utils.data_fetcher import download_csv, clean_dataframe
import pandas as pd

# Dataset URLs for different vaccine types
VACCINE_URLS = {
    'sinovac': 'https://datos.cali.gov.co/dataset/76e052bc-1782-46dd-b0b8-884f42ca8d55/resource/7d94bdaf-a720-437a-b417-30cbc4ee3006/download/registro-vacunacion-sinovac.sept-26.csv',
    'pfizer': 'https://datos.cali.gov.co/dataset/76e052bc-1782-46dd-b0b8-884f42ca8d55/resource/f3d66c5f-3f6c-491a-9fd6-6ff02fa5e468/download/registro-vacunacion-pfizer-f.sep-26.csv',
    'astrazeneca': 'https://datos.cali.gov.co/dataset/76e052bc-1782-46dd-b0b8-884f42ca8d55/resource/2d02df6e-1ca1-4dec-af28-79213e90c998/download/registro-vacunacion-astrazeneca.sept-26.csv',
    'janssen': 'https://datos.cali.gov.co/dataset/76e052bc-1782-46dd-b0b8-884f42ca8d55/resource/ee72d5c7-83d8-4a5d-b4bc-e7e687b7cad0/download/registro-vacunacion-janssen.sept-26.csv'
}

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        try:
            # Download and combine all vaccine datasets
            all_vaccines = []
            vaccine_stats = {}
            
            for vaccine_type, url in VACCINE_URLS.items():
                df = download_csv(url)
                if df is not None:
                    df = clean_dataframe(df)
                    df['vaccine_type'] = vaccine_type
                    all_vaccines.append(df)
                    vaccine_stats[vaccine_type] = len(df)
            
            if not all_vaccines:
                self.send_response(500)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(json.dumps({
                    'error': 'Failed to download vaccine data'
                }).encode())
                return
            
            # Combine all dataframes
            combined_df = pd.concat(all_vaccines, ignore_index=True)
            
            # Total vaccinations
            total_vaccinations = len(combined_df)
            
            # Vaccine type distribution
            vaccine_distribution = {
                'types': list(vaccine_stats.keys()),
                'counts': list(vaccine_stats.values())
            }
            
            # Try to find date column for temporal analysis
            columns = combined_df.columns.tolist()
            date_col = None
            for col in columns:
                if 'fecha' in col.lower() or 'date' in col.lower():
                    date_col = col
                    break
            
            # Monthly trend
            monthly_trend = {}
            if date_col:
                try:
                    combined_df[date_col] = pd.to_datetime(combined_df[date_col], errors='coerce')
                    monthly_counts = combined_df.groupby([
                        combined_df[date_col].dt.to_period('M'),
                        'vaccine_type'
                    ]).size().unstack(fill_value=0)
                    
                    monthly_trend = {
                        'months': [str(month) for month in monthly_counts.index],
                        'data': {
                            vaccine: monthly_counts[vaccine].tolist() 
                            for vaccine in monthly_counts.columns
                        }
                    }
                except Exception as e:
                    print(f"Error processing monthly trend: {e}")
            
            # Prepare response
            response_data = {
                'success': True,
                'data': {
                    'total_vaccinations': total_vaccinations,
                    'vaccine_distribution': vaccine_distribution,
                    'monthly_trend': monthly_trend,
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
