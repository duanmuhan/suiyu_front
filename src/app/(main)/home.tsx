import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppFrame } from '@/hooks/use-app-frame';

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

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Image source={ocean} style={StyleSheet.absoluteFill} contentFit="cover" />
      {matchOptions.map(({ flow, label, icon, top, tilted }) => (
        <Pressable
          key={label}
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={() => router.push({ pathname: '/match/[flow]', params: { flow } })}
          style={({ pressed }) => [
            styles.option,
            {
              top: firstBubbleTop + (top - 186) / 320 * Math.max(0, Math.min(320 * matchScale, lastBubbleTop - firstBubbleTop)),
              right: Math.max(12, insets.right + 18 * scale),
              width: bubbleSize,
              height: bubbleSize,
            },
            pressed && styles.pressed,
          ]}>
          <Image source={bubble} style={StyleSheet.absoluteFill} contentFit="contain" />
          <Image source={icon} style={[styles.optionIcon, tilted && styles.bottle]} contentFit="contain" />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#2499E8' },
  option: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  optionIcon: { width: '51.28%', height: '51.28%' },
  bottle: { width: '28.85%', height: '44.87%', transform: [{ rotate: '29deg' }] },
  pressed: { opacity: 0.7 },
});
