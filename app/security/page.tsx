'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface SecurityData {
    total_homicides: number;
    yearly_trend: {
        years: number[];
        counts: number[];
    };
    day_of_week_distribution: {
        days: string[];
        counts: number[];
    };
    monthly_distribution: {
        months: string[];
        counts: number[];
    };
    zone_distribution: {
        zones: string[];
        counts: number[];
    };
    columns: string[];
    data_range: string;
    last_updated: string;
}

export default function SecurityPage() {
    const [data, setData] = useState<SecurityData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetch('/api/security')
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
        homicidios: data.yearly_trend.counts[index]
    }));

    const dayChartData = data.day_of_week_distribution.days.map((day, index) => ({
        día: day,
        cantidad: data.day_of_week_distribution.counts[index]
    }));

    const monthlyChartData = data.monthly_distribution.months.map((month, index) => ({
        mes: month,
        cantidad: data.monthly_distribution.counts[index]
    }));

    const zoneChartData = data.zone_distribution.zones.map((zone, index) => ({
        zona: zone,
        cantidad: data.zone_distribution.counts[index]
    }));

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-8 fade-in">
                <h1 className="text-4xl font-bold mb-4">
                    <span className="gradient-text">🛡️ Seguridad - Homicidios</span>
                </h1>
                <p className="text-gray-400">
                    Análisis de homicidios comunes en Santiago de Cali ({data.data_range})
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="stat-card">
                    <h3 className="text-gray-400 text-sm mb-2">Total de Homicidios</h3>
                    <p className="text-4xl font-bold text-emerald-400">{data.total_homicides.toLocaleString()}</p>
                    <span className="badge badge-warning mt-2">{data.data_range}</span>
                </div>

                <div className="stat-card secondary">
                    <h3 className="text-gray-400 text-sm mb-2">Años de Datos</h3>
                    <p className="text-4xl font-bold text-teal-400">{data.yearly_trend.years.length}</p>
                    <span className="badge badge-success mt-2">Serie histórica</span>
                </div>

                <div className="stat-card tertiary">
                    <h3 className="text-gray-400 text-sm mb-2">Promedio Anual</h3>
                    <p className="text-4xl font-bold text-cyan-400">
                        {Math.round(data.total_homicides / data.yearly_trend.years.length)}
                    </p>
                    <span className="badge badge-success mt-2">Casos/año</span>
                </div>
            </div>

            <div className="chart-container mb-8">
                <h2 className="text-2xl font-bold mb-6">📈 Tendencia Anual de Homicidios</h2>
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
                            dataKey="homicidios"
                            stroke="#10b981"
                            strokeWidth={3}
                            dot={{ fill: '#10b981', r: 4 }}
                            activeDot={{ r: 7 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
                {dayChartData.length > 0 && (
                    <div className="chart-container">
                        <h2 className="text-xl font-bold mb-4">📅 Distribución por Día de la Semana</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={dayChartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                                <XAxis dataKey="día" stroke="#9ca3af" />
                                <YAxis stroke="#9ca3af" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid #2a2a3e', borderRadius: '8px' }}
                                />
                                <Bar dataKey="cantidad" fill="#14b8a6" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {monthlyChartData.length > 0 && (
                    <div className="chart-container">
                        <h2 className="text-xl font-bold mb-4">📊 Distribución por Mes</h2>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={monthlyChartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                                <XAxis dataKey="mes" stroke="#9ca3af" />
                                <YAxis stroke="#9ca3af" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid #2a2a3e', borderRadius: '8px' }}
                                />
                                <Bar dataKey="cantidad" fill="#06b6d4" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>

            {zoneChartData.length > 0 && (
                <div className="chart-container mb-8">
                    <h2 className="text-2xl font-bold mb-6">🗺️ Top 10 Zonas con Más Incidentes</h2>
                    <ResponsiveContainer width="100%" height={400}>
                        <BarChart data={zoneChartData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                            <XAxis type="number" stroke="#9ca3af" />
                            <YAxis dataKey="zona" type="category" stroke="#9ca3af" width={150} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid #2a2a3e', borderRadius: '8px' }}
                            />
                            <Bar dataKey="cantidad" fill="#8b5cf6" radius={[0, 8, 8, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}

            <div className="card">
                <h2 className="text-xl font-bold mb-4">ℹ️ Información del Dataset</h2>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-gray-400 mb-1">Fuente:</p>
                        <p className="font-semibold">Secretaría de Seguridad y Justicia - Observatorio Social</p>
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
                        <p className="text-gray-400 mb-1">Tipo de datos:</p>
                        <p className="font-semibold">Homicidios comunes según día de ocurrencia</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
