import React, {useEffect, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {Flashcard} from '../data/types';
import {colors, radii, spacing, typography} from '../theme/tokens';

interface FlashCardProps {
  card: Flashcard;
  isFlipped: boolean;
  onFlipChange: (flipped: boolean) => void;
}

export function FlashCard({
  card,
  isFlipped,
  onFlipChange,
}: FlashCardProps): React.JSX.Element {
  const rotation = useSharedValue(0);
  const [trapExpanded, setTrapExpanded] = useState(false);

  useEffect(() => {
    rotation.value = 0;
    setTrapExpanded(false);
  }, [card.id, rotation]);

  useEffect(() => {
    rotation.value = withTiming(isFlipped ? 180 : 0, {duration: 320});
  }, [isFlipped, rotation]);

  const frontAnimatedStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(rotation.value, [0, 180], [0, 180]);
    const opacity = interpolate(rotation.value, [0, 89, 90, 180], [1, 1, 0, 0]);
    return {
      opacity,
      transform: [{perspective: 1000}, {rotateY: `${rotateY}deg`}],
    };
  });

  const backAnimatedStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(rotation.value, [0, 180], [180, 360]);
    const opacity = interpolate(rotation.value, [0, 90, 91, 180], [0, 0, 1, 1]);
    return {
      opacity,
      transform: [{perspective: 1000}, {rotateY: `${rotateY}deg`}],
    };
  });

  const categoryMeta = colors.categories[card.category];

  return (
    <View style={styles.container}>
      {/* Front Face */}
      <Animated.View
        pointerEvents={isFlipped ? 'none' : 'auto'}
        style={[styles.face, styles.frontFace, frontAnimatedStyle]}>
        <Pressable
          style={styles.frontPressable}
          onPress={() => onFlipChange(true)}>
          <View style={styles.metaRow}>
            <View style={[styles.pill, {backgroundColor: categoryMeta.bg}]}>
              <Text style={[styles.pillText, {color: categoryMeta.text}]}>
                {card.topic}
              </Text>
            </View>
            <View
              style={[
                styles.difficultyBadge,
                card.difficulty === 'SDE-2'
                  ? styles.difficultySde2
                  : styles.difficultyCore,
              ]}>
              <Text
                style={[
                  styles.difficultyText,
                  card.difficulty === 'SDE-2'
                    ? styles.difficultySde2Text
                    : styles.difficultyCoreText,
                ]}>
                {card.difficulty}
              </Text>
            </View>
          </View>

          <View style={styles.questionContainer}>
            <Text style={styles.questionText}>{card.question}</Text>
            {card.codeSnippet ? (
              <View style={styles.codeBox}>
                <Text style={styles.codeText}>{card.codeSnippet}</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.flipHint}>↻ Tap card to reveal answer</Text>
        </Pressable>
      </Animated.View>

      {/* Back Face */}
      <Animated.View
        pointerEvents={isFlipped ? 'auto' : 'none'}
        style={[styles.face, styles.backFace, backAnimatedStyle]}>
        <View style={styles.backHeader}>
          <View style={[styles.pill, {backgroundColor: categoryMeta.bg}]}>
            <Text style={[styles.pillText, {color: categoryMeta.text}]}>
              {card.topic}
            </Text>
          </View>
          <Pressable
            onPress={() => onFlipChange(false)}
            hitSlop={8}
            style={styles.flipBackBtn}>
            <Text style={styles.flipBackText}>↻ Question</Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.backScroll}
          contentContainerStyle={styles.backScrollContent}
          showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>QUICK PITCH</Text>
            <Text style={styles.pitchText}>{card.quickPitch}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>KEY POINTS</Text>
            <View style={styles.pointsList}>
              {card.keyPoints.map((point, index) => (
                <View key={index} style={styles.pointRow}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.pointText}>{point}</Text>
                </View>
              ))}
            </View>
          </View>

          <Pressable
            onPress={() => setTrapExpanded(prev => !prev)}
            style={styles.trapBox}>
            <View style={styles.trapHeader}>
              <Text style={styles.trapTitle}>Interviewer Follow-Up Trap</Text>
              <Text style={styles.trapChevron}>{trapExpanded ? '−' : '+'}</Text>
            </View>
            {trapExpanded ? (
              <Text style={styles.trapBody}>{card.followUpTrap}</Text>
            ) : (
              <Text style={styles.trapPrompt}>Tap to reveal likely follow-up</Text>
            )}
          </Pressable>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    backfaceVisibility: 'hidden',
  },
  frontFace: {
    padding: spacing.xl,
  },
  frontPressable: {
    flex: 1,
    justifyContent: 'space-between',
  },
  backFace: {
    padding: spacing.xl,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
  },
  pillText: {
    ...typography.badge,
  },
  difficultyBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
  },
  difficultyCore: {
    backgroundColor: colors.bg,
  },
  difficultySde2: {
    backgroundColor: colors.accentSoft,
  },
  difficultyText: {
    ...typography.badge,
  },
  difficultyCoreText: {
    color: colors.textSecondary,
  },
  difficultySde2Text: {
    color: colors.accent,
  },
  questionContainer: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  questionText: {
    ...typography.cardQuestion,
  },
  codeBox: {
    backgroundColor: colors.codeBg,
    borderRadius: radii.button,
    padding: spacing.md,
  },
  codeText: {
    ...typography.mono,
  },
  flipHint: {
    ...typography.caption,
    textAlign: 'center',
  },
  backHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  flipBackBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.button,
    backgroundColor: colors.bg,
  },
  flipBackText: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '600',
  },
  backScroll: {
    flex: 1,
  },
  backScrollContent: {
    gap: spacing.lg,
    paddingBottom: spacing.sm,
  },
  section: {
    gap: spacing.xs,
  },
  sectionLabel: {
    ...typography.badge,
    color: colors.textMuted,
    letterSpacing: 0.6,
  },
  pitchText: {
    ...typography.body,
    color: colors.textPrimary,
  },
  pointsList: {
    gap: spacing.sm,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  bullet: {
    ...typography.bodyBold,
    color: colors.accent,
  },
  pointText: {
    ...typography.body,
    flex: 1,
  },
  trapBox: {
    backgroundColor: colors.status.reviewSoft,
    borderRadius: radii.button,
    padding: spacing.md,
    gap: spacing.xs,
  },
  trapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trapTitle: {
    ...typography.bodyBold,
    fontSize: 14,
    color: colors.categories.js.text,
  },
  trapChevron: {
    ...typography.bodyBold,
    color: colors.categories.js.text,
  },
  trapPrompt: {
    ...typography.caption,
    color: colors.categories.js.text,
  },
  trapBody: {
    ...typography.body,
    fontSize: 14,
    color: colors.textPrimary,
  },
});
