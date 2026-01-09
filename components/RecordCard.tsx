import React from 'react';
import { DownloadIcon } from './icons/DownloadIcon';
import { FileTextIcon } from './icons/FileTextIcon';
import { ToggleLeftIcon } from './icons/ToggleLeftIcon';
import { ToggleRightIcon } from './icons/ToggleRightIcon';
import { TrashIcon } from './icons/TrashIcon';
import type { Record } from '../types';
import { RecordStatus } from '../types';

// FIX: Add explicit prop types to fix type error with 'key' prop.
interface RecordCardProps {
  record: Record;
  onOpenEdit: (record: Record) => void;
  onToggleStatus: (recordId: string) => void;
  onExportPDF: (record: Record) => void;
  onDelete: (recordId: string) => void;
  formatDate: (isoString: string) => string;
}

const RecordCard: React.FC<RecordCardProps> = ({ record, onOpenEdit, onToggleStatus, onExportPDF, onDelete, formatDate }) => {
  const isInProgress = record.status === RecordStatus.InProgress;

  return (
    <div className="bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col h-full overflow-hidden">
      <div className="p-5 flex-grow">
        <div className="flex justify-between items-start">
            <span className={`text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full ${isInProgress ? 'text-amber-600 bg-amber-200' : 'text-green-600 bg-green-200'}`}>
                {record.status}
            </span>
            <button onClick={() => onDelete(record.id)} className="text-slate-400 hover:text-red-500 transition-colors">
                <TrashIcon />
            </button>
        </div>
        <h3 className="text-lg font-bold text-slate-800 mt-2 truncate" title={record.name}>{record.name}</h3>
        <p className="text-sm text-slate-500 font-mono bg-slate-100 px-2 py-1 rounded inline-block my-2">{record.code}</p>
        <p className="text-xs text-slate-400">Creado: {formatDate(record.createdAt)}</p>
        <p className="text-xs text-slate-400">Notas: {record.notes.length}</p>
      </div>
      <div className="p-3 bg-slate-50 border-t border-slate-200 grid grid-cols-3 gap-2">
        <button
          onClick={() => onOpenEdit(record)}
          className="flex items-center justify-center gap-1 text-sm text-slate-600 hover:text-teal-600 font-semibold transition-colors p-2 rounded-md hover:bg-slate-200"
          title="Ver/Añadir Notas"
        >
          <FileTextIcon />
          <span className="hidden sm:inline">Notas</span>
        </button>
        <button
          onClick={() => onExportPDF(record)}
          className="flex items-center justify-center gap-1 text-sm text-slate-600 hover:text-blue-600 font-semibold transition-colors p-2 rounded-md hover:bg-slate-200"
          title="Exportar a PDF"
        >
          <DownloadIcon />
          <span className="hidden sm:inline">PDF</span>
        </button>
        <button
          onClick={() => onToggleStatus(record.id)}
          className={`flex items-center justify-center gap-1 text-sm font-semibold transition-colors p-2 rounded-md hover:bg-slate-200 ${isInProgress ? 'text-amber-600 hover:text-amber-700' : 'text-green-600 hover:text-green-700'}`}
          title={isInProgress ? 'Marcar como Concluido' : 'Marcar como En Seguimiento'}
        >
          {isInProgress ? <ToggleLeftIcon /> : <ToggleRightIcon />}
          <span className="hidden sm:inline">Estado</span>
        </button>
      </div>
    </div>
  );
};

export default RecordCard;