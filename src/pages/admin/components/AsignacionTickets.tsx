
import { useState, useEffect } from 'react';
import { TicketStorage, UsuarioStorage } from '../../../data/storage';

interface Ticket {
  id: string;
  numero_ticket: string;
  solicitante: string;
  area: string;
  tipoFalla: string;
  codigoComputador: string;
  descripcion: string;
  prioridad: 'baja' | 'media' | 'alta';
  estado: 'pendiente' | 'en_proceso' | 'resuelto' | 'cerrado';
  fecha_creacion: string;
  fecha_actualizacion?: string;
  tecnico_asignado?: string;
  usuario_id: string;
  tiempoRespuesta?: string;
}

interface Tecnico {
  id: string;
  nombre: string;
  email: string;
  especialidad: string;
  ticketsAsignados: number;
  estado: 'disponible' | 'ocupado' | 'fuera_horario';
  horario: string;
}

interface AsignacionTicketsProps {
  onVolver: () => void;
}

export default function AsignacionTickets({ onVolver }: AsignacionTicketsProps) {
  const [ticketsPendientes, setTicketsPendientes] = useState<Ticket[]>([]);
  const [tecnicos, setTecnicos] = useState<Tecnico[]>([]);
  const [ticketSeleccionado, setTicketSeleccionado] = useState<Ticket | null>(null);
  const [tecnicoSeleccionado, setTecnicoSeleccionado] = useState<string>('');
  const [mostrarModal, setMostrarModal] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = () => {
    // Cargar tickets reales del sistema
    const todosLosTickets = TicketStorage.obtenerTodos();
    const ticketsSinAsignar = todosLosTickets.filter(t => 
      t.estado === 'pendiente' && 
      !t.tecnico_asignado
    );
    setTicketsPendientes(ticketsSinAsignar);

    // Cargar técnicos reales del sistema
    const usuariosTecnicos = UsuarioStorage.obtenerTodos().filter(u => 
      u.rol === 'tecnico' && u.activo
    );

    // Calcular tickets asignados por técnico
    const tecnicosConCarga = usuariosTecnicos.map(tecnico => {
      const ticketsAsignados = todosLosTickets.filter(t => 
        t.tecnico_asignado === tecnico.id && 
        (t.estado === 'pendiente' || t.estado === 'en_proceso')
      ).length;

      // Obtener horario del técnico
      const horarios = JSON.parse(localStorage.getItem('horarios_tecnicos') || '[]');
      const horarioTecnico = horarios.find((h: any) => h.tecnicoId === tecnico.id);
      
      let horarioTexto = 'Sin horario definido';
      if (horarioTecnico) {
        const diasActivos = Object.keys(horarioTecnico)
          .filter(key => key !== 'id' && key !== 'tecnicoId' && key !== 'tecnicoNombre' && key !== 'tecnicoEmail' && key !== 'fechaCreacion' && key !== 'fechaActualizacion')
          .filter(dia => horarioTecnico[dia]?.activo)
          .length;
        
        if (diasActivos > 0) {
          const primerDiaActivo = Object.keys(horarioTecnico)
            .find(key => key !== 'id' && key !== 'tecnicoId' && key !== 'tecnicoNombre' && key !== 'tecnicoEmail' && key !== 'fechaCreacion' && key !== 'fechaActualizacion' && horarioTecnico[key]?.activo);
          
          if (primerDiaActivo && horarioTecnico[primerDiaActivo]) {
            horarioTexto = `${horarioTecnico[primerDiaActivo].inicio} - ${horarioTecnico[primerDiaActivo].fin}`;
          }
        }
      }

      return {
        id: tecnico.id,
        nombre: tecnico.nombre,
        email: tecnico.email,
        especialidad: tecnico.especialidad || 'General',
        ticketsAsignados,
        estado: ticketsAsignados >= 7 ? 'ocupado' : 'disponible',
        horario: horarioTexto
      };
    });

    setTecnicos(tecnicosConCarga);
  };

  const getPrioridadColor = (prioridad: string) => {
    switch (prioridad) {
      case 'alta': return 'bg-red-100 text-red-800 border-red-200';
      case 'media': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'baja': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getEstadoTecnicoColor = (estado: string) => {
    switch (estado) {
      case 'disponible': return 'bg-green-100 text-green-800';
      case 'ocupado': return 'bg-red-100 text-red-800';
      case 'fuera_horario': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const abrirModalAsignacion = (ticket: Ticket) => {
    setTicketSeleccionado(ticket);
    setTecnicoSeleccionado('');
    setMostrarModal(true);
  };

  const asignarTicket = () => {
    if (!ticketSeleccionado || !tecnicoSeleccionado) return;

    try {
      // Actualizar el ticket en el storage
      const ticketActualizado = TicketStorage.actualizar(ticketSeleccionado.id, {
        tecnico_asignado: tecnicoSeleccionado,
        estado: 'en_proceso',
        fecha_actualizacion: new Date().toISOString()
      });

      if (ticketActualizado) {
        // Crear notificación
        const tecnico = tecnicos.find(t => t.id === tecnicoSeleccionado);
        if (tecnico) {
          const notificacion = {
            id: Date.now().toString(),
            tipo: 'asignacion',
            mensaje: `Se te ha asignado el ticket ${ticketSeleccionado.numero_ticket}`,
            ticket: ticketSeleccionado,
            timestamp: new Date().toISOString(),
            tecnico: tecnico.nombre,
            leida: false
          };

          const notificacionesExistentes = JSON.parse(localStorage.getItem('notificaciones') || '[]');
          notificacionesExistentes.push(notificacion);
          localStorage.setItem('notificaciones', JSON.stringify(notificacionesExistentes));
        }

        // Recargar datos
        cargarDatos();

        setMostrarModal(false);
        setTicketSeleccionado(null);
        setTecnicoSeleccionado('');
      }
    } catch (error) {
      console.error('Error al asignar ticket:', error);
    }
  };

  const asignacionAutomatica = () => {
    try {
      const ticketsSinAsignar = ticketsPendientes.filter(t => !t.tecnico_asignado);
      const tecnicosDisponibles = tecnicos.filter(t => t.estado === 'disponible');

      if (ticketsSinAsignar.length === 0 || tecnicosDisponibles.length === 0) return;

      // Asignar automáticamente basado en menor carga de trabajo
      ticketsSinAsignar.forEach((ticket, index) => {
        if (index < tecnicosDisponibles.length) {
          // Ordenar técnicos disponibles por menor carga
          const tecnicosOrdenados = [...tecnicosDisponibles]
            .sort((a, b) => a.ticketsAsignados - b.ticketsAsignados);
          
          if (tecnicosOrdenados.length > 0) {
            const tecnicoMenosCargado = tecnicosOrdenados[0];
            
            // Actualizar ticket en el storage
            const ticketActualizado = TicketStorage.actualizar(ticket.id, {
              tecnico_asignado: tecnicoMenosCargado.id,
              estado: 'en_proceso',
              fecha_actualizacion: new Date().toISOString()
            });

            if (ticketActualizado) {
              // Crear notificación
              const notificacion = {
                id: Date.now().toString() + index,
                tipo: 'asignacion_automatica',
                mensaje: `Asignación automática: Ticket ${ticket.numero_ticket}`,
                ticket: ticket,
                timestamp: new Date().toISOString(),
                tecnico: tecnicoMenosCargado.nombre,
                leida: false
              };

              const notificacionesExistentes = JSON.parse(localStorage.getItem('notificaciones') || '[]');
              notificacionesExistentes.push(notificacion);
              localStorage.setItem('notificaciones', JSON.stringify(notificacionesExistentes));

              // Actualizar la carga del técnico localmente
              tecnicoMenosCargado.ticketsAsignados += 1;
              if (tecnicoMenosCargado.ticketsAsignados >= 7) {
                tecnicoMenosCargado.estado = 'ocupado';
              }
            }
          }
        }
      });

      // Recargar datos
      cargarDatos();
    } catch (error) {
      console.error('Error en asignación automática:', error);
    }
  };

  const calcularTiempoRespuesta = (fechaCreacion: string) => {
    const ahora = new Date();
    const creacion = new Date(fechaCreacion);
    const diferencia = ahora.getTime() - creacion.getTime();
    
    const horas = Math.floor(diferencia / (1000 * 60 * 60));
    const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
    
    if (horas > 0) {
      return `${horas}h ${minutos}m`;
    } else {
      return `${minutos}m`;
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Asignación de Tickets</h2>
          <p className="text-gray-600">Gestiona la asignación de tickets pendientes a técnicos disponibles</p>
        </div>
        <button
          onClick={onVolver}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 cursor-pointer whitespace-nowrap"
        >
          <i className="ri-arrow-left-line mr-2"></i>
          Volver al Dashboard
        </button>
      </div>

      {/* Alertas y acciones rápidas */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <i className="ri-ticket-line text-blue-600 text-xl"></i>
            <div>
              <h3 className="text-lg font-semibold text-blue-800">
                {ticketsPendientes.length} tickets pendientes de asignación
              </h3>
              <p className="text-blue-700">
                {ticketsPendientes.filter(t => t.prioridad === 'alta').length} de alta prioridad, {' '}
                {ticketsPendientes.filter(t => t.prioridad === 'media').length} de media prioridad, {' '}
                {ticketsPendientes.filter(t => t.prioridad === 'baja').length} de baja prioridad
              </p>
            </div>
          </div>
          {ticketsPendientes.length > 0 && tecnicos.filter(t => t.estado === 'disponible').length > 0 && (
            <button
              onClick={asignacionAutomatica}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-magic-line mr-2"></i>
              Asignación Automática
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lista de tickets pendientes */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Tickets Pendientes</h3>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {ticketsPendientes.map((ticket) => (
              <div key={ticket.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">{ticket.numero_ticket}</h4>
                    <p className="text-sm text-gray-600">{ticket.solicitante} - {ticket.area}</p>
                    <p className="text-xs text-orange-600 font-medium mt-1">
                      <i className="ri-time-line mr-1"></i>
                      {calcularTiempoRespuesta(ticket.fecha_creacion)}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full border text-xs font-medium ${getPrioridadColor(ticket.prioridad)}`}>
                    {ticket.prioridad.charAt(0).toUpperCase() + ticket.prioridad.slice(1)}
                  </span>
                </div>
                
                <div className="mb-3">
                  <p className="text-sm text-gray-600 mb-1">Tipo de Falla:</p>
                  <p className="text-sm font-medium text-gray-900">{ticket.tipoFalla}</p>
                </div>
                
                <div className="mb-3">
                  <p className="text-sm text-gray-600 mb-1">Código Computador:</p>
                  <p className="text-sm font-medium text-gray-900">{ticket.codigoComputador}</p>
                </div>
                
                {ticket.descripcion && (
                  <div className="mb-3">
                    <p className="text-sm text-gray-600 mb-1">Descripción:</p>
                    <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">{ticket.descripcion}</p>
                  </div>
                )}
                
                <button
                  onClick={() => abrirModalAsignacion(ticket)}
                  className="w-full px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 cursor-pointer"
                >
                  <i className="ri-user-add-line mr-2"></i>
                  Asignar Técnico
                </button>
              </div>
            ))}
            
            {ticketsPendientes.length === 0 && (
              <div className="text-center py-8">
                <i className="ri-check-circle-line text-4xl text-green-500 mb-2"></i>
                <p className="text-gray-600">No hay tickets pendientes de asignación</p>
              </div>
            )}
          </div>
        </div>

        {/* Lista de técnicos disponibles */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Estado de Técnicos</h3>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {tecnicos.map((tecnico) => (
              <div key={tecnico.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <i className="ri-user-line text-blue-600"></i>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{tecnico.nombre}</h4>
                      <p className="text-sm text-gray-600">{tecnico.email}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoTecnicoColor(tecnico.estado)}`}>
                    {tecnico.estado === 'disponible' ? 'Disponible' : 
                     tecnico.estado === 'ocupado' ? 'Ocupado' : 'Fuera de horario'}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Especialidad:</p>
                    <p className="font-medium text-gray-900">{tecnico.especialidad}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Tickets Asignados:</p>
                    <p className="font-medium text-gray-900">{tecnico.ticketsAsignados}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-gray-600">Horario:</p>
                    <p className="font-medium text-gray-900">{tecnico.horario}</p>
                  </div>
                </div>
                
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                    <span>Carga de trabajo</span>
                    <span>{tecnico.ticketsAsignados}/10</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        tecnico.ticketsAsignados <= 3 ? 'bg-green-500' :
                        tecnico.ticketsAsignados <= 6 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.min((tecnico.ticketsAsignados / 10) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
            
            {tecnicos.length === 0 && (
              <div className="text-center py-8">
                <i className="ri-user-line text-4xl text-gray-400 mb-2"></i>
                <p className="text-gray-600">No hay técnicos registrados en el sistema</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de asignación */}
      {mostrarModal && ticketSeleccionado && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Asignar Ticket {ticketSeleccionado.numero_ticket}</h3>
              <button
                onClick={() => setMostrarModal(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            
            <div className="mb-4">
              <div className="bg-gray-50 p-3 rounded-lg mb-4">
                <p className="text-sm text-gray-600">Ticket: <span className="font-medium">{ticketSeleccionado.numero_ticket}</span></p>
                <p className="text-sm text-gray-600">Solicitante: <span className="font-medium">{ticketSeleccionado.solicitante}</span></p>
                <p className="text-sm text-gray-600">Prioridad: <span className={`px-2 py-1 rounded text-xs font-medium ${getPrioridadColor(ticketSeleccionado.prioridad)}`}>{ticketSeleccionado.prioridad}</span></p>
              </div>
              
              <p className="text-sm text-gray-600 mb-2">Seleccionar técnico:</p>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {tecnicos.map((tecnico) => (
                  <label key={tecnico.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="radio"
                      name="tecnico"
                      value={tecnico.id}
                      checked={tecnicoSeleccionado === tecnico.id}
                      onChange={(e) => setTecnicoSeleccionado(e.target.value)}
                      className="text-blue-600"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{tecnico.nombre}</p>
                          <p className="text-sm text-gray-600">{tecnico.especialidad}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">{tecnico.ticketsAsignados} tickets</p>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoTecnicoColor(tecnico.estado)}`}>
                            {tecnico.estado === 'disponible' ? 'Disponible' : 'Ocupado'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </label>
                ))}
                
                {tecnicos.length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-gray-600">No hay técnicos registrados</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setMostrarModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={asignarTicket}
                disabled={!tecnicoSeleccionado}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed cursor-pointer"
              >
                Asignar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
