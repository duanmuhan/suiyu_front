import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  type SharedValue, cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppFrame } from '@/hooks/use-app-frame';
import { receivedBottles } from '@/services/received-bottles';

const ocean = require('@/assets/match/ocean.png');
const bubble = require('@/assets/match/bubble.svg');

const matchOptions = [
  { flow: 'voice', label: '语音匹配', icon: require('@/assets/match/phone.svg'), top: 186, tilted: false },
  { flow: 'video', label: '视频匹配', icon: require('@/assets/match/video.svg'), top: 282, tilted: false },
  { flow: 'photo', label: '照片匹配', icon: require('@/assets/match/photo.svg'), top: 402, tilted: false },
  { flow: 'bottle', label: '漂流瓶', icon: require('@/assets/match/bottle.svg'), top: 506, tilted: true },
] as const;

export default function MatchScreen() {
  const { scale, width, height } = useAppFrame();
  const insets = useSafeAreaInsets();
  const matchScale = Math.min(1, width / 393, height / 852);
  const firstBubbleTop = Math.max(insets.top, 186 * matchScale);
  const bubbleSize = Math.min(78, Math.max(44, 78 * matchScale));
  const lastBubbleTop = height - insets.bottom - 55 * scale - bubbleSize - 12;

  const right = Math.max(12, insets.right + 18 * scale);
  const rowSpan = Math.max(0, Math.min(320 * matchScale, lastBubbleTop - firstBubbleTop));
  const seaTop = height * 0.48;
  const seaHeight = height - seaTop - insets.bottom - 55 * scale - 12;
  const seaWidth = width - right - bubbleSize - insets.left - 12;
  const count = receivedBottles.length;
  const maxRows = Math.max(1, Math.floor(seaHeight / 60));
  const columns = Math.max(1, Math.min(Math.ceil(count / maxRows), Math.floor(seaWidth / 90)));
  const rows = Math.ceil(count / columns);
  const phase = useSharedValue(0);
  const reduceMotion = useReducedMotion();

  useFocusEffect(useCallback(() => {
    if (reduceMotion || !count) return;
    phase.set(0);
    phase.set(withRepeat(withTiming(2 * Math.PI, { duration: 44000, easing: Easing.linear }), -1));
    return () => cancelAnimation(phase);
  }, [phase, reduceMotion, count]));

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Image source={ocean} style={StyleSheet.absoluteFill} contentFit="cover" />
      {receivedBottles.map(({ id }, index) => (
        <FloatingBottle
          key={id}
          id={id}
          index={index}
          phase={phase}
          left={insets.left + 6 + (index % columns) * seaWidth / columns}
          centerY={seaTop + (Math.floor(index / columns) + 0.5) * seaHeight / rows}
          laneWidth={seaWidth / columns}
          laneHeight={seaHeight / rows}
        />
      ))}
      {matchOptions.map(({ flow, label, icon, top, tilted }) => (
        <View
          key={flow}
          style={[
            styles.option,
            { top: firstBubbleTop + (top - 186) / 320 * rowSpan, right, width: bubbleSize, height: bubbleSize },
          ]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => router.push({ pathname: '/match/[flow]', params: { flow } })}
            style={({ pressed }) => [styles.target, pressed && styles.pressed]}>
            <Image source={bubble} style={StyleSheet.absoluteFill} contentFit="contain" />
            <Image source={icon} style={[styles.optionIcon, tilted && styles.bottle]} contentFit="contain" />
          </Pressable>
        </View>
      ))}
    </View>
  );
}

function FloatingBottle({ id, index, phase, left, centerY, laneWidth, laneHeight }: {
  id: string;
  index: number;
  phase: SharedValue<number>;
  left: number;
  centerY: number;
  laneWidth: number;
  laneHeight: number;
}) {
  const size = Math.min(56, laneHeight, laneWidth);
  const distance = laneWidth - size;
  const motion = useAnimatedStyle(() => {
    const progress = (1 - Math.cos(phase.get() + index * 2.4 + 0.9)) / 2;
    return { transform: [{ translateX: distance * progress }] };
  });

  return (
    <Animated.View style={[styles.option, { left, top: centerY - size / 2, width: size, height: size }, motion]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`查看第 ${index + 1} 个漂流瓶`}
        onPress={() => router.push({ pathname: '/match/[flow]', params: { flow: 'bottle', bottleId: id } })}
        style={({ pressed }) => [styles.target, pressed && styles.pressed]}>
        <View style={styles.ripple} />
        <Image source={require('@/assets/match/bottle.svg')} style={styles.floatingBottle} contentFit="contain" />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#2499E8' },
  floatingBottle: { width: '45%', height: '72%', transform: [{ rotate: '52deg' }] },
  ripple: {
    position: 'absolute', bottom: '15%', width: '88%', height: '16%', borderRadius: 100,
    borderWidth: 1, borderColor: '#FFFFFFB3', backgroundColor: '#05569255',
  },
  option: { position: 'absolute' },
  target: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  optionIcon: { width: '51.28%', height: '51.28%' },
  bottle: { width: '28.85%', height: '44.87%', transform: [{ rotate: '29deg' }] },
  pressed: { opacity: 0.7 },
});
