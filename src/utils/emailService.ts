// Servicio de notificaciones por correo electrónico
// Este servicio simula el envío de correos reales para notificaciones de tareas

interface EmailData {
  to: string;
  subject: string;
  body: string;
  priority: 'low' | 'normal' | 'high';
  type: 'nueva_tarea' | 'recordatorio' | 'vencimiento' | 'completada' | 'verificacion' | 'reasignacion';
}

class EmailService {
  private static instance: EmailService;
  private emailQueue: EmailData[] = [];
  private isProcessing = false;

  private constructor() {
    // Iniciar el procesamiento automático de correos
    this.startEmailProcessor();
  }

  public static getInstance(): EmailService {
    if (!EmailService.instance) {
      EmailService.instance = new EmailService();
    }
    return EmailService.instance;
  }

  // Enviar correo de notificación
  public async enviarNotificacion(emailData: EmailData): Promise<boolean> {
    try {
      // Agregar a la cola de correos
      this.emailQueue.push({
        ...emailData,
        body: this.formatearCuerpoCorreo(emailData)
      });

      // Log para desarrollo - en producción esto se conectaría a un servicio real
      console.log('📧 Correo agregado a la cola:', {
        destinatario: emailData.to,
        asunto: emailData.subject,
        tipo: emailData.type,
        prioridad: emailData.priority
      });

      return true;
    } catch (error) {
      console.error('Error al enviar notificación:', error);
      return false;
    }
  }

  // Procesar cola de correos
  private async startEmailProcessor() {
    setInterval(async () => {
      if (this.emailQueue.length > 0 && !this.isProcessing) {
        this.isProcessing = true;
        await this.procesarColaCorreos();
        this.isProcessing = false;
      }
    }, 5000); // Procesar cada 5 segundos
  }

  private async procesarColaCorreos() {
    while (this.emailQueue.length > 0) {
      const email = this.emailQueue.shift();
      if (email) {
        await this.enviarCorreoReal(email);
        // Esperar un poco entre correos para no saturar
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }

  // Simular envío real de correo
  private async enviarCorreoReal(emailData: EmailData): Promise<void> {
    return new Promise((resolve) => {
      // Simular tiempo de envío
      setTimeout(() => {
        console.log('✅ Correo enviado exitosamente:');
        console.log(`   Para: ${emailData.to}`);
        console.log(`   Asunto: ${emailData.subject}`);
        console.log(`   Tipo: ${emailData.type}`);
        console.log(`   Prioridad: ${emailData.priority}`);
        console.log(`   Fecha: ${new Date().toLocaleString('es-CO')}`);
        console.log('---');

        // Guardar en localStorage para historial
        this.guardarEnHistorial(emailData);
        
        resolve();
      }, Math.random() * 2000 + 500); // Entre 0.5 y 2.5 segundos
    });
  }

  private formatearCuerpoCorreo(emailData: EmailData): string {
    const fecha = new Date().toLocaleString('es-CO');
    const firma = `
    
---
Sistema de Gestión de Tickets VVC
Enviado automáticamente el ${fecha}
No responder a este correo.
    `;

    return emailData.body + firma;
  }

  private guardarEnHistorial(emailData: EmailData) {
    const historial = JSON.parse(localStorage.getItem('historial_correos') || '[]');
    historial.unshift({
      ...emailData,
      fechaEnvio: new Date().toISOString(),
      estado: 'enviado'
    });

    // Mantener solo los últimos 100 correos
    if (historial.length > 100) {
      historial.splice(100);
    }

    localStorage.setItem('historial_correos', JSON.stringify(historial));
  }

  // Obtener historial de correos enviados
  public obtenerHistorial(): any[] {
    return JSON.parse(localStorage.getItem('historial_correos') || '[]');
  }

  // Obtener estadísticas de correos
  public obtenerEstadisticas() {
    const historial = this.obtenerHistorial();
    const hoy = new Date().toDateString();
    
    return {
      totalEnviados: historial.length,
      enviadosHoy: historial.filter(email => 
        new Date(email.fechaEnvio).toDateString() === hoy
      ).length,
      porTipo: {
        nueva_tarea: historial.filter(e => e.type === 'nueva_tarea').length,
        recordatorio: historial.filter(e => e.type === 'recordatorio').length,
        vencimiento: historial.filter(e => e.type === 'vencimiento').length,
        completada: historial.filter(e => e.type === 'completada').length,
        verificacion: historial.filter(e => e.type === 'verificacion').length,
        reasignacion: historial.filter(e => e.type === 'reasignacion').length
      },
      enCola: this.emailQueue.length
    };
  }
}

// Funciones de utilidad para diferentes tipos de notificaciones
export const enviarNotificacionTarea = async (
  email: string,
  nombreUsuario: string,
  tituloTarea: string,
  descripcionTarea: string,
  fechaVencimiento: string,
  tipo: 'nueva_tarea' | 'recordatorio' | 'vencimiento' | 'completada' | 'verificacion' | 'reasignacion'
) => {
  const emailService = EmailService.getInstance();
  
  let asunto = '';
  let cuerpo = '';
  let prioridad: 'low' | 'normal' | 'high' = 'normal';

  switch (tipo) {
    case 'nueva_tarea':
      asunto = `Nueva tarea asignada: ${tituloTarea}`;
      cuerpo = `Hola ${nombreUsuario},

Se le ha asignado una nueva tarea:

📋 Título: ${tituloTarea}
📝 Descripción: ${descripcionTarea}
📅 Fecha de vencimiento: ${fechaVencimiento}

Por favor, revise los detalles en el sistema y complete la tarea antes de la fecha indicada.`;
      prioridad = 'normal';
      break;

    case 'recordatorio':
      asunto = `Recordatorio: Tarea pendiente - ${tituloTarea}`;
      cuerpo = `Hola ${nombreUsuario},

Este es un recordatorio de que tiene una tarea pendiente:

📋 Título: ${tituloTarea}
📝 Descripción: ${descripcionTarea}
📅 Fecha de vencimiento: ${fechaVencimiento}

Por favor, complete la tarea lo antes posible.`;
      prioridad = 'normal';
      break;

    case 'vencimiento':
      asunto = `🚨 URGENTE: Tarea vencida - ${tituloTarea}`;
      cuerpo = `Hola ${nombreUsuario},

Su tarea ha vencido y requiere atención inmediata:

📋 Título: ${tituloTarea}
📝 Descripción: ${descripcionTarea}
📅 Fecha de vencimiento: ${fechaVencimiento}

Es necesario completar esta tarea lo antes posible.`;
      prioridad = 'high';
      break;

    case 'completada':
      asunto = `Tarea completada pendiente de verificación - ${tituloTarea}`;
      cuerpo = `Hola ${nombreUsuario},

Su tarea ha sido marcada como completada y está pendiente de verificación:

📋 Título: ${tituloTarea}
📝 Descripción: ${descripcionTarea}

El administrador revisará y verificará la tarea pronto.`;
      prioridad = 'low';
      break;

    case 'verificacion':
      asunto = `✅ Tarea verificada y cerrada - ${tituloTarea}`;
      cuerpo = `Hola ${nombreUsuario},

Su tarea ha sido verificada y cerrada exitosamente:

📋 Título: ${tituloTarea}
📝 Descripción: ${descripcionTarea}

¡Excelente trabajo! La tarea se ha completado satisfactoriamente.`;
      prioridad = 'low';
      break;

    case 'reasignacion':
      asunto = `Tarea reasignada - ${tituloTarea}`;
      cuerpo = `Hola ${nombreUsuario},

Se le ha reasignado una tarea:

📋 Título: ${tituloTarea}
📝 Descripción: ${descripcionTarea}
📅 Nueva fecha de vencimiento: ${fechaVencimiento}

Por favor, revise los detalles actualizados en el sistema.`;
      prioridad = 'normal';
      break;
  }

  return await emailService.enviarNotificacion({
    to: email,
    subject: asunto,
    body: cuerpo,
    priority: prioridad,
    type: tipo
  });
};

export default EmailService;