
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import NotificationBell from '../../../components/feature/NotificationBell';

interface SoporteHeaderProps {
  usuario: any;
}

export default function SoporteHeader({ usuario }: SoporteHeaderProps) {
  const [mostrarPerfil, setMostrarPerfil] = useState(false);
  const navigate = useNavigate();

  const cerrarSesion = () => {
    localStorage.removeItem('usuario_actual');
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <i className="ri-tools-line text-white text-xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Panel de Soporte Técnico</h1>
              <p className="text-sm text-gray-600">Gestión de incidencias y tickets</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Campanita de notificaciones */}
            <NotificationBell usuarioRol={usuario?.rol || 'tecnico'} />

            {/* Información del usuario */}
            <div className="relative">
              <button
                onClick={() => setMostrarPerfil(!mostrarPerfil)}
                className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <i className="ri-user-line text-blue-600"></i>
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900">{usuario?.nombre}</p>
                  <p className="text-xs text-gray-600">Técnico de Soporte</p>
                </div>
                <i className="ri-arrow-down-s-line text-gray-400"></i>
              </button>

              {mostrarPerfil && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <div className="p-3 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">{usuario?.nombre}</p>
                    <p className="text-xs text-gray-600">{usuario?.email}</p>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={cerrarSesion}
                      className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                    >
                      <i className="ri-logout-box-line mr-2"></i>
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Overlay para cerrar dropdown */}
      {mostrarPerfil && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setMostrarPerfil(false)}
        ></div>
      )}
    </header>
  );
}