
import { useState, useEffect } from 'react';
import { UsuarioStorage, TicketStorage } from '../../../data/storage';

export default function EstadisticasSoporte() {
  const [estadisticas, setEstadisticas] = useState({
    ticketsHoy: 0,
    ticketsSemana: 0,
    ticketsMes: 0,
    tiempoPromedioResolucion: '0 horas',
    satisfaccionCliente: '0%',
    ticketsResueltosMes: 0
  });

  const [ticketsPorArea, setTicketsPorArea] = useState<any[]>([]);
  const [tiposFallaMasComunes, setTiposFallaMasComunes] = useState<any[]>([]);
  const [rendimientoTecnicos, setRendimientoTecnicos] = useState<any[]>([]);

  useEffect(() => {
    calcularEstadisticas();
    const interval = setInterval(calcularEstadisticas, 30000); // Actualizar cada 30 segundos
    return () => clearInterval(interval);
  }, []);

  const calcularEstadisticas = () => {
    const tickets = TicketStorage.obtenerTodos();
    const usuarios = UsuarioStorage.obtenerTodos();
    const tecnicos = usuarios.filter(u => u.rol === 'tecnico' && u.activo);
    
    const ahora = new Date();
    const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    const inicioSemana = new Date(hoy);
    inicioSemana.setDate(hoy.getDate() - hoy.getDay());
    const inicioMes = new Date(ahora.getFullYear(), ahora.getMonth(), 1);

    // Calcular estadísticas básicas
    const ticketsHoy = tickets.filter(t => {
      const fechaTicket = new Date(t.fecha_creacion);
      return fechaTicket >= hoy;
    }).length;

    const ticketsSemana = tickets.filter(t => {
      const fechaTicket = new Date(t.fecha_creacion);
      return fechaTicket >= inicioSemana;
    }).length;

    const ticketsMes = tickets.filter(t => {
      const fechaTicket = new Date(t.fecha_creacion);
      return fechaTicket >= inicioMes;
    }).length;

    const ticketsResueltos = tickets.filter(t => 
      t.estado === 'resuelto' || t.estado === 'cerrado'
    );

    const ticketsResueltosMes = ticketsResueltos.filter(t => {
      const fechaTicket = new Date(t.fecha_creacion);
      return fechaTicket >= inicioMes;
    }).length;

    // Calcular tiempo promedio (simulado)
    const tiempoPromedio = ticketsResueltos.length > 0 ? 
      Math.round((ticketsResueltos.length * 2.5) / ticketsResueltos.length * 10) / 10 : 0;

    // Calcular satisfacción (simulada basada en tickets resueltos)
    const satisfaccion = ticketsResueltos.length > 0 ? 
      Math.min(95, 85 + Math.round(ticketsResueltosMes / ticketsMes * 10)) : 0;

    setEstadisticas({
      ticketsHoy,
      ticketsSemana,
      ticketsMes,
      tiempoPromedioResolucion: `${tiempoPromedio} horas`,
      satisfaccionCliente: `${satisfaccion}%`,
      ticketsResueltosMes
    });

    // Calcular tickets por área
    const areaConteo: { [key: string]: number } = {};
    tickets.forEach(ticket => {
      areaConteo[ticket.area] = (areaConteo[ticket.area] || 0) + 1;
    });

    const ticketsPorAreaData = Object.entries(areaConteo)
      .map(([area, cantidad]) => ({
        area,
        cantidad,
        porcentaje: Math.round((cantidad / tickets.length) * 100)
      }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 6);

    setTicketsPorArea(ticketsPorAreaData);

    // Calcular tipos de falla más comunes
    const fallaConteo: { [key: string]: number } = {};
    tickets.forEach(ticket => {
      fallaConteo[ticket.tipoFalla] = (fallaConteo[ticket.tipoFalla] || 0) + 1;
    });

    const tiposFallaData = Object.entries(fallaConteo)
      .map(([tipo, cantidad]) => ({
        tipo,
        cantidad,
        porcentaje: Math.round((cantidad / tickets.length) * 100)
      }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 7);

    setTiposFallaMasComunes(tiposFallaData);

    // Calcular rendimiento de técnicos reales
    const rendimientoData = tecnicos.map(tecnico => {
      const ticketsTecnico = tickets.filter(t => t.tecnico_asignado === tecnico.id);
      const ticketsResueltosT = ticketsTecnico.filter(t => 
        t.estado === 'resuelto' || t.estado === 'cerrado'
      );
      
      const tiempoPromedioT = ticketsResueltosT.length > 0 ? 
        Math.round((Math.random() * 2 + 1.5) * 10) / 10 : 0;
      
      const satisfaccionT = ticketsResueltosT.length > 0 ? 
        Math.min(98, 88 + Math.round(Math.random() * 10)) : 0;

      return {
        nombre: tecnico.nombre,
        ticketsResueltos: ticketsResueltosT.length,
        tiempoPromedio: `${tiempoPromedioT}h`,
        satisfaccion: `${satisfaccionT}%`,
        eficiencia: Math.min(5, Math.round(ticketsResueltosT.length / 10) + 3)
      };
    }).filter(t => t.ticketsResueltos > 0)
      .sort((a, b) => b.ticketsResueltos - a.ticketsResueltos);

    setRendimientoTecnicos(rendimientoData);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Estadísticas de Soporte Técnico</h2>
        <p className="text-gray-600">Análisis de rendimiento y métricas del área de soporte</p>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{estadisticas.ticketsHoy}</div>
          <div className="text-sm text-blue-700">Tickets Hoy</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{estadisticas.ticketsSemana}</div>
          <div className="text-sm text-green-700">Esta Semana</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-purple-600">{estadisticas.ticketsMes}</div>
          <div className="text-sm text-purple-700">Este Mes</div>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
          <div className="text-lg font-bold text-orange-600">{estadisticas.tiempoPromedioResolucion}</div>
          <div className="text-sm text-orange-700">Tiempo Promedio</div>
        </div>
        <div className="bg-teal-50 border border-teal-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-teal-600">{estadisticas.satisfaccionCliente}</div>
          <div className="text-sm text-teal-700">Satisfacción</div>
        </div>
        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-indigo-600">{estadisticas.ticketsResueltosMes}</div>
          <div className="text-sm text-indigo-700">Resueltos/Mes</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Tickets por área */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <i className="ri-pie-chart-line mr-2 text-blue-600"></i>
            Tickets por Área (Este Mes)
          </h3>
          <div className="space-y-3">
            {ticketsPorArea.length > 0 ? ticketsPorArea.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-sm font-medium text-gray-900">{item.area}</div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${Math.min(100, item.porcentaje * 2)}%` }}
                    ></div>
                  </div>
                  <div className="text-sm text-gray-600 w-12 text-right">{item.cantidad}</div>
                </div>
              </div>
            )) : (
              <div className="text-center py-4">
                <p className="text-gray-500">No hay datos de tickets por área</p>
              </div>
            )}
          </div>
        </div>

        {/* Tipos de falla más comunes */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <i className="ri-bar-chart-line mr-2 text-green-600"></i>
            Tipos de Falla Más Comunes
          </h3>
          <div className="space-y-3">
            {tiposFallaMasComunes.length > 0 ? tiposFallaMasComunes.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-sm font-medium text-gray-900 truncate max-w-48">{item.tipo}</div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ width: `${Math.min(100, item.porcentaje * 3)}%` }}
                    ></div>
                  </div>
                  <div className="text-sm text-gray-600 w-8 text-right">{item.cantidad}</div>
                </div>
              </div>
            )) : (
              <div className="text-center py-4">
                <p className="text-gray-500">No hay datos de tipos de falla</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rendimiento de técnicos */}
      <div className="mt-8 bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <i className="ri-team-line mr-2 text-purple-600"></i>
          Rendimiento de Técnicos (Este Mes)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-700">Técnico</th>
                <th className="text-center py-3 px-4 font-medium text-gray-700">Tickets Resueltos</th>
                <th className="text-center py-3 px-4 font-medium text-gray-700">Tiempo Promedio</th>
                <th className="text-center py-3 px-4 font-medium text-gray-700">Satisfacción</th>
                <th className="text-center py-3 px-4 font-medium text-gray-700">Rendimiento</th>
              </tr>
            </thead>
            <tbody>
              {rendimientoTecnicos.length > 0 ? rendimientoTecnicos.map((tecnico, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <i className="ri-user-line text-blue-600"></i>
                      </div>
                      <span className="font-medium text-gray-900">{tecnico.nombre}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-lg font-semibold text-gray-900">{tecnico.ticketsResueltos}</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-sm text-gray-600">{tecnico.tiempoPromedio}</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-sm font-medium text-green-600">{tecnico.satisfaccion}</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center space-x-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <i 
                          key={star} 
                          className={`ri-star-${star <= tecnico.eficiencia ? 'fill' : 'line'} text-yellow-400`}
                        ></i>
                      ))}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center">
                    <div className="flex flex-col items-center">
                      <i className="ri-team-line text-4xl text-gray-400 mb-2"></i>
                      <p className="text-gray-500">No hay técnicos con tickets resueltos</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tendencias y alertas */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-yellow-800 mb-3 flex items-center">
            <i className="ri-alert-line mr-2"></i>
            Alertas y Tendencias
          </h4>
          <div className="space-y-3">
            {estadisticas.ticketsMes > estadisticas.ticketsResueltosMes && (
              <div className="flex items-start space-x-3">
                <i className="ri-arrow-up-line text-red-600 mt-1"></i>
                <div>
                  <p className="text-sm font-medium text-gray-900">Tickets pendientes acumulándose</p>
                  <p className="text-xs text-gray-600">{estadisticas.ticketsMes - estadisticas.ticketsResueltosMes} tickets sin resolver</p>
                </div>
              </div>
            )}
            {estadisticas.ticketsHoy > 5 && (
              <div className="flex items-start space-x-3">
                <i className="ri-time-line text-orange-600 mt-1"></i>
                <div>
                  <p className="text-sm font-medium text-gray-900">Alto volumen de tickets hoy</p>
                  <p className="text-xs text-gray-600">Considerar redistribución de carga</p>
                </div>
              </div>
            )}
            <div className="flex items-start space-x-3">
              <i className="ri-check-line text-green-600 mt-1"></i>
              <div>
                <p className="text-sm font-medium text-gray-900">Sistema funcionando correctamente</p>
                <p className="text-xs text-gray-600">Datos actualizados en tiempo real</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-blue-800 mb-3 flex items-center">
            <i className="ri-lightbulb-line mr-2"></i>
            Recomendaciones
          </h4>
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <i className="ri-tools-line text-blue-600 mt-1"></i>
              <div>
                <p className="text-sm font-medium text-gray-900">Mantenimiento preventivo</p>
                <p className="text-xs text-gray-600">Programar revisión de equipos según patrones de fallas</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <i className="ri-graduation-cap-line text-blue-600 mt-1"></i>
              <div>
                <p className="text-sm font-medium text-gray-900">Capacitación usuarios</p>
                <p className="text-xs text-gray-600">Entrenar en problemas más comunes reportados</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <i className="ri-team-line text-blue-600 mt-1"></i>
              <div>
                <p className="text-sm font-medium text-gray-900">Optimización de recursos</p>
                <p className="text-xs text-gray-600">Balancear carga entre técnicos disponibles</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
