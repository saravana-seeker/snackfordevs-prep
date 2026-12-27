import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {FlashCard} from '../components/FlashCard';
import {getCardById} from '../data';
import {Flashcard} from '../data/types';
import {
  getProgress,
  markMastered,
  recordStudySession,
  toggleBookmark,
  unmarkMastered,
} from '../storage/progressStore';
import {colors, radii, spacing, typography} from '../theme/tokens';
import {RootStackParamList} from './types';

type Props = NativeStackScreenProps<RootStackParamList, 'Study'>;

export function StudyScreen({navigation, route}: Props): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const {cardIds, title} = route.params;

  const initialCards = useMemo(
    () =>
      cardIds
        .map(id => getCardById(id))
        .filter((card): card is Flashcard => card !== undefined),
    [cardIds],
  );

  const [queue, setQueue] = useState<Flashcard[]>(initialCards);
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(
    () => getProgress().bookmarkedIds,
  );
  const [reviewedCount, setReviewedCount] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);

  const currentCard = queue[index];

  const handleToggleBookmark = () => {
    if (!currentCard) {
      return;
    }
    const updated = toggleBookmark(currentCard.id);
    setBookmarkedIds(updated.bookmarkedIds);
  };

  const finishSession = (
    nextReviewedCount: number,
    nextMissedIds: string[],
  ) => {
    recordStudySession();
    const missedSet = new Set(nextMissedIds);
    const masteredInSession = initialCards.filter(
      c => !missedSet.has(c.id),
    ).length;

    navigation.replace('Summary', {
      reviewedCount: nextReviewedCount,
      masteredCount: masteredInSession,
      missedCardIds: nextMissedIds,
      title,
    });
  };

  const handleGotIt = () => {
    if (!currentCard) {
      return;
    }
    markMastered(currentCard.id);
    const nextReviewed = reviewedCount + 1;
    setReviewedCount(nextReviewed);
    setIsFlipped(false);

    if (index + 1 >= queue.length) {
      finishSession(nextReviewed, missedIds);
    } else {
      setIndex(prev => prev + 1);
    }
  };

  const handleReviewAgain = () => {
    if (!currentCard) {
      return;
    }
    unmarkMastered(currentCard.id);
    const nextReviewed = reviewedCount + 1;
    const nextMissed = missedIds.includes(currentCard.id)
      ? missedIds
      : [...missedIds, currentCard.id];
    setReviewedCount(nextReviewed);
    setMissedIds(nextMissed);
    setIsFlipped(false);
    setQueue(prev => [...prev, currentCard]);
    setIndex(prev => prev + 1);
  };

  if (!currentCard) {
    return (
      <View
        style={[
          styles.screen,
          styles.emptyWrap,
          {paddingTop: insets.top, paddingBottom: insets.bottom},
        ]}>
        <Text style={styles.emptyText}>No cards in this session.</Text>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backFallbackBtn}>
          <Text style={styles.backFallbackText}>← Back</Text>
        </Pressable>
      </View>
    );
  }

  const isBookmarked = bookmarkedIds.includes(currentCard.id);

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + spacing.sm,
          paddingBottom: insets.bottom + spacing.lg,
        },
      ]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={10}
          style={styles.iconBtn}>
          <Text style={styles.iconText}>←</Text>
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.deckTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.counterText}>
            {index + 1} / {queue.length}
          </Text>
        </View>

        <Pressable
          onPress={handleToggleBookmark}
          hitSlop={10}
          style={styles.iconBtn}>
          <Text
            style={[
              styles.bookmarkText,
              isBookmarked && styles.bookmarkActive,
            ]}>
            {isBookmarked ? '★' : '☆'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.cardArea}>
        <FlashCard
          card={currentCard}
          isFlipped={isFlipped}
          onFlipChange={setIsFlipped}
        />
      </View>

      <View style={styles.bottomBar}>
        {!isFlipped ? (
          <View style={styles.hintBar}>
            <Text style={styles.hintText}>Tap card to flip</Text>
          </View>
        ) : (
          <View style={styles.actionRow}>
            <Pressable
              onPress={handleReviewAgain}
              style={({pressed}) => [
                styles.actionBtn,
                styles.reviewBtn,
                pressed && styles.btnPressed,
              ]}>
              <Text style={styles.reviewBtnText}>Review Again</Text>
            </Pressable>

            <Pressable
              onPress={handleGotIt}
              style={({pressed}) => [
                styles.actionBtn,
                styles.gotItBtn,
                pressed && styles.btnPressed,
              ]}>
              <Text style={styles.gotItBtnText}>Got It</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.button,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 20,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  deckTitle: {
    ...typography.bodyBold,
    fontSize: 15,
  },
  counterText: {
    ...typography.caption,
  },
  bookmarkText: {
    fontSize: 20,
    color: colors.textMuted,
  },
  bookmarkActive: {
    color: colors.status.review,
  },
  cardArea: {
    flex: 1,
    marginVertical: spacing.md,
  },
  bottomBar: {
    minHeight: 56,
    justifyContent: 'center',
  },
  hintBar: {
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  hintText: {
    ...typography.caption,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPressed: {
    opacity: 0.85,
  },
  reviewBtn: {
    backgroundColor: colors.status.reviewSoft,
    borderWidth: 1,
    borderColor: colors.status.review,
  },
  reviewBtnText: {
    ...typography.bodyBold,
    color: colors.categories.js.text,
  },
  gotItBtn: {
    backgroundColor: colors.status.mastered,
  },
  gotItBtnText: {
    ...typography.bodyBold,
    color: colors.white,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  emptyText: {
    ...typography.body,
  },
  backFallbackBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.border,
  },
  backFallbackText: {
    ...typography.bodyBold,
  },
});
