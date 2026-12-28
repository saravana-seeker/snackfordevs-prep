import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  GestureResponderEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {
  Easing,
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
  stackIndex: number; // 0 = top, 1 = second, 2 = third
  dragProgress: SharedValue<number>;
  onFlipChange?: (flipped: boolean) => void;
  onSwipeStart?: () => void;
  onSwipeComplete: (direction: 'left' | 'right') => void;
}

export const FlashCard = forwardRef<FlashCardHandle, FlashCardProps>(
  function FlashCard(
    {
      card,
      stackIndex,
      dragProgress,
      onFlipChange,
      onSwipeStart,
      onSwipeComplete,
    },
    ref,
  ): React.JSX.Element {
    const {width: screenWidth} = useWindowDimensions();
    const swipeThreshold = screenWidth * 0.28;
    const dragDistanceRange = screenWidth * 0.75;

    const translateX = useSharedValue(0);
    const flipProgress = useSharedValue(0);
    const isExiting = useSharedValue(false);
    const enterOpacity = useSharedValue(stackIndex === 2 ? 0 : 1);

    const [isFlipped, setIsFlipped] = useState(false);
    const isFlippedRef = useRef(false);
    const [trapExpanded, setTrapExpanded] = useState(false);

    useEffect(() => {
      if (stackIndex === 2) {
        enterOpacity.value = withTiming(1, {duration: 180});
      } else {
        enterOpacity.value = 1;
      }
    }, [stackIndex, enterOpacity]);

    const toggleFlip = useCallback(() => {
      if (stackIndex !== 0 || isExiting.value) {
        return;
      }
      const nextFlipped = !isFlippedRef.current;
      isFlippedRef.current = nextFlipped;
      setIsFlipped(nextFlipped);
      flipProgress.value = withTiming(nextFlipped ? 1 : 0, {
        duration: 360,
        easing: Easing.out(Easing.cubic),
      });
      onFlipChange?.(nextFlipped);
    }, [flipProgress, isExiting, onFlipChange, stackIndex]);

    const handleTrapPress = useCallback((e: GestureResponderEvent) => {
      e.stopPropagation();
      setTrapExpanded(prev => !prev);
    }, []);

    const runSwipeOut = useCallback(
      (direction: 'left' | 'right') => {
        if (stackIndex !== 0 || isExiting.value) {
          return;
        }
        isExiting.value = true;
        onSwipeStart?.();
        const targetX =
          direction === 'right' ? screenWidth * 1.25 : -screenWidth * 1.25;
        dragProgress.value = withTiming(1, {
          duration: 240,
          easing: Easing.out(Easing.quad),
        });
        translateX.value = withTiming(
          targetX,
          {duration: 240, easing: Easing.out(Easing.quad)},
          finished => {
            if (finished) {
              scheduleOnRN(onSwipeComplete, direction);
            }
          },
        );
      },
      [
        dragProgress,
        isExiting,
        onSwipeComplete,
        onSwipeStart,
        screenWidth,
        stackIndex,
        translateX,
      ],
    );

    useImperativeHandle(
      ref,
      () => ({
        swipeOut: (direction: 'left' | 'right') => {
          runSwipeOut(direction);
        },
      }),
      [runSwipeOut],
    );

    const panGesture = Gesture.Pan()
      .enabled(stackIndex === 0)
      .activeOffsetX([-18, 18])
      .failOffsetY([-10, 10])
      .onUpdate(event => {
        if (isExiting.value) {
          return;
        }
        translateX.value = event.translationX;
        dragProgress.value = Math.min(
          Math.abs(event.translationX) / dragDistanceRange,
          1,
        );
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
          if (onSwipeStart) {
            scheduleOnRN(onSwipeStart);
          }
          const direction: 'left' | 'right' = goRight ? 'right' : 'left';
          const targetX = goRight ? screenWidth * 1.25 : -screenWidth * 1.25;
          dragProgress.value = withTiming(1, {
            duration: 240,
            easing: Easing.out(Easing.quad),
          });
          translateX.value = withTiming(
            targetX,
            {duration: 240, easing: Easing.out(Easing.quad)},
            finished => {
              if (finished) {
                scheduleOnRN(onSwipeComplete, direction);
              }
            },
          );
        } else {
          dragProgress.value = withSpring(0, {damping: 18, stiffness: 180});
          translateX.value = withSpring(0, {damping: 18, stiffness: 180});
        }
      });

    const cardStackStyle = useAnimatedStyle(() => {
      if (stackIndex === 0) {
        const rotateZ = interpolate(
          translateX.value,
          [-screenWidth, 0, screenWidth],
          [-10, 0, 10],
        );
        return {
          opacity: 1,
          transform: [
            {translateX: translateX.value},
            {translateY: 0},
            {scale: 1},
            {rotateZ: `${rotateZ}deg`},
          ],
        };
      }

      if (stackIndex === 1) {
        const scale = interpolate(dragProgress.value, [0, 1], [0.94, 1.0]);
        const translateY = interpolate(dragProgress.value, [0, 1], [14, 0]);
        const opacity = interpolate(dragProgress.value, [0, 1], [0.88, 1.0]);
        return {
          opacity,
          transform: [{translateY}, {scale}],
        };
      }

      const scale = interpolate(dragProgress.value, [0, 1], [0.88, 0.94]);
      const translateY = interpolate(dragProgress.value, [0, 1], [28, 14]);
      const opacity =
        enterOpacity.value *
        interpolate(dragProgress.value, [0, 1], [0.6, 0.88]);
      return {
        opacity,
        transform: [{translateY}, {scale}],
      };
    });

    const rightBadgeStyle = useAnimatedStyle(() => {
      if (stackIndex !== 0) {
        return {opacity: 0};
      }
      const opacity = interpolate(translateX.value, [30, 90], [0, 1], 'clamp');
      return {opacity};
    });

    const leftBadgeStyle = useAnimatedStyle(() => {
      if (stackIndex !== 0) {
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
      const rotateY = interpolate(flipProgress.value, [0, 1], [0, 180]);
      const opacity = interpolate(
        flipProgress.value,
        [0, 0.49, 0.5, 1],
        [1, 1, 0, 0],
      );
      return {
        opacity,
        transform: [{perspective: 1200}, {rotateY: `${rotateY}deg`}],
      };
    });

    const backAnimatedStyle = useAnimatedStyle(() => {
      const rotateY = interpolate(flipProgress.value, [0, 1], [180, 360]);
      const opacity = interpolate(
        flipProgress.value,
        [0, 0.49, 0.5, 1],
        [0, 0, 1, 1],
      );
      return {
        opacity,
        transform: [{perspective: 1200}, {rotateY: `${rotateY}deg`}],
      };
    });

    const isTop = stackIndex === 0;
    const categoryMeta = colors.categories[card.category];

    return (
      <GestureDetector gesture={panGesture}>
        <Animated.View
          pointerEvents={isTop ? 'auto' : 'none'}
          style={[
            styles.stackLayer,
            {zIndex: 10 - stackIndex},
            cardStackStyle,
          ]}>
          {/* Front Face */}
          <Animated.View
            pointerEvents={isTop && !isFlipped ? 'auto' : 'none'}
            style={[
              styles.face,
              styles.frontFace,
              {zIndex: isFlipped ? 0 : 1},
              frontAnimatedStyle,
            ]}>
            <Pressable style={styles.frontPressable} onPress={toggleFlip}>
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
            style={[
              styles.face,
              styles.backFace,
              {zIndex: isFlipped ? 1 : 0},
              backAnimatedStyle,
            ]}>
            <View style={styles.backHeader}>
              <View style={[styles.pill, {backgroundColor: categoryMeta.bg}]}>
                <Text style={[styles.pillText, {color: categoryMeta.text}]}>
                  {card.topic}
                </Text>
              </View>
              <Pressable
                onPress={toggleFlip}
                hitSlop={8}
                style={styles.flipBackBtn}>
                <Text style={styles.flipBackText}>↻ Tap to flip back</Text>
              </Pressable>
            </View>

            <ScrollView
              style={styles.backScroll}
              contentContainerStyle={styles.backScrollContent}
              showsVerticalScrollIndicator={false}>
              <Pressable onPress={toggleFlip} style={styles.backTapArea}>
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

                <Pressable onPress={handleTrapPress} style={styles.trapBox}>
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
    flexGrow: 1,
    paddingBottom: spacing.sm,
  },
  backTapArea: {
    flexGrow: 1,
    gap: spacing.lg,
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
    zIndex: 20,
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
