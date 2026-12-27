export type RootStackParamList = {
  Home: undefined;
  Study: {
    cardIds: string[];
    title: string;
  };
  Summary: {
    reviewedCount: number;
    masteredCount: number;
    missedCardIds: string[];
    title: string;
  };
};
