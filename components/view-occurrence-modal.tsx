"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Occurrence } from "./vehicle-form"
import { format } from "date-fns"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { generatePdfFromElement } from "@/utils/pdfGenerator"
import { Document } from "@/types/document" // Importar Document
import { FileText } from 'lucide-react' // Importar FileText icon

interface ViewOccurrenceModalProps {
  isOpen: boolean
  onClose: () => void
  occurrence: Occurrence | null
  allDocuments: Document[]; // Novo prop para todos os documentos
}

export function ViewOccurrenceModal({ isOpen, onClose, occurrence, allDocuments }: ViewOccurrenceModalProps) {
  if (!occurrence) return null

  const occurrenceDocuments = allDocuments.filter(doc => doc.recordId === occurrence.id && doc.recordType === 'occurrence');

  const handleGeneratePdf = () => {
    console.log("[ViewOccurrenceModal] Botão 'Gerar PDF' clicado.");
    if (occurrence) {
      generatePdfFromElement('view-occurrence-modal-content', `detalhes_ocorrencia_${occurrence.vehicleId}.pdf`);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">Detalhes da Ocorrência ({occurrence.tipoOcorrencia})</DialogTitle>
        </DialogHeader>
        <div id="view-occurrence-modal-content" className="grid gap-4 py-4">
          <p className="text-foreground"><strong>Veículo ID:</strong> {occurrence.vehicleId}</p>
          <p className="text-foreground"><strong>Tipo de Ocorrência:</strong> {occurrence.tipoOcorrencia}</p>
          <p className="text-foreground"><strong>Data de Registro:</strong> {format(occurrence.registroData, "dd/MM/yyyy HH:mm")}</p>

          <h3 className="text-lg font-semibold mt-4 text-foreground">Itens da Ocorrência</h3>
          <Table>
            <TableHeader>
              {/* Garantindo que TableRow e TableHead estejam na mesma linha ou adjacentes */}
              <TableRow className="bg-gray-100"><TableHead className="font-semibold text-foreground">Código</TableHead><TableHead className="font-semibold text-foreground">Descrição</TableHead><TableHead className="font-semibold text-foreground">SIF</TableHead><TableHead className="font-semibold text-foreground">Validade Etiqueta</TableHead><TableHead className="font-semibold text-foreground">Qt</TableHead><TableHead className="font-semibold text-foreground">Peso por Item (kg)</TableHead><TableHead className="font-semibold text-foreground">Tipo Peso</TableHead><TableHead className="text-right font-semibold text-foreground">Peso Total Item (kg)</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {occurrence.items.map((item, index) => (
                <TableRow key={index} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  {/* Garantindo que TableCell estejam na mesma linha ou adjacentes */}
                  <TableCell>{item.codigo}</TableCell><TableCell>{item.descricao}</TableCell><TableCell>{item.sif}</TableCell><TableCell>{item.validadeEtiqueta ? format(item.validadeEtiqueta, "dd/MM/yyyy") : 'N/A'}</TableCell><TableCell>{item.quantidade}</TableCell><TableCell>{item.pesoPorItem.toFixed(2)}</TableCell><TableCell>{item.tipoPeso === 'fixo' ? 'Fixo' : 'Variável'}</TableCell><TableCell className="text-right">{item.pesoTotalItem.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="text-right text-xl font-bold mt-4 text-foreground">
            Peso Total Geral da Ocorrência: {occurrence.pesoTotalGeral.toFixed(2)} kg
          </div>

          {occurrenceDocuments.length > 0 && (
            <div className="mt-6 space-y-2">
              <h3 className="text-lg font-semibold text-foreground">Documentos Anexados</h3>
              <ul className="space-y-1 text-sm">
                {occurrenceDocuments.map((doc) => (
                  <li key={doc.id} className="flex items-center gap-2 bg-white dark:bg-gray-700 p-2 rounded-md shadow-sm">
                    <FileText className="h-4 w-4 text-blue-500" />
                    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                      {doc.filename}
                    </a>
                    <span className="text-muted-foreground text-xs">({(doc.fileSize / 1024).toFixed(2)} KB)</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <DialogFooter className="flex justify-end gap-2 pt-4">
          <Button type="button" onClick={onClose} className="bg-blue-600 hover:bg-blue-700">Fechar</Button>
          <Button type="button" variant="outline" onClick={handleGeneratePdf} className="border-blue-600 text-blue-600 hover:bg-blue-50">
            Gerar PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
