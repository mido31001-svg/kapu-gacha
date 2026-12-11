import React, { useState, useEffect, useRef, useMemo } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Animated, Easing, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const START_LANG = 'ja';
const STORE_KEY = 'kapu-gacha-data-v1';
const LANG_KEY = 'kapu-gacha-lang';
const RARE_CHANCE = 0.15;
const ND = Platform.OS !== 'web';

const I18N = {
  ja: {
    tagline: '🌷 休日の朝に、新しい趣味をひとつ',
    langLabel: '言語を切りかえる（日本語 / 英語）',
    tabGacha: '🎰 ガチャ',
    tabBook: '📖 スタンプ帳',
    kapuName: 'ガチャの妖精 カプ',
    moodTitle: 'きぶん',
    timeTitle: 'じかん',
    moods: { outside: '🌳 外に出たい', home: '🛋 家でまったり', hands: '✋ 手を動かす', food: '🍳 おいしいもの' },
    times: { '1h': '⏱ 1時間', half: '🌤 半日', day: '☀️ 1日' },
    autoHint: 'きぶんを選ばないと、カプにおまかせだよ',
    spin: 'カプ、回して！',
    spinning: 'くるくる…',
    open: 'カプセルをあける！',
    rareBadge: '✨ RARE ✨',
    newCapsule: 'カプセルが出た！',
    missionBadge: '🎯 今日のミッション',
    rareMissionBadge: '✨ レアミッション ✨',
    rareNote: 'クリアすると金色スタンプ！',
    stepsTitle: 'やることリスト',
    progress: 'チェック {n} / 3',
    done: 'やってみた！',
    clear: 'CLEAR!',
    goBook: '📖 スタンプ帳を見る',
    again: '🎰 もう一回まわす',
    reroll: 'べつのミッションにする',
    kapuHello: 'おはよ！今日はどんな気分？🌷',
    kapu_outside: '外の空気、気持ちいいよね！🌳',
    kapu_home: 'おうち時間も立派な冒険だよ🛋',
    kapu_hands: '手を動かすと元気が出るよね✋',
    kapu_food: 'おいしいもの、だいすき！🍳',
    kapuTime: 'いいね！準備ができたら回してね🎰',
    kapuSpin: 'くるくる…なにが出るかな？',
    kapuCapsule: 'カプセルが出たよ！あけてみて！',
    kapuCapsuleRare: 'わわっ！金色のレアカプセル！✨',
    kapuMission: 'これが今日のミッション！できたらチェックしてね',
    kapuRareMission: 'レアミッションだよ！ちょっと特別な一日に✨',
    kapuStep: 'その調子！いいかんじ👍',
    kapuAllChecked: 'ぜんぶできたね！「やってみた！」を押して！',
    kapuNeedCheck: 'チェックをぜんぶつけたら押してね。あと少し💪',
    kapuClear: 'やったね！スタンプをおしたよ🌷',
    kapuClearRare: 'すごい！金色スタンプゲット！✨',
    kapuBook: 'スタンプ、いっぱい集めようね📖',
    kapuBookEmpty: 'まだスタンプがないよ。ガチャを回してみよう！',
    kapuBookFull: '全部コンプリート！趣味マスターだね👑',
    bookTitle: '📖 わたしのスタンプ帳',
    bookCount: 'ためした趣味 {n} / {total}',
    clearsLabel: 'クリア回数',
    goldLabel: '金色スタンプ',
    countUnit: '{n}回',
    pieceUnit: '{n}個',
    goGacha: '🎰 ガチャへ行く',
    firstClear: 'はじめてクリア',
    clearedCount: 'クリアした回数',
    tapStamp: 'スタンプをタップすると、くわしく見られるよ',
    notYet: 'まだ出会っていない趣味',
    reset: 'スタンプ帳をリセット',
    resetConfirm: '本当に消す？もう一度押すとリセット',
    cancel: 'やめる',
    closeDetail: '閉じる',
    missions: {
      o1: { name: '近所の「まる」を10個撮る', steps: ['散歩コースを決める', 'まるいものを探して撮る', 'お気に入りの1枚をえらぶ'] },
      o2: { name: '公園で葉っぱ図鑑づくり', steps: ['近くの公園へ行く', '形のちがう葉っぱを5枚集める', '名前を調べてメモする'] },
      o3: { name: '行ったことのない駅まで自転車さんぽ', steps: ['行き先の駅を決める', '気になるお店に寄り道する', '駅で記念の1枚を撮る'] },
      o4: { name: 'ひとりピクニックに出かける', steps: ['お弁当かパンを用意する', '景色のいい場所を探す', '30分ぼーっと過ごす'] },
      h1: { name: '積ん読の本を1章だけ読む', steps: ['本を1冊えらぶ', '好きな飲み物を用意する', '心に残った一文をメモする'] },
      h2: { name: '知らないジャンルの音楽を聴く', steps: ['ジャンルを1つ決める', 'アルバムを1枚通して聴く', '好きな曲を3つえらぶ'] },
      h3: { name: 'ジグソーパズルに挑戦', steps: ['300ピースくらいのパズルを用意', '外わくから組み立てる', '完成したら写真を撮る'] },
      h4: { name: 'シリーズ映画を一気見する', steps: ['見たいシリーズを決める', 'おやつと飲み物を用意する', '1作ごとに感想をひとことメモ'] },
      c1: { name: 'はじめての水彩スケッチ', steps: ['描くものを1つ決める', 'えんぴつで下書きする', '3色だけで色をぬる'] },
      c2: { name: 'かぎ針でコースターを編む', steps: ['毛糸とかぎ針を用意する', '基本の編み方を調べる', '1枚完成させる'] },
      c3: { name: '切り絵のしおりを作る', steps: ['色紙とカッターを用意する', '好きな形を下書きする', '切りぬいてしおりにする'] },
      c4: { name: '小さな寄せ植えをつくる', steps: ['鉢と土を用意する', '植物を2〜3種類えらぶ', '置き場所を決めて水やり'] },
      f1: { name: 'フライパンでパンを焼く', steps: ['生地をこねる', '発酵するまで待つ', '焼いて、ひと口味見'] },
      f2: { name: 'ハンドドリップでコーヒーを淹れる', steps: ['コーヒー豆をえらぶ', 'お湯の温度をはかる', '味のメモを残す'] },
      f3: { name: 'となり町で食べ歩き', steps: ['気になるお店を3つ調べる', '1軒目で看板メニューを食べる', 'いちばんおいしかった店を決める'] },
      f4: { name: '季節のフルーツでジャムづくり', steps: ['フルーツを買う', '砂糖といっしょに煮つめる', 'びんにつめてラベルを書く'] },
      r1: { name: '朝焼けを見に、早起き散歩', steps: ['日の出の時間を調べる', '見晴らしのいい場所へ行く', '空の色を3枚撮る'] },
      r2: { name: '1年後の自分に手紙を書く', steps: ['便せんと封筒を用意する', '今の気持ちを書く', '封をして開ける日を書く'] },
      r3: { name: '陶芸体験で器をつくる', steps: ['体験教室を予約する', 'ろくろに挑戦する', '焼き上がりの日をメモする'] },
      r4: { name: 'おうちで手巻き寿司パーティー', steps: ['好きなネタを3種類買う', '酢飯をつくる', '自分だけの1本を巻く'] },
    },
  },
  en: {
    tagline: '🌷 One new hobby for your day off',
    langLabel: 'Switch language (Japanese / English)',
    tabGacha: '🎰 Gacha',
    tabBook: '📖 Stamps',
    kapuName: 'Kapu, the gacha fairy',
    moodTitle: 'Mood',
    timeTitle: 'Time',
    moods: { outside: '🌳 Go outside', home: '🛋 Relax at home', hands: '✋ Make something', food: '🍳 Tasty food' },
    times: { '1h': '⏱ 1 hour', half: '🌤 Half day', day: '☀️ Full day' },
    autoHint: 'No mood picked? Kapu will choose for you',
    spin: 'Spin it, Kapu!',
    spinning: 'Spinning…',
    open: 'Open the capsule!',
    rareBadge: '✨ RARE ✨',
    newCapsule: 'You got a capsule!',
    missionBadge: "🎯 Today's mission",
    rareMissionBadge: '✨ Rare mission ✨',
    rareNote: 'Clear it to get a gold stamp!',
    stepsTitle: 'To-do list',
    progress: 'Checked {n} / 3',
    done: 'I did it!',
    clear: 'CLEAR!',
    goBook: '📖 See my stamps',
    again: '🎰 Spin again',
    reroll: 'Try a different mission',
    kapuHello: "Morning! How are you feeling today? 🌷",
    kapu_outside: 'Fresh air feels great! 🌳',
    kapu_home: 'Home time can be an adventure too 🛋',
    kapu_hands: 'Making things gives you energy ✋',
    kapu_food: 'Yum, I love tasty food! 🍳',
    kapuTime: "Nice! Spin when you're ready 🎰",
    kapuSpin: "Round and round… what will it be?",
    kapuCapsule: 'A capsule came out! Open it!',
    kapuCapsuleRare: 'Wow! A golden rare capsule! ✨',
    kapuMission: "Here's today's mission! Check off each step",
    kapuRareMission: "A rare mission! Make today special ✨",
    kapuStep: "You're doing great! 👍",
    kapuAllChecked: 'All done! Now tap "I did it!"',
    kapuNeedCheck: 'Check every step first. Almost there 💪',
    kapuClear: 'Yay! You got a stamp 🌷',
    kapuClearRare: 'Amazing! A gold stamp! ✨',
    kapuBook: "Let's collect lots of stamps 📖",
    kapuBookEmpty: 'No stamps yet. Go spin the gacha!',
    kapuBookFull: "You got them all! Hobby master 👑",
    bookTitle: '📖 My stamp book',
    bookCount: 'Hobbies tried {n} / {total}',
    clearsLabel: 'Missions cleared',
    goldLabel: 'Gold stamps',
    countUnit: '{n}',
    pieceUnit: '{n}',
    goGacha: '🎰 Go to the gacha',
    firstClear: 'First cleared',
    clearedCount: 'Times cleared',
    tapStamp: 'Tap a stamp to see details',
    notYet: 'A hobby you have not met yet',
    reset: 'Reset stamp book',
    resetConfirm: 'Really erase? Tap again to reset',
    cancel: 'Cancel',
    closeDetail: 'Close',
    missions: {
      o1: { name: 'Photo walk: find 10 round things', steps: ['Pick a walking route', 'Find and shoot round things', 'Choose your favorite shot'] },
      o2: { name: 'Make a leaf guide at the park', steps: ['Go to a nearby park', 'Collect 5 leaves with different shapes', 'Look up their names and take notes'] },
      o3: { name: "Bike to a station you've never visited", steps: ['Choose a station to ride to', 'Stop at a shop that catches your eye', 'Take a souvenir photo at the station'] },
      o4: { name: 'Have a solo picnic', steps: ['Pack a lunch or some bread', 'Find a spot with a nice view', 'Relax and do nothing for 30 minutes'] },
      h1: { name: 'Read one chapter of an unread book', steps: ['Pick a book', 'Make your favorite drink', 'Write down a line you liked'] },
      h2: { name: 'Listen to a new music genre', steps: ['Pick one genre', 'Listen to a whole album', 'Choose your top 3 songs'] },
      h3: { name: 'Try a jigsaw puzzle', steps: ['Get a puzzle of about 300 pieces', 'Start with the edges', "Take a photo when it's done"] },
      h4: { name: 'Binge a movie series', steps: ['Choose a series to watch', 'Get snacks and drinks ready', 'Write a one-line review for each movie'] },
      c1: { name: 'Your first watercolor sketch', steps: ['Choose one thing to draw', 'Sketch it in pencil', 'Paint with only 3 colors'] },
      c2: { name: 'Crochet a coaster', steps: ['Get yarn and a crochet hook', 'Learn the basic stitch', 'Finish one coaster'] },
      c3: { name: 'Make a paper-cut bookmark', steps: ['Get colored paper and a cutter', 'Draw a shape you like', 'Cut it out and make a bookmark'] },
      c4: { name: 'Make a mini plant pot', steps: ['Get a pot and soil', 'Pick 2 or 3 plants', 'Find a spot and water them'] },
      f1: { name: 'Bake bread in a frying pan', steps: ['Knead the dough', 'Wait for it to rise', 'Cook it and take a bite'] },
      f2: { name: 'Make pour-over coffee', steps: ['Choose your beans', 'Check the water temperature', 'Write notes on the taste'] },
      f3: { name: 'Food walk in the next town', steps: ['Find 3 shops you want to try', 'Try the signature dish at the first one', 'Pick your favorite place'] },
      f4: { name: 'Make jam with seasonal fruit', steps: ['Buy some fruit', 'Cook it down with sugar', 'Fill a jar and write a label'] },
      r1: { name: 'Wake up early to see the sunrise', steps: ['Check the sunrise time', 'Go to a place with a wide view', 'Take 3 photos of the sky'] },
      r2: { name: 'Write a letter to yourself in one year', steps: ['Get paper and an envelope', 'Write how you feel now', 'Seal it and write the opening date'] },
      r3: { name: 'Make a bowl at a pottery class', steps: ['Book a pottery class', 'Try the pottery wheel', "Note the day it'll be ready"] },
      r4: { name: 'Hand-roll sushi party at home', steps: ['Buy 3 kinds of toppings', 'Make the sushi rice', 'Roll your own special one'] },
    },
  },
};

const C = {
  bg: '#E8F7F2', ink: '#3D5A57', sub: '#6E9A92', mint: '#7FD1BE', mintDeep: '#2F9A82', mintLine: '#CDEBE2',
  pink: '#FF8FA8', pinkSoft: '#FFB7C9', pinkBtn: '#E35D7E', pinkDark: '#B8405E', white: '#FFFFFF',
  gold: '#F5B700', goldSoft: '#FFE066', goldBg: '#FFF6D6', goldText: '#8A6100',
};

const MOODS = ['outside', 'home', 'hands', 'food'];
const TIMES = ['1h', 'half', 'day'];
const ALL = ['1h', 'half', 'day'];
const MISSIONS = [
  { id: 'o1', emoji: '📷', mood: 'outside', times: ['1h', 'half'] },
  { id: 'o2', emoji: '🌿', mood: 'outside', times: ['1h', 'half'] },
  { id: 'o3', emoji: '🚲', mood: 'outside', times: ['half', 'day'] },
  { id: 'o4', emoji: '🧺', mood: 'outside', times: ['half', 'day'] },
  { id: 'h1', emoji: '📚', mood: 'home', times: ['1h'] },
  { id: 'h2', emoji: '🎧', mood: 'home', times: ['1h', 'half'] },
  { id: 'h3', emoji: '🧩', mood: 'home', times: ['half', 'day'] },
  { id: 'h4', emoji: '🎬', mood: 'home', times: ['day'] },
  { id: 'c1', emoji: '🎨', mood: 'hands', times: ['1h', 'half'] },
  { id: 'c2', emoji: '🧶', mood: 'hands', times: ['half', 'day'] },
  { id: 'c3', emoji: '✂️', mood: 'hands', times: ['1h'] },
  { id: 'c4', emoji: '🪴', mood: 'hands', times: ['half', 'day'] },
  { id: 'f1', emoji: '🍞', mood: 'food', times: ['half'] },
  { id: 'f2', emoji: '☕', mood: 'food', times: ['1h', 'half'] },
  { id: 'f3', emoji: '🍜', mood: 'food', times: ['half', 'day'] },
  { id: 'f4', emoji: '🍓', mood: 'food', times: ['1h', 'half', 'day'] },
  { id: 'r1', emoji: '🌅', mood: 'outside', times: ALL, rare: true },
  { id: 'r2', emoji: '✉️', mood: 'home', times: ALL, rare: true },
  { id: 'r3', emoji: '🏺', mood: 'hands', times: ALL, rare: true },
  { id: 'r4', emoji: '🍣', mood: 'food', times: ALL, rare: true },
];
const MISSION_MAP = MISSIONS.reduce((acc, m) => { acc[m.id] = m; return acc; }, {});
const TOTAL = MISSIONS.length;
const CAP_COLORS = ['#FFB7C9', '#9FE0CF', '#C9B6F7', '#A8DDF5'];
const DOME_BALLS = [
  { c: '#FFB7C9', x: 12, y: 92 }, { c: '#9FE0CF', x: 46, y: 98 }, { c: '#FFE066', x: 80, y: 94 },
  { c: '#C9B6F7', x: 114, y: 90 }, { c: '#A8DDF5', x: 28, y: 62 }, { c: '#FF8FA8', x: 62, y: 66 },
  { c: '#7FD1BE', x: 96, y: 60 }, { c: '#FFD6A5', x: 46, y: 34 }, { c: '#FFB7C9', x: 80, y: 32 },
];

const fill = (s, vars) => String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));
const fmtDate = (iso) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()}`; };

function pickMission(mood, time, lastId) {
  const rare = Math.random() < RARE_CHANCE;
  let pool = MISSIONS.filter((m) => !!m.rare === rare && m.mood === mood && m.times.includes(time));
  if (!rare && pool.length > 1) pool = pool.filter((m) => m.id !== lastId);
  if (pool.length === 0) pool = MISSIONS.filter((m) => !m.rare && m.mood === mood);
  return pool[Math.floor(Math.random() * pool.length)];
}

function Kapu({ size = 72, gold }) {
  const inner = size - 8;
  const eye = inner * 0.11;
  const mw = inner * 0.18;
  return (
    <View style={[styles.kapu, { width: size, height: size, borderRadius: size / 2 }]}>
      <View style={{ height: inner / 2, backgroundColor: gold ? C.goldSoft : C.pinkSoft }} />
      <View style={[styles.kapuEye, { width: eye, height: eye, borderRadius: eye / 2, top: inner * 0.55, left: inner * 0.28 }]} />
      <View style={[styles.kapuEye, { width: eye, height: eye, borderRadius: eye / 2, top: inner * 0.55, right: inner * 0.28 }]} />
      <View style={[styles.kapuCheek, { width: eye * 1.4, height: eye * 0.8, borderRadius: eye, top: inner * 0.68, left: inner * 0.12 }]} />
      <View style={[styles.kapuCheek, { width: eye * 1.4, height: eye * 0.8, borderRadius: eye, top: inner * 0.68, right: inner * 0.12 }]} />
      <View style={{ position: 'absolute', top: inner * 0.72, left: (inner - mw) / 2, width: mw, height: mw / 2, borderBottomLeftRadius: mw / 2, borderBottomRightRadius: mw / 2, backgroundColor: C.pink }} />
    </View>
  );
}

function KapuTalk({ text, name, gold, testID }) {
  return (
    <View style={styles.talkRow} testID={testID}>
      <View style={{ alignItems: 'center' }}>
        <Kapu size={72} gold={gold} />
        <Text style={styles.kapuName}>{name}</Text>
      </View>
      <View style={styles.bubbleWrap}>
        <View style={styles.bubbleTail} />
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{text}</Text>
        </View>
      </View>
    </View>
  );
}

function Chip({ label, on, onPress, testID, color, disabled }) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!on, disabled: !!disabled }}
      style={({ pressed }) => [styles.chip, on && { backgroundColor: color, borderColor: color }, pressed && { opacity: 0.75 }]}
    >
      <Text style={[styles.chipText, on && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

function BigButton({ label, onPress, testID, color = C.pinkBtn, dark = C.pinkDark, disabled }) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.bigBtn, { backgroundColor: color, borderBottomColor: dark }, pressed && { transform: [{ translateY: 2 }], borderBottomWidth: 2 }, disabled && { opacity: 0.6 }]}
    >
      <Text style={styles.bigBtnText}>{label}</Text>
    </Pressable>
  );
}

function Main() {
  const [lang, setLang] = useState(START_LANG);
  const [tab, setTab] = useState('gacha');
  const [mood, setMood] = useState(null);
  const [time, setTime] = useState('half');
  const [phase, setPhase] = useState('idle');
  const [current, setCurrent] = useState(null);
  const [stamps, setStamps] = useState([]);
  const [speech, setSpeech] = useState('kapuHello');
  const [selected, setSelected] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const scrollRef = useRef(null);
  const lastIdRef = useRef(null);
  const shake = useRef(new Animated.Value(0)).current;
  const lever = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;
  const stampAnim = useRef(new Animated.Value(0)).current;

  const t = (key) => I18N[lang][key];
  const mText = (id) => I18N[lang].missions[id];

  useEffect(() => {
    (async () => {
      try {
        const l = await AsyncStorage.getItem(LANG_KEY);
        if (l === 'ja' || l === 'en') setLang(l);
        const raw = await AsyncStorage.getItem(STORE_KEY);
        if (raw) {
          const d = JSON.parse(raw);
          if (d && Array.isArray(d.stamps)) setStamps(d.stamps.filter((s) => s && MISSION_MAP[s.missionId]));
          if (d && d.current && MISSION_MAP[d.current.missionId]) {
            setCurrent(d.current);
            setPhase('mission');
            if (d.current.cleared) { stampAnim.setValue(1); setSpeech(d.current.rare ? 'kapuClearRare' : 'kapuClear'); }
            else setSpeech(d.current.rare ? 'kapuRareMission' : 'kapuMission');
          }
        }
      } catch (e) {
        // saving is optional; keep defaults
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      AsyncStorage.setItem(STORE_KEY, JSON.stringify({ stamps, current })).catch(() => {});
    } catch (e) {}
  }, [stamps, current, loaded]);

  const toggleLang = () => {
    const next = lang === 'ja' ? 'en' : 'ja';
    setLang(next);
    try { AsyncStorage.setItem(LANG_KEY, next).catch(() => {}); } catch (e) {}
  };

  const scrollTop = () => { if (scrollRef.current) scrollRef.current.scrollTo({ y: 0, animated: true }); };

  const chooseMood = (m) => {
    if (phase === 'spinning') return;
    const next = mood === m ? null : m;
    setMood(next);
    setSpeech(next ? `kapu_${next}` : 'kapuHello');
  };
  const chooseTime = (tm) => {
    if (phase === 'spinning') return;
    setTime(tm);
    setSpeech('kapuTime');
  };

  const spin = () => {
    if (phase === 'spinning') return;
    const useMood = mood || MOODS[Math.floor(Math.random() * MOODS.length)];
    const m = pickMission(useMood, time, lastIdRef.current);
    lastIdRef.current = m.id;
    setCurrent(null);
    setPhase('spinning');
    setSpeech('kapuSpin');
    shake.setValue(0);
    lever.setValue(0);
    const shakes = [];
    for (let i = 0; i < 8; i++) shakes.push(Animated.timing(shake, { toValue: i % 2 === 0 ? 1 : -1, duration: 80, useNativeDriver: ND }));
    shakes.push(Animated.timing(shake, { toValue: 0, duration: 80, useNativeDriver: ND }));
    Animated.parallel([
      Animated.timing(lever, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: ND }),
      Animated.sequence(shakes),
    ]).start(() => {
      setCurrent({
        missionId: m.id, rare: !!m.rare, checks: [false, false, false], cleared: false,
        color: CAP_COLORS[Math.floor(Math.random() * CAP_COLORS.length)],
      });
      setPhase('capsule');
      setSpeech(m.rare ? 'kapuCapsuleRare' : 'kapuCapsule');
      pop.setValue(0);
      Animated.spring(pop, { toValue: 1, friction: 4, tension: 60, useNativeDriver: ND }).start();
    });
  };

  const openCapsule = () => {
    if (!current) return;
    stampAnim.setValue(0);
    setPhase('mission');
    setSpeech(current.rare ? 'kapuRareMission' : 'kapuMission');
    scrollTop();
  };

  const toggleStep = (i) => {
    if (!current || current.cleared) return;
    const checks = current.checks.map((c, idx) => (idx === i ? !c : c));
    setCurrent({ ...current, checks });
    if (checks.every(Boolean)) setSpeech('kapuAllChecked');
    else if (checks[i]) setSpeech('kapuStep');
    else setSpeech(current.rare ? 'kapuRareMission' : 'kapuMission');
  };

  const complete = () => {
    if (!current || current.cleared) return;
    if (!current.checks.every(Boolean)) { setSpeech('kapuNeedCheck'); return; }
    setStamps((prev) => [...prev, { missionId: current.missionId, rare: current.rare, date: new Date().toISOString() }]);
    setCurrent({ ...current, cleared: true });
    setSpeech(current.rare ? 'kapuClearRare' : 'kapuClear');
    stampAnim.setValue(0);
    Animated.spring(stampAnim, { toValue: 1, friction: 5, tension: 70, useNativeDriver: ND }).start();
  };

  const backToIdle = () => {
    setCurrent(null);
    setPhase('idle');
    setSpeech('kapuHello');
    stampAnim.setValue(0);
    scrollTop();
  };

  const goBook = () => {
    if (current) setSelected(current.missionId);
    setConfirmReset(false);
    setTab('book');
  };
  const goGacha = () => { setConfirmReset(false); setTab('gacha'); };

  const collected = useMemo(() => {
    const map = {};
    const order = [];
    stamps.forEach((s) => {
      if (!map[s.missionId]) { map[s.missionId] = { missionId: s.missionId, first: s.date, count: 0 }; order.push(s.missionId); }
      map[s.missionId].count += 1;
    });
    return order.map((id) => map[id]);
  }, [stamps]);
  const goldCount = stamps.filter((s) => s.rare).length;

  const onReset = () => {
    if (!confirmReset) { setConfirmReset(true); return; }
    setStamps([]);
    setSelected(null);
    setConfirmReset(false);
  };

  // ---------- Gacha screen ----------
  const renderMachine = () => {
    const translateX = shake.interpolate({ inputRange: [-1, 1], outputRange: [-7, 7] });
    const rotate = lever.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
    return (
      <Animated.View style={[styles.machine, { transform: [{ translateX }] }]} testID="gacha-machine">
        <View style={styles.dome}>
          {DOME_BALLS.map((b, i) => (
            <View key={i} style={[styles.domeBall, { backgroundColor: b.c, left: b.x, top: b.y }]} />
          ))}
          <View style={styles.domeShine} />
        </View>
        <View style={styles.base}>
          <View style={styles.slot} />
          <Animated.View style={[styles.lever, { transform: [{ rotate }] }]}>
            <Ionicons name="refresh" size={20} color={C.goldText} />
          </Animated.View>
        </View>
      </Animated.View>
    );
  };

  const renderCapsule = () => {
    if (!current) return null;
    const scale = pop.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] });
    const translateY = pop.interpolate({ inputRange: [0, 1], outputRange: [-40, 0] });
    const top = current.rare ? C.goldSoft : current.color;
    return (
      <View style={styles.capsuleArea} testID="capsule-result">
        <Text style={current.rare ? styles.rareBadge : styles.capsuleLabel}>{current.rare ? t('rareBadge') : t('newCapsule')}</Text>
        <Animated.View style={{ transform: [{ translateY }, { scale }] }}>
          <View style={[styles.capsule, current.rare && styles.capsuleGlow]}>
            <View style={{ flex: 1, backgroundColor: top }} />
            <View style={{ flex: 1, backgroundColor: current.rare ? C.gold : C.white }} />
            <View style={styles.capsuleBand} />
            <Text style={styles.capsuleMark}>{current.rare ? '✨' : '?'}</Text>
          </View>
        </Animated.View>
      </View>
    );
  };

  const renderMissionCard = () => {
    const m = MISSION_MAP[current.missionId];
    const tx = mText(current.missionId);
    const n = current.checks.filter(Boolean).length;
    const sScale = stampAnim.interpolate({ inputRange: [0, 1], outputRange: [2.2, 1] });
    const rare = current.rare;
    return (
      <View>
        <View style={[styles.card, rare && styles.cardRare]} testID="mission-card">
          <View style={[styles.cardBadge, rare && { backgroundColor: C.gold }]}>
            <Text style={[styles.cardBadgeText, rare && { color: '#4A3300' }]}>{rare ? t('rareMissionBadge') : t('missionBadge')}</Text>
          </View>
          <Text style={styles.cardEmoji}>{m.emoji}</Text>
          <Text style={styles.cardName} testID="mission-name">{tx.name}</Text>
          <Text style={styles.cardMeta}>{t('moods')[m.mood]}{'  ·  '}{t('times')[time]}</Text>
          {rare ? <Text style={styles.rareNote}>{t('rareNote')}</Text> : null}
          <View style={styles.stepsHead}>
            <Text style={styles.stepsTitle}>{t('stepsTitle')}</Text>
            <Text style={styles.stepsCount} testID="step-progress">{fill(t('progress'), { n })}</Text>
          </View>
          {tx.steps.map((s, i) => {
            const on = current.checks[i];
            return (
              <Pressable
                key={i}
                testID={`step-${i}`}
                onPress={() => toggleStep(i)}
                accessibilityRole="checkbox"
                accessibilityLabel={s}
                accessibilityState={{ checked: on }}
                style={({ pressed }) => [styles.step, pressed && { opacity: 0.7 }]}
              >
                <View style={[styles.box, on && styles.boxOn, rare && { borderColor: C.gold }, rare && on && { backgroundColor: C.gold }]}>
                  {on ? <Ionicons name="checkmark" size={16} color={C.white} /> : null}
                </View>
                <Text style={[styles.stepText, on && styles.stepTextOn]}>{s}</Text>
              </Pressable>
            );
          })}
          {current.cleared ? (
            <Animated.View pointerEvents="none" testID="clear-stamp" style={[styles.clearStamp, rare && { borderColor: C.gold, backgroundColor: C.goldBg }, { opacity: stampAnim, transform: [{ rotate: '-12deg' }, { scale: sScale }] }]}>
              <Text style={styles.clearEmoji}>{m.emoji}</Text>
              <Text style={[styles.clearText, rare && { color: C.goldText }]}>{t('clear')}</Text>
            </Animated.View>
          ) : null}
        </View>
        {current.cleared ? (
          <View style={styles.actions}>
            <BigButton testID="go-book-button" label={t('goBook')} onPress={goBook} color={C.mintDeep} dark="#1F7563" />
            <BigButton testID="again-button" label={t('again')} onPress={backToIdle} />
          </View>
        ) : (
          <View style={styles.actions}>
            <BigButton testID="done-button" label={t('done')} onPress={complete} color={rare ? '#D99A00' : C.pinkBtn} dark={rare ? '#9C6E00' : C.pinkDark} />
            <Pressable testID="reroll-button" onPress={backToIdle} accessibilityRole="button" accessibilityLabel={t('reroll')} style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.6 }]}>
              <Text style={styles.linkText}>{t('reroll')}</Text>
            </Pressable>
          </View>
        )}
      </View>
    );
  };

  const renderGacha = () => {
    const busy = phase === 'spinning';
    return (
      <View>
        <KapuTalk testID="kapu-speech" text={t(speech)} name={t('kapuName')} gold={current && current.rare && phase !== 'idle'} />
        {phase === 'mission' && current ? renderMissionCard() : (
          <View>
            <View style={styles.panel}>
              <Text style={styles.label}>{t('moodTitle')}</Text>
              <View style={styles.chips}>
                {MOODS.map((m) => (
                  <Chip key={m} testID={`mood-${m}`} label={t('moods')[m]} on={mood === m} color={C.mintDeep} onPress={() => chooseMood(m)} disabled={busy} />
                ))}
              </View>
              {!mood ? <Text style={styles.hint}>{t('autoHint')}</Text> : null}
              <Text style={[styles.label, { marginTop: 10 }]}>{t('timeTitle')}</Text>
              <View style={styles.chips}>
                {TIMES.map((tm) => (
                  <Chip key={tm} testID={`time-${tm}`} label={t('times')[tm]} on={time === tm} color={C.pinkBtn} onPress={() => chooseTime(tm)} disabled={busy} />
                ))}
              </View>
            </View>
            {renderMachine()}
            {phase === 'capsule' ? renderCapsule() : null}
            <View style={styles.actions}>
              {phase === 'capsule' ? (
                <BigButton testID="open-button" label={t('open')} onPress={openCapsule} color={current && current.rare ? '#D99A00' : C.mintDeep} dark={current && current.rare ? '#9C6E00' : '#1F7563'} />
              ) : (
                <BigButton testID="spin-button" label={busy ? t('spinning') : t('spin')} onPress={spin} disabled={busy} />
              )}
            </View>
          </View>
        )}
      </View>
    );
  };

  // ---------- Stamp book ----------
  const renderBook = () => {
    const pct = Math.round((collected.length / TOTAL) * 100);
    const bookLine = stamps.length === 0 ? 'kapuBookEmpty' : collected.length >= TOTAL ? 'kapuBookFull' : 'kapuBook';
    const sel = selected ? collected.find((c) => c.missionId === selected) : null;
    const empties = Math.max(0, TOTAL - collected.length);
    return (
      <View>
        <Text style={styles.bookTitle}>{t('bookTitle')}</Text>
        <Text style={styles.bookCount} testID="book-count">{fill(t('bookCount'), { n: collected.length, total: TOTAL })}</Text>
        <View style={styles.bar}><View style={[styles.barFill, { width: `${pct}%` }]} /></View>
        <View style={styles.statsRow}>
          <View style={styles.statPill} testID="clear-count">
            <Text style={styles.statLabel}>{t('clearsLabel')}</Text>
            <Text style={styles.statValue}>{fill(t('countUnit'), { n: stamps.length })}</Text>
          </View>
          <View style={[styles.statPill, { backgroundColor: C.goldBg }]} testID="gold-count">
            <Text style={[styles.statLabel, { color: C.goldText }]}>{t('goldLabel')}</Text>
            <Text style={[styles.statValue, { color: C.goldText }]}>{fill(t('pieceUnit'), { n: goldCount })}</Text>
          </View>
        </View>
        <KapuTalk testID="book-speech" text={t(bookLine)} name={t('kapuName')} />
        {sel ? (
          <View style={[styles.detail, MISSION_MAP[sel.missionId].rare && styles.cardRare]} testID="stamp-detail">
            <Text style={styles.detailEmoji}>{MISSION_MAP[sel.missionId].emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.detailName}>{mText(sel.missionId).name}</Text>
              <Text style={styles.detailMeta}>{t('firstClear')}: {fmtDate(sel.first)}</Text>
              <Text style={styles.detailMeta}>{t('clearedCount')}: {fill(t('countUnit'), { n: sel.count })}</Text>
            </View>
            <Pressable testID="close-detail" onPress={() => setSelected(null)} accessibilityRole="button" accessibilityLabel={t('closeDetail')} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={C.sub} />
            </Pressable>
          </View>
        ) : stamps.length > 0 ? <Text style={styles.hintCenter}>{t('tapStamp')}</Text> : null}
        <View style={styles.grid} testID="stamp-grid">
          {collected.map((c, i) => {
            const m = MISSION_MAP[c.missionId];
            return (
              <View key={c.missionId} style={styles.cell}>
                <Pressable
                  testID={`stamp-${c.missionId}`}
                  onPress={() => setSelected(c.missionId)}
                  accessibilityRole="button"
                  accessibilityLabel={`${mText(c.missionId).name} ${fmtDate(c.first)}`}
                  style={[styles.stamp, m.rare && styles.stampGold, selected === c.missionId && styles.stampSel, { transform: [{ rotate: i % 2 ? '6deg' : '-8deg' }] }]}
                >
                  <Text style={styles.stampEmoji}>{m.emoji}</Text>
                  <Text style={[styles.stampDate, m.rare && { color: C.goldText }]}>{fmtDate(c.first)}</Text>
                </Pressable>
              </View>
            );
          })}
          {Array.from({ length: empties }).map((_, i) => (
            <View key={`e${i}`} style={styles.cell} accessibilityLabel={t('notYet')}>
              <View style={[styles.stamp, styles.stampEmpty]}><Text style={styles.emptyMark}>?</Text></View>
            </View>
          ))}
        </View>
        {stamps.length === 0 ? (
          <View style={styles.actions}><BigButton testID="go-gacha-button" label={t('goGacha')} onPress={goGacha} /></View>
        ) : (
          <View style={styles.resetRow}>
            <Pressable testID="reset-button" onPress={onReset} accessibilityRole="button" accessibilityLabel={confirmReset ? t('resetConfirm') : t('reset')} style={({ pressed }) => [styles.resetBtn, confirmReset && styles.resetBtnWarn, pressed && { opacity: 0.7 }]}>
              <Text style={[styles.resetText, confirmReset && { color: C.white }]}>{confirmReset ? t('resetConfirm') : t('reset')}</Text>
            </Pressable>
            {confirmReset ? (
              <Pressable testID="reset-cancel" onPress={() => setConfirmReset(false)} accessibilityRole="button" accessibilityLabel={t('cancel')} style={styles.linkBtn}>
                <Text style={styles.linkText}>{t('cancel')}</Text>
              </Pressable>
            ) : null}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.logo}>Kapu <Text style={{ color: C.pinkBtn }}>Gacha</Text></Text>
          <Text style={styles.tagline}>{t('tagline')}</Text>
        </View>
        <Pressable testID="lang-switch" onPress={toggleLang} accessibilityRole="button" accessibilityLabel={t('langLabel')} style={styles.langSwitch}>
          <Text style={[styles.langSeg, lang === 'ja' && styles.langOn]}>日本語</Text>
          <Text style={[styles.langSeg, lang === 'en' && styles.langOn]}>EN</Text>
        </Pressable>
      </View>
      <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={styles.scroll} testID={tab === 'gacha' ? 'gacha-screen' : 'book-screen'}>
        {tab === 'gacha' ? renderGacha() : renderBook()}
      </ScrollView>
      <View style={styles.tabBar}>
        {[['gacha', 'tabGacha'], ['book', 'tabBook']].map(([id, key]) => (
          <Pressable key={id} testID={`tab-${id}`} onPress={id === 'gacha' ? goGacha : () => { setConfirmReset(false); setTab('book'); }} accessibilityRole="tab" accessibilityLabel={t(key)} accessibilityState={{ selected: tab === id }} style={[styles.tabBtn, tab === id && styles.tabBtnOn]}>
            <Text style={[styles.tabText, tab === id && styles.tabTextOn]}>{t(key)}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingTop: 8, paddingBottom: 6 },
  logo: { fontSize: 26, fontWeight: '900', color: C.ink, letterSpacing: 0.5 },
  tagline: { fontSize: 12, color: C.sub, marginTop: 2 },
  langSwitch: { flexDirection: 'row', backgroundColor: C.white, borderRadius: 22, padding: 4, minHeight: 44, alignItems: 'center', borderWidth: 2, borderColor: C.mintLine },
  langSeg: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 16, fontSize: 13, fontWeight: '700', color: C.sub, overflow: 'hidden' },
  langOn: { backgroundColor: C.mintDeep, color: C.white },
  scroll: { paddingHorizontal: 18, paddingBottom: 30 },
  talkRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, marginBottom: 12 },
  kapu: { backgroundColor: C.white, borderWidth: 4, borderColor: C.white, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  kapuEye: { position: 'absolute', backgroundColor: C.ink },
  kapuCheek: { position: 'absolute', backgroundColor: C.pinkSoft, opacity: 0.8 },
  kapuName: { fontSize: 10, color: C.sub, marginTop: 4, maxWidth: 90, textAlign: 'center' },
  bubbleWrap: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  bubbleTail: { position: 'absolute', left: -6, top: '50%', marginTop: -8, width: 16, height: 16, backgroundColor: C.white, transform: [{ rotate: '45deg' }] },
  bubble: { backgroundColor: C.white, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: 3, borderBottomColor: C.mintLine },
  bubbleText: { fontSize: 15, color: C.ink, lineHeight: 21, fontWeight: '600' },
  panel: { backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 20, padding: 14 },
  label: { fontSize: 13, fontWeight: '800', color: C.sub, marginBottom: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 22, backgroundColor: C.white, borderWidth: 2, borderColor: C.mintLine, marginRight: 8, marginBottom: 8 },
  chipText: { fontSize: 14, color: C.ink, fontWeight: '600' },
  chipTextOn: { color: C.white, fontWeight: '800' },
  hint: { fontSize: 12, color: C.sub, marginTop: -2 },
  machine: { alignItems: 'center', marginTop: 18 },
  dome: { width: 170, height: 140, borderTopLeftRadius: 85, borderTopRightRadius: 85, borderBottomLeftRadius: 14, borderBottomRightRadius: 14, backgroundColor: '#F4FBFF', borderWidth: 5, borderColor: C.mint, overflow: 'hidden' },
  domeBall: { position: 'absolute', width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: 'rgba(255,255,255,0.8)' },
  domeShine: { position: 'absolute', left: 22, top: 18, width: 16, height: 34, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.8)', transform: [{ rotate: '25deg' }] },
  base: { width: 190, height: 64, backgroundColor: C.pink, borderBottomLeftRadius: 20, borderBottomRightRadius: 20, borderTopLeftRadius: 6, borderTopRightRadius: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 20 },
  slot: { width: 50, height: 28, borderRadius: 10, backgroundColor: C.pinkDark },
  lever: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.goldSoft, borderWidth: 3, borderColor: C.white, alignItems: 'center', justifyContent: 'center' },
  capsuleArea: { alignItems: 'center', marginTop: 16 },
  capsuleLabel: { fontSize: 14, fontWeight: '800', color: C.mintDeep, marginBottom: 10 },
  rareBadge: { fontSize: 14, fontWeight: '900', color: '#4A3300', backgroundColor: C.goldSoft, paddingHorizontal: 16, paddingVertical: 5, borderRadius: 14, overflow: 'hidden', letterSpacing: 2, marginBottom: 10 },
  capsule: { width: 110, height: 110, borderRadius: 55, overflow: 'hidden', borderWidth: 5, borderColor: C.white, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  capsuleGlow: { shadowColor: C.gold, shadowOpacity: 0.7, shadowRadius: 20, shadowOffset: { width: 0, height: 0 }, elevation: 10 },
  capsuleBand: { position: 'absolute', left: 0, right: 0, top: 48, height: 4, backgroundColor: 'rgba(255,255,255,0.9)' },
  capsuleMark: { position: 'absolute', fontSize: 34, fontWeight: '900', color: C.ink },
  actions: { marginTop: 18, alignItems: 'stretch' },
  bigBtn: { minHeight: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4, marginBottom: 10, paddingHorizontal: 20 },
  bigBtnText: { color: C.white, fontSize: 18, fontWeight: '900', letterSpacing: 0.5 },
  linkBtn: { minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  linkText: { color: C.sub, fontSize: 14, fontWeight: '700', textDecorationLine: 'underline' },
  card: { backgroundColor: C.white, borderRadius: 22, padding: 18, borderWidth: 3, borderStyle: 'dashed', borderColor: C.pinkSoft, alignItems: 'center' },
  cardRare: { backgroundColor: C.goldBg, borderColor: C.gold, borderStyle: 'solid' },
  cardBadge: { backgroundColor: C.pinkSoft, paddingHorizontal: 14, paddingVertical: 5, borderRadius: 14 },
  cardBadgeText: { fontSize: 12, fontWeight: '800', color: '#7A2A40' },
  cardEmoji: { fontSize: 52, marginTop: 8 },
  cardName: { fontSize: 19, fontWeight: '900', color: C.ink, textAlign: 'center', marginTop: 4 },
  cardMeta: { fontSize: 12, color: C.sub, marginTop: 6 },
  rareNote: { fontSize: 12, color: C.goldText, fontWeight: '800', marginTop: 6 },
  stepsHead: { flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch', marginTop: 16, marginBottom: 4 },
  stepsTitle: { fontSize: 13, fontWeight: '800', color: C.sub },
  stepsCount: { fontSize: 13, fontWeight: '800', color: C.pinkBtn },
  step: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', minHeight: 48, paddingVertical: 6 },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: C.pinkBtn, marginRight: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  boxOn: { backgroundColor: C.pinkBtn },
  stepText: { flex: 1, fontSize: 15, color: C.ink, lineHeight: 20 },
  stepTextOn: { color: C.sub, textDecorationLine: 'line-through' },
  clearStamp: { position: 'absolute', right: 12, top: 12, width: 82, height: 82, borderRadius: 41, borderWidth: 3, borderColor: C.pinkBtn, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  clearEmoji: { fontSize: 24 },
  clearText: { fontSize: 13, fontWeight: '900', color: C.pinkBtn },
  bookTitle: { fontSize: 22, fontWeight: '900', color: C.ink, marginTop: 8 },
  bookCount: { fontSize: 13, color: C.sub, marginTop: 4, marginBottom: 10, fontWeight: '700' },
  bar: { height: 12, backgroundColor: C.white, borderRadius: 6, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: C.pink, borderRadius: 6 },
  statsRow: { flexDirection: 'row', marginTop: 12 },
  statPill: { flex: 1, backgroundColor: C.white, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 12, marginRight: 8 },
  statLabel: { fontSize: 11, color: C.sub, fontWeight: '700' },
  statValue: { fontSize: 20, color: C.ink, fontWeight: '900', marginTop: 2 },
  hintCenter: { fontSize: 12, color: C.sub, textAlign: 'center', marginBottom: 8 },
  detail: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderRadius: 18, padding: 12, marginBottom: 10, borderWidth: 2, borderColor: C.mintLine },
  detailEmoji: { fontSize: 38, marginRight: 12 },
  detailName: { fontSize: 15, fontWeight: '800', color: C.ink },
  detailMeta: { fontSize: 12, color: C.sub, marginTop: 3 },
  closeBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  cell: { width: '25%', padding: 6 },
  stamp: { width: '100%', aspectRatio: 1, borderRadius: 999, backgroundColor: C.white, borderWidth: 3, borderColor: C.pinkBtn, alignItems: 'center', justifyContent: 'center' },
  stampGold: { borderColor: C.gold, backgroundColor: C.goldBg },
  stampSel: { borderWidth: 4, borderColor: C.mintDeep },
  stampEmoji: { fontSize: 26 },
  stampDate: { fontSize: 10, fontWeight: '800', color: C.pinkBtn },
  stampEmpty: { backgroundColor: 'transparent', borderStyle: 'dashed', borderColor: '#A9D6CB' },
  emptyMark: { fontSize: 20, color: '#8FC4B7', fontWeight: '800' },
  resetRow: { alignItems: 'center', marginTop: 18 },
  resetBtn: { minHeight: 44, paddingHorizontal: 18, borderRadius: 22, borderWidth: 2, borderColor: C.pinkSoft, alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  resetBtnWarn: { backgroundColor: C.pinkBtn, borderColor: C.pinkBtn },
  resetText: { fontSize: 13, fontWeight: '800', color: C.pinkBtn },
  tabBar: { flexDirection: 'row', backgroundColor: C.white, marginHorizontal: 14, marginBottom: 8, borderRadius: 22, padding: 5 },
  tabBtn: { flex: 1, minHeight: 48, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  tabBtnOn: { backgroundColor: '#FFE3EA' },
  tabText: { fontSize: 14, fontWeight: '700', color: C.sub },
  tabTextOn: { color: C.pinkDark, fontWeight: '900' },
});
