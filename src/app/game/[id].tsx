import { Image } from 'expo-image';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { CommunityPage, communityColors } from '@/components/community-page';
import { games } from '@/components/game-catalog';

export default function GameDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const game = games.find(item => item.id === id);
  if (!game) return <Redirect href="/games" />;

  return (
    <CommunityPage title={game.name} onBack={() => router.dismissTo('/games')}>
      <Image source={game.cover} contentFit="cover" style={styles.cover} />
      <Text style={styles.people}>{game.people}</Text>
    </CommunityPage>
  );
}

const styles = StyleSheet.create({
  cover: { width: '100%', aspectRatio: 175 / 107, borderRadius: 16 },
  people: { color: communityColors.secondary, fontSize: 16, marginTop: 12 },
});
