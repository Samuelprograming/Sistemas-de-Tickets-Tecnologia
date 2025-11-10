
import { useState, useEffect } from 'react';
import { TicketStorage, NotificacionStorage } from '../../../data/storage';

interface Usuario {
  id: string;
  nombre: string;
  email: string;
  area: string;
  rol: 'solicitante' | 'tecnico' | 'administrador';
}

export default function TicketForm() {
  const [formData, setFormData] = useState({
    solicitante: '',
    area: '',
    tipoFalla: '',
    codigoComputador: '',
    descripcion: '',
    prioridad: 'media'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [usuarioActual, setUsuarioActual] = useState<Usuario | null>(null);

  const areas = [
    'Formadores',
    'Analistas de Calidad',
    'Coordinadores',
    'Jefes de Operación',
    'Recursos Humanos',
    'Gerentes'
  ];

  const tiposFalla = [
    'Hardware - Computador',
    'Hardware - Pantalla',
    'Hardware - Mouse',
    'Hardware - Teclado',
    'Hardware - Diadema',
    'Software - Office',
    'Software - Lentitud del sistema',
    'Software - Problemas de internet',
    'Software - Actualización de aplicaciones',
    'Otro'
  ];

  const generarCodigosComputador = () => {
    const codigos = [];
    for (let i = 1; i <= 100; i++) {
      const numero = i.toString().padStart(3, '0');
      codigos.push(`VVC-${numero}`);
    }
    return codigos;
  };

  const codigosComputador = generarCodigosComputador();

  useEffect(() => {
    // Obtener usuario actual del localStorage
    const usuarioGuardado = localStorage.getItem('usuario_actual');
    if (usuarioGuardado) {
      const usuario: Usuario = JSON.parse(usuarioGuardado);
      setUsuarioActual(usuario);
      setFormData(prev => ({
        ...prev,
        solicitante: usuario.nombre,
        area: usuario.area || ''
      }));
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      // Simular delay de red
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Crear ticket usando el sistema de storage
      const nuevoTicket = TicketStorage.crear({
        solicitante: formData.solicitante,
        area: formData.area,
        tipoFalla: formData.tipoFalla,
        codigoComputador: formData.codigoComputador,
        descripcion: formData.descripcion,
        prioridad: formData.prioridad as 'baja' | 'media' | 'alta',
        estado: 'pendiente',
        usuario_id: usuarioActual?.id || ''
      });

      // Crear notificación para técnicos
      NotificacionStorage.crear({
        ticket_id: nuevoTicket.id,
        numero_ticket: nuevoTicket.numero_ticket,
        tipo: 'nuevo_ticket',
        mensaje: `Nuevo ticket: ${formData.tipoFalla} - ${formData.codigoComputador}`,
        leida: false
      });

      setSubmitStatus('success');
      setFormData({
        solicitante: usuarioActual?.nombre || '',
        area: usuarioActual?.area || '',
        tipoFalla: '',
        codigoComputador: '',
        descripcion: '',
        prioridad: 'media'
      });

      // Auto-ocultar mensaje de éxito después de 5 segundos
      setTimeout(() => {
        setSubmitStatus('idle');
      }, 5000);

    } catch (error) {
      console.error('Error:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Crear Nuevo Ticket</h2>
        <p className="text-gray-600">Complete el formulario para reportar una incidencia técnica</p>
        {usuarioActual && (
          <div className="mt-2 flex items-center text-sm text-blue-600">
            <i className="ri-user-line mr-1"></i>
            Conectado como: {usuarioActual.nombre} ({usuarioActual.area})
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Información del solicitante */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="ri-user-line mr-2 text-blue-600"></i>
              Información del Solicitante
            </h3>
            
            <div>
              <label htmlFor="solicitante" className="block text-sm font-medium text-gray-700 mb-1">
                Nombre Completo *
              </label>
              <input
                type="text"
                id="solicitante"
                name="solicitante"
                required
                value={formData.solicitante}
                onChange={(e) => setFormData({...formData, solicitante: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm bg-gray-50"
                placeholder="Ingrese su nombre completo"
                readOnly={!!usuarioActual}
              />
            </div>

            <div>
              <label htmlFor="area" className="block text-sm font-medium text-gray-700 mb-1">
                Área de Trabajo *
              </label>
              <div className="relative">
                <select
                  id="area"
                  name="area"
                  required
                  value={formData.area}
                  onChange={(e) => setFormData({...formData, area: e.target.value})}
                  className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm appearance-none bg-gray-50"
                  disabled={!!usuarioActual}
                >
                  <option value="">Seleccione su área</option>
                  {areas.map((area) => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
                <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
              </div>
            </div>
          </div>

          {/* Información técnica */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="ri-computer-line mr-2 text-blue-600"></i>
              Información Técnica
            </h3>
            
            <div>
              <label htmlFor="tipoFalla" className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Falla *
              </label>
              <div className="relative">
                <select
                  id="tipoFalla"
                  name="tipo_falla"
                  required
                  value={formData.tipoFalla}
                  onChange={(e) => setFormData({...formData, tipoFalla: e.target.value})}
                  className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm appearance-none"
                >
                  <option value="">Seleccione el tipo de falla</option>
                  {tiposFalla.map((tipo) => (
                    <option key={tipo} value={tipo}>{tipo}</option>
                  ))}
                </select>
                <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
              </div>
            </div>

            <div>
              <label htmlFor="codigoComputador" className="block text-sm font-medium text-gray-700 mb-1">
                Código del Computador *
              </label>
              <div className="relative">
                <select
                  id="codigoComputador"
                  name="codigo_computador"
                  required
                  value={formData.codigoComputador}
                  onChange={(e) => setFormData({...formData, codigoComputador: e.target.value})}
                  className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm appearance-none"
                >
                  <option value="">Seleccione el código del equipo</option>
                  {codigosComputador.map((codigo) => (
                    <option key={codigo} value={codigo}>{codigo}</option>
                  ))}
                </select>
                <i className="ri-arrow-down-s-line absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Descripción y prioridad */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <i className="ri-file-text-line mr-2 text-blue-600"></i>
            Detalles de la Incidencia
          </h3>
          
          <div>
            <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700 mb-1">
              Descripción de la Falla (Opcional)
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              rows={4}
              maxLength={500}
              value={formData.descripcion}
              onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm resize-none"
              placeholder="Describa detalladamente el problema que está experimentando..."
            />
            <p className="text-xs text-gray-500 mt-1">{formData.descripcion.length}/500 caracteres</p>
          </div>

          <div>
            <label htmlFor="prioridad" className="block text-sm font-medium text-gray-700 mb-1">
              Prioridad
            </label>
            <div className="flex space-x-4">
              {[
                { value: 'baja', label: 'Baja', color: 'bg-green-100 text-green-800 border-green-200' },
                { value: 'media', label: 'Media', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
                { value: 'alta', label: 'Alta', color: 'bg-red-100 text-red-800 border-red-200' }
              ].map((prioridad) => (
                <label key={prioridad.value} className="flex items-center cursor-pointer">
                  <input
                    type="radio"
                    name="prioridad"
                    value={prioridad.value}
                    checked={formData.prioridad === prioridad.value}
                    onChange={(e) => setFormData({...formData, prioridad: e.target.value})}
                    className="sr-only"
                  />
                  <div className={`px-3 py-1 rounded-full border text-sm font-medium transition-all ${
                    formData.prioridad === prioridad.value 
                      ? prioridad.color 
                      : 'bg-gray-100 text-gray-600 border-gray-200'
                  }`}>
                    {prioridad.label}
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Estado de envío */}
        {submitStatus === 'success' && (
          <div className="bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex items-center">
              <i className="ri-check-circle-line text-green-600 mr-2"></i>
              <span className="text-green-800 font-medium">Ticket creado exitosamente</span>
            </div>
            <p className="text-green-700 text-sm mt-1">Su solicitud ha sido registrada en el sistema y se ha notificado al área de soporte técnico.</p>
          </div>
        )}

        {submitStatus === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex items-center">
              <i className="ri-error-warning-line text-red-600 mr-2"></i>
              <span className="text-red-800 font-medium">Error al crear el ticket</span>
            </div>
            <p className="text-red-700 text-sm mt-1">Por favor, intente nuevamente o contacte al administrador del sistema.</p>
          </div>
        )}

        {/* Botón de envío */}
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <i className="ri-loader-4-line animate-spin mr-2"></i>
                Creando Ticket...
              </>
            ) : (
              <>
                <i className="ri-send-plane-line mr-2"></i>
                Crear Ticket
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
