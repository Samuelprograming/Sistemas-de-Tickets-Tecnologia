
import { useState, useEffect } from 'react';
import { UsuarioStorage } from '../../../data/storage';

interface Horario {
  id: string;
  tecnicoId: string;
  tecnicoNombre: string;
  tecnicoEmail: string;
  lunes: { inicio: string; fin: string; activo: boolean };
  martes: { inicio: string; fin: string; activo: boolean };
  miercoles: { inicio: string; fin: string; activo: boolean };
  jueves: { inicio: string; fin: string; activo: boolean };
  viernes: { inicio: string; fin: string; activo: boolean };
  sabado: { inicio: string; fin: string; activo: boolean };
  domingo: { inicio: string; fin: string; activo: boolean };
  fechaCreacion: string;
  fechaActualizacion?: string;
}

interface Turno {
  id: string;
  nombre: string;
  horaInicio: string;
  horaFin: string;
  descripcion: string;
  activo: boolean;
}

export default function GestionHorarios() {
  const [tecnicos, setTecnicos] = useState<any[]>([]);
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [mostrarModalHorario, setMostrarModalHorario] = useState(false);
  const [mostrarModalTurno, setMostrarModalTurno] = useState(false);
  const [tecnicoSeleccionado, setTecnicoSeleccionado] = useState<string>('');
  const [horarioEditando, setHorarioEditando] = useState<Horario | null>(null);
  const [turnoEditando, setTurnoEditando] = useState<Turno | null>(null);

  const [nuevoHorario, setNuevoHorario] = useState({
    lunes: { inicio: '08:00', fin: '17:00', activo: true },
    martes: { inicio: '08:00', fin: '17:00', activo: true },
    miercoles: { inicio: '08:00', fin: '17:00', activo: true },
    jueves: { inicio: '08:00', fin: '17:00', activo: true },
    viernes: { inicio: '08:00', fin: '17:00', activo: true },
    sabado: { inicio: '08:00', fin: '12:00', activo: false },
    domingo: { inicio: '08:00', fin: '12:00', activo: false }
  });

  const [nuevoTurno, setNuevoTurno] = useState({
    nombre: '',
    horaInicio: '08:00',
    horaFin: '17:00',
    descripcion: '',
    activo: true
  });

  const diasSemana = [
    { key: 'lunes', label: 'Lunes' },
    { key: 'martes', label: 'Martes' },
    { key: 'miercoles', label: 'Miércoles' },
    { key: 'jueves', label: 'Jueves' },
    { key: 'viernes', label: 'Viernes' },
    { key: 'sabado', label: 'Sábado' },
    { key: 'domingo', label: 'Domingo' }
  ];

  useEffect(() => {
    // Cargar técnicos reales del sistema
    const usuariosReales = UsuarioStorage.obtenerTodos().filter(u => u.rol === 'tecnico' && u.activo);
    setTecnicos(usuariosReales);

    // Cargar horarios del localStorage
    const horariosGuardados = JSON.parse(localStorage.getItem('horarios_tecnicos') || '[]');
    setHorarios(horariosGuardados);

    // Cargar turnos del localStorage
    const turnosGuardados = JSON.parse(localStorage.getItem('turnos_sistema') || '[]');
    setTurnos(turnosGuardados);
  }, []);

  const guardarHorarios = (nuevosHorarios: Horario[]) => {
    localStorage.setItem('horarios_tecnicos', JSON.stringify(nuevosHorarios));
    setHorarios(nuevosHorarios);
  };

  const guardarTurnos = (nuevosTurnos: Turno[]) => {
    localStorage.setItem('turnos_sistema', JSON.stringify(nuevosTurnos));
    setTurnos(nuevosTurnos);
  };

  const crearHorario = () => {
    if (!tecnicoSeleccionado) return;

    const tecnico = tecnicos.find(t => t.id === tecnicoSeleccionado);
    if (!tecnico) return;

    const horario: Horario = {
      id: `horario_${Date.now()}`,
      tecnicoId: tecnico.id,
      tecnicoNombre: tecnico.nombre,
      tecnicoEmail: tecnico.email,
      ...nuevoHorario,
      fechaCreacion: new Date().toISOString()
    };

    const nuevosHorarios = [...horarios, horario];
    guardarHorarios(nuevosHorarios);

    setMostrarModalHorario(false);
    setTecnicoSeleccionado('');
    setNuevoHorario({
      lunes: { inicio: '08:00', fin: '17:00', activo: true },
      martes: { inicio: '08:00', fin: '17:00', activo: true },
      miercoles: { inicio: '08:00', fin: '17:00', activo: true },
      jueves: { inicio: '08:00', fin: '17:00', activo: true },
      viernes: { inicio: '08:00', fin: '17:00', activo: true },
      sabado: { inicio: '08:00', fin: '12:00', activo: false },
      domingo: { inicio: '08:00', fin: '12:00', activo: false }
    });
  };

  const actualizarHorario = () => {
    if (!horarioEditando) return;

    const nuevosHorarios = horarios.map(h => 
      h.id === horarioEditando.id 
        ? { 
            ...h, 
            ...nuevoHorario,
            fechaActualizacion: new Date().toISOString()
          }
        : h
    );

    guardarHorarios(nuevosHorarios);
    setMostrarModalHorario(false);
    setHorarioEditando(null);
    setNuevoHorario({
      lunes: { inicio: '08:00', fin: '17:00', activo: true },
      martes: { inicio: '08:00', fin: '17:00', activo: true },
      miercoles: { inicio: '08:00', fin: '17:00', activo: true },
      jueves: { inicio: '08:00', fin: '17:00', activo: true },
      viernes: { inicio: '08:00', fin: '17:00', activo: true },
      sabado: { inicio: '08:00', fin: '12:00', activo: false },
      domingo: { inicio: '08:00', fin: '12:00', activo: false }
    });
  };

  const editarHorario = (horario: Horario) => {
    setHorarioEditando(horario);
    setNuevoHorario({
      lunes: horario.lunes,
      martes: horario.martes,
      miercoles: horario.miercoles,
      jueves: horario.jueves,
      viernes: horario.viernes,
      sabado: horario.sabado,
      domingo: horario.domingo
    });
    setMostrarModalHorario(true);
  };

  const eliminarHorario = (id: string) => {
    const nuevosHorarios = horarios.filter(h => h.id !== id);
    guardarHorarios(nuevosHorarios);
  };

  const crearTurno = () => {
    if (!nuevoTurno.nombre) return;

    const turno: Turno = {
      id: `turno_${Date.now()}`,
      ...nuevoTurno
    };

    const nuevosTurnos = [...turnos, turno];
    guardarTurnos(nuevosTurnos);

    setMostrarModalTurno(false);
    setNuevoTurno({
      nombre: '',
      horaInicio: '08:00',
      horaFin: '17:00',
      descripcion: '',
      activo: true
    });
  };

  const actualizarTurno = () => {
    if (!turnoEditando) return;

    const nuevosTurnos = turnos.map(t => 
      t.id === turnoEditando.id ? { ...t, ...nuevoTurno } : t
    );

    guardarTurnos(nuevosTurnos);
    setMostrarModalTurno(false);
    setTurnoEditando(null);
    setNuevoTurno({
      nombre: '',
      horaInicio: '08:00',
      horaFin: '17:00',
      descripcion: '',
      activo: true
    });
  };

  const editarTurno = (turno: Turno) => {
    setTurnoEditando(turno);
    setNuevoTurno({
      nombre: turno.nombre,
      horaInicio: turno.horaInicio,
      horaFin: turno.horaFin,
      descripcion: turno.descripcion,
      activo: turno.activo
    });
    setMostrarModalTurno(true);
  };

  const eliminarTurno = (id: string) => {
    const nuevosTurnos = turnos.filter(t => t.id !== id);
    guardarTurnos(nuevosTurnos);
  };

  const actualizarDiaHorario = (dia: string, campo: string, valor: any) => {
    setNuevoHorario(prev => ({
      ...prev,
      [dia]: {
        ...prev[dia as keyof typeof prev],
        [campo]: valor
      }
    }));
  };

  const tecnicosSinHorario = tecnicos.filter(t => 
    !horarios.some(h => h.tecnicoId === t.id)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Horarios y Turnos</h2>
          <p className="text-gray-600">Administra los horarios laborales y turnos de los técnicos</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setMostrarModalTurno(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2 cursor-pointer whitespace-nowrap"
          >
            <i className="ri-time-line"></i>
            <span>Nuevo Turno</span>
          </button>
          <button
            onClick={() => setMostrarModalHorario(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2 cursor-pointer whitespace-nowrap"
          >
            <i className="ri-calendar-line"></i>
            <span>Asignar Horario</span>
          </button>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Técnicos con Horario</p>
              <p className="text-2xl font-bold text-blue-600">{horarios.length}</p>
            </div>
            <i className="ri-user-line text-blue-600 text-2xl"></i>
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Técnicos sin Horario</p>
              <p className="text-2xl font-bold text-orange-600">{tecnicosSinHorario.length}</p>
            </div>
            <i className="ri-user-unfollow-line text-orange-600 text-2xl"></i>
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Turnos Definidos</p>
              <p className="text-2xl font-bold text-green-600">{turnos.filter(t => t.activo).length}</p>
            </div>
            <i className="ri-time-line text-green-600 text-2xl"></i>
          </div>
        </div>
      </div>

      {/* Turnos disponibles */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Turnos Disponibles</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {turnos.map((turno) => (
            <div key={turno.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{turno.nombre}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  turno.activo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {turno.activo ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-2">{turno.horaInicio} - {turno.horaFin}</p>
              <p className="text-sm text-gray-500 mb-3">{turno.descripcion}</p>
              <div className="flex space-x-2">
                <button
                  onClick={() => editarTurno(turno)}
                  className="text-blue-600 hover:text-blue-700 cursor-pointer"
                  title="Editar turno"
                >
                  <i className="ri-edit-line"></i>
                </button>
                <button
                  onClick={() => eliminarTurno(turno.id)}
                  className="text-red-600 hover:text-red-700 cursor-pointer"
                  title="Eliminar turno"
                >
                  <i className="ri-delete-bin-line"></i>
                </button>
              </div>
            </div>
          ))}
          
          {turnos.length === 0 && (
            <div className="col-span-full text-center py-8">
              <i className="ri-time-line text-4xl text-gray-400 mb-2"></i>
              <p className="text-gray-600">No hay turnos definidos</p>
            </div>
          )}
        </div>
      </div>

      {/* Horarios de técnicos */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Horarios de Técnicos</h3>
          
          {tecnicosSinHorario.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
              <div className="flex items-center space-x-2">
                <i className="ri-alert-line text-orange-600"></i>
                <p className="text-orange-800 font-medium">
                  {tecnicosSinHorario.length} técnico(s) sin horario asignado:
                </p>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {tecnicosSinHorario.map(tecnico => (
                  <span key={tecnico.id} className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-sm">
                    {tecnico.nombre}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Técnico</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Lunes</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Martes</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Miércoles</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Jueves</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Viernes</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Sábado</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Domingo</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {horarios.map((horario) => (
                <tr key={horario.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-medium text-gray-900">{horario.tecnicoNombre}</p>
                      <p className="text-sm text-gray-500">{horario.tecnicoEmail}</p>
                    </div>
                  </td>
                  {diasSemana.map(dia => (
                    <td key={dia.key} className="py-3 px-4">
                      {horario[dia.key as keyof Horario]?.activo ? (
                        <div className="text-sm">
                          <span className="text-green-600 font-medium">
                            {horario[dia.key as keyof Horario]?.inicio} - {horario[dia.key as keyof Horario]?.fin}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-sm">Descanso</span>
                      )}
                    </td>
                  ))}
                  <td className="py-3 px-4">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => editarHorario(horario)}
                        className="text-blue-600 hover:text-blue-700 cursor-pointer"
                        title="Editar horario"
                      >
                        <i className="ri-edit-line"></i>
                      </button>
                      <button
                        onClick={() => eliminarHorario(horario.id)}
                        className="text-red-600 hover:text-red-700 cursor-pointer"
                        title="Eliminar horario"
                      >
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {horarios.length === 0 && (
            <div className="text-center py-8">
              <i className="ri-calendar-line text-4xl text-gray-400 mb-2"></i>
              <p className="text-gray-600">No hay horarios asignados</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal para crear/editar horario */}
      {mostrarModalHorario && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {horarioEditando ? 'Editar Horario' : 'Asignar Horario'}
              </h3>
              <button
                onClick={() => {
                  setMostrarModalHorario(false);
                  setHorarioEditando(null);
                  setTecnicoSeleccionado('');
                }}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            {!horarioEditando && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Seleccionar Técnico</label>
                <select
                  value={tecnicoSeleccionado}
                  onChange={(e) => setTecnicoSeleccionado(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
                >
                  <option value="">Seleccionar técnico</option>
                  {tecnicosSinHorario.map((tecnico) => (
                    <option key={tecnico.id} value={tecnico.id}>
                      {tecnico.nombre} - {tecnico.email}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-4">
              {diasSemana.map((dia) => (
                <div key={dia.key} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">{dia.label}</h4>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={nuevoHorario[dia.key as keyof typeof nuevoHorario]?.activo}
                        onChange={(e) => actualizarDiaHorario(dia.key, 'activo', e.target.checked)}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-gray-600">Día laboral</span>
                    </label>
                  </div>
                  
                  {nuevoHorario[dia.key as keyof typeof nuevoHorario]?.activo && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Hora de inicio</label>
                        <input
                          type="time"
                          value={nuevoHorario[dia.key as keyof typeof nuevoHorario]?.inicio}
                          onChange={(e) => actualizarDiaHorario(dia.key, 'inicio', e.target.value)}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Hora de fin</label>
                        <input
                          type="time"
                          value={nuevoHorario[dia.key as keyof typeof nuevoHorario]?.fin}
                          onChange={(e) => actualizarDiaHorario(dia.key, 'fin', e.target.value)}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setMostrarModalHorario(false);
                  setHorarioEditando(null);
                  setTecnicoSeleccionado('');
                }}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer whitespace-nowrap"
              >
                Cancelar
              </button>
              <button
                onClick={horarioEditando ? actualizarHorario : crearHorario}
                disabled={!horarioEditando && !tecnicoSeleccionado}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                {horarioEditando ? 'Actualizar Horario' : 'Asignar Horario'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para crear/editar turno */}
      {mostrarModalTurno && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {turnoEditando ? 'Editar Turno' : 'Nuevo Turno'}
              </h3>
              <button
                onClick={() => {
                  setMostrarModalTurno(false);
                  setTurnoEditando(null);
                  setNuevoTurno({
                    nombre: '',
                    horaInicio: '08:00',
                    horaFin: '17:00',
                    descripcion: '',
                    activo: true
                  });
                }}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre del turno</label>
                <input
                  type="text"
                  value={nuevoTurno.nombre}
                  onChange={(e) => setNuevoTurno({ ...nuevoTurno, nombre: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ej: Turno Mañana"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hora de inicio</label>
                  <input
                    type="time"
                    value={nuevoTurno.horaInicio}
                    onChange={(e) => setNuevoTurno({ ...nuevoTurno, horaInicio: e.target.value })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hora de fin</label>
                  <input
                    type="time"
                    value={nuevoTurno.horaFin}
                    onChange={(e) => setNuevoTurno({ ...nuevoTurno, horaFin: e.target.value })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea
                  value={nuevoTurno.descripcion}
                  onChange={(e) => setNuevoTurno({ ...nuevoTurno, descripcion: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Descripción del turno"
                />
              </div>

              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={nuevoTurno.activo}
                    onChange={(e) => setNuevoTurno({ ...nuevoTurno, activo: e.target.checked })}
                    className="text-blue-600"
                  />
                  <span className="text-sm text-gray-700">Turno activo</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setMostrarModalTurno(false);
                  setTurnoEditando(null);
                  setNuevoTurno({
                    nombre: '',
                    horaInicio: '08:00',
                    horaFin: '17:00',
                    descripcion: '',
                    activo: true
                  });
                }}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer whitespace-nowrap"
              >
                Cancelar
              </button>
              <button
                onClick={turnoEditando ? actualizarTurno : crearTurno}
                disabled={!nuevoTurno.nombre}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                {turnoEditando ? 'Actualizar Turno' : 'Crear Turno'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
