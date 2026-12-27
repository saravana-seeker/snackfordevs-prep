export type CategoryId = 'js' | 'react' | 'rn';

export type Difficulty = 'Core' | 'SDE-2';

export interface Flashcard {
  id: string;
  category: CategoryId;
  difficulty: Difficulty;
  topic: string;
  question: string;
  quickPitch: string;
  keyPoints: string[];
  followUpTrap: string;
  codeSnippet?: string;
}
