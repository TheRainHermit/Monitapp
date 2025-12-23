'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface DatasetStatus {
  name: string;
  status: 'loading' | 'success' | 'error';
  count?: number;
  lastUpdated?: string;
  icon: string;
  gradient: string;
  href: string;
}

export default function Home() {
  const [datasets, setDatasets] = useState<DatasetStatus[]>([
    {
      name: 'Accidentes de Tránsito',
      status: 'loading',
      icon: '🚗',
      gradient: 'from-indigo-500 to-purple-600',
      href: '/traffic'
    },
    {
      name: 'Vacunas COVID-19',
      status: 'loading',
      icon: '💉',
      gradient: 'from-pink-500 to-rose-600',
      href: '/vaccines'
    },
    {
      name: 'Calidad del Aire',
      status: 'loading',
      icon: '🌫️',
      gradient: 'from-cyan-500 to-blue-600',
      href: '/air-quality'
    },
    {
      name: 'Seguridad (Homicidios)',
      status: 'loading',
      icon: '🛡️',
      gradient: 'from-emerald-500 to-teal-600',
      href: '/security'
    }
  ]);

  useEffect(() => {
    // Fetch data from all endpoints to check status
    const fetchDatasetStatus = async () => {
      const endpoints = [
        { index: 0, url: '/api/traffic_accidents', key: 'total_injuries' },
        { index: 1, url: '/api/covid_vaccines', key: 'total_vaccinations' },
        { index: 2, url: '/api/air_quality', key: 'total_measurements' },
        { index: 3, url: '/api/security', key: 'total_homicides' }
      ];

      for (const endpoint of endpoints) {
        try {
          const response = await fetch(endpoint.url);
          const data = await response.json();

          if (data.success) {
            setDatasets(prev => {
              const updated = [...prev];
              updated[endpoint.index] = {
                ...updated[endpoint.index],
                status: 'success',
                count: data.data[endpoint.key],
                lastUpdated: data.data.last_updated
              };
              return updated;
            });
          } else {
            setDatasets(prev => {
              const updated = [...prev];
              updated[endpoint.index] = {
                ...updated[endpoint.index],
                status: 'error'
              };
              return updated;
            });
          }
        } catch (error) {
          setDatasets(prev => {
            const updated = [...prev];
            updated[endpoint.index] = {
              ...updated[endpoint.index],
              status: 'error'
            };
            return updated;
          });
        }
      }
    };

    fetchDatasetStatus();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16 fade-in">
        <h1 className="text-5xl md:text-6xl font-bold mb-6">
          <span className="gradient-text">Cali Data Monitor</span>
        </h1>
        <p className="text-xl text-gray-400 max-w-3xl mx-auto">
          Dashboard interactivo para visualizar y analizar datos abiertos de Santiago de Cali.
          Información actualizada sobre tránsito, salud, medio ambiente y seguridad.
        </p>
      </div>

      {/* Dataset Cards Grid */}
      <div className="grid-auto-fit mb-16">
        {datasets.map((dataset, index) => (
          <Link
            key={index}
            href={dataset.href}
            className="block"
          >
            <div className="stat-card hover-lift cursor-pointer h-full">
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${dataset.gradient} flex items-center justify-center text-3xl mb-4`}>
                {dataset.icon}
              </div>

              <h3 className="text-xl font-semibold mb-2">{dataset.name}</h3>

              {dataset.status === 'loading' && (
                <div className="flex items-center space-x-2 text-gray-400">
                  <div className="spinner w-4 h-4"></div>
                  <span className="text-sm">Cargando...</span>
                </div>
              )}

              {dataset.status === 'success' && (
                <div>
                  <p className="text-3xl font-bold text-indigo-400 mb-2">
                    {dataset.count?.toLocaleString()}
                  </p>
                  <span className="badge badge-success">Disponible</span>
                </div>
              )}

              {dataset.status === 'error' && (
                <span className="badge badge-danger">Error al cargar</span>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Info Section */}
      <div className="grid md:grid-cols-2 gap-8 mb-16">
        <div className="card">
          <h2 className="text-2xl font-bold mb-4 gradient-text">📊 Sobre los Datos</h2>
          <p className="text-gray-400 mb-4">
            Todos los datos provienen del portal oficial de <a href="https://datos.cali.gov.co" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300">Datos Abiertos de Cali</a>.
          </p>
          <ul className="space-y-2 text-gray-400">
            <li>✅ Datos oficiales y verificados</li>
            <li>✅ Actualización periódica</li>
            <li>✅ Formatos abiertos (CSV)</li>
            <li>✅ Acceso público y gratuito</li>
          </ul>
        </div>

        <div className="card">
          <h2 className="text-2xl font-bold mb-4 gradient-text">🚀 Características</h2>
          <ul className="space-y-2 text-gray-400">
            <li>📈 Visualizaciones interactivas</li>
            <li>🔍 Análisis de tendencias temporales</li>
            <li>📊 Estadísticas agregadas</li>
            <li>🎨 Diseño moderno y responsive</li>
          </ul>
        </div>
      </div>

      {/* Data Sources */}
      <div className="card">
        <h2 className="text-2xl font-bold mb-6 gradient-text">📁 Fuentes de Datos</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-900/50 rounded-lg">
            <h3 className="font-semibold mb-2">🚗 Accidentes de Tránsito</h3>
            <p className="text-sm text-gray-400">Secretaría de Movilidad</p>
            <p className="text-xs text-gray-500 mt-1">Datos: 2016 - 2025</p>
          </div>
          <div className="p-4 bg-gray-900/50 rounded-lg">
            <h3 className="font-semibold mb-2">💉 Vacunas COVID-19</h3>
            <p className="text-sm text-gray-400">Secretaría de Salud Pública</p>
            <p className="text-xs text-gray-500 mt-1">Actualización semanal</p>
          </div>
          <div className="p-4 bg-gray-900/50 rounded-lg">
            <h3 className="font-semibold mb-2">🌫️ Calidad del Aire</h3>
            <p className="text-sm text-gray-400">DAGMA</p>
            <p className="text-xs text-gray-500 mt-1">Datos: 2013 - 2020</p>
          </div>
          <div className="p-4 bg-gray-900/50 rounded-lg">
            <h3 className="font-semibold mb-2">🛡️ Homicidios</h3>
            <p className="text-sm text-gray-400">Secretaría de Seguridad y Justicia</p>
            <p className="text-xs text-gray-500 mt-1">Datos: 1993 - 2021</p>
          </div>
        </div>
      </div>
    </div>
  );
}
