import React from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Spacing, BorderRadius, FontSizes } from '@/constants/theme';
import { Card } from '@/components/ui';
import { getDashboardStats, getUpcomingFollowUps, getVisits, type Visit } from '@/lib/storage';

export default function HomeScreen() {
  const router = useRouter();
  const [stats, setStats] = React.useState({
    patientCount: 0, todaysRevenue: 0, todaysBillCount: 0, weekRevenue: 0,
    monthRevenue: 0, totalRevenue: 0, totalBills: 0, todaysVisits: 0,
    upcomingFollowUps: 0, newPatientsThisWeek: 0,
  });
  const [followUps, setFollowUps] = React.useState<Visit[]>([]);
  const [recentVisits, setRecentVisits] = React.useState<Visit[]>([]);

  React.useEffect(() => {
    const loadData = async () => {
      const s = await getDashboardStats();
      setStats(s);
      const fu = await getUpcomingFollowUps();
      setFollowUps(fu.slice(0, 3));
      const v = await getVisits();
      setRecentVisits(v.slice(0, 3));
    };
    loadData();
  }, []);

  const callDoctor = () => Linking.openURL('tel:9428107983');

  const quickActions = [
    { label: 'Add Patient', icon: 'person-add', color: Colors.primary[500], bg: Colors.primary[50], route: '/(tabs)/patients' },
    { label: 'New Bill', icon: 'receipt', color: Colors.teal[500], bg: Colors.teal[50], route: '/(tabs)/billing' },
    { label: 'Library', icon: 'library', color: Colors.wood[500], bg: Colors.wood[50], route: '/(tabs)/library' },
    { label: 'Dosha Quiz', icon: 'pulse', color: Colors.primary[600], bg: Colors.primary[100], route: '/dosha-assessment' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: Spacing.xxxl * 2 }} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.logoCircle}>
            <Ionicons name="leaf" size={32} color={Colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.hospitalName}>Maa Ayurvedic Hospital</Text>
            <Text style={styles.hospitalSub}>Botad, Gujarat</Text>
          </View>
        </View>
        <View style={styles.doctorInfo}>
          <View style={{ flex: 1 }}>
            <Text style={styles.doctorLabel}>Chief Physician</Text>
            <Text style={styles.doctorName}>Dr. Suresh Chavda</Text>
          </View>
          <Pressable style={styles.callButton} onPress={callDoctor}>
            <Ionicons name="call" size={18} color={Colors.white} />
            <Text style={styles.callText}>Call</Text>
          </Pressable>
        </View>
        <View style={styles.phoneRow}>
          <Ionicons name="phone-portrait" size={14} color={Colors.primary[200]} />
          <Text style={styles.phoneText}>+91 94281 07983</Text>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Ionicons name="people" size={22} color={Colors.primary[500]} />
          <Text style={styles.statValue}>{stats.patientCount}</Text>
          <Text style={styles.statLabel}>Patients</Text>
        </Card>
        <Card style={styles.statCard}>
          <Ionicons name="cash" size={22} color={Colors.teal[500]} />
          <Text style={styles.statValue}>₹{stats.todaysRevenue.toLocaleString('en-IN')}</Text>
          <Text style={styles.statLabel}>Today</Text>
        </Card>
        <Card style={styles.statCard}>
          <Ionicons name="today" size={22} color={Colors.wood[500]} />
          <Text style={styles.statValue}>{stats.todaysVisits}</Text>
          <Text style={styles.statLabel}>Visits</Text>
        </Card>
      </View>

      {/* Analytics Dashboard */}
      <Text style={styles.sectionTitle}>Practice Analytics</Text>
      <Card style={styles.analyticsCard}>
        <View style={styles.analyticsRow}>
          <View style={styles.analyticsItem}>
            <Text style={styles.analyticsLabel}>This Week</Text>
            <Text style={styles.analyticsValue}>₹{stats.weekRevenue.toLocaleString('en-IN')}</Text>
            <Text style={styles.analyticsSub}>{stats.newPatientsThisWeek} new patients</Text>
          </View>
          <View style={styles.analyticsDivider} />
          <View style={styles.analyticsItem}>
            <Text style={styles.analyticsLabel}>This Month</Text>
            <Text style={styles.analyticsValue}>₹{stats.monthRevenue.toLocaleString('en-IN')}</Text>
            <Text style={styles.analyticsSub}>{stats.totalBills} total bills</Text>
          </View>
          <View style={styles.analyticsDivider} />
          <View style={styles.analyticsItem}>
            <Text style={styles.analyticsLabel}>All Time</Text>
            <Text style={styles.analyticsValue}>₹{stats.totalRevenue.toLocaleString('en-IN')}</Text>
            <Text style={styles.analyticsSub}>{stats.patientCount} patients</Text>
          </View>
        </View>
      </Card>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickGrid}>
        {quickActions.map((action, i) => (
          <Pressable
            key={i}
            style={({ pressed }) => [styles.quickCard, pressed && { opacity: 0.7 }]}
            onPress={() => router.push(action.route as any)}
          >
            <View style={[styles.quickIcon, { backgroundColor: action.bg }]}>
              <Ionicons name={action.icon as any} size={24} color={action.color} />
            </View>
            <Text style={styles.quickLabel}>{action.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Upcoming Follow-ups */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Upcoming Follow-ups</Text>
        {stats.upcomingFollowUps > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{stats.upcomingFollowUps}</Text>
          </View>
        )}
      </View>
      {followUps.length === 0 ? (
        <Card flat style={{ alignItems: 'center', paddingVertical: Spacing.xl }}>
          <Ionicons name="calendar-outline" size={28} color={Colors.textLight} />
          <Text style={styles.emptyText}>No upcoming follow-ups</Text>
        </Card>
      ) : (
        followUps.map((v) => (
          <Card key={v.id} style={styles.listCard}>
            <View style={[styles.listAvatar, { backgroundColor: Colors.wood[50] }]}>
              <Ionicons name="time" size={18} color={Colors.wood[600]} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.listTitle}>{v.patientName}</Text>
              <Text style={styles.listSub}>Follow-up: {new Date(v.followUpDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textLight} />
          </Card>
        ))
      )}

      {/* Recent Visits */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Visits</Text>
        <Pressable onPress={() => router.push('/(tabs)/patients' as any)}>
          <Text style={styles.seeAll}>See All</Text>
        </Pressable>
      </View>
      {recentVisits.length === 0 ? (
        <Card flat style={{ alignItems: 'center', paddingVertical: Spacing.xl }}>
          <Ionicons name="medkit-outline" size={28} color={Colors.textLight} />
          <Text style={styles.emptyText}>No visits recorded yet</Text>
        </Card>
      ) : (
        recentVisits.map((v) => (
          <Card key={v.id} style={styles.listCard}>
            <View style={[styles.listAvatar, { backgroundColor: Colors.primary[50] }]}>
              <Ionicons name="medkit" size={18} color={Colors.primary[600]} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.listTitle}>{v.patientName}</Text>
              <Text style={styles.listSub}>{v.diagnosis || v.symptoms || 'Visit recorded'} · {new Date(v.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textLight} />
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, paddingTop: Spacing.xxl, paddingHorizontal: Spacing.lg },
  header: { backgroundColor: Colors.primary[700], borderRadius: BorderRadius.xl, padding: Spacing.xl, marginBottom: Spacing.lg, shadowColor: Colors.primary[900], shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 12, elevation: 6 },
  headerContent: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.lg },
  logoCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  hospitalName: { fontSize: FontSizes.xxl, fontWeight: '700', color: Colors.white, fontFamily: 'Inter-Bold' },
  hospitalSub: { fontSize: FontSizes.sm, color: Colors.primary[100], marginTop: 2, fontFamily: 'Inter-Regular' },
  doctorInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  doctorLabel: { fontSize: FontSizes.xs, color: Colors.primary[200], textTransform: 'uppercase', letterSpacing: 1, fontFamily: 'Inter-Regular' },
  doctorName: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.white, fontFamily: 'Inter-SemiBold' },
  callButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.teal[500], paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm + 2, borderRadius: BorderRadius.pill, gap: Spacing.xs },
  callText: { color: Colors.white, fontSize: FontSizes.sm, fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginTop: Spacing.xs },
  phoneText: { fontSize: FontSizes.sm, color: Colors.primary[100], fontFamily: 'Inter-Regular' },
  statsRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: Spacing.lg, marginBottom: 0 },
  statValue: { fontSize: FontSizes.xl, fontWeight: '700', color: Colors.text, marginTop: Spacing.xs, fontFamily: 'Inter-Bold' },
  statLabel: { fontSize: FontSizes.xs, color: Colors.textSecondary, marginTop: 2, fontFamily: 'Inter-Regular' },
  analyticsCard: { marginBottom: Spacing.lg, padding: Spacing.lg },
  analyticsRow: { flexDirection: 'row', alignItems: 'center' },
  analyticsItem: { flex: 1, alignItems: 'center' },
  analyticsLabel: { fontSize: FontSizes.xs, color: Colors.textLight, textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: 'Inter-Regular' },
  analyticsValue: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.primary[700], marginTop: 4, fontFamily: 'Inter-Bold' },
  analyticsSub: { fontSize: 10, color: Colors.textSecondary, marginTop: 2, fontFamily: 'Inter-Regular' },
  analyticsDivider: { width: 1, height: 50, backgroundColor: Colors.border, marginHorizontal: Spacing.sm },
  sectionTitle: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text, marginBottom: Spacing.md, fontFamily: 'Inter-Bold' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  seeAll: { fontSize: FontSizes.sm, color: Colors.primary[600], fontWeight: '600', fontFamily: 'Inter-SemiBold' },
  badge: { backgroundColor: Colors.wood[600], paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.pill, minWidth: 22, alignItems: 'center' },
  badgeText: { fontSize: FontSizes.xs, color: Colors.white, fontWeight: '700', fontFamily: 'Inter-Bold' },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md, marginBottom: Spacing.lg },
  quickCard: { width: '47%', backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.lg, alignItems: 'center', shadowColor: Colors.shadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  quickIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  quickLabel: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.text, fontFamily: 'Inter-SemiBold' },
  listCard: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm },
  listAvatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
  listTitle: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.text, fontFamily: 'Inter-SemiBold' },
  listSub: { fontSize: FontSizes.xs, color: Colors.textSecondary, marginTop: 2, fontFamily: 'Inter-Regular' },
  emptyText: { fontSize: FontSizes.sm, color: Colors.textLight, marginTop: Spacing.sm, fontFamily: 'Inter-Regular' },
});
