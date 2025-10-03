import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, Pressable, FlatList, Switch,
  SafeAreaView, Dimensions, Modal,
} from 'react-native';
import { useExpenseStore } from '../store/useExpenseStore';
import type { RecurringFrequency } from '../store/types';
import { useAppColors } from '../theme';

const { width } = Dimensions.get('window');
const H = Math.max(12, Math.min(16, Math.round(width * 0.04)));

export default function BudgetRecurringScreen() {
  const { c } = useAppColors();

  const settings = useExpenseStore((s) => s.settings);
  const setMonthlyBudget = useExpenseStore((s) => s.setMonthlyBudget);
  const setWarnAtRatio = useExpenseStore((s) => s.setWarnAtRatio);

  const recurrings = useExpenseStore((s) => s.recurrings);
  const toggleRecurring = useExpenseStore((s) => s.toggleRecurring);
  const deleteRecurring = useExpenseStore((s) => s.deleteRecurring);
  const editRecurring = useExpenseStore((s) => s.editRecurring);

  const [visible, setVisible] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Bills');
  const [frequency, setFrequency] = useState<RecurringFrequency>('monthly');
  const [dayOfMonth, setDayOfMonth] = useState('1');

  const openEdit = (item: any) => {
    setEditId(item.id);
    setTitle(item.title);
    setAmount(String(item.amount));
    setCategory(item.category);
    setFrequency(item.frequency);
    setDayOfMonth(String(item.dayOfMonth ?? 1));
    setVisible(true);
  };

  const onSaveEdit = () => {
    if (!editId) return;
    const amt = Number(amount);
    const dom = Math.min(28, Math.max(1, Number(dayOfMonth) || 1));
    if (!title.trim() || !amt || isNaN(amt)) return;

    editRecurring(editId, {
      title: title.trim(),
      amount: amt,
      category: category.trim() || 'Other',
      frequency,
      dayOfMonth: dom,
    });
    setVisible(false);
    setEditId(null);
  };

  const onClose = () => {
    setVisible(false);
    setEditId(null);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.bg }]}>
      <FlatList
        contentContainerStyle={{ paddingBottom: 24 }}
        ListHeaderComponent={
          <View style={{ padding: H }}>
            <Text style={[styles.title, { color: c.text }]}>Budget & Recurring</Text>

            {/* Budget */}
            <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
              <Text style={[styles.cardTitle, { color: c.text }]}>Monthly Budget</Text>
              <TextInput
                style={[styles.input, { backgroundColor: c.bg, borderColor: c.border, color: c.text }]}
                placeholder="e.g. 200000"
                placeholderTextColor={c.muted}
                keyboardType="numeric"
                value={String(settings.monthlyBudget || '')}
                onChangeText={(v) => setMonthlyBudget(Number(v || 0))}
              />
              <Text style={[styles.hint, { color: c.subtext }]}>
                Set your budget in ₦ for the current month.
              </Text>

              <Text style={[styles.cardTitle, { marginTop: 14, color: c.text }]}>Warn Me At</Text>
              <TextInput
                style={[styles.input, { backgroundColor: c.bg, borderColor: c.border, color: c.text }]}
                placeholder="0.8 for 80%"
                placeholderTextColor={c.muted}
                keyboardType="decimal-pad"
                value={String(settings.warnAtRatio)}
                onChangeText={(v) => setWarnAtRatio(Number(v || 0.8))}
              />
              <Text style={[styles.hint, { color: c.subtext }]}>
                We’ll alert you when spending reaches this fraction of your budget.
              </Text>
            </View>

            <Text style={[styles.cardTitle, { marginTop: 8, color: c.text }]}>Your Recurring Items</Text>
          </View>
        }
        data={recurrings}
        keyExtractor={(i) => i.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <View style={[styles.card, { marginHorizontal: H, marginBottom: 10, backgroundColor: c.card, borderColor: c.border }]}>
            <Pressable onPress={() => openEdit(item)} style={{ marginBottom: 6 }}>
              <View style={styles.rowBetween}>
                <Text style={[styles.itemTitle, { color: c.text }]}>{item.title}</Text>
                <Text style={[styles.amount, { color: c.text }]}>₦{item.amount.toFixed(2)}</Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={[styles.meta, { color: c.subtext }]}>{item.category} • {item.frequency}</Text>
                <Text style={[styles.meta, { color: c.subtext }]}>D{item.dayOfMonth ?? 1}</Text>
              </View>
            </Pressable>

            <View style={[styles.rowBetween, { marginTop: 8 }]}>
              <View style={styles.row}>
                <Text style={[styles.meta, { color: c.subtext }]}>Active</Text>
                <Switch value={item.active} onValueChange={(v) => toggleRecurring(item.id, v)} />
              </View>
              <Pressable
                onPress={() => deleteRecurring(item.id)}
                style={({ pressed }) => [
                  styles.deleteBtn,
                  { backgroundColor: c.danger + '22' },
                  pressed && { opacity: 0.9 },
                ]}
              >
                <Text style={[styles.deleteText, { color: c.danger }]}>Delete</Text>
              </Pressable>
            </View>
          </View>
        )}
      />

      {/* Edit Recurring Modal */}
      <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: c.card, borderColor: c.border }]}>
            <Text style={[styles.modalTitle, { color: c.text }]}>Edit Recurring</Text>

            <Text style={[styles.label, { color: c.text }]}>Title</Text>
            <TextInput
              placeholder="Title"
              placeholderTextColor={c.muted}
              value={title}
              onChangeText={setTitle}
              style={[styles.input, { backgroundColor: c.bg, borderColor: c.border, color: c.text }]}
            />

            <Text style={[styles.label, { color: c.text }]}>Amount</Text>
            <TextInput
              placeholder="Amount"
              placeholderTextColor={c.muted}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              style={[styles.input, { backgroundColor: c.bg, borderColor: c.border, color: c.text }]}
            />

            <Text style={[styles.label, { color: c.text }]}>Category</Text>
            <TextInput
              placeholder="Category"
              placeholderTextColor={c.muted}
              value={category}
              onChangeText={setCategory}
              style={[styles.input, { backgroundColor: c.bg, borderColor: c.border, color: c.text }]}
            />

            <Text style={[styles.label, { color: c.text }]}>Frequency</Text>
            <View style={styles.row}>
              {(['monthly','quarterly','yearly'] as const).map((k) => {
                const active = frequency === k;
                return (
                  <Pressable
                    key={k}
                    onPress={() => setFrequency(k)}
                    style={[
                      styles.pill,
                      {
                        borderColor: active ? c.primary : c.border,
                        backgroundColor: active ? c.primary + '22' : 'transparent',
                      },
                    ]}
                  >
                    <Text style={[styles.pillText, { color: active ? c.primary : c.text, textTransform: 'capitalize' }]}>
                      {k}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.label, { color: c.text }]}>Billing day (1–28)</Text>
            <TextInput
              placeholder="e.g. 1"
              placeholderTextColor={c.muted}
              keyboardType="numeric"
              value={dayOfMonth}
              onChangeText={setDayOfMonth}
              style={[styles.input, { backgroundColor: c.bg, borderColor: c.border, color: c.text }]}
            />

            <View style={styles.modalActions}>
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  styles.btnGhost,
                  { backgroundColor: c.primary + '22' },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.btnGhostText, { color: c.primary }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={onSaveEdit}
                style={({ pressed }) => [
                  styles.btnPrimary,
                  { backgroundColor: c.primary },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.btnPrimaryText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },

  title: { fontSize: 22, fontWeight: '800', marginBottom: 8 },

  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginTop: 12,
  },
  cardTitle: { fontSize: 14, fontWeight: '700', marginBottom: 10 },

  input: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    marginBottom: 10,
    fontSize: 15,
  },

  hint: { fontSize: 12 },

  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },

  itemTitle: { fontSize: 16, fontWeight: '800' },
  amount: { fontSize: 15, fontWeight: '800' },
  meta: { fontSize: 12 },

  deleteBtn: { borderRadius: 10, paddingVertical: 6, paddingHorizontal: 12 },
  deleteText: { fontWeight: '800' },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  modalCard: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: H,
    borderWidth: 1,
  },

  pill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  pillText: { fontWeight: '700' },

  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 6 },
  label: { fontSize: 13, fontWeight: '600', marginTop: 10, marginBottom: 6 },

  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', columnGap: 10, marginTop: 12 },

  btnPrimary: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 18 },
  btnPrimaryText: { color: '#fff', fontWeight: '800', fontSize: 14 },

  btnGhost: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 18 },
  btnGhostText: { fontWeight: '800', fontSize: 14 },

  pressed: { opacity: 0.9 },
});