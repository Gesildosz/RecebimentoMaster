export interface Document {
  id: string;
  recordId: string; // ID do veículo ou ocorrência ao qual o documento está anexado
  recordType: 'vehicle' | 'occurrence'; // Tipo de registro (veículo ou ocorrência)
  filename: string;
  fileType: string; // Ex: 'image/png', 'application/pdf'
  fileSize: number; // Em bytes
  uploadDate: Date;
  url: string; // URL simulada para o documento
}
