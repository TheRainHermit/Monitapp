'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface VaccineData {
    total_vaccinations: number;
    vaccine_distribution: {
        types: string[];
        counts: number[];
    };
    monthly_trend: any;
    columns: string[];
    last_updated: string;
}

export default function VaccinesPage() {
    const [data, setData] = useState<VaccineData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetch('/api/covid_vaccines')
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

    const vaccineChartData = data.vaccine_distribution.types.map((type, index) => ({
        vacuna: type.charAt(0).toUpperCase() + type.slice(1),
        cantidad: data.vaccine_distribution.counts[index]
    }));

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-8 fade-in">
                <h1 className="text-4xl font-bold mb-4">
                    <span className="gradient-text">💉 Vacunas COVID-19</span>
                </h1>
                <p className="text-gray-400">
                    Registros de aplicación de vacunas para COVID-19 en Santiago de Cali
                </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="stat-card">
                    <h3 className="text-gray-400 text-sm mb-2">Total de Vacunas Aplicadas</h3>
                    <p className="text-4xl font-bold text-pink-400">{data.total_vaccinations.toLocaleString()}</p>
                    <span className="badge badge-success mt-2">Todas las marcas</span>
                </div>

                <div className="stat-card secondary">
                    <h3 className="text-gray-400 text-sm mb-2">Tipos de Vacunas</h3>
                    <p className="text-4xl font-bold text-purple-400">{data.vaccine_distribution.types.length}</p>
                    <span className="badge badge-success mt-2">Marcas disponibles</span>
                </div>

                <div className="stat-card tertiary">
                    <h3 className="text-gray-400 text-sm mb-2">Fuente</h3>
                    <p className="text-lg font-bold text-cyan-400">Secretaría de Salud</p>
                    <span className="badge badge-success mt-2">Actualización semanal</span>
                </div>
            </div>

            <div className="chart-container mb-8">
                <h2 className="text-2xl font-bold mb-6">📊 Distribución por Tipo de Vacuna</h2>
                <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={vaccineChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
                        <XAxis dataKey="vacuna" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid #2a2a3e', borderRadius: '8px' }}
                            labelStyle={{ color: '#fff' }}
                        />
                        <Legend />
                        <Bar dataKey="cantidad" fill="#ec4899" radius={[8, 8, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
                {vaccineChartData.map((vaccine, index) => (
                    <div key={index} className="card">
                        <h3 className="text-xl font-bold mb-2">{vaccine.vacuna}</h3>
                        <p className="text-3xl font-bold text-pink-400">{vaccine.cantidad.toLocaleString()}</p>
                        <p className="text-sm text-gray-400 mt-2">
                            {((vaccine.cantidad / data.total_vaccinations) * 100).toFixed(1)}% del total
                        </p>
                    </div>
                ))}
            </div>

            <div className="card">
                <h2 className="text-xl font-bold mb-4">ℹ️ Información del Dataset</h2>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-gray-400 mb-1">Fuente:</p>
                        <p className="font-semibold">Secretaría de Salud Pública de Cali</p>
                    </div>
                    <div>
                        <p className="text-gray-400 mb-1">Última actualización:</p>
                        <p className="font-semibold">{new Date(data.last_updated).toLocaleString('es-CO')}</p>
                    </div>
                    <div>
                        <p className="text-gray-400 mb-1">Vacunas incluidas:</p>
                        <p className="font-semibold">Sinovac, Pfizer, Astrazeneca, Janssen</p>
                    </div>
                    <div>
                        <p className="text-gray-400 mb-1">Frecuencia de actualización:</p>
                        <p className="font-semibold">Semanal</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
