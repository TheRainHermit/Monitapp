'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface TrafficData {
    total_injuries: number;
    yearly_trend: {
        years: number[];
        counts: number[];
    };
    actor_distribution: {
        types: string[];
        counts: number[];
    };
    monthly_trend_2024: {
        months: number[];
        counts: number[];
    };
    columns: string[];
    last_updated: string;
}

export default function TrafficPage() {
    const [data, setData] = useState<TrafficData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetch('/api/traffic_accidents')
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

    // Prepare chart data
    const yearlyChartData = data.yearly_trend.years.map((year, index) => ({
        year: year.toString(),
        lesionados: data.yearly_trend.counts[index]
    }));

    const actorChartData = data.actor_distribution.types.map((type, index) => ({
        tipo: type,
        cantidad: data.actor_distribution.counts[index]
    }));

    const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const monthlyChartData = data.monthly_trend_2024.months.map((month, index) => ({
        mes: monthNames[month - 1],
        lesionados: data.monthly_trend_2024.counts[index]
    }));

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Header */}
            <div className="mb-8 fade-in">
                <h1 className="text-4xl font-bold mb-4">
                    <span className="gradient-text">🚗 Accidentes de Tránsito</span>
                </h1>
                <p className="text-gray-400">
                    Análisis de lesionados en accidentes de tránsito en Santiago de Cali (2016-2025)
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="stat-card">
                    <h3 className="text-gray-400 text-sm mb-2">Total de Lesionados</h3>
                    <p className="text-4xl font-bold text-indigo-400">{data.total_injuries.toLocaleString()}</p>
                    <span className="badge badge-success mt-2">2016 - 2025</span>
                </div>

                <div className="stat-card secondary">
                    <h3 className="text-gray-400 text-sm mb-2">Años de Datos</h3>
                    <p className="text-4xl font-bold text-pink-400">{data.yearly_trend.years.length}</p>
                    <span className="badge badge-success mt-2">Actualizado</span>
                </div>

                <div className="stat-card tertiary">
                    <h3 className="text-gray-400 text-sm mb-2">Tipos de Actores</h3>
                    <p className="text-4xl font-bold text-cyan-400">{data.actor_distribution.types.length}</p>
                    <span className="badge badge-success mt-2">Categorías</span>
                </div>
            </div>

            {/* Yearly Trend Chart */}
            <div className="chart-container mb-8">
                <h2 className="text-2xl font-bold mb-6">📈 Tendencia Anual de Lesionados</h2>
                <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={yearlyChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                        <XAxis dataKey="year" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid #2a2a3e', borderRadius: '8px' }}
                            labelStyle={{ color: '#fff' }}
                        />
                        <Legend />
                        <Line
                            type="monotone"
                            dataKey="lesionados"
                            stroke="#6366f1"
                            strokeWidth={3}
                            dot={{ fill: '#6366f1', r: 5 }}
                            activeDot={{ r: 8 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Actor Distribution Chart */}
            {actorChartData.length > 0 && (
                <div className="chart-container mb-8">
                    <h2 className="text-2xl font-bold mb-6">👥 Distribución por Tipo de Actor Vial</h2>
                    <ResponsiveContainer width="100%" height={400}>
                        <BarChart data={actorChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                            <XAxis dataKey="tipo" stroke="#9ca3af" angle={-45} textAnchor="end" height={100} />
                            <YAxis stroke="#9ca3af" />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid #2a2a3e', borderRadius: '8px' }}
                                labelStyle={{ color: '#fff' }}
                            />
                            <Legend />
                            <Bar dataKey="cantidad" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Monthly Trend 2024 */}
            {monthlyChartData.length > 0 && (
                <div className="chart-container mb-8">
                    <h2 className="text-2xl font-bold mb-6">📅 Tendencia Mensual 2024</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={monthlyChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                            <XAxis dataKey="mes" stroke="#9ca3af" />
                            <YAxis stroke="#9ca3af" />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid #2a2a3e', borderRadius: '8px' }}
                                labelStyle={{ color: '#fff' }}
                            />
                            <Legend />
                            <Bar dataKey="lesionados" fill="#ec4899" radius={[8, 8, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Data Info */}
            <div className="card">
                <h2 className="text-xl font-bold mb-4">ℹ️ Información del Dataset</h2>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-gray-400 mb-1">Fuente:</p>
                        <p className="font-semibold">Secretaría de Movilidad de Cali</p>
                    </div>
                    <div>
                        <p className="text-gray-400 mb-1">Última actualización:</p>
                        <p className="font-semibold">{new Date(data.last_updated).toLocaleString('es-CO')}</p>
                    </div>
                    <div>
                        <p className="text-gray-400 mb-1">Período de datos:</p>
                        <p className="font-semibold">2016 - 2025</p>
                    </div>
                    <div>
                        <p className="text-gray-400 mb-1">Columnas disponibles:</p>
                        <p className="font-semibold">{data.columns.length} campos</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
