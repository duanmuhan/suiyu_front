import { Image } from 'expo-image';
import { router, Tabs } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppFrame } from '@/hooks/use-app-frame';

const tabs = [
  { name: 'home', label: '首页', icon: require('@/assets/community/nav-home.svg'), active: require('@/assets/match/home.svg') },
  { name: 'friends', label: '好友', icon: require('@/assets/community/nav-friends.svg'), active: require('@/assets/community/nav-friends-active.svg') },
  { name: 'games', label: '游戏', icon: require('@/assets/community/nav-games.svg'), active: require('@/assets/community/nav-games-active.svg') },
  { name: 'feed', label: '动态', icon: require('@/assets/community/nav-feed.svg'), active: require('@/assets/community/nav-feed-active.svg') },
  { name: 'profile', label: '我的', icon: require('@/assets/community/nav-profile.svg'), active: require('@/assets/community/nav-profile-active.svg') },
] as const;

export default function MainLayout() {
  const { frame, scale } = useAppFrame();
  const insets = useSafeAreaInsets();
  const bottom = frame ? 0 : insets.bottom;

  return (
    <View style={frame ? [styles.preview, frame] : styles.native}>
      <Tabs
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
        tabBar={({ state }) => {
          const current = state.routes[state.index]?.name;
          const home = current === 'home';

          return (
            <View style={[
              styles.bar,
              { height: 55 * scale + bottom, paddingBottom: bottom },
              home && styles.overlaid,
            ]}>
              {home && <Image source={require('@/assets/match/tab-background.svg')} style={StyleSheet.absoluteFill} contentFit="fill" />}
              {tabs.map(({ name, label, icon, active }) => {
                const selected = current === name;
                return (
                  <Pressable
                    key={name}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    onPress={() => router.navigate(`/${name}`)}
                    style={styles.tab}>
                    <Image source={selected ? active : icon} style={{ width: 26 * scale, height: 24 * scale }} contentFit="contain" />
                    <Text style={[styles.label, { fontSize: 12 * scale }, selected && styles.selected]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
          );
        }}>
        {tabs.map(({ name, label }) => <Tabs.Screen key={name} name={name} options={{ title: label }} />)}
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  native: { flex: 1 },
  preview: { flexShrink: 0, margin: 'auto', overflow: 'hidden' },
  bar: { flexDirection: 'row', backgroundColor: '#F8FAFD', borderTopWidth: 1, borderTopColor: '#DFE7F2' },
  overlaid: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFFFFF1A', borderTopColor: '#FFFFFF99' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  label: { color: '#566986', fontWeight: '500' },
  selected: { color: '#086BFF', fontWeight: '700' },
});
