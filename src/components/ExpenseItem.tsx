import React from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import { Expense } from '../store/types';
import { Ionicons } from '@expo/vector-icons';
import { useAppColors } from '../theme';

const { width } = Dimensions.get('window');
const PADDING_H = Math.max(12, Math.min(16, Math.round(width * 0.04)));

type Props = {
  expense: Expense;
  onEdit?: (expense: Expense) => void;
  onDelete?: (id: string) => void;
};

export default function ExpenseItem({ expense, onEdit, onDelete }: Props) {
  const { c } = useAppColors();

  const d = new Date(expense.date);
  const dateStr = d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <View style={[styles.item, { backgroundColor: c.card, borderColor: c.border }]}>
      <View style={styles.rowTop}>
        <Text style={[styles.title, { color: c.text }]} numberOfLines={1}>
          {expense.title}
        </Text>
        <Text style={[styles.amount, { color: c.text }]}>₦{expense.amount.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}</Text>
      </View>

      <View style={styles.rowBottom}>
        <Text style={[styles.meta, { color: c.subtext }]}>{expense.category}</Text>
        <Text style={[styles.meta, { color: c.subtext }]}>{dateStr}</Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={() => onEdit?.(expense)}
          style={({ pressed }) => [
            styles.iconBtn,
            { backgroundColor: c.primary + '22' },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="pencil" size={18} color={c.primary} />
          <Text style={[styles.iconText, { color: c.primary }]}>Edit</Text>
        </Pressable>

        <Pressable
          onPress={() => onDelete?.(expense.id)}
          style={({ pressed }) => [
            styles.iconBtn,
            { backgroundColor: c.danger + '22' },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="trash" size={18} color={c.danger} />
          <Text style={[styles.iconText, { color: c.danger }]}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    borderRadius: 14,
    padding: PADDING_H,
    marginBottom: 10,
    borderWidth: 1,
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700', flex: 1, paddingRight: 10 },
  amount: { fontSize: 15, fontWeight: '800' },
  rowBottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  meta: { fontSize: 12 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 10 },
  iconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  pressed: { opacity: 0.85 },
  iconText: { fontSize: 12, fontWeight: '700' },
});