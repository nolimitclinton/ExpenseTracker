import React, { useMemo, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Image, SafeAreaView, ScrollView, Dimensions, Pressable, Alert } from 'react-native';
import { PieChart, BarChart } from 'react-native-gifted-charts';
import { useExpenseStore } from '../store/useExpenseStore';
import { useAppColors } from '../theme';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const { width } = Dimensions.get('window');
const H_PADDING = 16;
const CARD_RADIUS = 16;

const PALETTE = ['#2563EB','#10B981','#F59E0B','#EF4444','#8B5CF6','#EC4899','#14B8A6','#F97316','#3B82F6','#84CC16'];

export default function StatsScreen() {
  const { c } = useAppColors();
  const expenses = useExpenseStore((s) => s.expenses);
  const settings = useExpenseStore((s) => s.settings);
  const materialize = useExpenseStore((s) => s.materializeRecurringForCurrentMonth);

  useEffect(() => { materialize(); }, [materialize]);

  const now = new Date();
  const monthExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const d = new Date(e.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
  }, [expenses]);
  const monthSpend = useMemo(() => monthExpenses.reduce((s, e) => s + e.amount, 0), [monthExpenses]);

  const budget = settings.monthlyBudget || 0;
  const ratio = budget > 0 ? monthSpend / budget : 0;
  const warn = budget > 0 && ratio >= (settings.warnAtRatio ?? 0.8) && ratio < 1;
  const over = budget > 0 && ratio >= 1;

  const { totalMonth, pieData, barData, totalAll } = useMemo(() => {
    const byCategory: Record<string, number> = {};
    const byWeek: Record<string, number> = {};

    for (const e of monthExpenses) {
      byCategory[e.category] = (byCategory[e.category] ?? 0) + e.amount;

      const d = new Date(e.date);
      const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
      const offset = (monthStart.getDay() + 6) % 7;
      const week = Math.ceil((d.getDate() + offset) / 7);
      const key = `W${week}`;
      byWeek[key] = (byWeek[key] ?? 0) + e.amount;
    }

    const entries = Object.entries(byCategory);
    const totalAll = entries.reduce((s, [, v]) => s + v, 0);
    


    const pieData = entries.map(([label, value], idx) => ({
      value,
      text: label,
      color: PALETTE[idx % PALETTE.length],
    }));

    const barData = Object.entries(byWeek)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([label, value]) => ({ value, label }));

    return { totalMonth: monthExpenses.reduce((s, e) => s + e.amount, 0), pieData, barData, totalAll };
  }, [monthExpenses]);

  const toCSV = (rows: typeof monthExpenses) => {
    const header = 'Title,Amount,Category,Date\n';
    const body = rows
      .map(r =>
        [
          `"${(r.title ?? '').replace(/"/g,'""')}"`,
          r.amount,
          `"${(r.category ?? '').replace(/"/g,'""')}"`,
          new Date(r.date).toISOString()
        ].join(',')
      )
      .join('\n');
    return header + body;
  };

  const exportMonthCSV = useCallback(async () => {
    try {
      const csvSafe = toCSV(monthExpenses).replace(/&/g,'&amp;').replace(/</g,'&lt;');
      const { uri } = await Print.printToFileAsync({ html: `<pre>${csvSafe}</pre>` });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'text/csv', dialogTitle: 'Export Month (CSV)', UTI: 'public.comma-separated-values-text' });
      } else {
        Alert.alert('File ready', uri);
      }
    } catch (e: any) {
      Alert.alert('Export failed', e?.message ?? 'Could not export CSV.');
    }
  }, [monthExpenses]);

  const currency = (n: number) =>
    `₦${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const monthPDFHtml = useCallback(() => {
    const rows = monthExpenses
      .map(
        (e) => `
          <tr>
            <td>${(e.title ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;')}</td>
            <td style="text-align:right">${currency(e.amount)}</td>
            <td>${(e.category ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;')}</td>
            <td>${new Date(e.date).toLocaleString()}</td>
          </tr>`
      )
      .join('');
    const total = monthExpenses.reduce((s, e) => s + e.amount, 0);
    const ym = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;

    return `
      <html>
        <head>
          <meta name="viewport" content="width=device-width,initial-scale=1" />
          <style>
            body { font-family: -apple-system, Segoe UI, Roboto, Arial; padding: 16px; color: #111; }
            h1 { font-size: 18px; margin: 0 0 8px 0; }
            .meta { color: #666; margin-bottom: 12px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { padding: 10px 8px; border-bottom: 1px solid #e5e7eb; font-size: 12px; }
            th { text-align: left; background: #f8fafc; }
            tfoot td { font-weight: 700; }
          </style>
        </head>
        <body>
          <h1>NairaFlow — Monthly Report (${ym})</h1>
          <div class="meta">Total spend: ${currency(total)}</div>
          <table>
            <thead>
              <tr><th>Title</th><th style="text-align:right">Amount</th><th>Category</th><th>Date</th></tr>
            </thead>
            <tbody>${rows || '<tr><td colspan="4" style="text-align:center;color:#999">No rows</td></tr>'}</tbody>
            <tfoot>
              <tr><td>Total</td><td style="text-align:right">${currency(total)}</td><td></td><td></td></tr>
            </tfoot>
          </table>
        </body>
      </html>
    `;
  }, [monthExpenses]);

  const exportMonthPDF = useCallback(async () => {
    try {
      const html = monthPDFHtml();
      const file = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, { UTI: 'com.adobe.pdf', mimeType: 'application/pdf', dialogTitle: 'Export Month (PDF)' });
      } else {
        Alert.alert('Saved PDF', file.uri);
      }
    } catch (e: any) {
      Alert.alert('Export failed', e?.message ?? 'Could not export PDF.');
    }
  }, [monthPDFHtml]);

  const chartWidth = width - H_PADDING * 2 - 16;
  
    const CARD_INNER_PADDING = 16;                             
    const contentW = width - H_PADDING * 2 - CARD_INNER_PADDING * 2;

    const useSideLegend = width >= 380;                       
    const legendW = useSideLegend ? Math.min(190, Math.max(130, Math.round(width * 0.38))) : 0;
    const gapBetweenPieAndLegend = useSideLegend ? 24 : 0;

    const availablePieW = Math.max(0, contentW - legendW - gapBetweenPieAndLegend);
    const pieRadius = Math.floor(Math.min(120, Math.max(70, availablePieW / 2.2)));

  const Legend = () => (
    <View style={[styles.legendWrap, useSideLegend ? styles.legendSide : styles.legendBelow]}>
      {pieData.map((p) => {
        const pct = totalAll > 0 ? Math.round((p.value / totalAll) * 100) : 0;
        return (
          <View key={p.text} style={styles.legendRow}>
            <View style={[styles.swatch, { backgroundColor: p.color }]} />
            <View style={styles.legendTexts}>
              <Text style={[styles.legendLabel, { color: c.text }]} numberOfLines={1}>{p.text}</Text>
              <Text style={[styles.legendValue, { color: c.subtext }]}>
                ₦{p.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} • {pct}%
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.bg }]}>
      <ScrollView contentContainerStyle={[styles.container]}>
        <View style={styles.header}>
          <Image source={require('../../assets/images/expense.jpg')} style={styles.headerImage} />
          <Text style={[styles.title, { color: c.text }]}>Dashboard</Text>
          <Text style={[styles.subtitle, { color: c.subtext }]}>Your spending at a glance</Text>
        </View>

        {/* Export Row */}
        <View style={[styles.exportRow]}>
          <Pressable onPress={exportMonthPDF} style={[styles.exportBtn, { borderColor: c.primary }]}>
            <Text style={[styles.exportText, { color: c.primary }]}>Export Month (PDF)</Text>
          </Pressable>
          <Pressable onPress={exportMonthCSV} style={[styles.exportBtn, { borderColor: c.border }]}>
            <Text style={[styles.exportText, { color: c.text }]}>Export Month (CSV)</Text>
          </Pressable>
        </View>

        {/* Budget Progress */}
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
          <Text style={[styles.cardTitle, { color: c.text }]}>Budget</Text>
          <Text style={{ fontWeight: '800', color: c.text }}>
            ₦{monthSpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / ₦{budget.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Text>
          <View style={[styles.progressTrack, { backgroundColor: c.track }]}>
            <View style={[
              styles.progressFill,
              { width: `${Math.min(100, Math.round(ratio * 100))}%`, backgroundColor: over ? c.danger : warn ? c.warn : c.success }
            ]}/>
          </View>
          <Text style={[styles.cardHint, { color: c.subtext }]}>{Math.min(100, Math.round(ratio * 100))}% of budget used</Text>

          {warn && (
            <View style={[styles.banner, { backgroundColor: c.warn + '22', borderColor: c.warn }]}>
              <Text style={[styles.bannerTitle, { color: c.warn }]}>Heads up</Text>
              <Text style={{ color: c.warn }}>You’re approaching your monthly limit.</Text>
            </View>
          )}
          {over && (
            <View style={[styles.banner, { backgroundColor: c.danger + '22', borderColor: c.danger }]}>
              <Text style={[styles.bannerTitle, { color: c.danger }]}>Over budget</Text>
              <Text style={{ color: c.danger }}>You’ve exceeded your monthly budget.</Text>
            </View>
          )}
        </View>

        {/* Monthly total */}
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
          <Text style={[styles.cardTitle, { color: c.text }]}>This Month</Text>
          <Text style={[styles.bigMoney, { color: c.text }]}>
            ₦{totalMonth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Text>
          <Text style={[styles.cardHint, { color: c.subtext }]}>Sum of all expenses added this month</Text>
        </View>

        {/* By Category */}
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
          <Text style={[styles.cardTitle, { color: c.text }]}>By Category</Text>
          {pieData.length ? (
            <>
              <View style={[styles.pieRow, useSideLegend && styles.pieRowSide]}>
                <View style={[styles.center, { height: pieRadius * 2 + 12 }]}>
                  <PieChart
                    data={pieData}
                    donut
                    radius={pieRadius}
                    innerRadius={pieRadius - 36}
                    showText={false}
                    textSize={0}
                    centerLabelComponent={() => (
                      <View>
                        <Text style={[styles.centerLabelTop, { color: c.subtext }]}>Total</Text>
                        <Text style={[styles.centerLabelBottom, { color: c.text }]}>
                          ₦{totalAll.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </Text>
                      </View>
                    )}
                  />
                </View>
                {useSideLegend ? <Legend /> : null}
              </View>
              {!useSideLegend ? <Legend /> : null}
            </>
          ) : (
            <Text style={[styles.muted, { color: c.subtext }]}>No data yet.</Text>
          )}
        </View>

        {/* Weekly Trend */}
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border, marginBottom: 24 }]}>
          <Text style={[styles.cardTitle, { color: c.text }]}>Weekly Trend</Text>
          {barData.length ? (
            <View style={{ paddingTop: 4 }}>
              <BarChart
                data={barData}
                barWidth={18}
                barBorderRadius={8}
                frontColor={c.primary}
                hideRules
                xAxisThickness={0}
                yAxisThickness={0}
                xAxisLabelTextStyle={[styles.axisLabel, { color: c.subtext }]}
                yAxisTextStyle={[styles.axisLabel, { color: c.subtext }]}
                noOfSections={4}
                initialSpacing={14}
                spacing={16}
                width={width - H_PADDING * 2 - 16}
              />
            </View>
          ) : (
            <Text style={[styles.muted, { color: c.subtext }]}>No data yet.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { paddingHorizontal: H_PADDING, paddingTop: 8 },

  header: { alignItems: 'center', marginBottom: 12 },
  headerImage: { width: '100%', height: 170, borderRadius: CARD_RADIUS, marginBottom: 12, resizeMode: 'cover' },
  title: { fontSize: 22, fontWeight: '800' },
  subtitle: { fontSize: 14, marginTop: 4 },

  exportRow: { flexDirection: 'row', gap: 10, paddingHorizontal: H_PADDING, marginBottom: 8 },
  exportBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1 },
  exportText: { fontWeight: '800' },

  card: { borderRadius: CARD_RADIUS, padding: 16, marginTop: 12, borderWidth: 1 },
  cardTitle: { fontSize: 14, fontWeight: '700', marginBottom: 10 },
  bigMoney: { fontSize: 28, fontWeight: '800' },
  cardHint: { fontSize: 12, marginTop: 6 },

  progressTrack: { height: 10, borderRadius: 999, marginTop: 10, overflow: 'hidden' },
  progressFill: { height: 10, borderRadius: 999 },
  banner: { marginTop: 10, padding: 10, borderRadius: 12, borderWidth: 1 },
  bannerTitle: { fontWeight: '800', marginBottom: 2 },

  pieRow: { width: '100%' },
  pieRowSide: { flexDirection: 'row', alignItems: 'center', columnGap: 24, paddingVertical: 4 },
  center: { alignItems: 'center', justifyContent: 'center', flexShrink: 1 },

  legendWrap: { flexShrink: 1, rowGap: 10 },
  legendSide: { marginLeft: 12, paddingLeft: 4, width: Math.min(190, Math.max(130, Math.round(width * 0.38))) },
  legendBelow: { marginTop: 16, width: '100%' },
  legendRow: { flexDirection: 'row', alignItems: 'center', columnGap: 10 },
  swatch: { width: 12, height: 12, borderRadius: 6 },
  legendTexts: { flex: 1 },
  legendLabel: { fontSize: 13, fontWeight: '600' },
  legendValue: { fontSize: 12, marginTop: 2 },

  muted: {},
  axisLabel: { fontSize: 10 },

  centerLabelTop: { textAlign: 'center', fontSize: 12 },
  centerLabelBottom: { textAlign: 'center', fontSize: 16, fontWeight: '800' },
});