import React, { useMemo, useState, useEffect } from 'react';
import {
  View, Text, FlatList, StyleSheet, Image, SafeAreaView, Modal,
  TextInput, Pressable, Dimensions, Alert, ScrollView, Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { useExpenseStore } from '../store/useExpenseStore';
import ExpenseItem from '../components/ExpenseItem';
import { useAppColors } from '../theme';

const { width } = Dimensions.get('window');
const H_PADDING = Math.max(12, Math.min(16, Math.round(width * 0.04)));
const HEADER_HEIGHT = Math.max(120, Math.min(160, Math.round(width * 0.35)));

export default function HomeScreen() {
  const { c } = useAppColors();

  const expenses = useExpenseStore((s) => s.expenses);
  const categories = useExpenseStore((s) => s.categories);
  const editExpense = useExpenseStore((s) => s.editExpense);
  const deleteExpense = useExpenseStore((s) => s.deleteExpense);
  const materialize = useExpenseStore((s) => s.materializeRecurringForCurrentMonth);

  useEffect(() => { materialize(); }, [materialize]);

  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [cat, setCat] = useState<'All' | string>('All');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim().toLowerCase()), 250);
    return () => clearTimeout(t);
  }, [search]);

  const [filterVisible, setFilterVisible] = useState(false);
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [showFrom, setShowFrom] = useState(false);
  const [showTo, setShowTo] = useState(false);
  const fmt = (d?: Date | null) => (d ? d.toISOString().slice(0, 10) : '—');

  const [visible, setVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');

  const onEdit = (exp: any) => {
    setEditingId(exp.id);
    setTitle(exp.title);
    setAmount(String(exp.amount));
    setCategory(exp.category);
    setVisible(true);
  };
  const onDelete = (id: string) => {
    Alert.alert('Delete expense?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteExpense(id) },
    ]);
  };
  const onSave = () => {
    if (!editingId) return;
    const amt = Number(amount);
    if (!title.trim() || !amt || isNaN(amt)) {
      Alert.alert('Invalid input', 'Please provide a valid title and amount.');
      return;
    }
    editExpense(editingId, { title: title.trim(), amount: amt, category: category.trim() || 'Other' });
    setVisible(false);
    setEditingId(null);
  };
  const onClose = () => { setVisible(false); setEditingId(null); };

  const filtered = useMemo(() => {
    return expenses
      .filter((e) => {
        const title = e.title?.toLowerCase() ?? '';
        const category = e.category?.toLowerCase() ?? '';
        const d = new Date(e.date);

        if (debounced && !(title.includes(debounced) || category.includes(debounced))) return false;
        if (cat !== 'All' && e.category !== cat) return false;

        if (fromDate) {
          const f = new Date(fromDate);
          f.setHours(0, 0, 0, 0);
          if (d < f) return false;
        }
        if (toDate) {
          const t = new Date(toDate);
          t.setHours(23, 59, 59, 999);
          if (d > t) return false;
        }
        return true;
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date));
  }, [expenses, debounced, cat, fromDate, toDate]);

  const onFromChange = (_event: any, selected?: Date) => {
    if (Platform.OS === 'android') setShowFrom(false); 
    if (selected) setFromDate(selected);
  };
  const onToChange = (_event: any, selected?: Date) => {
    if (Platform.OS === 'android') setShowTo(false);
    if (selected) setToDate(selected);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.bg }]}>
      {/* Search + Filters row */}
      <View style={[styles.searchCard, { backgroundColor: c.card, borderColor: c.border }]}>
        <TextInput
          placeholder="Search transactions (title/category)"
          placeholderTextColor={c.muted}
          value={search}
          onChangeText={setSearch}
          style={[styles.searchInput, { color: c.text, borderColor: c.border, backgroundColor: c.bg }]}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 8 }}>
          <Pressable
            onPress={() => setCat('All')}
            style={[
              styles.pill,
              { borderColor: cat === 'All' ? c.primary : c.border, backgroundColor: cat === 'All' ? c.primary + '22' : 'transparent' },
            ]}
          >
            <Text style={[styles.pillText, { color: cat === 'All' ? c.primary : c.text }]}>All</Text>
          </Pressable>
          {categories.map((x) => (
            <Pressable
              key={x}
              onPress={() => setCat(x)}
              style={[
                styles.pill,
                { borderColor: cat === x ? c.primary : c.border, backgroundColor: cat === x ? c.primary + '22' : 'transparent' },
              ]}
            >
              <Text style={[styles.pillText, { color: cat === x ? c.primary : c.text }]}>{x}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
          <Pressable onPress={() => setFilterVisible(true)} style={[styles.actionBtn, { borderColor: c.primary }]}>
            <Text style={[styles.actionText, { color: c.primary }]}>Filters</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        contentContainerStyle={{ padding: H_PADDING, paddingBottom: Math.max(40, H_PADDING * 2) }}
        data={filtered}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => <ExpenseItem expense={item} onEdit={onEdit} onDelete={onDelete} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Image source={require('../../assets/images/tracker1.jpeg')} style={styles.headerImage} />
            <Text style={[styles.title, { color: c.text }]}>Recent Expenses</Text>
            <Text style={[styles.subtitle, { color: c.subtext }]}>Search & filter your transactions</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Image source={require('../../assets/images/tracker2.jpeg')} style={styles.emptyImage} />
            <Text style={[styles.emptyTitle, { color: c.text }]}>No expenses found</Text>
            <Text style={[styles.emptyText, { color: c.subtext }]}>Try adjusting your search or filters.</Text>
          </View>
        }
      />

      {/* Edit Modal */}
      <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: c.card, borderColor: c.border }]}>
            <Text style={[styles.modalTitle, { color: c.text }]}>Edit Expense</Text>

            <Text style={[styles.label, { color: c.text }]}>Title</Text>
            <TextInput
              placeholder="e.g. Lunch"
              placeholderTextColor={c.muted}
              value={title}
              onChangeText={setTitle}
              style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.bg }]}
            />

            <Text style={[styles.label, { color: c.text }]}>Amount</Text>
            <TextInput
              placeholder="e.g. 3500"
              placeholderTextColor={c.muted}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.bg }]}
            />

            <Text style={[styles.label, { color: c.text }]}>Category</Text>
            <TextInput
              placeholder="e.g. Food"
              placeholderTextColor={c.muted}
              value={category}
              onChangeText={setCategory}
              style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.bg }]}
            />

            <View style={styles.modalActions}>
              <Pressable onPress={onClose} style={({ pressed }) => [styles.btnGhost, pressed && styles.pressed, { backgroundColor: c.primary + '22' }]}>
                <Text style={[styles.btnGhostText, { color: c.primary }]}>Cancel</Text>
              </Pressable>
              <Pressable onPress={onSave} style={({ pressed }) => [styles.btnPrimary, pressed && styles.pressed, { backgroundColor: c.primary }]}>
                <Text style={styles.btnPrimaryText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Filters Modal (date range with calendar pickers) */}
      <Modal visible={filterVisible} transparent animationType="slide" onRequestClose={() => setFilterVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: c.card, borderColor: c.border }]}>
            <Text style={[styles.modalTitle, { color: c.text }]}>Filter by Date</Text>

            <Text style={[styles.label, { color: c.text }]}>From</Text>
            <Pressable onPress={() => setShowFrom(true)} style={[styles.input, { borderColor: c.border, backgroundColor: c.bg }]}>
              <Text style={{ color: fromDate ? c.text : c.muted }}>{fmt(fromDate)}</Text>
            </Pressable>
            {showFrom && (
              <DateTimePicker
                value={fromDate ?? new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'inline' : 'calendar'}
                onChange={onFromChange}
                maximumDate={toDate ?? undefined}
              />
            )}

            <Text style={[styles.label, { color: c.text }]}>To</Text>
            <Pressable onPress={() => setShowTo(true)} style={[styles.input, { borderColor: c.border, backgroundColor: c.bg }]}>
              <Text style={{ color: toDate ? c.text : c.muted }}>{fmt(toDate)}</Text>
            </Pressable>
            {showTo && (
              <DateTimePicker
                value={toDate ?? new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'inline' : 'calendar'}
                onChange={onToChange}
                minimumDate={fromDate ?? undefined}
              />
            )}

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => { setFromDate(null); setToDate(null); setFilterVisible(false); setShowFrom(false); setShowTo(false); }}
                style={({ pressed }) => [styles.btnGhost, pressed && styles.pressed, { backgroundColor: c.primary + '22' }]}
              >
                <Text style={[styles.btnGhostText, { color: c.primary }]}>Clear</Text>
              </Pressable>
              <Pressable
                onPress={() => { setFilterVisible(false); setShowFrom(false); setShowTo(false); }}
                style={({ pressed }) => [styles.btnPrimary, pressed && styles.pressed, { backgroundColor: c.primary }]}
              >
                <Text style={styles.btnPrimaryText}>Apply</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: { alignItems: 'center', marginBottom: 12, paddingHorizontal: H_PADDING, paddingTop: 8 },
  headerImage: { width: '100%', height: HEADER_HEIGHT, borderRadius: 16, marginBottom: 12, resizeMode: 'cover' },
  title: { fontSize: Math.max(20, Math.min(24, Math.round(width * 0.055))), fontWeight: '800' },
  subtitle: { fontSize: Math.max(12, Math.min(14, Math.round(width * 0.035))), marginTop: 4 },

  searchCard: { margin: H_PADDING, borderRadius: 16, borderWidth: 1, padding: 12 },
  searchInput: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8, fontSize: 15 },
  pill: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, marginRight: 8 },
  pillText: { fontWeight: '700' },

  actionBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1 },
  actionText: { fontWeight: '800' },

  empty: { alignItems: 'center', paddingVertical: 32, paddingHorizontal: H_PADDING },
  emptyImage: { width: Math.min(200, Math.round(width * 0.5)), height: Math.min(200, Math.round(width * 0.5)), marginBottom: 12, opacity: 0.9, resizeMode: 'contain' },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptyText: { fontSize: 14, textAlign: 'center' },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: H_PADDING, borderWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 6 },
  label: { fontSize: 13, fontWeight: '600', marginTop: 10, marginBottom: 6 },
  input: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12, fontSize: 15, borderWidth: 1 },

  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', columnGap: 10, marginTop: 16 },
  btnPrimary: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 18 },
  btnPrimaryText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  btnGhost: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 18 },
  btnGhostText: { fontWeight: '800', fontSize: 14 },
  pressed: { opacity: 0.9 },
});