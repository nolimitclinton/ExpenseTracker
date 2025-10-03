import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Image, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuthStore } from '../../store/useAuthStore';

export default function SignupScreen({ navigation }: any) {
  const signUp = useAuthStore((s) => s.signUp);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  const onSignup = () => {
    if (!email.trim() || !name.trim()) return;
    signUp({ email: email.trim(), name: name.trim() });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.container}>
          <Image source={require('../../../assets/images/christmas.png')} style={styles.image} />
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Start tracking your expenses</Text>

          <Text style={styles.label}>Name</Text>
          <TextInput style={styles.input} placeholder="Jane Doe" value={name} onChangeText={setName} />

          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} placeholder="jane@example.com" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />

          <Pressable onPress={onSignup} style={({ pressed }) => [styles.btn, pressed && { opacity: 0.9 }]}>
            <Text style={styles.btnText}>Sign Up</Text>
          </Pressable>

          <Pressable onPress={() => navigation.navigate('Login')} style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.8 }]}>
            <Text style={styles.linkText}>Have an account? Log in</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F9FC' },
  container: { flex: 1, padding: 16 },
  image: { width: '100%', height: 140, borderRadius: 16, marginBottom: 16, resizeMode: 'cover' },
  title: { fontSize: 22, fontWeight: '800', color: '#0F1419' },
  subtitle: { fontSize: 14, color: '#6B7280', marginTop: 4, marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginTop: 12, marginBottom: 6 },
  input: { backgroundColor: '#FFFFFF', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 12, borderWidth: 1, borderColor: '#E5E7EB' },
  btn: { backgroundColor: '#2563EB', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
  btnText: { color: '#fff', fontWeight: '800' },
  linkBtn: { alignItems: 'center', marginTop: 12 },
  linkText: { color: '#2563EB', fontWeight: '700' },
});