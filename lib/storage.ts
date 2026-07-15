import AsyncStorage from '@react-native-async-storage/async-storage';

const PATIENTS_KEY = '@maa_ayurvedic_patients';
const BILLS_KEY = '@maa_ayurvedic_bills';
const VISITS_KEY = '@maa_ayurvedic_visits';

export interface Patient {
  id: string;
  name: string;
  age: string;
  gender: string;
  phone: string;
  address: string;
  symptoms: string;
  doshaAssessment: string;
  diagnosis: string;
  treatment: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface BillItem {
  description: string;
  quantity: string;
  amount: string;
}

export interface Bill {
  id: string;
  patientId: string;
  patientName: string;
  items: BillItem[];
  total: string;
  notes: string;
  createdAt: string;
}

export interface Visit {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  symptoms: string;
  diagnosis: string;
  treatment: string;
  medicines: string;
  notes: string;
  followUpDate: string;
  createdAt: string;
}

export async function getPatients(): Promise<Patient[]> {
  try {
    const data = await AsyncStorage.getItem(PATIENTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load patients', e);
    return [];
  }
}

export async function savePatient(patient: Patient): Promise<void> {
  try {
    const patients = await getPatients();
    const idx = patients.findIndex((p) => p.id === patient.id);
    if (idx >= 0) {
      patients[idx] = { ...patient, updatedAt: new Date().toISOString() };
    } else {
      patients.unshift(patient);
    }
    await AsyncStorage.setItem(PATIENTS_KEY, JSON.stringify(patients));
  } catch (e) {
    console.error('Failed to save patient', e);
  }
}

export async function deletePatient(id: string): Promise<void> {
  try {
    const patients = await getPatients();
    const filtered = patients.filter((p) => p.id !== id);
    await AsyncStorage.setItem(PATIENTS_KEY, JSON.stringify(filtered));
    const bills = await getBills();
    const filteredBills = bills.filter((b) => b.patientId !== id);
    await AsyncStorage.setItem(BILLS_KEY, JSON.stringify(filteredBills));
    const visits = await getVisits();
    const filteredVisits = visits.filter((v) => v.patientId !== id);
    await AsyncStorage.setItem(VISITS_KEY, JSON.stringify(filteredVisits));
  } catch (e) {
    console.error('Failed to delete patient', e);
  }
}

export async function getBills(): Promise<Bill[]> {
  try {
    const data = await AsyncStorage.getItem(BILLS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load bills', e);
    return [];
  }
}

export async function saveBill(bill: Bill): Promise<void> {
  try {
    const bills = await getBills();
    bills.unshift(bill);
    await AsyncStorage.setItem(BILLS_KEY, JSON.stringify(bills));
  } catch (e) {
    console.error('Failed to save bill', e);
  }
}

export async function deleteBill(id: string): Promise<void> {
  try {
    const bills = await getBills();
    const filtered = bills.filter((b) => b.id !== id);
    await AsyncStorage.setItem(BILLS_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to delete bill', e);
  }
}

export async function getBillsByPatient(patientId: string): Promise<Bill[]> {
  const bills = await getBills();
  return bills.filter((b) => b.patientId === patientId);
}

export async function getTodaysRevenue(): Promise<{ total: number; count: number }> {
  const bills = await getBills();
  const today = new Date().toDateString();
  const todaysBills = bills.filter((b) => new Date(b.createdAt).toDateString() === today);
  const total = todaysBills.reduce((sum, b) => sum + parseFloat(b.total || '0'), 0);
  return { total, count: todaysBills.length };
}

export async function getRevenueForPeriod(days: number): Promise<{ total: number; count: number }> {
  const bills = await getBills();
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const periodBills = bills.filter((b) => new Date(b.createdAt) >= cutoff);
  const total = periodBills.reduce((sum, b) => sum + parseFloat(b.total || '0'), 0);
  return { total, count: periodBills.length };
}

export async function getVisits(): Promise<Visit[]> {
  try {
    const data = await AsyncStorage.getItem(VISITS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load visits', e);
    return [];
  }
}

export async function saveVisit(visit: Visit): Promise<void> {
  try {
    const visits = await getVisits();
    visits.unshift(visit);
    await AsyncStorage.setItem(VISITS_KEY, JSON.stringify(visits));
  } catch (e) {
    console.error('Failed to save visit', e);
  }
}

export async function deleteVisit(id: string): Promise<void> {
  try {
    const visits = await getVisits();
    const filtered = visits.filter((v) => v.id !== id);
    await AsyncStorage.setItem(VISITS_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to delete visit', e);
  }
}

export async function getVisitsByPatient(patientId: string): Promise<Visit[]> {
  const visits = await getVisits();
  return visits.filter((v) => v.patientId === patientId);
}

export async function getTodaysVisits(): Promise<Visit[]> {
  const visits = await getVisits();
  const today = new Date().toDateString();
  return visits.filter((v) => new Date(v.createdAt).toDateString() === today);
}

export async function getUpcomingFollowUps(): Promise<Visit[]> {
  const visits = await getVisits();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const next7Days = new Date();
  next7Days.setDate(next7Days.getDate() + 7);
  return visits
    .filter((v) => {
      if (!v.followUpDate) return false;
      const fu = new Date(v.followUpDate);
      return fu >= today && fu <= next7Days;
    })
    .sort((a, b) => new Date(a.followUpDate).getTime() - new Date(b.followUpDate).getTime());
}

export async function getDashboardStats(): Promise<{
  patientCount: number;
  todaysRevenue: number;
  todaysBillCount: number;
  weekRevenue: number;
  monthRevenue: number;
  totalRevenue: number;
  totalBills: number;
  todaysVisits: number;
  upcomingFollowUps: number;
  newPatientsThisWeek: number;
}> {
  const [patients, bills, visits, todayRev, weekRev, monthRev, todaysVisitsList, followUps] = await Promise.all([
    getPatients(),
    getBills(),
    getVisits(),
    getTodaysRevenue(),
    getRevenueForPeriod(7),
    getRevenueForPeriod(30),
    getTodaysVisits(),
    getUpcomingFollowUps(),
  ]);

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const newPatientsThisWeek = patients.filter((p) => new Date(p.createdAt) >= weekAgo).length;

  return {
    patientCount: patients.length,
    todaysRevenue: todayRev.total,
    todaysBillCount: todayRev.count,
    weekRevenue: weekRev.total,
    monthRevenue: monthRev.total,
    totalRevenue: bills.reduce((sum, b) => sum + parseFloat(b.total || '0'), 0),
    totalBills: bills.length,
    todaysVisits: todaysVisitsList.length,
    upcomingFollowUps: followUps.length,
    newPatientsThisWeek,
  };
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// ---- Backup & Restore ----
const SETTINGS_KEY = '@maa_ayurvedic_settings';

export interface ClinicSettings {
  hospitalName: string;
  doctorName: string;
  doctorPhone: string;
  address: string;
  tagline: string;
}

const DEFAULT_SETTINGS: ClinicSettings = {
  hospitalName: 'Maa Ayurvedic Hospital',
  doctorName: 'Dr. Suresh Chavda',
  doctorPhone: '9428107983',
  address: 'Botad, Gujarat, India',
  tagline: 'Authentic Ayurvedic Healing',
};

export async function getClinicSettings(): Promise<ClinicSettings> {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveClinicSettings(settings: ClinicSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export interface BackupData {
  version: string;
  exportedAt: string;
  patients: Patient[];
  visits: Visit[];
  bills: Bill[];
  clinicSettings: ClinicSettings;
}

export async function exportBackup(): Promise<BackupData> {
  const [patients, visits, bills, clinicSettings] = await Promise.all([
    getPatients(), getVisits(), getBills(), getClinicSettings(),
  ]);
  return {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    patients, visits, bills, clinicSettings,
  };
}

export async function importBackup(data: BackupData, mode: 'merge' | 'replace' = 'merge'): Promise<{ patients: number; visits: number; bills: number }> {
  if (mode === 'replace') {
    await AsyncStorage.setItem(PATIENTS_KEY, JSON.stringify(data.patients || []));
    await AsyncStorage.setItem(VISITS_KEY, JSON.stringify(data.visits || []));
    await AsyncStorage.setItem(BILLS_KEY, JSON.stringify(data.bills || []));
    if (data.clinicSettings) await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(data.clinicSettings));
    return { patients: (data.patients || []).length, visits: (data.visits || []).length, bills: (data.bills || []).length };
  }
  // Merge: dedupe by ID
  const existingP = await getPatients();
  const existingV = await getVisits();
  const existingB = await getBills();
  const pMap = new Map<string, Patient>();
  existingP.forEach(p => pMap.set(p.id, p));
  (data.patients || []).forEach(p => pMap.set(p.id, p));
  const vMap = new Map<string, Visit>();
  existingV.forEach(v => vMap.set(v.id, v));
  (data.visits || []).forEach(v => vMap.set(v.id, v));
  const bMap = new Map<string, Bill>();
  existingB.forEach(b => bMap.set(b.id, b));
  (data.bills || []).forEach(b => bMap.set(b.id, b));
  const mergedP = Array.from(pMap.values());
  const mergedV = Array.from(vMap.values());
  const mergedB = Array.from(bMap.values());
  await AsyncStorage.setItem(PATIENTS_KEY, JSON.stringify(mergedP));
  await AsyncStorage.setItem(VISITS_KEY, JSON.stringify(mergedV));
  await AsyncStorage.setItem(BILLS_KEY, JSON.stringify(mergedB));
  if (data.clinicSettings) await saveClinicSettings(data.clinicSettings);
  return { patients: mergedP.length, visits: mergedV.length, bills: mergedB.length };
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.removeItem(PATIENTS_KEY);
  await AsyncStorage.removeItem(VISITS_KEY);
  await AsyncStorage.removeItem(BILLS_KEY);
  await AsyncStorage.removeItem(SETTINGS_KEY);
}
