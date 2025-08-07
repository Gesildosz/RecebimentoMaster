"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { CalendarIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Occurrence, OccurrenceItem } from "@/types/vehicle"
import { generatePdfFromElement } from "@/utils/pdfGenerator"
import { DocumentUpload } from "./document-upload" // Importar DocumentUpload
import { Document } from "@/types/document" // Importar Document

interface OccurrenceModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (occurrence: Omit<Occurrence, 'id' | 'registroData'>) => void
  vehicleId: string
  initialOccurrence?: Occurrence | null; // Para edição de ocorrência
  onDocumentsChange: (documents: Document[]) => void; // Callback para documentos
}

export function OccurrenceModal({ isOpen, onClose, onSave, vehicleId, initialOccurrence, onDocumentsChange }: OccurrenceModalProps) {
  const [tipoOcorrencia, setTipoOcorrencia] = useState<Occurrence['tipoOcorrencia'] | "">("")
  const [items, setItems] = useState<OccurrenceItem[]>([
    {
      codigo: "",
      descricao: "",
      sif: "",
      validadeEtiqueta: undefined as unknown as Date,
      quantidade: 0,
      pesoPorItem: 0,
      tipoPeso: "fixo",
      pesoTotalItem: 0,
    },
  ])
  const [pesoTotalGeral, setPesoTotalGeral] = useState(0)
  const [occurrenceDocuments, setOccurrenceDocuments] = useState<Document[]>([]); // Estado para documentos da ocorrência

  useEffect(() => {
    const total = items.reduce((sum, item) => sum + item.pesoTotalItem, 0)
    setPesoTotalGeral(total)
  }, [items])

  useEffect(() => {
    console.log("[OccurrenceModal] useEffect - initialOccurrence mudou:", initialOccurrence);
    if (initialOccurrence) {
      setTipoOcorrencia(initialOccurrence.tipoOcorrencia);
      setItems(initialOccurrence.items);
      setPesoTotalGeral(initialOccurrence.pesoTotalGeral);
      setOccurrenceDocuments(initialOccurrence.documents || []);
      console.log("[OccurrenceModal] Modal preenchido para edição de ocorrência:", initialOccurrence.id);
    } else {
      setTipoOcorrencia("");
      setItems([
        {
          codigo: "",
          descricao: "",
          sif: "",
          validadeEtiqueta: undefined as unknown as Date,
          quantidade: 0,
          pesoPorItem: 0,
          tipoPeso: "fixo",
          pesoTotalItem: 0,
        },
      ]);
      setPesoTotalGeral(0);
      setOccurrenceDocuments([]);
      console.log("[OccurrenceModal] Modal limpo para registro de nova ocorrência.");
    }
  }, [initialOccurrence]);

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        codigo: "",
        descricao: "",
        sif: "",
        validadeEtiqueta: undefined as unknown as Date,
        quantidade: 0,
        pesoPorItem: 0,
        tipoPeso: "fixo",
        pesoTotalItem: 0,
      },
    ])
  }

  const handleRemoveItem = (index: number) => {
    const newItems = items.filter((_, i) => i !== index)
    setItems(newItems)
  }

  const handleItemChange = (index: number, field: keyof OccurrenceItem, value: any) => {
    console.log(`[OccurrenceModal] handleItemChange - Item ${index}, Campo: ${String(field)}, Valor:`, value);
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }

    if (field === 'quantidade' || field === 'pesoPorItem' || field === 'tipoPeso') {
      const qty = newItems[index].quantidade || 0
      const peso = newItems[index].pesoPorItem || 0
      if (newItems[index].tipoPeso === 'fixo') {
        newItems[index].pesoTotalItem = qty * peso
      } else {
        if (field === 'tipoPeso' && value === 'fixo') {
          newItems[index].pesoTotalItem = qty * peso
        }
      }
      console.log(`[OccurrenceModal] Item ${index} - Peso Total do Item recalculado: ${newItems[index].pesoTotalItem}`);
    }
    setItems(newItems)
  }

  const handleSave = () => {
    console.log("[OccurrenceModal] handleSave - Tentando salvar ocorrência. Estado atual:", { tipoOcorrencia, items, pesoTotalGeral, occurrenceDocuments });
    if (tipoOcorrencia && items.length > 0 && items.every(item => item.codigo && item.descricao && item.quantidade > 0 && item.pesoTotalItem >= 0)) {
      const occurrenceId = initialOccurrence?.id || crypto.randomUUID();
      const occurrenceData = {
        vehicleId,
        tipoOcorrencia: tipoOcorrencia as Occurrence['tipoOcorrencia'],
        items,
        pesoTotalGeral,
        documents: occurrenceDocuments.filter(doc => doc.recordId === occurrenceId)
      };
      console.log("[OccurrenceModal] handleSave - Dados da ocorrência a serem enviados:", occurrenceData);
      onSave(occurrenceData);
      onClose();
      console.log("[OccurrenceModal] Ocorrência salva com sucesso. Resetando estado do modal.");
      setTipoOcorrencia("");
      setItems([
        {
          codigo: "",
          descricao: "",
          sif: "",
          validadeEtiqueta: undefined as unknown as Date,
          quantidade: 0,
          pesoPorItem: 0,
          tipoPeso: "fixo",
          pesoTotalItem: 0,
        },
      ]);
      setPesoTotalGeral(0);
      setOccurrenceDocuments([]);
    } else {
      console.warn("[OccurrenceModal] handleSave - Validação falhou: Por favor, preencha todos os campos obrigatórios e adicione pelo menos um item de ocorrência.");
      alert("Por favor, preencha todos os campos obrigatórios e adicione pelo menos um item de ocorrência.")
    }
  }

  const handleGeneratePdf = () => {
    console.log("[OccurrenceModal] Botão 'Gerar PDF' clicado.");
    generatePdfFromElement('occurrence-modal-content', `ocorrencia_${vehicleId}.pdf`);
  };

  const handleOccurrenceDocumentsChange = (docs: Document[]) => {
    console.log("[OccurrenceModal] handleOccurrenceDocumentsChange - Documentos da ocorrência atualizados:", docs);
    setOccurrenceDocuments(docs);
    onDocumentsChange(docs);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto bg-background text-foreground"> {/* Adicionado bg-background e text-foreground */}
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">Registrar Ocorrência para Veículo: {vehicleId}</DialogTitle>
        </DialogHeader>
        <div id="occurrence-modal-content" className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="tipoOcorrencia" className="text-foreground">Tipo de Ocorrência</Label> {/* Adicionado text-foreground */}
            <Select value={tipoOcorrencia} onValueChange={(value: Occurrence['tipoOcorrencia']) => setTipoOcorrencia(value)}>
              <SelectTrigger id="tipoOcorrencia" className="text-foreground"> {/* Adicionado text-foreground */}
                <SelectValue placeholder="Selecione o Tipo de Ocorrência" />
              </SelectTrigger>
              <SelectContent className="bg-background text-foreground"> {/* Adicionado bg-background e text-foreground */}
                <SelectItem value="Avaria">Avaria</SelectItem>
                <SelectItem value="Falta">Falta</SelectItem>
                <SelectItem value="Sobra">Sobra</SelectItem>
                <SelectItem value="Shelf">Shelf</SelectItem>
                <SelectItem value="Inversão">Inversão</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {tipoOcorrencia && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Detalhes da Ocorrência ({tipoOcorrencia})</h3>
              {items.map((item, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 border border-border p-4 rounded-md relative shadow-sm bg-card"> {/* Alterado border-gray-200 para border-border e bg-white para bg-card */}
                  {items.length > 1 && (
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 h-6 w-6 rounded-full"
                      onClick={() => handleRemoveItem(index)}
                    >
                      <Trash2Icon className="h-4 w-4" />
                    </Button>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor={`codigo-${index}`} className="text-foreground">Código</Label>
                    <Input
                      id={`codigo-${index}`}
                      value={item.codigo}
                      onChange={(e) => handleItemChange(index, "codigo", e.target.value)}
                      className="text-foreground" // Adicionado text-foreground
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`descricao-${index}`} className="text-foreground">Descrição</Label>
                    <Input
                      id={`descricao-${index}`}
                      value={item.descricao}
                      onChange={(e) => handleItemChange(index, "descricao", e.target.value)}
                      className="text-foreground" // Adicionado text-foreground
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`sif-${index}`} className="text-foreground">SIF</Label>
                    <Input
                      id={`sif-${index}`}
                      value={item.sif}
                      onChange={(e) => handleItemChange(index, "sif", e.target.value)}
                      className="text-foreground" // Adicionado text-foreground
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`validadeEtiqueta-${index}`} className="text-foreground">Validade Etiqueta</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full justify-start text-left font-normal text-foreground", // Adicionado text-foreground
                            !item.validadeEtiqueta && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {item.validadeEtiqueta ? format(item.validadeEtiqueta, "PPP") : <span>Escolha uma data</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 bg-background text-foreground"> {/* Adicionado bg-background e text-foreground */}
                        <Calendar
                          mode="single"
                          selected={item.validadeEtiqueta}
                          onSelect={(date) => handleItemChange(index, "validadeEtiqueta", date)}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`quantidade-${index}`} className="text-foreground">Qt</Label>
                    <Input
                      id={`quantidade-${index}`}
                      type="number"
                      value={item.quantidade}
                      onChange={(e) => handleItemChange(index, "quantidade", parseInt(e.target.value) || 0)}
                      className="text-foreground" // Adicionado text-foreground
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`pesoPorItem-${index}`} className="text-foreground">Peso por Item (kg)</Label>
                    <Input
                      id={`pesoPorItem-${index}`}
                      type="number"
                      step="0.01"
                      value={item.pesoPorItem}
                      onChange={(e) => handleItemChange(index, "pesoPorItem", parseFloat(e.target.value) || 0)}
                      className="text-foreground" // Adicionado text-foreground
                    />
                  </div>
                  <div className="space-y-2 col-span-full md:col-span-2 lg:col-span-1">
                    <Label className="text-foreground">Tipo de Peso</Label>
                    <RadioGroup
                      value={item.tipoPeso}
                      onValueChange={(value: 'fixo' | 'variavel') => handleItemChange(index, "tipoPeso", value)}
                      className="flex space-x-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="fixo" id={`tipo-peso-fixo-${index}`} />
                        <Label htmlFor={`tipo-peso-fixo-${index}`} className="text-foreground">Fixo</Label> {/* Adicionado text-foreground */}
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="variavel" id={`tipo-peso-variavel-${index}`} />
                        <Label htmlFor={`tipo-peso-variavel-${index}`} className="text-foreground">Variável</Label> {/* Adicionado text-foreground */}
                      </div>
                    </RadioGroup>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`pesoTotalItem-${index}`} className="text-foreground">Peso Total do Item (kg)</Label>
                    {item.tipoPeso === 'fixo' ? (
                      <Input
                        id={`pesoTotalItem-${index}`}
                        value={item.pesoTotalItem.toFixed(2)}
                        readOnly
                        className="bg-muted text-foreground" // Alterado bg-gray-100 para bg-muted e adicionado text-foreground
                      />
                    ) : (
                      <Input
                        id={`pesoTotalItem-${index}`}
                        type="number"
                        step="0.01"
                        value={item.pesoTotalItem}
                        onChange={(e) => handleItemChange(index, "pesoTotalItem", parseFloat(e.target.value) || 0)}
                        className="text-foreground" // Adicionado text-foreground
                      />
                    )}
                  </div>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={handleAddItem} className="w-full border-dashed border-border text-muted-foreground hover:bg-muted"> {/* Alterado border-gray-300 para border-border, text-gray-600 para text-muted-foreground e hover:bg-gray-50 para hover:bg-muted */}
                <PlusIcon className="mr-2 h-4 w-4" /> Adicionar mais linha
              </Button>
              <div className="text-right text-lg font-bold mt-4 text-foreground">
                Peso Total Geral da Ocorrência: {pesoTotalGeral.toFixed(2)} kg
              </div>
            </div>
          )}
          <div className="col-span-full">
            {/* O componente DocumentUpload já deve ter suas próprias classes semânticas */}
            <DocumentUpload
              recordId={initialOccurrence?.id || "new-occurrence"}
              recordType="occurrence"
              initialDocuments={occurrenceDocuments}
              onDocumentsChange={handleOccurrenceDocumentsChange}
            />
          </div>
        </div>
        <DialogFooter className="flex justify-end gap-2 pt-4">
          <Button type="button" onClick={handleSave} className="bg-primary hover:bg-primary/90">Registrar Ocorrência</Button>
          <Button type="button" variant="outline" onClick={handleGeneratePdf} className="border-primary text-primary hover:bg-primary/10">
            Gerar PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
