
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UsuarioStorage } from '../../../data/storage';

interface HeaderProps {
  usuario: any;
}

export default function Header({ usuario }: HeaderProps) {
  const [mostrarPerfil, setMostrarPerfil] = useState(false);
  const [usuarioCompleto, setUsuarioCompleto] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Sincronizar con la información real del usuario desde el storage
    if (usuario?.id) {
      const usuarioActualizado = UsuarioStorage.obtenerPorId(usuario.id);
      if (usuarioActualizado) {
        setUsuarioCompleto(usuarioActualizado);
        // Actualizar también el localStorage con la información más reciente
        localStorage.setItem('usuario_actual', JSON.stringify(usuarioActualizado));
      }
    }
  }, [usuario]);

  const cerrarSesion = () => {
    localStorage.removeItem('usuario_actual');
    navigate('/login');
  };

  const usuarioMostrar = usuarioCompleto || usuario;

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <i className="ri-ticket-line text-white text-xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Sistema de Tickets VVC</h1>
              <p className="text-sm text-gray-600">Portal de solicitudes técnicas</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Información del usuario */}
            <div className="relative">
              <button
                onClick={() => setMostrarPerfil(!mostrarPerfil)}
                className="flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <i className="ri-user-line text-green-600"></i>
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900">{usuarioMostrar?.nombre || 'Usuario'}</p>
                  <p className="text-xs text-gray-600">{usuarioMostrar?.area || usuarioMostrar?.departamento || 'Área no definida'}</p>
                </div>
                <i className="ri-arrow-down-s-line text-gray-400"></i>
              </button>

              {mostrarPerfil && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <div className="p-4 border-b border-gray-100">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                        <i className="ri-user-line text-green-600 text-lg"></i>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-900">{usuarioMostrar?.nombre || 'Usuario'}</p>
                        <p className="text-xs text-gray-600">{usuarioMostrar?.email || 'Email no disponible'}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-gray-500">
                        <i className="ri-building-line mr-1"></i>
                        <strong>Área:</strong> {usuarioMostrar?.area || usuarioMostrar?.departamento || 'No definida'}
                      </p>
                      <p className="text-xs text-gray-500">
                        <i className="ri-shield-user-line mr-1"></i>
                        <strong>Rol:</strong> {usuarioMostrar?.rol ? usuarioMostrar.rol.charAt(0).toUpperCase() + usuarioMostrar.rol.slice(1) : 'No definido'}
                      </p>
                      {usuarioMostrar?.especialidad && (
                        <p className="text-xs text-gray-500">
                          <i className="ri-tools-line mr-1"></i>
                          <strong>Especialidad:</strong> {usuarioMostrar.especialidad}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={cerrarSesion}
                      className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md cursor-pointer flex items-center"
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
