import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, KeyboardAvoidingView, Platform, StyleSheet, ActivityIndicator } from 'react-native';
import { TextureBackground } from '@/components/TextureBackground';
import { BrutalistButton } from '@/components/BrutalistButton';
import { Colors, Fonts } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { generateAndSaveCrossword } from '@/lib/crossword';
import { v4 as uuidv4 } from 'uuid';

type Phase = 'word' | 'locked' | 'clue' | 'solving' | 'loading';

export default function CrosswordFlowScreen() {
  const { userId, groupId } = useAuth();
  const [phase, setPhase] = useState<Phase>('loading');
  const [word, setWord] = useState('');
  const [clue, setClue] = useState('');
  const [assignedWord, setAssignedWord] = useState<{ id: string, word: string } | null>(null);
  const [weekNum, setWeekNum] = useState(1);
  const [gridData, setGridData] = useState<any>(null);
  
  const maxLength = 12;

  useEffect(() => {
    if (!groupId || !userId) return;

    fetchState();

    // Subscribe to group status changes
    const channel = supabase.channel(`group_${groupId}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'groups',
        filter: `id=eq.${groupId}`
      }, () => {
        fetchState();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [groupId, userId]);

  const fetchState = async () => {
    // 1. Get Group Status
    const { data: groupData } = await supabase
      .from('groups')
      .select('crossword_status, current_week')
      .eq('id', groupId)
      .single();

    if (!groupData) return;
    setWeekNum(groupData.current_week);
    const status = groupData.crossword_status;

    // 2. Determine User's local phase
    if (status === 'COLLECTING') {
      const { data: wordData } = await supabase
        .from('weekly_words')
        .select('*')
        .eq('group_id', groupId)
        .eq('user_id', userId)
        .eq('week_num', groupData.current_week)
        .single();
      
      if (wordData) {
        setPhase('locked');
      } else {
        setPhase('word');
      }

    } else if (status === 'CLUE') {
      // Find the word this user submitted
      const { data: myWordData } = await supabase
        .from('weekly_words')
        .select('id, word')
        .eq('group_id', groupId)
        .eq('user_id', userId)
        .eq('week_num', groupData.current_week)
        .single();
      
      if (myWordData) {
        setAssignedWord(myWordData);
        // Did they submit a clue?
        const { data: clueData } = await supabase
          .from('weekly_clues')
          .select('*')
          .eq('word_id', myWordData.id)
          .single();

        if (clueData) {
          setPhase('locked');
        } else {
          setPhase('clue');
        }
      } else {
        // They didn't submit a word, so they are locked out of clues this week
        setPhase('locked');
      }
    } else if (status === 'LIVE') {
      // Fetch Layout
      const { data: cwData } = await supabase
        .from('crosswords')
        .select('grid_data')
        .eq('group_id', groupId)
        .eq('week_num', groupData.current_week)
        .single();
        
      if (cwData) {
        setGridData(cwData.grid_data);
      }
      setPhase('solving');
    }
  };

  const submitWord = async () => {
    if (word.length < 3) return;
    await supabase.from('weekly_words').insert({
      group_id: groupId,
      user_id: userId,
      week_num: weekNum,
      word: word.toUpperCase()
    });
    fetchState();
  };

  const submitClue = async () => {
    if (clue.length < 5 || !assignedWord) return;
    await supabase.from('weekly_clues').insert({
      word_id: assignedWord.id,
      user_id: userId,
      clue_text: clue
    });
    fetchState();
  };

  // ── DEV TOOLS ──
  const mockFriend = async () => {
    const fakeUserId = uuidv4();
    await supabase.from('users').upsert({ id: fakeUserId, username: 'Mock Friend', current_group_id: groupId });
    const { data: wordData } = await supabase.from('weekly_words').insert({ group_id: groupId, user_id: fakeUserId, week_num: weekNum, word: 'MOCKING' }).select().single();
    if (wordData) {
      await supabase.from('weekly_clues').insert({ word_id: wordData.id, user_id: fakeUserId, clue_text: 'A fake word injected by the developer' });
    }
    alert("Mock friend injected with word 'MOCKING' and their clue.");
    fetchState();
  };

  const advancePhase = async (targetState: string) => {
    if (targetState === 'LIVE') {
      try {
        await generateAndSaveCrossword(groupId!, weekNum);
      } catch (err) {
        alert("Need at least 2 words with clues to generate a crossword layout.");
        return;
      }
    } else {
      await supabase.from('groups').update({ crossword_status: targetState }).eq('id', groupId);
    }
    fetchState();
  };


  if (phase === 'loading') {
    return (
      <TextureBackground>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={Colors.ink} />
        </View>
      </TextureBackground>
    );
  }

  // ── CLUE PHASE ──
  if (phase === 'clue') {
    return (
      <TextureBackground>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.kav}>
          <Text style={styles.subheading}>EVERYONE'S IN.</Text>
          <Text style={styles.heading}>Now write your clue.</Text>

          <View style={styles.ticketCard}>
            <Text style={styles.ticketLabel}>YOUR WORD</Text>
            <Text style={styles.ticketWord}>{assignedWord?.word || 'NOSTALGIA'}</Text>
          </View>

          <View style={styles.clueInputWrap}>
            <TextInput
              style={styles.clueInput}
              placeholder="make it hard but not impossible yaar..."
              placeholderTextColor="rgba(26,18,8,0.4)"
              multiline
              maxLength={120}
              value={clue}
              onChangeText={setClue}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>{120 - clue.length} CHRS LEFT</Text>
          </View>

          <View style={styles.tagRow}>
            <View style={[styles.tag, { transform: [{ rotate: '-2deg' }] }]}>
              <Text style={styles.tagText}>TOO EASY = BORING</Text>
            </View>
            <View style={[styles.tag, { transform: [{ rotate: '1deg' }] }]}>
              <Text style={styles.tagText}>JUST RIGHT = LEGEND</Text>
            </View>
          </View>

          <View style={{ flex: 1 }} />
          <BrutalistButton title="SEAL THE CLUE" onPress={submitClue} bgColor={Colors.vermillion} />
        </KeyboardAvoidingView>
      </TextureBackground>
    );
  }

  // ── SOLVING PHASE ──
  if (phase === 'solving') {
    return (
      <TextureBackground>
        <View style={styles.solvingContainer}>
          <View style={styles.solvingHeader}>
            <Text style={styles.subheading}>WEEK 04</Text>
            <Text style={[styles.timer]}>LIVE</Text>
          </View>
          <Text style={styles.heading}>THE CROSSWORD</Text>

          {/* Real Grid Implementation (Simplistic mock renderer) */}
           <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            {gridData && gridData.table ? (
              <View style={{ flexDirection: 'column' }}>
                {gridData.table.map((row: any[], rIndex: number) => (
                  <View key={`r-${rIndex}`} style={{ flexDirection: 'row' }}>
                    {row.map((cell, cIndex) => {
                      const isEmpty = cell === '-' || !cell;
                      const isFilled = !isEmpty;
                      return (
                         <View
                          key={`c-${cIndex}`}
                          style={[
                            styles.gridCell,
                            !isFilled && { backgroundColor: Colors.ink, borderColor: Colors.ink },
                          ]}
                        >
                          {isFilled && <Text style={styles.cellLetter}>{cell}</Text>}
                        </View>
                      );
                    })}
                  </View>
                ))}
              </View>
            ) : (
               <Text>No Grid Data Available.</Text>
            )}
           </View>

           <BrutalistButton 
              title="DEV: RESET WEEK" 
              onPress={() => advancePhase('COLLECTING')} 
              bgColor={Colors.cream} 
              textColor={Colors.ink}
              style={{ position: 'absolute', bottom: 40, alignSelf: 'center' }} 
            />
        </View>
      </TextureBackground>
    );
  }

  // ── LOCKED PHASE ──
  if (phase === 'locked') {
    return (
      <TextureBackground>
        <View style={styles.lockedContainer}>
          <View style={styles.sealCircle}>
            <Text style={styles.sealText}>LOCKED</Text>
            <Text style={styles.sealText}>IN.</Text>
          </View>
          <Text style={styles.subheading}>WAITING ON OTHERS</Text>

          <View style={{ marginTop: 60, alignItems: 'center' }}>
            <Text style={{ fontFamily: Fonts.mono, fontSize: 10, opacity: 0.5, marginBottom: 12 }}>DEV CONTROLS</Text>
            <BrutalistButton
              title="DEV: INJECT MOCK FRIEND"
              onPress={mockFriend}
              bgColor={Colors.skyFaded}
              textColor={Colors.ink}
              style={{ marginBottom: 12 }}
            />
            <BrutalistButton
              title="DEV: SKIP TO CLUES"
              onPress={() => advancePhase('CLUE')}
              bgColor={Colors.chalk}
              textColor={Colors.ink}
              style={{ marginBottom: 12 }}
            />
             <BrutalistButton
              title="DEV: SKIP TO LIVE"
              onPress={() => advancePhase('LIVE')}
              bgColor={Colors.chalk}
              textColor={Colors.ink}
            />
          </View>
        </View>
      </TextureBackground>
    );
  }

  // ── WORD SUBMISSION PHASE ──
  return (
    <TextureBackground>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.kav}>
        <Text style={styles.heading}>What's your word this week?</Text>

        <View style={styles.typewriterCard}>
          <TextInput
            style={styles.typewriterInput}
            placeholder="TYPE HERE"
            placeholderTextColor="rgba(26,18,8,0.2)"
            maxLength={maxLength}
            value={word}
            onChangeText={(text) => setWord(text.replace(/[^a-zA-Z]/g, '').toUpperCase())}
            autoCapitalize="characters"
          />
          {/* Dot counter */}
          <View style={styles.dotRow}>
            {Array.from({ length: maxLength }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dotSmall,
                  i < word.length ? { backgroundColor: Colors.ink } : { borderWidth: 1, borderColor: Colors.ink, opacity: 0.3 },
                ]}
              />
            ))}
          </View>
          <Text style={styles.thinkHard}>THINK HARD</Text>
        </View>

        <View style={{ flex: 1 }} />
        <BrutalistButton title="DROP YOUR WORD" onPress={submitWord} bgColor={Colors.bottleGreen} />
      </KeyboardAvoidingView>
    </TextureBackground>
  );
}

const styles = StyleSheet.create({
  kav: { flex: 1, paddingHorizontal: 24, paddingTop: 64, paddingBottom: 32 },
  heading: {
    fontFamily: Fonts.serif,
    fontSize: 32,
    color: Colors.ink,
    textAlign: 'center',
    textTransform: 'uppercase',
    marginBottom: 24,
    lineHeight: 40,
  },
  subheading: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: Colors.ink,
    textTransform: 'uppercase',
    letterSpacing: 3,
    textAlign: 'center',
    marginTop: 24,
    marginBottom: 4,
  },
  // Word phase
  typewriterCard: {
    backgroundColor: Colors.cream,
    borderWidth: 3,
    borderColor: Colors.ink,
    padding: 32,
    marginHorizontal: 8,
    shadowColor: Colors.ink,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    position: 'relative',
  },
  typewriterInput: {
    fontFamily: Fonts.mono,
    fontSize: 28,
    color: Colors.ink,
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 6,
    borderBottomWidth: 3,
    borderBottomColor: Colors.ink,
    paddingBottom: 8,
  },
  dotRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  dotSmall: { width: 8, height: 8, borderRadius: 4, marginHorizontal: 3 },
  thinkHard: {
    position: 'absolute',
    bottom: -24,
    right: -8,
    fontFamily: Fonts.mono,
    fontSize: 10,
    color: Colors.stampRed,
    opacity: 0.7,
    transform: [{ rotate: '-4deg' }],
    borderWidth: 1,
    borderColor: Colors.stampRed,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  // Locked phase
  lockedContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  sealCircle: {
    width: 192,
    height: 192,
    borderRadius: 96,
    borderWidth: 4,
    borderColor: Colors.stampRed,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    transform: [{ rotate: '-5deg' }],
  },
  sealText: { fontFamily: Fonts.serif, fontSize: 28, color: Colors.stampRed, textTransform: 'uppercase' },
  // Clue phase
  ticketCard: {
    backgroundColor: Colors.turmeric,
    padding: 24,
    borderWidth: 3,
    borderColor: Colors.ink,
    borderStyle: 'dashed',
    marginBottom: 24,
  },
  ticketLabel: {
    fontFamily: Fonts.mono,
    fontSize: 10,
    textTransform: 'uppercase',
    opacity: 0.6,
    textAlign: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.ink,
    paddingBottom: 8,
  },
  ticketWord: {
    fontFamily: Fonts.serif,
    fontSize: 40,
    color: Colors.ink,
    textAlign: 'center',
    letterSpacing: 6,
  },
  clueInputWrap: { marginBottom: 16 },
  clueInput: {
    backgroundColor: Colors.chalk,
    borderWidth: 3,
    borderColor: Colors.ink,
    padding: 16,
    fontFamily: Fonts.mono,
    fontSize: 16,
    color: Colors.ink,
    minHeight: 120,
  },
  charCount: {
    fontFamily: Fonts.mono,
    color: Colors.ink,
    opacity: 0.6,
    marginTop: 8,
    textAlign: 'right',
  },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 32 },
  tag: {
    borderWidth: 1,
    borderColor: Colors.stampRed,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: { fontFamily: Fonts.mono, fontSize: 9, color: Colors.stampRed },
  // Solving phase
  solvingContainer: { flex: 1, paddingTop: 64 },
  solvingHeader: {
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  timer: { fontFamily: Fonts.mono, fontSize: 18, color: Colors.stampRed },
  gridCell: {
    width: 32,
    height: 32,
    borderWidth: 2,
    borderColor: Colors.ink,
    backgroundColor: Colors.cream,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: -2,
    marginBottom: -2,
  },
  cellNum: { position: 'absolute', top: 2, left: 4, fontFamily: Fonts.mono, fontSize: 8 },
  cellLetter: { fontFamily: Fonts.mono, fontSize: 18 },
});
