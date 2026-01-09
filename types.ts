
export interface Note {
  id: string;
  content: string;
  createdAt: string;
}

export enum RecordStatus {
  InProgress = 'En seguimiento',
  Concluded = 'Concluido',
}

export interface Record {
  id: string;
  code: string;
  name: string;
  createdAt: string;
  status: RecordStatus;
  notes: Note[];
}
