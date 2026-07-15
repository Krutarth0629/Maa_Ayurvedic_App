import React from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, TextInput, Modal, KeyboardAvoidingView, Platform, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { Card, EmptyState, Pill } from '@/components/ui';
import {
  getPatients, savePatient, deletePatient, getBillsByPatient, getVisitsByPatient,
  saveVisit, deleteVisit, generateId, type Patient, type Bill, type Visit,
} from '@/lib/storage';

const DOSHA_OPTIONS = ['Vata', 'Pitta', 'Kapha', 'Vata-Pitta', 'Vata-Kapha', 'Pitta-Kapha', 'Tridosha', 'Unknown'];
const GENDER_OPTIONS = ['Male', 'Female', 'Other'];

export default function PatientsScreen() {
  const [patients, setPatients] = React.useState<Patient[]>([]);
  const [search, setSearch] = React.useState('');
  const [modalVisible, setModalVisible] = React.useState(false);
  const [detailPatient, setDetailPatient] = React.useState<Patient | null>(null);
  const [patientBills, setPatientBills] = React.useState<Bill[]>([]);
  const [patientVisits, setPatientVisits] = React.useState<Visit[]>([]);
  const [editingPatient, setEditingPatient] = React.useState<Patient | null>(null);
  const [visitModalVisible, setVisitModalVisible] = React.useState(false);
  const [detailVisit, setDetailVisit] = React.useState<Visit | null>(null);

  const [form, setForm] = React.useState({
    name: '', age: '', gender: 'Male', phone: '', address: '',
    symptoms: '', doshaAssessment: 'Unknown', diagnosis: '', treatment: '', notes: '',
  });

  const [visitForm, setVisitForm] = React.useState({
    symptoms: '', diagnosis: '', treatment: '', medicines: '', notes: '', followUpDate: '',
  });

  const loadPatients = React.useCallback(async () => {
    const data = await getPatients();
    setPatients(data);
  }, []);

  React.useEffect(() => { loadPatients(); }, [loadPatients]);

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search) ||
    p.symptoms.toLowerCase().includes(search.toLowerCase())
  );

  const openAddModal = () => {
    setEditingPatient(null);
    setForm({ name: '', age: '', gender: 'Male', phone: '', address: '', symptoms: '', doshaAssessment: 'Unknown', diagnosis: '', treatment: '', notes: '' });
    setModalVisible(true);
  };

  const openEditModal = (patient: Patient) => {
    setEditingPatient(patient);
    setForm({
      name: patient.name, age: patient.age, gender: patient.gender, phone: patient.phone,
      address: patient.address, symptoms: patient.symptoms, doshaAssessment: patient.doshaAssessment,
      diagnosis: patient.diagnosis, treatment: patient.treatment, notes: patient.notes,
    });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      Alert.alert('Required', 'Please enter patient name');
      return;
    }
    const now = new Date().toISOString();
    const patient: Patient = {
      id: editingPatient?.id || generateId(),
      name: form.name.trim(),
      age: form.age.trim(),
      gender: form.gender,
      phone: form.phone.trim(),
      address: form.address.trim(),
      symptoms: form.symptoms.trim(),
      doshaAssessment: form.doshaAssessment,
      diagnosis: form.diagnosis.trim(),
      treatment: form.treatment.trim(),
      notes: form.notes.trim(),
      createdAt: editingPatient?.createdAt || now,
      updatedAt: now,
    };
    await savePatient(patient);
    setModalVisible(false);
    loadPatients();
  };

  const openDetail = async (patient: Patient) => {
    setDetailPatient(patient);
    const [bills, visits] = await Promise.all([
      getBillsByPatient(patient.id),
      getVisitsByPatient(patient.id),
    ]);
    setPatientBills(bills);
    setPatientVisits(visits);
  };

  const refreshDetail = async () => {
    if (detailPatient) {
      const visits = await getVisitsByPatient(detailPatient.id);
      setPatientVisits(visits);
    }
  };

  const handleDelete = (patient: Patient) => {
    Alert.alert(
      'Delete Patient',
      `Are you sure you want to delete ${patient.name}? This will also delete all their bills and visits.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive', onPress: async () => {
            await deletePatient(patient.id);
            setDetailPatient(null);
            loadPatients();
          }
        },
      ]
    );
  };

  const openVisitModal = () => {
    setVisitForm({ symptoms: '', diagnosis: '', treatment: '', medicines: '', notes: '', followUpDate: '' });
    setVisitModalVisible(true);
  };

  const handleSaveVisit = async () => {
    if (!detailPatient) return;
    if (!visitForm.symptoms.trim() && !visitForm.diagnosis.trim()) {
      Alert.alert('Required', 'Please enter symptoms or diagnosis');
      return;
    }
    const visit: Visit = {
      id: generateId(),
      patientId: detailPatient.id,
      patientName: detailPatient.name,
      date: new Date().toISOString(),
      symptoms: visitForm.symptoms.trim(),
      diagnosis: visitForm.diagnosis.trim(),
      treatment: visitForm.treatment.trim(),
      medicines: visitForm.medicines.trim(),
      notes: visitForm.notes.trim(),
      followUpDate: visitForm.followUpDate.trim(),
      createdAt: new Date().toISOString(),
    };
    await saveVisit(visit);
    setVisitModalVisible(false);
    refreshDetail();
  };

  const handleDeleteVisit = (visit: Visit) => {
    Alert.alert('Delete Visit', 'Delete this visit record?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteVisit(visit.id); setDetailVisit(null); refreshDetail(); } },
    ]);
  };

  const doshaColor = (dosha: string) => {
    if (dosha.includes('Vata')) return Colors.primary[50];
    if (dosha.includes('Pitta')) return Colors.wood[50];
    if (dosha.includes('Kapha')) return Colors.teal[50];
    return Colors.neutral[100];
  };
  const doshaTextColor = (dosha: string) => {
    if (dosha.includes('Vata')) return Colors.primary[700];
    if (dosha.includes('Pitta')) return Colors.wood[700];
    if (dosha.includes('Kapha')) return Colors.teal[700];
    return Colors.neutral[700];
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.screenTitle}>Patient Records</Text>
        <Pressable style={styles.addButton} onPress={openAddModal}>
          <Ionicons name="add" size={22} color={Colors.white} />
        </Pressable>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={Colors.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, phone, or symptom..."
          placeholderTextColor={Colors.textLight}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={Colors.textLight} />
          </Pressable>
        )}
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: Spacing.xxxl * 2 }} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title={search ? "No matching patients" : "No patients yet"}
            subtitle={search ? "Try a different search term" : "Tap the + button to add your first patient"}
          />
        ) : (
          filtered.map(p => (
            <Pressable key={p.id} onPress={() => openDetail(p)}>
              <Card style={styles.patientCard}>
                <View style={styles.patientHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{p.name.charAt(0).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.patientName}>{p.name}</Text>
                    <Text style={styles.patientInfo}>{p.age} yrs · {p.gender}{p.phone ? ' · ' + p.phone : ''}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={Colors.textLight} />
                </View>
                {p.symptoms ? (
                  <Text style={styles.symptomText} numberOfLines={2}>
                    <Text style={{ fontWeight: '600' }}>Symptoms: </Text>{p.symptoms}
                  </Text>
                ) : null}
                <View style={styles.tagRow}>
                  {p.doshaAssessment && p.doshaAssessment !== 'Unknown' && (
                    <View style={[styles.tag, { backgroundColor: doshaColor(p.doshaAssessment) }]}>
                      <Text style={[styles.tagText, { color: doshaTextColor(p.doshaAssessment) }]}>{p.doshaAssessment}</Text>
                    </View>
                  )}
                  <Text style={styles.dateText}>{new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                </View>
              </Card>
            </Pressable>
          ))
        )}
      </ScrollView>

      {/* Add/Edit Patient Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{editingPatient ? 'Edit Patient' : 'New Patient'}</Text>
                <Pressable onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={24} color={Colors.textSecondary} />
                </Pressable>
              </View>
              <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                <Input label="Full Name *" value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} placeholder="Patient name" />
                <View style={styles.rowInputs}>
                  <View style={{ flex: 1, marginRight: Spacing.sm }}>
                    <Input label="Age" value={form.age} onChangeText={(v) => setForm({ ...form, age: v })} placeholder="e.g. 35" keyboardType="numeric" />
                  </View>
                  <View style={{ flex: 1, marginLeft: Spacing.sm }}>
                    <Text style={styles.inputLabel}>Gender</Text>
                    <View style={styles.optionRow}>
                      {GENDER_OPTIONS.map(g => (
                        <Pressable
                          key={g}
                          style={[styles.optionChip, form.gender === g && styles.optionChipActive]}
                          onPress={() => setForm({ ...form, gender: g })}
                        >
                          <Text style={[styles.optionText, form.gender === g && styles.optionTextActive]}>{g}</Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                </View>
                <Input label="Phone" value={form.phone} onChangeText={(v) => setForm({ ...form, phone: v })} placeholder="Contact number" keyboardType="phone-pad" />
                <Input label="Address" value={form.address} onChangeText={(v) => setForm({ ...form, address: v })} placeholder="Residential address" />
                <Input label="Symptoms / Chief Complaints" value={form.symptoms} onChangeText={(v) => setForm({ ...form, symptoms: v })} placeholder="Describe presenting symptoms" multiline />
                <Text style={styles.inputLabel}>Dosha Assessment</Text>
                <View style={styles.doshaRow}>
                  {DOSHA_OPTIONS.map(d => (
                    <Pressable
                      key={d}
                      style={[styles.doshaChip, form.doshaAssessment === d && styles.doshaChipActive]}
                      onPress={() => setForm({ ...form, doshaAssessment: d })}
                    >
                      <Text style={[styles.doshaText, form.doshaAssessment === d && styles.doshaTextActive]}>{d}</Text>
                    </Pressable>
                  ))}
                </View>
                <Input label="Diagnosis" value={form.diagnosis} onChangeText={(v) => setForm({ ...form, diagnosis: v })} placeholder="Ayurvedic diagnosis" multiline />
                <Input label="Prescribed Treatment" value={form.treatment} onChangeText={(v) => setForm({ ...form, treatment: v })} placeholder="Treatment plan, medicines, therapies" multiline />
                <Input label="Notes" value={form.notes} onChangeText={(v) => setForm({ ...form, notes: v })} placeholder="Additional notes" multiline />
              </ScrollView>
              <View style={styles.modalFooter}>
                <Pressable style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
                <Pressable style={styles.saveButton} onPress={handleSave}>
                  <Text style={styles.saveText}>{editingPatient ? 'Update' : 'Save Patient'}</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Patient Detail Modal */}
      <Modal visible={!!detailPatient} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {detailPatient && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Patient Details</Text>
                  <Pressable onPress={() => setDetailPatient(null)}>
                    <Ionicons name="close" size={24} color={Colors.textSecondary} />
                  </Pressable>
                </View>
                <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
                  <View style={styles.detailHeader}>
                    <View style={[styles.avatar, { width: 56, height: 56, borderRadius: 28 }]}>
                      <Text style={[styles.avatarText, { fontSize: FontSizes.xxl }]}>{detailPatient.name.charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: Spacing.md }}>
                      <Text style={styles.detailName}>{detailPatient.name}</Text>
                      <Text style={styles.detailSub}>{detailPatient.age} yrs · {detailPatient.gender}</Text>
                      {detailPatient.phone ? (
                        <Pressable onPress={() => Linking.openURL(`tel:${detailPatient.phone}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                          <Ionicons name="call" size={12} color={Colors.primary[600]} />
                          <Text style={styles.detailPhone}>{detailPatient.phone}</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  </View>

                  {detailPatient.doshaAssessment && detailPatient.doshaAssessment !== 'Unknown' && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailLabel}>Dosha Assessment</Text>
                      <Pill label={detailPatient.doshaAssessment} color={Colors.primary[600]} />
                    </View>
                  )}
                  {detailPatient.symptoms ? <DetailField label="Symptoms" value={detailPatient.symptoms} /> : null}
                  {detailPatient.diagnosis ? <DetailField label="Diagnosis" value={detailPatient.diagnosis} /> : null}
                  {detailPatient.treatment ? <DetailField label="Treatment" value={detailPatient.treatment} /> : null}
                  {detailPatient.address ? <DetailField label="Address" value={detailPatient.address} /> : null}
                  {detailPatient.notes ? <DetailField label="Notes" value={detailPatient.notes} /> : null}

                  {/* Visit History */}
                  <View style={styles.detailSection}>
                    <View style={styles.sectionRow}>
                      <Text style={styles.detailLabel}>Visit History ({patientVisits.length})</Text>
                      <Pressable style={styles.addVisitBtn} onPress={openVisitModal}>
                        <Ionicons name="add" size={16} color={Colors.teal[600]} />
                        <Text style={styles.addVisitText}>Add Visit</Text>
                      </Pressable>
                    </View>
                    {patientVisits.length === 0 ? (
                      <Text style={styles.noBills}>No visits recorded</Text>
                    ) : (
                      patientVisits.map(v => (
                        <Pressable key={v.id} onPress={() => setDetailVisit(v)}>
                          <Card flat style={styles.visitCard}>
                            <View style={styles.visitHeader}>
                              <Ionicons name="medkit" size={16} color={Colors.teal[600]} />
                              <Text style={styles.visitDate}>{new Date(v.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                              {v.followUpDate ? (
                                <View style={styles.followUpBadge}>
                                  <Ionicons name="time" size={10} color={Colors.wood[700]} />
                                  <Text style={styles.followUpText}>FU: {new Date(v.followUpDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</Text>
                                </View>
                              ) : null}
                            </View>
                            {v.symptoms ? <Text style={styles.visitText} numberOfLines={1}><Text style={{ fontWeight: '600' }}>Sx: </Text>{v.symptoms}</Text> : null}
                            {v.diagnosis ? <Text style={styles.visitText} numberOfLines={1}><Text style={{ fontWeight: '600' }}>Dx: </Text>{v.diagnosis}</Text> : null}
                            {v.medicines ? <Text style={styles.visitText} numberOfLines={1}><Text style={{ fontWeight: '600' }}>Rx: </Text>{v.medicines}</Text> : null}
                          </Card>
                        </Pressable>
                      ))
                    )}
                  </View>

                  {/* Billing History */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Billing History ({patientBills.length})</Text>
                    {patientBills.length === 0 ? (
                      <Text style={styles.noBills}>No bills recorded</Text>
                    ) : (
                      patientBills.map(b => (
                        <Card key={b.id} flat style={{ marginBottom: Spacing.sm }}>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <Text style={{ fontSize: FontSizes.sm, color: Colors.text, fontFamily: 'Inter-Regular', flex: 1 }}>
                              {b.items.map(it => it.description).join(', ')}
                            </Text>
                            <Text style={{ fontSize: FontSizes.md, fontWeight: '700', color: Colors.teal[600], fontFamily: 'Inter-Bold' }}>₹{b.total}</Text>
                          </View>
                          <Text style={{ fontSize: FontSizes.xs, color: Colors.textLight, marginTop: 4, fontFamily: 'Inter-Regular' }}>
                            {new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </Text>
                        </Card>
                      ))
                    )}
                  </View>
                </ScrollView>
                <View style={styles.modalFooter}>
                  <Pressable style={[styles.cancelButton, { borderColor: Colors.error }]} onPress={() => handleDelete(detailPatient)}>
                    <Text style={[styles.cancelText, { color: Colors.error }]}>Delete</Text>
                  </Pressable>
                  <Pressable style={styles.saveButton} onPress={() => { openEditModal(detailPatient); setDetailPatient(null); }}>
                    <Text style={styles.saveText}>Edit</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Add Visit Modal */}
      <Modal visible={visitModalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>New Visit — {detailPatient?.name}</Text>
                <Pressable onPress={() => setVisitModalVisible(false)}>
                  <Ionicons name="close" size={24} color={Colors.textSecondary} />
                </Pressable>
              </View>
              <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: Spacing.xl }}>
                <Input label="Symptoms / Chief Complaints" value={visitForm.symptoms} onChangeText={(v) => setVisitForm({ ...visitForm, symptoms: v })} placeholder="Current symptoms" multiline />
                <Input label="Diagnosis" value={visitForm.diagnosis} onChangeText={(v) => setVisitForm({ ...visitForm, diagnosis: v })} placeholder="Ayurvedic diagnosis" multiline />
                <Input label="Treatment Plan" value={visitForm.treatment} onChangeText={(v) => setVisitForm({ ...visitForm, treatment: v })} placeholder="Treatment, therapies, Panchakarma" multiline />
                <Input label="Medicines Prescribed" value={visitForm.medicines} onChangeText={(v) => setVisitForm({ ...visitForm, medicines: v })} placeholder="List prescribed medicines and dosage" multiline />
                <Input label="Notes" value={visitForm.notes} onChangeText={(v) => setVisitForm({ ...visitForm, notes: v })} placeholder="Additional observations" multiline />
                <Input label="Follow-up Date (YYYY-MM-DD)" value={visitForm.followUpDate} onChangeText={(v) => setVisitForm({ ...visitForm, followUpDate: v })} placeholder="e.g. 2026-07-20 (optional)" />
              </ScrollView>
              <View style={styles.modalFooter}>
                <Pressable style={styles.cancelButton} onPress={() => setVisitModalVisible(false)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </Pressable>
                <Pressable style={[styles.saveButton, { backgroundColor: Colors.teal[600] }]} onPress={handleSaveVisit}>
                  <Text style={styles.saveText}>Save Visit</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Visit Detail Modal */}
      <Modal visible={!!detailVisit} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {detailVisit && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Visit Details</Text>
                  <Pressable onPress={() => setDetailVisit(null)}>
                    <Ionicons name="close" size={24} color={Colors.textSecondary} />
                  </Pressable>
                </View>
                <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: Spacing.xl, paddingBottom: Spacing.xxxl * 2 }} showsVerticalScrollIndicator={false}>
                  <View style={styles.visitDetailDate}>
                    <Ionicons name="calendar" size={18} color={Colors.teal[600]} />
                    <Text style={styles.visitDetailDateText}>{new Date(detailVisit.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
                  </View>
                  {detailVisit.symptoms ? <DetailField label="Symptoms" value={detailVisit.symptoms} /> : null}
                  {detailVisit.diagnosis ? <DetailField label="Diagnosis" value={detailVisit.diagnosis} /> : null}
                  {detailVisit.treatment ? <DetailField label="Treatment Plan" value={detailVisit.treatment} /> : null}
                  {detailVisit.medicines ? <DetailField label="Medicines Prescribed" value={detailVisit.medicines} /> : null}
                  {detailVisit.notes ? <DetailField label="Notes" value={detailVisit.notes} /> : null}
                  {detailVisit.followUpDate ? (
                    <View style={styles.followUpBox}>
                      <Ionicons name="time" size={20} color={Colors.wood[600]} />
                      <View>
                        <Text style={styles.followUpLabel}>Follow-up Date</Text>
                        <Text style={styles.followUpValue}>{new Date(detailVisit.followUpDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
                      </View>
                    </View>
                  ) : null}
                </ScrollView>
                <View style={styles.modalFooter}>
                  <Pressable style={[styles.cancelButton, { borderColor: Colors.error }]} onPress={() => handleDeleteVisit(detailVisit)}>
                    <Text style={[styles.cancelText, { color: Colors.error }]}>Delete</Text>
                  </Pressable>
                  <Pressable style={styles.saveButton} onPress={() => setDetailVisit(null)}>
                    <Text style={styles.saveText}>Close</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailSection}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function Input({ label, value, onChangeText, placeholder, multiline, keyboardType }: {
  label: string; value: string; onChangeText: (v: string) => void; placeholder?: string; multiline?: boolean; keyboardType?: 'default' | 'numeric' | 'phone-pad';
}) {
  return (
    <View style={{ marginBottom: Spacing.md }}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && { minHeight: 60, textAlignVertical: 'top', paddingTop: Spacing.sm }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textLight}
        multiline={multiline}
        keyboardType={keyboardType || 'default'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingTop: Spacing.xxl, paddingHorizontal: Spacing.lg },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  screenTitle: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  addButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary[600], alignItems: 'center', justifyContent: 'center', shadowColor: Colors.primary[900], shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 4 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm + 2, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border, gap: Spacing.sm },
  searchInput: { flex: 1, fontSize: FontSizes.md, color: Colors.text, fontFamily: 'Inter-Regular', padding: 0 },
  patientCard: { marginBottom: Spacing.sm },
  patientHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: Colors.primary[100], alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
  avatarText: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.primary[700], fontFamily: 'Inter-Bold' },
  patientName: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text, fontFamily: 'Inter-SemiBold' },
  patientInfo: { fontSize: FontSizes.xs, color: Colors.textSecondary, marginTop: 2, fontFamily: 'Inter-Regular' },
  symptomText: { fontSize: FontSizes.sm, color: Colors.textSecondary, lineHeight: 20, marginBottom: Spacing.sm, fontFamily: 'Inter-Regular' },
  tagRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tag: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.pill },
  tagText: { fontSize: FontSizes.xs, fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  dateText: { fontSize: FontSizes.xs, color: Colors.textLight, fontFamily: 'Inter-Regular' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(13,48,38,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.card, borderTopLeftRadius: BorderRadius.xxl, borderTopRightRadius: BorderRadius.xxl, maxHeight: '92%', paddingBottom: Spacing.xl },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.xl, borderBottomWidth: 1, borderBottomColor: Colors.border },
  modalTitle: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  inputLabel: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.text, marginBottom: Spacing.xs, marginTop: Spacing.sm, fontFamily: 'Inter-SemiBold' },
  input: { backgroundColor: Colors.background, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm + 2, fontSize: FontSizes.md, color: Colors.text, borderWidth: 1, borderColor: Colors.border, fontFamily: 'Inter-Regular' },
  rowInputs: { flexDirection: 'row' },
  optionRow: { flexDirection: 'row', gap: Spacing.xs, flexWrap: 'wrap' },
  optionChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.pill, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.xs },
  optionChipActive: { backgroundColor: Colors.primary[600], borderColor: Colors.primary[600] },
  optionText: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'Inter-Regular' },
  optionTextActive: { color: Colors.white, fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  doshaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  doshaChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.pill, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.xs },
  doshaChipActive: { backgroundColor: Colors.teal[600], borderColor: Colors.teal[600] },
  doshaText: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'Inter-Regular' },
  doshaTextActive: { color: Colors.white, fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  modalFooter: { flexDirection: 'row', gap: Spacing.md, padding: Spacing.xl, borderTopWidth: 1, borderTopColor: Colors.border },
  cancelButton: { flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  cancelText: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.textSecondary, fontFamily: 'Inter-SemiBold' },
  saveButton: { flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: Colors.primary[600], alignItems: 'center' },
  saveText: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.white, fontFamily: 'Inter-Bold' },
  detailHeader: { flexDirection: 'row', alignItems: 'center', padding: Spacing.xl, borderBottomWidth: 1, borderBottomColor: Colors.border },
  detailName: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  detailSub: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: 2, fontFamily: 'Inter-Regular' },
  detailPhone: { fontSize: FontSizes.sm, color: Colors.primary[600], fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  detailSection: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  addVisitBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm, borderRadius: BorderRadius.pill, backgroundColor: Colors.teal[50] },
  addVisitText: { fontSize: FontSizes.xs, color: Colors.teal[600], fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  visitCard: { marginBottom: Spacing.sm, padding: Spacing.md },
  visitHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.xs },
  visitDate: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.text, flex: 1, fontFamily: 'Inter-SemiBold' },
  followUpBadge: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: Colors.wood[50], paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.pill },
  followUpText: { fontSize: 10, color: Colors.wood[700], fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  visitText: { fontSize: FontSizes.xs, color: Colors.textSecondary, lineHeight: 18, marginBottom: 2, fontFamily: 'Inter-Regular' },
  detailLabel: { fontSize: FontSizes.xs, fontWeight: '600', color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: Spacing.xs, fontFamily: 'Inter-SemiBold' },
  detailValue: { fontSize: FontSizes.md, color: Colors.text, lineHeight: 22, fontFamily: 'Inter-Regular' },
  noBills: { fontSize: FontSizes.sm, color: Colors.textLight, fontFamily: 'Inter-Regular' },
  visitDetailDate: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.lg, paddingBottom: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  visitDetailDateText: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.teal[700], fontFamily: 'Inter-SemiBold' },
  followUpBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.wood[50], borderRadius: BorderRadius.lg, padding: Spacing.lg, marginTop: Spacing.md },
  followUpLabel: { fontSize: FontSizes.xs, color: Colors.wood[600], textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: 'Inter-Regular' },
  followUpValue: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.wood[700], marginTop: 2, fontFamily: 'Inter-SemiBold' },
});
