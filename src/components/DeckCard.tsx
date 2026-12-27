import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {CategoryId} from '../data/types';
import {colors, radii, spacing, typography} from '../theme/tokens';

interface DeckCardProps {
  category: CategoryId;
  filteredCount: number;
  totalCount: number;
  masteredCount: number;
  onPress: () => void;
}

export function DeckCard({
  category,
  filteredCount,
  totalCount,
  masteredCount,
  onPress,
}: DeckCardProps): React.JSX.Element {
  const meta = colors.categories[category];
  const pct = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  return (
    <Pressable
      onPress={onPress}
      style={({pressed}) => [styles.card, pressed && styles.cardPressed]}>
      <View style={styles.topRow}>
        <View style={[styles.pill, {backgroundColor: meta.bg}]}>
          <Text style={[styles.pillText, {color: meta.text}]}>{meta.label}</Text>
        </View>
        <Text style={styles.countText}>
          {filteredCount} {filteredCount === 1 ? 'card' : 'cards'}
        </Text>
      </View>

      <View style={styles.statsRow}>
        <Text style={styles.masteredText}>
          {masteredCount} / {totalCount} Mastered
        </Text>
        <Text style={styles.pctText}>{pct}%</Text>
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${pct}%`,
              backgroundColor: meta.text,
            },
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardPressed: {
    opacity: 0.85,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
  },
  pillText: {
    ...typography.badge,
  },
  countText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  masteredText: {
    ...typography.bodyBold,
    fontSize: 14,
  },
  pctText: {
    ...typography.caption,
    fontWeight: '600',
  },
  track: {
    height: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.pill,
  },
});
