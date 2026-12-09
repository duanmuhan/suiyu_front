import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';

const DESIGN_WIDTH = 393;
const DESIGN_HEIGHT = 852;
const fadeOut = FadeOut.duration(300);

const layers = [
  { source: require('@/assets/splash/background.svg'), x: 0, y: 0, width: 393, height: 852 },
  { source: require('@/assets/splash/circle-large.svg'), x: -96, y: -126, width: 236, height: 236 },
  { source: require('@/assets/splash/circle-small.svg'), x: 68, y: 82, width: 70, height: 70 },
  { source: require('@/assets/splash/circle-right.svg'), x: 293, y: 447, width: 220, height: 220 },
  { source: require('@/assets/splash/wave.svg'), x: -24, y: 657.106, width: 441, height: 194.894 },
  { source: require('@/assets/splash/wave-line.svg'), x: -11, y: 634.277, width: 415, height: 76.818 },
  { source: require('@/assets/splash/logo.png'), x: 66, y: 187, width: 260, height: 260, contentFit: 'contain' },
  { source: require('@/assets/splash/tagline.svg'), x: 171, y: 419, width: 171, height: 55 },
] as const;

export default function SplashOverlay() {
  const { width, height } = useWindowDimensions();
  const [visible, setVisible] = useState(true);
  const displayed = useRef(new Set<number>());
  const dismissed = useRef(false);

  const dismiss = useCallback(() => {
    if (dismissed.current) return;
    dismissed.current = true;
    SplashScreen.hide();
    setVisible(false);
  }, []);

  useEffect(() => {
    // A failed or stalled image load must never hold the app on the system splash.
    const timeout = setTimeout(dismiss, 1500);
    return () => clearTimeout(timeout);
  }, [dismiss]);

  if (!visible) return null;

  const scaleX = width / DESIGN_WIDTH;
  const scaleY = height / DESIGN_HEIGHT;

  return (
    <Animated.View
      exiting={fadeOut}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.overlay}>
      {layers.map((layer, index) => {
        const onReady = () => {
          displayed.current.add(index);
          if (displayed.current.size === layers.length) dismiss();
        };

        return (
          <Image
            key={index}
            source={layer.source}
            contentFit={'contentFit' in layer ? layer.contentFit : 'fill'}
            onDisplay={onReady}
            onError={onReady}
            style={{
              position: 'absolute',
              left: layer.x * scaleX,
              top: layer.y * scaleY,
              width: layer.width * scaleX,
              height: layer.height * scaleY,
            }}
          />
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    zIndex: 1000,
  },
});
