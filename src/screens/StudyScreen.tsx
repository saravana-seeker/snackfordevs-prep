import React, {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSharedValue} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {FlashCard, FlashCardHandle} from '../components/FlashCard';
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

interface HistoryEntry {
  queue: Flashcard[];
  index: number;
  reviewedCount: number;
  missedIds: string[];
  cardId: string;
  wasMasteredBefore: boolean;
}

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
  const [hasFlippedCurrent, setHasFlippedCurrent] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(
    () => getProgress().bookmarkedIds,
  );
  const [reviewedCount, setReviewedCount] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const topCardRef = useRef<FlashCardHandle>(null);
  const dragProgress = useSharedValue(0);

  const currentCard = queue[index];
  const topCardId = currentCard?.id ?? '';

  useLayoutEffect(() => {
    dragProgress.value = 0;
  }, [topCardId, dragProgress]);

  const handleToggleBookmark = () => {
    if (!currentCard) {
      return;
    }
    const updated = toggleBookmark(currentCard.id);
    setBookmarkedIds(updated.bookmarkedIds);
  };

  const finishSession = useCallback(
    (nextReviewedCount: number, nextMissedIds: string[]) => {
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
    },
    [initialCards, navigation, title],
  );

  const handleSwipeStart = useCallback(() => {
    setIsTransitioning(true);
  }, []);

  const advanceDeck = useCallback(
    (direction: 'left' | 'right') => {
      if (!currentCard) {
        setIsTransitioning(false);
        return;
      }

      const prevProgress = getProgress();
      const wasMasteredBefore = prevProgress.masteredIds.includes(
        currentCard.id,
      );

      setHistory(prev => [
        ...prev,
        {
          queue,
          index,
          reviewedCount,
          missedIds,
          cardId: currentCard.id,
          wasMasteredBefore,
        },
      ]);

      const nextReviewed = reviewedCount + 1;
      setReviewedCount(nextReviewed);
      setHasFlippedCurrent(false);
      setIsTransitioning(false);

      if (direction === 'right') {
        markMastered(currentCard.id);
        if (index + 1 >= queue.length) {
          finishSession(nextReviewed, missedIds);
        } else {
          setIndex(prev => prev + 1);
        }
      } else {
        unmarkMastered(currentCard.id);
        const nextMissed = missedIds.includes(currentCard.id)
          ? missedIds
          : [...missedIds, currentCard.id];
        setMissedIds(nextMissed);
        setQueue(prev => [...prev, currentCard]);
        setIndex(prev => prev + 1);
      }
    },
    [currentCard, finishSession, index, missedIds, queue, reviewedCount],
  );

  const handleUndo = () => {
    if (history.length === 0 || isTransitioning) {
      return;
    }
    const last = history[history.length - 1];
    if (last.wasMasteredBefore) {
      markMastered(last.cardId);
    } else {
      unmarkMastered(last.cardId);
    }
    dragProgress.value = 0;
    setHasFlippedCurrent(false);
    setQueue(last.queue);
    setIndex(last.index);
    setReviewedCount(last.reviewedCount);
    setMissedIds(last.missedIds);
    setHistory(prev => prev.slice(0, -1));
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
  const visibleCards = queue.slice(index, index + 3);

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

        <View style={styles.headerRight}>
          <Pressable
            onPress={handleUndo}
            disabled={history.length === 0 || isTransitioning}
            hitSlop={8}
            style={[
              styles.undoPill,
              (history.length === 0 || isTransitioning) &&
                styles.undoPillDisabled,
            ]}>
            <Text
              style={[
                styles.undoText,
                (history.length === 0 || isTransitioning) &&
                  styles.undoTextDisabled,
              ]}>
              Undo
            </Text>
          </Pressable>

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
      </View>

      <View style={styles.cardArea}>
        {visibleCards
          .map((card, stackIndex) => ({card, stackIndex}))
          .reverse()
          .map(({card, stackIndex}) => {
            const isTop = stackIndex === 0;
            return (
              <FlashCard
                key={card.id}
                ref={isTop ? topCardRef : undefined}
                card={card}
                stackIndex={stackIndex}
                dragProgress={dragProgress}
                onFlipChange={isTop ? setHasFlippedCurrent : undefined}
                onSwipeStart={isTop ? handleSwipeStart : undefined}
                onSwipeComplete={advanceDeck}
              />
            );
          })}
      </View>

      <Text style={styles.stackHelperText}>
        Tap to flip • Swipe right (Got It) or left (Review)
      </Text>

      <View style={styles.bottomBar}>
        {!hasFlippedCurrent ? (
          <View style={styles.hintBar}>
            <Text style={styles.hintText}>Tap card to flip</Text>
          </View>
        ) : (
          <View style={styles.actionRow}>
            <Pressable
              disabled={isTransitioning}
              onPress={() => topCardRef.current?.swipeOut('left')}
              style={({pressed}) => [
                styles.actionBtn,
                styles.reviewBtn,
                (pressed || isTransitioning) && styles.btnPressed,
              ]}>
              <Text style={styles.reviewBtnText}>Review Again</Text>
            </Pressable>

            <Pressable
              disabled={isTransitioning}
              onPress={() => topCardRef.current?.swipeOut('right')}
              style={({pressed}) => [
                styles.actionBtn,
                styles.gotItBtn,
                (pressed || isTransitioning) && styles.btnPressed,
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
    gap: spacing.sm,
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  undoPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  undoPillDisabled: {
    opacity: 0.4,
  },
  undoText: {
    ...typography.badge,
    color: colors.textPrimary,
  },
  undoTextDisabled: {
    color: colors.textMuted,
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
    marginTop: spacing.md,
    marginBottom: spacing.xl,
    position: 'relative',
  },
  stackHelperText: {
    ...typography.caption,
    fontSize: 12,
    textAlign: 'center',
    marginBottom: spacing.sm,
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
