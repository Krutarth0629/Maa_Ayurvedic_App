import { Colors, BorderRadius, Spacing, FontSizes } from '@/constants/theme';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardFlat: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
});

export function Card({ children, style, flat }: { children: React.ReactNode; style?: any; flat?: boolean }) {
  return <View style={[flat ? cardStyles.cardFlat : cardStyles.card, style]}>{children}</View>;
}

export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ marginBottom: Spacing.md }}>
      <Text style={{ fontSize: FontSizes.lg, fontWeight: '700', color: Colors.text }}>{title}</Text>
      {subtitle && <Text style={{ fontSize: FontSizes.sm, color: Colors.textSecondary, marginTop: 2 }}>{subtitle}</Text>}
    </View>
  );
}

export function Pill({ label, color }: { label: string; color?: string }) {
  return (
    <View style={{ backgroundColor: color || Colors.primary[50], paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.pill, alignSelf: 'flex-start' }}>
      <Text style={{ fontSize: FontSizes.xs, fontWeight: '600', color: color ? Colors.white : Colors.primary[700] }}>{label}</Text>
    </View>
  );
}

export function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle?: string }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.xxxl * 2 }}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: Colors.primary[50], alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md }}>
        <Ionicons name={icon as any} size={28} color={Colors.primary[400]} />
      </View>
      <Text style={{ fontSize: FontSizes.md, fontWeight: '600', color: Colors.text, textAlign: 'center' }}>{title}</Text>
      {subtitle && <Text style={{ fontSize: FontSizes.sm, color: Colors.textSecondary, textAlign: 'center', marginTop: Spacing.xs, paddingHorizontal: Spacing.xxxl }}>{subtitle}</Text>}
    </View>
  );
}
