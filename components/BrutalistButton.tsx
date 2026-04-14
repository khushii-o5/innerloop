import React, { useState } from 'react';
import { Pressable, Text, View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Colors, Fonts } from '../constants/theme';

interface BrutalistButtonProps {
  onPress: () => void;
  title: string;
  bgColor?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
  fullWidth?: boolean;
}

export const BrutalistButton = ({
  onPress,
  title,
  bgColor = Colors.saffron,
  textColor = Colors.cream,
  fullWidth = true,
  style,
}: BrutalistButtonProps) => {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[fullWidth ? styles.fullWidth : styles.selfStart, style]}
    >
      <View
        style={[
          styles.inner,
          {
            backgroundColor: bgColor,
            transform: pressed
              ? [{ translateX: 2 }, { translateY: 2 }]
              : [{ translateX: 0 }, { translateY: 0 }],
            shadowColor: Colors.ink,
            shadowOffset: pressed ? { width: 2, height: 2 } : { width: 4, height: 4 },
            shadowOpacity: 1,
            shadowRadius: 0,
            elevation: pressed ? 2 : 4,
          },
        ]}
      >
        <Text style={[styles.label, { color: textColor }]}>{title}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  fullWidth: { width: '100%' },
  selfStart: { alignSelf: 'flex-start' },
  inner: {
    height: 56,
    paddingHorizontal: 24,
    borderWidth: 3,
    borderColor: Colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: Fonts.serif,
    fontSize: 22,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
});
