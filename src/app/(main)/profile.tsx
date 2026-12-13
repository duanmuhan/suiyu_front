import { router } from 'expo-router';
import { getProfile, logout, saveTags } from '@/services/phone-auth';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { CommunityPage, communityColors as colors } from '@/components/community-page';

const cover = require('@/assets/match/ocean.png');
const avatar = require('@/assets/community/profile-avatar.png');

export default function ProfileScreen() {
  const [profile, setProfile] = useState({ name: getProfile()?.username ?? '随遇用户', bio: '喜欢看海，也喜欢听故事。', tags: getProfile()?.tags ?? [] });
  const [draft, setDraft] = useState<typeof profile>();

  const [tag, setTag] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function withTag(tags: string[]) {
    const value = tag.trim();
    if (!value || tags.includes(value)) return tags;
    if (Array.from(value).length > 12) throw new Error('每个标签最多 12 个字符');
    if (tags.length >= 8) throw new Error('最多添加 8 个标签');
    return [...tags, value];
  }

  function addTag() {
    if (!draft || saving) return;
    try {
      setDraft({ ...draft, tags: withTag(draft.tags) });
      setTag('');
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function toggleEdit() {
    if (!draft) {
      setDraft(profile);
      return;
    }
    if (!draft.name.trim()) return;
    try {
      setSaving(true);
      const tags = withTag(draft.tags);
      const saved = tags === profile.tags ? tags : await saveTags(tags);
      setProfile({ name: draft.name.trim(), bio: draft.bio.trim(), tags: saved });
      setDraft(undefined);
      setTag('');
      setError('');
    } catch (e) {
      setError(e instanceof TypeError ? '网络异常，请重试' : (e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <CommunityPage padding={0}>
      <View style={styles.cover}>
        <Image source={cover} style={StyleSheet.absoluteFill} contentFit="cover" />
        <Text accessibilityRole="header" style={styles.title}>我的</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.card}>
          <View style={styles.identity}>
            <Image source={getProfile()?.avatar ?? avatar} style={styles.avatar} contentFit="cover" />
            <View style={styles.identityText}>
              {draft ? (
                <TextInput editable={!saving} accessibilityLabel="昵称" value={draft.name} maxLength={24} onChangeText={name => setDraft({ ...draft, name })} style={[styles.name, styles.input]} />
              ) : <Text style={styles.name}>{profile.name}</Text>}
              <Text style={styles.label}>个人资料</Text>
            </View>
          </View>
          {draft ? (
            <TextInput editable={!saving} accessibilityLabel="个性签名" value={draft.bio} multiline maxLength={120} onChangeText={bio => setDraft({ ...draft, bio })} style={[styles.bio, styles.input]} />
          ) : <Text style={styles.bio}>{profile.bio}</Text>}
          <View style={styles.tags}>
            {(draft ?? profile).tags.map(value => draft ? (
              <Pressable key={value} disabled={saving} accessibilityRole="button" accessibilityLabel={'移除标签' + value}
                onPress={() => { setDraft({ ...draft, tags: draft.tags.filter(t => t !== value) }); setError(''); }}>
                <Text style={styles.chip}>{value}  ×</Text>
              </Pressable>
            ) : <Text key={value} style={styles.chip}>{value}</Text>)}
            {!draft && !profile.tags.length && <Text style={styles.label}>编辑资料，添加你的兴趣标签</Text>}
          </View>
          {draft && (
            <View style={styles.tagEditor}>
              <TextInput accessibilityLabel="兴趣标签" editable={!saving} style={[styles.input, styles.tagInput]}
                placeholder="添加标签（最多 8 个）" value={tag} onChangeText={setTag} onSubmitEditing={addTag} />
              <Pressable accessibilityRole="button" disabled={saving} onPress={addTag}><Text style={styles.chip}>＋ 添加</Text></Pressable>
            </View>
          )}
          {!!error && <Text style={styles.error}>{error}</Text>}
        </View>
        <Text accessibilityRole="header" style={styles.heading}>基本信息</Text>
        <View style={styles.card}>
          <View style={[styles.row, styles.divided]}>
            <Text style={styles.label}>性别</Text>
            <Text style={styles.value}>女</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>年龄</Text>
            <Text style={styles.value}>26 岁</Text>
          </View>
        </View>
        <Pressable accessibilityRole="button" onPress={toggleEdit} disabled={saving || (!!draft && !draft.name.trim())} style={styles.button}>
          <Text style={styles.buttonText}>{saving ? '保存中…' : draft ? '保存资料' : '编辑资料'}</Text>
        </Pressable>
      </View>
      <Pressable accessibilityRole="button" disabled={saving} onPress={async () => { await logout(); router.replace('/login'); }}>
        <Text style={[styles.label, { textAlign: 'center', padding: 18 }]}>退出登录</Text>
      </Pressable>
    </CommunityPage>
  );
}

const styles = StyleSheet.create({
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 16 },
  chip: { backgroundColor: '#EAF2FF', color: '#265AC5', fontSize: 14, fontWeight: '600', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18, overflow: 'hidden' },
  tagEditor: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  tagInput: { flex: 1, minHeight: 44, color: colors.ink },
  error: { color: '#B33D42', marginBottom: 12 },
  cover: { height: 209, padding: 24, overflow: 'hidden' },
  title: { fontSize: 24, fontWeight: '800', color: colors.ink },
  content: { marginHorizontal: 24, marginTop: -49 },
  card: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#C5D9FA', borderRadius: 17, paddingHorizontal: 15 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 18, minHeight: 110, borderBottomColor: colors.line, borderBottomWidth: 1 },
  identityText: { flex: 1, gap: 3 },
  avatar: { width: 76, height: 76, borderRadius: 38 },
  name: { color: colors.ink, fontSize: 22, fontWeight: '800' },
  bio: { minHeight: 76, paddingTop: 21, paddingBottom: 14, color: colors.ink, fontSize: 16 },
  input: { backgroundColor: '#F5F8FC', borderRadius: 8, paddingHorizontal: 8 },
  heading: { color: colors.ink, fontSize: 18, fontWeight: '800', marginTop: 32, marginBottom: 18 },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  divided: { borderBottomColor: colors.line, borderBottomWidth: 1 },
  label: { color: colors.secondary, fontSize: 14 },
  value: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  button: { marginTop: 58, minHeight: 50, borderRadius: 12, backgroundColor: '#2D6BFA', alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});

