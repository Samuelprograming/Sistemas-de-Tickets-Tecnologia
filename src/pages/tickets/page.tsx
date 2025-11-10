
import { useState, useEffect } from 'react';
import Header from './components/Header';
import TicketForm from './components/TicketForm';
import TicketList from './components/TicketList';
import TareasSolicitante from './components/TareasSolicitante';
import RecomendacionesAyuda from './components/RecomendacionesAyuda';
import { UsuarioStorage } from '../../data/storage';

export default function TicketsPage() {
  const [vistaActiva, setVistaActiva] = useState('tickets');
  const [usuario, setUsuario] = useState<any>(null);

  useEffect(() => {
    // Obtener usuario actual del localStorage
    const usuarioActual = localStorage.getItem('usuario_actual');
    if (usuarioActual) {
      const usuarioData = JSON.parse(usuarioActual);
      
      // Sincronizar con la información más reciente del storage
      const usuarioActualizado = UsuarioStorage.obtenerPorId(usuarioData.id);
      if (usuarioActualizado) {
        setUsuario(usuarioActualizado);
        // Actualizar localStorage con información fresca
        localStorage.setItem('usuario_actual', JSON.stringify(usuarioActualizado));
      } else {
        setUsuario(usuarioData);
      }
    }
  }, []);

  const vistas = [
    { id: 'tickets', nombre: 'Mis Tickets', icono: 'ri-ticket-line' },
    { id: 'nuevo', nombre: 'Crear Ticket', icono: 'ri-add-circle-line' },
    { id: 'tareas', nombre: 'Tareas', icono: 'ri-task-line' },
    { id: 'ayuda', nombre: 'Centro de Ayuda', icono: 'ri-question-answer-line' }
  ];

  const renderContenido = () => {
    switch (vistaActiva) {
      case 'tickets':
        return <TicketList />;
      case 'nuevo':
        return <TicketForm onTicketCreado={() => setVistaActiva('tickets')} />;
      case 'tareas':
        return <TareasSolicitante />;
      case 'ayuda':
        return <RecomendacionesAyuda />;
      default:
        return <TicketList />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header usuario={usuario} />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navegación de pestañas */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {vistas.map((vista) => (
                <button
                  key={vista.id}
                  onClick={() => setVistaActiva(vista.id)}
                  className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm cursor-pointer whitespace-nowrap ${
                    vistaActiva === vista.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <i className={vista.icono}></i>
                  <span>{vista.nombre}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Contenido de la vista activa */}
        <div>
          {renderContenido()}
        </div>
      </div>
    </div>
  );
}
