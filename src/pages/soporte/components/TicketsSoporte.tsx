
import { useState, useEffect } from 'react';
import { TicketStorage, UsuarioStorage, type Ticket, type Usuario } from '../../../data/storage';

export default function TicketsSoporte() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [ticketsHistorial, setTicketsHistorial] = useState<Ticket[]>([]);
  const [ticketSeleccionado, setTicketSeleccionado] = useState<Ticket | null>(null);
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroPrioridad, setFiltroPrioridad] = useState('todas');
  const [busqueda, setBusqueda] = useState('');
  const [mostrarDetalle, setMostrarDetalle] = useState(false);
  const [comentario, setComentario] = useState('');
  const [ultimaActualizacion, setUltimaActualizacion] = useState(Date.now());
  const [vistaActual, setVistaActual] = useState<'activos' | 'historial'>('activos');

  // Obtener usuario actual
  const usuarioActual = JSON.parse(localStorage.getItem('usuario_actual') || '{}');

  useEffect(() => {
    cargarTickets();
    
    // Actualizar cada 3 segundos para sincronización en tiempo real
    const interval = setInterval(() => {
      cargarTickets();
      verificarNuevosTickets();
    }, 3000);
    
    return () => clearInterval(interval);
  }, []);

  const cargarTickets = () => {
    const todosLosTickets = TicketStorage.obtenerTodos();
    
    // Separar tickets activos (pendiente, en_proceso) del historial (resuelto, cerrado)
    const ticketsActivos = todosLosTickets.filter(ticket => 
      ticket.estado === 'pendiente' || ticket.estado === 'en_proceso'
    );
    
    const ticketsCompletados = todosLosTickets.filter(ticket => 
      ticket.estado === 'resuelto' || ticket.estado === 'cerrado'
    );
    
    setTickets(ticketsActivos);
    setTicketsHistorial(ticketsCompletados);
  };

  const verificarNuevosTickets = () => {
    const todosLosTickets = TicketStorage.obtenerTodos();
    
    // Verificar si hay tickets nuevos (sin asignar o recién creados)
    const ticketsNuevos = todosLosTickets.filter(ticket => {
      const fechaTicket = new Date(ticket.fecha_creacion).getTime();
      return fechaTicket > ultimaActualizacion && ticket.estado === 'pendiente';
    });

    if (ticketsNuevos.length > 0) {
      // Reproducir sonido de notificación
      reproducirSonidoNotificacion();
      
      // Mostrar notificación visual
      mostrarNotificacionNuevoTicket(ticketsNuevos[0]);
      
      setUltimaActualizacion(Date.now());
    }
  };

  const reproducirSonidoNotificacion = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Crear una secuencia de tonos más llamativa
      const frequencies = [800, 1000, 800];
      let startTime = audioContext.currentTime;
      
      frequencies.forEach((freq, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(freq, startTime);
        gainNode.gain.setValueAtTime(0.3, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.2);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + 0.2);
        
        startTime += 0.3;
      });
    } catch (error) {
      console.log('No se pudo reproducir el sonido de notificación');
    }
  };

  const mostrarNotificacionNuevoTicket = (ticket: Ticket) => {
    // Crear notificación del navegador si está permitido
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Nuevo Ticket Disponible', {
        body: `${ticket.numero_ticket}: ${ticket.descripcion.substring(0, 50)}...`,
        icon: '/favicon.ico'
      });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification('Nuevo Ticket Disponible', {
            body: `${ticket.numero_ticket}: ${ticket.descripcion.substring(0, 50)}...`,
            icon: '/favicon.ico'
          });
        }
      });
    }

    // Mostrar alerta visual en la página
    const alertDiv = document.createElement('div');
    alertDiv.className = 'fixed top-4 right-4 bg-blue-600 text-white p-4 rounded-lg shadow-lg z-50 animate-bounce';
    alertDiv.innerHTML = `
      <div class="flex items-center space-x-3">
        <i class="ri-notification-line text-xl"></i>
        <div>
          <p class="font-semibold">¡Nuevo Ticket Disponible!</p>
          <p class="text-sm">${ticket.numero_ticket}: ${ticket.area}</p>
        </div>
      </div>
    `;
    
    document.body.appendChild(alertDiv);
    
    // Remover la alerta después de 5 segundos
    setTimeout(() => {
      if (alertDiv.parentNode) {
        alertDiv.parentNode.removeChild(alertDiv);
      }
    }, 5000);
  };

  // Obtener tickets según la vista actual
  const ticketsParaMostrar = vistaActual === 'activos' ? tickets : ticketsHistorial;

  const ticketsFiltrados = ticketsParaMostrar.filter(ticket => {
    const cumpleFiltroEstado = filtroEstado === 'todos' || ticket.estado === filtroEstado;
    const cumpleFiltroPrioridad = filtroPrioridad === 'todas' || ticket.prioridad === filtroPrioridad;
    const cumpleBusqueda = ticket.numero_ticket.toLowerCase().includes(busqueda.toLowerCase()) ||
                          ticket.descripcion.toLowerCase().includes(busqueda.toLowerCase()) ||
                          ticket.area.toLowerCase().includes(busqueda.toLowerCase());
    
    return cumpleFiltroEstado && cumpleFiltroPrioridad && cumpleBusqueda;
  });

  const tomarTicket = (ticketId: string) => {
    const ticketActualizado = TicketStorage.actualizar(ticketId, { 
      estado: 'en_proceso',
      tecnico_asignado: usuarioActual.id,
      fecha_actualizacion: new Date().toLocaleString('es-CO')
    });
    if (ticketActualizado) {
      cargarTickets();
    }
  };

  const resolverTicket = (ticketId: string) => {
    const ticketActualizado = TicketStorage.actualizar(ticketId, { 
      estado: 'resuelto',
      fecha_actualizacion: new Date().toLocaleString('es-CO')
    });
    if (ticketActualizado) {
      cargarTickets();
    }
  };

  const cerrarTicket = (ticketId: string) => {
    const ticketActualizado = TicketStorage.actualizar(ticketId, { 
      estado: 'cerrado',
      fecha_actualizacion: new Date().toLocaleString('es-CO')
    });
    if (ticketActualizado) {
      cargarTickets();
    }
  };

  const agregarComentario = (ticketId: string, mensaje: string) => {
    const ticket = [...tickets, ...ticketsHistorial].find(t => t.id === ticketId);
    if (!ticket || !mensaje.trim()) return;

    const comentarios = ticket.comentarios || [];
    const nuevoComentario = {
      id: `comment_${Date.now()}`,
      ticket_id: ticketId,
      usuario_id: usuarioActual.id,
      usuario_nombre: usuarioActual.nombre,
      mensaje: mensaje,
      fecha: new Date().toLocaleString('es-CO'),
      tipo: 'comentario' as const
    };
    
    comentarios.push(nuevoComentario);
    const ticketActualizado = TicketStorage.actualizar(ticketId, { 
      comentarios,
      fecha_actualizacion: new Date().toLocaleString('es-CO')
    });
    
    if (ticketActualizado) {
      cargarTickets();
      setTicketSeleccionado(ticketActualizado);
    }
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'pendiente': return 'bg-yellow-100 text-yellow-800';
      case 'en_proceso': return 'bg-blue-100 text-blue-800';
      case 'resuelto': return 'bg-green-100 text-green-800';
      case 'cerrado': return 'bg-gray-100 text-gray-800';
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

  const formatearEstado = (estado: string) => {
    switch (estado) {
      case 'pendiente': return 'Pendiente';
      case 'en_proceso': return 'En Proceso';
      case 'resuelto': return 'Resuelto';
      case 'cerrado': return 'Cerrado';
      default: return estado;
    }
  };

  // Obtener nombre del técnico asignado
  const obtenerNombreTecnico = (tecnicoId: string) => {
    if (!tecnicoId) return 'Sin asignar';
    const usuarios = UsuarioStorage.obtenerTodos();
    const tecnico = usuarios.find(u => u.id === tecnicoId);
    return tecnico ? tecnico.nombre : 'Técnico no encontrado';
  };

  // Verificar si el ticket puede ser tomado por el técnico actual
  const puedeTomarTicket = (ticket: Ticket) => {
    return ticket.estado === 'pendiente' && (!ticket.tecnico_asignado || ticket.tecnico_asignado === '');
  };

  // Verificar si el ticket pertenece al técnico actual
  const esTicketDelTecnico = (ticket: Ticket) => {
    return ticket.tecnico_asignado === usuarioActual.id;
  };

  // Solicitar permisos de notificación al cargar el componente
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Header con pestañas */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestión de Tickets</h2>
          <div className="flex items-center space-x-2 text-sm text-gray-600 mt-1">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>En tiempo real</span>
            </div>
            <span>•</span>
            <span>Sonido activado</span>
          </div>
        </div>
        
        {/* Pestañas */}
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setVistaActual('activos')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
              vistaActual === 'activos'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <i className="ri-ticket-line mr-2"></i>
            Tickets Activos ({tickets.length})
          </button>
          <button
            onClick={() => setVistaActual('historial')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
              vistaActual === 'historial'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <i className="ri-history-line mr-2"></i>
            Historial ({ticketsHistorial.length})
          </button>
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
                placeholder="Número, descripción o área..."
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
              <option value="todos">Todos los estados</option>
              {vistaActual === 'activos' ? (
                <>
                  <option value="pendiente">Pendiente</option>
                  <option value="en_proceso">En Proceso</option>
                </>
              ) : (
                <>
                  <option value="resuelto">Resuelto</option>
                  <option value="cerrado">Cerrado</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
            <select
              value={filtroPrioridad}
              onChange={(e) => setFiltroPrioridad(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-8"
            >
              <option value="todas">Todas las prioridades</option>
              <option value="alta">Alta</option>
              <option value="media">Media</option>
              <option value="baja">Baja</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setFiltroEstado('todos');
                setFiltroPrioridad('todas');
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

      {/* Lista de tickets */}
      {ticketsFiltrados.length === 0 ? (
        <div className="bg-white rounded-lg p-8 text-center border border-gray-200">
          <i className={`${vistaActual === 'activos' ? 'ri-ticket-line' : 'ri-history-line'} text-4xl text-gray-400 mb-4`}></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {vistaActual === 'activos' ? 'No hay tickets activos' : 'No hay tickets en el historial'}
          </h3>
          <p className="text-gray-600">
            {ticketsParaMostrar.length === 0 
              ? (vistaActual === 'activos' 
                  ? 'Todos los tickets han sido procesados.' 
                  : 'Aún no hay tickets completados.')
              : 'No se encontraron tickets con los filtros aplicados.'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {ticketsFiltrados.map((ticket) => (
            <div
              key={ticket.id}
              className={`bg-white rounded-lg p-6 shadow-sm border transition-shadow ${
                esTicketDelTecnico(ticket) ? 'border-blue-300 bg-blue-50' : 'border-gray-200 hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{ticket.numero_ticket}</h3>
                  <p className="text-sm text-gray-600">{ticket.area}</p>
                  <p className="text-xs text-gray-500 mt-1">Solicitante: {ticket.solicitante}</p>
                  {ticket.tecnico_asignado && (
                    <p className="text-xs text-blue-600 mt-1">
                      <i className="ri-user-line mr-1"></i>
                      Técnico: {obtenerNombreTecnico(ticket.tecnico_asignado)}
                    </p>
                  )}
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPrioridadColor(ticket.prioridad)}`}>
                  {ticket.prioridad.charAt(0).toUpperCase() + ticket.prioridad.slice(1)}
                </span>
              </div>

              <p className="text-gray-700 text-sm mb-4 line-clamp-2">{ticket.descripcion}</p>

              <div className="flex items-center justify-between mb-4">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEstadoColor(ticket.estado)}`}>
                  {formatearEstado(ticket.estado)}
                </span>
                <span className="text-xs text-gray-500">{ticket.fecha_creacion}</span>
              </div>

              {ticket.codigoComputador && (
                <div className="mb-4 pt-3 border-t border-gray-100">
                  <span className="text-xs text-gray-600">
                    <i className="ri-computer-line mr-1"></i>
                    {ticket.codigoComputador}
                  </span>
                </div>
              )}

              {/* Botones de acción - solo para tickets activos */}
              <div className="flex flex-wrap gap-2">
                {vistaActual === 'activos' && (
                  <>
                    {puedeTomarTicket(ticket) && (
                      <button
                        onClick={() => tomarTicket(ticket.id)}
                        className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-play-line mr-1"></i>
                        Tomar
                      </button>
                    )}
                    
                    {ticket.estado === 'en_proceso' && esTicketDelTecnico(ticket) && (
                      <button
                        onClick={() => resolverTicket(ticket.id)}
                        className="flex-1 bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 text-sm font-medium cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-check-line mr-1"></i>
                        Resolver
                      </button>
                    )}
                    
                    {ticket.estado === 'resuelto' && esTicketDelTecnico(ticket) && (
                      <button
                        onClick={() => cerrarTicket(ticket.id)}
                        className="flex-1 bg-gray-600 text-white px-3 py-2 rounded-lg hover:bg-gray-700 text-sm font-medium cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-close-line mr-1"></i>
                        Cerrar
                      </button>
                    )}
                  </>
                )}

                <button
                  onClick={() => {
                    setTicketSeleccionado(ticket);
                    setMostrarDetalle(true);
                  }}
                  className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 text-sm font-medium cursor-pointer whitespace-nowrap"
                >
                  <i className="ri-eye-line mr-1"></i>
                  Ver
                </button>
              </div>

              {/* Indicador visual para tickets del técnico */}
              {esTicketDelTecnico(ticket) && (
                <div className="mt-3 pt-3 border-t border-blue-200">
                  <span className="text-xs text-blue-600 font-medium">
                    <i className="ri-star-line mr-1"></i>
                    Tu ticket asignado
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal de detalle del ticket */}
      {mostrarDetalle && ticketSeleccionado && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">
                  Detalle del Ticket - {ticketSeleccionado.numero_ticket}
                </h2>
                <button
                  onClick={() => setMostrarDetalle(false)}
                  className="text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Información del ticket */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Solicitante</label>
                    <p className="text-gray-900">{ticketSeleccionado.solicitante}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Área</label>
                    <p className="text-gray-900">{ticketSeleccionado.area}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Falla</label>
                    <p className="text-gray-900">{ticketSeleccionado.tipoFalla}</p>
                  </div>
                  {ticketSeleccionado.codigoComputador && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Código del Computador</label>
                      <p className="text-gray-900">{ticketSeleccionado.codigoComputador}</p>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Técnico Asignado</label>
                    <p className="text-gray-900">{obtenerNombreTecnico(ticketSeleccionado.tecnico_asignado)}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estado Actual</label>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getEstadoColor(ticketSeleccionado.estado)}`}>
                      {formatearEstado(ticketSeleccionado.estado)}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getPrioridadColor(ticketSeleccionado.prioridad)}`}>
                      {ticketSeleccionado.prioridad.charAt(0).toUpperCase() + ticketSeleccionado.prioridad.slice(1)}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Creación</label>
                    <p className="text-gray-900">{ticketSeleccionado.fecha_creacion}</p>
                  </div>
                  {ticketSeleccionado.fecha_actualizacion && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Última Actualización</label>
                      <p className="text-gray-900">{ticketSeleccionado.fecha_actualizacion}</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción del Problema</label>
                <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{ticketSeleccionado.descripcion}</p>
              </div>

              {/* Acciones rápidas - solo para tickets activos */}
              {vistaActual === 'activos' && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-3">Acciones Rápidas</h3>
                  <div className="flex flex-wrap gap-3">
                    {puedeTomarTicket(ticketSeleccionado) && (
                      <button
                        onClick={() => {
                          tomarTicket(ticketSeleccionado.id);
                          setMostrarDetalle(false);
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-play-line mr-2"></i>
                        Tomar Ticket
                      </button>
                    )}
                    
                    {ticketSeleccionado.estado === 'en_proceso' && esTicketDelTecnico(ticketSeleccionado) && (
                      <button
                        onClick={() => {
                          resolverTicket(ticketSeleccionado.id);
                          setMostrarDetalle(false);
                        }}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-check-line mr-2"></i>
                        Marcar como Resuelto
                      </button>
                    )}
                    
                    {ticketSeleccionado.estado === 'resuelto' && esTicketDelTecnico(ticketSeleccionado) && (
                      <button
                        onClick={() => {
                          cerrarTicket(ticketSeleccionado.id);
                          setMostrarDetalle(false);
                        }}
                        className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-close-line mr-2"></i>
                        Cerrar Ticket
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Comentarios */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Comentarios y Seguimiento</h3>
                
                {/* Agregar comentario solo si es el técnico asignado y el ticket está activo */}
                {vistaActual === 'activos' && esTicketDelTecnico(ticketSeleccionado) && (
                  <div className="mb-4">
                    <textarea
                      value={comentario}
                      onChange={(e) => setComentario(e.target.value)}
                      placeholder="Agregar comentario o actualización..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      rows={3}
                    />
                    <button
                      onClick={() => {
                        agregarComentario(ticketSeleccionado.id, comentario);
                        setComentario('');
                      }}
                      disabled={!comentario.trim()}
                      className="mt-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 cursor-pointer whitespace-nowrap"
                    >
                      <i className="ri-send-plane-line mr-2"></i>
                      Agregar Comentario
                    </button>
                  </div>
                )}

                {/* Lista de comentarios */}
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {ticketSeleccionado.comentarios && ticketSeleccionado.comentarios.length > 0 ? (
                    ticketSeleccionado.comentarios.map((comentario) => (
                      <div key={comentario.id} className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">{comentario.usuario_nombre}</span>
                          <span className="text-xs text-gray-500">{comentario.fecha}</span>
                        </div>
                        <p className="text-gray-700">{comentario.mensaje}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4">No hay comentarios aún</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
