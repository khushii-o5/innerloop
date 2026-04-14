import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Colors, Fonts } from '../constants/theme';

interface RitualCardProps {
  title: string;
  status: 'OPEN' | 'CLOSED' | 'LIVE' | 'COLLECTING';
  subInfo: string;
  submittedCount: number;
  totalCount: number;
  onPress?: () => void;
}

export const RitualCard = ({
  title,
  status,
  subInfo,
  submittedCount,
  totalCount,
  onPress,
}: RitualCardProps) => {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      {/* Corner decorations */}
      <View style={[styles.corner, styles.topLeft]} />
      <View style={[styles.corner, styles.topRight]} />
      <View style={[styles.corner, styles.bottomLeft]} />
      <View style={[styles.corner, styles.bottomRight]} />

      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{status}</Text>
        </View>
      </View>

      <Text style={styles.subInfo}>{subInfo}</Text>

      <View style={styles.progressRow}>
        <View style={styles.dots}>
          {Array.from({ length: totalCount }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i < submittedCount ? styles.dotFilled : styles.dotEmpty,
              ]}
            />
          ))}
        </View>
        <Text style={styles.progressText}>
          {submittedCount}/{totalCount} IN THE LOOP
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.paperDark,
    borderWidth: 3,
    borderColor: Colors.ink,
    padding: 16,
    marginBottom: 24,
    position: 'relative',
    shadowColor: Colors.ink,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 4,
  },
  corner: {
    position: 'absolute',
    width: 8,
    height: 8,
    opacity: 0.3,
  },
  topLeft: { top: 4, left: 4, borderTopWidth: 1, borderLeftWidth: 1, borderColor: Colors.ink },
  topRight: { top: 4, right: 4, borderTopWidth: 1, borderRightWidth: 1, borderColor: Colors.ink },
  bottomLeft: { bottom: 4, left: 4, borderBottomWidth: 1, borderLeftWidth: 1, borderColor: Colors.ink },
  bottomRight: { bottom: 4, right: 4, borderBottomWidth: 1, borderRightWidth: 1, borderColor: Colors.ink },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  title: {
    fontFamily: Fonts.serif,
    fontSize: 28,
    color: Colors.ink,
    flex: 1,
    paddingRight: 8,
  },
  badge: {
    borderWidth: 2,
    borderColor: Colors.ink,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: Colors.cream,
    transform: [{ rotate: '-2deg' }],
    shadowColor: Colors.ink,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  badgeText: {
    fontFamily: Fonts.mono,
    fontSize: 10,
    color: Colors.ink,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  subInfo: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.ink,
    marginBottom: 16,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.ink,
    borderStyle: 'dashed',
  },
  dots: {
    flexDirection: 'row',
    marginRight: 12,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.ink,
    marginRight: 4,
  },
  dotFilled: { backgroundColor: Colors.saffron },
  dotEmpty: { backgroundColor: 'transparent' },
  progressText: {
    fontFamily: Fonts.mono,
    fontSize: 10,
    color: Colors.ink,
    textTransform: 'uppercase',
    opacity: 0.7,
  },
});
