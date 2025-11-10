
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SoporteHeader from './components/SoporteHeader';
import TicketsSoporte from './components/TicketsSoporte';
import TareasTecnico from './components/TareasTecnico';
import EstadisticasSoporte from './components/EstadisticasSoporte';

export default function SoportePage() {
  const [usuario, setUsuario] = useState<any>(null);
  const [seccionActiva, setSeccionActiva] = useState('tickets');
  const [horarioTecnico, setHorarioTecnico] = useState<any>(null);
  const [mostrarHorarioSemanal, setMostrarHorarioSemanal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const usuarioActual = localStorage.getItem('usuario_actual');
    if (!usuarioActual) {
      navigate('/login');
      return;
    }

    const userData = JSON.parse(usuarioActual);
    if (userData.rol !== 'tecnico') {
      navigate('/login');
      return;
    }

    setUsuario(userData);

    // Cargar horario del técnico
    const horarios = JSON.parse(localStorage.getItem('horarios_tecnicos') || '[]');
    const horarioEncontrado = horarios.find((h: any) => h.tecnicoId === userData.id);
    setHorarioTecnico(horarioEncontrado);
  }, [navigate]);

  if (!usuario) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  const menuItems = [
    { id: 'tickets', label: 'Tickets Asignados', icon: 'ri-ticket-line' },
    { id: 'tareas', label: 'Tareas Pendientes', icon: 'ri-task-line' },
    { id: 'estadisticas', label: 'Estadísticas', icon: 'ri-bar-chart-line' }
  ];

  const diasSemana = [
    { key: 'lunes', label: 'Lunes' },
    { key: 'martes', label: 'Martes' },
    { key: 'miercoles', label: 'Miércoles' },
    { key: 'jueves', label: 'Jueves' },
    { key: 'viernes', label: 'Viernes' },
    { key: 'sabado', label: 'Sábado' },
    { key: 'domingo', label: 'Domingo' }
  ];

  const hoy = new Date().getDay();
  const nombreDiaHoy = diasSemana[hoy === 0 ? 6 : hoy - 1]?.key; // Ajustar para que domingo sea 6
  const horarioHoy = horarioTecnico?.[nombreDiaHoy];

  const obtenerDiaSiguiente = () => {
    const mañana = new Date();
    mañana.setDate(mañana.getDate() + 1);
    const diaMañana = mañana.getDay();
    const nombreDiaMañana = diasSemana[diaMañana === 0 ? 6 : diaMañana - 1]?.key;
    return {
      nombre: diasSemana[diaMañana === 0 ? 6 : diaMañana - 1]?.label,
      horario: horarioTecnico?.[nombreDiaMañana]
    };
  };

  const diaMañana = obtenerDiaSiguiente();

  return (
    <div className="min-h-screen bg-gray-50">
      <SoporteHeader usuario={usuario} />
      
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
          <div className="p-6">
            <div className="mb-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <i className="ri-user-line text-blue-600 text-xl"></i>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{usuario.nombre}</h3>
                  <p className="text-sm text-gray-600">Técnico de Soporte</p>
                </div>
              </div>

              {/* Horario del técnico */}
              {horarioTecnico && (
                <div className="space-y-3">
                  {/* Horario de hoy */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <h4 className="text-sm font-medium text-blue-800 mb-2 flex items-center">
                      <i className="ri-time-line mr-2"></i>
                      Horario de Hoy
                    </h4>
                    {horarioHoy?.activo ? (
                      <div className="text-sm text-blue-700">
                        <p className="font-medium">{horarioHoy.inicio} - {horarioHoy.fin}</p>
                        <p className="text-xs text-blue-600 mt-1">
                          {new Date().toLocaleDateString('es-ES', { weekday: 'long' })}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-blue-600">Día de descanso</p>
                    )}
                  </div>

                  {/* Horario de mañana */}
                  {diaMañana.horario && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <h4 className="text-sm font-medium text-green-800 mb-2 flex items-center">
                        <i className="ri-calendar-line mr-2"></i>
                        Mañana - {diaMañana.nombre}
                      </h4>
                      {diaMañana.horario.activo ? (
                        <div className="text-sm text-green-700">
                          <p className="font-medium">{diaMañana.horario.inicio} - {diaMañana.horario.fin}</p>
                          <p className="text-xs text-green-600 mt-1">
                            Recuerda llegar a tiempo
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm text-green-600">Día de descanso</p>
                      )}
                    </div>
                  )}

                  {/* Botón para ver horario semanal */}
                  <button
                    onClick={() => setMostrarHorarioSemanal(true)}
                    className="w-full bg-gray-100 text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-200 text-sm font-medium cursor-pointer whitespace-nowrap"
                  >
                    <i className="ri-calendar-week-line mr-2"></i>
                    Ver Horario Semanal
                  </button>
                </div>
              )}

              {!horarioTecnico && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4">
                  <div className="flex items-center space-x-2">
                    <i className="ri-alert-line text-orange-600"></i>
                    <p className="text-sm text-orange-800">Sin horario asignado</p>
                  </div>
                  <p className="text-xs text-orange-600 mt-1">
                    Contacta al administrador para asignar tu horario
                  </p>
                </div>
              )}
            </div>

            <nav className="space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSeccionActiva(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left cursor-pointer whitespace-nowrap ${
                    seccionActiva === item.id
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <i className={`${item.icon} text-lg`}></i>
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="flex-1 p-6">
          {seccionActiva === 'tickets' && <TicketsSoporte />}
          {seccionActiva === 'tareas' && <TareasTecnico />}
          {seccionActiva === 'estadisticas' && <EstadisticasSoporte />}
        </div>
      </div>

      {/* Modal de horario semanal */}
      {mostrarHorarioSemanal && horarioTecnico && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Mi Horario Semanal</h2>
                <button
                  onClick={() => setMostrarHorarioSemanal(false)}
                  className="text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-4">
                {diasSemana.map((dia) => {
                  const horarioDia = horarioTecnico[dia.key];
                  const esHoy = dia.key === nombreDiaHoy;
                  
                  return (
                    <div
                      key={dia.key}
                      className={`border rounded-lg p-4 ${
                        esHoy ? 'border-blue-300 bg-blue-50' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <h3 className={`font-medium ${esHoy ? 'text-blue-900' : 'text-gray-900'}`}>
                            {dia.label}
                            {esHoy && (
                              <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                                Hoy
                              </span>
                            )}
                          </h3>
                        </div>
                        
                        {horarioDia?.activo ? (
                          <div className={`text-right ${esHoy ? 'text-blue-700' : 'text-gray-700'}`}>
                            <p className="font-medium">{horarioDia.inicio} - {horarioDia.fin}</p>
                            <p className="text-xs text-gray-500">
                              {(() => {
                                const inicio = new Date(`2000-01-01T${horarioDia.inicio}`);
                                const fin = new Date(`2000-01-01T${horarioDia.fin}`);
                                const horas = (fin.getTime() - inicio.getTime()) / (1000 * 60 * 60);
                                return `${horas} horas`;
                              })()}
                            </p>
                          </div>
                        ) : (
                          <span className="text-gray-500 text-sm">Día de descanso</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">Resumen Semanal</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Días laborales:</span>
                    <span className="ml-2 font-medium">
                      {diasSemana.filter(dia => horarioTecnico[dia.key]?.activo).length}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Días de descanso:</span>
                    <span className="ml-2 font-medium">
                      {diasSemana.filter(dia => !horarioTecnico[dia.key]?.activo).length}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 text-center">
                <button
                  onClick={() => setMostrarHorarioSemanal(false)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer whitespace-nowrap"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
