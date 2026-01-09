import React, { useState, useEffect, useRef } from 'react';
import { XIcon } from './icons/XIcon';
import { PlusIcon } from './icons/PlusIcon';

const RecordModal = ({ record, onClose, onSave, onAddNote, formatDate }) => {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [newNote, setNewNote] = useState('');
  const modalContentRef = useRef(null);

  const isCreateMode = !record;

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);
  
  const handleClickOutside = (event) => {
    if (modalContentRef.current && !modalContentRef.current.contains(event.target)) {
        onClose();
    }
  };

  const handleSaveClick = () => {
    if (name && code) {
      onSave({ name, code });
    }
  };
  
  const handleAddNoteClick = () => {
    if (record && newNote.trim()) {
        onAddNote(record.id, newNote.trim());
        setNewNote('');
    }
  };
  
  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4"
        onMouseDown={handleClickOutside}
    >
      <div 
        ref={modalContentRef}
        className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="p-4 border-b border-slate-200 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">{isCreateMode ? 'Nuevo Expediente' : 'Detalle del Expediente'}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800">
            <XIcon />
          </button>
        </header>

        <main className="p-6 overflow-y-auto">
          {isCreateMode ? (
            <div className="space-y-4">
              <div>
                <label htmlFor="code" className="block text-sm font-medium text-slate-700 mb-1">Código del Expediente</label>
                <input
                  type="text"
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">Nombre del Expediente</label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><span className="font-semibold">Código:</span> {record.code}</div>
                  <div><span className="font-semibold">Nombre:</span> {record.name}</div>
                  <div><span className="font-semibold">Fecha de Creación:</span> {formatDate(record.createdAt)}</div>
                  <div><span className="font-semibold">Estado:</span> {record.status}</div>
              </div>
              
              <h3 className="text-lg font-semibold border-b pb-2 mb-4">Notas de Seguimiento</h3>
              <div className="space-y-4 max-h-60 overflow-y-auto pr-2 mb-4">
                {record.notes.length > 0 ? (
                    record.notes.slice().sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(note => (
                        <div key={note.id} className="bg-slate-50 p-3 rounded-md border border-slate-200">
                            <p className="text-sm text-slate-700 whitespace-pre-wrap">{note.content}</p>
                            <p className="text-xs text-slate-400 text-right mt-2">{formatDate(note.createdAt)}</p>
                        </div>
                    ))
                ) : <p className="text-slate-500 text-sm">No hay notas registradas.</p>}
              </div>

              <div className="mt-4">
                  <label htmlFor="newNote" className="block text-sm font-medium text-slate-700 mb-1">Añadir Nueva Nota</label>
                  <textarea
                    id="newNote"
                    rows={3}
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    placeholder="Escriba aquí la gestión de seguimiento..."
                  ></textarea>
                  <button
                    onClick={handleAddNoteClick}
                    disabled={!newNote.trim()}
                    className="mt-2 flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors disabled:bg-slate-400"
                  >
                    <PlusIcon />
                    Añadir Nota
                  </button>
              </div>
            </div>
          )}
        </main>

        <footer className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
            <button onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 rounded-md hover:bg-slate-300 transition-colors">
                Cancelar
            </button>
            {isCreateMode && (
                <button
                onClick={handleSaveClick}
                disabled={!name || !code}
                className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors disabled:bg-slate-400"
                >
                Guardar Expediente
                </button>
            )}
        </footer>
      </div>
    </div>
  );
};

export default RecordModal;