import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppFrame } from '@/hooks/use-app-frame';

export const communityColors = {
  ink: '#17203B',
  secondary: '#566986',
  blue: '#086BFF',
  line: '#DEE7F2',
  background: '#F5F8FC',
};

export function CommunityPage({ title, action, onBack, padding = 20, children }: {
  title?: string;
  action?: ReactNode;
  onBack?: () => void;
  padding?: number;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { width } = useAppFrame();
  const pagePadding = width < 360 ? Math.min(padding, 14) : padding;

  return (
    <View style={[styles.screen, { paddingTop: Platform.OS === 'web' ? 20 : Math.max(12, insets.top) }]}>
      <StatusBar style="dark" />
      {title && (
        <View style={[styles.header, { paddingHorizontal: pagePadding }]}>
          <View style={styles.heading}>
            {onBack && (
              <Pressable accessibilityRole="button" accessibilityLabel="返回好友" onPress={onBack} style={styles.back}>
                <Image source={require('@/assets/community/request-back.svg')} style={styles.backIcon} contentFit="contain" />
              </Pressable>
            )}
            <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          </View>
          {action}
        </View>
      )}
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: pagePadding, paddingBottom: 24 }}>
        {children}
      </ScrollView>
    </View>
  );
}

export function CommunityAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.action}>
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: communityColors.background },
  header: { minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { fontSize: 27, fontWeight: '800', color: communityColors.ink },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  back: { width: 31, minHeight: 44, justifyContent: 'center' },
  backIcon: { width: 12, height: 18 },
  action: { minHeight: 44, justifyContent: 'center' },
  actionText: { color: communityColors.blue, fontSize: 16, fontWeight: '700' },
});
import { Image } from 'expo-image';
