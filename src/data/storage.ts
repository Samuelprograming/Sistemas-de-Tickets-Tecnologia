// Sistema de almacenamiento local para el sistema de tickets
// Este archivo maneja toda la persistencia de datos en localStorage

export interface Usuario {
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

export interface Ticket {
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
  comentarios?: Comentario[];
}

export interface Comentario {
  id: string;
  ticket_id: string;
  usuario_id: string;
  usuario_nombre: string;
  mensaje: string;
  fecha: string;
  tipo: 'comentario' | 'actualizacion_estado';
}

export interface Notificacion {
  id: string;
  ticket_id?: string;
  numero_ticket?: string;
  tipo: 'nuevo_ticket' | 'ticket_asignado' | 'ticket_actualizado' | 'comentario';
  mensaje: string;
  fecha: string;
  leida: boolean;
  usuario_destino?: string;
}

// Claves de localStorage
const STORAGE_KEYS = {
  USUARIOS: 'usuarios_sistema',
  TICKETS: 'tickets_sistema',
  NOTIFICACIONES: 'notificaciones_sistema',
  USUARIO_ACTUAL: 'usuario_actual'
};

// Funciones de gestión de usuarios
export const UsuarioStorage = {
  obtenerTodos: (): Usuario[] => {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USUARIOS) || '[]');
  },

  guardar: (usuarios: Usuario[]): void => {
    localStorage.setItem(STORAGE_KEYS.USUARIOS, JSON.stringify(usuarios));
  },

  crear: (usuario: Omit<Usuario, 'id' | 'fecha_creacion'>): Usuario => {
    const usuarios = UsuarioStorage.obtenerTodos();
    const nuevoUsuario: Usuario = {
      ...usuario,
      id: `user_${Date.now()}`,
      fecha_creacion: new Date().toISOString()
    };
    
    usuarios.push(nuevoUsuario);
    UsuarioStorage.guardar(usuarios);
    return nuevoUsuario;
  },

  actualizar: (id: string, datosActualizados: Partial<Usuario>): Usuario | null => {
    const usuarios = UsuarioStorage.obtenerTodos();
    const indice = usuarios.findIndex(u => u.id === id);
    
    if (indice === -1) return null;
    
    usuarios[indice] = { ...usuarios[indice], ...datosActualizados };
    UsuarioStorage.guardar(usuarios);
    return usuarios[indice];
  },

  obtenerPorId: (id: string): Usuario | null => {
    const usuarios = UsuarioStorage.obtenerTodos();
    return usuarios.find(u => u.id === id) || null;
  },

  obtenerPorEmail: (email: string): Usuario | null => {
    const usuarios = UsuarioStorage.obtenerTodos();
    return usuarios.find(u => u.email === email) || null;
  }
};

// Funciones de gestión de tickets
export const TicketStorage = {
  obtenerTodos: (): Ticket[] => {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.TICKETS) || '[]');
  },

  guardar: (tickets: Ticket[]): void => {
    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(tickets));
  },

  crear: (ticket: Omit<Ticket, 'id' | 'numero_ticket' | 'fecha_creacion'>): Ticket => {
    const tickets = TicketStorage.obtenerTodos();
    const numeroTicket = `TK-${Date.now().toString().slice(-6)}`;
    
    const nuevoTicket: Ticket = {
      ...ticket,
      id: `ticket_${Date.now()}`,
      numero_ticket: numeroTicket,
      fecha_creacion: new Date().toLocaleString('es-CO', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    };
    
    tickets.push(nuevoTicket);
    TicketStorage.guardar(tickets);
    return nuevoTicket;
  },

  actualizar: (id: string, datosActualizados: Partial<Ticket>): Ticket | null => {
    const tickets = TicketStorage.obtenerTodos();
    const indice = tickets.findIndex(t => t.id === id);
    
    if (indice === -1) return null;
    
    tickets[indice] = { 
      ...tickets[indice], 
      ...datosActualizados,
      fecha_actualizacion: new Date().toLocaleString('es-CO', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    };
    
    TicketStorage.guardar(tickets);
    return tickets[indice];
  },

  obtenerPorId: (id: string): Ticket | null => {
    const tickets = TicketStorage.obtenerTodos();
    return tickets.find(t => t.id === id) || null;
  },

  obtenerPorUsuario: (usuarioId: string): Ticket[] => {
    const tickets = TicketStorage.obtenerTodos();
    return tickets.filter(t => t.usuario_id === usuarioId);
  },

  obtenerPorTecnico: (tecnicoId: string): Ticket[] => {
    const tickets = TicketStorage.obtenerTodos();
    return tickets.filter(t => t.tecnico_asignado === tecnicoId);
  }
};

// Funciones de gestión de notificaciones
export const NotificacionStorage = {
  obtenerTodas: (): Notificacion[] => {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTIFICACIONES) || '[]');
  },

  guardar: (notificaciones: Notificacion[]): void => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICACIONES, JSON.stringify(notificaciones));
  },

  crear: (notificacion: Omit<Notificacion, 'id' | 'fecha'>): Notificacion => {
    const notificaciones = NotificacionStorage.obtenerTodas();
    
    const nuevaNotificacion: Notificacion = {
      ...notificacion,
      id: `notif_${Date.now()}`,
      fecha: new Date().toISOString()
    };
    
    notificaciones.push(nuevaNotificacion);
    NotificacionStorage.guardar(notificaciones);
    return nuevaNotificacion;
  },

  marcarComoLeida: (id: string): void => {
    const notificaciones = NotificacionStorage.obtenerTodas();
    const indice = notificaciones.findIndex(n => n.id === id);
    
    if (indice !== -1) {
      notificaciones[indice].leida = true;
      NotificacionStorage.guardar(notificaciones);
    }
  },

  obtenerPorUsuario: (usuarioId: string): Notificacion[] => {
    const notificaciones = NotificacionStorage.obtenerTodas();
    return notificaciones.filter(n => 
      !n.usuario_destino || n.usuario_destino === usuarioId
    );
  }
};

// Función para inicializar datos por defecto
export const inicializarSistema = (): void => {
  const usuarios = UsuarioStorage.obtenerTodos();
  
  // Si no hay usuarios, crear administrador por defecto
  if (usuarios.length === 0) {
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
    
    UsuarioStorage.guardar([adminPorDefecto]);
  }
};

// Función para limpiar todos los datos (útil para desarrollo)
export const limpiarTodosSistema = (): void => {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
};