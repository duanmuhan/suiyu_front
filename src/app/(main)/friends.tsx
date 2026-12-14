import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { CommunityAction, CommunityPage, communityColors as colors } from '@/components/community-page';

const friends = [
  { name: '林小满', avatar: require('@/assets/community/lin.png'), message: '今天的海，蓝得刚刚好。' },
  { name: '七喜', avatar: require('@/assets/community/qixi.png'), message: '晚上一起玩海龟汤吗？' },
  { name: '阿泽', avatar: require('@/assets/community/aze.png'), message: '上次那首歌叫什么？' },
  { name: '小鹿', avatar: require('@/assets/community/xiaolu.png'), message: '下次再聊呀～' },
  { name: '周末', avatar: require('@/assets/community/zhoumo.png'), message: '很高兴认识你！' },
];

export default function FriendsScreen() {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<typeof friends[number]>();
  const [messages, setMessages] = useState<Record<string, string[]>>({});
  const [draft, setDraft] = useState('');

  if (selected) {
    const { name, message } = selected;
    const sent = messages[name] ?? [];
    function send() {
      if (!draft.trim()) return;
      setMessages({ ...messages, [name]: [...sent, draft.trim()] });
      setDraft('');
    }
    return (
      <CommunityPage title={name} onBack={() => setSelected(undefined)}>
        <Text style={styles.note}>本地预览 · 消息仅自己可见</Text>
        <Text style={styles.received}>{message}</Text>
        {sent.map((body, index) => <Text key={index} style={styles.sent}>{body}</Text>)}
        <View style={styles.row}>
          <TextInput style={[styles.input, styles.content]} placeholder="说点什么…" placeholderTextColor={colors.secondary}
            value={draft} onChangeText={setDraft} onSubmitEditing={send} returnKeyType="send" />
          <CommunityAction label="发送" onPress={send} />
        </View>
      </CommunityPage>
    );
  }

  const results = friends.filter(friend => friend.name.includes(query.trim()));
  return (
    <CommunityPage title="好友">
      <TextInput style={styles.input} placeholder="搜索好友" placeholderTextColor={colors.secondary}
        value={query} onChangeText={setQuery} clearButtonMode="while-editing" />
      {!results.length && <Text style={styles.note}>没有找到这位好友</Text>}
      {results.map(friend => (
        <Pressable key={friend.name} accessibilityRole="button" style={styles.row}
          onPress={() => { setDraft(''); setSelected(friend); }}>
          <Image source={friend.avatar} style={styles.avatar} />
          <View style={styles.content}>
            <Text style={styles.name}>{friend.name}</Text>
            <Text numberOfLines={1} style={styles.preview}>{messages[friend.name]?.at(-1) ?? friend.message}</Text>
          </View>
          <Image source={require('@/assets/community/chat.svg')} style={styles.icon} />
        </Pressable>
      ))}
    </CommunityPage>
  );
}

const styles = StyleSheet.create({
  input: { flexGrow: 1, backgroundColor: 'white', borderRadius: 16, paddingHorizontal: 16, height: 46, color: colors.ink, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16, borderBottomWidth: 1, borderColor: colors.line },
  avatar: { width: 54, height: 54, borderRadius: 27 },
  icon: { width: 24, height: 24 },
  content: { flex: 1, gap: 5 },
  name: { fontSize: 18, fontWeight: '700', color: colors.ink },
  preview: { color: colors.secondary, fontSize: 15 },
  note: { color: colors.secondary, textAlign: 'center', marginVertical: 20 },
  received: { alignSelf: 'flex-start', padding: 14, backgroundColor: 'white', color: colors.ink, borderRadius: 16 },
  sent: { alignSelf: 'flex-end', padding: 14, backgroundColor: colors.blue, color: 'white', borderRadius: 16, marginTop: 12 },
});
