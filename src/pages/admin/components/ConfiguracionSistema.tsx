
import { useState } from 'react';

export default function ConfiguracionSistema() {
  const [configuracion, setConfiguracion] = useState({
    // Configuración general
    nombreSistema: 'Sistema de Tickets VVC',
    emailNotificaciones: 'soporte@empresa.com',
    tiempoSesion: 480, // minutos
    backupAutomatico: true,
    horaBackup: '23:00',
    
    // Configuración de tickets
    notificacionesEmail: true,
    notificacionesSistema: true,
    tiempoLimiteRespuesta: 240, // minutos
    escalamientoAutomatico: true,
    
    // Configuración de base de datos
    servidorBD: 'localhost',
    puertoBD: 5432,
    nombreBD: 'tickets_db',
    usuarioBD: 'admin',
    
    // Configuración de seguridad
    intentosLogin: 3,
    tiempoBloqueo: 30, // minutos
    complejidadPassword: true,
    autenticacionDosFactor: false,
    
    // Configuración de red
    puertoServidor: 3000,
    dominioLocal: 'tickets.empresa.local',
    ssl: false
  });

  const [pestanaActiva, setPestanaActiva] = useState('general');
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{tipo: 'success' | 'error', texto: string} | null>(null);

  const pestanas = [
    { id: 'general', label: 'General', icon: 'ri-settings-line' },
    { id: 'tickets', label: 'Tickets', icon: 'ri-ticket-line' },
    { id: 'basedatos', label: 'Base de Datos', icon: 'ri-database-line' },
    { id: 'seguridad', label: 'Seguridad', icon: 'ri-shield-line' },
    { id: 'red', label: 'Red', icon: 'ri-wifi-line' }
  ];

  const guardarConfiguracion = async () => {
    setGuardando(true);
    try {
      // Simular guardado
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMensaje({ tipo: 'success', texto: 'Configuración guardada exitosamente' });
    } catch (error) {
      setMensaje({ tipo: 'error', texto: 'Error al guardar la configuración' });
    } finally {
      setGuardando(false);
      setTimeout(() => setMensaje(null), 3000);
    }
  };

  const probarConexionBD = async () => {
    try {
      // Simular prueba de conexión
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMensaje({ tipo: 'success', texto: 'Conexión a base de datos exitosa' });
    } catch (error) {
      setMensaje({ tipo: 'error', texto: 'Error de conexión a base de datos' });
    }
    setTimeout(() => setMensaje(null), 3000);
  };

  const realizarBackup = async () => {
    try {
      // Simular backup
      await new Promise(resolve => setTimeout(resolve, 2000));
      setMensaje({ tipo: 'success', texto: 'Backup realizado exitosamente' });
    } catch (error) {
      setMensaje({ tipo: 'error', texto: 'Error al realizar backup' });
    }
    setTimeout(() => setMensaje(null), 3000);
  };

  const renderConfiguracionGeneral = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Nombre del Sistema</label>
        <input
          type="text"
          value={configuracion.nombreSistema}
          onChange={(e) => setConfiguracion({...configuracion, nombreSistema: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Email para Notificaciones</label>
        <input
          type="email"
          value={configuracion.emailNotificaciones}
          onChange={(e) => setConfiguracion({...configuracion, emailNotificaciones: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Tiempo de Sesión (minutos)</label>
        <input
          type="number"
          value={configuracion.tiempoSesion}
          onChange={(e) => setConfiguracion({...configuracion, tiempoSesion: parseInt(e.target.value)})}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div>
          <h4 className="font-medium text-gray-900">Backup Automático</h4>
          <p className="text-sm text-gray-600">Realizar backup automático de la base de datos</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={configuracion.backupAutomatico}
            onChange={(e) => setConfiguracion({...configuracion, backupAutomatico: e.target.checked})}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      {configuracion.backupAutomatico && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Hora del Backup</label>
          <input
            type="time"
            value={configuracion.horaBackup}
            onChange={(e) => setConfiguracion({...configuracion, horaBackup: e.target.value})}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      )}

      <div className="flex space-x-3">
        <button
          onClick={realizarBackup}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 cursor-pointer whitespace-nowrap"
        >
          <i className="ri-download-line mr-2"></i>
          Realizar Backup Ahora
        </button>
      </div>
    </div>
  );

  const renderConfiguracionTickets = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div>
          <h4 className="font-medium text-gray-900">Auto-asignación de Tickets</h4>
          <p className="text-sm text-gray-600">Asignar automáticamente tickets a técnicos disponibles</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={configuracion.autoAsignacion}
            onChange={(e) => setConfiguracion({...configuracion, autoAsignacion: e.target.checked})}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div>
          <h4 className="font-medium text-gray-900">Notificaciones por Email</h4>
          <p className="text-sm text-gray-600">Enviar notificaciones por correo electrónico</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={configuracion.notificacionesEmail}
            onChange={(e) => setConfiguracion({...configuracion, notificacionesEmail: e.target.checked})}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div>
          <h4 className="font-medium text-gray-900">Notificaciones del Sistema</h4>
          <p className="text-sm text-gray-600">Mostrar notificaciones en tiempo real en el sistema</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={configuracion.notificacionesSistema}
            onChange={(e) => setConfiguracion({...configuracion, notificacionesSistema: e.target.checked})}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Tiempo Límite de Respuesta (minutos)</label>
        <input
          type="number"
          value={configuracion.tiempoLimiteRespuesta}
          onChange={(e) => setConfiguracion({...configuracion, tiempoLimiteRespuesta: parseInt(e.target.value)})}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div>
          <h4 className="font-medium text-gray-900">Escalamiento Automático</h4>
          <p className="text-sm text-gray-600">Escalar tickets automáticamente si no se resuelven a tiempo</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={configuracion.escalamientoAutomatico}
            onChange={(e) => setConfiguracion({...configuracion, escalamientoAutomatico: e.target.checked})}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <i className="ri-information-line text-blue-600 mt-0.5"></i>
          <div>
            <h4 className="font-medium text-blue-900">Gestión Manual de Tickets</h4>
            <p className="text-sm text-blue-700 mt-1">
              Los tickets no se asignan automáticamente. Los técnicos pueden tomar cualquier ticket disponible según su disponibilidad y especialidad.
            </p>
            <p className="text-sm text-blue-700 mt-2">
              Las notificaciones solo se envían a técnicos que estén en su horario laboral configurado.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderConfiguracionBaseDatos = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Servidor</label>
          <input
            type="text"
            value={configuracion.servidorBD}
            onChange={(e) => setConfiguracion({...configuracion, servidorBD: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Puerto</label>
          <input
            type="number"
            value={configuracion.puertoBD}
            onChange={(e) => setConfiguracion({...configuracion, puertoBD: parseInt(e.target.value)})}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Nombre de la Base de Datos</label>
        <input
          type="text"
          value={configuracion.nombreBD}
          onChange={(e) => setConfiguracion({...configuracion, nombreBD: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Usuario</label>
        <input
          type="text"
          value={configuracion.usuarioBD}
          onChange={(e) => setConfiguracion({...configuracion, usuarioBD: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div className="flex space-x-3">
        <button
          onClick={probarConexionBD}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer whitespace-nowrap"
        >
          <i className="ri-wifi-line mr-2"></i>
          Probar Conexión
        </button>
      </div>
    </div>
  );

  const renderConfiguracionSeguridad = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Intentos de Login Permitidos</label>
        <input
          type="number"
          value={configuracion.intentosLogin}
          onChange={(e) => setConfiguracion({...configuracion, intentosLogin: parseInt(e.target.value)})}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Tiempo de Bloqueo (minutos)</label>
        <input
          type="number"
          value={configuracion.tiempoBloqueo}
          onChange={(e) => setConfiguracion({...configuracion, tiempoBloqueo: parseInt(e.target.value)})}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div>
          <h4 className="font-medium text-gray-900">Complejidad de Contraseñas</h4>
          <p className="text-sm text-gray-600">Requerir contraseñas complejas (mayúsculas, números, símbolos)</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={configuracion.complejidadPassword}
            onChange={(e) => setConfiguracion({...configuracion, complejidadPassword: e.target.checked})}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div>
          <h4 className="font-medium text-gray-900">Autenticación de Dos Factores</h4>
          <p className="text-sm text-gray-600">Requerir verificación adicional para el login</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={configuracion.autenticacionDosFactor}
            onChange={(e) => setConfiguracion({...configuracion, autenticacionDosFactor: e.target.checked})}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>
    </div>
  );

  const renderConfiguracionRed = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Puerto del Servidor</label>
        <input
          type="number"
          value={configuracion.puertoServidor}
          onChange={(e) => setConfiguracion({...configuracion, puertoServidor: parseInt(e.target.value)})}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Dominio Local</label>
        <input
          type="text"
          value={configuracion.dominioLocal}
          onChange={(e) => setConfiguracion({...configuracion, dominioLocal: e.target.value})}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div>
          <h4 className="font-medium text-gray-900">SSL/HTTPS</h4>
          <p className="text-sm text-gray-600">Habilitar conexiones seguras SSL</p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={configuracion.ssl}
            onChange={(e) => setConfiguracion({...configuracion, ssl: e.target.checked})}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
        </label>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <i className="ri-information-line text-blue-600 mt-0.5"></i>
          <div>
            <h4 className="font-medium text-blue-900">Configuración de Red Local</h4>
            <p className="text-sm text-blue-700 mt-1">
              El sistema está configurado para funcionar en una red de dominio local. 
              Asegúrese de que todos los equipos estén en la misma red y puedan acceder al servidor.
            </p>
            <p className="text-sm text-blue-700 mt-2">
              URL de acceso: http://{configuracion.dominioLocal}:{configuracion.puertoServidor}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContenidoPestana = () => {
    switch (pestanaActiva) {
      case 'general': return renderConfiguracionGeneral();
      case 'tickets': return renderConfiguracionTickets();
      case 'basedatos': return renderConfiguracionBaseDatos();
      case 'seguridad': return renderConfiguracionSeguridad();
      case 'red': return renderConfiguracionRed();
      default: return renderConfiguracionGeneral();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Configuración del Sistema</h2>
          <p className="text-gray-600">Administra la configuración general del sistema de tickets</p>
        </div>
        <button
          onClick={guardarConfiguracion}
          disabled={guardando}
          className="px-4 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          {guardando ? (
            <>
              <i className="ri-loader-4-line animate-spin mr-2"></i>
              Guardando...
            </>
          ) : (
            <>
              <i className="ri-save-line mr-2"></i>
              Guardar Configuración
            </>
          )}
        </button>
      </div>

      {/* Mensaje de estado */}
      {mensaje && (
        <div className={`p-4 rounded-lg border ${
          mensaje.tipo === 'success' 
            ? 'bg-green-50 border-green-200 text-green-800' 
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          <div className="flex items-center">
            <i className={`${mensaje.tipo === 'success' ? 'ri-check-circle-line' : 'ri-error-warning-line'} mr-2`}></i>
            {mensaje.texto}
          </div>
        </div>
      )}

      {/* Pestañas de configuración */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {pestanas.map((pestana) => (
              <button
                key={pestana.id}
                onClick={() => setPestanaActiva(pestana.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm cursor-pointer whitespace-nowrap ${
                  pestanaActiva === pestana.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <i className={`${pestana.icon} mr-2`}></i>
                {pestana.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {renderContenidoPestana()}
        </div>
      </div>
    </div>
  );
}
