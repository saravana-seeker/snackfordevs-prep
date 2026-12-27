import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {getProgress} from '../storage/progressStore';
import {colors, radii, spacing, typography} from '../theme/tokens';
import {RootStackParamList} from './types';

type Props = NativeStackScreenProps<RootStackParamList, 'Summary'>;

export function SummaryScreen({navigation, route}: Props): React.JSX.Element {
  const insets = useSafeAreaInsets();
  const {reviewedCount, masteredCount, missedCardIds, title} = route.params;
  const {dailyStreak} = getProgress();

  const handleRetryMissed = () => {
    navigation.replace('Study', {
      cardIds: missedCardIds,
      title: `${title} (Retry)`,
    });
  };

  const handleBackToDecks = () => {
    navigation.popToTop();
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + spacing.xxl,
          paddingBottom: insets.bottom + spacing.xl,
        },
      ]}>
      <View style={styles.topContent}>
        <View style={styles.streakPill}>
          <Text style={styles.streakText}>{dailyStreak} Day Streak</Text>
        </View>
        <Text style={styles.title}>Session Complete</Text>
        <Text style={styles.subtitle}>{title}</Text>

        <View style={styles.statsCard}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Cards Reviewed</Text>
            <Text style={styles.statValue}>{reviewedCount}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Mastered</Text>
            <Text style={[styles.statValue, styles.masteredValue]}>
              {masteredCount}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Marked for Review</Text>
            <Text style={[styles.statValue, styles.reviewValue]}>
              {missedCardIds.length}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        {missedCardIds.length > 0 ? (
          <Pressable
            onPress={handleRetryMissed}
            style={({pressed}) => [
              styles.primaryBtn,
              pressed && styles.btnPressed,
            ]}>
            <Text style={styles.primaryBtnText}>Retry Missed Cards</Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={handleBackToDecks}
          style={({pressed}) => [
            missedCardIds.length > 0 ? styles.secondaryBtn : styles.primaryBtn,
            pressed && styles.btnPressed,
          ]}>
          <Text
            style={
              missedCardIds.length > 0
                ? styles.secondaryBtnText
                : styles.primaryBtnText
            }>
            Back to Decks
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
    justifyContent: 'space-between',
  },
  topContent: {
    alignItems: 'center',
    gap: spacing.md,
  },
  streakPill: {
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
  },
  streakText: {
    ...typography.badge,
    color: colors.accent,
  },
  title: {
    ...typography.screenTitle,
  },
  subtitle: {
    ...typography.body,
  },
  statsCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginTop: spacing.md,
    gap: spacing.md,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statLabel: {
    ...typography.body,
  },
  statValue: {
    ...typography.sectionTitle,
  },
  masteredValue: {
    color: colors.status.mastered,
  },
  reviewValue: {
    color: colors.status.review,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  actions: {
    gap: spacing.md,
  },
  primaryBtn: {
    backgroundColor: colors.accent,
    borderRadius: radii.button,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  primaryBtnText: {
    ...typography.bodyBold,
    color: colors.white,
  },
  secondaryBtn: {
    backgroundColor: colors.surface,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  secondaryBtnText: {
    ...typography.bodyBold,
    color: colors.textPrimary,
  },
  btnPressed: {
    opacity: 0.85,
  },
});
