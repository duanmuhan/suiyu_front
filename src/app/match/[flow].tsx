import { Image } from 'expo-image';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { CommunityAction, CommunityPage, communityColors as colors } from '@/components/community-page';
import { receivedBottles } from '@/services/received-bottles';
import { useAppFrame } from '@/hooks/use-app-frame';

const titles = { voice: '语音匹配', video: '视频匹配', photo: '照片匹配', bottle: '漂流瓶' };
const photos = [require('@/assets/community/beach.png'), require('@/assets/match/ocean.png')];

function leave() {
  router.dismissTo('/home');
}

export default function MatchFlowScreen() {
  const { flow, bottleId } = useLocalSearchParams<{ flow: string; bottleId?: string }>();
  const { frame } = useAppFrame();
  if (flow !== 'voice' && flow !== 'video' && flow !== 'photo' && flow !== 'bottle') {
    return <Redirect href="/home" />;
  }
  return (
    <View style={frame ? [styles.frame, frame] : styles.screen}>
      <CommunityPage title={titles[flow]} onBack={leave}>
        <View style={styles.panel}>
          {flow === 'bottle' ? <Bottle key={bottleId} bottleId={bottleId} /> : <Pairing key={flow} flow={flow} />}
        </View>
      </CommunityPage>
    </View>
  );
}

function Button({ label, onPress, disabled = false }: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, (disabled || pressed) && styles.dim]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

function Pairing({ flow }: { flow: 'voice' | 'video' | 'photo' }) {
  const [stage, setStage] = useState<'choose' | 'waiting' | 'paired'>(flow === 'photo' ? 'choose' : 'waiting');
  const [photo, setPhoto] = useState(0);
  const [muted, setMuted] = useState(false);
  const [camera, setCamera] = useState(true);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (stage === 'waiting') {
      const timer = setTimeout(() => setStage('paired'), 3000);
      return () => clearTimeout(timer);
    }
    if (stage === 'paired' && flow !== 'photo') {
      const clock = setInterval(() => setSeconds(value => value + 1), 1000);
      return () => clearInterval(clock);
    }
  }, [flow, stage]);

  if (stage === 'choose') {
    return (
      <>
        <Image source={photos[photo]} style={styles.photo} />
        <Text style={styles.note}>选择一张示例照片体验匹配，照片仅在本机展示</Text>
        <CommunityAction label="换一张" onPress={() => setPhoto(1 - photo)} />
        <Button label="开始匹配" onPress={() => setStage('waiting')} />
      </>
    );
  }
  if (stage === 'waiting') {
    const icon = flow === 'voice' ? require('@/assets/match/phone.svg') : require('@/assets/match/video.svg');
    return (
      <>
        {flow === 'photo' ? <Image source={photos[photo]} style={styles.photo} /> :
          <View style={styles.ring}><Image source={icon} style={styles.icon} tintColor={colors.blue} /></View>}
        <Text style={styles.title}>正在寻找有缘人…</Text>
        <Text style={styles.note}>模拟匹配 · 仅在本机体验</Text>
        <Button label="取消匹配" onPress={leave} />
      </>
    );
  }
  if (flow === 'photo') {
    return (
      <>
        <Image source={photos[1 - photo]} style={styles.photo} />
        <Text style={styles.title}>林小满的海边日记</Text>
        <Text style={styles.note}>模拟交换完成 · 示例照片</Text>
        <Button label="再选一张" onPress={() => setStage('choose')} />
      </>
    );
  }
  const duration = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
  return (
    <>
      <Image source={require('@/assets/community/lin.png')}
        style={flow === 'video' && camera ? styles.photo : styles.avatar} />
      <Text style={styles.title}>林小满</Text>
      <Text style={styles.note}>模拟{flow === 'voice' ? '语音' : '视频'}通话 · {duration}</Text>
      <View style={styles.controls}>
        <CommunityAction label={muted ? '解除静音' : '静音'} onPress={() => setMuted(!muted)} />
        {flow === 'video' && <CommunityAction label={camera ? '关闭画面' : '开启画面'} onPress={() => setCamera(!camera)} />}
      </View>
      <Button label="挂断" onPress={leave} />
    </>
  );
}

function Bottle({ bottleId }: { bottleId?: string }) {
  const [index, setIndex] = useState(() => receivedBottles.findIndex(item => item.id === bottleId));
  const [writing, setWriting] = useState(false);
  const [draft, setDraft] = useState('');
  const [bottles, setBottles] = useState(() => receivedBottles.map(item => item.message));
  const [thrown, setThrown] = useState(false);

  function throwBottle() {
    if (!draft.trim()) return;
    setBottles([...bottles, draft.trim()]);
    setIndex(bottles.length - 1);
    setDraft('');
    setWriting(false);
    setThrown(true);
  }

  return (
    <>
      <Image source={photos[1]} style={styles.sea} />
      {writing ? (
        <>
          <TextInput multiline maxLength={300} style={styles.paper} placeholder="写给下一位捞到瓶子的人…"
            placeholderTextColor={colors.secondary} value={draft} onChangeText={setDraft} />
          <Button label="扔进海里" disabled={!draft.trim()} onPress={throwBottle} />
          <CommunityAction label="取消" onPress={() => setWriting(false)} />
        </>
      ) : (
        <>
          {thrown ? <Text style={styles.title}>瓶子已漂走</Text> :
            index >= 0 && <Text style={styles.paper}>{bottles[index]}</Text>}
          <Text style={styles.note}>本地体验 · 瓶子仅在本次页面停留期间保存</Text>
          <Button disabled={!bottles.length} label={!bottles.length ? '暂无漂流瓶' : index < 0 || thrown ? '捞一个瓶子' : '再捞一个'} onPress={() => {
            setIndex((index + 1) % bottles.length);
            setThrown(false);
          }} />
          <CommunityAction label="写一个瓶子" onPress={() => setWriting(true)} />
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  frame: { margin: 'auto', overflow: 'hidden' },
  panel: { alignItems: 'center', gap: 18, paddingTop: 24 },
  photo: { width: '100%', aspectRatio: 1, borderRadius: 28 },
  sea: { width: '100%', height: 168, borderRadius: 24 },
  avatar: { width: 144, height: 144, borderRadius: 72, marginVertical: 44 },
  ring: { width: 196, height: 196, borderRadius: 98, backgroundColor: '#DCEEFF', borderWidth: 18,
    borderColor: '#EAF4FF', alignItems: 'center', justifyContent: 'center', marginVertical: 36 },
  icon: { width: 66, height: 66 },
  title: { color: colors.ink, fontSize: 23, fontWeight: '700' },
  note: { color: colors.secondary, fontSize: 14, textAlign: 'center' },
  controls: { flexDirection: 'row', gap: 32 },
  paper: { width: '100%', padding: 20, minHeight: 132, backgroundColor: 'white', borderRadius: 18,
    fontSize: 17, lineHeight: 27, color: colors.ink, textAlignVertical: 'top' },
  button: { width: '100%', borderRadius: 26, paddingVertical: 15, alignItems: 'center', backgroundColor: colors.blue },
  buttonText: { fontSize: 17, fontWeight: '700', color: 'white' },
  dim: { opacity: 0.55 },
});
