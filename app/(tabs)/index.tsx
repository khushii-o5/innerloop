import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { TextureBackground } from '@/components/TextureBackground';
import { RitualCard } from '@/components/RitualCard';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { Colors, Fonts } from '@/constants/theme';

export default function HomeScreen() {
  const { username, groupCode, groupId } = useAuth();
  const [crosswordStatus, setCrosswordStatus] = useState<'OPEN' | 'CLOSED' | 'LIVE' | 'COLLECTING' | 'CLUE'>('COLLECTING');
  const [week, setWeek] = useState(1);

  useEffect(() => {
    if (!groupId) return;

    const fetchGroup = async () => {
      const { data } = await supabase.from('groups').select('crossword_status, current_week').eq('id', groupId).single();
      if (data) {
        setCrosswordStatus(data.crossword_status);
        setWeek(data.current_week);
      }
    };
    
    fetchGroup();

    const channel = supabase.channel(`home_group_${groupId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'groups', filter: `id=eq.${groupId}` }, 
        (payload) => {
          setCrosswordStatus(payload.new.crossword_status);
          setWeek(payload.new.current_week);
        }
      ).subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [groupId]);

  return (
    <TextureBackground>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.headerBlock}>
          <Text style={styles.wordmark}>INNERLOOP</Text>
          <View style={styles.weekBadge}>
            <Text style={styles.weekText}>WEEK 0{week} · 2025</Text>
          </View>
        </View>

        <View style={styles.groupInfo}>
          <Text style={styles.groupLabel}>YOUR CIRCLE</Text>
          <Text style={styles.groupName}>
            {groupCode}{' '}
            <Text style={styles.greeting}>(Hi, {username})</Text>
          </Text>
        </View>

        {/* Rituals Stack */}
        <View style={styles.rituals}>
          <RitualCard
            title="The Crossword"
            status={crosswordStatus as any}
            subInfo={crosswordStatus === 'LIVE' ? "Active now! Go solve." : "Awaiting inputs from the circle."}
            submittedCount={crosswordStatus === 'LIVE' ? 6 : 4}
            totalCount={6}
            onPress={() => router.push('/crossword')}
          />

          <RitualCard
            title="This Week's Question"
            status="OPEN"
            subInfo="What was the absolute worst..."
            submittedCount={2}
            totalCount={6}
          />

          <RitualCard
            title="Weekly Scroll"
            status="LIVE"
            subInfo="12 frames dropped so far. Don't forget your photo."
            submittedCount={5}
            totalCount={6}
            onPress={() => router.push('/scroll')}
          />
        </View>
      </ScrollView>
    </TextureBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 64, paddingBottom: 32 },
  headerBlock: { alignItems: 'center', marginBottom: 40 },
  wordmark: {
    fontFamily: Fonts.serif,
    fontSize: 48,
    color: Colors.ink,
    letterSpacing: 6,
    textTransform: 'uppercase',
  },
  weekBadge: {
    marginTop: 8,
    borderBottomWidth: 3,
    borderBottomColor: Colors.saffron,
    paddingBottom: 4,
  },
  weekText: {
    fontFamily: Fonts.mono,
    fontSize: 13,
    color: Colors.ink,
  },
  groupInfo: { marginBottom: 16 },
  groupLabel: {
    fontFamily: Fonts.mono,
    fontSize: 10,
    color: Colors.saffron,
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  groupName: {
    fontFamily: Fonts.sansBold,
    fontSize: 18,
    color: Colors.ink,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  greeting: {
    fontFamily: Fonts.sans,
    fontWeight: '400',
    fontSize: 14,
    opacity: 0.5,
    textTransform: 'lowercase',
  },
  rituals: { marginTop: 8 },
});
