"use client"

import React, { useEffect } from "react"
import { DashboardCards } from "../components/dashboard-cards"
import { VehicleForm } from "../components/vehicle-form"
import { VehicleTable } from "../components/vehicle-table"
import { IntroductionModal } from "../components/introduction-modal"
import { VehicleListModal } from "../components/vehicle-list-modal"
import { AnalyticsDashboard } from "../components/analytics-dashboard"
import { KPIDashboard } from "../components/kpi-dashboard"
import { Header } from "../components/header"
import { LoginForm } from "../components/login-form"
import { useAuth } from "../contexts/auth-context"
import { useNotifications } from "../contexts/notification-context"
import { TruckIcon, SnowflakeIcon, ThermometerIcon, PartyPopperIcon, TruckIcon as TruckLoadingIcon, ParkingSquareIcon, CheckCircleIcon, AlertTriangleIcon } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Document } from "@/types/document"
import { format } from "date-fns"
import { VehicleSelectionModal } from "@/components/vehicle-selection-modal"
import { OccurrenceModal } from "../components/occurrence-modal"
import { Dock } from "@/types/dock"
import { DockSchedule } from "@/components/dock-schedule"
import { UserManagementDashboard } from "@/components/user-management-dashboard"
import { ViewVehicleModal } from "@/components/view-vehicle-modal"
import { VehicleHistoryModal } from "@/components/vehicle-history-modal"
import { Vehicle, Occurrence, VehicleHistoryEntry } from "@/types/vehicle"

// Interface para rastrear veículos finalizados por dia
interface DailyFinishedVehicles {
  date: string; // Data no formato 'dd/MM'
  count: number; // Número de veículos finalizados nesse dia
}

// Dados de exemplo para veículos (em memória)
const initialVehicles: Vehicle[] = [];

// Dados de exemplo para ocorrências (em memória)
const initialOccurrences: Occurrence[] = [];

// Dados de exemplo para docas (em memória)
const initialDocks: Dock[] = Array.from({ length: 50 }, (_, i) => ({
  id: `dock-${String(i + 1).padStart(2, '0')}`,
  name: String(i + 1).padStart(2, '0'),
  status: 'available',
  scheduledVehicleId: null,
  scheduledTime: null,
  estimatedCompletion: null,
}));

// Dados de exemplo para documentos (em memória)
const initialAllDocuments: Document[] = [];

export default function Page() {
  const { isAuthenticated, isLoading, user } = useAuth()
  const { addNotification } = useNotifications()

  // Estados inicializados com dados de exemplo em memória
  const [vehicles, setVehicles] = React.useState<Vehicle[]>(initialVehicles)
  const [occurrences, setOccurrences] = React.useState<Occurrence[]>(initialOccurrences)
  const [allDocuments, setAllDocuments] = React.useState<Document[]>(initialAllDocuments);
  const [showIntroductionModal, setShowIntroductionModal] = React.useState(true)
  const [editingVehicle, setEditingVehicle] = React.useState<Vehicle | null>(null)

  const [isVehicleListModalOpen, setIsVehicleListModalOpen] = React.useState(false)
  const [vehicleListModalTitle, setVehicleListModalTitle] = React.useState("")
  const [vehiclesForModal, setVehiclesForModal] = React.useState<Vehicle[]>([])
  const [lastUnloadEstimate, setLastUnloadEstimate] = React.useState<string | null>(null);

  // Novo estado para rastrear veículos finalizados por dia
  const [dailyFinishedVehicles, setDailyFinishedVehicles] = React.useState<DailyFinishedVehicles[]>([]);

  // Estados para o novo modal de seleção de veículos
  const [isVehicleSelectionModalOpen, setIsVehicleSelectionModalOpen] = React.useState(false);
  const [selectedVehicleForOccurrence, setSelectedVehicleForOccurrence] = React.useState<Vehicle | null>(null);

  // NOVO: Estados para o modal de visualização de detalhes do veículo
  const [isViewVehicleDetailsModalOpen, setIsViewVehicleDetailsModalOpen] = React.useState(false);
  const [selectedVehicleForDetails, setSelectedVehicleForDetails] = React.useState<Vehicle | null>(null);

  const [isVehicleHistoryModalOpen, setIsVehicleHistoryModalOpen] = React.useState(false);
  const [selectedVehicleForHistory, setSelectedVehicleForHistory] = React.useState<Vehicle | null>(null);

  // Novo estado para as docas
  const [docks, setDocks] = React.useState<Dock[]>(initialDocks);

  // Estado para controlar a aba ativa
  const [activeTab, setActiveTab] = React.useState('overview');

  // Estado para armazenar notificações pendentes
  const [pendingNotification, setPendingNotification] = React.useState<{
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
  } | null>(null);

  // Efeito para processar notificações pendentes
  useEffect(() => {
    if (pendingNotification) {
      addNotification(pendingNotification);
      setPendingNotification(null);
    }
  }, [pendingNotification, addNotification]);

  console.log("[Page] Componente Page renderizado.");
  console.log("[Page] Estado inicial - Vehicles:", vehicles);
  console.log("[Page] Estado inicial - Occurrences:", occurrences);
  console.log("[Page] Estado inicial - All Documents:", allDocuments);
  console.log("[Page] Estado inicial - Docks:", docks);

  // Inicializa o array de dias para o gráfico (últimos 7 dias)
  React.useEffect(() => {
    const today = new Date();
    const last7Days: DailyFinishedVehicles[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const formattedDate = format(date, 'dd/MM');
      last7Days.push({ date: formattedDate, count: 0 }); // Inicia com 0
    }

    setDailyFinishedVehicles(last7Days);
  }, []);

  const receiptCards = React.useMemo(() => {
    const totalDescarga = vehicles.filter(v => v.status === 'Em-Descarga').length;
    const totalCongelado = vehicles.filter(v => v.tipo === 'Congelado').length;
    const totalResfriado = vehicles.filter(v => v.tipo === 'Resfriado').length;
    const totalKitFesta = vehicles.filter(v => v.tipo === 'Mista').length;

    return [
      { title: "Descarga", value: totalDescarga, colorClass: "bg-yellow-400", icon: TruckIcon },
      { title: "Congelado", value: totalCongelado, colorClass: "bg-blue-500", icon: SnowflakeIcon },
      { title: "Resfriado", value: totalResfriado, colorClass: "bg-green-500", icon: ThermometerIcon },
      { title: "Kit Festa / Festivo", value: totalKitFesta, colorClass: "bg-purple-500", icon: PartyPopperIcon },
    ]
  }, [vehicles])

  const statusCards = React.useMemo(() => {
    const emDescargaCount = vehicles.filter(v => v.status === 'Em-Descarga').length;
    const patioCount = vehicles.filter(v => v.status === 'Pátio').length;
    const finalizadoCount = vehicles.filter(v => v.status === 'Finalizado').length;
    const ocorrenciaCount = occurrences.length;

    return [
      { title: "Em-Descarga", value: emDescargaCount, colorClass: "bg-blue-700", icon: TruckLoadingIcon },
      { title: "Pátio", value: patioCount, colorClass: "bg-red-700", icon: ParkingSquareIcon },
      { title: "Finalizado", value: finalizadoCount, colorClass: "bg-green-700", icon: CheckCircleIcon },
      { title: "Ocorrência", value: ocorrenciaCount, colorClass: "bg-orange-500", icon: AlertTriangleIcon },
    ]
  }, [vehicles, occurrences])

  // Dados para gráficos
  const vehicleTypeData = React.useMemo(() => {
    const types = ['Resfriado', 'Congelado', 'Mista', 'Seca'];
    const data = types.map(type => ({
      name: type,
      value: vehicles.filter(v => v.tipo === type).length,
    }));
    console.log("[Page] vehicleTypeData:", data);
    return data;
  }, [vehicles]);

  const vehicleStatusData = React.useMemo(() => {
    const statuses = ['Em-Descarga', 'Pátio', 'Finalizado'];
    const data = statuses.map(status => ({
      name: status,
      value: vehicles.filter(v => v.status === status).length,
    }));
    console.log("[Page] vehicleStatusData:", data);
    return data;
  }, [vehicles]);

  const occurrenceTypeData = React.useMemo(() => {
    const occurrenceTypes = ['Avaria', 'Falta', 'Sobra', 'Shelf', 'Inversão'];
    const data = occurrenceTypes.map(type => ({
      name: type,
      value: occurrences.filter(occ => occ.tipoOcorrencia === type).length,
    }));
    console.log("[Page] occurrenceTypeData:", data);
    return data;
  }, [occurrences]);

  // Dados para o gráfico de tendência de veículos finalizados (agora usando dados reais)
  const finishedVehiclesTrendData = React.useMemo(() => {
    const data = dailyFinishedVehicles.map(day => ({
      name: day.date,
      "Veículos Finalizados": day.count
    }));
    console.log("[Page] finishedVehiclesTrendData:", data);
    return data;
  }, [dailyFinishedVehicles]);

  // NOVO: Dados para o gráfico de fluxo mensal de veículos
  const monthlyVehicleThroughputData = React.useMemo(() => {
    const monthNames = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    const currentYear = new Date().getFullYear();
    const monthlyCounts: { [key: string]: number } = {};

    // Inicializa contagens para os últimos 12 meses
    for (let i = 0; i < 12; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthYear = `${monthNames[date.getMonth()]}/${date.getFullYear().toString().slice(-2)}`;
      monthlyCounts[monthYear] = 0;
    }

    vehicles.forEach(vehicle => {
      if (vehicle.agendamento) {
        const monthYear = `${monthNames[vehicle.agendamento.getMonth()]}/${vehicle.agendamento.getFullYear().toString().slice(-2)}`;
        if (monthlyCounts[monthYear] !== undefined) {
          monthlyCounts[monthYear]++;
        }
      }
    });

    // Converte para o formato de array e ordena cronologicamente
    const data = Object.keys(monthlyCounts)
      .map(key => ({ name: key, value: monthlyCounts[key] }))
      .sort((a, b) => {
        const [monthA, yearA] = a.name.split('/');
        const [monthB, yearB] = b.name.split('/');
        const dateA = new Date(`01 ${monthA} ${yearA}`);
        const dateB = new Date(`01 ${monthB} ${yearB}`);
        return dateA.getTime() - dateB.getTime();
      });

    console.log("[Page] monthlyVehicleThroughputData:", data);
    return data;
  }, [vehicles]);


  const handleSaveVehicle = (vehicleToSave: Vehicle) => {
    console.log("[Page] handleSaveVehicle - START - Vehicle to save ID:", vehicleToSave.id, "Placa:", vehicleToSave.placa);
    setVehicles(prevVehicles => {
      console.log("[Page] handleSaveVehicle - Inside setVehicles callback - prevVehicles count:", prevVehicles.length, "IDs:", prevVehicles.map(v => v.id));
      const existingVehicleIndex = prevVehicles.findIndex(v => v.id === vehicleToSave.id);
      let updatedVehicles;
      let historyEntry: VehicleHistoryEntry;

      if (existingVehicleIndex > -1) {
        const oldVehicle = prevVehicles[existingVehicleIndex];
        updatedVehicles = [...prevVehicles];
        updatedVehicles[existingVehicleIndex] = vehicleToSave;

        // Adicionar entrada de histórico se status ou doca mudou
        if (oldVehicle.status !== vehicleToSave.status || oldVehicle.doca !== vehicleToSave.doca) {
          historyEntry = {
            timestamp: new Date(),
            status: vehicleToSave.status,
            doca: vehicleToSave.doca,
            details: `Status alterado para '${vehicleToSave.status}' na doca '${vehicleToSave.doca}'`
          };
          vehicleToSave.history = [...(oldVehicle.history || []), historyEntry];
          updatedVehicles[existingVehicleIndex] = vehicleToSave; // Atualiza o veículo com o novo histórico
        }

        console.log("[Page] handleSaveVehicle - Existing vehicle updated:", vehicleToSave.id);
        setPendingNotification({
          type: 'success',
          title: 'Veículo Atualizado',
          message: `Dados do veículo ${vehicleToSave.placa} foram atualizados com sucesso.`
        });
        console.log("[Page] handleSaveVehicle - END - Vehicles after update count:", updatedVehicles.length, "IDs:", updatedVehicles.map(v => v.id));
        return updatedVehicles;
      } else {
        // Novo veículo
        historyEntry = {
          timestamp: new Date(),
          status: vehicleToSave.status,
          doca: vehicleToSave.doca,
          details: `Veículo adicionado ao sistema com status '${vehicleToSave.status}' na doca '${vehicleToSave.doca}'`
        };
        vehicleToSave.history = [historyEntry]; // Inicializa o histórico
        updatedVehicles = [...prevVehicles, vehicleToSave];

        console.log("[Page] handleSaveVehicle - New vehicle added:", updatedVehicles.length); // Corrigido aqui
        setPendingNotification({
          type: 'success',
          title: 'Veículo Adicionado',
          message: `Veículo ${vehicleToSave.placa} foi adicionado ao sistema.`
        });
        console.log("[Page] handleSaveVehicle - END - Vehicles after addition count:", updatedVehicles.length, "IDs:", updatedVehicles.map(v => v.id));
        return updatedVehicles;
      }
    });
    setEditingVehicle(null);
    console.log("[Page] handleSaveVehicle - Documentos do veículo a serem processados:", vehicleToSave.documents);
    setAllDocuments(prevDocs => {
      const newVehicleDocs = vehicleToSave.documents || [];
      const otherDocs = prevDocs.filter(doc => doc.recordId !== vehicleToSave.id);
      const finalDocs = [...otherDocs, ...newVehicleDocs];
      console.log("[Page] handleSaveVehicle - All Documents after update count:", finalDocs.length);
      return finalDocs;
    });
  }

  const handleEditVehicle = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
  }

  const handleDeleteVehicle = (vehicleId: string) => {
    console.log("[Page] handleDeleteVehicle - Tentando excluir veículo com ID:", vehicleId);
    const vehicleToDelete = vehicles.find(v => v.id === vehicleId);
    if (confirm("Tem certeza que deseja excluir este veículo?")) {
      setVehicles(prevVehicles => {
        const updatedVehicles = prevVehicles.filter(v => v.id !== vehicleId);
        console.log("[Page] handleDeleteVehicle - Veículos após exclusão:", updatedVehicles);
        return updatedVehicles;
      });
      setOccurrences(prevOccurrences => {
        const updatedOccurrences = prevOccurrences.filter(occ => occ.vehicleId === vehicleId);
        // Adicionar entrada de histórico para ocorrências relacionadas sendo removidas
        updatedOccurrences.forEach(occ => {
          const historyEntry: VehicleHistoryEntry = {
            timestamp: new Date(),
            status: 'Finalizado', // Ou um status mais apropriado para remoção
            details: `Ocorrência '${occ.tipoOcorrencia}' (ID: ${occ.id}) removida com o veículo.`,
            occurrenceId: occ.id
          };
          // Encontrar o veículo original e adicionar ao histórico antes de removê-lo
          const originalVehicle = vehicles.find(v => v.id === vehicleId);
          if (originalVehicle) {
            originalVehicle.history = [...(originalVehicle.history || []), historyEntry];
          }
        });
        const filteredOccurrences = prevOccurrences.filter(occ => occ.vehicleId !== vehicleId);
        console.log("[Page] handleDeleteVehicle - Ocorrências após exclusão:", filteredOccurrences);
        return filteredOccurrences;
      });
      setAllDocuments(prevDocs => {
        const updatedDocs = prevDocs.filter(doc => doc.recordId !== vehicleId && !occurrences.some(occ => occ.vehicleId === vehicleId && occ.id === doc.recordId));
        console.log("[Page] handleDeleteVehicle - Documentos após exclusão:", updatedDocs);
        return updatedDocs;
      });

      // Libera a doca se o veículo excluído estava agendado ou ocupando uma doca
      setDocks(prevDocks => prevDocks.map(dock =>
        dock.scheduledVehicleId === vehicleId || (dock.status === 'occupied' && vehicles.find(v => v.doca === dock.name && v.id === vehicleId))
          ? { ...dock, status: 'available', scheduledVehicleId: null, scheduledTime: null, estimatedCompletion: null }
          : dock
      ));

      // Adicionar entrada de histórico para o veículo sendo excluído
      if (vehicleToDelete) {
        setVehicles(prevVehicles => prevVehicles.map(v => {
          if (v.id === vehicleToDelete.id) {
            const historyEntry: VehicleHistoryEntry = {
              timestamp: new Date(),
              status: v.status, // Mantém o último status conhecido
              doca: v.doca,
              details: `Veículo excluído do sistema.`,
            };
              return { ...v, history: [...(v.history || []), historyEntry] };
          }
          return v;
        }));
      }

      setPendingNotification({
        type: 'info',
        title: 'Veículo Removido',
        message: `Veículo ${vehicleToDelete?.placa} foi removido do sistema.`
      });
    } else {
      console.log("[Page] handleDeleteVehicle - Exclusão cancelada para veículo com ID:", vehicleId);
    }
  }

  const handleRegisterOccurrence = (newOccurrenceData: Omit<Occurrence, 'id' | 'registroData'>) => {
    console.log("[Page] handleRegisterOccurrence - Nova ocorrência a ser registrada:", newOccurrenceData);
    const newOccurrence: Occurrence = { ...newOccurrenceData, id: crypto.randomUUID(), registroData: new Date() };
    setOccurrences(prevOccurrences => {
      const updatedOccurrences = [...prevOccurrences, newOccurrence];
      console.log("[Page] handleRegisterOccurrence - Ocorrências após adição:", updatedOccurrences);
      return updatedOccurrences;
    });

    setVehicles(prevVehicles => {
      const updatedVehicles = prevVehicles.map(v => {
        if (v.id === newOccurrence.vehicleId) {
          const historyEntry: VehicleHistoryEntry = {
            timestamp: new Date(),
            status: v.status,
            doca: v.doca,
            details: `Ocorrência '${newOccurrence.tipoOcorrencia}' registrada.`,
            occurrenceId: newOccurrence.id
          };
          return { ...v, occurrenceId: newOccurrence.id, history: [...(v.history || []), historyEntry] };
        }
        return v;
      });
      console.log("[Page] handleRegisterOccurrence - Veículos atualizados com occurrenceId e histórico:", updatedVehicles);
      return updatedVehicles;
    });

    setPendingNotification({
      type: 'warning',
      title: 'Nova Ocorrência Registrada',
      message: `Ocorrência do tipo "${newOccurrence.tipoOcorrencia}" foi registrada para o veículo.`
    });

    setAllDocuments(prevDocs => {
      const newOccurrenceDocs = newOccurrence.documents || [];
      const otherDocs = prevDocs.filter(doc => doc.recordId !== newOccurrence.id);
      const finalDocs = [...otherDocs, ...newOccurrenceDocs];
      console.log("[Page] handleRegisterOccurrence - All Documents após atualização:", finalDocs);
      return finalDocs;
    });
  }

  // Função para abrir o modal de seleção de veículos para ocorrência
  const handleOpenVehicleSelectionForOccurrence = () => {
    setIsVehicleSelectionModalOpen(true);
  };

  // Função chamada quando um veículo é selecionado no modal de seleção
  const handleVehicleSelectedForOccurrence = (vehicle: Vehicle) => {
    setSelectedVehicleForOccurrence(vehicle);
    setIsVehicleSelectionModalOpen(false); // Fecha o modal de seleção
    // O OccurrenceModal será aberto automaticamente devido à mudança de estado de selectedVehicleForOccurrence
  };

  const handleCardClick = (cardTitle: string, cardType: 'receipt' | 'status') => {
    let filtered: Vehicle[] = [];
    let modalTitle = `Veículos - ${cardTitle}`;

    if (cardType === 'receipt') {
      switch (cardTitle) {
        case "Descarga":
          filtered = vehicles.filter(v => v.status === 'Em-Descarga');
          break;
        case "Congelado":
          filtered = vehicles.filter(v => v.tipo === 'Congelado');
          break;
        case "Resfriado":
          filtered = vehicles.filter(v => v.tipo === 'Resfriado');
          break;
        case "Kit Festa / Festivo":
          filtered = vehicles.filter(v => v.tipo === 'Mista');
          break;
        default:
          break;
      }
    } else if (cardType === 'status') {
      switch (cardTitle) {
        case "Em-Descarga":
          filtered = vehicles.filter(v => v.status === 'Em-Descarga');
          break;
        case "Pátio":
          filtered = vehicles.filter(v => v.status === 'Pátio');
          break;
        case "Finalizado":
          filtered = vehicles.filter(v => v.status === 'Finalizado');
          break;
        case "Ocorrência":
          const vehiclesWithOccurrences = new Set(occurrences.map(occ => occ.vehicleId));
          filtered = vehicles.filter(v => vehiclesWithOccurrences.has(v.id));
          modalTitle = "Veículos com Ocorrências";
          break;
        default:
          break;
      }
    }

    // NOVO: Se apenas um veículo for encontrado, abre o modal de detalhes do veículo
    if (filtered.length === 1) {
      setSelectedVehicleForDetails(filtered[0]);
      setIsViewVehicleDetailsModalOpen(true);
    } else {
      setVehiclesForModal(filtered);
      setVehicleListModalTitle(modalTitle);
      setIsVehicleListModalOpen(true);
    }
  }

  // NOVO: Função para abrir o modal de detalhes do veículo a partir da lista
  const handleViewVehicleDetailsFromList = (vehicle: Vehicle) => {
    setSelectedVehicleForDetails(vehicle);
    setIsViewVehicleDetailsModalOpen(true);
    setIsVehicleListModalOpen(false); // Fecha o modal de lista
  };

  const handleViewVehicleHistory = (vehicle: Vehicle) => {
    setSelectedVehicleForHistory(vehicle);
    setIsVehicleHistoryModalOpen(true);
  };

  // NOVO: Função para abrir o modal de ocorrência a partir do modal de detalhes do veículo
  const handleViewOccurrenceFromVehicleDetails = (occurrence: Occurrence) => {
    // Certifique-se de que selectedOccurrence e isViewOccurrenceModalOpen estão definidos no escopo
    // Para este exemplo, vamos assumir que eles são estados locais ou passados como props.
    // Se não estiverem, você precisará defini-los.
    // Ex: const [selectedOccurrence, setSelectedOccurrence] = React.useState<Occurrence | null>(null);
    // Ex: const [isViewOccurrenceModalOpen, setIsViewOccurrenceModalOpen] = React.useState(false);
    // Por simplicidade, vou usar um console.log aqui, mas em um app real você abriria o modal.
    console.log("Visualizando ocorrência:", occurrence);
    // Exemplo de como você faria se tivesse os estados:
    // setSelectedOccurrence(occurrence);
    // setIsViewOccurrenceModalOpen(true);
    // setIsViewVehicleDetailsModalOpen(false); // Fecha o modal de detalhes do veículo
  };


  const handleDocumentsChange = (newDocs: Document[]) => {
    console.log("[Page] handleDocumentsChange - Documentos recebidos do componente filho:", newDocs);
    setAllDocuments(prevAllDocs => {
      console.log("[Page] handleDocumentsChange - All Documents antes da atualização:", prevAllDocs);
      const filteredPrevDocs = prevAllDocs.filter(prevDoc =>
        !newDocs.some(newDoc => newDoc.id === prevDoc.id)
      );
      const finalDocs = [...filteredPrevDocs, ...newDocs];
      console.log("[Page] handleDocumentsChange - All Documents após atualização:", finalDocs);
      return finalDocs;
    });
  };

  // Nova função para "Mandar Veículo" do KPI Dashboard
  const handleSendVehicleFromKPI = (vehicleId: string) => {
    console.log(`[Page] handleSendVehicleFromKPI - Tentando 'mandar' veículo com ID: ${vehicleId}`);
    setVehicles(prevVehicles => {
      const vehicleToUpdate = prevVehicles.find(v => v.id === vehicleId);
      if (!vehicleToUpdate) {
        console.warn(`[Page] handleSendVehicleFromKPI - Veículo com ID ${vehicleId} não encontrado.`);
        setPendingNotification({
          type: 'error',
          title: 'Erro ao Enviar Veículo',
          message: 'Veículo não encontrado no sistema.'
        });
        return prevVehicles;
      }

      let estimatedTime = 'N/A';
      switch (vehicleToUpdate.tipo) {
        case 'Seca': estimatedTime = '1h 0min'; break;
        case 'Resfriado': estimatedTime = '1h 30min'; break;
        case 'Congelado': estimatedTime = '2h 0min'; break;
        case 'Mista': estimatedTime = '2h 30min'; break;
        default: estimatedTime = 'Tempo Indefinido';
      }

      const updatedVehicles = prevVehicles.map(v => {
        if (v.id === vehicleId) {
          const historyEntry: VehicleHistoryEntry = {
            timestamp: new Date(),
            status: 'Finalizado',
            doca: v.doca,
            details: `Veículo finalizado. Tempo estimado de descarga: ${estimatedTime}.`
          };
          return { ...v, status: 'Finalizado', history: [...(v.history || []), historyEntry] };
        }
        return v;
      });
      console.log(`[Page] handleSendVehicleFromKPI - Veículo ${vehicleToUpdate.placa} finalizado. Tempo estimado: ${estimatedTime}`);
      setLastUnloadEstimate(estimatedTime);

      const today = format(new Date(), 'dd/MM');
      setDailyFinishedVehicles(prev => {
        const updated = [...prev];
        const todayIndex = updated.findIndex(day => day.date === today);
        if (todayIndex !== -1) {
          updated[todayIndex] = { ...updated[todayIndex], count: updated[todayIndex].count + 1 };
        } else {
          updated.push({ date: today, count: 1 });
        }
        return updated;
      });

      setPendingNotification({
        type: 'success',
        title: 'Veículo Finalizado',
        message: `Veículo ${vehicleToUpdate.placa} foi finalizado. Tempo estimado de descarga: ${estimatedTime}.`
      });

      return updatedVehicles;
    });
  };

  // Funções para agendamento e liberação de docas
  const handleScheduleDock = (dockId: string, vehicleId: string, scheduledTime: Date, estimatedCompletion: Date) => {
    const dockName = docks.find(d => d.id === dockId)?.name || 'N/A';
    const vehiclePlaca = vehicles.find(v => v.id === vehicleId)?.placa || 'N/A';

    setDocks(prevDocks => prevDocks.map(dock => {
      if (dock.id === dockId) {
        return {
          ...dock,
          status: 'scheduled',
          scheduledVehicleId: vehicleId,
          scheduledTime,
          estimatedCompletion,
        };
      }
      return dock;
    }));

    setVehicles(prevVehicles => prevVehicles.map(v => {
      if (v.id === vehicleId) {
        const historyEntry: VehicleHistoryEntry = {
          timestamp: new Date(),
          status: 'Em-Descarga', // Ou 'Agendado' se preferir um status mais granular
          doca: dockName,
          details: `Agendado para a doca ${dockName} para ${format(scheduledTime, "dd/MM/yyyy HH:mm")}. Previsão de término: ${format(estimatedCompletion, "dd/MM/yyyy HH:mm")}.`
        };
        return { ...v, status: 'Em-Descarga', doca: dockName, history: [...(v.history || []), historyEntry] };
      }
      return v;
    }));

    setPendingNotification({
      type: 'success',
      title: 'Doca Agendada',
      message: `Doca ${dockName} agendada para o veículo ${vehiclePlaca}.`
    });
  };

  const handleReleaseDock = (dockId: string) => {
    const releasedDock = docks.find(d => d.id === dockId);
    if (!releasedDock) return;

    setDocks(prevDocks => prevDocks.map(dock => {
      if (dock.id === dockId) {
        return {
          ...dock,
          status: 'available',
          scheduledVehicleId: null,
          scheduledTime: null,
          estimatedCompletion: null,
        };
      }
      return dock;
    }));

    if (releasedDock.scheduledVehicleId) {
      const releasedVehicleId = releasedDock.scheduledVehicleId;
      setVehicles(prevVehicles => prevVehicles.map(v => {
        if (v.id === releasedVehicleId) {
          const historyEntry: VehicleHistoryEntry = {
            timestamp: new Date(),
            status: 'Finalizado', // Ou 'Pátio' se o veículo for para o pátio após a descarga
            doca: releasedDock.name,
            details: `Liberado da doca ${releasedDock.name}. Status alterado para 'Finalizado'.`
          };
          return { ...v, status: 'Finalizado', doca: '', history: [...(v.history || []), historyEntry] };
        }
        return v;
      }));

      setPendingNotification({
        type: 'info',
        title: 'Doca Liberada',
        message: `Doca ${releasedDock.name} liberada. Veículo ${vehicles.find(v => v.id === releasedDock.scheduledVehicleId)?.placa} finalizado.`
      });
    } else {
      setPendingNotification({
        type: 'info',
        title: 'Doca Liberada',
        message: `Doca ${releasedDock.name} liberada.`
      });
    }
  };


  // Adiciona uma tela de carregamento enquanto a autenticação é verificada
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="flex flex-col items-center space-y-4">
          <TruckLoadingIcon className="h-16 w-16 animate-bounce text-blue-600 dark:text-blue-400" />
          <p className="text-xl font-semibold text-gray-700 dark:text-gray-300">Carregando sistema...</p>
        </div>
      </div>
    )
  }

  // Se não estiver autenticado e não estiver carregando, mostra o formulário de login
  if (!isAuthenticated) {
    return <LoginForm />
  }

  // Se estiver autenticado, mostra o conteúdo principal
  return (
    <div className="min-h-screen bg-background">
      <Header onTabChange={setActiveTab} />

      <main className="container mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <IntroductionModal
          isOpen={showIntroductionModal}
          onClose={() => setShowIntroductionModal(false)}
        />

        <div className="mb-8 p-6 bg-gradient-to-r from-primary to-blue-800 dark:from-blue-900 dark:to-blue-950 text-white rounded-lg shadow-lg">
          <h1 className="text-4xl font-extrabold mb-2">Sistema de Gestão de Veículos</h1>
          <p className="text-lg">Monitore e gerencie o recebimento e expedição de veículos com relatórios rápidos e registro de ocorrências.</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsContent value="overview" className="space-y-8">
            <DashboardCards
              receiptCards={receiptCards}
              statusCards={statusCards}
              onCardClick={handleCardClick}
            />
          </TabsContent>

          <TabsContent value="kpis">
            <KPIDashboard
              vehicles={vehicles}
              occurrences={occurrences}
              finishedVehiclesTrendData={finishedVehiclesTrendData}
              onSendVehicle={handleSendVehicleFromKPI}
              lastUnloadEstimate={lastUnloadEstimate}
            />
          </TabsContent>

          <TabsContent value="analytics">
            <AnalyticsDashboard
              vehicleTypeData={vehicleTypeData}
              vehicleStatusData={vehicleStatusData}
              occurrenceTypeData={occurrenceTypeData}
              monthlyThroughputData={monthlyVehicleThroughputData}
            />
          </TabsContent>

          <TabsContent value="operations" className="space-y-8">
            <VehicleForm
              onSaveVehicle={handleSaveVehicle}
              onRegisterOccurrence={handleRegisterOccurrence}
              vehicles={vehicles}
              initialVehicle={editingVehicle}
              onCancelEdit={() => setEditingVehicle(null)}
              initialDocuments={editingVehicle ? allDocuments.filter(doc => doc.recordId === editingVehicle.id && doc.recordType === 'vehicle') : []}
              onDocumentsChange={handleDocumentsChange}
              onOpenVehicleSelectionForOccurrence={handleOpenVehicleSelectionForOccurrence}
            />
          </TabsContent>

          <TabsContent value="vehicles">
            <VehicleTable
              vehicles={vehicles}
              occurrences={occurrences}
              onEditVehicle={handleEditVehicle}
              onDeleteVehicle={handleDeleteVehicle}
              allDocuments={allDocuments}
              onViewVehicleHistory={handleViewVehicleHistory}
            />
          </TabsContent>

          <TabsContent value="docks">
            <DockSchedule
              docks={docks}
              vehicles={vehicles}
              onScheduleDock={handleScheduleDock}
              onReleaseDock={handleReleaseDock}
            />
          </TabsContent>

          {user?.role === 'admin' && (
            <TabsContent value="user-management">
              <UserManagementDashboard />
            </TabsContent>
          )}
        </Tabs>

        <VehicleListModal
          isOpen={isVehicleListModalOpen}
          onClose={() => setIsVehicleListModalOpen(false)}
          title={vehicleListModalTitle}
          vehicles={vehiclesForModal}
          onViewVehicleDetails={handleViewVehicleDetailsFromList}
        />

        {selectedVehicleForDetails && (
          <ViewVehicleModal
            isOpen={isViewVehicleDetailsModalOpen}
            onClose={() => setIsViewVehicleDetailsModalOpen(false)}
            vehicle={selectedVehicleForDetails}
            allDocuments={allDocuments}
            occurrences={occurrences}
            onViewOccurrence={handleViewOccurrenceFromVehicleDetails}
            onViewVehicleHistory={handleViewVehicleHistory}
          />
        )}

        {selectedVehicleForHistory && (
          <VehicleHistoryModal
            isOpen={isVehicleHistoryModalOpen}
            onClose={() => setIsVehicleHistoryModalOpen(false)}
            vehicle={selectedVehicleForHistory}
            occurrences={occurrences}
            onViewOccurrence={handleViewOccurrenceFromVehicleDetails} // Reutiliza a função para ver ocorrência
          />
        )}

        <VehicleSelectionModal
          isOpen={isVehicleSelectionModalOpen}
          onClose={() => setIsVehicleSelectionModalOpen(false)}
          vehicles={vehicles}
          onSelectVehicle={handleVehicleSelectedForOccurrence}
        />

        {selectedVehicleForOccurrence && (
          <OccurrenceModal
            isOpen={true}
            onClose={() => setSelectedVehicleForOccurrence(null)}
            onSave={handleRegisterOccurrence}
            vehicleId={selectedVehicleForOccurrence.id}
            onDocumentsChange={handleDocumentsChange}
          />
        )}
      </main>
    </div>
  )
}
