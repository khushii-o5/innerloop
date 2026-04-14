import { supabase } from './supabase';
import clg from 'crossword-layout-generator';

export async function generateAndSaveCrossword(groupId: string, weekNum: number = 1) {
  // 1. Fetch all words and clues for the group this week
  const { data: wordsData, error: wordsErr } = await supabase
    .from('weekly_words')
    .select('id, word, user_id, users(username)')
    .eq('group_id', groupId)
    .eq('week_num', weekNum);

  if (wordsErr) throw wordsErr;

  const { data: cluesData, error: cluesErr } = await supabase
    .from('weekly_clues')
    .select('word_id, clue_text, user_id, users(username)')
    .in('user_id', wordsData.map(w => w.user_id));

  if (cluesErr) throw cluesErr;

  if (!wordsData || wordsData.length < 2) {
    throw new Error("Not enough words to generate crossword");
  }

  // 2. Format input for generator
  // Generator expects format: [{ answer: "WORD", clue: "Clue string" }, ...]
  const inputJson = wordsData.map(w => {
    const clueEntry = cluesData?.find(c => c.word_id === w.id);
    return {
      answer: w.word.replace(/\s+/g, '').toUpperCase(),
      clue: clueEntry ? clueEntry.clue_text : 'No clue provided',
      userId: w.user_id,
      username: (w.users as any)?.username // track who submitted what for the UI
    };
  });

  // 3. Run algorithm
  const layout = clg.generateLayout(inputJson);

  // Layout object contains rows, cols, and the result array
  const formattedLayout = {
    rows: layout.rows,
    cols: layout.cols,
    table: layout.table, // 2D array representing grid
    result: layout.result // array of objects with orientation, startx, starty, etc
  };

  // 4. Save back to Supabase
  const { error: insertErr } = await supabase
    .from('crosswords')
    .upsert({
      group_id: groupId,
      week_num: weekNum,
      grid_data: formattedLayout
    }, { onConflict: 'group_id,week_num' });

  if (insertErr) throw insertErr;

  // 5. Update group status
  await supabase
    .from('groups')
    .update({ crossword_status: 'LIVE' })
    .eq('id', groupId);

  return formattedLayout;
}
