
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface AdminHeaderProps {
  usuario: {
    nombre: string;
    email: string;
    rol: string;
  };
  seccionActiva?: string;
  onCambiarSeccion?: (seccion: string) => void;
  onToggleSidebar?: () => void;
}

export default function AdminHeader({ usuario, onToggleSidebar }: AdminHeaderProps) {
  const [mostrarNotificaciones, setMostrarNotificaciones] = useState(false);
  const [mostrarPerfil, setMostrarPerfil] = useState(false);
  const navigate = useNavigate();

  const cerrarSesion = () => {
    localStorage.removeItem('usuario_actual');
    navigate('/login');
  };

  const notificaciones = [
    {
      id: 1,
      tipo: 'ticket_critico',
      mensaje: 'Ticket de alta prioridad sin asignar',
      tiempo: '5 min',
      leida: false
    },
    {
      id: 2,
      tipo: 'sistema',
      mensaje: 'Backup de base de datos completado',
      tiempo: '1 hora',
      leida: true
    },
    {
      id: 3,
      tipo: 'usuario',
      mensaje: 'Nuevo usuario registrado',
      tiempo: '2 horas',
      leida: false
    }
  ];

  const notificacionesNoLeidas = notificaciones.filter(n => !n.leida).length;

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg cursor-pointer"
            >
              <i className="ri-menu-line text-xl"></i>
            </button>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <i className="ri-shield-user-line text-white"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Sistema de Tickets - Admin</h1>
              <p className="text-sm text-gray-600">Panel de administración y control</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Notificaciones */}
            <div className="relative">
              <button
                onClick={() => setMostrarNotificaciones(!mostrarNotificaciones)}
                className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg cursor-pointer"
              >
                <i className="ri-notification-line text-xl"></i>
                {notificacionesNoLeidas > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {notificacionesNoLeidas}
                  </span>
                )}
              </button>

              {mostrarNotificaciones && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <div className="p-4 border-b border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-900">Notificaciones</h3>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notificaciones.map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-3 border-b border-gray-100 hover:bg-gray-50 ${
                          !notif.leida ? 'bg-blue-50' : ''
                        }`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`w-2 h-2 rounded-full mt-2 ${
                            !notif.leida ? 'bg-blue-500' : 'bg-gray-300'
                          }`}></div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-900">{notif.mensaje}</p>
                            <p className="text-xs text-gray-500 mt-1">Hace {notif.tiempo}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-3 border-t border-gray-200">
                    <button className="text-sm text-blue-600 hover:text-blue-700 cursor-pointer">
                      Ver todas las notificaciones
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Perfil de usuario */}
            <div className="relative">
              <button
                onClick={() => setMostrarPerfil(!mostrarPerfil)}
                className="flex items-center space-x-3 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg cursor-pointer"
              >
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                  <i className="ri-user-line"></i>
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900">{usuario.nombre}</p>
                  <p className="text-xs text-gray-500">{usuario.rol}</p>
                </div>
                <i className="ri-arrow-down-s-line"></i>
              </button>

              {mostrarPerfil && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <div className="p-2">
                    <button 
                      onClick={cerrarSesion}
                      className="w-full flex items-center px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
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
    </header>
  );
}
