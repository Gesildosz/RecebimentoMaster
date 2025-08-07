import { Document } from "./document"; // Certifique-se de que Document está definido em types/document.ts

export interface VehicleHistoryEntry {
  timestamp: Date;
  status: Vehicle['status'];
  doca?: string;
  details?: string; // Para informações adicionais, como "Agendado para Doca X", "Liberado da Doca Y", "Finalizado"
  occurrenceId?: string; // Se a entrada de histórico estiver ligada a uma ocorrência
}

export interface Vehicle {
  id: string;
  doca: string;
  placa: string;
  lacre: string;
  temperatura: string;
  tipo: 'Resfriado' | 'Congelado' | 'Mista' | 'Seca';
  agendamento: Date;
  status: 'Em-Descarga' | 'Pátio' | 'Finalizado';
  occurrenceId?: string;
  documents?: Document[];
  history?: VehicleHistoryEntry[]; // NOVO: Histórico do veículo
}

export interface OccurrenceItem {
  codigo: string;
  descricao: string;
  sif: string;
  validadeEtiqueta: Date;
  quantidade: number;
  pesoPorItem: number;
  tipoPeso: 'fixo' | 'variavel';
  pesoTotalItem: number;
}

export interface Occurrence {
  id: string;
  vehicleId: string;
  tipoOcorrencia: 'Avaria' | 'Falta' | 'Sobra' | 'Shelf' | 'Inversão';
  items: OccurrenceItem[];
  pesoTotalGeral: number;
  registroData: Date;
  documents?: Document[];
}
