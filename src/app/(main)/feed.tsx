import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { CommunityAction, CommunityPage, communityColors as colors } from '@/components/community-page';

const likeIcon = require('@/assets/community/like.svg');
const commentIcon = require('@/assets/community/comment.svg');
const ownAvatar = require('@/assets/community/profile-avatar.png');

const initialPosts = [
  { id: 'ocean', name: '林小满', time: '12分钟前', body: '今天的海，蓝得刚刚好。', avatar: require('@/assets/community/feed-lin.png'), photo: require('@/assets/community/beach.png'), likes: 12, comments: 3 },
  { id: 'game', name: '七喜', time: '35分钟前', body: '今晚有人一起玩海龟汤吗？', avatar: require('@/assets/community/feed-qixi.png'), photo: null, likes: 5, comments: 2 },
];

export default function FeedScreen() {
  const [posts, setPosts] = useState(initialPosts);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [commentPost, setCommentPost] = useState<string>();

  function publish() {
    const body = draft.trim();
    if (!body) return;
    setPosts(current => [{ id: String(Date.now()), name: '听潮的人', time: '刚刚', body, avatar: ownAvatar, photo: null, likes: 0, comments: 0 }, ...current]);
    setDraft('');
    setIsComposing(false);
  }

  return (
    <CommunityPage title="动态" action={(
      <Pressable accessibilityRole="button" onPress={() => setIsComposing(!isComposing)} style={styles.publish}>
        <Image source={require('@/assets/community/publish.svg')} style={styles.publishIcon} />
        <Text style={styles.publishText}>发布</Text>
      </Pressable>
    )}>
      {isComposing && (
        <View style={styles.composer}>
          <TextInput accessibilityLabel="动态内容" placeholder="分享此刻的想法" placeholderTextColor={colors.secondary} multiline maxLength={500} value={draft} onChangeText={setDraft} style={styles.input} />
          <CommunityAction label="发布动态" onPress={publish} />
        </View>
      )}
      <View style={styles.list}>
        {posts.map(post => (
          <View key={post.id} style={styles.post}>
            <View style={styles.author}>
              <Image source={post.avatar} style={styles.avatar} contentFit="cover" />
              <View>
                <Text style={styles.name}>{post.name}</Text>
                <Text style={styles.muted}>{post.time}</Text>
              </View>
            </View>
            <Text style={styles.body}>{post.body}</Text>
            {post.photo && <Image source={post.photo} style={styles.photo} contentFit="cover" />}
            <View style={styles.actions}>
              <Pressable accessibilityLabel="点赞" accessibilityRole="button" accessibilityState={{ selected: !!liked[post.id] }} onPress={() => setLiked(current => ({ ...current, [post.id]: !current[post.id] }))} style={styles.stat}>
                <Image source={likeIcon} style={styles.statIcon} tintColor={liked[post.id] ? colors.blue : undefined} />
                <Text style={styles.muted}>{post.likes + (liked[post.id] ? 1 : 0)}</Text>
              </Pressable>
              <Pressable accessibilityLabel="评论" accessibilityRole="button" onPress={() => setCommentPost(commentPost === post.id ? undefined : post.id)} style={styles.stat}>
                <Image source={commentIcon} style={styles.statIcon} />
                <Text style={styles.muted}>{post.comments}</Text>
              </Pressable>
            </View>
            {commentPost === post.id && <Text style={styles.muted}>评论暂未开放</Text>}
          </View>
        ))}
      </View>
    </CommunityPage>
  );
}

const styles = StyleSheet.create({
  publish: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.blue, borderRadius: 18, paddingHorizontal: 13, minHeight: 34 },
  publishIcon: { width: 17, height: 17 },
  publishText: { color: '#FFFFFF', fontSize: 15 },
  composer: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 12, marginVertical: 8 },
  input: { minHeight: 60, color: colors.ink, fontSize: 16 },
  list: { marginTop: 12, borderTopWidth: 1, borderTopColor: colors.line },
  post: { paddingTop: 19, paddingBottom: 12, marginLeft: 12, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 12 },
  author: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 53, height: 53, borderRadius: 27 },
  name: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  muted: { color: colors.secondary, fontSize: 14 },
  body: { color: colors.ink, fontSize: 18, lineHeight: 25 },
  photo: { width: '100%', aspectRatio: 353 / 206, borderRadius: 14 },
  actions: { flexDirection: 'row', gap: 35 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 28 },
  statIcon: { width: 22, height: 22 },
});
