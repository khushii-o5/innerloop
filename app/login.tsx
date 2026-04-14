import React, { useState } from 'react';
import { View, Text, TextInput, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { TextureBackground } from '../components/TextureBackground';
import { BrutalistButton } from '../components/BrutalistButton';
import { useAuth } from '../context/AuthContext';
import { Colors, Fonts } from '../constants/theme';

export default function LoginScreen() {
  const [usernameInput, setUsernameInput] = useState('');
  const [groupIdInput, setGroupIdInput] = useState('');
  const { login } = useAuth();

  const handleJoin = async () => {
    if (!usernameInput.trim()) return;

    let targetCode = groupIdInput.trim().toUpperCase();
    if (!targetCode) {
      targetCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    await login(usernameInput.trim(), targetCode);

    router.replace('/(tabs)');
  };

  return (
    <TextureBackground variant="cream">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboard}
      >
        <View style={styles.logoBlock}>
          <Text style={styles.logo}>INNERLOOP</Text>
          <Text style={styles.tagline}>PRIVATE RITUALS</Text>
        </View>

        <View style={styles.card}>
          {/* Decorative stamp corners */}
          <View style={[styles.corner, { top: 8, left: 8, borderTopWidth: 1, borderLeftWidth: 1 }]} />
          <View style={[styles.corner, { top: 8, right: 8, borderTopWidth: 1, borderRightWidth: 1 }]} />
          <View style={[styles.corner, { bottom: 8, left: 8, borderBottomWidth: 1, borderLeftWidth: 1 }]} />
          <View style={[styles.corner, { bottom: 8, right: 8, borderBottomWidth: 1, borderRightWidth: 1 }]} />

          <Text style={styles.cardTitle}>JOIN THE CIRCLE</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>YOUR NAME</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Rahul"
              placeholderTextColor="rgba(26,18,8,0.4)"
              value={usernameInput}
              onChangeText={setUsernameInput}
              autoCorrect={false}
            />
          </View>

          <View style={[styles.fieldGroup, { marginBottom: 32 }]}>
            <Text style={styles.label}>GROUP CODE</Text>
            <TextInput
              style={styles.input}
              placeholder="Leave empty to create"
              placeholderTextColor="rgba(26,18,8,0.4)"
              value={groupIdInput}
              onChangeText={setGroupIdInput}
              autoCapitalize="characters"
              maxLength={6}
            />
          </View>

          <BrutalistButton
            title={groupIdInput.trim() ? 'JOIN GROUP' : 'CREATE GROUP'}
            onPress={handleJoin}
            bgColor={Colors.bottleGreen}
          />
        </View>
      </KeyboardAvoidingView>
    </TextureBackground>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  logoBlock: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logo: {
    fontFamily: Fonts.serif,
    fontSize: 48,
    color: Colors.ink,
    textAlign: 'center',
    letterSpacing: 4,
    marginBottom: 8,
  },
  tagline: {
    fontFamily: Fonts.mono,
    fontSize: 13,
    color: Colors.saffron,
    textAlign: 'center',
    letterSpacing: 4,
    textDecorationLine: 'underline',
  },
  card: {
    backgroundColor: Colors.paperDark,
    borderWidth: 3,
    borderColor: Colors.ink,
    padding: 24,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderColor: Colors.ink,
  },
  cardTitle: {
    fontFamily: Fonts.serif,
    fontSize: 24,
    color: Colors.ink,
    textAlign: 'center',
    marginBottom: 24,
  },
  fieldGroup: {
    marginBottom: 24,
  },
  label: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: Colors.ink,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.chalk,
    borderWidth: 3,
    borderColor: Colors.ink,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontFamily: Fonts.mono,
    fontSize: 18,
    color: Colors.ink,
  },
});
