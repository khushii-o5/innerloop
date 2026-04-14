import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TextureBackground } from '@/components/TextureBackground';
import { Colors, Fonts } from '@/constants/theme';

export default function ScrollScreen() {
  return (
    <TextureBackground>
      <View style={styles.container}>
        <Text style={styles.title}>WEEKLY SCROLL</Text>
        <Text style={styles.sub}>COMING SOON</Text>
      </View>
    </TextureBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontFamily: Fonts.serif, fontSize: 28, color: Colors.ink },
  sub: { fontFamily: Fonts.mono, fontSize: 13, color: Colors.stampRed, marginTop: 8 },
});
