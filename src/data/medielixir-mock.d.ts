export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  primary: boolean;
}

export interface PatientRecord {
  id: string;
  name: string;
  dob: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  address: string;
  bloodGroup: string;
  conditions: string[];
  allergies: string[];
  history: string[];
  notes: string;
  doctorId: string;
  healthStatus: string;
  emergencyContacts: EmergencyContact[];
}

export interface DoctorRecord {
  id: string;
  name: string;
  specialty: string;
  qualification: string;
  phone: string;
  email: string;
  clinic: string;
  experience: string;
  availability: string;
}

export interface CampRecord {
  id: string;
  name: string;
  category: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  address: string;
  description: string;
  services: string[];
  doctorId: string;
  registeredPatientIds: string[];
  status: string;
}

export interface MedicineRecord {
  id: string;
  patientId: string;
  name: string;
  dosage: string;
  frequency: string;
  schedule: string[];
  startDate: string;
  endDate: string;
  instructions: string;
  doctorId: string;
  active: boolean;
  todayStatus: Record<string, string>;
}

export interface NotificationRecord {
  id: string;
  patientId: string;
  title: string;
  message: string;
  category: string;
  date: string;
  time: string;
  read: boolean;
}

export interface AlertRecord {
  id: string;
  patientId: string;
  type: string;
  date: string;
  time: string;
  location: string;
  status: string;
}

export interface SettingsRecord {
  businessName: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  adminName: string;
  demoPassword: string;
  medicineAlerts: boolean;
  campUpdates: boolean;
  emergencyAlerts: boolean;
}

export interface MedielixirData {
  patients: PatientRecord[];
  doctors: DoctorRecord[];
  camps: CampRecord[];
  medicines: MedicineRecord[];
  notifications: NotificationRecord[];
  alerts: AlertRecord[];
  settings: SettingsRecord;
}

export const demoPatientCredentials: { email: string; otp: string; password: string };
export const demoAdminCredentials: { email: string; password: string };
export function authenticatePatient(
  email: string,
  credential: string,
  method?: "otp" | "password",
  expectedPassword?: string,
): boolean;
export function authenticateAdmin(
  email: string,
  password: string,
  expectedPassword?: string,
): boolean;
export const initialDoctors: DoctorRecord[];
export const initialPatients: PatientRecord[];
export const initialCamps: CampRecord[];
export const initialMedicines: MedicineRecord[];
export const initialNotifications: NotificationRecord[];
export const initialAlerts: AlertRecord[];
export function makeInitialData(): MedielixirData;
