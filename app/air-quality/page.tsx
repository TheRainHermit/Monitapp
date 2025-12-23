'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface AirQualityData {
    total_measurements: number;
    pollutant_stats: Record<string, {
        mean: number;
        max: number;
        min: number;
        std: number;
    }>;
    yearly_trend: {
        years: number[];
        values: number[];
        pollutant: string;
    };
    available_pollutants: string[];
    columns: string[];
    data_range: string;
    last_updated: string;
}

export default function AirQualityPage() {
    const [data, setData] = useState<AirQualityData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetch('/api/air_quality')
            .then(res => res.json())
            .then(result => {
                if (result.success) {
                    setData(result.data);
                } else {
                    setError('Error al cargar los datos');
                }
                setLoading(false);
            })
            .catch(err => {
                setError('Error de conexión');
                setLoading(false);
            });
    }, []);

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="flex items-center justify-center h-96">
                    <div className="spinner"></div>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="card text-center">
                    <p className="text-red-400">{error || 'No se pudieron cargar los datos'}</p>
                </div>
            </div>
        );
    }

    const yearlyChartData = data.yearly_trend.years.map((year, index) => ({
        año: year.toString(),
        valor: data.yearly_trend.values[index]
    }));

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-8 fade-in">
                <h1 className="text-4xl font-bold mb-4">
                    <span className="gradient-text">🌫️ Calidad del Aire</span>
                </h1>
                <p className="text-gray-400">
                    Datos de la Estación Pance - DAGMA ({data.data_range})
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="stat-card">
                    <h3 className="text-gray-400 text-sm mb-2">Total de Mediciones</h3>
                    <p className="text-4xl font-bold text-cyan-400">{data.total_measurements.toLocaleString()}</p>
                    <span className="badge badge-warning mt-2">{data.data_range}</span>
                </div>

                <div className="stat-card secondary">
                    <h3 className="text-gray-400 text-sm mb-2">Contaminantes Monitoreados</h3>
                    <p className="text-4xl font-bold text-blue-400">{data.available_pollutants.length}</p>
                    <span className="badge badge-success mt-2">Parámetros</span>
                </div>

                <div className="stat-card tertiary">
                    <h3 className="text-gray-400 text-sm mb-2">Estación</h3>
                    <p className="text-lg font-bold text-emerald-400">Pance</p>
                    <span className="badge badge-success mt-2">Zona Sur</span>
                </div>
            </div>

            {yearlyChartData.length > 0 && (
                <div className="chart-container mb-8">
                    <h2 className="text-2xl font-bold mb-6">📈 Tendencia Anual - {data.yearly_trend.pollutant}</h2>
                    <ResponsiveContainer width="100%" height={400}>
                        <LineChart data={yearlyChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                            <XAxis dataKey="año" stroke="#9ca3af" />
                            <YAxis stroke="#9ca3af" />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid #2a2a3e', borderRadius: '8px' }}
                                labelStyle={{ color: '#fff' }}
                            />
                            <Legend />
                            <Line
                                type="monotone"
                                dataKey="valor"
                                stroke="#06b6d4"
                                strokeWidth={3}
                                dot={{ fill: '#06b6d4', r: 5 }}
                                activeDot={{ r: 8 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {Object.entries(data.pollutant_stats).map(([pollutant, stats]) => (
                    <div key={pollutant} className="card">
                        <h3 className="text-lg font-bold mb-3 text-cyan-400">{pollutant}</h3>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-400">Promedio:</span>
                                <span className="font-semibold">{stats.mean.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Máximo:</span>
                                <span className="font-semibold text-red-400">{stats.max.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Mínimo:</span>
                                <span className="font-semibold text-green-400">{stats.min.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">Desv. Est.:</span>
                                <span className="font-semibold">{stats.std.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="card">
                <h2 className="text-xl font-bold mb-4">ℹ️ Información del Dataset</h2>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-gray-400 mb-1">Fuente:</p>
                        <p className="font-semibold">DAGMA - Departamento Administrativo de Gestión del Medio Ambiente</p>
                    </div>
                    <div>
                        <p className="text-gray-400 mb-1">Última actualización:</p>
                        <p className="font-semibold">{new Date(data.last_updated).toLocaleString('es-CO')}</p>
                    </div>
                    <div>
                        <p className="text-gray-400 mb-1">Período de datos:</p>
                        <p className="font-semibold">{data.data_range}</p>
                    </div>
                    <div>
                        <p className="text-gray-400 mb-1">Ubicación:</p>
                        <p className="font-semibold">Estación Pance (Zona Rural Sur)</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
