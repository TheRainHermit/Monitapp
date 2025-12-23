import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cali Data Monitor | Datos Abiertos de Cali",
  description: "Dashboard interactivo para visualizar datos abiertos de la ciudad de Santiago de Cali, Colombia. Incluye datos de tránsito, salud, medio ambiente y seguridad.",
  keywords: ["Cali", "datos abiertos", "open data", "Colombia", "dashboard", "visualización de datos"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <nav className="glass-effect sticky top-0 z-50 border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg"></div>
                <span className="text-xl font-bold gradient-text">Cali Data Monitor</span>
              </Link>
              
              <div className="hidden md:flex space-x-6">
                <Link href="/" className="text-gray-300 hover:text-white transition-colors">
                  Dashboard
                </Link>
                <Link href="/traffic" className="text-gray-300 hover:text-white transition-colors">
                  Tránsito
                </Link>
                <Link href="/vaccines" className="text-gray-300 hover:text-white transition-colors">
                  Vacunas
                </Link>
                <Link href="/air-quality" className="text-gray-300 hover:text-white transition-colors">
                  Calidad del Aire
                </Link>
                <Link href="/security" className="text-gray-300 hover:text-white transition-colors">
                  Seguridad
                </Link>
              </div>
            </div>
          </div>
        </nav>
        
        <main className="min-h-screen">
          {children}
        </main>
        
        <footer className="border-t border-gray-800 mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center text-gray-400">
              <p className="mb-2">Datos obtenidos de <a href="https://datos.cali.gov.co" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300">Datos Abiertos Cali</a></p>
              <p className="text-sm">© 2025 Cali Data Monitor. Proyecto de código abierto.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
