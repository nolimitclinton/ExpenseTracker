import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import BottomTabs from './BottomTabs';
import { useAuthStore } from '../store/useAuthStore';
import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { useResolvedTheme } from '../theme';
import { useExpenseStore } from '../store/useExpenseStore';

import BudgetRecurringScreen from '../screens/BudgetRecurringScreen';

const Drawer = createDrawerNavigator();

function CustomDrawerContent(props: any) {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const setThemeMode = useExpenseStore((s) => s.setThemeMode);
  const modeSetting = useExpenseStore((s) => s.settings.themeMode);
  const { palette } = useResolvedTheme();
  
return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1, paddingBottom: 16 }}>
      <View style={[styles.header, { borderColor: palette.border }]}>
        <Image
          source={user?.avatarUri ? { uri: user.avatarUri } : require('../../assets/images/tracker1.jpeg')}
          style={styles.avatar}
        />
        <Text style={[styles.name, { color: palette.text }]}>{user?.name || 'Guest User'}</Text>
        {user?.email ? <Text style={[styles.email, { color: palette.subtext }]}>{user.email}</Text> : null}
      </View>

      <DrawerItemList {...props} />

      {/* Theme switcher */}
      <View style={{ paddingHorizontal: 16, marginTop: 12 }}>
        <Text style={{ fontWeight: '800', marginBottom: 8, color: palette.text }}>Theme</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['light','dark','system'] as const).map((k) => {
            const active = modeSetting === k;
            return (
              <Pressable
                key={k}
                onPress={() => setThemeMode(k)}
                style={{
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  borderRadius: 999,
                  backgroundColor: active ? palette.primary + '22' : '#E5E7EB22',
                  borderWidth: 1,
                  borderColor: active ? palette.primary : palette.border,
                }}
              >
                <Text style={{ color: active ? palette.primary : palette.text, fontWeight: '700', textTransform: 'capitalize' }}>
                  {k}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable onPress={signOut} style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.9 }]}>
        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </DrawerContentScrollView>
  );
}

export default function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(p) => <CustomDrawerContent {...p} />}
      screenOptions={{ headerTitleAlign: 'center' }}
    >
      <Drawer.Screen name="Main" component={BottomTabs} options={{ title: 'Expense Tracker' }} />
      <Drawer.Screen name="Budget & Recurring" component={BudgetRecurringScreen} />

    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', padding: 16, borderBottomWidth: 1, borderColor: '#EEF2F7' },
  avatar: { width: 72, height: 72, borderRadius: 36, marginBottom: 8 },
  name: { fontSize: 16, fontWeight: '800', color: '#111827' },
  email: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  logoutBtn: { marginHorizontal: 16, backgroundColor: '#F3F4F6', borderRadius: 12, alignItems: 'center', paddingVertical: 12, marginTop: 12 },
  logoutText: { color: '#EF4444', fontWeight: '800' },
});