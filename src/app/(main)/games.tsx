import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CommunityPage, communityColors as colors } from '@/components/community-page';

import { games } from '@/components/game-catalog';

export default function GamesScreen() {

  return (
    <CommunityPage title="游戏大厅" padding={15}>
      {[{ title: '', items: games.slice(0, 6) }, { title: '双人心动', items: games.slice(6) }].map(({ title, items }) => (
        <View key={title}>
          {!!title && <Text accessibilityRole="header" style={styles.heading}>{title}</Text>}
          <View style={styles.grid}>
            {items.map(({ id, name, people, cover }) => (
              <Pressable key={name} accessibilityRole="button" onPress={() => router.push({ pathname: '/game/[id]', params: { id } })} style={styles.card}>
                <Image source={cover} style={styles.cover} contentFit="cover" />
                <View style={styles.caption}>
                  <Text style={styles.name}>{name}</Text>
                  <Text style={styles.people}>{people}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </CommunityPage>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 14, marginTop: 6 },
  card: { width: '48.2%', backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden', boxShadow: '0px 3px 8px #1D38651A' },
  cover: { width: '100%', aspectRatio: 175 / 107 },
  caption: { paddingHorizontal: 15, paddingTop: 4, paddingBottom: 8 },
  name: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  people: { color: colors.secondary, fontSize: 14, marginTop: 2 },
  heading: { color: colors.ink, fontSize: 23, fontWeight: '800', marginTop: 21 },
});
