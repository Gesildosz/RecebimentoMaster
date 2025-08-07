export interface Dock {
  id: string;
  name: string;
  status: 'available' | 'occupied' | 'scheduled' | 'maintenance';
  scheduledVehicleId: string | null;
  scheduledTime: Date | null;
  estimatedCompletion: Date | null;
}
