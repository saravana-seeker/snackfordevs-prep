import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {scheduleOnRN} from 'react-native-worklets';
import {Flashcard} from '../data/types';
import {colors, radii, spacing, typography} from '../theme/tokens';

export interface FlashCardHandle {
  swipeOut: (direction: 'left' | 'right') => void;
}

interface FlashCardProps {
  card: Flashcard;
  isTop: boolean;
  stackPosition: number; // 0 = top, 1 = second, 2 = third
  topDragProgress: SharedValue<number>;
  isFlipped: boolean;
  onFlipChange: (flipped: boolean) => void;
  onSwipeComplete: (direction: 'left' | 'right') => void;
}

export const FlashCard = forwardRef<FlashCardHandle, FlashCardProps>(
  function FlashCard(
    {
      card,
      isTop,
      stackPosition,
      topDragProgress,
      isFlipped,
      onFlipChange,
      onSwipeComplete,
    },
    ref,
  ): React.JSX.Element {
    const {width: screenWidth} = useWindowDimensions();
    const swipeThreshold = screenWidth * 0.28;

    const translateX = useSharedValue(0);
    const rotation = useSharedValue(0);
    const isExiting = useSharedValue(false);
    const [trapExpanded, setTrapExpanded] = useState(false);

    useEffect(() => {
      rotation.value = withTiming(isFlipped ? 180 : 0, {duration: 320});
    }, [isFlipped, rotation]);

    useEffect(() => {
      if (!isTop) {
        setTrapExpanded(false);
      }
    }, [isTop]);

    const runSwipeOut = (direction: 'left' | 'right') => {
      if (isExiting.value) {
        return;
      }
      isExiting.value = true;
      const targetX =
        direction === 'right' ? screenWidth * 1.35 : -screenWidth * 1.35;
      topDragProgress.value = withTiming(1, {duration: 220});
      translateX.value = withTiming(targetX, {duration: 220}, finished => {
        if (finished) {
          scheduleOnRN(onSwipeComplete, direction);
        }
      });
    };

    useImperativeHandle(ref, () => ({
      swipeOut: (direction: 'left' | 'right') => {
        runSwipeOut(direction);
      },
    }));

    const panGesture = Gesture.Pan()
      .enabled(isTop)
      .activeOffsetX([-20, 20])
      .failOffsetY([-12, 12])
      .onUpdate(event => {
        if (isExiting.value) {
          return;
        }
        translateX.value = event.translationX;
        const progress = Math.min(
          Math.abs(event.translationX) / swipeThreshold,
          1,
        );
        topDragProgress.value = progress;
      })
      .onEnd(event => {
        if (isExiting.value) {
          return;
        }
        const goRight =
          translateX.value > swipeThreshold || event.velocityX > 600;
        const goLeft =
          translateX.value < -swipeThreshold || event.velocityX < -600;

        if (goRight || goLeft) {
          isExiting.value = true;
          const direction: 'left' | 'right' = goRight ? 'right' : 'left';
          const targetX = goRight ? screenWidth * 1.35 : -screenWidth * 1.35;
          topDragProgress.value = withTiming(1, {duration: 200});
          translateX.value = withTiming(targetX, {duration: 200}, finished => {
            if (finished) {
              scheduleOnRN(onSwipeComplete, direction);
            }
          });
        } else {
          topDragProgress.value = withSpring(0, {damping: 18, stiffness: 180});
          translateX.value = withSpring(0, {damping: 18, stiffness: 180});
        }
      });

    const cardStackStyle = useAnimatedStyle(() => {
      if (stackPosition === 0) {
        const rotateZ = interpolate(
          translateX.value,
          [-screenWidth, 0, screenWidth],
          [-10, 0, 10],
        );
        return {
          opacity: 1,
          transform: [
            {translateX: translateX.value},
            {rotateZ: `${rotateZ}deg`},
          ],
        };
      }

      if (stackPosition === 1) {
        const scale = interpolate(topDragProgress.value, [0, 1], [0.95, 1]);
        const translateY = interpolate(topDragProgress.value, [0, 1], [12, 0]);
        const opacity = interpolate(topDragProgress.value, [0, 1], [0.88, 1]);
        return {
          opacity,
          transform: [{translateY}, {scale}],
        };
      }

      const scale = interpolate(topDragProgress.value, [0, 1], [0.9, 0.95]);
      const translateY = interpolate(topDragProgress.value, [0, 1], [24, 12]);
      const opacity = interpolate(topDragProgress.value, [0, 1], [0.7, 0.88]);
      return {
        opacity,
        transform: [{translateY}, {scale}],
      };
    });

    const rightBadgeStyle = useAnimatedStyle(() => {
      if (!isTop) {
        return {opacity: 0};
      }
      const opacity = interpolate(translateX.value, [30, 90], [0, 1], 'clamp');
      return {opacity};
    });

    const leftBadgeStyle = useAnimatedStyle(() => {
      if (!isTop) {
        return {opacity: 0};
      }
      const opacity = interpolate(
        translateX.value,
        [-90, -30],
        [1, 0],
        'clamp',
      );
      return {opacity};
    });

    const frontAnimatedStyle = useAnimatedStyle(() => {
      const rotateY = interpolate(rotation.value, [0, 180], [0, 180]);
      const opacity = interpolate(
        rotation.value,
        [0, 89, 90, 180],
        [1, 1, 0, 0],
      );
      return {
        opacity,
        transform: [{perspective: 1000}, {rotateY: `${rotateY}deg`}],
      };
    });

    const backAnimatedStyle = useAnimatedStyle(() => {
      const rotateY = interpolate(rotation.value, [0, 180], [180, 360]);
      const opacity = interpolate(
        rotation.value,
        [0, 90, 91, 180],
        [0, 0, 1, 1],
      );
      return {
        opacity,
        transform: [{perspective: 1000}, {rotateY: `${rotateY}deg`}],
      };
    });

    const categoryMeta = colors.categories[card.category];

    return (
      <GestureDetector gesture={panGesture}>
        <Animated.View
          pointerEvents={isTop ? 'auto' : 'none'}
          style={[
            styles.stackLayer,
            {zIndex: 10 - stackPosition},
            cardStackStyle,
          ]}>
          {/* Front Face */}
          <Animated.View
            pointerEvents={isTop && !isFlipped ? 'auto' : 'none'}
            style={[styles.face, styles.frontFace, frontAnimatedStyle]}>
            <Pressable
              style={styles.frontPressable}
              onPress={() => isTop && onFlipChange(true)}>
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
            pointerEvents={isTop && isFlipped ? 'auto' : 'none'}
            style={[styles.face, styles.backFace, backAnimatedStyle]}>
            <View style={styles.backHeader}>
              <View style={[styles.pill, {backgroundColor: categoryMeta.bg}]}>
                <Text style={[styles.pillText, {color: categoryMeta.text}]}>
                  {card.topic}
                </Text>
              </View>
              <Pressable
                onPress={() => isTop && onFlipChange(false)}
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
                  {card.keyPoints.map((point, idx) => (
                    <View key={idx} style={styles.pointRow}>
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
                  <Text style={styles.trapTitle}>
                    Interviewer Follow-Up Trap
                  </Text>
                  <Text style={styles.trapChevron}>
                    {trapExpanded ? '−' : '+'}
                  </Text>
                </View>
                {trapExpanded ? (
                  <Text style={styles.trapBody}>{card.followUpTrap}</Text>
                ) : (
                  <Text style={styles.trapPrompt}>
                    Tap to reveal likely follow-up
                  </Text>
                )}
              </Pressable>
            </ScrollView>
          </Animated.View>

          {/* Directional Swipe Indicator Badges */}
          <Animated.View
            pointerEvents="none"
            style={[styles.swipeBadge, styles.swipeBadgeRight, rightBadgeStyle]}>
            <Text style={styles.swipeBadgeRightText}>Got It ✓</Text>
          </Animated.View>

          <Animated.View
            pointerEvents="none"
            style={[styles.swipeBadge, styles.swipeBadgeLeft, leftBadgeStyle]}>
            <Text style={styles.swipeBadgeLeftText}>Review Again ↻</Text>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    );
  },
);

const styles = StyleSheet.create({
  stackLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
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
  swipeBadge: {
    position: 'absolute',
    top: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  swipeBadgeRight: {
    left: spacing.xl,
    backgroundColor: colors.status.masteredSoft,
    borderColor: colors.status.mastered,
  },
  swipeBadgeRightText: {
    ...typography.badge,
    color: colors.status.mastered,
  },
  swipeBadgeLeft: {
    right: spacing.xl,
    backgroundColor: colors.status.reviewSoft,
    borderColor: colors.status.review,
  },
  swipeBadgeLeftText: {
    ...typography.badge,
    color: colors.categories.js.text,
  },
});
