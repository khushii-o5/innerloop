import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from '../constants/theme';

interface TextureBackgroundProps {
  children: React.ReactNode;
  variant?: 'cream' | 'paper-dark';
}

export const TextureBackground = ({
  children,
  variant = 'cream',
}: TextureBackgroundProps) => {
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: variant === 'cream' ? Colors.cream : Colors.paperDark },
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
