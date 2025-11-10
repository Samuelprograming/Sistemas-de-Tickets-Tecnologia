
import { useState, useEffect } from 'react';
import { TicketStorage, UsuarioStorage } from '../../../data/storage';

interface EstadisticaTecnico {
  id: string;
  nombre: string;
  email: string;
  ticketsResueltos: number;
  ticketsEnProceso: number;
  tiempoPromedioResolucion: string;
  eficiencia: number;
  especialidad: string;
}

export default function EstadisticasAdmin() {
  const [estadisticasTecnicos, setEstadisticasTecnicos] = useState<EstadisticaTecnico[]>([]);
  const [filtroTiempo, setFiltroTiempo] = useState<'semana' | 'mes' | 'trimestre'>('mes');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarEstadisticas();
  }, [filtroTiempo]);

  const cargarEstadisticas = () => {
    setLoading(true);
    
    // Obtener todos los tickets y técnicos reales del sistema
    const todosLosTickets = TicketStorage.obtenerTodos();
    const todosTecnicos = UsuarioStorage.obtenerTodos().filter(u => u.rol === 'tecnico' && u.activo);

    // Calcular fecha límite según el filtro
    const ahora = new Date();
    let fechaLimite = new Date();
    
    switch (filtroTiempo) {
      case 'semana':
        fechaLimite.setDate(ahora.getDate() - 7);
        break;
      case 'mes':
        fechaLimite.setMonth(ahora.getMonth() - 1);
        break;
      case 'trimestre':
        fechaLimite.setMonth(ahora.getMonth() - 3);
        break;
    }

    // Filtrar tickets por período
    const ticketsPeriodo = todosLosTickets.filter(ticket => {
      const fechaTicket = new Date(ticket.fecha_creacion);
      return fechaTicket >= fechaLimite;
    });

    // Calcular estadísticas por técnico
    const estadisticas = todosTecnicos.map(tecnico => {
      const ticketsTecnico = ticketsPeriodo.filter(t => t.tecnico_asignado === tecnico.id);
      const ticketsResueltos = ticketsTecnico.filter(t => t.estado === 'resuelto' || t.estado === 'cerrado');
      const ticketsEnProceso = ticketsTecnico.filter(t => t.estado === 'en_proceso' || t.estado === 'pendiente');

      // Calcular tiempo promedio de resolución
      let tiempoPromedioMs = 0;
      if (ticketsResueltos.length > 0) {
        const tiemposTotales = ticketsResueltos.map(ticket => {
          const inicio = new Date(ticket.fecha_creacion);
          const fin = new Date(ticket.fecha_actualizacion || ticket.fecha_creacion);
          return fin.getTime() - inicio.getTime();
        });
        
        tiempoPromedioMs = tiemposTotales.reduce((sum, tiempo) => sum + tiempo, 0) / tiemposTotales.length;
      }

      // Convertir a horas y minutos
      const horas = Math.floor(tiempoPromedioMs / (1000 * 60 * 60));
      const minutos = Math.floor((tiempoPromedioMs % (1000 * 60 * 60)) / (1000 * 60));
      const tiempoPromedio = horas > 0 ? `${horas}h ${minutos}m` : `${minutos}m`;

      // Calcular eficiencia (tickets resueltos / tickets totales * 100)
      const eficiencia = ticketsTecnico.length > 0 
        ? Math.round((ticketsResueltos.length / ticketsTecnico.length) * 100)
        : 0;

      return {
        id: tecnico.id,
        nombre: tecnico.nombre,
        email: tecnico.email,
        ticketsResueltos: ticketsResueltos.length,
        ticketsEnProceso: ticketsEnProceso.length,
        tiempoPromedioResolucion: tiempoPromedio,
        eficiencia,
        especialidad: tecnico.especialidad || 'General'
      };
    });

    setEstadisticasTecnicos(estadisticas);
    setLoading(false);
  };

  const getEficienciaColor = (eficiencia: number) => {
    if (eficiencia >= 80) return 'text-green-600';
    if (eficiencia >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getEficienciaIcon = (eficiencia: number) => {
    if (eficiencia >= 80) return 'ri-arrow-up-line';
    if (eficiencia >= 60) return 'ri-subtract-line';
    return 'ri-arrow-down-line';
  };

  // Calcular estadísticas generales
  const totalTicketsResueltos = estadisticasTecnicos.reduce((sum, t) => sum + t.ticketsResueltos, 0);
  const totalTicketsEnProceso = estadisticasTecnicos.reduce((sum, t) => sum + t.ticketsEnProceso, 0);
  const eficienciaPromedio = estadisticasTecnicos.length > 0 
    ? Math.round(estadisticasTecnicos.reduce((sum, t) => sum + t.eficiencia, 0) / estadisticasTecnicos.length)
    : 0;

  const mejorTecnico = estadisticasTecnicos.length > 0 
    ? estadisticasTecnicos.reduce((mejor, actual) => 
        actual.eficiencia > mejor.eficiencia ? actual : mejor
      )
    : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Rendimiento de Técnicos</h2>
          <p className="text-gray-600">Análisis del desempeño y eficiencia del equipo técnico</p>
        </div>
        <div className="flex items-center space-x-3">
          <label className="text-sm font-medium text-gray-700">Período:</label>
          <select
            value={filtroTiempo}
            onChange={(e) => setFiltroTiempo(e.target.value as any)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
          >
            <option value="semana">Última semana</option>
            <option value="mes">Último mes</option>
            <option value="trimestre">Último trimestre</option>
          </select>
        </div>
      </div>

      {/* Estadísticas generales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tickets Resueltos</p>
              <p className="text-2xl font-bold text-green-600">{totalTicketsResueltos}</p>
            </div>
            <i className="ri-check-circle-line text-green-600 text-2xl"></i>
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">En Proceso</p>
              <p className="text-2xl font-bold text-blue-600">{totalTicketsEnProceso}</p>
            </div>
            <i className="ri-loader-line text-blue-600 text-2xl"></i>
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Eficiencia Promedio</p>
              <p className={`text-2xl font-bold ${getEficienciaColor(eficienciaPromedio)}`}>
                {eficienciaPromedio}%
              </p>
            </div>
            <i className={`${getEficienciaIcon(eficienciaPromedio)} ${getEficienciaColor(eficienciaPromedio)} text-2xl`}></i>
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Técnicos Activos</p>
              <p className="text-2xl font-bold text-purple-600">{estadisticasTecnicos.length}</p>
            </div>
            <i className="ri-team-line text-purple-600 text-2xl"></i>
          </div>
        </div>
      </div>

      {/* Mejor técnico del período */}
      {mejorTecnico && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <i className="ri-trophy-line text-green-600 text-xl"></i>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-green-800">Técnico Destacado del Período</h3>
              <p className="text-green-700">
                <strong>{mejorTecnico.nombre}</strong> - {mejorTecnico.eficiencia}% de eficiencia
              </p>
              <p className="text-sm text-green-600">
                {mejorTecnico.ticketsResueltos} tickets resueltos • Tiempo promedio: {mejorTecnico.tiempoPromedioResolucion}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tabla de rendimiento */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Detalle de Rendimiento por Técnico</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Técnico</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Especialidad</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Resueltos</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">En Proceso</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Tiempo Promedio</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Eficiencia</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Rendimiento</th>
              </tr>
            </thead>
            <tbody>
              {estadisticasTecnicos
                .sort((a, b) => b.eficiencia - a.eficiencia)
                .map((tecnico, index) => (
                <tr key={tecnico.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-medium text-sm">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{tecnico.nombre}</p>
                        <p className="text-sm text-gray-500">{tecnico.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                      {tecnico.especialidad}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-green-600 font-semibold">{tecnico.ticketsResueltos}</span>
                      <i className="ri-check-circle-line text-green-600"></i>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-blue-600 font-semibold">{tecnico.ticketsEnProceso}</span>
                      <i className="ri-loader-line text-blue-600"></i>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-gray-900 font-medium">{tecnico.tiempoPromedioResolucion}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      <span className={`font-semibold ${getEficienciaColor(tecnico.eficiencia)}`}>
                        {tecnico.eficiencia}%
                      </span>
                      <i className={`${getEficienciaIcon(tecnico.eficiencia)} ${getEficienciaColor(tecnico.eficiencia)}`}></i>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          tecnico.eficiencia >= 80 ? 'bg-green-500' :
                          tecnico.eficiencia >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${tecnico.eficiencia}%` }}
                      ></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {estadisticasTecnicos.length === 0 && (
            <div className="text-center py-8">
              <i className="ri-team-line text-4xl text-gray-400 mb-2"></i>
              <p className="text-gray-600">No hay técnicos registrados en el sistema</p>
              <p className="text-sm text-gray-500 mt-1">
                Los técnicos aparecerán aquí una vez que sean creados desde Gestión de Usuarios
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Gráfico de eficiencia */}
      {estadisticasTecnicos.length > 0 && (
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribución de Eficiencia</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {estadisticasTecnicos.filter(t => t.eficiencia >= 80).length}
              </div>
              <div className="text-sm text-green-700">Alta Eficiencia (≥80%)</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {estadisticasTecnicos.filter(t => t.eficiencia >= 60 && t.eficiencia < 80).length}
              </div>
              <div className="text-sm text-yellow-700">Eficiencia Media (60-79%)</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">
                {estadisticasTecnicos.filter(t => t.eficiencia < 60).length}
              </div>
              <div className="text-sm text-red-700">Necesita Mejora (&lt;60%)</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
