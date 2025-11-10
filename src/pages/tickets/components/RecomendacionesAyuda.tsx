
import { useState } from 'react';
import { TicketStorage, NotificacionStorage } from '../../../data/storage';

interface Recomendacion {
  id: string;
  titulo: string;
  problema: string;
  categoria: 'hardware' | 'software' | 'red' | 'impresora' | 'general';
  dificultad: 'facil' | 'medio';
  tiempo_estimado: string;
  pasos: string[];
  video_url?: string;
  imagenes?: string[];
  herramientas_necesarias?: string[];
  precauciones?: string[];
}

const recomendacionesData: Recomendacion[] = [
  {
    id: '1',
    titulo: 'Reiniciar el Computador Correctamente',
    problema: 'El computador está lento o no responde',
    categoria: 'general',
    dificultad: 'facil',
    tiempo_estimado: '2-3 minutos',
    pasos: [
      'Guarda todos los documentos abiertos',
      'Cierra todas las aplicaciones',
      'Haz clic en el botón de Inicio de Windows',
      'Selecciona "Apagar" y luego "Reiniciar"',
      'Espera a que el computador se reinicie completamente',
      'Verifica que el problema se haya solucionado'
    ],
    video_url: 'https://www.youtube.com/embed/BXp8VPfS9Uk',
    precauciones: [
      'Siempre guarda tu trabajo antes de reiniciar',
      'No apagues el computador durante el proceso de reinicio'
    ]
  },
  {
    id: '2',
    titulo: 'Conectar a la Red WiFi',
    problema: 'No hay conexión a internet',
    categoria: 'red',
    dificultad: 'facil',
    tiempo_estimado: '3-5 minutos',
    pasos: [
      'Haz clic en el ícono de WiFi en la barra de tareas',
      'Busca el nombre de la red de la empresa',
      'Haz clic en el nombre de la red',
      'Ingresa la contraseña proporcionada por IT',
      'Haz clic en "Conectar"',
      'Verifica la conexión abriendo un navegador web'
    ],
    video_url: 'https://www.youtube.com/embed/QX-zdWPU7xQ',
    precauciones: [
      'Asegúrate de conectarte solo a redes autorizadas',
      'Si no conoces la contraseña, contacta al departamento de IT'
    ]
  },
  {
    id: '3',
    titulo: 'Limpiar Archivos Temporales',
    problema: 'El computador está lento o sin espacio',
    categoria: 'software',
    dificultad: 'facil',
    tiempo_estimado: '5-10 minutos',
    pasos: [
      'Presiona Windows + R para abrir "Ejecutar"',
      'Escribe "%temp%" y presiona Enter',
      'Selecciona todos los archivos (Ctrl + A)',
      'Presiona Delete para eliminar los archivos',
      'Vacía la papelera de reciclaje',
      'Reinicia el computador para completar la limpieza'
    ],
    video_url: 'https://www.youtube.com/embed/6HbOLlY_PJQ',
    herramientas_necesarias: ['Acceso de administrador (opcional)'],
    precauciones: [
      'Solo elimina archivos de la carpeta temp',
      'Si aparece un error, omite ese archivo y continúa'
    ]
  },
  {
    id: '4',
    titulo: 'Verificar Cables de la Impresora',
    problema: 'La impresora no funciona',
    categoria: 'impresora',
    dificultad: 'facil',
    tiempo_estimado: '3-5 minutos',
    pasos: [
      'Verifica que la impresora esté encendida',
      'Revisa que el cable USB esté bien conectado',
      'Verifica que haya papel en la bandeja',
      'Revisa que no haya atascos de papel',
      'Intenta imprimir una página de prueba',
      'Si no funciona, reinicia tanto el computador como la impresora'
    ],
    video_url: 'https://www.youtube.com/embed/VQarn1Ajndw',
    herramientas_necesarias: ['Ninguna'],
    precauciones: [
      'No fuerces los cables al conectarlos',
      'Apaga la impresora antes de revisar atascos'
    ]
  },
  {
    id: '5',
    titulo: 'Liberar Espacio en Disco',
    problema: 'Mensaje de "Disco lleno"',
    categoria: 'software',
    dificultad: 'medio',
    tiempo_estimado: '10-15 minutos',
    pasos: [
      'Abre "Este equipo" desde el escritorio',
      'Haz clic derecho en el disco C:',
      'Selecciona "Propiedades"',
      'Haz clic en "Liberador de espacio en disco"',
      'Marca las casillas de archivos a eliminar',
      'Haz clic en "Aceptar" y confirma la eliminación'
    ],
    video_url: 'https://www.youtube.com/embed/yxeb4gzlXHQ',
    herramientas_necesarias: ['Permisos de administrador'],
    precauciones: [
      'No elimines archivos del sistema',
      'Revisa bien antes de eliminar archivos personales'
    ]
  }
];

export default function RecomendacionesAyuda() {
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('todas');
  const [dificultadSeleccionada, setDificultadSeleccionada] = useState('todas');
  const [busqueda, setBusqueda] = useState('');
  const [recomendacionSeleccionada, setRecomendacionSeleccionada] = useState<Recomendacion | null>(null);
  const [mostrarDetalle, setMostrarDetalle] = useState(false);
  const [creandoTicket, setCreandoTicket] = useState(false);

  const categorias = [
    { id: 'todas', nombre: 'Todas las categorías', icono: 'ri-apps-line' },
    { id: 'general', nombre: 'General', icono: 'ri-settings-line' },
    { id: 'hardware', nombre: 'Hardware', icono: 'ri-computer-line' },
    { id: 'software', nombre: 'Software', icono: 'ri-window-line' },
    { id: 'red', nombre: 'Red/Internet', icono: 'ri-wifi-line' },
    { id: 'impresora', nombre: 'Impresoras', icono: 'ri-printer-line' }
  ];

  const recomendacionesFiltradas = recomendacionesData.filter(rec => {
    const cumpleCategoria = categoriaSeleccionada === 'todas' || rec.categoria === categoriaSeleccionada;
    const cumpleDificultad = dificultadSeleccionada === 'todas' || rec.dificultad === dificultadSeleccionada;
    const cumpleBusqueda = rec.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
                          rec.problema.toLowerCase().includes(busqueda.toLowerCase());
    
    return cumpleCategoria && cumpleDificultad && cumpleBusqueda;
  });

  const getCategoriaColor = (categoria: string) => {
    switch (categoria) {
      case 'hardware': return 'bg-blue-100 text-blue-800';
      case 'software': return 'bg-green-100 text-green-800';
      case 'red': return 'bg-purple-100 text-purple-800';
      case 'impresora': return 'bg-orange-100 text-orange-800';
      case 'general': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDificultadColor = (dificultad: string) => {
    switch (dificultad) {
      case 'facil': return 'bg-green-100 text-green-800';
      case 'medio': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoriaIcon = (categoria: string) => {
    switch (categoria) {
      case 'hardware': return 'ri-computer-line';
      case 'software': return 'ri-window-line';
      case 'red': return 'ri-wifi-line';
      case 'impresora': return 'ri-printer-line';
      case 'general': return 'ri-settings-line';
      default: return 'ri-question-line';
    }
  };

  const crearTicketAyuda = async () => {
    if (!recomendacionSeleccionada) return;
    
    setCreandoTicket(true);
    
    try {
      // Obtener usuario actual
      const usuarioActual = localStorage.getItem('usuario_actual');
      if (!usuarioActual) {
        alert('Error: No se pudo identificar el usuario');
        return;
      }
      
      const usuario = JSON.parse(usuarioActual);
      
      // Crear ticket automático
      const nuevoTicket = TicketStorage.crear({
        solicitante: usuario.nombre,
        area: usuario.area || 'No especificada',
        tipoFalla: `Ayuda con: ${recomendacionSeleccionada.categoria}`,
        codigoComputador: 'N/A - Solicitud de ayuda',
        descripcion: `El usuario necesita ayuda adicional con: "${recomendacionSeleccionada.titulo}"\n\nProblema original: ${recomendacionSeleccionada.problema}\n\nEl usuario intentó seguir los pasos de la guía de autoayuda pero requiere asistencia técnica personalizada.`,
        prioridad: 'media',
        estado: 'pendiente',
        usuario_id: usuario.id
      });

      // Crear notificación para técnicos
      NotificacionStorage.crear({
        ticket_id: nuevoTicket.id,
        numero_ticket: nuevoTicket.numero_ticket,
        tipo: 'nuevo_ticket',
        mensaje: `Solicitud de ayuda: ${recomendacionSeleccionada.titulo}`,
        leida: false
      });

      // Mostrar confirmación
      alert(`Ticket creado exitosamente: ${nuevoTicket.numero_ticket}\n\nUn técnico será notificado y se pondrá en contacto contigo pronto.`);
      
      // Cerrar modal
      setMostrarDetalle(false);
      setRecomendacionSeleccionada(null);
      
    } catch (error) {
      console.error('Error al crear ticket:', error);
      alert('Error al crear el ticket. Por favor intenta nuevamente.');
    } finally {
      setCreandoTicket(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Centro de Ayuda</h2>
        <p className="text-lg text-gray-600">
          Soluciones rápidas para problemas comunes que puedes resolver tú mismo
        </p>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Buscar problema</label>
            <div className="relative">
              <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Describe tu problema..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Categoría</label>
            <select
              value={categoriaSeleccionada}
              onChange={(e) => setCategoriaSeleccionada(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {categorias.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Dificultad</label>
            <select
              value={dificultadSeleccionada}
              onChange={(e) => setDificultadSeleccionada(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="todas">Todas las dificultades</option>
              <option value="facil">Fácil</option>
              <option value="medio">Medio</option>
            </select>
          </div>
        </div>

        {/* Categorías rápidas */}
        <div className="flex flex-wrap gap-2">
          {categorias.slice(1).map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategoriaSeleccionada(cat.id)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm cursor-pointer whitespace-nowrap ${
                categoriaSeleccionada === cat.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <i className={cat.icono}></i>
              <span>{cat.nombre}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Soluciones</p>
              <p className="text-2xl font-bold text-blue-600">{recomendacionesData.length}</p>
            </div>
            <i className="ri-lightbulb-line text-2xl text-blue-600"></i>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Soluciones Fáciles</p>
              <p className="text-2xl font-bold text-green-600">
                {recomendacionesData.filter(r => r.dificultad === 'facil').length}
              </p>
            </div>
            <i className="ri-thumb-up-line text-2xl text-green-600"></i>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Con Video</p>
              <p className="text-2xl font-bold text-purple-600">
                {recomendacionesData.filter(r => r.video_url).length}
              </p>
            </div>
            <i className="ri-video-line text-2xl text-purple-600"></i>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Tiempo Promedio</p>
              <p className="text-2xl font-bold text-orange-600">5 min</p>
            </div>
            <i className="ri-time-line text-2xl text-orange-600"></i>
          </div>
        </div>
      </div>

      {/* Lista de recomendaciones */}
      {recomendacionesFiltradas.length === 0 ? (
        <div className="bg-white rounded-lg p-8 text-center border border-gray-200">
          <i className="ri-search-line text-4xl text-gray-400 mb-4"></i>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron soluciones</h3>
          <p className="text-gray-600">
            Intenta cambiar los filtros o contacta al soporte técnico para ayuda personalizada.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {recomendacionesFiltradas.map((recomendacion) => (
            <div
              key={recomendacion.id}
              className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => {
                setRecomendacionSeleccionada(recomendacion);
                setMostrarDetalle(true);
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <i className={`${getCategoriaIcon(recomendacion.categoria)} text-blue-600`}></i>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoriaColor(recomendacion.categoria)}`}>
                    {recomendacion.categoria.charAt(0).toUpperCase() + recomendacion.categoria.slice(1)}
                  </span>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDificultadColor(recomendacion.dificultad)}`}>
                  {recomendacion.dificultad === 'facil' ? 'Fácil' : 'Medio'}
                </span>
              </div>

              <h3 className="font-semibold text-gray-900 mb-2">{recomendacion.titulo}</h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">{recomendacion.problema}</p>

              <div className="flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center space-x-4">
                  <span>
                    <i className="ri-time-line mr-1"></i>
                    {recomendacion.tiempo_estimado}
                  </span>
                  {recomendacion.video_url && (
                    <span className="text-purple-600">
                      <i className="ri-video-line mr-1"></i>
                      Con video
                    </span>
                  )}
                </div>
                <span className="text-blue-600 font-medium">Ver solución →</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de detalle */}
      {mostrarDetalle && recomendacionSeleccionada && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{recomendacionSeleccionada.titulo}</h2>
                  <p className="text-gray-600 mt-1">{recomendacionSeleccionada.problema}</p>
                </div>
                <button
                  onClick={() => setMostrarDetalle(false)}
                  className="text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Información general */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <i className={getCategoriaIcon(recomendacionSeleccionada.categoria)}></i>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoriaColor(recomendacionSeleccionada.categoria)}`}>
                    {recomendacionSeleccionada.categoria.charAt(0).toUpperCase() + recomendacionSeleccionada.categoria.slice(1)}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="ri-signal-tower-line"></i>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDificultadColor(recomendacionSeleccionada.dificultad)}`}>
                    {recomendacionSeleccionada.dificultad === 'facil' ? 'Fácil' : 'Medio'}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="ri-time-line"></i>
                  <span className="text-sm text-gray-600">{recomendacionSeleccionada.tiempo_estimado}</span>
                </div>
              </div>

              {/* Video tutorial */}
              {recomendacionSeleccionada.video_url && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Video Tutorial</h3>
                  <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                    <iframe
                      src={recomendacionSeleccionada.video_url}
                      className="w-full h-full"
                      allowFullScreen
                      title={`Tutorial: ${recomendacionSeleccionada.titulo}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                  </div>
                </div>
              )}

              {/* Herramientas necesarias */}
              {recomendacionSeleccionada.herramientas_necesarias && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Herramientas Necesarias</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-700">
                    {recomendacionSeleccionada.herramientas_necesarias.map((herramienta, index) => (
                      <li key={index}>{herramienta}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Precauciones */}
              {recomendacionSeleccionada.precauciones && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h3 className="font-semibold text-yellow-800 mb-2 flex items-center">
                    <i className="ri-alert-line mr-2"></i>
                    Precauciones Importantes
                  </h3>
                  <ul className="list-disc list-inside space-y-1 text-yellow-700">
                    {recomendacionSeleccionada.precauciones.map((precaucion, index) => (
                      <li key={index}>{precaucion}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Pasos de la solución */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Pasos de la Solución</h3>
                <div className="space-y-3">
                  {recomendacionSeleccionada.pasos.map((paso, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <p className="text-gray-700 pt-0.5">{paso}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Botones de acción */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => setMostrarDetalle(false)}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 cursor-pointer whitespace-nowrap"
                  >
                    <i className="ri-check-line mr-2"></i>
                    Problema Resuelto
                  </button>
                  <button
                    onClick={crearTicketAyuda}
                    disabled={creandoTicket}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {creandoTicket ? (
                      <>
                        <i className="ri-loader-4-line animate-spin mr-2"></i>
                        Creando Ticket...
                      </>
                    ) : (
                      <>
                        <i className="ri-customer-service-line mr-2"></i>
                        Necesito Más Ayuda
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Si el problema persiste, puedes crear un ticket de soporte para recibir ayuda personalizada
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Información adicional */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start space-x-3">
          <i className="ri-lightbulb-line text-blue-600 text-xl mt-0.5"></i>
          <div>
            <h4 className="font-medium text-blue-900 mb-2">¿No encuentras la solución?</h4>
            <p className="text-blue-700 text-sm mb-3">
              Si tu problema no está en esta lista o las soluciones no funcionan, no te preocupes. 
              Nuestro equipo de soporte técnico está aquí para ayudarte.
            </p>
            <button
              onClick={() => {
                // Navegar a crear ticket
                window.location.hash = '#/tickets';
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-add-circle-line mr-2"></i>
              Crear Ticket de Soporte
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
