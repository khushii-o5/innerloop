declare module 'crossword-layout-generator' {
  export function generateLayout(words: Array<{ answer: string, clue: string, [key: string]: any }>): {
    rows: number;
    cols: number;
    table: any[][];
    result: any[];
  }
}
