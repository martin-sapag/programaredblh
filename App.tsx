import React, { useState, useMemo } from 'react';
import useLocalStorage from './hooks/useLocalStorage';
import Header from './components/Header';
import RecordCard from './components/RecordCard';
import RecordModal from './components/RecordModal';
import { PlusIcon } from './components/icons/PlusIcon';
import { DownloadIcon } from './components/icons/DownloadIcon';
import { Note, Record, RecordStatus } from './types';

// FIX: Add type declaration for jspdf on the window object.
declare global {
  interface Window {
    jspdf: any;
  }
}

const App = () => {
  const [records, setRecords] = useLocalStorage('records', []) as [Record[], (value: Record[] | ((val: Record[]) => Record[])) => void];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<Record | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleOpenCreateModal = () => {
    setSelectedRecord(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (record: Record) => {
    setSelectedRecord(record);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedRecord(null);
  };

  const handleSaveRecord = (recordData: { name: string, code: string }) => {
    const newRecord: Record = {
      id: crypto.randomUUID(),
      ...recordData,
      createdAt: new Date().toISOString(),
      status: RecordStatus.InProgress,
      notes: [],
    };
    setRecords([...records, newRecord]);
    handleCloseModal();
  };
  
  const handleAddNote = (recordId: string, noteContent: string) => {
    const newNote: Note = {
        id: crypto.randomUUID(),
        content: noteContent,
        createdAt: new Date().toISOString(),
    };
    setRecords(records.map(r => r.id === recordId ? { ...r, notes: [...r.notes, newNote] } : r));
  };

  const handleToggleStatus = (recordId: string) => {
    setRecords(records.map(r => 
        r.id === recordId 
        ? { ...r, status: r.status === RecordStatus.InProgress ? RecordStatus.Concluded : RecordStatus.InProgress } 
        : r
    ));
  };
    
  const handleDeleteRecord = (recordId: string) => {
    if (window.confirm('¿Está seguro de que desea eliminar este expediente? Esta acción no se puede deshacer.')) {
        setRecords(records.filter(r => r.id !== recordId));
    }
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleString('es-AR', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const exportSummaryPDF = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Resumen de Expedientes", 14, 22);

    const tableColumn = ["Código", "Nombre", "Fecha de Creación", "Estado"];
    const tableRows = [];

    records.forEach(record => {
        const recordData = [
            record.code,
            record.name,
            formatDate(record.createdAt),
            record.status
        ];
        tableRows.push(recordData);
    });

    doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 30,
        theme: 'grid',
        headStyles: { fillColor: [22, 160, 133] },
        styles: { cellPadding: 2, fontSize: 10 },
        columnStyles: {
            0: { cellWidth: 35 },
            1: { cellWidth: 'auto' },
            2: { cellWidth: 40 },
            3: { cellWidth: 30 },
        },
        didParseCell: (data: any) => {
            if (data.column.index === 1) { // Apply text wrapping to the 'Nombre' column
              data.cell.styles.overflow = 'linebreak';
            }
        }
    });

    doc.save('resumen_expedientes.pdf');
  };

  const exportRecordPDF = (record: Record) => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
  
    doc.setFontSize(18);
    doc.text('Detalle de Expediente', 14, 22);
  
    doc.setFontSize(12);
    doc.text(`Código: ${record.code}`, 14, 32);
    doc.text(`Nombre: ${record.name}`, 14, 42);
    doc.text(`Fecha de Creación: ${formatDate(record.createdAt)}`, 14, 52);
    doc.text(`Estado: ${record.status}`, 14, 62);
  
    if (record.notes.length > 0) {
      doc.setFontSize(14);
      doc.text('Notas de Seguimiento', 14, 80);
  
      const tableColumn = ["Fecha", "Nota"];
      const tableRows = [];
  
      record.notes.forEach(note => {
        const noteData = [
          formatDate(note.createdAt),
          note.content
        ];
        tableRows.push(noteData);
      });
  
      doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: 85,
        theme: 'grid',
        headStyles: { fillColor: [22, 160, 133] },
        styles: { cellPadding: 2, fontSize: 10 },
        columnStyles: {
            0: { cellWidth: 40 },
            1: { cellWidth: 'auto' }
        },
        didParseCell: (data: any) => {
          if (data.column.index === 1) { // Apply text wrapping to the 'Nota' column
            data.cell.styles.overflow = 'linebreak';
          }
        }
      });
    } else {
        doc.setFontSize(12);
        doc.text('No hay notas de seguimiento registradas.', 14, 80);
    }
  
    doc.save(`expediente_${record.code}.pdf`);
  };

  const filteredRecords = useMemo(() => {
    return records.filter(record => 
        record.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        record.code.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [records, searchTerm]);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <Header />
      <main className="container mx-auto p-4 md:p-6 lg:p-8">
        <div className="bg-white rounded-lg shadow p-4 md:p-6 mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="w-full md:w-1/2">
                <input
                    type="text"
                    placeholder="Buscar por nombre o código..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition"
                />
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
                <button
                    onClick={exportSummaryPDF}
                    className="flex-1 md:flex-initial w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors shadow"
                >
                    <DownloadIcon />
                    <span>Resumen</span>
                </button>
                <button
                    onClick={handleOpenCreateModal}
                    className="flex-1 md:flex-initial w-full flex items-center justify-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700 transition-colors shadow"
                >
                    <PlusIcon />
                    <span>Nuevo Expediente</span>
                </button>
            </div>
        </div>

        {filteredRecords.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRecords.map(record => (
                <RecordCard
                    key={record.id}
                    record={record}
                    onOpenEdit={handleOpenEditModal}
                    onToggleStatus={handleToggleStatus}
                    onExportPDF={exportRecordPDF}
                    onDelete={handleDeleteRecord}
                    formatDate={formatDate}
                />
            ))}
            </div>
        ) : (
            <div className="text-center py-16 bg-white rounded-lg shadow">
                <h2 className="text-2xl font-semibold text-slate-600">No hay expedientes</h2>
                <p className="text-slate-500 mt-2">Cree un nuevo expediente para comenzar.</p>
            </div>
        )}
      </main>

      {isModalOpen && (
        <RecordModal
          record={selectedRecord}
          onClose={handleCloseModal}
          onSave={handleSaveRecord}
          onAddNote={handleAddNote}
          formatDate={formatDate}
        />
      )}
    </div>
  );
};

export default App;