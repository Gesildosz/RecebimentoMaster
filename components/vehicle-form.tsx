"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { CalendarIcon } from 'lucide-react'
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { OccurrenceModal } from "./occurrence-modal"
import { DocumentUpload } from "./document-upload" // Importar DocumentUpload
import { Document } from "@/types/document" // Importar Document
import { Vehicle, Occurrence, OccurrenceItem } from '@/types/vehicle'

interface VehicleFormProps {
  onSaveVehicle: (vehicle: Omit<Vehicle, 'occurrenceId'>) => void // Alterado para onSaveVehicle
  onRegisterOccurrence: (occurrence: Omit<Occurrence, 'id' | 'registroData'>) => void
  vehicles: Vehicle[]
  initialVehicle?: Vehicle | null // Novo prop para edição
  onCancelEdit?: () => void // Novo prop para cancelar edição
  initialDocuments?: Document[]; // Novo prop para documentos iniciais
  onDocumentsChange: (documents: Document[]) => void; // Callback para documentos
  onOpenVehicleSelectionForOccurrence: () => void; // Novo prop para abrir o modal de seleção
}

export function VehicleForm({ onSaveVehicle, onRegisterOccurrence, vehicles, initialVehicle, onCancelEdit, initialDocuments = [], onDocumentsChange, onOpenVehicleSelectionForOccurrence }: VehicleFormProps) {
  const [doca, setDoca] = useState("")
  const [placa, setPlaca] = useState("")
  const [lacre, setLacre] = useState("")
  const [temperatura, setTemperatura] = useState("")
  const [tipo, setTipo] = useState<Vehicle['tipo'] | "">("")
  const [agendamento, setAgendamento] = useState<Date | undefined>(undefined)
  const [status, setStatus] = useState<Vehicle['status'] | "">("")
  const [vehicleDocuments, setVehicleDocuments] = useState<Document[]>(initialDocuments); // Estado para documentos do veículo
  const [isSubmitting, setIsSubmitting] = useState(false); // Novo estado para controlar o envio

  // Efeito para preencher o formulário quando um veículo inicial é fornecido (modo de edição)
  useEffect(() => {
    console.log("[VehicleForm] useEffect - initialVehicle mudou:", initialVehicle);
    if (initialVehicle) {
      setDoca(initialVehicle.doca)
      setPlaca(initialVehicle.placa)
      setLacre(initialVehicle.lacre)
      setTemperatura(initialVehicle.temperatura)
      setTipo(initialVehicle.tipo)
      setAgendamento(initialVehicle.agendamento)
      setStatus(initialVehicle.status)
      setVehicleDocuments(initialVehicle.documents || []);
      console.log("[VehicleForm] Formulário preenchido para edição de veículo:", initialVehicle.id);
    } else {
      setDoca("")
      setPlaca("")
      setLacre("")
      setTemperatura("")
      setTipo("")
      setAgendamento(undefined)
      setStatus("")
      setVehicleDocuments([]);
      console.log("[VehicleForm] Formulário limpo para adição de novo veículo.");
    }
  }, [initialVehicle])

  const handleSubmit = async (e: React.FormEvent) => { // Make it async
    e.preventDefault()
    if (isSubmitting) return; // Prevent double submission

    console.log("[VehicleForm] handleSubmit - Tentando salvar veículo. Estado atual:", { doca, placa, lacre, temperatura, tipo, agendamento, status, vehicleDocuments });
    if (doca && placa && lacre && temperatura && tipo && agendamento && status) {
      setIsSubmitting(true); // Set submitting to true
      try {
        const vehicleId = initialVehicle?.id || crypto.randomUUID();
        const vehicleData = {
          id: vehicleId,
          doca,
          placa,
          lacre,
          temperatura,
          tipo,
          agendamento,
          status,
          occurrenceId: initialVehicle?.occurrenceId,
          documents: vehicleDocuments.filter(doc => doc.recordId === vehicleId)
        };
        console.log("[VehicleForm] handleSubmit - Dados do veículo a serem enviados:", vehicleData);
        await onSaveVehicle(vehicleData); // Await the parent function call
        if (!initialVehicle) {
          console.log("[VehicleForm] Formulário limpo após adição bem-sucedida.");
          setDoca("")
          setPlaca("")
          setLacre("")
          setTemperatura("")
          setTipo("")
          setAgendamento(undefined)
          setStatus("")
          setVehicleDocuments([]);
        }
        if (onCancelEdit) onCancelEdit();
      } catch (error) {
        console.error("[VehicleForm] Erro ao salvar veículo:", error);
        alert("Ocorreu um erro ao salvar o veículo. Tente novamente.");
      } finally {
        setIsSubmitting(false); // Reset submitting state
      }
    } else {
      console.warn("[VehicleForm] handleSubmit - Validação falhou: Por favor, preencha todos os dados do veículo.");
      alert("Por favor, preencha todos os dados do veículo.")
    }
  }

  // A função handleRegisterOccurrenceClick agora apenas chama o prop onOpenVehicleSelectionForOccurrence
  const handleRegisterOccurrenceClick = () => {
    onOpenVehicleSelectionForOccurrence();
  }

  const handleVehicleDocumentsChange = (docs: Document[]) => {
    console.log("[VehicleForm] handleVehicleDocumentsChange - Documentos do veículo atualizados:", docs);
    setVehicleDocuments(docs);
    onDocumentsChange(docs);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-foreground">{initialVehicle ? "Editar Dados do Veículo" : "Atualizar Dados dos Veículos"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="doca" className="text-foreground">Doca</Label>
            <Select value={doca} onValueChange={setDoca} disabled={isSubmitting}> {/* Disable during submission */}
              <SelectTrigger id="doca">
                <SelectValue placeholder="Selecione a Doca" />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 50 }, (_, i) => (
                  <SelectItem key={i + 1} value={String(i + 1).padStart(2, '0')}>
                    {String(i + 1).padStart(2, '0')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="placa" className="text-foreground">Placa</Label>
            <Input
              id="placa"
              placeholder="Digite a placa"
              value={placa}
              onChange={(e) => setPlaca(e.target.value.toUpperCase())}
              disabled={isSubmitting} // Disable during submission
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lacre" className="text-foreground">Lacre</Label>
            <Input id="lacre" placeholder="Digite o lacre" value={lacre} onChange={(e) => setLacre(e.target.value)} disabled={isSubmitting} /> {/* Disable during submission */}
          </div>
          <div className="space-y-2">
            <Label htmlFor="temperatura" className="text-foreground">Temperatura</Label>
            <Input
              id="temperatura"
              placeholder="Digite a temperatura"
              value={temperatura}
              onChange={(e) => setTemperatura(e.target.value)}
              disabled={isSubmitting} // Disable during submission
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tipo" className="text-foreground">Tipo</Label>
            <Select value={tipo} onValueChange={(value: Vehicle['tipo']) => setTipo(value)} disabled={isSubmitting}> {/* Disable during submission */}
              <SelectTrigger id="tipo">
                <SelectValue placeholder="Selecione o Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Resfriado">Resfriado</SelectItem>
                <SelectItem value="Congelado">Congelado</SelectItem>
                <SelectItem value="Mista">Mista</SelectItem>
                <SelectItem value="Seca">Seca</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="agendamento" className="text-foreground">Agendamento</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !agendamento && "text-muted-foreground"
                  )}
                  disabled={isSubmitting} // Disable during submission
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {agendamento ? format(agendamento, "PPP") : <span>Escolha uma data</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={agendamento}
                  onSelect={setAgendamento}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="space-y-2">
            <Label htmlFor="status" className="text-foreground">Status</Label>
            <Select value={status} onValueChange={(value: Vehicle['status']) => setStatus(value)} disabled={isSubmitting}> {/* Disable during submission */}
              <SelectTrigger id="status">
                <SelectValue placeholder="Selecione o Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Em-Descarga">Em-Descarga</SelectItem>
                <SelectItem value="Pátio">Pátio</SelectItem>
                <SelectItem value="Finalizado">Finalizado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="col-span-full">
            <DocumentUpload
              recordId={initialVehicle?.id || "new-vehicle"} // Usar um ID temporário para novos veículos
              recordType="vehicle"
              initialDocuments={vehicleDocuments}
              onDocumentsChange={handleVehicleDocumentsChange}
            />
          </div>
          <div className="col-span-full flex flex-wrap justify-center gap-2 mt-4">
            <Button type="submit" disabled={isSubmitting} className="bg-primary hover:bg-primary/90"> {/* Disable submit button */}
              {isSubmitting ? (initialVehicle ? "Salvando..." : "Adicionando...") : (initialVehicle ? "Salvar Alterações" : "Adicionar Veículo")}
            </Button>
            {initialVehicle && (
              <Button type="button" variant="outline" onClick={onCancelEdit} disabled={isSubmitting}> {/* Disable during submission */}
                Cancelar Edição
              </Button>
            )}
            <Button type="button" variant="outline" onClick={handleRegisterOccurrenceClick} disabled={isSubmitting} className="border-primary text-primary hover:bg-primary/10"> {/* Disable during submission */}
              Registrar Ocorrência
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
