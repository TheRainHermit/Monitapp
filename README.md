# 🌟 Cali Data Monitor

Dashboard interactivo para visualizar y analizar datos abiertos de Santiago de Cali, Colombia.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Python](https://img.shields.io/badge/Python-3.9-yellow)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-cyan)

## 📊 Datasets Incluidos

- **🚗 Accidentes de Tránsito** (2016-2025) - Secretaría de Movilidad
- **💉 Vacunas COVID-19** - Secretaría de Salud Pública
- **🌫️ Calidad del Aire** (2013-2020) - DAGMA
- **🛡️ Homicidios** (1993-2021) - Secretaría de Seguridad y Justicia

## 🚀 Características

- ✅ **Visualizaciones Interactivas** con Recharts
- ✅ **Diseño Moderno** con Tailwind CSS y gradientes
- ✅ **Backend Serverless** en Python con Vercel
- ✅ **Datos en Tiempo Real** desde el portal de Datos Abiertos Cali
- ✅ **Responsive Design** para móviles y tablets
- ✅ **Análisis Estadístico** automatizado

## 🛠️ Tecnologías

### Frontend
- **Next.js 15** - Framework React con App Router
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Estilos utilitarios
- **Recharts** - Gráficas interactivas
- **SWR** - Data fetching con caché

### Backend
- **Python 3.9** - Funciones serverless
- **Pandas** - Procesamiento de datos
- **Requests** - Descarga de CSVs
- **Supabase** (opcional) - Base de datos y caché

### Deployment
- **Vercel** - Hosting y serverless functions

## 📦 Instalación

### Prerrequisitos
- Node.js 18+ 
- Python 3.9+
- npm o yarn

### Pasos

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd cali-data-monitor
```

2. **Instalar dependencias de Node.js**
```bash
npm install
```

3. **Instalar dependencias de Python**
```bash
cd api
pip install -r requirements.txt
cd ..
```

4. **Configurar variables de entorno** (opcional)
```bash
cp env.example.txt .env.local
```

Edita `.env.local` con tus credenciales de Supabase si deseas usar caché:
```
NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anonima
SUPABASE_SERVICE_ROLE_KEY=tu_clave_de_servicio
```

5. **Ejecutar en desarrollo**
```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 🌐 Deployment en Vercel

### Opción 1: Deploy con Vercel CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Deploy
vercel

# Deploy a producción
vercel --prod
```

### Opción 2: Deploy desde GitHub

1. Conecta tu repositorio a Vercel
2. Vercel detectará automáticamente Next.js
3. Configura las variables de entorno en el dashboard de Vercel
4. Deploy automático en cada push

### Variables de Entorno en Vercel

En el dashboard de Vercel, agrega:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## 📁 Estructura del Proyecto

```
cali-data-monitor/
├── app/                      # Next.js App Router
│   ├── layout.tsx           # Layout principal con navegación
│   ├── page.tsx             # Dashboard principal
│   ├── globals.css          # Estilos globales
│   ├── traffic/             # Página de accidentes
│   ├── vaccines/            # Página de vacunas
│   ├── air-quality/         # Página de calidad del aire
│   └── security/            # Página de seguridad
├── api/                      # Python serverless functions
│   ├── traffic_accidents.py # Endpoint de accidentes
│   ├── covid_vaccines.py    # Endpoint de vacunas
│   ├── air_quality.py       # Endpoint de calidad del aire
│   ├── security.py          # Endpoint de seguridad
│   ├── requirements.txt     # Dependencias Python
│   └── utils/               # Utilidades compartidas
│       ├── data_fetcher.py  # Descarga y procesamiento
│       └── supabase_client.py # Cliente Supabase
├── vercel.json              # Configuración Vercel
├── package.json             # Dependencias Node.js
└── README.md                # Este archivo
```

## 🔗 API Endpoints

Todos los endpoints retornan JSON con la siguiente estructura:

```json
{
  "success": true,
  "data": {
    // ... datos específicos del endpoint
  }
}
```

### Endpoints Disponibles

- `GET /api/traffic_accidents` - Datos de accidentes de tránsito
- `GET /api/covid_vaccines` - Datos de vacunación COVID-19
- `GET /api/air_quality` - Datos de calidad del aire
- `GET /api/security` - Datos de homicidios

## 📊 Fuentes de Datos

Todos los datos provienen del portal oficial de [Datos Abiertos Cali](https://datos.cali.gov.co):

- **Accidentes de Tránsito**: [Dataset](https://datos.cali.gov.co/dataset/lesionados-en-accidentes-de-transito)
- **Vacunas COVID-19**: [Dataset](https://datos.cali.gov.co/dataset/registros-de-vacunas-para-covid-aplicadas)
- **Calidad del Aire**: [Dataset](https://datos.cali.gov.co/dataset/datos-de-calidad-del-aire-en-estacion-pance-en-santiago-de-cali)
- **Homicidios**: [Dataset](https://datos.cali.gov.co/dataset/homicidios-comunes-segun-dia-de-ocurrencia-1993-2021)

## 🎨 Personalización

### Colores y Temas

Los colores están definidos en `app/globals.css` usando variables CSS:

```css
:root {
  --primary: #6366f1;
  --secondary: #8b5cf6;
  --accent: #ec4899;
  /* ... más colores */
}
```

### Agregar Nuevos Datasets

1. Crea un nuevo endpoint en `api/nuevo_dataset.py`
2. Crea una nueva página en `app/nuevo-dataset/page.tsx`
3. Agrega el enlace en `app/layout.tsx`
4. Actualiza el dashboard principal en `app/page.tsx`

## 🐛 Troubleshooting

### Error: "Failed to download data"
- Verifica que las URLs de los datasets estén activas
- Revisa la conexión a internet
- Comprueba los logs en Vercel

### Error: Python module not found
- Asegúrate de que `requirements.txt` esté en la carpeta `api/`
- Vercel instala automáticamente las dependencias Python

### Gráficas no se muestran
- Verifica que los datos del endpoint tengan el formato correcto
- Revisa la consola del navegador para errores
- Asegúrate de que Recharts esté instalado

## 📝 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 🤝 Contribuciones

Las contribuciones son bienvenidas! Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📧 Contacto

Para preguntas o sugerencias, abre un issue en GitHub.

## 🙏 Agradecimientos

- [Alcaldía de Santiago de Cali](https://www.cali.gov.co/) por los datos abiertos
- [Datos Abiertos Cali](https://datos.cali.gov.co/) por el portal de datos
- Comunidad de Next.js y Vercel

---

Hecho con ❤️ para la ciudad de Cali
