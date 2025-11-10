
import { useState, useEffect } from 'react';
import { TicketStorage } from '../../../data/storage';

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
  usuario_id: string;
  tecnico_asignado?: string;
  fecha_creacion: string;
  fecha_actualizacion?: string;
  comentarios?: any[];
}

interface Usuario {
  id: string;
  nombre: string;
  rol: string;
}

export default function TicketList() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [filtroPrioridad, setFiltroPrioridad] = useState<string>('todas');
  const [busqueda, setBusqueda] = useState('');
  const [usuarioActual, setUsuarioActual] = useState<Usuario | null>(null);
  const [ticketSeleccionado, setTicketSeleccionado] = useState<Ticket | null>(null);
  const [mostrarDetalle, setMostrarDetalle] = useState(false);

  useEffect(() => {
    // Obtener usuario actual
    const usuarioGuardado = localStorage.getItem('usuario_actual');
    if (usuarioGuardado) {
      const usuario = JSON.parse(usuarioGuardado);
      setUsuarioActual(usuario);
    }

    cargarTickets();
    
    // Actualizar cada 10 segundos para sincronización en tiempo real
    const interval = setInterval(cargarTickets, 10000);
    return () => clearInterval(interval);
  }, []);

  const cargarTickets = () => {
    const usuarioGuardado = localStorage.getItem('usuario_actual');
    if (usuarioGuardado) {
      const usuario = JSON.parse(usuarioGuardado);
      
      // Obtener tickets del usuario actual
      const ticketsUsuario = TicketStorage.obtenerPorUsuario(usuario.id);
      setTickets(ticketsUsuario);
    }
  };

  const ticketsFiltrados = tickets.filter(ticket => {
    const coincideBusqueda = 
      ticket.numero_ticket.toLowerCase().includes(busqueda.toLowerCase()) ||
      ticket.tipoFalla.toLowerCase().includes(busqueda.toLowerCase()) ||
      ticket.codigoComputador.toLowerCase().includes(busqueda.toLowerCase());
    
    const coincideEstado = filtroEstado === 'todos' || ticket.estado === filtroEstado;
    const coincidePrioridad = filtroPrioridad === 'todas' || ticket.prioridad === filtroPrioridad;
    
    return coincideBusqueda && coincideEstado && coincidePrioridad;
  });

  const obtenerColorEstado = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800';
      case 'en_proceso':
        return 'bg-blue-100 text-blue-800';
      case 'resuelto':
        return 'bg-green-100 text-green-800';
      case 'cerrado':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const obtenerColorPrioridad = (prioridad: string) => {
    switch (prioridad) {
      case 'alta':
        return 'bg-red-100 text-red-800';
      case 'media':
        return 'bg-yellow-100 text-yellow-800';
      case 'baja':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const obtenerIconoEstado = (estado: string) => {
    switch (estado) {
      case 'pendiente':
        return 'ri-time-line';
      case 'en_proceso':
        return 'ri-tools-line';
      case 'resuelto':
        return 'ri-check-line';
      case 'cerrado':
        return 'ri-close-line';
      default:
        return 'ri-question-line';
    }
  };

  // Función para verificar si el ticket tiene detalles adicionales
  const tieneDetalles = (ticket: Ticket) => {
    return ticket.comentarios && ticket.comentarios.length > 0 || 
           ticket.fecha_actualizacion ||
           ticket.tecnico_asignado ||
           (ticket.descripcion && ticket.descripcion.length > 100);
  };

  const verDetalle = (ticket: Ticket) => {
    setTicketSeleccionado(ticket);
    setMostrarDetalle(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Mis Tickets</h2>
        <p className="text-gray-600">Gestiona y da seguimiento a tus solicitudes de soporte técnico</p>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Buscar Ticket
            </label>
            <div className="relative">
              <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                placeholder="Buscar por número, tipo o código..."
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estado
            </label>
            <div className="relative">
              <select
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
                className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none"
              >
                <option value="todos">Todos los estados</option>
                <option value="pendiente">Pendiente</option>
                <option value="en_proceso">En Proceso</option>
                <option value="resuelto">Resuelto</option>
                <option value="cerrado">Cerrado</option>
              </select>
              <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Prioridad
            </label>
            <div className="relative">
              <select
                value={filtroPrioridad}
                onChange={(e) => setFiltroPrioridad(e.target.value)}
                className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none"
              >
                <option value="todas">Todas las prioridades</option>
                <option value="alta">Alta</option>
                <option value="media">Media</option>
                <option value="baja">Baja</option>
              </select>
              <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de Tickets */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Tickets Encontrados ({ticketsFiltrados.length})
          </h3>
        </div>
        
        {ticketsFiltrados.length === 0 ? (
          <div className="text-center py-12">
            <i className="ri-ticket-line text-4xl text-gray-300 mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hay tickets</h3>
            <p className="text-gray-500">
              {tickets.length === 0 
                ? 'Aún no has creado ningún ticket de soporte.'
                : 'No se encontraron tickets con los filtros aplicados.'
              }
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {ticketsFiltrados.map((ticket) => (
              <div key={ticket.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="text-lg font-semibold text-gray-900">
                        {ticket.numero_ticket}
                      </h4>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${obtenerColorEstado(ticket.estado)}`}>
                        <i className={`${obtenerIconoEstado(ticket.estado)} mr-1`}></i>
                        {ticket.estado.replace('_', ' ').charAt(0).toUpperCase() + ticket.estado.replace('_', ' ').slice(1)}
                      </span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${obtenerColorPrioridad(ticket.prioridad)}`}>
                        Prioridad {ticket.prioridad.charAt(0).toUpperCase() + ticket.prioridad.slice(1)}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                      <div>
                        <p className="text-sm text-gray-600">
                          <strong>Tipo de Falla:</strong> {ticket.tipoFalla}
                        </p>
                        <p className="text-sm text-gray-600">
                          <strong>Equipo:</strong> {ticket.codigoComputador}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">
                          <strong>Área:</strong> {ticket.area}
                        </p>
                        <p className="text-sm text-gray-600">
                          <strong>Creado:</strong> {ticket.fecha_creacion}
                        </p>
                      </div>
                    </div>
                    
                    {ticket.descripcion && (
                      <div className="mb-3">
                        <p className="text-sm text-gray-600">
                          <strong>Descripción:</strong>
                        </p>
                        <p className="text-sm text-gray-700 mt-1 bg-gray-50 p-2 rounded">
                          {ticket.descripcion.length > 100 ? `${ticket.descripcion.substring(0, 100)}...` : ticket.descripcion}
                        </p>
                      </div>
                    )}
                    
                    {ticket.fecha_actualizacion && (
                      <p className="text-xs text-gray-500">
                        Última actualización: {ticket.fecha_actualizacion}
                      </p>
                    )}
                  </div>
                  
                  <div className="ml-4 flex flex-col items-end space-y-2">
                    {/* Solo mostrar "Ver Detalles" si hay detalles adicionales */}
                    {tieneDetalles(ticket) && (
                      <button 
                        onClick={() => verDetalle(ticket)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium cursor-pointer whitespace-nowrap"
                      >
                        <i className="ri-eye-line mr-1"></i>
                        Ver Detalles
                      </button>
                    )}
                    
                    {ticket.estado === 'resuelto' && (
                      <button className="text-green-600 hover:text-green-800 text-sm font-medium cursor-pointer whitespace-nowrap">
                        <i className="ri-check-double-line mr-1"></i>
                        Confirmar Solución
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
              {/* Información completa del ticket */}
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
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Estado Actual</label>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${obtenerColorEstado(ticketSeleccionado.estado)}`}>
                      {ticketSeleccionado.estado.replace('_', ' ').charAt(0).toUpperCase() + ticketSeleccionado.estado.replace('_', ' ').slice(1)}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${obtenerColorPrioridad(ticketSeleccionado.prioridad)}`}>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción Completa del Problema</label>
                <p className="text-gray-900 bg-gray-50 p-4 rounded-lg">{ticketSeleccionado.descripcion}</p>
              </div>

              {/* Comentarios y seguimiento */}
              {ticketSeleccionado.comentarios && ticketSeleccionado.comentarios.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Comentarios y Seguimiento</h3>
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {ticketSeleccionado.comentarios.map((comentario) => (
                      <div key={comentario.id} className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">{comentario.usuario_nombre}</span>
                          <span className="text-xs text-gray-500">{comentario.fecha}</span>
                        </div>
                        <p className="text-gray-700">{comentario.mensaje}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
