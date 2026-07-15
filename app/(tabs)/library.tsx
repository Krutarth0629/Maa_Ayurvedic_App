import React from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { Card, EmptyState, Pill } from '@/components/ui';
import { AYURVEDIC_DATA, AYURVEDIC_CATEGORIES, type AyurvedicEntry } from '@/data/ayurvedicData';
import { AYURVEDIC_MEDICINES, MEDICINE_CATEGORIES, type AyurvedicMedicine } from '@/data/ayurvedicMedicines';

const categoryColor: Record<string, { bg: string; text: string }> = {
  'Tridosha': { bg: Colors.primary[50], text: Colors.primary[700] },
  'Sapta Dhatu (Seven Tissues)': { bg: Colors.teal[50], text: Colors.teal[700] },
  'Panchakarma': { bg: Colors.wood[50], text: Colors.wood[700] },
  'Disease Reference': { bg: '#fef3e7', text: '#9a6432' },
  'Preventive Health': { bg: Colors.primary[50], text: Colors.primary[600] },
  'Fundamental Concepts': { bg: Colors.teal[50], text: Colors.teal[600] },
  'Classical Texts': { bg: Colors.neutral[100], text: Colors.neutral[700] },
};

type TabType = 'diseases' | 'medicines';

export default function LibraryScreen() {
  const [tab, setTab] = React.useState<TabType>('diseases');
  const [search, setSearch] = React.useState('');
  const [activeCategory, setActiveCategory] = React.useState('All');
  const [detail, setDetail] = React.useState<AyurvedicEntry | null>(null);
  const [medDetail, setMedDetail] = React.useState<AyurvedicMedicine | null>(null);

  // Disease filtering
  const filteredDiseases = AYURVEDIC_DATA.filter(e => {
    const matchCategory = activeCategory === 'All' || e.category === activeCategory;
    const matchSearch = !search ||
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      e.source.toLowerCase().includes(search.toLowerCase()) ||
      (e.symptoms || []).some(s => s.toLowerCase().includes(search.toLowerCase())) ||
      (e.treatments || []).some(t => t.toLowerCase().includes(search.toLowerCase()));
    return matchCategory && matchSearch;
  });

  // Medicine filtering
  const filteredMedicines = AYURVEDIC_MEDICINES.filter(m => {
    const matchCategory = activeCategory === 'All' || m.category === activeCategory;
    const matchSearch = !search ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.sanskritName.toLowerCase().includes(search.toLowerCase()) ||
      m.indication.toLowerCase().includes(search.toLowerCase()) ||
      m.ingredients.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  const categories = tab === 'diseases' ? AYURVEDIC_CATEGORIES : MEDICINE_CATEGORIES;
  const filtered = tab === 'diseases' ? filteredDiseases : filteredMedicines;

  const switchTab = (newTab: TabType) => {
    setTab(newTab);
    setActiveCategory('All');
    setSearch('');
  };

  const getMedicineById = (id: string) => AYURVEDIC_MEDICINES.find(m => m.id === id);

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.screenTitle}>Reference Library</Text>
        <View style={styles.libraryIcon}>
          <Ionicons name="library" size={22} color={Colors.wood[600]} />
        </View>
      </View>

      {/* Tab Switcher */}
      <View style={styles.tabSwitcher}>
        <Pressable style={[styles.tabButton, tab === 'diseases' && styles.tabButtonActive]} onPress={() => switchTab('diseases')}>
          <Ionicons name="medkit" size={16} color={tab === 'diseases' ? Colors.white : Colors.textSecondary} />
          <Text style={[styles.tabButtonText, tab === 'diseases' && styles.tabButtonTextActive]}>Diseases</Text>
        </Pressable>
        <Pressable style={[styles.tabButton, tab === 'medicines' && styles.tabButtonActive]} onPress={() => switchTab('medicines')}>
          <Ionicons name="flask" size={16} color={tab === 'medicines' ? Colors.white : Colors.textSecondary} />
          <Text style={[styles.tabButtonText, tab === 'medicines' && styles.tabButtonTextActive]}>Medicines</Text>
        </Pressable>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={Colors.textLight} />
        <TextInput
          style={styles.searchInput}
          placeholder={tab === 'diseases' ? "Search diseases, symptoms, treatments..." : "Search medicines, ingredients, indications..."}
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

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll} contentContainerStyle={{ paddingRight: Spacing.lg }}>
        {categories.map(cat => (
          <Pressable
            key={cat}
            style={[styles.categoryPill, activeCategory === cat && styles.categoryPillActive]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[styles.categoryText, activeCategory === cat && styles.categoryTextActive]}>{cat}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: Spacing.xxxl * 2, paddingHorizontal: Spacing.lg }} showsVerticalScrollIndicator={false}>
        <Text style={styles.resultCount}>{filtered.length} {filtered.length === 1 ? 'entry' : 'entries'} found</Text>
        {filtered.length === 0 ? (
          <EmptyState icon="search-outline" title="No results found" subtitle="Try a different search term or category" />
        ) : tab === 'diseases' ? (
          filteredDiseases.map(entry => {
            const cc = categoryColor[entry.category] || { bg: Colors.neutral[100], text: Colors.neutral[700] };
            return (
              <Pressable key={entry.id} onPress={() => setDetail(entry)}>
                <Card style={styles.entryCard}>
                  <View style={styles.entryHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.entryTitle}>{entry.title}</Text>
                      <Text style={styles.entrySource}>{entry.source}</Text>
                    </View>
                    <View style={[styles.entryBadge, { backgroundColor: cc.bg }]}>
                      <Text style={[styles.entryBadgeText, { color: cc.text }]}>{entry.category}</Text>
                    </View>
                  </View>
                  <Text style={styles.entryDesc} numberOfLines={3}>{entry.description}</Text>
                  <View style={styles.entryFooter}>
                    {entry.dosha && (
                      <View style={styles.entryMetaItem}>
                        <Ionicons name="pulse" size={12} color={Colors.primary[500]} />
                        <Text style={styles.doshaText}>{entry.dosha}</Text>
                      </View>
                    )}
                    {entry.medicines && entry.medicines.length > 0 && (
                      <View style={styles.entryMetaItem}>
                        <Ionicons name="flask" size={12} color={Colors.teal[500]} />
                        <Text style={styles.medCount}>{entry.medicines.length} medicines</Text>
                      </View>
                    )}
                  </View>
                </Card>
              </Pressable>
            );
          })
        ) : (
          filteredMedicines.map(med => (
            <Pressable key={med.id} onPress={() => setMedDetail(med)}>
              <Card style={styles.entryCard}>
                <View style={styles.entryHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.entryTitle}>{med.name}</Text>
                    <Text style={styles.entrySource}>{med.category}</Text>
                  </View>
                  <View style={[styles.entryBadge, { backgroundColor: Colors.teal[50] }]}>
                    <Text style={[styles.entryBadgeText, { color: Colors.teal[700] }]}>{med.dosage.split(' ')[0]}</Text>
                  </View>
                </View>
                <Text style={styles.entryDesc} numberOfLines={2}>{med.indication}</Text>
              </Card>
            </Pressable>
          ))
        )}
      </ScrollView>

      {/* Disease Detail Modal */}
      <Modal visible={!!detail} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {detail && (
              <>
                <View style={styles.modalHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalTitle}>{detail.title}</Text>
                    <Text style={styles.modalSource}>{detail.source}</Text>
                  </View>
                  <Pressable onPress={() => setDetail(null)}>
                    <Ionicons name="close" size={24} color={Colors.textSecondary} />
                  </Pressable>
                </View>
                <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: Spacing.xl, paddingBottom: Spacing.xxxl * 2 }} showsVerticalScrollIndicator={false}>
                  <View style={styles.detailBadges}>
                    <Pill label={detail.category} color={Colors.primary[600]} />
                    {detail.dosha && <Pill label={detail.dosha} color={Colors.teal[600]} />}
                  </View>

                  <Text style={styles.detailLabel}>Description</Text>
                  <Text style={styles.detailText}>{detail.description}</Text>

                  {detail.symptoms && detail.symptoms.length > 0 && (
                    <>
                      <Text style={styles.detailLabel}>Signs & Symptoms</Text>
                      <View style={styles.listContainer}>
                        {detail.symptoms.map((s, i) => (
                          <View key={i} style={styles.bulletRow}>
                            <View style={styles.bullet} />
                            <Text style={styles.bulletText}>{s}</Text>
                          </View>
                        ))}
                      </View>
                    </>
                  )}

                  {detail.treatments && detail.treatments.length > 0 && (
                    <>
                      <Text style={styles.detailLabel}>Treatment & Management</Text>
                      <View style={styles.listContainer}>
                        {detail.treatments.map((t, i) => (
                          <View key={i} style={styles.bulletRow}>
                            <View style={[styles.bullet, { backgroundColor: Colors.teal[500] }]} />
                            <Text style={styles.bulletText}>{t}</Text>
                          </View>
                        ))}
                      </View>
                    </>
                  )}

                  {/* Referenced Medicines */}
                  {detail.medicines && detail.medicines.length > 0 && (
                    <>
                      <Text style={styles.detailLabel}>Reference Medicines</Text>
                      {detail.medicines.map((medId) => {
                        const med = getMedicineById(medId);
                        if (!med) return null;
                        return (
                          <Pressable key={medId} onPress={() => { setDetail(null); setTimeout(() => setMedDetail(med), 200); }}>
                            <Card flat style={styles.medCard}>
                              <View style={styles.medIcon}>
                                <Ionicons name="flask" size={18} color={Colors.teal[600]} />
                              </View>
                              <View style={{ flex: 1 }}>
                                <Text style={styles.medName}>{med.name}</Text>
                                <Text style={styles.medIndication} numberOfLines={2}>{med.indication}</Text>
                                <View style={styles.medMetaRow}>
                                  <Text style={styles.medDosage}>{med.dosage}</Text>
                                  <Text style={styles.medAnupana}> · {med.anupana}</Text>
                                </View>
                              </View>
                              <Ionicons name="chevron-forward" size={16} color={Colors.textLight} />
                            </Card>
                          </Pressable>
                        );
                      })}
                    </>
                  )}
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Medicine Detail Modal */}
      <Modal visible={!!medDetail} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {medDetail && (
              <>
                <View style={styles.modalHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalTitle}>{medDetail.name}</Text>
                    <Text style={styles.modalSource}>{medDetail.sanskritName}</Text>
                  </View>
                  <Pressable onPress={() => setMedDetail(null)}>
                    <Ionicons name="close" size={24} color={Colors.textSecondary} />
                  </Pressable>
                </View>
                <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: Spacing.xl, paddingBottom: Spacing.xxxl * 2 }} showsVerticalScrollIndicator={false}>
                  <View style={styles.detailBadges}>
                    <Pill label={medDetail.category} color={Colors.teal[600]} />
                  </View>

                  <Text style={styles.detailLabel}>Ingredients</Text>
                  <Text style={styles.detailText}>{medDetail.ingredients}</Text>

                  <Text style={styles.detailLabel}>Indications</Text>
                  <Text style={styles.detailText}>{medDetail.indication}</Text>

                  <View style={styles.dosageBox}>
                    <View style={styles.dosageRow}>
                      <Ionicons name="flask-outline" size={18} color={Colors.primary[600]} />
                      <View>
                        <Text style={styles.dosageLabel}>Dosage</Text>
                        <Text style={styles.dosageValue}>{medDetail.dosage}</Text>
                      </View>
                    </View>
                    <View style={styles.dosageDivider} />
                    <View style={styles.dosageRow}>
                      <Ionicons name="water-outline" size={18} color={Colors.teal[600]} />
                      <View>
                        <Text style={styles.dosageLabel}>Anupana (Vehicle)</Text>
                        <Text style={styles.dosageValue}>{medDetail.anupana}</Text>
                      </View>
                    </View>
                  </View>

                  <Text style={styles.detailLabel}>Important Notes</Text>
                  <View style={styles.notesBox}>
                    <Ionicons name="information-circle" size={18} color={Colors.wood[600]} />
                    <Text style={styles.notesText}>{medDetail.notes}</Text>
                  </View>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingTop: Spacing.xxl },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md, paddingHorizontal: Spacing.lg },
  screenTitle: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  libraryIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.wood[50], alignItems: 'center', justifyContent: 'center' },
  tabSwitcher: { flexDirection: 'row', backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: 4, marginHorizontal: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  tabButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xs, paddingVertical: Spacing.sm + 2, borderRadius: BorderRadius.md },
  tabButtonActive: { backgroundColor: Colors.primary[600] },
  tabButtonText: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.textSecondary, fontFamily: 'Inter-SemiBold' },
  tabButtonTextActive: { color: Colors.white },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm + 2, marginHorizontal: Spacing.lg, marginBottom: Spacing.md, borderWidth: 1, borderColor: Colors.border, gap: Spacing.sm },
  searchInput: { flex: 1, fontSize: FontSizes.sm, color: Colors.text, fontFamily: 'Inter-Regular', padding: 0 },
  categoryScroll: { maxHeight: 44, marginBottom: Spacing.md, paddingLeft: Spacing.lg },
  categoryPill: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: BorderRadius.pill, backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border, marginRight: Spacing.sm },
  categoryPillActive: { backgroundColor: Colors.wood[600], borderColor: Colors.wood[600] },
  categoryText: { fontSize: FontSizes.sm, color: Colors.textSecondary, fontFamily: 'Inter-Regular' },
  categoryTextActive: { color: Colors.white, fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  resultCount: { fontSize: FontSizes.xs, color: Colors.textLight, marginBottom: Spacing.md, fontFamily: 'Inter-Regular' },
  entryCard: { marginBottom: Spacing.sm },
  entryHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: Spacing.sm },
  entryTitle: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  entrySource: { fontSize: FontSizes.xs, color: Colors.textLight, marginTop: 2, fontFamily: 'Inter-Regular' },
  entryBadge: { paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.pill },
  entryBadgeText: { fontSize: 10, fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  entryDesc: { fontSize: FontSizes.sm, color: Colors.textSecondary, lineHeight: 20, fontFamily: 'Inter-Regular' },
  entryFooter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg, marginTop: Spacing.sm, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.border },
  entryMetaItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  doshaText: { fontSize: FontSizes.xs, color: Colors.primary[600], fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  medCount: { fontSize: FontSizes.xs, color: Colors.teal[600], fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(13,48,38,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.card, borderTopLeftRadius: BorderRadius.xxl, borderTopRightRadius: BorderRadius.xxl, maxHeight: '92%', paddingBottom: Spacing.xl },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: Spacing.xl, borderBottomWidth: 1, borderBottomColor: Colors.border },
  modalTitle: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, fontFamily: 'Inter-Bold' },
  modalSource: { fontSize: FontSizes.sm, color: Colors.textLight, marginTop: 4, fontFamily: 'Inter-Regular' },
  detailBadges: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap', marginBottom: Spacing.lg },
  detailLabel: { fontSize: FontSizes.sm, fontWeight: '700', color: Colors.primary[700], textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: Spacing.xs, marginTop: Spacing.lg, fontFamily: 'Inter-Bold' },
  detailText: { fontSize: FontSizes.md, color: Colors.text, lineHeight: 24, fontFamily: 'Inter-Regular' },
  listContainer: { marginTop: Spacing.xs },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: Spacing.sm, gap: Spacing.sm },
  bullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.primary[500], marginTop: 8 },
  bulletText: { flex: 1, fontSize: FontSizes.sm, color: Colors.text, lineHeight: 22, fontFamily: 'Inter-Regular' },
  medCard: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm, padding: Spacing.md, gap: Spacing.sm },
  medIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.teal[50], alignItems: 'center', justifyContent: 'center' },
  medName: { fontSize: FontSizes.sm, fontWeight: '700', color: Colors.teal[700], fontFamily: 'Inter-Bold' },
  medIndication: { fontSize: FontSizes.xs, color: Colors.textSecondary, marginTop: 2, lineHeight: 18, fontFamily: 'Inter-Regular' },
  medMetaRow: { flexDirection: 'row', marginTop: 4 },
  medDosage: { fontSize: FontSizes.xs, fontWeight: '600', color: Colors.primary[600], fontFamily: 'Inter-SemiBold' },
  medAnupana: { fontSize: FontSizes.xs, color: Colors.textLight, fontFamily: 'Inter-Regular' },
  dosageBox: { backgroundColor: Colors.primary[50], borderRadius: BorderRadius.lg, padding: Spacing.lg, marginTop: Spacing.md },
  dosageRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  dosageDivider: { height: 1, backgroundColor: Colors.primary[100], marginVertical: Spacing.md },
  dosageLabel: { fontSize: FontSizes.xs, color: Colors.textLight, textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: 'Inter-Regular' },
  dosageValue: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text, marginTop: 2, fontFamily: 'Inter-SemiBold' },
  notesBox: { flexDirection: 'row', gap: Spacing.sm, backgroundColor: Colors.wood[50], borderRadius: BorderRadius.lg, padding: Spacing.lg, marginTop: Spacing.xs },
  notesText: { flex: 1, fontSize: FontSizes.sm, color: Colors.text, lineHeight: 22, fontFamily: 'Inter-Regular' },
});
