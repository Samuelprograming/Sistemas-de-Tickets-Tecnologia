
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();

  useEffect(() => {
    // Limpiar cualquier estado previo y redirigir al login
    localStorage.clear();
    navigate('/login', { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center">
        <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="ri-ticket-line text-2xl text-white"></i>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Sistema de Tickets VVC</h1>
        <p className="text-gray-600 mb-4">Redirigiendo al sistema...</p>
        <i className="ri-loader-4-line animate-spin text-2xl text-blue-600"></i>
      </div>
    </div>
  );
}
