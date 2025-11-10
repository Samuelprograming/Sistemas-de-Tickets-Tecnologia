
import { useState, useEffect } from 'react';
import AdminHeader from './components/AdminHeader';
import EstadisticasAdmin from './components/EstadisticasAdmin';
import GestionUsuarios from './components/GestionUsuarios';
import GestionHorarios from './components/GestionHorarios';
import ConfiguracionSistema from './components/ConfiguracionSistema';
import ReportesAvanzados from './components/ReportesAvanzados';
import AsignacionTickets from './components/AsignacionTickets';
import RedistribucionTickets from './components/RedistribucionTickets';
import GestionTareas from './components/GestionTareas';

export default function AdminPage() {
  const [seccionActiva, setSeccionActiva] = useState('dashboard');
  const [usuario, setUsuario] = useState(null);
  const [mostrarSidebar, setMostrarSidebar] = useState(false);
  const [mostrarModalCrearUsuario, setMostrarModalCrearUsuario] = useState(false);
  const [mostrarModalBackup, setMostrarModalBackup] = useState(false);
  const [mostrarModalExportar, setMostrarModalExportar] = useState(false);

  useEffect(() => {
    // Obtener datos del usuario logueado desde usuario_actual
    const usuarioLogueado = localStorage.getItem('usuario_actual');
    if (usuarioLogueado) {
      try {
        const usuarioData = JSON.parse(usuarioLogueado);
        setUsuario(usuarioData);
      } catch (error) {
        console.error('Error al parsear usuario:', error);
        // Fallback al método anterior
        const usuarioAlterno = localStorage.getItem('usuarioLogueado');
        if (usuarioAlterno) {
          setUsuario(JSON.parse(usuarioAlterno));
        }
      }
    }
  }, []);

  const menuItems = [
    { 
      id: 'dashboard', 
      nombre: 'Dashboard', 
      icono: 'ri-dashboard-line',
      onClick: () => setSeccionActiva('dashboard')
    },
    { 
      id: 'usuarios', 
      nombre: 'Gestión de Usuarios', 
      icono: 'ri-user-settings-line',
      onClick: () => setSeccionActiva('usuarios')
    },
    { 
      id: 'tareas', 
      nombre: 'Gestión de Tareas', 
      icono: 'ri-task-line',
      onClick: () => setSeccionActiva('tareas')
    },
    { 
      id: 'horarios', 
      nombre: 'Horarios y Turnos', 
      icono: 'ri-calendar-line',
      onClick: () => setSeccionActiva('horarios')
    },
    { 
      id: 'reportes', 
      nombre: 'Reportes Avanzados', 
      icono: 'ri-bar-chart-line',
      onClick: () => setSeccionActiva('reportes')
    },
    { 
      id: 'configuracion', 
      nombre: 'Configuración del Sistema', 
      icono: 'ri-settings-line',
      onClick: () => setSeccionActiva('configuracion')
    },
    {
      id: 'asignacion',
      nombre: 'Asignar Técnicos',
      icono: 'ri-user-add-line',
      onClick: () => setSeccionActiva('asignacion')
    },
    {
      id: 'redistribucion',
      nombre: 'Redistribuir Tickets',
      icono: 'ri-shuffle-line',
      onClick: () => setSeccionActiva('redistribucion')
    }
  ];

  const renderSeccion = () => {
    switch (seccionActiva) {
      case 'dashboard':
        return (
          <EstadisticasAdmin 
            onMostrarAsignacion={() => setSeccionActiva('asignacion')}
            onMostrarRedistribucion={() => setSeccionActiva('redistribucion')}
            onMostrarCrearUsuario={() => setMostrarModalCrearUsuario(true)}
            onMostrarExportar={() => setMostrarModalExportar(true)}
            onMostrarBackup={() => setMostrarModalBackup(true)}
          />
        );
      case 'usuarios':
        return <GestionUsuarios />;
      case 'tareas':
        return <GestionTareas />;
      case 'horarios':
        return <GestionHorarios />;
      case 'configuracion':
        return <ConfiguracionSistema />;
      case 'reportes':
        return <ReportesAvanzados />;
      case 'asignacion':
        return <AsignacionTickets onVolver={() => setSeccionActiva('dashboard')} />;
      case 'redistribucion':
        return <RedistribucionTickets onVolver={() => setSeccionActiva('dashboard')} />;
      default:
        return <EstadisticasAdmin />;
    }
  };

  const crearUsuario = () => {
    console.log('Creando nuevo usuario...');
    setMostrarModalCrearUsuario(false);
    // Aquí iría la lógica para crear usuario
  };

  const exportarReportes = () => {
    console.log('Exportando reportes...');
    setMostrarModalExportar(false);
    // Aquí iría la lógica para exportar reportes
  };

  const realizarBackup = () => {
    console.log('Realizando backup de la base de datos...');
    setMostrarModalBackup(false);
    // Aquí iría la lógica para realizar backup
  };

  if (!usuario) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando panel de administración...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${mostrarSidebar ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <i className="ri-shield-user-line text-white"></i>
            </div>
            <span className="text-lg font-semibold text-gray-900">Admin Panel</span>
          </div>
          <button
            onClick={() => setMostrarSidebar(false)}
            className="lg:hidden text-gray-400 hover:text-gray-600 cursor-pointer"
          >
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>

        <nav className="mt-6 px-3">
          <div className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={item.onClick}
                className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg cursor-pointer whitespace-nowrap ${
                  seccionActiva === item.id
                    ? 'bg-blue-100 text-blue-770'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <i className={`${item.icono} mr-3`}></i>
                {item.nombre}
              </button>
            ))}
          </div>
        </nav>
      </div>

      {/* Overlay para móvil */}
      {mostrarSidebar && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMostrarSidebar(false)}
        ></div>
      )}

      {/* Contenido principal */}
      <div className="flex-1 lg:ml-0">
        <AdminHeader 
          usuario={usuario}
          seccionActiva={seccionActiva} 
          onCambiarSeccion={setSeccionActiva}
          onToggleSidebar={() => setMostrarSidebar(true)}
        />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {renderSeccion()}
        </main>
      </div>

      {/* Modal Crear Usuario */}
      {mostrarModalCrearUsuario && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Crear Nuevo Usuario</h3>
              <button
                onClick={() => setMostrarModalCrearUsuario(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Nombre completo"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="email"
                placeholder="Correo electrónico"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Área de trabajo"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8">
                <option>Seleccionar rol</option>
                <option>Solicitante</option>
                <option>Técnico</option>
                <option>Administrador</option>
              </select>
              <input
                type="text"
                placeholder="Cédula"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setMostrarModalCrearUsuario(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer whitespace-nowrap"
              >
                Cancelar
              </button>
              <button
                onClick={crearUsuario}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer whitespace-nowrap"
              >
                Crear Usuario
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Exportar Reportes */}
      {mostrarModalExportar && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Exportar Reportes</h3>
              <button
                onClick={() => setMostrarModalExportar(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de reporte</label>
                <select className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8">
                  <option>Reporte de tickets</option>
                  <option>Reporte de usuarios</option>
                  <option>Reporte de rendimiento</option>
                  <option>Reporte completo</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Formato</label>
                <select className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8">
                  <option>PDF</option>
                  <option>Excel</option>
                  <option>CSV</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Período</label>
                <select className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8">
                  <option>Última semana</option>
                  <option>Último mes</option>
                  <option>Últimos 3 meses</option>
                  <option>Personalizado</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setMostrarModalExportar(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer whitespace-nowrap"
              >
                Cancelar
              </button>
              <button
                onClick={exportarReportes}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 cursor-pointer whitespace-nowrap"
              >
                Exportar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Backup */}
      {mostrarModalBackup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Backup Base de Datos</h3>
              <button
                onClick={() => setMostrarModalBackup(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <div className="space-y-4">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <i className="ri-alert-line text-yellow-600 mt-0.5"></i>
                  <div>
                    <h4 className="font-medium text-yellow-900 text-sm">Importante</h4>
                    <p className="text-yellow-700 text-sm mt-1">
                      El backup incluirá todos los datos del sistema. Este proceso puede tomar varios minutos.
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de backup</label>
                <select className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8">
                  <option>Backup completo</option>
                  <option>Solo tickets</option>
                  <option>Solo usuarios</option>
                  <option>Solo configuraciones</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setMostrarModalBackup(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer whitespace-nowrap"
              >
                Cancelar
              </button>
              <button
                onClick={realizarBackup}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 cursor-pointer whitespace-nowrap"
              >
                Iniciar Backup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
