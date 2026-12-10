import { useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, Animated, Easing, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';

type BottomSheetProps = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
  onDismiss?: () => void;
  embedded?: boolean;
}>;

export function BottomSheet({ visible, onClose, onDismiss, embedded = false, children }: BottomSheetProps) {
  const { colors, layout, motion, radius, space } = useTheme();
  const [presented, setPresented] = useState(visible);
  const [height, setHeight] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [backdrop] = useState(() => new Animated.Value(0));
  const [panel] = useState(() => new Animated.Value(0));
  const wasPresented = useRef(false);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (visible && !presented) {
      setHeight(0);
      setPresented(true);
    }
  }, [visible, presented]);

  useEffect(() => {
    if (!presented) return;

    const animation = Animated.timing(backdrop, {
      toValue: visible ? 1 : 0,
      duration: motion.sheetBackdropDuration,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [backdrop, motion.sheetBackdropDuration, presented, visible]);

  useEffect(() => {
    if (!presented || (visible && height === 0)) return;

    const animation = Animated.timing(panel, {
      toValue: visible ? 1 : 0,
      duration: reduceMotion ? motion.sheetBackdropDuration : motion.duration,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) setPresented(false);
    });
    return () => animation.stop();
  }, [height, motion.duration, motion.sheetBackdropDuration, panel, presented, reduceMotion, visible]);

  useEffect(() => {
    if (!embedded && Platform.OS === 'ios') return;
    if (presented) {
      wasPresented.current = true;
    } else if (wasPresented.current) {
      wasPresented.current = false;
      onDismiss?.();
    }
  }, [embedded, onDismiss, presented]);

  const translateY = panel.interpolate({ inputRange: [0, 1], outputRange: [height, 0] });

  const surface = (
    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg.scrim, opacity: backdrop }]}
      />
      <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={onClose} />
      <Animated.View
        onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
        pointerEvents={visible ? 'auto' : 'none'}
        style={{
          maxHeight: layout.sheetMaxHeight, width: '100%', maxWidth: layout.maxContentWidth, alignSelf: 'center',
          opacity: height === 0 ? 0 : reduceMotion ? panel : 1,
          transform: [{ translateY: reduceMotion ? 0 : translateY }],
        }}
      >
        <SafeAreaView
          accessibilityViewIsModal edges={['bottom']}
          style={{
            flexShrink: 1, backgroundColor: colors.bg.screen, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg,
            paddingHorizontal: layout.screenPadding, paddingTop: space.xs, paddingBottom: space.md, gap: space.xs,
          }}
        >
          {children}
        </SafeAreaView>
      </Animated.View>
    </View>
  );

  if (embedded) return presented ? surface : null;

  return (
    <Modal
      transparent visible={presented} animationType="none" onRequestClose={onClose}
      onDismiss={Platform.OS === 'ios' ? onDismiss : undefined}
    >
      {surface}
    </Modal>
  );
}
