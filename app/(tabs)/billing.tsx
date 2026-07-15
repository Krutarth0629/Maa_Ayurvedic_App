import React from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, TextInput, Modal, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { Card, EmptyState } from '@/components/ui';
import { getPatients, getBills, saveBill, deleteBill, getTodaysRevenue, generateId, type Patient, type Bill, type BillItem } from '@/lib/storage';

const TREATMENT_PRESETS = [
  { label: 'Consultation', amount: '200' },
  { label: 'Panchakarma - Vamana', amount: '1500' },
  { label: 'Panchakarma - Virechana', amount: '1500' },
  { label: 'Panchakarma - Basti', amount: '1000' },
  { label: 'Panchakarma - Nasya', amount: '800' },
  { label: 'Abhyanga (Oil Massage)', amount: '500' },
  { label: 'Shirodhara', amount: '1200' },
  { label: 'Swedana (Steam)', amount: '400' },
  { label: 'Raktamokshana', amount: '1000' },
  { label: 'Ayurvedic Medicine', amount: '300' },
  { label: 'Follow-up Consultation', amount: '100' },
  { label: 'Diet & Lifestyle Advice', amount: '150' },
];

export default function BillingScreen() {
  const [bills, setBills] = React.useState<Bill[]>([]);
  const [patients, setPatients] = React.useState<Patient[]>([]);
  const [todaysTotal, setTodaysTotal] = React.useState(0);
  const [todaysCount, setTodaysCount] = React.useState(0);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [detailBill, setDetailBill] = React.useState<Bill | null>(null);

  const [selectedPatient, setSelectedPatient] = React.useState<Patient | null>(null);
  const [items, setItems] = React.useState<BillItem[]>([{ description: '', quantity: '1', amount: '' }]);
  const [notes, setNotes] = React.useState('');

  const loadData = React.useCallback(async () => {
    const [b, p, rev] = await Promise.all([getBills(), getPatients(), getTodaysRevenue()]);
    setBills(b);
    setPatients(p);
    setTodaysTotal(rev.total);
    setTodaysCount(rev.count);
  }, []);

  React.useEffect(() => { loadData(); }, [loadData]);

  const calcTotal = () => items.reduce((sum, it) => sum + (parseFloat(it.amount) || 0) * (parseFloat(it.quantity) || 1), 0);

  const updateItem = (index: number, field: keyof BillItem, value: string) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const addItem = () => setItems([...items, { description: '', quantity: '1', amount: '' }]);
  const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));

  const applyPreset = (preset: typeof TREATMENT_PRESETS[0]) => {
    setItems([...items, { description: preset.label, quantity: '1', amount: preset.amount }]);
  };

  const openNewBill = () => {
    setSelectedPatient(null);
    setItems([{ description: '', quantity: '1', amount: '' }]);
    setNotes('');
    setModalVisible(true);
  };

  const handleSaveBill = async () => {
    if (!selectedPatient) { Alert.alert('Required', 'Please select a patient'); return; }
    const validItems = items.filter(it => it.description.trim() && it.amount);
    if (validItems.length === 0) { Alert.alert('Required', 'Add at least one bill item'); return; }
    const total = validItems.reduce((sum, it) => sum + (parseFloat(it.amount) || 0) * (parseFloat(it.quantity) || 1), 0);
    const bill: Bill = {
      id: generateId(),
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      items: validItems,
      total: total.toString(),
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };
    await saveBill(bill);
    setModalVisible(false);
    loadData();
  };

  const handleDeleteBill = (bill: Bill) => {
    Alert.alert('Delete Bill', `Delete bill for ₹${bill.total}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteBill(bill.id); setDetailBill(null); loadData(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.screenTitle}>Billing & Invoicing</Text>
        <Pressable style={styles.addButton} onPress={openNewBill}>
          <Ionicons name="add" size={22} color={Colors.white} />
        </Pressable>
      </View>

      {/* Revenue Summary */}
      <Card style={styles.revenueCard}>
        <View style={styles.revenueRow}>
          <View>
            <Text style={styles.revenueLabel}>Today's Revenue</Text>
            <Text style={styles.revenueAmount}>₹{todaysTotal.toLocaleString('en-IN')}</Text>
            <Text style={styles.revenueCount}>{todaysCount} bills generated today</Text>
          </View>
          <View style={styles.revenueIcon}>
            <Ionicons name="trending-up" size={28} color={Colors.white} />
          </View>
        </View>
      </Card>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: Spacing.xxxl * 2 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>All Bills ({bills.length})</Text>
        {bills.length === 0 ? (
          <EmptyState icon="receipt-outline" title="No bills yet" subtitle="Tap the + button to create a new bill" />
        ) : (
          bills.map(b => (
            <Pressable key={b.id} onPress={() => setDetailBill(b)}>
              <Card style={styles.billCard}>
                <View style={styles.billHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.billPatient}>{b.patientName}</Text>
                    <Text style={styles.billDate}>{new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</Text>
                  </View>
                  <Text style={styles.billTotal}>₹{b.total}</Text>
                </View>
                <Text style={styles.billItems} numberOfLines={1}>{b.items.map(it => it.description).join(', ')}</Text>
              </Card>
            </Pressable>
          ))
        )}
      </ScrollView>

      {/* New Bill Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Bill</Text>
              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </Pressable>
            </View>
            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: Spacing.xl }}>
              {/* Patient Selection */}
              <Text style={styles.inputLabel}>Select Patient</Text>
              {patients.length === 0 ? (
                <Text style={styles.noPatients}>No patients registered. Add a patient first.</Text>
              ) : (
                <View style={styles.patientPicker}>
                  {patients.map(p => (
                    <Pressable
                      key={p.id}
                      style={[styles.patientChip, selectedPatient?.id === p.id && styles.patientChipActive]}
                      onPress={() => setSelectedPatient(p)}
                    >
                      <Text style={[styles.patientChipText, selectedPatient?.id === p.id && styles.patientChipTextActive]}>{p.name}</Text>
                    </Pressable>
                  ))}
                </View>
              )}

              {/* Quick Presets */}
              <Text style={styles.inputLabel}>Quick Add Treatment</Text>
              <View style={styles.presetRow}>
                {TREATMENT_PRESETS.map((preset, i) => (
                  <Pressable key={i} style={styles.presetChip} onPress={() => applyPreset(preset)}>
                    <Text style={styles.presetText}>{preset.label}</Text>
                    <Text style={styles.presetAmount}>₹{preset.amount}</Text>
                  </Pressable>
                ))}
              </View>

              {/* Bill Items */}
              <Text style={styles.inputLabel}>Bill Items</Text>
              {items.map((item, i) => (
                <View key={i} style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <TextInput
                      style={styles.itemInput}
                      placeholder="Description"
                      placeholderTextColor={Colors.textLight}
                      value={item.description}
                      onChangeText={(v) => updateItem(i, 'description', v)}
                    />
                    <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.xs }}>
                      <TextInput
                        style={[styles.itemInput, { flex: 1 }]}
                        placeholder="Qty"
                        placeholderTextColor={Colors.textLight}
                        value={item.quantity}
                        onChangeText={(v) => updateItem(i, 'quantity', v)}
                        keyboardType="numeric"
                      />
                      <TextInput
                        style={[styles.itemInput, { flex: 2 }]}
                        placeholder="Amount (₹)"
                        placeholderTextColor={Colors.textLight}
                        value={item.amount}
                        onChangeText={(v) => updateItem(i, 'amount', v)}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                  {items.length > 1 && (
                    <Pressable style={styles.removeItem} onPress={() => removeItem(i)}>
                      <Ionicons name="trash-outline" size={18} color={Colors.error} />
                    </Pressable>
                  )}
                </View>
              ))}
              <Pressable style={styles.addItemBtn} onPress={addItem}>
                <Ionicons name="add-circle-outline" size={18} color={Colors.primary[600]} />
                <Text style={styles.addItemText}>Add Item</Text>
              </Pressable>

              <TextInput
                style={[styles.itemInput, { marginTop: Spacing.md }]}
                placeholder="Notes (optional)"
                placeholderTextColor={Colors.textLight}
                value={notes}
                onChangeText={setNotes}
                multiline
              />

              {/* Total */}
              <View style={styles.totalBox}>
                <Text style={styles.totalLabel}>Total Amount</Text>
                <Text style={styles.totalValue}>₹{calcTotal().toLocaleString('en-IN')}</Text>
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <Pressable style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveButton} onPress={handleSaveBill}>
                <Text style={styles.saveText}>Save Bill</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bill Detail Modal */}
      <Modal visible={!!detailBill} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {detailBill && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Invoice</Text>
                  <Pressable onPress={() => setDetailBill(null)}>
                    <Ionicons name="close" size={24} color={Colors.textSecondary} />
                  </Pressable>
                </View>
                <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: Spacing.xl }}>
                  {/* Invoice Header */}
                  <View style={styles.invoiceHeader}>
                    <View style={styles.invoiceLogo}>
                      <Ionicons name="leaf" size={20} color={Colors.white} />
                    </View>
                    <View>
                      <Text style={styles.invoiceClinic}>Maa Ayurvedic Hospital</Text>
                      <Text style={styles.invoiceAddr}>Botad, Gujarat · Dr. Suresh Chavda</Text>
                    </View>
                  </View>

                  <View style={styles.invoiceMeta}>
                    <View>
                      <Text style={styles.metaLabel}>Patient</Text>
                      <Text style={styles.metaValue}>{detailBill.patientName}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.metaLabel}>Date</Text>
                      <Text style={styles.metaValue}>{new Date(detailBill.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                    </View>
                  </View>

                  <View style={styles.invoiceTableHeader}>
                    <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Description</Text>
                    <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'center' }]}>Qty</Text>
                    <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'right' }]}>Amount</Text>
                  </View>
                  {detailBill.items.map((it, i) => (
                    <View key={i} style={styles.invoiceTableRow}>
                      <Text style={[styles.tableCell, { flex: 2 }]}>{it.description}</Text>
                      <Text style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>{it.quantity}</Text>
                      <Text style={[styles.tableCell, { flex: 1, textAlign: 'right' }]}>₹{(parseFloat(it.amount) * (parseFloat(it.quantity) || 1)).toLocaleString('en-IN')}</Text>
                    </View>
                  ))}

                  <View style={styles.invoiceTotalRow}>
                    <Text style={styles.invoiceTotalLabel}>Total</Text>
                    <Text style={styles.invoiceTotalValue}>₹{detailBill.total}</Text>
                  </View>

                  {detailBill.notes ? (
                    <View style={styles.invoiceNotes}>
                      <Text style={styles.metaLabel}>Notes</Text>
                      <Text style={styles.invoiceNotesText}>{detailBill.notes}</Text>
                    </View>
                  ) : null}

                  <Text style={styles.invoiceFooter}>Thank you for choosing Maa Ayurvedic Hospital</Text>
                </ScrollView>
                <View style={styles.modalFooter}>
                  <Pressable style={[styles.cancelButton, { borderColor: Colors.error }]} onPress={() => handleDeleteBill(detailBill)}>
                    <Text style={[styles.cancelText, { color: Colors.error }]}>Delete</Text>
                  </Pressable>
                  <Pressable style={styles.saveButton} onPress={() => setDetailBill(null)}>
                    <Text style={styles.saveText}>Done</Text>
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingTop: Spacing.xxl, paddingHorizontal: Spacing.lg },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  screenTitle: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  addButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.teal[600], alignItems: 'center', justifyContent: 'center', shadowColor: Colors.teal[900], shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 6, elevation: 4 },
  revenueCard: { backgroundColor: Colors.primary[700], marginBottom: Spacing.lg, padding: Spacing.xl },
  revenueRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  revenueLabel: { fontSize: FontSizes.xs, color: Colors.primary[200], textTransform: 'uppercase', letterSpacing: 1, fontFamily: 'Inter-Regular' },
  revenueAmount: { fontSize: FontSizes.xxxl, fontWeight: '700', color: Colors.white, marginTop: 4, fontFamily: 'Inter-Bold' },
  revenueCount: { fontSize: FontSizes.sm, color: Colors.primary[100], marginTop: 4, fontFamily: 'Inter-Regular' },
  revenueIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md, fontFamily: 'Inter-Bold' },
  billCard: { marginBottom: Spacing.sm },
  billHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  billPatient: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text, fontFamily: 'Inter-SemiBold' },
  billDate: { fontSize: FontSizes.xs, color: Colors.textLight, marginTop: 2, fontFamily: 'Inter-Regular' },
  billTotal: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.teal[600], fontFamily: 'Inter-Bold' },
  billItems: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: Spacing.xs, fontFamily: 'Inter-Regular' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(13,48,38,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.card, borderTopLeftRadius: BorderRadius.xxl, borderTopRightRadius: BorderRadius.xxl, maxHeight: '92%', paddingBottom: Spacing.xl },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.xl, borderBottomWidth: 1, borderBottomColor: Colors.border },
  modalTitle: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  inputLabel: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.text, marginBottom: Spacing.xs, marginTop: Spacing.md, fontFamily: 'Inter-SemiBold' },
  noPatients: { fontSize: FontSizes.sm, color: Colors.error, fontFamily: 'Inter-Regular' },
  patientPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  patientChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.pill, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.xs },
  patientChipActive: { backgroundColor: Colors.primary[600], borderColor: Colors.primary[600] },
  patientChipText: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'Inter-Regular' },
  patientChipTextActive: { color: Colors.white, fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  presetChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: Colors.teal[50], borderWidth: 1, borderColor: Colors.teal[100], marginBottom: Spacing.xs },
  presetText: { fontSize: FontSizes.xs, color: Colors.teal[700], fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  presetAmount: { fontSize: FontSizes.xs, color: Colors.teal[500], fontFamily: 'Inter-Regular' },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, marginBottom: Spacing.sm },
  itemInput: { backgroundColor: Colors.background, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm + 2, fontSize: FontSizes.sm, color: Colors.text, borderWidth: 1, borderColor: Colors.border, fontFamily: 'Inter-Regular' },
  removeItem: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.error + '15', alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  addItemBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, paddingVertical: Spacing.sm, alignSelf: 'flex-start' },
  addItemText: { fontSize: FontSizes.sm, color: Colors.primary[600], fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  totalBox: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.primary[50], borderRadius: BorderRadius.md, padding: Spacing.lg, marginTop: Spacing.lg },
  totalLabel: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.primary[700], fontFamily: 'Inter-SemiBold' },
  totalValue: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.primary[700], fontFamily: 'Inter-Bold' },
  modalFooter: { flexDirection: 'row', gap: Spacing.md, padding: Spacing.xl, borderTopWidth: 1, borderTopColor: Colors.border },
  cancelButton: { flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  cancelText: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.textSecondary, fontFamily: 'Inter-SemiBold' },
  saveButton: { flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: Colors.teal[600], alignItems: 'center' },
  saveText: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.white, fontFamily: 'Inter-Bold' },
  invoiceHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingBottom: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  invoiceLogo: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary[600], alignItems: 'center', justifyContent: 'center' },
  invoiceClinic: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  invoiceAddr: { fontSize: FontSizes.xs, color: Colors.textSecondary, marginTop: 2, fontFamily: 'Inter-Regular' },
  invoiceMeta: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  metaLabel: { fontSize: FontSizes.xs, color: Colors.textLight, textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: 'Inter-Regular' },
  metaValue: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text, marginTop: 2, fontFamily: 'Inter-SemiBold' },
  invoiceTableHeader: { flexDirection: 'row', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border, marginTop: Spacing.sm },
  tableHeaderCell: { fontSize: FontSizes.xs, fontWeight: '700', color: Colors.textSecondary, textTransform: 'uppercase', fontFamily: 'Inter-Bold' },
  invoiceTableRow: { flexDirection: 'row', paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tableCell: { fontSize: FontSizes.sm, color: Colors.text, fontFamily: 'Inter-Regular' },
  invoiceTotalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.lg, marginTop: Spacing.sm },
  invoiceTotalLabel: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  invoiceTotalValue: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.teal[600], fontFamily: 'Inter-Bold' },
  invoiceNotes: { padding: Spacing.md, backgroundColor: Colors.background, borderRadius: BorderRadius.md, marginTop: Spacing.sm },
  invoiceNotesText: { fontSize: FontSizes.sm, color: Colors.text, marginTop: 4, fontFamily: 'Inter-Regular' },
  invoiceFooter: { fontSize: FontSizes.xs, color: Colors.textLight, textAlign: 'center', marginTop: Spacing.xl, fontFamily: 'Inter-Regular' },
});
