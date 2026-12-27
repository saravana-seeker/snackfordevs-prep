import React, {useCallback, useMemo, useState} from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {DeckCard} from '../components/DeckCard';
import {ALL_CARDS, CATEGORY_ORDER, getCardsByCategory} from '../data';
import {CategoryId, Flashcard} from '../data/types';
import {
  getProgress,
  ProgressState,
  resetProgress,
} from '../storage/progressStore';
import {colors, radii, spacing, typography} from '../theme/tokens';
import {RootStackParamList} from './types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

type FilterMode = 'all' | 'review' | 'bookmarked';

const FILTERS: {id: FilterMode; label: string}[] = [
  {id: 'all', label: 'All'},
  {id: 'review', label: 'Needs Review'},
  {id: 'bookmarked', label: 'Bookmarked'},
];

function shufflePick(cards: Flashcard[], count: number): Flashcard[] {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export function HomeScreen({navigation}: Props): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const [progress, setProgress] = useState<ProgressState>(() => getProgress());
  const [filter, setFilter] = useState<FilterMode>('all');

  useFocusEffect(
    useCallback(() => {
      setProgress(getProgress());
    }, []),
  );

  const masteredSet = useMemo(
    () => new Set(progress.masteredIds),
    [progress.masteredIds],
  );
  const bookmarkedSet = useMemo(
    () => new Set(progress.bookmarkedIds),
    [progress.bookmarkedIds],
  );

  const totalCards = ALL_CARDS.length;
  const totalMastered = progress.masteredIds.length;
  const overallPct =
    totalCards > 0 ? Math.round((totalMastered / totalCards) * 100) : 0;

  const filterCards = useCallback(
    (cards: Flashcard[]): Flashcard[] => {
      if (filter === 'review') {
        return cards.filter(c => !masteredSet.has(c.id));
      }
      if (filter === 'bookmarked') {
        return cards.filter(c => bookmarkedSet.has(c.id));
      }
      return cards;
    },
    [bookmarkedSet, filter, masteredSet],
  );

  const deckData = useMemo(() => {
    return CATEGORY_ORDER.map((category: CategoryId) => {
      const categoryCards = getCardsByCategory(category);
      const filtered = filterCards(categoryCards);
      const masteredCount = categoryCards.filter(c =>
        masteredSet.has(c.id),
      ).length;
      return {
        category,
        filtered,
        totalCount: categoryCards.length,
        masteredCount,
      };
    });
  }, [filterCards, masteredSet]);

  const totalMatching = useMemo(
    () => deckData.reduce((sum, d) => sum + d.filtered.length, 0),
    [deckData],
  );

  const handleQuickDrill = () => {
    const unmastered = ALL_CARDS.filter(c => !masteredSet.has(c.id));
    const pool = unmastered.length > 0 ? unmastered : ALL_CARDS;
    const picked = shufflePick(pool, 5);
    navigation.navigate('Study', {
      cardIds: picked.map(c => c.id),
      title: 'Quick 5-Card Drill',
    });
  };

  const handleOpenDeck = (category: CategoryId, cards: Flashcard[]) => {
    if (cards.length === 0) {
      return;
    }
    navigation.navigate('Study', {
      cardIds: cards.map(c => c.id),
      title: colors.categories[category].label,
    });
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Progress',
      'Clear all mastered cards, bookmarks, and your daily streak?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setProgress(resetProgress());
          },
        },
      ],
    );
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.xxl,
        },
      ]}
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>SnackForDevs Prep</Text>
        <Text style={styles.subtitle}>SDE-2 Frontend & Mobile Interview Prep</Text>
      </View>

      <View style={styles.masteryCard}>
        <View style={styles.masteryTop}>
          <View>
            <Text style={styles.masteryLabel}>OVERALL MASTERY</Text>
            <Text style={styles.masteryCount}>
              {totalMastered} / {totalCards} Mastered
            </Text>
          </View>
          <View style={styles.streakBadge}>
            <Text style={styles.streakText}>
              {progress.dailyStreak}d Streak
            </Text>
          </View>
        </View>

        <View style={styles.track}>
          <View style={[styles.fill, {width: `${overallPct}%`}]} />
        </View>

        <Pressable
          onPress={handleQuickDrill}
          style={({pressed}) => [
            styles.ctaButton,
            pressed && styles.ctaButtonPressed,
          ]}>
          <Text style={styles.ctaText}>Quick 5-Card Drill</Text>
        </Pressable>
      </View>

      <View style={styles.filterRow}>
        {FILTERS.map(item => {
          const active = filter === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setFilter(item.id)}
              style={[styles.filterPill, active && styles.filterPillActive]}>
              <Text
                style={[
                  styles.filterText,
                  active && styles.filterTextActive,
                ]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.decksList}>
        {totalMatching === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No cards match this filter</Text>
            <Text style={styles.emptyBody}>
              {filter === 'bookmarked'
                ? 'Tap ☆ while studying any card to bookmark it for quick review.'
                : 'You have mastered every card! Switch to All or start a Quick Drill.'}
            </Text>
          </View>
        ) : (
          deckData.map(deck => (
            <DeckCard
              key={deck.category}
              category={deck.category}
              filteredCount={deck.filtered.length}
              totalCount={deck.totalCount}
              masteredCount={deck.masteredCount}
              onPress={() => handleOpenDeck(deck.category, deck.filtered)}
            />
          ))
        )}
      </View>

      <Pressable onPress={handleReset} style={styles.resetButton}>
        <Text style={styles.resetText}>Reset Progress</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  title: {
    ...typography.screenTitle,
  },
  subtitle: {
    ...typography.caption,
  },
  masteryCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  masteryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  masteryLabel: {
    ...typography.badge,
    color: colors.textMuted,
    letterSpacing: 0.6,
  },
  masteryCount: {
    ...typography.sectionTitle,
    marginTop: 2,
  },
  streakBadge: {
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
  },
  streakText: {
    ...typography.badge,
    color: colors.accent,
  },
  track: {
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.status.mastered,
  },
  ctaButton: {
    backgroundColor: colors.accent,
    borderRadius: radii.button,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  ctaButtonPressed: {
    opacity: 0.9,
  },
  ctaText: {
    ...typography.bodyBold,
    color: colors.white,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterPillActive: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  filterText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  filterTextActive: {
    color: colors.white,
  },
  decksList: {
    gap: spacing.md,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typography.bodyBold,
  },
  emptyBody: {
    ...typography.body,
    textAlign: 'center',
  },
  resetButton: {
    alignSelf: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  resetText: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
