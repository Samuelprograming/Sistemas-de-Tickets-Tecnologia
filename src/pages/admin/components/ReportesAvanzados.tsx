
import { useState, useEffect } from 'react';
import { TicketStorage, UsuarioStorage } from '../../../data/storage';

export default function ReportesAvanzados() {
  const [filtroFecha, setFiltroFecha] = useState('ultimo_mes');
  const [tipoReporte, setTipoReporte] = useState('general');
  const [datosReporte, setDatosReporte] = useState<any>(null);

  const reportesDisponibles = [
    {
      id: 'general',
      nombre: 'Reporte General',
      descripcion: 'Resumen completo de tickets y rendimiento',
      icon: 'ri-file-chart-line'
    },
    {
      id: 'tecnicos',
      nombre: 'Rendimiento de Técnicos',
      descripcion: 'Análisis detallado por técnico',
      icon: 'ri-user-star-line'
    },
    {
      id: 'areas',
      nombre: 'Tickets por Área',
      descripcion: 'Distribución de incidencias por departamento',
      icon: 'ri-building-line'
    },
    {
      id: 'tendencias',
      nombre: 'Análisis de Tendencias',
      descripcion: 'Patrones y tendencias temporales',
      icon: 'ri-line-chart-line'
    }
  ];

  // Función para calcular datos reales del sistema
  const calcularDatosReales = () => {
    const tickets = TicketStorage.obtenerTodos();
    const usuarios = UsuarioStorage.obtenerTodos();
    const tecnicos = usuarios.filter(u => u.rol === 'tecnico');

    // Filtrar tickets por fecha según el filtro seleccionado
    const ahora = new Date();
    let fechaLimite = new Date();
    
    switch (filtroFecha) {
      case 'ultima_semana':
        fechaLimite.setDate(ahora.getDate() - 7);
        break;
      case 'ultimo_mes':
        fechaLimite.setMonth(ahora.getMonth() - 1);
        break;
      case 'ultimo_trimestre':
        fechaLimite.setMonth(ahora.getMonth() - 3);
        break;
      case 'ultimo_ano':
        fechaLimite.setFullYear(ahora.getFullYear() - 1);
        break;
      default:
        fechaLimite = new Date(0); // Todos los tickets
    }

    const ticketsFiltrados = tickets.filter(ticket => {
      const fechaTicket = new Date(ticket.fecha_creacion);
      return fechaTicket >= fechaLimite;
    });

    // Calcular resumen general
    const totalTickets = ticketsFiltrados.length;
    const ticketsResueltos = ticketsFiltrados.filter(t => t.estado === 'resuelto' || t.estado === 'cerrado').length;
    const ticketsPendientes = ticketsFiltrados.filter(t => t.estado === 'pendiente').length;
    const ticketsEnProceso = ticketsFiltrados.filter(t => t.estado === 'en_proceso').length;

    // Calcular tiempo promedio de resolución
    const ticketsConTiempo = ticketsFiltrados.filter(t => 
      (t.estado === 'resuelto' || t.estado === 'cerrado') && t.fecha_actualizacion
    );
    
    let tiempoPromedioHoras = 0;
    if (ticketsConTiempo.length > 0) {
      const tiempoTotal = ticketsConTiempo.reduce((total, ticket) => {
        const fechaCreacion = new Date(ticket.fecha_creacion);
        const fechaResolucion = new Date(ticket.fecha_actualizacion!);
        const diferencia = fechaResolucion.getTime() - fechaCreacion.getTime();
        return total + (diferencia / (1000 * 60 * 60)); // Convertir a horas
      }, 0);
      tiempoPromedioHoras = tiempoTotal / ticketsConTiempo.length;
    }

    // Calcular tickets por prioridad
    const ticketsPorPrioridad = {
      alta: ticketsFiltrados.filter(t => t.prioridad === 'alta').length,
      media: ticketsFiltrados.filter(t => t.prioridad === 'media').length,
      baja: ticketsFiltrados.filter(t => t.prioridad === 'baja').length
    };

    // Calcular rendimiento de técnicos
    const rendimientoTecnicos = tecnicos.map(tecnico => {
      const ticketsAsignados = ticketsFiltrados.filter(t => t.tecnico_asignado === tecnico.id);
      const ticketsResueltosTecnico = ticketsAsignados.filter(t => t.estado === 'resuelto' || t.estado === 'cerrado');
      
      let tiempoPromedioTecnico = 0;
      if (ticketsResueltosTecnico.length > 0) {
        const tiempoTotal = ticketsResueltosTecnico.reduce((total, ticket) => {
          if (ticket.fecha_actualizacion) {
            const fechaCreacion = new Date(ticket.fecha_creacion);
            const fechaResolucion = new Date(ticket.fecha_actualizacion);
            const diferencia = fechaResolucion.getTime() - fechaCreacion.getTime();
            return total + (diferencia / (1000 * 60 * 60));
          }
          return total;
        }, 0);
        tiempoPromedioTecnico = tiempoTotal / ticketsResueltosTecnico.length;
      }

      const eficiencia = ticketsAsignados.length > 0 
        ? Math.round((ticketsResueltosTecnico.length / ticketsAsignados.length) * 100)
        : 0;

      return {
        nombre: tecnico.nombre,
        ticketsAsignados: ticketsAsignados.length,
        ticketsResueltos: ticketsResueltosTecnico.length,
        tiempoPromedio: tiempoPromedioTecnico > 0 ? `${tiempoPromedioTecnico.toFixed(1)}h` : '0h',
        eficiencia
      };
    }).filter(t => t.ticketsAsignados > 0); // Solo mostrar técnicos con tickets asignados

    // Calcular tickets por área
    const areasUnicas = [...new Set(ticketsFiltrados.map(t => t.area))];
    const ticketsPorArea = areasUnicas.map(area => {
      const ticketsArea = ticketsFiltrados.filter(t => t.area === area);
      const resueltos = ticketsArea.filter(t => t.estado === 'resuelto' || t.estado === 'cerrado').length;
      const pendientes = ticketsArea.filter(t => t.estado === 'pendiente' || t.estado === 'en_proceso').length;
      
      return {
        area,
        total: ticketsArea.length,
        resueltos,
        pendientes
      };
    }).sort((a, b) => b.total - a.total);

    // Calcular tipos de falla más comunes
    const tiposFalla = ticketsFiltrados.reduce((acc, ticket) => {
      const tipo = ticket.tipoFalla;
      acc[tipo] = (acc[tipo] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const tiposFallaComunes = Object.entries(tiposFalla)
      .map(([tipo, cantidad]) => ({
        tipo,
        cantidad,
        porcentaje: totalTickets > 0 ? Math.round((cantidad / totalTickets) * 100) : 0
      }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 5);

    return {
      resumenGeneral: {
        totalTickets,
        ticketsResueltos,
        ticketsPendientes,
        ticketsEnProceso,
        tiempoPromedioResolucion: tiempoPromedioHoras > 0 ? `${tiempoPromedioHoras.toFixed(1)} horas` : 'N/A',
        ticketsPorPrioridad
      },
      rendimientoTecnicos,
      ticketsPorArea,
      tiposFallaComunes
    };
  };

  // Actualizar datos cada vez que cambie el filtro o al cargar el componente
  useEffect(() => {
    const actualizarDatos = () => {
      const nuevosDatos = calcularDatosReales();
      setDatosReporte(nuevosDatos);
    };

    actualizarDatos();
    
    // Actualizar cada 10 segundos para mantener datos frescos
    const intervalo = setInterval(actualizarDatos, 10000);
    
    return () => clearInterval(intervalo);
  }, [filtroFecha]);

  const exportarReporte = (formato: string) => {
    // Simular exportación
    alert(`Exportando reporte en formato ${formato.toUpperCase()}...`);
  };

  const generarReportePersonalizado = () => {
    const nuevosDatos = calcularDatosReales();
    setDatosReporte(nuevosDatos);
  };

  if (!datosReporte) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Cargando datos del sistema...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Reportes Avanzados</h2>
          <p className="text-gray-600">Análisis detallado y exportación de datos del sistema</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => exportarReporte('pdf')}
            className="px-4 py-2 bg-red-600 text-white font-medium rounded-md hover:bg-red-700 cursor-pointer whitespace-nowrap"
          >
            <i className="ri-file-pdf-line mr-2"></i>
            Exportar PDF
          </button>
          <button
            onClick={() => exportarReporte('excel')}
            className="px-4 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 cursor-pointer whitespace-nowrap"
          >
            <i className="ri-file-excel-line mr-2"></i>
            Exportar Excel
          </button>
        </div>
      </div>

      {/* Filtros de reporte */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-600">Período:</label>
            <div className="relative">
              <select
                value={filtroFecha}
                onChange={(e) => setFiltroFecha(e.target.value)}
                className="px-3 py-1 pr-8 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 appearance-none"
              >
                <option value="ultima_semana">Última semana</option>
                <option value="ultimo_mes">Último mes</option>
                <option value="ultimo_trimestre">Último trimestre</option>
                <option value="ultimo_ano">Último año</option>
                <option value="todos">Todos los datos</option>
              </select>
              <i className="ri-arrow-down-s-line absolute right-1 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none text-xs"></i>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-600">Tipo de Reporte:</label>
            <div className="relative">
              <select
                value={tipoReporte}
                onChange={(e) => setTipoReporte(e.target.value)}
                className="px-3 py-1 pr-8 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 appearance-none"
              >
                {reportesDisponibles.map((reporte) => (
                  <option key={reporte.id} value={reporte.id}>{reporte.nombre}</option>
                ))}
              </select>
              <i className="ri-arrow-down-s-line absolute right-1 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none text-xs"></i>
            </div>
          </div>

          <button
            onClick={generarReportePersonalizado}
            className="px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 cursor-pointer whitespace-nowrap"
          >
            <i className="ri-refresh-line mr-1"></i>
            Actualizar
          </button>
        </div>
      </div>

      {/* Tipos de reportes disponibles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {reportesDisponibles.map((reporte) => (
          <div
            key={reporte.id}
            className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
              tipoReporte === reporte.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
            onClick={() => setTipoReporte(reporte.id)}
          >
            <div className="flex items-center space-x-3 mb-2">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                tipoReporte === reporte.id ? 'bg-blue-100' : 'bg-gray-100'
              }`}>
                <i className={`${reporte.icon} ${
                  tipoReporte === reporte.id ? 'text-blue-600' : 'text-gray-600'
                }`}></i>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">{reporte.nombre}</h3>
              </div>
            </div>
            <p className="text-sm text-gray-600">{reporte.descripcion}</p>
          </div>
        ))}
      </div>

      {/* Contenido del reporte */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {reportesDisponibles.find(r => r.id === tipoReporte)?.nombre}
        </h3>

        {tipoReporte === 'general' && (
          <div className="space-y-6">
            {datosReporte.resumenGeneral.totalTickets === 0 ? (
              <div className="text-center py-8">
                <i className="ri-file-list-line text-4xl text-gray-400 mb-4"></i>
                <p className="text-gray-500">No hay tickets en el período seleccionado</p>
              </div>
            ) : (
              <>
                {/* Métricas principales */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{datosReporte.resumenGeneral.totalTickets}</div>
                    <div className="text-sm text-blue-700">Total Tickets</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{datosReporte.resumenGeneral.ticketsResueltos}</div>
                    <div className="text-sm text-green-700">Resueltos</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">{datosReporte.resumenGeneral.ticketsEnProceso}</div>
                    <div className="text-sm text-orange-700">En Proceso</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">{datosReporte.resumenGeneral.tiempoPromedioResolucion}</div>
                    <div className="text-sm text-purple-700">Tiempo Promedio</div>
                  </div>
                </div>

                {/* Tickets por prioridad */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Distribución por Prioridad</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Alta Prioridad</span>
                      <span className="font-medium text-red-600">{datosReporte.resumenGeneral.ticketsPorPrioridad.alta}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Media Prioridad</span>
                      <span className="font-medium text-yellow-600">{datosReporte.resumenGeneral.ticketsPorPrioridad.media}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Baja Prioridad</span>
                      <span className="font-medium text-green-600">{datosReporte.resumenGeneral.ticketsPorPrioridad.baja}</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {tipoReporte === 'tecnicos' && (
          <div>
            {datosReporte.rendimientoTecnicos.length === 0 ? (
              <div className="text-center py-8">
                <i className="ri-user-line text-4xl text-gray-400 mb-4"></i>
                <p className="text-gray-500">No hay datos de técnicos en el período seleccionado</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Técnico</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Asignados</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Resueltos</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Tiempo Promedio</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Eficiencia</th>
                    </tr>
                  </thead>
                  <tbody>
                    {datosReporte.rendimientoTecnicos.map((tecnico, index) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="py-3 px-4 font-medium text-gray-900">{tecnico.nombre}</td>
                        <td className="py-3 px-4 text-gray-900">{tecnico.ticketsAsignados}</td>
                        <td className="py-3 px-4 text-gray-900">{tecnico.ticketsResueltos}</td>
                        <td className="py-3 px-4 text-gray-900">{tecnico.tiempoPromedio}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2">
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${tecnico.eficiencia}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600">{tecnico.eficiencia}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tipoReporte === 'areas' && (
          <div>
            {datosReporte.ticketsPorArea.length === 0 ? (
              <div className="text-center py-8">
                <i className="ri-building-line text-4xl text-gray-400 mb-4"></i>
                <p className="text-gray-500">No hay datos de áreas en el período seleccionado</p>
              </div>
            ) : (
              <div className="space-y-4">
                {datosReporte.ticketsPorArea.map((area, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-900">{area.area}</h4>
                      <p className="text-sm text-gray-600">Total: {area.total} tickets</p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-600">{area.resueltos}</div>
                        <div className="text-xs text-gray-500">Resueltos</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-orange-600">{area.pendientes}</div>
                        <div className="text-xs text-gray-500">Pendientes</div>
                      </div>
                      <div className="w-20 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: `${area.total > 0 ? (area.resueltos / area.total) * 100 : 0}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tipoReporte === 'tendencias' && (
          <div>
            {datosReporte.tiposFallaComunes.length === 0 ? (
              <div className="text-center py-8">
                <i className="ri-line-chart-line text-4xl text-gray-400 mb-4"></i>
                <p className="text-gray-500">No hay datos de tendencias en el período seleccionado</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Tipos de Falla Más Comunes</h4>
                  <div className="space-y-3">
                    {datosReporte.tiposFallaComunes.map((falla, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-900">{falla.tipo}</span>
                            <span className="text-sm text-gray-600">{falla.cantidad} ({falla.porcentaje}%)</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${falla.porcentaje}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
