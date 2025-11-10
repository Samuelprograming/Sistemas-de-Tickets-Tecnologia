
import { useState, useEffect } from 'react';
import { TicketStorage } from '../../data/storage';

interface Notificacion {
  id: string;
  tipo: 'nuevo_ticket' | 'ticket_asignado' | 'ticket_actualizado';
  titulo: string;
  mensaje: string;
  fecha: string;
  leida: boolean;
  ticketId?: string;
}

interface NotificationBellProps {
  usuarioRol: 'solicitante' | 'tecnico' | 'administrador';
}

export default function NotificationBell({ usuarioRol }: NotificationBellProps) {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [mostrarDropdown, setMostrarDropdown] = useState(false);
  const [sonidoHabilitado, setSonidoHabilitado] = useState(true);
  const [ultimaVerificacion, setUltimaVerificacion] = useState(Date.now());

  // Obtener usuario actual
  const usuarioActual = JSON.parse(localStorage.getItem('usuario_actual') || '{}');

  useEffect(() => {
    if (usuarioRol !== 'tecnico') return;

    // Verificar nuevos tickets cada 5 segundos
    const interval = setInterval(() => {
      verificarNuevosTickets();
    }, 5000);

    return () => clearInterval(interval);
  }, [usuarioRol, ultimaVerificacion]);

  const verificarNuevosTickets = () => {
    if (usuarioRol !== 'tecnico') return;

    const todosLosTickets = TicketStorage.obtenerTodos();
    const ticketsDelTecnico = todosLosTickets.filter(ticket => 
      ticket.tecnico_asignado === usuarioActual.id
    );

    // Buscar tickets nuevos desde la última verificación
    const ticketsNuevos = ticketsDelTecnico.filter(ticket => {
      const fechaCreacion = new Date(ticket.fecha_creacion).getTime();
      return fechaCreacion > ultimaVerificacion && ticket.estado === 'pendiente';
    });

    if (ticketsNuevos.length > 0) {
      // Crear notificaciones para los tickets nuevos
      const nuevasNotificaciones = ticketsNuevos.map(ticket => ({
        id: `notif_${ticket.id}_${Date.now()}`,
        tipo: 'nuevo_ticket' as const,
        titulo: 'Nuevo Ticket Asignado',
        mensaje: `${ticket.numero_ticket}: ${ticket.descripcion.substring(0, 50)}...`,
        fecha: new Date().toISOString(),
        leida: false,
        ticketId: ticket.id
      }));

      setNotificaciones(prev => [...nuevasNotificaciones, ...prev.slice(0, 9)]);
      
      // Reproducir sonido si está habilitado
      if (sonidoHabilitado) {
        reproducirSonidoNotificacion();
      }

      setUltimaVerificacion(Date.now());
    }
  };

  const reproducirSonidoNotificacion = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Crear una secuencia de tonos más llamativa para técnicos
      const frequencies = [800, 1000, 800, 1200];
      let startTime = audioContext.currentTime;
      
      frequencies.forEach((freq, index) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.setValueAtTime(freq, startTime);
        gainNode.gain.setValueAtTime(0.4, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + 0.3);
        
        startTime += 0.4;
      });
    } catch (error) {
      console.log('No se pudo reproducir el sonido de notificación');
    }
  };

  const marcarComoLeida = (notificacionId: string) => {
    setNotificaciones(prev => 
      prev.map(notif => 
        notif.id === notificacionId 
          ? { ...notif, leida: true }
          : notif
      )
    );
  };

  const marcarTodasComoLeidas = () => {
    setNotificaciones(prev => 
      prev.map(notif => ({ ...notif, leida: true }))
    );
  };

  const notificacionesNoLeidas = notificaciones.filter(n => !n.leida).length;

  const getIconoTipo = (tipo: string) => {
    switch (tipo) {
      case 'nuevo_ticket': return 'ri-ticket-line';
      case 'ticket_asignado': return 'ri-user-add-line';
      case 'ticket_actualizado': return 'ri-refresh-line';
      default: return 'ri-notification-line';
    }
  };

  const getColorTipo = (tipo: string) => {
    switch (tipo) {
      case 'nuevo_ticket': return 'text-blue-600';
      case 'ticket_asignado': return 'text-green-600';
      case 'ticket_actualizado': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  const formatearFecha = (fecha: string) => {
    const ahora = new Date();
    const fechaNotif = new Date(fecha);
    const diferencia = ahora.getTime() - fechaNotif.getTime();
    const minutos = Math.floor(diferencia / (1000 * 60));
    
    if (minutos < 1) return 'Ahora';
    if (minutos < 60) return `${minutos}m`;
    if (minutos < 1440) return `${Math.floor(minutos / 60)}h`;
    return `${Math.floor(minutos / 1440)}d`;
  };

  // Solo mostrar para técnicos y administradores
  if (usuarioRol === 'solicitante') return null;

  return (
    <div className="relative">
      <button
        onClick={() => setMostrarDropdown(!mostrarDropdown)}
        className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full cursor-pointer"
      >
        <i className="ri-notification-line text-xl"></i>
        {notificacionesNoLeidas > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
            {notificacionesNoLeidas > 9 ? '9+' : notificacionesNoLeidas}
          </span>
        )}
      </button>

      {mostrarDropdown && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Notificaciones</h3>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setSonidoHabilitado(!sonidoHabilitado)}
                  className={`p-1 rounded cursor-pointer ${
                    sonidoHabilitado ? 'text-blue-600' : 'text-gray-400'
                  }`}
                  title={sonidoHabilitado ? 'Desactivar sonido' : 'Activar sonido'}
                >
                  <i className={sonidoHabilitado ? 'ri-volume-up-line' : 'ri-volume-mute-line'}></i>
                </button>
                {notificacionesNoLeidas > 0 && (
                  <button
                    onClick={marcarTodasComoLeidas}
                    className="text-sm text-blue-600 hover:text-blue-800 cursor-pointer"
                  >
                    Marcar todas como leídas
                  </button>
                )}
              </div>
            </div>
            {usuarioRol === 'tecnico' && (
              <div className="mt-2 flex items-center space-x-2 text-xs text-gray-600">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>Verificando nuevos tickets cada 5 segundos</span>
              </div>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notificaciones.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                <i className="ri-notification-off-line text-2xl mb-2"></i>
                <p>No hay notificaciones</p>
                {usuarioRol === 'tecnico' && (
                  <p className="text-xs mt-1">Los nuevos tickets aparecerán aquí automáticamente</p>
                )}
              </div>
            ) : (
              notificaciones.map((notificacion) => (
                <div
                  key={notificacion.id}
                  className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                    !notificacion.leida ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => marcarComoLeida(notificacion.id)}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      !notificacion.leida ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      <i className={`${getIconoTipo(notificacion.tipo)} ${getColorTipo(notificacion.tipo)}`}></i>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className={`text-sm font-medium ${
                          !notificacion.leida ? 'text-gray-900' : 'text-gray-700'
                        }`}>
                          {notificacion.titulo}
                        </p>
                        <span className="text-xs text-gray-500">
                          {formatearFecha(notificacion.fecha)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        {notificacion.mensaje}
                      </p>
                      {!notificacion.leida && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {notificaciones.length > 0 && (
            <div className="p-3 border-t border-gray-200 text-center">
              <button 
                onClick={() => setNotificaciones([])}
                className="text-sm text-gray-600 hover:text-gray-800 cursor-pointer"
              >
                Limpiar todas las notificaciones
              </button>
            </div>
          )}
        </div>
      )}

      {/* Overlay para cerrar dropdown */}
      {mostrarDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setMostrarDropdown(false)}
        ></div>
      )}
    </div>
  );
}
