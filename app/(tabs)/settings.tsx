import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, Alert, TextInput, Modal, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { Card, SectionTitle } from '@/components/ui';
import {
  getClinicSettings, saveClinicSettings, exportBackup, importBackup, clearAllData,
  getPatients, getVisits, getBills,
  type ClinicSettings,
} from '@/lib/storage';

export default function SettingsScreen() {
  const [settings, setSettings] = useState<ClinicSettings | null>(null);
  const [editForm, setEditForm] = useState<ClinicSettings>({ hospitalName: '', doctorName: '', doctorPhone: '', address: '', tagline: '' });
  const [showEdit, setShowEdit] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [importing, setImporting] = useState(false);
  const [counts, setCounts] = useState({ patients: 0, visits: 0, bills: 0 });

  const loadData = useCallback(async () => {
    const [s, p, v, b] = await Promise.all([getClinicSettings(), getPatients(), getVisits(), getBills()]);
    setSettings(s);
    setCounts({ patients: p.length, visits: v.length, bills: b.length });
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const openEdit = () => {
    if (settings) { setEditForm({ ...settings }); setShowEdit(true); }
  };

  const handleSaveSettings = async () => {
    await saveClinicSettings(editForm);
    setSettings(editForm);
    setShowEdit(false);
  };

  const handleExport = async () => {
    try {
      const backup = await exportBackup();
      const jsonStr = JSON.stringify(backup, null, 2);
      const fileName = `maa_ayurvedic_backup_${new Date().toISOString().split('T')[0]}.json`;
      const filePath = `${FileSystem.cacheDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(filePath, jsonStr, { encoding: FileSystem.EncodingType.UTF8 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath, { mimeType: 'application/json', dialogTitle: 'Export Backup Data' });
      } else {
        Alert.alert('Export Data', 'Sharing not available on this device. Backup data:\n\n' + jsonStr.slice(0, 500) + '...');
      }
    } catch (e: any) {
      Alert.alert('Export Failed', e?.message || 'Could not export data');
    }
  };

  const handleImport = () => {
    if (!importText.trim()) { Alert.alert('Error', 'Please paste backup JSON data'); return; }
    setImporting(true);
    try {
      const data = JSON.parse(importText);
      Alert.alert('Import Mode', 'How would you like to import?', [
        { text: 'Merge (keep existing + add new)', onPress: async () => {
          const r = await importBackup(data, 'merge');
          Alert.alert('Import Successful', `Merged: ${r.patients} patients, ${r.visits} visits, ${r.bills} bills`);
          setShowImport(false); setImportText(''); await loadData();
        }},
        { text: 'Replace All', style: 'destructive', onPress: async () => {
          const r = await importBackup(data, 'replace');
          Alert.alert('Import Successful', `Replaced with: ${r.patients} patients, ${r.visits} visits, ${r.bills} bills`);
          setShowImport(false); setImportText(''); await loadData();
        }},
        { text: 'Cancel', style: 'cancel' },
      ]);
    } catch {
      Alert.alert('Import Failed', 'Invalid JSON data. Please check the backup text.');
    }
    setImporting(false);
  };

  const handleClearData = () => {
    Alert.alert('Clear All Data', 'This will permanently delete all patients, visits, and bills. This cannot be undone. Export a backup first!', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete Everything', style: 'destructive', onPress: async () => {
        await clearAllData();
        Alert.alert('Done', 'All data has been cleared.');
        await loadData();
      }},
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: Spacing.xxxl * 2 }} showsVerticalScrollIndicator={false}>
      <Text style={styles.screenTitle}>Settings</Text>

      {/* Clinic Profile */}
      <SectionTitle title="Clinic Profile" />
      <Card>
        <View style={styles.clinicRow}>
          <View style={styles.clinicIcon}><Ionicons name="business" size={24} color={Colors.primary[600]} /></View>
          <View style={{ flex: 1, marginLeft: Spacing.md }}>
            <Text style={styles.clinicName}>{settings?.hospitalName}</Text>
            <Text style={styles.clinicSub}>{settings?.doctorName}</Text>
            <Text style={styles.clinicAddr}>{settings?.address}</Text>
            <Text style={styles.clinicPhone}>📞 {settings?.doctorPhone}</Text>
          </View>
        </View>
        <Pressable style={styles.editBtn} onPress={openEdit}>
          <Ionicons name="create" size={18} color={Colors.primary[600]} />
          <Text style={styles.editBtnText}>Edit Clinic Details</Text>
        </Pressable>
      </Card>

      {/* Data Summary */}
      <SectionTitle title="Data Summary" />
      <Card>
        <View style={styles.dataRow}>
          <View style={styles.dataItem}><Ionicons name="people" size={24} color={Colors.primary[500]} /><Text style={styles.dataValue}>{counts.patients}</Text><Text style={styles.dataLabel}>Patients</Text></View>
          <View style={styles.dataItem}><Ionicons name="calendar" size={24} color={Colors.teal[500]} /><Text style={styles.dataValue}>{counts.visits}</Text><Text style={styles.dataLabel}>Visits</Text></View>
          <View style={styles.dataItem}><Ionicons name="receipt" size={24} color={Colors.wood[500]} /><Text style={styles.dataValue}>{counts.bills}</Text><Text style={styles.dataLabel}>Bills</Text></View>
        </View>
      </Card>

      {/* Backup & Restore */}
      <SectionTitle title="Backup & Restore" />
      <Card>
        <Text style={styles.backupDesc}>Export your data to a file for safekeeping. If the app is deleted, you can import the backup to restore all patients, visits, and bills.</Text>
        <Pressable style={styles.backupBtn} onPress={handleExport}>
          <View style={[styles.backupIcon, { backgroundColor: Colors.primary[50] }]}><Ionicons name="cloud-upload" size={22} color={Colors.primary[600]} /></View>
          <View style={{ flex: 1, marginLeft: Spacing.md }}>
            <Text style={styles.backupTitle}>Export Backup</Text>
            <Text style={styles.backupSub}>Save all data to a JSON file</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
        </Pressable>
        <View style={styles.divider} />
        <Pressable style={styles.backupBtn} onPress={() => setShowImport(true)}>
          <View style={[styles.backupIcon, { backgroundColor: Colors.teal[50] }]}><Ionicons name="cloud-download" size={22} color={Colors.teal[600]} /></View>
          <View style={{ flex: 1, marginLeft: Spacing.md }}>
            <Text style={styles.backupTitle}>Import Backup</Text>
            <Text style={styles.backupSub}>Restore data from a backup file</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
        </Pressable>
      </Card>

      {/* Danger Zone */}
      <SectionTitle title="Danger Zone" />
      <Card style={{ borderColor: Colors.error, borderWidth: 1 }}>
        <Text style={styles.dangerDesc}>Permanently delete all data from the app. This cannot be undone. Export a backup first!</Text>
        <Pressable style={styles.dangerBtn} onPress={handleClearData}>
          <Ionicons name="trash" size={18} color={Colors.error} />
          <Text style={styles.dangerBtnText}>Clear All Data</Text>
        </Pressable>
      </Card>

      {/* About */}
      <View style={styles.about}>
        <Text style={styles.aboutTitle}>Maa Ayurvedic Hospital</Text>
        <Text style={styles.aboutVersion}>Version 1.0.0</Text>
        <Text style={styles.aboutTagline}>Authentic Ayurvedic Healing</Text>
      </View>

      {/* Edit Settings Modal */}
      <Modal visible={showEdit} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Clinic Details</Text>
                <Pressable onPress={() => setShowEdit(false)}><Ionicons name="close" size={24} color={Colors.textSecondary} /></Pressable>
              </View>
              <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: Spacing.xl }} showsVerticalScrollIndicator={false}>
                <SettingInput label="Hospital Name" value={editForm.hospitalName} onChangeText={(v) => setEditForm({ ...editForm, hospitalName: v })} />
                <SettingInput label="Doctor Name" value={editForm.doctorName} onChangeText={(v) => setEditForm({ ...editForm, doctorName: v })} />
                <SettingInput label="Doctor Phone" value={editForm.doctorPhone} onChangeText={(v) => setEditForm({ ...editForm, doctorPhone: v })} keyboardType="phone-pad" />
                <SettingInput label="Address" value={editForm.address} onChangeText={(v) => setEditForm({ ...editForm, address: v })} multiline />
                <SettingInput label="Tagline" value={editForm.tagline} onChangeText={(v) => setEditForm({ ...editForm, tagline: v })} />
              </ScrollView>
              <View style={styles.modalFooter}>
                <Pressable style={styles.cancelButton} onPress={() => setShowEdit(false)}><Text style={styles.cancelText}>Cancel</Text></Pressable>
                <Pressable style={styles.saveButton} onPress={handleSaveSettings}><Text style={styles.saveText}>Save Changes</Text></Pressable>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Import Modal */}
      <Modal visible={showImport} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Import Backup</Text>
                <Pressable onPress={() => setShowImport(false)}><Ionicons name="close" size={24} color={Colors.textSecondary} /></Pressable>
              </View>
              <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: Spacing.xl }} showsVerticalScrollIndicator={false}>
                <Text style={styles.importDesc}>Paste the backup JSON data below. You can get this from a previously exported backup file. Choose to merge with existing data or replace all.</Text>
                <TextInput
                  style={styles.importInput}
                  multiline
                  textAlignVertical="top"
                  value={importText}
                  onChangeText={setImportText}
                  placeholder='{"version":"1.0.0","patients":[...],...}'
                  placeholderTextColor={Colors.textLight}
                />
                {importing && <ActivityIndicator color={Colors.primary[500]} style={{ marginTop: Spacing.md }} />}
              </ScrollView>
              <View style={styles.modalFooter}>
                <Pressable style={styles.cancelButton} onPress={() => setShowImport(false)}><Text style={styles.cancelText}>Cancel</Text></Pressable>
                <Pressable style={styles.saveButton} onPress={handleImport}><Text style={styles.saveText}>Import Data</Text></Pressable>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScrollView>
  );
}

function SettingInput({ label, value, onChangeText, multiline, keyboardType }: {
  label: string; value: string; onChangeText: (v: string) => void; multiline?: boolean; keyboardType?: 'default' | 'phone-pad';
}) {
  return (
    <View style={{ marginBottom: Spacing.md }}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && { minHeight: 60, textAlignVertical: 'top', paddingTop: Spacing.sm }]}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={Colors.textLight}
        multiline={multiline}
        keyboardType={keyboardType || 'default'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingTop: Spacing.xxl, paddingHorizontal: Spacing.lg },
  screenTitle: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.text, marginBottom: Spacing.lg, fontFamily: 'Inter-Bold' },
  clinicRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  clinicIcon: { width: 48, height: 48, borderRadius: BorderRadius.md, backgroundColor: Colors.primary[50], alignItems: 'center', justifyContent: 'center' },
  clinicName: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  clinicSub: { fontSize: FontSizes.sm, color: Colors.teal[500], marginTop: 2, fontFamily: 'Inter-SemiBold' },
  clinicAddr: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: 2, fontFamily: 'Inter-Regular' },
  clinicPhone: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: 2, fontFamily: 'Inter-Regular' },
  editBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.primary[300], backgroundColor: Colors.primary[50] },
  editBtnText: { color: Colors.primary[600], fontWeight: '600', marginLeft: 6, fontFamily: 'Inter-SemiBold' },
  dataRow: { flexDirection: 'row', justifyContent: 'space-around' },
  dataItem: { alignItems: 'center' },
  dataValue: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, marginTop: 4, fontFamily: 'Inter-Bold' },
  dataLabel: { fontSize: FontSizes.xs, color: Colors.textSecondary, fontFamily: 'Inter-Regular' },
  backupDesc: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginBottom: Spacing.md, lineHeight: 20, fontFamily: 'Inter-Regular' },
  backupBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.sm },
  backupIcon: { width: 44, height: 44, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center' },
  backupTitle: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  backupSub: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'Inter-Regular' },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.sm },
  dangerDesc: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginBottom: Spacing.md, lineHeight: 20, fontFamily: 'Inter-Regular' },
  dangerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.error, backgroundColor: '#FDEBEA' },
  dangerBtnText: { color: Colors.error, fontWeight: '700', marginLeft: 6, fontFamily: 'Inter-Bold' },
  about: { alignItems: 'center', marginTop: Spacing.xxl },
  aboutTitle: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'Inter-SemiBold' },
  aboutVersion: { fontSize: FontSizes.xs, color: Colors.textLight, marginTop: 4, fontFamily: 'Inter-Regular' },
  aboutTagline: { fontSize: FontSizes.xs, color: Colors.textLight, marginTop: 2, fontFamily: 'Inter-Regular' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(13,48,38,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.card, borderTopLeftRadius: BorderRadius.xxl, borderTopRightRadius: BorderRadius.xxl, maxHeight: '92%', paddingBottom: Spacing.xl },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.xl, borderBottomWidth: 1, borderBottomColor: Colors.border },
  modalTitle: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  inputLabel: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.text, marginBottom: Spacing.xs, fontFamily: 'Inter-SemiBold' },
  input: { backgroundColor: Colors.background, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm + 2, fontSize: FontSizes.md, color: Colors.text, borderWidth: 1, borderColor: Colors.border, fontFamily: 'Inter-Regular' },
  importDesc: { fontSize: FontSizes.sm, color: Colors.textSecondary, marginBottom: Spacing.md, lineHeight: 20, fontFamily: 'Inter-Regular' },
  importInput: { borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, fontSize: FontSizes.sm, color: Colors.text, backgroundColor: Colors.background, minHeight: 150, fontFamily: 'monospace' },
  modalFooter: { flexDirection: 'row', gap: Spacing.md, padding: Spacing.xl, borderTopWidth: 1, borderTopColor: Colors.border },
  cancelButton: { flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  cancelText: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.textSecondary, fontFamily: 'Inter-SemiBold' },
  saveButton: { flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: Colors.primary[600], alignItems: 'center' },
  saveText: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.white, fontFamily: 'Inter-Bold' },
});
