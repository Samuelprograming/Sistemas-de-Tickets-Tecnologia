
import { useState, useEffect } from 'react';
import { UsuarioStorage } from '../../../data/storage';
import { enviarNotificacionTarea } from '../../../utils/emailService';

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

export default function GestionTareas() {
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [tareasHistorial, setTareasHistorial] = useState<Tarea[]>([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [tareaEditando, setTareaEditando] = useState<Tarea | null>(null);
  const [filtroTipo, setFiltroTipo] = useState<string>('todas');
  const [filtroEstado, setFiltroEstado] = useState<string>('todas');
  const [filtroRol, setFiltroRol] = useState<string>('todos');
  const [vistaActual, setVistaActual] = useState<'activas' | 'historial'>('activas');

  const [nuevaTarea, setNuevaTarea] = useState({
    titulo: '',
    descripcion: '',
    tipo: 'diaria' as 'diaria' | 'semanal' | 'mensual',
    asignadoA: '',
    emailAsignado: '',
    rolAsignado: 'solicitante' as 'solicitante' | 'tecnico' | 'administrador',
    prioridad: 'media' as 'baja' | 'media' | 'alta',
    fechaVencimiento: ''
  });

  // Cargar usuarios reales del sistema
  const [usuarios, setUsuarios] = useState<any[]>([]);

  useEffect(() => {
    const usuariosReales = UsuarioStorage.obtenerTodos().filter(u => u.activo);
    setUsuarios(usuariosReales.map(u => ({
      nombre: u.nombre,
      email: u.email,
      rol: u.rol
    })));

    // Cargar tareas del localStorage
    const tareasGuardadas = JSON.parse(localStorage.getItem('tareas_sistema') || '[]');
    const historialGuardado = JSON.parse(localStorage.getItem('historial_tareas') || '[]');
    
    setTareas(tareasGuardadas);
    setTareasHistorial(historialGuardado);
  }, []);

  // Guardar tareas en localStorage
  const guardarTareas = (nuevasTareas: Tarea[], nuevoHistorial?: Tarea[]) => {
    localStorage.setItem('tareas_sistema', JSON.stringify(nuevasTareas));
    if (nuevoHistorial) {
      localStorage.setItem('historial_tareas', JSON.stringify(nuevoHistorial));
    }
  };

  // Sistema automático de notificaciones diarias
  useEffect(() => {
    const interval = setInterval(async () => {
      const ahora = new Date();
      const hoy = ahora.toISOString().split('T')[0];
      
      // Buscar tareas que necesitan notificación
      const tareasParaNotificar = tareas.filter(tarea => {
        if (tarea.estado === 'verificada') return false;
        
        const fechaVencimiento = new Date(tarea.fechaVencimiento);
        const diasParaVencer = Math.ceil((fechaVencimiento.getTime() - ahora.getTime()) / (1000 * 60 * 60 * 24));
        
        // Enviar notificación si:
        // 1. Es una tarea nueva (sin notificaciones previas)
        // 2. No se ha enviado notificación hoy
        // 3. La tarea está vencida o vence pronto
        const ultimaNotificacion = tarea.ultimaNotificacion || '';
        const noNotificadaHoy = ultimaNotificacion !== hoy;
        
        return noNotificadaHoy && (
          tarea.notificacionesEnviadas === 0 || // Nueva tarea
          diasParaVencer <= 0 || // Tarea vencida
          diasParaVencer <= 2 || // Vence en 2 días o menos
          (tarea.prioridad === 'alta' && diasParaVencer <= 3) // Alta prioridad vence en 3 días
        );
      });

      // Enviar notificaciones
      for (const tarea of tareasParaNotificar) {
        await enviarNotificacionReal(tarea);
      }
    }, 30000); // Verificar cada 30 segundos

    return () => clearInterval(interval);
  }, [tareas]);

  const enviarNotificacionReal = async (tarea: Tarea) => {
    try {
      const fechaVencimiento = new Date(tarea.fechaVencimiento);
      const ahora = new Date();
      const diasParaVencer = Math.ceil((fechaVencimiento.getTime() - ahora.getTime()) / (1000 * 60 * 60 * 24));
      
      let tipoNotificacion: 'nueva_tarea' | 'recordatorio' | 'vencimiento' = 'recordatorio';
      
      if (tarea.notificacionesEnviadas === 0) {
        tipoNotificacion = 'nueva_tarea';
      } else if (diasParaVencer <= 0) {
        tipoNotificacion = 'vencimiento';
      }

      const exito = await enviarNotificacionTarea(
        tarea.emailAsignado,
        tarea.asignadoA,
        tarea.titulo,
        tarea.descripcion,
        tarea.fechaVencimiento,
        tipoNotificacion
      );

      if (exito) {
        // Actualizar contador de notificaciones
        const nuevasTareas = tareas.map(t => 
          t.id === tarea.id 
            ? { 
                ...t, 
                notificacionesEnviadas: t.notificacionesEnviadas + 1,
                ultimaNotificacion: new Date().toISOString().split('T')[0]
              }
            : t
        );
        
        setTareas(nuevasTareas);
        guardarTareas(nuevasTareas, tareasHistorial);

        console.log(`✅ Notificación enviada a ${tarea.emailAsignado} para la tarea: ${tarea.titulo}`);
      }
    } catch (error) {
      console.error('Error al enviar notificación automática:', error);
    }
  };

  const crearTarea = async () => {
    if (!nuevaTarea.titulo || !nuevaTarea.asignadoA || !nuevaTarea.emailAsignado) return;

    const tarea: Tarea = {
      id: Date.now(),
      ...nuevaTarea,
      fechaCreacion: new Date().toISOString().split('T')[0],
      estado: 'pendiente',
      creadoPor: 'Admin Sistema',
      notificacionesEnviadas: 0
    };

    const nuevasTareas = [...tareas, tarea];
    setTareas(nuevasTareas);
    guardarTareas(nuevasTareas, tareasHistorial);
    
    setNuevaTarea({
      titulo: '',
      descripcion: '',
      tipo: 'diaria',
      asignadoA: '',
      emailAsignado: '',
      rolAsignado: 'solicitante',
      prioridad: 'media',
      fechaVencimiento: ''
    });
    setMostrarModal(false);
    setTareaEditando(null);

    // Enviar notificación inicial por correo REAL
    try {
      const exito = await enviarNotificacionTarea(
        tarea.emailAsignado,
        tarea.asignadoA,
        tarea.titulo,
        tarea.descripcion,
        tarea.fechaVencimiento,
        'nueva_tarea'
      );

      if (exito) {
        // Actualizar que se envió la primera notificación
        const tareasActualizadas = nuevasTareas.map(t => 
          t.id === tarea.id 
            ? { 
                ...t, 
                notificacionesEnviadas: 1,
                ultimaNotificacion: new Date().toISOString().split('T')[0]
              }
            : t
        );
        
        setTareas(tareasActualizadas);
        guardarTareas(tareasActualizadas, tareasHistorial);
        
        console.log(`✅ Notificación de nueva tarea enviada a ${tarea.emailAsignado}`);
      }
    } catch (error) {
      console.error('Error al enviar notificación de nueva tarea:', error);
    }
  };

  const actualizarTarea = async () => {
    if (!tareaEditando || !nuevaTarea.titulo || !nuevaTarea.asignadoA) return;

    const cambioAsignacion = tareaEditando.asignadoA !== nuevaTarea.asignadoA;

    const nuevasTareas = tareas.map(tarea => 
      tarea.id === tareaEditando.id 
        ? { 
            ...tarea, 
            ...nuevaTarea,
            notificacionesEnviadas: cambioAsignacion ? 0 : tarea.notificacionesEnviadas,
            ultimaNotificacion: cambioAsignacion ? undefined : tarea.ultimaNotificacion
          }
        : tarea
    );
    
    setTareas(nuevasTareas);
    guardarTareas(nuevasTareas, tareasHistorial);

    // Si cambió el asignado, enviar notificación REAL
    if (cambioAsignacion) {
      try {
        const tareaActualizada = { ...tareaEditando, ...nuevaTarea };
        const exito = await enviarNotificacionTarea(
          tareaActualizada.emailAsignado,
          tareaActualizada.asignadoA,
          tareaActualizada.titulo,
          tareaActualizada.descripcion,
          tareaActualizada.fechaVencimiento,
          'reasignacion'
        );

        if (exito) {
          // Actualizar contador
          const tareasConNotificacion = nuevasTareas.map(t => 
            t.id === tareaEditando.id 
              ? { 
                  ...t, 
                  notificacionesEnviadas: 1,
                  ultimaNotificacion: new Date().toISOString().split('T')[0]
                }
              : t
          );
          
          setTareas(tareasConNotificacion);
          guardarTareas(tareasConNotificacion, tareasHistorial);
          
          console.log(`✅ Notificación de reasignación enviada a ${tareaActualizada.emailAsignado}`);
        }
      } catch (error) {
        console.error('Error al enviar notificación de reasignación:', error);
      }
    }

    setMostrarModal(false);
    setTareaEditando(null);
    setNuevaTarea({
      titulo: '',
      descripcion: '',
      tipo: 'diaria',
      asignadoA: '',
      emailAsignado: '',
      rolAsignado: 'solicitante',
      prioridad: 'media',
      fechaVencimiento: ''
    });
  };

  const verificarTarea = async (id: number) => {
    const fechaActual = new Date().toISOString().split('T')[0];
    const tareaVerificada = tareas.find(t => t.id === id);
    
    if (tareaVerificada) {
      const tareaActualizada = { ...tareaVerificada, estado: 'verificada' as const, fechaVerificada: fechaActual };
      
      // Mover al historial
      const nuevasTareas = tareas.filter(t => t.id !== id);
      const nuevoHistorial = [...tareasHistorial, tareaActualizada];
      
      setTareas(nuevasTareas);
      setTareasHistorial(nuevoHistorial);
      guardarTareas(nuevasTareas, nuevoHistorial);
      
      // Enviar notificación REAL de verificación
      try {
        const exito = await enviarNotificacionTarea(
          tareaActualizada.emailAsignado,
          tareaActualizada.asignadoA,
          tareaActualizada.titulo,
          tareaActualizada.descripcion,
          tareaActualizada.fechaVencimiento,
          'verificacion'
        );

        if (exito) {
          console.log(`✅ Notificación de verificación enviada a ${tareaActualizada.emailAsignado}`);
        }
      } catch (error) {
        console.error('Error al enviar notificación de verificación:', error);
      }
    }
  };

  const marcarComoCompletada = async (id: number) => {
    const fechaActual = new Date().toISOString().split('T')[0];
    const nuevasTareas = tareas.map(tarea => 
      tarea.id === id 
        ? { ...tarea, estado: 'completada' as const, fechaCompletada: fechaActual }
        : tarea
    );
    
    setTareas(nuevasTareas);
    guardarTareas(nuevasTareas, tareasHistorial);

    const tarea = tareas.find(t => t.id === id);
    if (tarea) {
      // Enviar notificación REAL de completada
      try {
        const exito = await enviarNotificacionTarea(
          tarea.emailAsignado,
          tarea.asignadoA,
          tarea.titulo,
          tarea.descripcion,
          tarea.fechaVencimiento,
          'completada'
        );

        if (exito) {
          console.log(`✅ Notificación de tarea completada enviada a ${tarea.emailAsignado}`);
        }
      } catch (error) {
        console.error('Error al enviar notificación de tarea completada:', error);
      }
    }
  };

  const eliminarTarea = (id: number) => {
    const nuevasTareas = tareas.filter(t => t.id !== id);
    setTareas(nuevasTareas);
    guardarTareas(nuevasTareas, tareasHistorial);
  };

  const eliminarDelHistorial = (id: number) => {
    const nuevoHistorial = tareasHistorial.filter(t => t.id !== id);
    setTareasHistorial(nuevoHistorial);
    guardarTareas(tareas, nuevoHistorial);
  };

  const enviarRecordatorio = async (id: number) => {
    const tarea = tareas.find(t => t.id === id);
    if (!tarea) return;

    try {
      const exito = await enviarNotificacionTarea(
        tarea.emailAsignado,
        tarea.asignadoA,
        tarea.titulo,
        tarea.descripcion,
        tarea.fechaVencimiento,
        'recordatorio'
      );

      if (exito) {
        const nuevasTareas = tareas.map(t => 
          t.id === id 
            ? { 
                ...t, 
                notificacionesEnviadas: t.notificacionesEnviadas + 1,
                ultimaNotificacion: new Date().toISOString().split('T')[0]
              }
            : t
        );
        
        setTareas(nuevasTareas);
        guardarTareas(nuevasTareas, tareasHistorial);
        
        console.log(`✅ Recordatorio enviado a ${tarea.emailAsignado}`);
      }
    } catch (error) {
      console.error('Error al enviar recordatorio:', error);
    }
  };

  const seleccionarUsuario = (usuario: any) => {
    setNuevaTarea({
      ...nuevaTarea,
      asignadoA: usuario.nombre,
      emailAsignado: usuario.email,
      rolAsignado: usuario.rol
    });
  };

  const editarTarea = (tarea: Tarea) => {
    setTareaEditando(tarea);
    setNuevaTarea({
      titulo: tarea.titulo,
      descripcion: tarea.descripcion,
      tipo: tarea.tipo,
      asignadoA: tarea.asignadoA,
      emailAsignado: tarea.emailAsignado,
      rolAsignado: tarea.rolAsignado,
      prioridad: tarea.prioridad,
      fechaVencimiento: tarea.fechaVencimiento
    });
    setMostrarModal(true);
  };

  const tareasActuales = vistaActual === 'activas' ? tareas : tareasHistorial;
  const tareasFiltradas = tareasActuales.filter(tarea => {
    const cumpleTipo = filtroTipo === 'todas' || tarea.tipo === filtroTipo;
    const cumpleEstado = filtroEstado === 'todas' || tarea.estado === filtroEstado;
    const cumpleRol = filtroRol === 'todos' || tarea.rolAsignado === filtroRol;
    return cumpleTipo && cumpleEstado && cumpleRol;
  });

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'pendiente': return 'bg-red-100 text-red-800';
      case 'en_progreso': return 'bg-yellow-100 text-yellow-800';
      case 'completada': return 'bg-blue-100 text-blue-800';
      case 'verificada': return 'bg-green-100 text-green-800';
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

  const getRolColor = (rol: string) => {
    switch (rol) {
      case 'administrador': return 'bg-purple-100 text-purple-800';
      case 'tecnico': return 'bg-blue-100 text-blue-800';
      case 'solicitante': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Tareas</h2>
          <p className="text-gray-600">Administra tareas diarias, semanales y mensuales para todo el equipo</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setVistaActual('activas')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                vistaActual === 'activas' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Tareas Activas
            </button>
            <button
              onClick={() => setVistaActual('historial')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                vistaActual === 'historial' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Historial
            </button>
          </div>
          {vistaActual === 'activas' && (
            <button
              onClick={() => setMostrarModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-add-line"></i>
              <span>Nueva Tarea</span>
            </button>
          )}
        </div>
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tareas Pendientes</p>
              <p className="text-2xl font-bold text-red-600">
                {tareas.filter(t => t.estado === 'pendiente').length}
              </p>
            </div>
            <i className="ri-time-line text-red-600 text-2xl"></i>
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">En Progreso</p>
              <p className="text-2xl font-bold text-yellow-600">
                {tareas.filter(t => t.estado === 'en_progreso').length}
              </p>
            </div>
            <i className="ri-loader-line text-yellow-600 text-2xl"></i>
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completadas</p>
              <p className="text-2xl font-bold text-blue-600">
                {tareas.filter(t => t.estado === 'completada').length}
              </p>
            </div>
            <i className="ri-check-line text-blue-600 text-2xl"></i>
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Verificadas</p>
              <p className="text-2xl font-bold text-green-600">
                {tareasHistorial.filter(t => t.estado === 'verificada').length}
              </p>
            </div>
            <i className="ri-check-double-line text-green-600 text-2xl"></i>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
            >
              <option value="todas">Todas</option>
              <option value="diaria">Diarias</option>
              <option value="semanal">Semanales</option>
              <option value="mensual">Mensuales</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
            >
              <option value="todas">Todos</option>
              <option value="pendiente">Pendientes</option>
              <option value="en_progreso">En Progreso</option>
              <option value="completada">Completadas</option>
              <option value="verificada">Verificadas</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
            <select
              value={filtroRol}
              onChange={(e) => setFiltroRol(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
            >
              <option value="todos">Todos</option>
              <option value="solicitante">Solicitantes</option>
              <option value="tecnico">Técnicos</option>
              <option value="administrador">Administradores</option>
            </select>
          </div>
        </div>
      </div>

      {/* Lista de tareas */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Tarea</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Tipo</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Asignado a</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Rol</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Vencimiento</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Estado</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Prioridad</th>
                {vistaActual === 'activas' && (
                  <th className="text-left py-3 px-4 font-medium text-gray-700">Notificaciones</th>
                )}
                <th className="text-left py-3 px-4 font-medium text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {tareasFiltradas.map((tarea) => (
                <tr key={tarea.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-medium text-gray-900">{tarea.titulo}</p>
                      <p className="text-sm text-gray-500">{tarea.descripcion}</p>
                      {tarea.fechaCompletada && (
                        <p className="text-xs text-blue-600">Completada: {tarea.fechaCompletada}</p>
                      )}
                      {tarea.fechaVerificada && (
                        <p className="text-xs text-green-600">Verificada: {tarea.fechaVerificada}</p>
                      )}
                      {tarea.ultimaNotificacion && (
                        <p className="text-xs text-purple-600">Última notificación: {tarea.ultimaNotificacion}</p>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                      {tarea.tipo}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div>
                      <p className="text-gray-900">{tarea.asignadoA}</p>
                      <p className="text-xs text-gray-500">{tarea.emailAsignado}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRolColor(tarea.rolAsignado)} capitalize`}>
                      {tarea.rolAsignado}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div>
                      <p className="text-gray-900">{tarea.fechaVencimiento}</p>
                      {new Date(tarea.fechaVencimiento) < new Date() && tarea.estado !== 'verificada' && (
                        <span className="text-xs text-red-600 font-medium">¡Vencida!</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoColor(tarea.estado)}`}>
                      {tarea.estado.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPrioridadColor(tarea.prioridad)}`}>
                      {tarea.prioridad}
                    </span>
                  </td>
                  {vistaActual === 'activas' && (
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">{tarea.notificacionesEnviadas}</span>
                        <button
                          onClick={() => enviarRecordatorio(tarea.id)}
                          className="text-blue-600 hover:text-blue-700 cursor-pointer"
                          title="Enviar recordatorio"
                        >
                          <i className="ri-mail-send-line"></i>
                        </button>
                      </div>
                    </td>
                  )}
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      {vistaActual === 'activas' && (
                        <>
                          {tarea.estado === 'pendiente' && (
                            <button
                              onClick={() => marcarComoCompletada(tarea.id)}
                              className="text-blue-600 hover:text-blue-700 cursor-pointer"
                              title="Marcar como completada"
                            >
                              <i className="ri-check-line"></i>
                            </button>
                          )}
                          {tarea.estado === 'completada' && (
                            <button
                              onClick={() => verificarTarea(tarea.id)}
                              className="text-green-600 hover:text-green-700 cursor-pointer"
                              title="Verificar tarea"
                            >
                              <i className="ri-check-double-line"></i>
                            </button>
                          )}
                          {tarea.estado !== 'verificada' && (
                            <button
                              onClick={() => editarTarea(tarea)}
                              className="text-blue-600 hover:text-blue-700 cursor-pointer"
                              title="Editar tarea"
                            >
                              <i className="ri-edit-line"></i>
                            </button>
                          )}
                          <button
                            onClick={() => eliminarTarea(tarea.id)}
                            className="text-red-600 hover:text-red-700 cursor-pointer"
                            title="Eliminar tarea"
                          >
                            <i className="ri-delete-bin-line"></i>
                          </button>
                        </>
                      )}
                      {vistaActual === 'historial' && (
                        <button
                          onClick={() => eliminarDelHistorial(tarea.id)}
                          className="text-red-600 hover:text-red-700 cursor-pointer"
                          title="Eliminar del historial"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {tareasFiltradas.length === 0 && (
            <div className="text-center py-8">
              <i className="ri-task-line text-4xl text-gray-400 mb-2"></i>
              <p className="text-gray-600">
                {vistaActual === 'activas' ? 'No hay tareas activas' : 'No hay tareas en el historial'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal para crear/editar tarea */}
      {mostrarModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {tareaEditando ? 'Editar Tarea' : 'Nueva Tarea'}
              </h3>
              <button
                onClick={() => {
                  setMostrarModal(false);
                  setTareaEditando(null);
                  setNuevaTarea({
                    titulo: '',
                    descripcion: '',
                    tipo: 'diaria',
                    asignadoA: '',
                    emailAsignado: '',
                    rolAsignado: 'solicitante',
                    prioridad: 'media',
                    fechaVencimiento: ''
                  });
                }}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                <input
                  type="text"
                  value={nuevaTarea.titulo}
                  onChange={(e) => setNuevaTarea({ ...nuevaTarea, titulo: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Título de la tarea"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea
                  value={nuevaTarea.descripcion}
                  onChange={(e) => setNuevaTarea({ ...nuevaTarea, descripcion: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Descripción detallada de la tarea"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                  <select
                    value={nuevaTarea.tipo}
                    onChange={(e) => setNuevaTarea({ ...nuevaTarea, tipo: e.target.value as any })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                  >
                    <option value="diaria">Diaria</option>
                    <option value="semanal">Semanal</option>
                    <option value="mensual">Mensual</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
                  <select
                    value={nuevaTarea.prioridad}
                    onChange={(e) => setNuevaTarea({ ...nuevaTarea, prioridad: e.target.value as any })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                  >
                    <option value="baja">Baja</option>
                    <option value="media">Media</option>
                    <option value="alta">Alta</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Asignar a</label>
                <div className="space-y-2">
                  <select
                    value={nuevaTarea.asignadoA}
                    onChange={(e) => {
                      const usuario = usuarios.find(u => u.nombre === e.target.value);
                      if (usuario) {
                        seleccionarUsuario(usuario);
                      }
                    }}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                  >
                    <option value="">Seleccionar usuario</option>
                    {usuarios.map((usuario) => (
                      <option key={usuario.email} value={usuario.nombre}>
                        {usuario.nombre} - {usuario.rol}
                      </option>
                    ))}
                  </select>
                  {nuevaTarea.emailAsignado && (
                    <div className="text-sm text-gray-600">
                      <p>Email: {nuevaTarea.emailAsignado}</p>
                      <p>Rol: {nuevaTarea.rolAsignado}</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de vencimiento</label>
                <input
                  type="date"
                  value={nuevaTarea.fechaVencimiento}
                  onChange={(e) => setNuevaTarea({ ...nuevaTarea, fechaVencimiento: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <i className="ri-mail-line text-blue-600 mt-0.5"></i>
                  <div>
                    <h4 className="font-medium text-blue-900 text-sm">Notificaciones Automáticas</h4>
                    <p className="text-blue-700 text-sm mt-1">
                      El usuario recibirá correos automáticos: al asignar la tarea, recordatorios diarios hasta completarla, y confirmación al verificarla.
                    </p>
                  </div>
                </div>
              </div>

              {tareaEditando && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <i className="ri-alert-line text-yellow-600 mt-0.5"></i>
                    <div>
                      <h4 className="font-medium text-yellow-900 text-sm">Nota</h4>
                      <p className="text-yellow-700 text-sm mt-1">
                        Si cambia el usuario asignado, se enviará una notificación automática por correo.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setMostrarModal(false);
                  setTareaEditando(null);
                  setNuevaTarea({
                    titulo: '',
                    descripcion: '',
                    tipo: 'diaria',
                    asignadoA: '',
                    emailAsignado: '',
                    rolAsignado: 'solicitante',
                    prioridad: 'media',
                    fechaVencimiento: ''
                  });
                }}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer whitespace-nowrap"
              >
                Cancelar
              </button>
              <button
                onClick={tareaEditando ? actualizarTarea : crearTarea}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer whitespace-nowrap"
              >
                {tareaEditando ? 'Actualizar Tarea' : 'Crear Tarea'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
