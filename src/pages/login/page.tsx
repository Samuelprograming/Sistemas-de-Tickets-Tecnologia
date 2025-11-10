
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Usuario {
  id: string;
  email: string;
  password: string;
  nombre: string;
  rol: 'administrador' | 'tecnico' | 'solicitante';
  area?: string;
  especialidad?: string;
  departamento?: string;
  avatar: string;
  activo: boolean;
  fecha_creacion: string;
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simular delay de autenticación
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Obtener usuarios del localStorage
    const usuariosGuardados = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]');
    
    // Verificar si es el primer acceso (crear administrador por defecto)
    if (usuariosGuardados.length === 0) {
      const adminPorDefecto: Usuario = {
        id: 'admin_001',
        email: 'admin@vvc.com',
        password: 'admin123',
        nombre: 'Administrador del Sistema',
        rol: 'administrador',
        avatar: 'https://readdy.ai/api/search-image?query=professional%20business%20administrator%20man%20in%20suit%20confident%20corporate%20executive%20portrait%20clean%20background&width=100&height=100&seq=admin1&orientation=squarish',
        activo: true,
        fecha_creacion: new Date().toISOString()
      };
      
      usuariosGuardados.push(adminPorDefecto);
      localStorage.setItem('usuarios_sistema', JSON.stringify(usuariosGuardados));
    }

    const usuario = usuariosGuardados.find((u: Usuario) => 
      u.email === email && u.password === password && u.activo
    );

    if (usuario) {
      // Limpiar datos previos
      localStorage.removeItem('usuario_actual');
      
      // Guardar usuario actual
      localStorage.setItem('usuario_actual', JSON.stringify(usuario));
      
      // Redirigir según rol
      switch (usuario.rol) {
        case 'administrador':
          navigate('/admin', { replace: true });
          break;
        case 'tecnico':
          navigate('/soporte', { replace: true });
          break;
        case 'solicitante':
          navigate('/tickets', { replace: true });
          break;
        default:
          setError('Rol de usuario no válido');
      }
    } else {
      setError('Credenciales incorrectas o usuario inactivo');
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-ticket-line text-2xl text-white"></i>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Sistema de Tickets VVC</h1>
            <p className="text-gray-600">Ingresa a tu cuenta para continuar</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Correo Electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="usuario@vvc.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="••••••••"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <i className="ri-loader-4-line animate-spin mr-2"></i>
                  Iniciando sesión...
                </span>
              ) : (
                'Iniciar Sesión'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
