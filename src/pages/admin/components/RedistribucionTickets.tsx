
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
}

interface Tecnico {
  id: string;
  nombre: string;
  email: string;
  especialidad: string;
  ticketsAsignados: number;
  estado: 'disponible' | 'ocupado' | 'fuera_horario';
  horario: string;
  tickets: Ticket[];
}

interface RedistribucionTicketsProps {
  onVolver: () => void;
}

export default function RedistribucionTickets({ onVolver }: RedistribucionTicketsProps) {
  const [tecnicos, setTecnicos] = useState<Tecnico[]>([]);
  const [ticketSeleccionado, setTicketSeleccionado] = useState<Ticket | null>(null);
  const [tecnicoOrigenId, setTecnicoOrigenId] = useState<string>('');
  const [tecnicoDestinoId, setTecnicoDestinoId] = useState<string>('');
  const [mostrarModal, setMostrarModal] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = () => {
    // Cargar tickets reales del sistema
    const todosLosTickets = TicketStorage.obtenerTodos();
    
    // Cargar técnicos reales del sistema
    const usuariosTecnicos = UsuarioStorage.obtenerTodos().filter(u => 
      u.rol === 'tecnico' && u.activo
    );

    // Calcular tickets asignados por técnico
    const tecnicosConCarga = usuariosTecnicos.map(tecnico => {
      const ticketsAsignados = todosLosTickets.filter(t => 
        t.tecnico_asignado === tecnico.id && 
        (t.estado === 'pendiente' || t.estado === 'en_proceso')
      );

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
        ticketsAsignados: ticketsAsignados.length,
        estado: ticketsAsignados.length >= 7 ? 'ocupado' : 'disponible',
        horario: horarioTexto,
        tickets: ticketsAsignados
      };
    });

    setTecnicos(tecnicosConCarga);
  };

  const getPrioridadColor = (prioridad: string) => {
    switch (prioridad) {
      case 'alta': return 'bg-red-100 text-red-800';
      case 'media': return 'bg-yellow-100 text-yellow-800';
      case 'baja': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'pendiente': return 'bg-red-100 text-red-800';
      case 'en_proceso': return 'bg-blue-100 text-blue-800';
      case 'resuelto': return 'bg-green-100 text-green-800';
      case 'cerrado': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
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

  const abrirModalRedistribucion = (ticket: Ticket, tecnicoOrigenId: string) => {
    setTicketSeleccionado(ticket);
    setTecnicoOrigenId(tecnicoOrigenId);
    setTecnicoDestinoId('');
    setMostrarModal(true);
  };

  const redistribuirTicket = () => {
    if (!ticketSeleccionado || !tecnicoDestinoId || !tecnicoOrigenId) return;

    try {
      // Actualizar el ticket en el storage
      const ticketActualizado = TicketStorage.actualizar(ticketSeleccionado.id, {
        tecnico_asignado: tecnicoDestinoId,
        fecha_actualizacion: new Date().toISOString()
      });

      if (ticketActualizado) {
        // Crear notificación para el nuevo técnico
        const tecnicoDestino = tecnicos.find(t => t.id === tecnicoDestinoId);
        const tecnicoOrigen = tecnicos.find(t => t.id === tecnicoOrigenId);
        
        if (tecnicoDestino && tecnicoOrigen) {
          const notificacion = {
            id: Date.now().toString(),
            tipo: 'redistribucion',
            mensaje: `Se te ha reasignado el ticket ${ticketSeleccionado.numero_ticket} desde ${tecnicoOrigen.nombre}`,
            ticket: ticketSeleccionado,
            timestamp: new Date().toISOString(),
            tecnicoOrigen: tecnicoOrigen.nombre,
            tecnicoDestino: tecnicoDestino.nombre,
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
        setTecnicoOrigenId('');
        setTecnicoDestinoId('');
      }
    } catch (error) {
      console.error('Error al redistribuir ticket:', error);
    }
  };

  const redistribucionAutomatica = () => {
    try {
      // Encontrar técnico más sobrecargado
      const tecnicoSobrecargado = tecnicos
        .filter(t => t.ticketsAsignados > 0)
        .sort((a, b) => b.ticketsAsignados - a.ticketsAsignados)[0];

      // Encontrar técnico menos cargado
      const tecnicoMenosCargado = tecnicos
        .filter(t => t.estado === 'disponible' && t.id !== tecnicoSobrecargado?.id)
        .sort((a, b) => a.ticketsAsignados - b.ticketsAsignados)[0];

      if (!tecnicoSobrecargado || !tecnicoMenosCargado || tecnicoSobrecargado.ticketsAsignados <= tecnicoMenosCargado.ticketsAsignados + 1) {
        return;
      }

      // Redistribuir un ticket de prioridad media o baja
      const ticketARedistribuir = tecnicoSobrecargado.tickets
        .filter(t => t.prioridad !== 'alta')
        .sort((a, b) => a.prioridad === 'baja' ? -1 : 1)[0];

      if (ticketARedistribuir) {
        // Actualizar el ticket en el storage
        const ticketActualizado = TicketStorage.actualizar(ticketARedistribuir.id, {
          tecnico_asignado: tecnicoMenosCargado.id,
          fecha_actualizacion: new Date().toISOString()
        });

        if (ticketActualizado) {
          // Crear notificación
          const notificacion = {
            id: Date.now().toString(),
            tipo: 'redistribucion_automatica',
            mensaje: `Redistribución automática: Ticket ${ticketARedistribuir.numero_ticket} reasignado de ${tecnicoSobrecargado.nombre} a ${tecnicoMenosCargado.nombre}`,
            ticket: ticketARedistribuir,
            timestamp: new Date().toISOString(),
            tecnicoOrigen: tecnicoSobrecargado.nombre,
            tecnicoDestino: tecnicoMenosCargado.nombre,
            leida: false
          };

          const notificacionesExistentes = JSON.parse(localStorage.getItem('notificaciones') || '[]');
          notificacionesExistentes.push(notificacion);
          localStorage.setItem('notificaciones', JSON.stringify(notificacionesExistentes));

          // Recargar datos
          cargarDatos();
        }
      }
    } catch (error) {
      console.error('Error en redistribución automática:', error);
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

  const hayDesbalance = () => {
    if (tecnicos.length < 2) return false;
    const cargas = tecnicos.map(t => t.ticketsAsignados);
    const maxCarga = Math.max(...cargas);
    const minCarga = Math.min(...cargas);
    return maxCarga - minCarga > 2;
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Redistribución de Tickets</h2>
          <p className="text-gray-600">Balancea la carga de trabajo entre técnicos para optimizar la eficiencia</p>
        </div>
        <button
          onClick={onVolver}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 cursor-pointer whitespace-nowrap"
        >
          <i className="ri-arrow-left-line mr-2"></i>
          Volver al Dashboard
        </button>
      </div>

      {/* Alerta de desbalance */}
      {hayDesbalance() && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <i className="ri-scales-line text-orange-600 text-xl"></i>
              <div>
                <h3 className="text-lg font-semibold text-orange-800">Desbalance de carga detectado</h3>
                <p className="text-orange-700">Algunos técnicos tienen significativamente más tickets que otros</p>
              </div>
            </div>
            <button
              onClick={redistribucionAutomatica}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-shuffle-line mr-2"></i>
              Redistribuir Automáticamente
            </button>
          </div>
        </div>
      )}

      {/* Estadísticas de carga */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Técnicos</p>
              <p className="text-2xl font-bold text-blue-600">{tecnicos.length}</p>
            </div>
            <i className="ri-team-line text-blue-600 text-2xl"></i>
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tickets Activos</p>
              <p className="text-2xl font-bold text-green-600">
                {tecnicos.reduce((total, t) => total + t.ticketsAsignados, 0)}
              </p>
            </div>
            <i className="ri-ticket-line text-green-600 text-2xl"></i>
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Promedio por Técnico</p>
              <p className="text-2xl font-bold text-yellow-600">
                {tecnicos.length > 0 ? Math.round(tecnicos.reduce((total, t) => total + t.ticketsAsignados, 0) / tecnicos.length) : 0}
              </p>
            </div>
            <i className="ri-bar-chart-line text-yellow-600 text-2xl"></i>
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Técnicos Disponibles</p>
              <p className="text-2xl font-bold text-purple-600">
                {tecnicos.filter(t => t.estado === 'disponible').length}
              </p>
            </div>
            <i className="ri-user-line text-purple-600 text-2xl"></i>
          </div>
        </div>
      </div>

      {/* Lista de técnicos con sus tickets */}
      <div className="space-y-6">
        {tecnicos.map((tecnico) => (
          <div key={tecnico.id} className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <i className="ri-user-line text-blue-600 text-xl"></i>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{tecnico.nombre}</h3>
                    <p className="text-sm text-gray-600">{tecnico.email}</p>
                    <p className="text-sm text-gray-500">{tecnico.especialidad} • {tecnico.horario}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getEstadoTecnicoColor(tecnico.estado)}`}>
                    {tecnico.estado === 'disponible' ? 'Disponible' : 
                     tecnico.estado === 'ocupado' ? 'Ocupado' : 'Fuera de horario'}
                  </span>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Tickets asignados</p>
                    <p className="text-2xl font-bold text-gray-900">{tecnico.ticketsAsignados}</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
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

            {/* Lista de tickets del técnico */}
            <div className="p-4">
              {tecnico.tickets.length > 0 ? (
                <div className="space-y-3">
                  {tecnico.tickets.map((ticket) => (
                    <div key={ticket.id} className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-medium text-gray-900">{ticket.numero_ticket}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPrioridadColor(ticket.prioridad)}`}>
                              {ticket.prioridad}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoColor(ticket.estado)}`}>
                              {ticket.estado.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">{ticket.solicitante} - {ticket.area}</p>
                          <p className="text-sm text-gray-500">{ticket.tipoFalla}</p>
                          <p className="text-xs text-orange-600 mt-1">
                            <i className="ri-time-line mr-1"></i>
                            {calcularTiempoRespuesta(ticket.fecha_creacion)}
                          </p>
                        </div>
                        <button
                          onClick={() => abrirModalRedistribucion(ticket, tecnico.id)}
                          className="ml-3 px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                        >
                          <i className="ri-shuffle-line mr-1"></i>
                          Redistribuir
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <i className="ri-inbox-line text-3xl text-gray-400 mb-2"></i>
                  <p className="text-gray-600">No tiene tickets asignados</p>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {tecnicos.length === 0 && (
          <div className="bg-white rounded-lg p-8 text-center">
            <i className="ri-team-line text-4xl text-gray-400 mb-2"></i>
            <p className="text-gray-600">No hay técnicos registrados en el sistema</p>
          </div>
        )}
      </div>

      {/* Modal de redistribución */}
      {mostrarModal && ticketSeleccionado && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Redistribuir Ticket {ticketSeleccionado.numero_ticket}
              </h3>
              <button
                onClick={() => setMostrarModal(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Reasignar a:</p>
              <div className="space-y-2">
                {tecnicos
                  .filter(t => t.id !== tecnicoOrigenId)
                  .map((tecnico) => (
                  <label key={tecnico.id} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="radio"
                      name="tecnicoDestino"
                      value={tecnico.id}
                      checked={tecnicoDestinoId === tecnico.id}
                      onChange={(e) => setTecnicoDestinoId(e.target.value)}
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
                
                {tecnicos.filter(t => t.id !== tecnicoOrigenId).length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-gray-600">No hay otros técnicos disponibles</p>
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
                onClick={redistribuirTicket}
                disabled={!tecnicoDestinoId}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed cursor-pointer"
              >
                Redistribuir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
