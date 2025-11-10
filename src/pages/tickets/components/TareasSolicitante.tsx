
import { useState, useEffect } from 'react';

interface Tarea {
  id: number;
  titulo: string;
  descripcion: string;
  tipo: 'diaria' | 'semanal' | 'mensual';
  asignadoA: string;
  fechaCreacion: string;
  fechaVencimiento: string;
  estado: 'pendiente' | 'en_progreso' | 'completada' | 'verificada';
  prioridad: 'baja' | 'media' | 'alta';
  creadoPor: string;
  notificacionesEnviadas: number;
  emailAsignado: string;
  rolAsignado: 'solicitante' | 'tecnico' | 'administrador';
  fechaCompletada?: string;
  fechaVerificada?: string;
  ultimaNotificacion?: string;
}

export default function TareasSolicitante() {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [tareaSeleccionada, setTareaSeleccionada] = useState<Tarea | null>(null);
  const [mostrarDetalle, setMostrarDetalle] = useState(false);

  // Obtener usuario actual
  const usuarioActual = JSON.parse(localStorage.getItem('usuario_actual') || '{}');

  useEffect(() => {
    cargarTareas();
    
    // Actualizar cada 15 segundos para sincronización en tiempo real
    const interval = setInterval(cargarTareas, 15000);
    return () => clearInterval(interval);
  }, []);

  const cargarTareas = () => {
    // Obtener tareas del localStorage con la estructura correcta
    const tareasGuardadas = JSON.parse(localStorage.getItem('tareas_sistema') || '[]');
    
    // Filtrar solo las tareas asignadas al solicitante actual por email
    const tareasDelSolicitante = tareasGuardadas.filter((tarea: Tarea) => 
      tarea.emailAsignado === usuarioActual.email && 
      tarea.rolAsignado === 'solicitante' &&
      tarea.estado !== 'verificada' // Solo tareas activas
    );
    
    setTareas(tareasDelSolicitante);
  };

  const actualizarEstadoTarea = (tareaId: number, nuevoEstado: 'pendiente' | 'en_progreso' | 'completada') => {
    const tareasGuardadas = JSON.parse(localStorage.getItem('tareas_sistema') || '[]');
    const fechaActual = new Date().toISOString().split('T')[0];
    
    const tareasActualizadas = tareasGuardadas.map((tarea: Tarea) => 
      tarea.id === tareaId ? { 
        ...tarea, 
        estado: nuevoEstado,
        fechaCompletada: nuevoEstado === 'completada' ? fechaActual : tarea.fechaCompletada
      } : tarea
    );
    
    localStorage.setItem('tareas_sistema', JSON.stringify(tareasActualizadas));
    cargarTareas();
    
    // Actualizar tarea seleccionada si está abierta
    if (tareaSeleccionada && tareaSeleccionada.id === tareaId) {
      setTareaSeleccionada({ 
        ...tareaSeleccionada, 
        estado: nuevoEstado,
        fechaCompletada: nuevoEstado === 'completada' ? fechaActual : tareaSeleccionada.fechaCompletada
      });
    }
  };

  const tareasFiltradas = tareas.filter(tarea => {
    const cumpleFiltroEstado = filtroEstado === 'todas' || tarea.estado === filtroEstado;
    const cumpleFiltroTipo = filtroTipo === 'todos' || tarea.tipo === filtroTipo;
    const cumpleBusqueda = tarea.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
                          tarea.descripcion.toLowerCase().includes(busqueda.toLowerCase());
    
    return cumpleFiltroEstado && cumpleFiltroTipo && cumpleBusqueda;
  });

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'pendiente': return 'bg-yellow-100 text-yellow-800';
      case 'en_progreso': return 'bg-blue-100 text-blue-800';
      case 'completada': return 'bg-green-100 text-green-800';
      case 'verificada': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPrioridadColor = (prioridad: string) => {
    switch (prioridad) {
      case 'alta': return 'bg-red-100 text-red-800';
      case 'media': return 'bg-yellow-100 text-yellow-800';
      case 'baja': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTipoIcon = (tipo: string) => {
    switch (tipo) {
      case 'diaria': return 'ri-calendar-line';
      case 'semanal': return 'ri-calendar-week-line';
      case 'mensual': return 'ri-calendar-month-line';
      default: return 'ri-task-line';
    }
  };

  const formatearEstado = (estado: string) => {
    switch (estado) {
      case 'pendiente': return 'Pendiente';
      case 'en_progreso': return 'En Progreso';
      case 'completada': return 'Completada';
      case 'verificada': return 'Verificada';
      default: return estado;
    }
  };

  const formatearTipo = (tipo: string) => {
    switch (tipo) {
      case 'diaria': return 'Diaria';
      case 'semanal': return 'Semanal';
      case 'mensual': return 'Mensual';
      default: return tipo;
    }
  };

  const esVencida = (fechaVencimiento: string) => {
    return new Date(fechaVencimiento) < new Date();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Mis Tareas Asignadas</h2>
          <p className="text-gray-600">Tareas asignadas específicamente para ti por el administrador</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <i className="ri-refresh-line"></i>
          <span>Actualización automática cada 15 segundos</span>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Buscar</label>
            <div className="relative">
              <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Título o descripción..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
            >
              <option value="todas">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="en_progreso">En Progreso</option>
              <option value="completada">Completada</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
            >
              <option value="todos">Todos los tipos</option>
              <option value="diaria">Diaria</option>
              <option value="semanal">Semanal</option>
              <option value="mensual">Mensual</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setFiltroEstado('todas');
                setFiltroTipo('todos');
                setBusqueda('');
              }}
              className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-refresh-line mr-2"></i>
              Limpiar filtros
            </button>
          </div>
        </div>
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Asignadas</p>
              <p className="text-2xl font-bold text-gray-900">{tareas.length}</p>
            </div>
            <i className="ri-task-line text-2xl text-blue-600"></i>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pendientes</p>
              <p className="text-2xl font-bold text-yellow-600">
                {tareas.filter(t => t.estado === 'pendiente').length}
              </p>
            </div>
            <i className="ri-time-line text-2xl text-yellow-600"></i>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">En Progreso</p>
              <p className="text-2xl font-bold text-blue-600">
                {tareas.filter(t => t.estado === 'en_progreso').length}
              </p>
            </div>
            <i className="ri-play-circle-line text-2xl text-blue-600"></i>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completadas</p>
              <p className="text-2xl font-bold text-green-600">
                {tareas.filter(t => t.estado === 'completada').length}
              </p>
            </div>
            <i className="ri-check-circle-line text-2xl text-green-600"></i>
          </div>
        </div>
      </div>

      {/* Lista de tareas */}
      {tareasFiltradas.length === 0 ? (
        <div className="bg-white rounded-lg p-8 text-center border border-gray-200">
          <i className="ri-task-line text-4xl text-gray-400 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hay tareas asignadas</h3>
          <p className="text-gray-600">
            {tareas.length === 0 
              ? 'Aún no tienes tareas asignadas. Las nuevas tareas aparecerán aquí automáticamente cuando el administrador te las asigne.'
              : 'No se encontraron tareas con los filtros aplicados.'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {tareasFiltradas.map((tarea) => (
            <div
              key={tarea.id}
              className={`bg-white rounded-lg p-6 shadow-sm border cursor-pointer hover:shadow-md transition-shadow ${
                esVencida(tarea.fechaVencimiento) && tarea.estado !== 'completada' 
                  ? 'border-red-300 bg-red-50' 
                  : 'border-gray-200'
              }`}
              onClick={() => {
                setTareaSeleccionada(tarea);
                setMostrarDetalle(true);
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <i className={`${getTipoIcon(tarea.tipo)} text-blue-600`}></i>
                  <span className="text-sm text-gray-600">{formatearTipo(tarea.tipo)}</span>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPrioridadColor(tarea.prioridad)}`}>
                  {tarea.prioridad.charAt(0).toUpperCase() + tarea.prioridad.slice(1)}
                </span>
              </div>

              <h3 className="font-semibold text-gray-900 mb-2">{tarea.titulo}</h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-3">{tarea.descripcion}</p>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoColor(tarea.estado)}`}>
                    {formatearEstado(tarea.estado)}
                  </span>
                  <span className="text-xs text-gray-500">
                    <i className="ri-mail-line mr-1"></i>
                    {tarea.notificacionesEnviadas} notificaciones
                  </span>
                </div>

                <div className="text-xs text-gray-500 space-y-1">
                  <div>Vence: {new Date(tarea.fechaVencimiento).toLocaleDateString('es-CO')}</div>
                  <div>Creada: {new Date(tarea.fechaCreacion).toLocaleDateString('es-CO')}</div>
                  {tarea.fechaCompletada && (
                    <div className="text-green-600">Completada: {new Date(tarea.fechaCompletada).toLocaleDateString('es-CO')}</div>
                  )}
                </div>

                {esVencida(tarea.fechaVencimiento) && tarea.estado !== 'completada' && (
                  <div className="flex items-center text-red-600 text-xs">
                    <i className="ri-alarm-warning-line mr-1"></i>
                    Tarea vencida
                  </div>
                )}
              </div>

              {/* Botones de acción rápida */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex space-x-2">
                  {tarea.estado === 'pendiente' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        actualizarEstadoTarea(tarea.id, 'en_progreso');
                      }}
                      className="flex-1 px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-play-line mr-1"></i>
                      Iniciar
                    </button>
                  )}
                  {tarea.estado === 'en_progreso' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        actualizarEstadoTarea(tarea.id, 'completada');
                      }}
                      className="flex-1 px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-check-line mr-1"></i>
                      Completar
                    </button>
                  )}
                  {tarea.estado === 'completada' && (
                    <span className="flex-1 px-3 py-1 bg-green-100 text-green-800 text-xs rounded text-center">
                      <i className="ri-check-double-line mr-1"></i>
                      Esperando verificación
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de detalle de tarea */}
      {mostrarDetalle && tareaSeleccionada && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Detalle de la Tarea</h2>
                <button
                  onClick={() => setMostrarDetalle(false)}
                  className="text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{tareaSeleccionada.titulo}</h3>
                <p className="text-gray-700">{tareaSeleccionada.descripcion}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                  <div className="flex items-center space-x-2">
                    <i className={getTipoIcon(tareaSeleccionada.tipo)}></i>
                    <span>{formatearTipo(tareaSeleccionada.tipo)}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getPrioridadColor(tareaSeleccionada.prioridad)}`}>
                    {tareaSeleccionada.prioridad.charAt(0).toUpperCase() + tareaSeleccionada.prioridad.slice(1)}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getEstadoColor(tareaSeleccionada.estado)}`}>
                    {formatearEstado(tareaSeleccionada.estado)}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notificaciones Enviadas</label>
                  <span>{tareaSeleccionada.notificacionesEnviadas}</span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Vencimiento</label>
                  <span className={esVencida(tareaSeleccionada.fechaVencimiento) && tareaSeleccionada.estado !== 'completada' ? 'text-red-600' : ''}>
                    {new Date(tareaSeleccionada.fechaVencimiento).toLocaleDateString('es-CO')}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Creación</label>
                  <span>{new Date(tareaSeleccionada.fechaCreacion).toLocaleDateString('es-CO')}</span>
                </div>

                {tareaSeleccionada.fechaCompletada && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Completada</label>
                    <span className="text-green-600">{new Date(tareaSeleccionada.fechaCompletada).toLocaleDateString('es-CO')}</span>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Creada por</label>
                  <span>{tareaSeleccionada.creadoPor}</span>
                </div>
              </div>

              {/* Acciones */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Cambiar Estado</h4>
                <div className="flex space-x-2">
                  {tareaSeleccionada.estado !== 'pendiente' && tareaSeleccionada.estado !== 'completada' && (
                    <button
                      onClick={() => actualizarEstadoTarea(tareaSeleccionada.id, 'pendiente')}
                      className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-time-line mr-2"></i>
                      Marcar como Pendiente
                    </button>
                  )}
                  {tareaSeleccionada.estado !== 'en_progreso' && tareaSeleccionada.estado !== 'completada' && (
                    <button
                      onClick={() => actualizarEstadoTarea(tareaSeleccionada.id, 'en_progreso')}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-play-line mr-2"></i>
                      Marcar en Progreso
                    </button>
                  )}
                  {tareaSeleccionada.estado !== 'completada' && (
                    <button
                      onClick={() => actualizarEstadoTarea(tareaSeleccionada.id, 'completada')}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-check-line mr-2"></i>
                      Marcar como Completada
                    </button>
                  )}
                </div>
                {tareaSeleccionada.estado === 'completada' && (
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center space-x-2 text-blue-700">
                      <i className="ri-information-line"></i>
                      <span className="text-sm">Esta tarea está esperando verificación del administrador.</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Información adicional */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <i className="ri-information-line text-blue-600 mt-0.5"></i>
          <div>
            <h4 className="font-medium text-blue-900">Información sobre las tareas</h4>
            <p className="text-blue-700 text-sm mt-1">
              Estas son las tareas que el administrador te ha asignado específicamente. 
              Puedes cambiar el estado de tus tareas y marcarlas como completadas. 
              Una vez completadas, el administrador las verificará.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
