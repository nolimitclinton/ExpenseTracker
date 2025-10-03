import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, Image, SafeAreaView, Pressable,
  KeyboardAvoidingView, Platform, Switch, ScrollView,
} from 'react-native';
import { useExpenseStore } from '../store/useExpenseStore';
import type { RecurringFrequency } from '../store/types';
import { useAppColors } from '../theme';

export default function AddExpenseScreen() {
  const { c } = useAppColors();
  const addExpense = useExpenseStore((s) => s.addExpense);
  const addRecurring = useExpenseStore((s) => s.addRecurring);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');

  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState<RecurringFrequency>('monthly');
  const [dayOfMonth, setDayOfMonth] = useState(String(Math.min(28, new Date().getDate())));

  const onSave = () => {
    const amt = Number(amount);
    if (!title.trim() || !amt || isNaN(amt)) return;

    const date = new Date().toISOString();
    addExpense({ title: title.trim(), amount: amt, category: category.trim(), date });

    if (isRecurring) {
      const dom = Math.min(28, Math.max(1, Number(dayOfMonth) || 1));
      addRecurring({
        title: title.trim(),
        amount: amt,
        category: category.trim() || 'Other',
        frequency,
        dayOfMonth: dom,
      });
    }

    setTitle(''); setAmount(''); setCategory('Food');
    setIsRecurring(false); setFrequency('monthly'); setDayOfMonth(String(Math.min(28, new Date().getDate())));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: c.bg }]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Image source={require('../../assets/images/naira.jpg')} style={styles.headerImage} />
            <Text style={[styles.title, { color: c.text }]}>Add Expense</Text>
            <Text style={[styles.subtitle, { color: c.subtext }]}>Log spending and (optionally) make it recurring</Text>
          </View>

          <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
            <Text style={[styles.label, { color: c.text }]}>Title</Text>
            <TextInput
              placeholder="e.g. Netflix"
              placeholderTextColor={c.muted}
              value={title}
              onChangeText={setTitle}
              style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.bg }]}
              returnKeyType="next"
            />

            <Text style={[styles.label, { color: c.text }]}>Amount</Text>
            <TextInput
              placeholder="e.g. 5000"
              placeholderTextColor={c.muted}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.bg }]}
              returnKeyType="next"
            />

            <Text style={[styles.label, { color: c.text }]}>Category</Text>
            <TextInput
              placeholder="e.g. Bills"
              placeholderTextColor={c.muted}
              value={category}
              onChangeText={setCategory}
              style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.bg }]}
              returnKeyType="done"
            />

            <View style={styles.rowBetween}>
              <Text style={[styles.labelInline, { color: c.text }]}>Make this recurring</Text>
              <Switch value={isRecurring} onValueChange={setIsRecurring} />
            </View>

            {isRecurring && (
              <>
                <Text style={[styles.label, { color: c.text, marginTop: 10 }]}>Frequency</Text>
                <View style={styles.row}>
                  {(['monthly','quarterly','yearly'] as const).map((k) => {
                    const active = frequency === k;
                    return (
                      <Pressable
                        key={k}
                        onPress={() => setFrequency(k)}
                        style={[
                          styles.pill,
                          { borderColor: active ? c.primary : c.border, backgroundColor: active ? c.primary + '22' : 'transparent' },
                        ]}
                      >
                        <Text style={[styles.pillText, { color: active ? c.primary : c.text, textTransform: 'capitalize' }]}>{k}</Text>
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
                  style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.bg }]}
                />
                <Text style={[styles.hint, { color: c.subtext }]}>28 so it always exists in short months.</Text>
              </>
            )}

            <Pressable
              onPress={onSave}
              style={({ pressed }) => [
                styles.btn,
                { backgroundColor: c.primary },
                pressed && styles.btnPressed,
              ]}
            >
              <Text style={styles.btnText}>Save Expense</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', paddingHorizontal: 16, marginBottom: 8, paddingTop: 8 },
  headerImage: { width: '100%', height: 170, borderRadius: 16, marginBottom: 12, resizeMode: 'cover' },
  title: { fontSize: 22, fontWeight: '800' },
  subtitle: { fontSize: 14, marginTop: 4 },

  card: {
    margin: 16,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  label: { fontSize: 13, fontWeight: '600', marginTop: 10, marginBottom: 6 },
  labelInline: { fontSize: 13, fontWeight: '600' },
  input: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    borderWidth: 1,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  pill: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, marginRight: 8, marginBottom: 8 },
  pillText: { fontWeight: '700' },
  hint: { fontSize: 12, marginTop: 4 },

  btn: { marginTop: 16, borderRadius: 14, alignItems: 'center', paddingVertical: 14 },
  btnPressed: { opacity: 0.9 },
  btnText: { color: 'white', fontWeight: '700', fontSize: 16 },
});