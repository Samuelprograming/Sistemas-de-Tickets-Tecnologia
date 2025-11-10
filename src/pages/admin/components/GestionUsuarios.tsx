
import { useState, useEffect } from 'react';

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

export default function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<Usuario | null>(null);
  const [filtroRol, setFiltroRol] = useState<string>('todos');
  const [busqueda, setBusqueda] = useState('');

  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 'solicitante' as 'administrador' | 'tecnico' | 'solicitante',
    area: '',
    especialidad: '',
    departamento: ''
  });

  const areas = [
    'Formadores',
    'Analistas de Calidad', 
    'Coordinadores',
    'Jefes de Operación',
    'Recursos Humanos',
    'Gerentes'
  ];

  const especialidades = [
    'Hardware',
    'Software',
    'Redes',
    'Sistemas',
    'Base de Datos'
  ];

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = () => {
    const usuariosGuardados = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]');
    setUsuarios(usuariosGuardados);
  };

  const generarAvatar = (rol: string, nombre: string) => {
    const seed = nombre.toLowerCase().replace(/\s+/g, '');
    if (rol === 'administrador') {
      return `https://readdy.ai/api/search-image?query=professional%20business%20administrator%20person%20in%20suit%20confident%20corporate%20executive%20portrait%20clean%20background&width=100&height=100&seq=${seed}&orientation=squarish`;
    } else if (rol === 'tecnico') {
      return `https://readdy.ai/api/search-image?query=friendly%20technical%20support%20specialist%20person%20with%20headset%20professional%20IT%20technician%20portrait%20clean%20background&width=100&height=100&seq=${seed}&orientation=squarish`;
    } else {
      return `https://readdy.ai/api/search-image?query=professional%20business%20person%20office%20worker%20friendly%20employee%20portrait%20clean%20background&width=100&height=100&seq=${seed}&orientation=squarish`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const usuariosActuales = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]');
    
    if (usuarioEditando) {
      // Editar usuario existente
      const usuariosActualizados = usuariosActuales.map((u: Usuario) => 
        u.id === usuarioEditando.id 
          ? {
              ...u,
              nombre: formData.nombre,
              email: formData.email,
              password: formData.password,
              rol: formData.rol,
              area: formData.area,
              especialidad: formData.especialidad,
              departamento: formData.departamento,
              avatar: generarAvatar(formData.rol, formData.nombre)
            }
          : u
      );
      
      localStorage.setItem('usuarios_sistema', JSON.stringify(usuariosActualizados));
      setUsuarios(usuariosActualizados);
    } else {
      // Crear nuevo usuario
      const nuevoUsuario: Usuario = {
        id: `user_${Date.now()}`,
        nombre: formData.nombre,
        email: formData.email,
        password: formData.password,
        rol: formData.rol,
        area: formData.area,
        especialidad: formData.especialidad,
        departamento: formData.departamento,
        avatar: generarAvatar(formData.rol, formData.nombre),
        activo: true,
        fecha_creacion: new Date().toISOString()
      };
      
      usuariosActuales.push(nuevoUsuario);
      localStorage.setItem('usuarios_sistema', JSON.stringify(usuariosActuales));
      setUsuarios(usuariosActuales);
    }
    
    // Limpiar formulario
    setFormData({
      nombre: '',
      email: '',
      password: '',
      rol: 'solicitante',
      area: '',
      especialidad: '',
      departamento: ''
    });
    setMostrarFormulario(false);
    setUsuarioEditando(null);
  };

  const editarUsuario = (usuario: Usuario) => {
    setUsuarioEditando(usuario);
    setFormData({
      nombre: usuario.nombre,
      email: usuario.email,
      password: usuario.password,
      rol: usuario.rol,
      area: usuario.area || '',
      especialidad: usuario.especialidad || '',
      departamento: usuario.departamento || ''
    });
    setMostrarFormulario(true);
  };

  const toggleEstadoUsuario = (id: string) => {
    const usuariosActuales = JSON.parse(localStorage.getItem('usuarios_sistema') || '[]');
    const usuariosActualizados = usuariosActuales.map((u: Usuario) => 
      u.id === id ? { ...u, activo: !u.activo } : u
    );
    
    localStorage.setItem('usuarios_sistema', JSON.stringify(usuariosActualizados));
    setUsuarios(usuariosActualizados);
  };

  const usuariosFiltrados = usuarios.filter(usuario => {
    const coincideBusqueda = usuario.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
                            usuario.email.toLowerCase().includes(busqueda.toLowerCase());
    const coincideRol = filtroRol === 'todos' || usuario.rol === filtroRol;
    
    return coincideBusqueda && coincideRol;
  });

  const cancelarEdicion = () => {
    setMostrarFormulario(false);
    setUsuarioEditando(null);
    setFormData({
      nombre: '',
      email: '',
      password: '',
      rol: 'solicitante',
      area: '',
      especialidad: '',
      departamento: ''
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Usuarios</h2>
          <p className="text-gray-600">Administra los usuarios del sistema</p>
        </div>
        <button
          onClick={() => setMostrarFormulario(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center whitespace-nowrap cursor-pointer"
        >
          <i className="ri-user-add-line mr-2"></i>
          Nuevo Usuario
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Buscar Usuario
            </label>
            <div className="relative">
              <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                placeholder="Buscar por nombre o email..."
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filtrar por Rol
            </label>
            <div className="relative">
              <select
                value={filtroRol}
                onChange={(e) => setFiltroRol(e.target.value)}
                className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none"
              >
                <option value="todos">Todos los roles</option>
                <option value="administrador">Administradores</option>
                <option value="tecnico">Técnicos</option>
                <option value="solicitante">Solicitantes</option>
              </select>
              <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Formulario de Usuario */}
      {mostrarFormulario && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {usuarioEditando ? 'Editar Usuario' : 'Nuevo Usuario'}
            </h3>
            <button
              onClick={cancelarEdicion}
              className="text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contraseña *
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rol *
                </label>
                <div className="relative">
                  <select
                    value={formData.rol}
                    onChange={(e) => setFormData({...formData, rol: e.target.value as any})}
                    className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none"
                    required
                  >
                    <option value="solicitante">Solicitante</option>
                    <option value="tecnico">Técnico</option>
                    <option value="administrador">Administrador</option>
                  </select>
                  <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
                </div>
              </div>
              
              {formData.rol === 'solicitante' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Área
                    </label>
                    <div className="relative">
                      <select
                        value={formData.area}
                        onChange={(e) => setFormData({...formData, area: e.target.value})}
                        className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none"
                      >
                        <option value="">Seleccionar área</option>
                        {areas.map(area => (
                          <option key={area} value={area}>{area}</option>
                        ))}
                      </select>
                      <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Departamento
                    </label>
                    <input
                      type="text"
                      value={formData.departamento}
                      onChange={(e) => setFormData({...formData, departamento: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                </>
              )}
              
              {formData.rol === 'tecnico' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Especialidad
                  </label>
                  <div className="relative">
                    <select
                      value={formData.especialidad}
                      onChange={(e) => setFormData({...formData, especialidad: e.target.value})}
                      className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none"
                    >
                      <option value="">Seleccionar especialidad</option>
                      {especialidades.map(esp => (
                        <option key={esp} value={esp}>{esp}</option>
                      ))}
                    </select>
                    <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={cancelarEdicion}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors whitespace-nowrap cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                {usuarioEditando ? 'Actualizar' : 'Crear'} Usuario
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Usuarios */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Usuarios Registrados ({usuariosFiltrados.length})
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Usuario
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rol
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Información Adicional
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {usuariosFiltrados.map((usuario) => (
                <tr key={usuario.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img
                        src={usuario.avatar}
                        alt={usuario.nombre}
                        className="w-10 h-10 rounded-full object-cover mr-3"
                      />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {usuario.nombre}
                        </div>
                        <div className="text-sm text-gray-500">
                          {usuario.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      usuario.rol === 'administrador' 
                        ? 'bg-purple-100 text-purple-800' 
                        : usuario.rol === 'tecnico'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {usuario.rol === 'administrador' && <i className="ri-admin-line mr-1"></i>}
                      {usuario.rol === 'tecnico' && <i className="ri-tools-line mr-1"></i>}
                      {usuario.rol === 'solicitante' && <i className="ri-user-line mr-1"></i>}
                      {usuario.rol.charAt(0).toUpperCase() + usuario.rol.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                    {usuario.area && <div>Área: {usuario.area}</div>}
                    {usuario.especialidad && <div>Especialidad: {usuario.especialidad}</div>}
                    {usuario.departamento && <div>Depto: {usuario.departamento}</div>}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      usuario.activo 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {usuario.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => editarUsuario(usuario)}
                      className="text-blue-600 hover:text-blue-900 cursor-pointer"
                    >
                      <i className="ri-edit-line"></i>
                    </button>
                    <button
                      onClick={() => toggleEstadoUsuario(usuario.id)}
                      className={`${
                        usuario.activo 
                          ? 'text-red-600 hover:text-red-900' 
                          : 'text-green-600 hover:text-green-900'
                      } cursor-pointer`}
                    >
                      <i className={usuario.activo ? 'ri-user-forbid-line' : 'ri-user-line'}></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {usuariosFiltrados.length === 0 && (
            <div className="text-center py-8">
              <i className="ri-user-line text-4xl text-gray-300 mb-2"></i>
              <p className="text-gray-500">No se encontraron usuarios</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
