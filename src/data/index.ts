import {JS_QUESTIONS} from './jsQuestions';
import {REACT_QUESTIONS} from './reactQuestions';
import {RN_QUESTIONS} from './rnQuestions';
import {CategoryId, Flashcard} from './types';

export const ALL_CARDS: Flashcard[] = [
  ...JS_QUESTIONS,
  ...REACT_QUESTIONS,
  ...RN_QUESTIONS,
];

export const CATEGORY_ORDER: CategoryId[] = ['js', 'react', 'rn'];

export function getCardsByCategory(category: CategoryId): Flashcard[] {
  return ALL_CARDS.filter(card => card.category === category);
}

export function getCardById(id: string): Flashcard | undefined {
  return ALL_CARDS.find(card => card.id === id);
}
