
// ==================== 数据存储模块 ====================
const STORAGE_KEY = 'chat_app_data';

const defaultAppData = {
  myProfile: {
    nickname: '我',
    avatar: ''
  },
  contacts: [],
  groups: [],
  chatRecords: {},
  letters: [],
  wordGroups: [
    { id: 'default', name: '默认', color: '#89b8e8', disabled: false, _collapsed: false, items: [] }
  ],
  currentWordGroupId: 'default',
  myEmojis: [],
  otherEmojis: [],
  statusWords: ['在线', '忙碌', '离开', '请勿打扰', '手机在线', '电脑在线'],
  settings: {
    darkMode: false,
    customColorLight: '',
    customColorDark: '',
    customBubbleCss: '',
    autoTheme: false,
    themeTime: false,
    themeColor: 'blue',
    bubbleStyle: 'standard',
    msgFontSize: 15,
    bubbleSizeLevel: 1,
    avatarSize: 42,
    chatBgImage: '',
    chatBgPreset: 'none',
    chatBgOpacity: 20,
    chatBgBlur: 0,
    chatBgMode: 'cover',
    callBgImage: '',
    callBgPreset: 'none',
    callBgOverlay: 45,
    replyDelayMin: 1,
    replyDelayMax: 3,
    replyCountMin: 1,
    replyCountMax: 3,
    wordsPerMessage: 1,
    quoteReply: true,
    multiSentence: false,
    multiSentenceSeps: '，。~！',
    typingText: '',
    showMsgAvatar: true,
    showMsgSenderName: true,
    msgTimeMode: 'tap',
    showReadStatus: true,
    readText: '已读',
    readNoReplyText: '已读，对方不想回',
    sendSoundEnabled: true,
    sendSoundId: 'send_pop',
    sendSoundRandom: false,
    sendSoundPool: ['send_pop', 'send_swoosh', 'send_ding'],
    customFontUrl: '',
    customFontFamily: '',
    surveyAnswerMinSec: 4,
    surveyAnswerMaxSec: 10,
    surveyAnswerExpireSec: 60,
    letterDelayMin: 1,
    letterDelayMax: 24,
    letterWordCountMin: 3,
    letterWordCountMax: 5,
    statusInterval: 30,
    incomingLetterEnabled: false,
    incomingLetterMinH: 2,
    incomingLetterMaxH: 72,
    incomingLetterWhitelist: [],
    autoCall: false,
    autoCallChance: 40,
    autoCallMinMin: 120,
    autoCallMaxMin: 720,
    dndEnabled: false,
    dndStart: '22:00',
    dndEnd: '08:00',
    desktopNotify: true, quietNotify: false, quietStart: '23:00', quietEnd: '07:00',
    keepAlive: true,
    timedMsgEnabled: false,
    keywordRules: '',
    musicFabHidden: false,
    musicSrcFixed: false,
    musicFabPos: null,
    letterDeliverDelay: 0,
    timedMsgInterval: 30,
    // ===== 铃声与音效 =====
    soundEnabled: true,
    soundVolume: 80,
    ringtoneCall: 'call_classic',
    ringtoneMsg: 'msg_default',
    ringtoneGroup: 'grp_default',
    ringtoneSystem: 'sys_default',
    ringtoneRedpacket: 'redpacket',
    ringtoneMoments: 'moments_reply',
    momentsNotifyDnd: false,
    // ===== 朋友圈 =====
    autoMoments: false,
    autoMomentsInterval: 30,
    momentsBgImage: '',
    // ===== AI 红包行为 =====
    aiRedPacket: true,
    aiRedPacketChance: 8
  },
  convSettings: {},
  unreadMap: {},
  // ===== 钱包 & 红包 =====
  walletBalance: 1000,
  redPackets: {},
  redPacketRecords: [],
  // ===== 朋友圈 =====
  moments: [],
  momentsDraft: null,
  momentsUnread: 0,
  // ===== 自定义铃声 =====
  customRingtones: [],
  // ===== 记事本 & 待办 =====
  notes: [],
  todos: [],
  // ===== 收藏夹 =====
  favorites: [],
  // ===== 会话输入草稿 =====
  chatDrafts: {},
  music: [],
  currentMusicId: '',
  pinnedConversations: {}, // 会话置顶 { 'contact_xxx' | 'group_xxx': true }
  surveyTemplates: {},
  surveyLibrary: {},
  mySurveyLibrary: {},
  currentChatId: null,
  currentChatType: null // 'contact' or 'group'
};
let appData = JSON.parse(JSON.stringify(defaultAppData));

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      appData = { ...appData, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('加载数据失败', e);
  }
  // 确保数据结构完整
  // 数据迁移：旧版 wordCategories + words -> wordGroups
  if (appData.wordCategories && !appData.wordGroups) {
    const colors = ['#89b8e8', '#b8a8e0', '#86c9b4', '#d8b89c', '#e8a5b8', '#6ec2bc', '#8e9ce0', '#e8a880'];
    appData.wordGroups = appData.wordCategories.map((cat, idx) => ({
      id: 'cat_' + Date.now() + '_' + idx,
      name: cat,
      color: colors[idx % colors.length],
      disabled: false,
      _collapsed: false,
      items: appData.words && appData.words[cat] ? appData.words[cat] : []
    }));
    // 迁移 currentCategory
    if (appData.currentCategory) {
      const found = appData.wordGroups.find(g => g.name === appData.currentCategory);
      appData.currentWordGroupId = found ? found.id : appData.wordGroups[0].id;
    } else {
      appData.currentWordGroupId = appData.wordGroups[0].id;
    }
    delete appData.wordCategories;
    delete appData.words;
    delete appData.currentCategory;
  }
  if (!appData.wordGroups || appData.wordGroups.length === 0) {
    appData.wordGroups = [{ id: 'default', name: '默认', color: '#89b8e8', disabled: false, _collapsed: false, items: [] }];
    appData.currentWordGroupId = 'default';
  }
  if (!appData.currentWordGroupId) {
    appData.currentWordGroupId = appData.wordGroups[0].id;
  }
  if (!appData.myEmojis) appData.myEmojis = [];
  if (!appData.otherEmojis) appData.otherEmojis = [];
  if (!appData.statusWords || appData.statusWords.length === 0) {
    appData.statusWords = ['在线', '忙碌', '离开', '请勿打扰', '手机在线', '电脑在线'];
  }
  if (!appData.letters) appData.letters = [];
  if (!appData.groups) appData.groups = [];
  if (!appData.chatRecords) appData.chatRecords = {};
  if (!appData.contacts) appData.contacts = [];
  
  // ===== 新模块数据迁移与脏字段修复 =====
  if (typeof appData.walletBalance !== 'number' || !isFinite(appData.walletBalance) || appData.walletBalance < 0) appData.walletBalance = 1000;
  if (!appData.redPackets || typeof appData.redPackets !== 'object') appData.redPackets = {};
  if (!Array.isArray(appData.redPacketRecords)) appData.redPacketRecords = [];
  if (!Array.isArray(appData.moments)) appData.moments = [];
  if (!Array.isArray(appData.customRingtones)) appData.customRingtones = [];
  if (!Array.isArray(appData.notes)) appData.notes = [];
  if (!Array.isArray(appData.todos)) appData.todos = [];
  if (!Array.isArray(appData.favorites)) appData.favorites = [];
  if (!appData.chatDrafts || typeof appData.chatDrafts !== 'object') appData.chatDrafts = {};
  if (typeof appData.momentsUnread !== 'number' || appData.momentsUnread < 0) appData.momentsUnread = 0;
  // 朋友圈动态结构修复
  appData.moments.forEach(m => {
    if (!m.id) m.id = 'mom_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    if (!Array.isArray(m.images)) m.images = [];
    if (!Array.isArray(m.likes)) m.likes = [];
    if (!Array.isArray(m.comments)) m.comments = [];
    if (!Array.isArray(m.viewers)) m.viewers = [];
    if (!m.visibility) m.visibility = 'public';
    if (!Array.isArray(m.visibleIds)) m.visibleIds = [];
    if (typeof m.time !== 'number') m.time = Date.now();
  });
  // 红包结构修复
  Object.values(appData.redPackets).forEach(rp => {
    if (typeof rp.totalAmount !== 'number' || rp.totalAmount < 0) rp.totalAmount = 0;
    if (typeof rp.remainAmount !== 'number' || rp.remainAmount < 0) rp.remainAmount = 0;
    if (typeof rp.remainCount !== 'number' || rp.remainCount < 0) rp.remainCount = 0;
    if (!Array.isArray(rp.claimedBy)) rp.claimedBy = [];
    if (!rp.status) rp.status = rp.remainCount > 0 ? 'active' : 'done';
  });
  // 红包流水修复
  appData.redPacketRecords = appData.redPacketRecords.filter(r => r && typeof r.amount === 'number' && isFinite(r.amount)).map(r => {
    if (!['send', 'receive', 'refund', 'transfer_out', 'transfer_in'].includes(r.type)) r.type = 'receive';
    if (typeof r.time !== 'number') r.time = Date.now();
    return r;
  });
  // 联系人/群 新字段懒初始化标记
  appData.contacts.forEach(c => {
    if (typeof c.walletBalance !== 'number' || c.walletBalance < 0) c.walletBalance = 500;
    if (!c.ringtoneCall) c.ringtoneCall = '';
    if (!c.ringtoneMsg) c.ringtoneMsg = '';
    if (typeof c.msgDnd !== 'boolean') c.msgDnd = false;
  });
  appData.groups.forEach(g => {
    if (!g.groupRingtone) g.groupRingtone = '';
    if (typeof g.groupDnd !== 'boolean') g.groupDnd = false;
  });
  // 设置项修复
  const s = appData.settings;
  if (typeof s.soundEnabled !== 'boolean') s.soundEnabled = true;
  if (typeof s.soundVolume !== 'number' || s.soundVolume < 0 || s.soundVolume > 100) s.soundVolume = 80;
  if (!s.ringtoneCall) s.ringtoneCall = 'call_classic';
  if (typeof s.keywordRules !== 'string') s.keywordRules = '';
  if (typeof s.musicFabHidden !== 'boolean') s.musicFabHidden = false;
  if (!('musicFabPos' in s)) s.musicFabPos = null;
  if (typeof s.letterDeliverDelay !== 'number') s.letterDeliverDelay = 0;
  if (!s.ringtoneMsg) s.ringtoneMsg = 'msg_default';
  if (!s.ringtoneGroup) s.ringtoneGroup = 'grp_default';
  if (!s.ringtoneSystem) s.ringtoneSystem = 'sys_default';
  if (typeof s.momentsNotifyDnd !== 'boolean') s.momentsNotifyDnd = false;
  if (typeof s.autoMoments !== 'boolean') s.autoMoments = false;
  if (typeof s.autoMomentsInterval !== 'number' || s.autoMomentsInterval < 1) s.autoMomentsInterval = 30;
  if (s.momentsBgImage === undefined) s.momentsBgImage = '';
  
  // 数据迁移：旧版 letterWordCount 单值 -> letterWordCountMin/Max 范围
  if (appData.settings && appData.settings.letterWordCount !== undefined && appData.settings.letterWordCountMin === undefined) {
    const oldVal = appData.settings.letterWordCount;
    appData.settings.letterWordCountMin = Math.max(1, oldVal - 1);
    appData.settings.letterWordCountMax = oldVal;
    delete appData.settings.letterWordCount;
  }
  // 数据迁移：新增 themeColor / bubbleStyle / msgFontSize / bubbleSizeLevel / avatarSize / chatBg 默认值
  if (appData.settings) {
    if (!appData.settings.themeColor) appData.settings.themeColor = 'blue';
    if (!appData.settings.bubbleStyle) appData.settings.bubbleStyle = 'standard';
    // 校验气泡样式有效性，已移除的样式自动回退到标准圆角
    const validBubbleStyles = ['standard', 'minimal', 'vintage', 'emboss', 'pixel'];
    if (!validBubbleStyles.includes(appData.settings.bubbleStyle)) {
      appData.settings.bubbleStyle = 'standard';
    }
    if (!appData.settings.msgFontSize) appData.settings.msgFontSize = 15;
    if (appData.settings.bubbleSizeLevel === undefined) appData.settings.bubbleSizeLevel = 1;
    if (!appData.settings.avatarSize) appData.settings.avatarSize = 42;
    if (appData.settings.chatBgImage === undefined) appData.settings.chatBgImage = '';
    if (appData.settings.chatBgPreset === undefined) appData.settings.chatBgPreset = 'none';
    if (appData.settings.chatBgOpacity === undefined) appData.settings.chatBgOpacity = 20;
    if (appData.settings.chatBgBlur === undefined) appData.settings.chatBgBlur = 0;
    if (appData.settings.chatBgMode === undefined) appData.settings.chatBgMode = 'cover';
    if (appData.settings.callBgImage === undefined) appData.settings.callBgImage = '';
    if (appData.settings.callBgPreset === undefined) appData.settings.callBgPreset = 'none';
    if (appData.settings.callBgOverlay === undefined) appData.settings.callBgOverlay = 45;
    if (appData.settings.timedMsgEnabled === undefined) appData.settings.timedMsgEnabled = false;
    if (appData.settings.timedMsgInterval === undefined) appData.settings.timedMsgInterval = 30;
    if (!appData.settings.timedMsgInterval) appData.settings.timedMsgInterval = 30;
    if (appData.settings.multiSentence === undefined) appData.settings.multiSentence = false;
    if (appData.settings.multiSentenceSeps === undefined) appData.settings.multiSentenceSeps = '，。~！';
    if (appData.settings.typingText === undefined) appData.settings.typingText = '';
    if (appData.settings.showMsgAvatar === undefined) appData.settings.showMsgAvatar = true;
    if (appData.settings.showMsgSenderName === undefined) appData.settings.showMsgSenderName = true;
    if (appData.settings.msgTimeMode === undefined) appData.settings.msgTimeMode = 'tap';
    if (appData.settings.showReadStatus === undefined) appData.settings.showReadStatus = true;
    if (appData.settings.readText === undefined) appData.settings.readText = '已读';
    if (appData.settings.readNoReplyText === undefined) appData.settings.readNoReplyText = '已读，对方不想回';
    if (appData.settings.sendSoundEnabled === undefined) appData.settings.sendSoundEnabled = true;
    if (appData.settings.sendSoundId === undefined) appData.settings.sendSoundId = 'send_pop';
    if (appData.settings.sendSoundRandom === undefined) appData.settings.sendSoundRandom = false;
    if (!Array.isArray(appData.settings.sendSoundPool) || appData.settings.sendSoundPool.length === 0) appData.settings.sendSoundPool = ['send_pop', 'send_swoosh', 'send_ding'];
    if (appData.settings.customFontUrl === undefined) appData.settings.customFontUrl = '';
    if (appData.settings.customFontFamily === undefined) appData.settings.customFontFamily = '';
    if (appData.settings.aiRedPacket === undefined) appData.settings.aiRedPacket = true;
    if (typeof appData.settings.aiRedPacketChance !== 'number' || appData.settings.aiRedPacketChance < 1 || appData.settings.aiRedPacketChance > 100) appData.settings.aiRedPacketChance = 8;
    // 问卷对方作答参数（延迟范围 / 作答时限）
    if (typeof appData.settings.surveyAnswerMinSec !== 'number' || appData.settings.surveyAnswerMinSec < 1) appData.settings.surveyAnswerMinSec = 4;
    if (typeof appData.settings.surveyAnswerMaxSec !== 'number' || appData.settings.surveyAnswerMaxSec < appData.settings.surveyAnswerMinSec) appData.settings.surveyAnswerMaxSec = Math.max(10, appData.settings.surveyAnswerMinSec);
    if (typeof appData.settings.surveyAnswerExpireSec !== 'number' || appData.settings.surveyAnswerExpireSec < 0) appData.settings.surveyAnswerExpireSec = 60;
    // 清理已废弃的问卷间隔配置（时机已改为完全随机）
    delete appData.settings.surveyAutoInterval;
  }
  if (!appData.convSettings) appData.convSettings = {};
  // 清理会话配置中废弃的问卷间隔字段（时机已改为完全随机）
  Object.values(appData.convSettings).forEach(cs => { delete cs.surveyAutoInterval; });
  if (!appData.wordUsage) appData.wordUsage = {};
  if (!appData.unreadMap) appData.unreadMap = {};
  if (!appData.pinnedConversations) appData.pinnedConversations = {};
  if (!appData.surveyTemplates) appData.surveyTemplates = {};
  if (!appData.surveyLibrary) appData.surveyLibrary = {};
  if (!appData.mySurveyLibrary) appData.mySurveyLibrary = {};
  // v34.1：换过音源，旧版本标记的“放不了”全部作废
  if (!appData.settings.musicSrcFixed) {
    (appData.musicLists || []).forEach(function (l) {
      (l.songs || []).forEach(function (sg) { sg.bad = false; });
    });
    appData.settings.musicSrcFixed = true;
  }
}

let __saveTimer = null;
// ===== 32 IndexedDB 大容量存储 =====
const IDB_NAME = 'vislta_db';
const IDB_STORE = 'kv';
const IDB_FLAG = 'vislta_idb_flag';
let __idb = null;
let __idbMode = false;
function openIDB() {
  return new Promise(function (res, rej) {
    if (__idb) return res(__idb);
    if (typeof indexedDB === 'undefined') return rej(new Error('no idb'));
    const rq = indexedDB.open(IDB_NAME, 1);
    rq.onupgradeneeded = function () {
      if (!rq.result.objectStoreNames.contains(IDB_STORE)) rq.result.createObjectStore(IDB_STORE);
    };
    rq.onsuccess = function () { __idb = rq.result; res(__idb); };
    rq.onerror = function () { rej(rq.error); };
  });
}
function idbSet(key, val) {
  return openIDB().then(function (db) {
    return new Promise(function (res, rej) {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(val, key);
      tx.oncomplete = function () { res(); };
      tx.onerror = function () { rej(tx.error); };
    });
  });
}
function idbGet(key) {
  return openIDB().then(function (db) {
    return new Promise(function (res, rej) {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const rq = tx.objectStore(IDB_STORE).get(key);
      rq.onsuccess = function () { res(rq.result); };
      rq.onerror = function () { rej(rq.error); };
    });
  });
}
// 把长 base64 摘掉，只留一个能塞进 localStorage 的骨架
function slimForLocal(obj) {
  const walk = function (v) {
    if (typeof v === 'string') {
      return (v.length > 600 && v.slice(0, 5) === 'data:') ? '' : v;
    }
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') {
      const o = {};
      for (const k in v) o[k] = walk(v[k]);
      return o;
    }
    return v;
  };
  return walk(obj);
}
function flushSaveData() {
  if (__saveTimer) { clearTimeout(__saveTimer); __saveTimer = null; }
  const raw = JSON.stringify(appData);

  // v34.9：已经切过大容量存储，就别再每次试 localStorage 那一遍了。
  // 否则每存一次都超限、每存一次弹一次提示。
  if (__idbMode) {
    idbSet('data', raw).catch(function () {});
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(slimForLocal(appData))); } catch (e) {}
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, raw);
  } catch (e) {
    console.error('保存数据失败', e);
    // 第一次装不下：写进 IndexedDB，再拿瘦身版占住 localStorage，只提示一次
    idbSet('data', raw).then(function () {
      let slimOk = true;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(slimForLocal(appData)));
        localStorage.setItem(IDB_FLAG, '1');
      } catch (e2) {
        slimOk = false;
      }
      if (!__idbMode) {
        __idbMode = true;
        showToast(slimOk ? '已切换到大容量存储' : '数据已存进大容量存储，本地那格装不下瘦身版');
      }
    }).catch(function () {
      if (!window.__idbFailToastAt || Date.now() - window.__idbFailToastAt > 60000) {
        window.__idbFailToastAt = Date.now();
        showToast('存不下了。头像换张小图试试');
      }
    });
  }
}
// 启动后从 IndexedDB 补回图片
function hydrateFromIDB() {
  let flag = null;
  try { flag = localStorage.getItem(IDB_FLAG); } catch (e) { return; }
  if (flag !== '1') return;
  __idbMode = true;
  idbGet('data').then(function (raw) {
    if (!raw) return;
    let d = null;
    try { d = JSON.parse(raw); } catch (e) { return; }
    if (!d || typeof d !== 'object') return;
    appData = d;
    refreshAfterHydrate();
  }).catch(function () {});
}
function refreshAfterHydrate() {
  try { renderConversations(); } catch (e) {}
  try { if (appData.currentChatId) renderChatMessages(); } catch (e) {}
  try { if (window.currentPage === 'moments' && typeof renderMomentsFeed === 'function') renderMomentsFeed(); } catch (e) {}
  try { if (typeof renderLetters === 'function') renderLetters(); } catch (e) {}
  try { applyTheme(); } catch (e) {}
}

// 高频操作合并写，减少卡顿；关页前会自动落盘
function saveData() {
  if (__saveTimer) clearTimeout(__saveTimer);
  // 大容量模式下整包 JSON 更大，合并写的时间拉长一点，少卡一下
  __saveTimer = setTimeout(flushSaveData, __idbMode ? 1200 : 300);
}

window.addEventListener('pagehide', flushSaveData);
document.addEventListener('visibilitychange', function () {
  if (document.visibilityState === 'hidden') flushSaveData();
});

// ==================== 工具函数 ====================
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function formatTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  const oneDay = 24 * 60 * 60 * 1000;
  
  if (diff < 60 * 1000) return '刚刚';
  if (diff < 60 * 60 * 1000) return Math.floor(diff / (60 * 1000)) + '分钟前';
  if (diff < oneDay && date.getDate() === now.getDate()) {
    return date.getHours().toString().padStart(2, '0') + ':' + date.getMinutes().toString().padStart(2, '0');
  }
  if (diff < 2 * oneDay) return '昨天';
  if (diff < 7 * oneDay) {
    const days = ['周日','周一','周二','周三','周四','周五','周六'];
    return days[date.getDay()];
  }
  return (date.getMonth() + 1) + '/' + date.getDate();
}

function formatFullTime(timestamp) {
  const date = new Date(timestamp);
  return date.getFullYear() + '-' + 
    (date.getMonth() + 1).toString().padStart(2, '0') + '-' +
    date.getDate().toString().padStart(2, '0') + ' ' +
    date.getHours().toString().padStart(2, '0') + ':' +
    date.getMinutes().toString().padStart(2, '0');
}

// 日期分割线文案：今天 / 昨天 / 星期X / 具体日期
function formatDateDivider(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const oneDay = 24 * 60 * 60 * 1000;
  
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfMsg = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const dayDiff = Math.round((startOfToday - startOfMsg) / oneDay);
  
  if (dayDiff === 0) return '今天';
  if (dayDiff === 1) return '昨天';
  if (dayDiff === 2) return '前天';
  if (dayDiff > 0 && dayDiff < 7) {
    const days = ['周日','周一','周二','周三','周四','周五','周六'];
    return days[date.getDay()];
  }
  const y = date.getFullYear() === now.getFullYear() ? '' : date.getFullYear() + '年';
  return y + (date.getMonth() + 1) + '月' + date.getDate() + '日';
}

function showToast(msg, duration = 2000) {
  const toast = document.getElementById('toast');
  if (toast.classList.contains('show')) {
    // 队列化：当前有提示显示时，暂存待展示，依次播放不互相覆盖
    toastQueue.push({ msg, duration });
    return;
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
    // 300ms 过渡动画后播放下一条
    setTimeout(() => {
      const next = toastQueue.shift();
      if (next) showToast(next.msg, next.duration);
    }, 320);
  }, duration);
}

// Toast 待播队列
const toastQueue = [];

function getInitial(name) {
  return name ? name.charAt(0).toUpperCase() : '?';
}

function getAvatarHTML(avatar, name, size = '') {
  const sizeClass = size ? `avatar-${size}` : '';
  if (avatar) {
    return `<div class="avatar ${sizeClass}"><img src="${avatar}" alt=""></div>`;
  }
  return `<div class="avatar ${sizeClass}">${getInitial(name)}</div>`;
}

function getGroupAvatarHTML(group) {
  const members = group.memberIds.slice(0, 4);
  let html = '<div class="group-avatar">';
  members.forEach(id => {
    const contact = appData.contacts.find(c => c.id === id);
    const name = contact ? contact.name : '?';
    if (contact && contact.avatar) {
      html += `<div class="ga-item"><img src="${contact.avatar}" alt=""></div>`;
    } else {
      html += `<div class="ga-item">${getInitial(name)}</div>`;
    }
  });
  // 补齐空位
  for (let i = members.length; i < 4; i++) {
    html += '<div class="ga-item" style="background:var(--bg-tertiary);"></div>';
  }
  html += '</div>';
  return html;
}

// 文件转base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// 图片压缩：头像用256，图片消息用1280
function compressImageFile(file, max, quality) {
  max = max || 256;
  quality = quality || 0.82;
  return new Promise(function (resolve) {
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        try {
          var scale = Math.min(1, max / Math.max(img.width || max, img.height || max));
          var cw = Math.max(1, Math.round((img.width || max) * scale));
          var ch = Math.max(1, Math.round((img.height || max) * scale));
          var cv = document.createElement('canvas');
          cv.width = cw;
          cv.height = ch;
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(img, 0, 0, cw, ch);
          resolve(cv.toDataURL('image/jpeg', quality));
        } catch (e) {
          resolve(fr.result);
        }
      };
      img.onerror = function () { resolve(fr.result); };
      img.src = fr.result;
    };
    fr.onerror = function () { resolve(''); };
    fr.readAsDataURL(file);
  });
}

// 老数据里的大头像一次性缩掉，免得把存储撑爆
function autoShrinkAvatars() {
  var KEY = 'avatar_shrunk_v32';
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  var targets = [];
  (appData.contacts || []).forEach(function (c) { if (c.avatar && c.avatar.length > 120000) targets.push(c); });
  (appData.groups || []).forEach(function (g) { if (g.avatar && g.avatar.length > 120000) targets.push(g); });
  if (appData.myProfile && appData.myProfile.avatar && appData.myProfile.avatar.length > 120000) targets.push(appData.myProfile);
  if (!targets.length) { try { localStorage.setItem(KEY, '1'); } catch (e) {} return; }
  var i = 0;
  function step() {
    if (i >= targets.length) {
      flushSaveData();
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      try { renderConversations(); renderContacts(); updateMyAvatarPreview(); renderChatMessages(); } catch (e) {}
      showToast('旧头像压小了，省出点空间');
      return;
    }
    var t = targets[i++];
    var img = new Image();
    img.onload = function () {
      try {
        var scale = Math.min(1, 256 / Math.max(img.width || 256, img.height || 256));
        var cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round((img.width || 256) * scale));
        cv.height = Math.max(1, Math.round((img.height || 256) * scale));
        var ctx = cv.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        t.avatar = cv.toDataURL('image/jpeg', 0.82);
      } catch (e) {}
      step();
    };
    img.onerror = function () { step(); };
    img.src = t.avatar;
  }
  step();
}

// 下载JSON文件
function downloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// 随机整数
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 随机选择数组元素
function randomPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ==================== 主题系统 ====================
// ===== 自定义主色 & 气泡 CSS =====
const CUSTOM_THEME_VARS = ['--primary', '--primary-light', '--primary-dark', '--primary-soft', '--bubble-mine', '--shadow-glow', '--glow-soft'];
function hexToHsl(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h: h, s: s * 100, l: l * 100 };
}
function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  const f = v => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}
function rgbaOfHex(hex, a) {
  return 'rgba(' + parseInt(hex.slice(1, 3), 16) + ',' + parseInt(hex.slice(3, 5), 16) + ',' + parseInt(hex.slice(5, 7), 16) + ',' + a + ')';
}
function applyCustomTheme() {
  const root = document.documentElement;
  CUSTOM_THEME_VARS.forEach(function (k) { root.style.removeProperty(k); });
  const isDark = !!appData.settings.darkMode;
  const raw = String((isDark ? appData.settings.customColorDark : appData.settings.customColorLight) || '').trim();
  const elL = document.getElementById('customColorLight');
  const elD = document.getElementById('customColorDark');
  if (elL && /^#[0-9a-fA-F]{6}$/.test(appData.settings.customColorLight || '')) elL.value = appData.settings.customColorLight;
  if (elD && /^#[0-9a-fA-F]{6}$/.test(appData.settings.customColorDark || '')) elD.value = appData.settings.customColorDark;
  if (!/^#[0-9a-fA-F]{6}$/.test(raw)) return;
  const c = hexToHsl(raw);
  const pl = hslToHex(c.h, c.s - 4, c.l + 9);
  const pd = hslToHex(c.h, c.s + 4, c.l - 11);
  root.style.setProperty('--primary', raw);
  root.style.setProperty('--primary-light', pl);
  root.style.setProperty('--primary-dark', pd);
  root.style.setProperty('--primary-soft', rgbaOfHex(raw, 0.14));
  root.style.setProperty('--bubble-mine', 'linear-gradient(135deg, ' + pl + ' 0%, ' + raw + ' 100%)');
  root.style.setProperty('--shadow-glow', '0 0 18px ' + rgbaOfHex(raw, 0.22));
  root.style.setProperty('--glow-soft', '0 0 20px ' + rgbaOfHex(raw, 0.15));
}
function scopeBubbleCss(css) {
  const cleaned = String(css || '').replace(/\/\*[\s\S]*?\*\//g, '');
  let out = '';
  cleaned.split('}').forEach(function (block) {
    const idx = block.indexOf('{');
    if (idx < 0) return;
    const sel = block.slice(0, idx).trim();
    const body = block.slice(idx + 1).trim();
    if (!sel || !body) return;
    const scoped = sel.split(',').map(function (one) {
      one = one.trim();
      if (!one) return '';
      if (one.charAt(0) === '@') return '';
      return '#chatMessages ' + one;
    }).filter(Boolean);
    if (!scoped.length) return;
    out += scoped.join(', ') + ' {' + body + '}\n';
  });
  return out;
}
function applyCustomBubbleCss() {
  let el = document.getElementById('visual-custom-bubble-css');
  if (!el) {
    el = document.createElement('style');
    el.id = 'visual-custom-bubble-css';
    (document.head || document.documentElement).appendChild(el);
  }
  const css = String(appData.settings.customBubbleCss || '');
  el.textContent = css.trim() ? scopeBubbleCss(css) : '';
}
function applyTheme() {
  const root = document.documentElement;
  applyCustomTheme();
  applyCustomBubbleCss();
  // 添加过渡类实现平滑切换
  root.classList.add('theme-transition');
  if (appData.settings.darkMode) {
    root.setAttribute('data-theme', 'dark');
  } else {
    root.setAttribute('data-theme', 'light');
  }
  // 过渡结束后移除类
  setTimeout(() => {
    root.classList.remove('theme-transition');
  }, 450);
  
  const toggle = document.getElementById('darkModeToggle');
  if (toggle) toggle.classList.toggle('active', appData.settings.darkMode);
  
  const autoToggle = document.getElementById('autoThemeToggle');
  if (autoToggle) autoToggle.classList.toggle('active', appData.settings.autoTheme);
  const timeToggle = document.getElementById('timeThemeToggle');
  if (timeToggle) timeToggle.classList.toggle('active', appData.settings.themeTime);
  
  // 应用主题配色
  if (appData.settings.themeColor && appData.settings.themeColor !== 'blue') {
    document.documentElement.setAttribute('data-theme-color', appData.settings.themeColor);
  }
  const colorBtns = document.querySelectorAll('#themeColorGroup .theme-swatch');
  colorBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.color === (appData.settings.themeColor || 'blue'));
  });
  
  // 应用气泡样式
  if (appData.settings.bubbleStyle && appData.settings.bubbleStyle !== 'standard') {
    document.documentElement.setAttribute('data-bubble-style', appData.settings.bubbleStyle);
  }
  const styleBtns = document.querySelectorAll('#bubbleStyleGroup .bubble-style-card');
  styleBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.style === (appData.settings.bubbleStyle || 'standard'));
  });
  
  // 应用消息字体大小
  ensureMusicLists();
  renderMusicListSelect();
  renderMusicList();
  initMusicFab();
  updateFullscreenState();
  const kwInputEl = document.getElementById('keywordRulesInput');
  if (kwInputEl) kwInputEl.value = appData.settings.keywordRules || '';
  const ldDelayEl = document.getElementById('letterDeliverDelay');
  if (ldDelayEl) ldDelayEl.value = appData.settings.letterDeliverDelay || 0;
  if (appData.settings.msgFontSize) {
    document.documentElement.style.setProperty('--msg-font-size', appData.settings.msgFontSize + 'px');
    const fontSizeSlider = document.getElementById('fontSizeSlider');
    const fontSizeInput = document.getElementById('fontSizeInput');
    if (fontSizeSlider) fontSizeSlider.value = appData.settings.msgFontSize;
    if (fontSizeInput) fontSizeInput.value = appData.settings.msgFontSize;
  }
  
  // 应用气泡尺寸
  const bubbleSizeLevel = appData.settings.bubbleSizeLevel !== undefined ? appData.settings.bubbleSizeLevel : 1;
  applyBubbleSize(bubbleSizeLevel);
  const bubbleSizeSlider = document.getElementById('bubbleSizeSlider');
  const bubbleSizeLabel = document.getElementById('bubbleSizeLabel');
  if (bubbleSizeSlider) bubbleSizeSlider.value = bubbleSizeLevel;
  if (bubbleSizeLabel) bubbleSizeLabel.textContent = getBubbleSizeLabel(bubbleSizeLevel);
  
  // 应用头像大小
  if (appData.settings.avatarSize) {
    document.documentElement.style.setProperty('--avatar-size', appData.settings.avatarSize + 'px');
    const avatarSizeSlider = document.getElementById('avatarSizeSlider');
    const avatarSizeInput = document.getElementById('avatarSizeInput');
    if (avatarSizeSlider) avatarSizeSlider.value = appData.settings.avatarSize;
    if (avatarSizeInput) avatarSizeInput.value = appData.settings.avatarSize;
  }
  
  // 应用聊天背景图
  applyChatBg();
  try {
    const pt = getPhoneTheme();
    pt.dark = !!appData.settings.darkMode;
    if (typeof applyPhoneTheme === 'function') applyPhoneTheme();
  } catch (e) {}
}

// 预设背景渐变映射
const bgPresets = {
  'none': null,
  'blue-sky': 'linear-gradient(180deg, #e0f2fe 0%, #bae6fd 50%, #7dd3fc 100%)',
  'purple-dream': 'linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 50%, #c4b5fd 100%)',
  'mint-fresh': 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 50%, #a7f3d0 100%)',
  'warm-sunset': 'linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #fcd34d 100%)',
  'sakura': 'linear-gradient(180deg, #fce7f3 0%, #fbcfe8 50%, #f9a8d4 100%)',
  'ocean-deep': 'linear-gradient(180deg, #0c4a6e 0%, #075985 50%, #0369a1 100%)',
  'night-star': 'linear-gradient(180deg, #1e1b4b 0%, #312e81 50%, #3730a3 100%)',
  'paper': 'linear-gradient(135deg, #faf8f5 0%, #f5f0e8 100%)',
  'forest': 'linear-gradient(180deg, #dcfce7 0%, #bbf7d0 50%, #86efac 100%)'
};

function applyChatBg() {
  const root = document.documentElement;

  // 生效配置：当前会话独立背景优先，否则全局设置
  const bg = getEffectiveChatBg();

  // 确定背景来源：自定义图片优先，其次预设，最后无背景
  let bgImage = 'none';
  let bgRepeat = 'no-repeat';
  let hasBackground = false;

  if (bg.image) {
    // 自定义图片
    bgImage = `url("${bg.image}")`;
    hasBackground = true;
  } else if (bg.preset && bg.preset !== 'none' && bgPresets[bg.preset]) {
    // 预设背景
    bgImage = bgPresets[bg.preset];
    hasBackground = true;
  }

  // 背景模式处理
  const mode = bg.mode || 'cover';
  let bgSize = mode;
  if (mode === 'repeat') {
    bgSize = 'auto';
    bgRepeat = 'repeat';
  } else if (mode === 'auto') {
    bgSize = 'auto';
  }

  root.style.setProperty('--chat-bg-image', bgImage);
  root.style.setProperty('--chat-bg-mode', bgSize);
  root.style.setProperty('--chat-bg-repeat', bgRepeat);

  // 背景模糊
  const blur = bg.blur || 0;
  root.style.setProperty('--chat-bg-blur', blur + 'px');

  // 背景浓度（遮罩透明度）
  const opacity = bg.opacity !== undefined ? bg.opacity : 20;
  const isDark = appData.settings.darkMode;
  const overlayAlpha = hasBackground ? (100 - opacity) / 100 * 0.75 : 0;
  const overlayColor = isDark ? '30, 35, 42' : '246, 250, 255';
  root.style.setProperty('--chat-bg-overlay', `rgba(${overlayColor}, ${overlayAlpha})`);

  // 更新UI - 预设背景选中状态（仅聊天背景选择器，避免误改通话背景选中态）
  const presetItems = document.querySelectorAll('#bgPresets .bg-preset-item');
  presetItems.forEach(item => {
    const preset = item.dataset.preset;
    const isActive = !bg.image && bg.preset === preset;
    item.classList.toggle('active', isActive);
  });

  // 更新UI - 预览区
  const preview = document.getElementById('bgUploadPreview');
  const resetBtn = document.getElementById('resetChatBgBtn');
  const opacitySlider = document.getElementById('chatBgOpacity');
  const opacityVal = document.getElementById('chatBgOpacityVal');
  const blurSlider = document.getElementById('chatBgBlur');
  const blurVal = document.getElementById('chatBgBlurVal');

  if (preview) {
    if (bg.image) {
      preview.style.backgroundImage = `url("${bg.image}")`;
      preview.classList.add('has-image');
    } else {
      preview.style.backgroundImage = '';
      preview.classList.remove('has-image');
    }
  }

  if (resetBtn) {
    const hasCustom = bg.image || (bg.preset && bg.preset !== 'none') || bg.blur > 0 || bg.opacity !== 20 || bg.mode !== 'cover';
    resetBtn.style.display = hasCustom ? 'flex' : 'none';
  }

  if (opacitySlider) opacitySlider.value = opacity;
  if (opacityVal) opacityVal.textContent = opacity + '%';
  if (blurSlider) blurSlider.value = blur;
  if (blurVal) blurVal.textContent = blur + 'px';

  // 更新背景模式按钮选中状态
  const modeBtns = document.querySelectorAll('.bg-mode-btn');
  modeBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
}

function applyCallBg(targetKey) {
  const modal = document.getElementById('callModal');
  const layer = document.getElementById('callBgLayer');
  const overlay = modal ? modal.querySelector('.call-bg-overlay') : null;
  if (!modal || !layer || !overlay) return;

  // 视觉层：通话发起时可指定目标会话 key，用该会话的独立背景
  const bg = getEffectiveCallBg(targetKey);

  // 确定背景来源：自定义图片优先，其次预设，最后无背景
  let bgv = 'none';
  let hasBackground = false;
  if (bg.image) {
    bgv = `url("${bg.image}")`;
    hasBackground = true;
  } else if (bg.preset && bg.preset !== 'none' && bgPresets[bg.preset]) {
    bgv = bgPresets[bg.preset];
    hasBackground = true;
  }

  if (hasBackground) {
    layer.style.backgroundImage = bgv;
    layer.style.backgroundSize = 'cover';
    layer.style.backgroundPosition = 'center';
    modal.classList.add('has-bg');
    // 遮罩浓度：保证文字可读性
    const op = bg.overlay !== undefined ? bg.overlay : 45;
    const a1 = (op / 100 * 0.72).toFixed(2);
    const a2 = (op / 100 * 0.9).toFixed(2);
    overlay.style.background = `linear-gradient(160deg, rgba(22, 32, 50, ${a1}) 0%, rgba(13, 19, 33, ${a2}) 100%)`;
  } else {
    layer.style.backgroundImage = 'none';
    overlay.style.background = '';
    modal.classList.remove('has-bg');
  }

  // 设置页 UI 同步：始终反映"当前会话"的生效配置（与视觉层可能不同）
  const ui = targetKey ? getEffectiveCallBg() : bg;
  const presetItems = document.querySelectorAll('#callBgPresets .bg-preset-item');
  presetItems.forEach(item => {
    const isActive = !ui.image && ui.preset === item.dataset.preset;
    item.classList.toggle('active', isActive);
  });

  // 更新预览区与重置按钮
  const preview = document.getElementById('callBgUploadPreview');
  const resetBtn = document.getElementById('resetCallBgBtn');
  const overlaySlider = document.getElementById('callBgOverlaySlider');
  const overlayVal = document.getElementById('callBgOverlayVal');

  if (preview) {
    if (ui.image) {
      preview.style.backgroundImage = `url("${ui.image}")`;
      preview.classList.add('has-image');
    } else {
      preview.style.backgroundImage = '';
      preview.classList.remove('has-image');
    }
  }

  const op = ui.overlay !== undefined ? ui.overlay : 45;
  if (resetBtn) {
    const hasCustom = ui.image || (ui.preset && ui.preset !== 'none') || op !== 45;
    resetBtn.style.display = hasCustom ? 'flex' : 'none';
  }
  if (overlaySlider) overlaySlider.value = op;
  if (overlayVal) overlayVal.textContent = op + '%';
}

function getBubbleSizeLabel(level) {
  const labels = ['偏小紧凑', '标准', '宽松大气泡'];
  return labels[level] || '标准';
}

function applyBubbleSize(level) {
  const sizes = [
    { y: '7px', x: '10px', img: '170px' },   // 偏小紧凑
    { y: '10px', x: '14px', img: '220px' },  // 标准
    { y: '14px', x: '18px', img: '260px' },  // 宽松大气泡
  ];
  const size = sizes[level] || sizes[1];
  document.documentElement.style.setProperty('--bubble-padding-y', size.y);
  document.documentElement.style.setProperty('--bubble-padding-x', size.x);
  document.documentElement.style.setProperty('--bubble-max-w', size.img);
}

function timeThemeDarkNow() {
  const h = new Date().getHours();
  return h >= 19 || h < 7;
}
function applyAutoThemeMode() {
  if (appData.settings.autoTheme) {
    appData.settings.darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
  } else if (appData.settings.themeTime) {
    appData.settings.darkMode = timeThemeDarkNow();
  }
}
function initTheme() {
  applyAutoThemeMode();
  applyTheme();
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (appData.settings.autoTheme) {
      appData.settings.darkMode = e.matches;
      applyTheme();
      saveData();
    }
  });
  setInterval(function () {
    if (appData.settings.themeTime) {
      const want = timeThemeDarkNow();
      if (!!appData.settings.darkMode !== want) { appData.settings.darkMode = want; applyTheme(); saveData(); }
    }
  }, 60000);
}

// ==================== 页面切换 ====================
let currentPage = 'home';

function switchPage(pageName) {
  if (currentPage === pageName) return;
  // v35.2：一起听迷你条只在聊天页显示
  try {
    const _tm = document.getElementById('togetherMini');
    if (_tm) {
      if (pageName === 'chat' && togetherMiniOn && togetherSession) _tm.style.display = 'flex';
      else if (pageName !== 'chat') _tm.style.display = 'none';
    }
  } catch (e) {}
  // v35.1：离开朋友圈就退出多选，别留个条子在屏幕上
  if (pageName !== 'moments' && typeof momentSelMode !== 'undefined' && momentSelMode) {
    momentSelMode = false;
    momentSelIds = [];
    const _mb = document.getElementById('momentSelBar');
    if (_mb) _mb.remove();
  }
  
  document.querySelectorAll('.tab-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === pageName);
  });
  
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active', 'prev');
  });
  
  const currentEl = document.getElementById(currentPage + 'Page');
  const nextEl = document.getElementById(pageName + 'Page');
  
  const tabOrder = ['home', 'chat', 'contacts', 'moments', 'letters', 'settings'];
  const currentIdx = tabOrder.indexOf(currentPage);
  const nextIdx = tabOrder.indexOf(pageName);
  
  if (nextIdx > currentIdx) {
    currentEl.classList.add('prev');
    nextEl.classList.add('active');
  } else {
    nextEl.classList.add('prev');
    setTimeout(() => {
      nextEl.classList.remove('prev');
      nextEl.classList.add('active');
    }, 10);
  }
  
  currentPage = pageName;
  window.currentPage = pageName;
  try { syncPhoneBackBtn(); } catch (e) {}
  
  // 页面特定刷新
  if (pageName === 'contacts') renderContacts();
  if (pageName === 'letters') renderLetters();
  if (pageName === 'moments') { clearMomentsUnread(); renderMomentsPage(); }
  if (pageName === 'settings') { renderAllNewPanels(); updateMyAvatarPreview(); }
  if (pageName === 'home') renderHome();
}

// 触摸滑动切换页面（v37.2：手机模式不横滑，且绝不滑进聊天页）
let touchStartX = 0;
let touchStartY = 0;
document.getElementById('pageContainer').addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });

document.getElementById('pageContainer').addEventListener('touchend', (e) => {
  if (document.body.classList.contains('phone-mode')) return;
  if (e.target && e.target.closest && e.target.closest('#homePages')) return;
  const deltaX = e.changedTouches[0].clientX - touchStartX;
  const deltaY = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
    const tabOrder = ['home', 'chat', 'contacts', 'moments', 'letters', 'settings'];
    const currentIdx = tabOrder.indexOf(currentPage);
    let nextPage = '';
    if (deltaX < 0 && currentIdx < tabOrder.length - 1) nextPage = tabOrder[currentIdx + 1];
    else if (deltaX > 0 && currentIdx > 0) nextPage = tabOrder[currentIdx - 1];
    if (nextPage && nextPage !== 'chat') switchPage(nextPage);
  }
}, { passive: true });
// ==================== Tab栏事件 ====================
document.querySelectorAll('.tab-item').forEach(item => {
  item.addEventListener('click', () => {
    switchPage(item.dataset.page);
  });
});

// ==================== 折叠面板 ====================
document.querySelectorAll('.collapsible-header').forEach(header => {
  header.addEventListener('click', () => {
    header.parentElement.classList.toggle('open');
  });
});

// ==================== Toggle开关 ====================
function initToggles() {
  document.getElementById('darkModeToggle').addEventListener('click', function() {
    appData.settings.autoTheme = false;
    appData.settings.themeTime = false;
    appData.settings.darkMode = !appData.settings.darkMode;
    applyTheme();
    saveData();
  });
  document.getElementById('autoThemeToggle').addEventListener('click', function() {
    appData.settings.autoTheme = !appData.settings.autoTheme;
    if (appData.settings.autoTheme) appData.settings.themeTime = false;
    applyAutoThemeMode();
    applyTheme();
    saveData();
  });
  const timeThemeToggle = document.getElementById('timeThemeToggle');
  if (timeThemeToggle) timeThemeToggle.addEventListener('click', function() {
    appData.settings.themeTime = !appData.settings.themeTime;
    if (appData.settings.themeTime) appData.settings.autoTheme = false;
    applyAutoThemeMode();
    applyTheme();
    saveData();
  });
  
  // 主题配色切换
  document.querySelectorAll('#themeColorGroup .theme-swatch').forEach(btn => {
    btn.addEventListener('click', function() {
      const color = this.dataset.color;
      const prevColor = appData.settings.themeColor;
      appData.settings.themeColor = color;
      
      // 暗夜主题自动切换深色模式
      if (color === 'midnight' && !appData.settings.darkMode) {
        appData.settings.darkMode = true;
        applyTheme();
      } else if (prevColor === 'midnight' && color !== 'midnight' && appData.settings.darkMode) {
        // 从暗夜切出时，关闭深色模式
        appData.settings.darkMode = false;
        applyTheme();
      } else {
        applyThemeColor(color);
      }
      
      // 更新激活状态
      document.querySelectorAll('#themeColorGroup .theme-swatch').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      saveData();
    });
  });
  
  // 气泡样式切换
  document.querySelectorAll('#bubbleStyleGroup .bubble-style-card').forEach(btn => {
    btn.addEventListener('click', function() {
      const style = this.dataset.style;
      appData.settings.bubbleStyle = style;
      applyBubbleStyle(style);
      // 更新激活状态
      document.querySelectorAll('#bubbleStyleGroup .bubble-style-card').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      saveData();
    });
  });
  
  function applyThemeColor(color) {
    const root = document.documentElement;
    // 添加过渡类
    root.classList.add('theme-transition');
    if (color === 'blue') {
      root.removeAttribute('data-theme-color');
    } else {
      root.setAttribute('data-theme-color', color);
    }
    // 过渡结束后移除类
    setTimeout(() => {
      root.classList.remove('theme-transition');
    }, 450);
  }
  
  function applyBubbleStyle(style) {
    const root = document.documentElement;
    if (style === 'standard') {
      root.removeAttribute('data-bubble-style');
    } else {
      root.setAttribute('data-bubble-style', style);
    }
  }
  
  // 消息字体大小滑块
  const fontSizeSlider = document.getElementById('fontSizeSlider');
  const fontSizeInput = document.getElementById('fontSizeInput');
  if (fontSizeSlider) {
    fontSizeSlider.addEventListener('input', function() {
      const size = parseFloat(this.value);
      appData.settings.msgFontSize = size;
      document.documentElement.style.setProperty('--msg-font-size', size + 'px');
      if (fontSizeInput) fontSizeInput.value = size;
    });
    fontSizeSlider.addEventListener('change', function() {
      saveData();
    });
  }
  if (fontSizeInput) {
    fontSizeInput.addEventListener('change', function() {
      let size = parseFloat(this.value);
      if (isNaN(size)) size = 15;
      size = Math.max(5, Math.min(20, size));
      size = Math.round(size * 2) / 2; // 对齐0.5步长
      appData.settings.msgFontSize = size;
      document.documentElement.style.setProperty('--msg-font-size', size + 'px');
      if (fontSizeSlider) fontSizeSlider.value = size;
      this.value = size;
      saveData();
    });
  }
  
  // 气泡尺寸滑块
  const bubbleSizeSlider = document.getElementById('bubbleSizeSlider');
  const bubbleSizeLabel = document.getElementById('bubbleSizeLabel');
  if (bubbleSizeSlider) {
    bubbleSizeSlider.addEventListener('input', function() {
      const level = parseInt(this.value);
      appData.settings.bubbleSizeLevel = level;
      applyBubbleSize(level);
      if (bubbleSizeLabel) bubbleSizeLabel.textContent = getBubbleSizeLabel(level);
    });
    bubbleSizeSlider.addEventListener('change', function() {
      saveData();
    });
  }
  
  // 头像大小滑块
  const avatarSizeSlider = document.getElementById('avatarSizeSlider');
  const avatarSizeInput = document.getElementById('avatarSizeInput');
  if (avatarSizeSlider) {
    avatarSizeSlider.addEventListener('input', function() {
      const size = parseInt(this.value);
      appData.settings.avatarSize = size;
      document.documentElement.style.setProperty('--avatar-size', size + 'px');
      if (avatarSizeInput) avatarSizeInput.value = size;
    });
    avatarSizeSlider.addEventListener('change', function() {
      saveData();
    });
  }
  if (avatarSizeInput) {
    avatarSizeInput.addEventListener('change', function() {
      let size = parseInt(this.value);
      if (isNaN(size)) size = 42;
      size = Math.max(28, Math.min(60, size));
      appData.settings.avatarSize = size;
      document.documentElement.style.setProperty('--avatar-size', size + 'px');
      if (avatarSizeSlider) avatarSizeSlider.value = size;
      this.value = size;
      saveData();
    });
  }
  
  // 聊天背景图上传
  const bgUploadArea = document.getElementById('bgUploadArea');
  const chatBgInput = document.getElementById('chatBgInput');
  const resetChatBgBtn = document.getElementById('resetChatBgBtn');
  const chatBgOpacity = document.getElementById('chatBgOpacity');
  const chatBgOpacityVal = document.getElementById('chatBgOpacityVal');
  const chatBgBlur = document.getElementById('chatBgBlur');
  const chatBgBlurVal = document.getElementById('chatBgBlurVal');
  const bgPresetsEl = document.getElementById('bgPresets');
  const bgModeSelector = document.getElementById('bgModeSelector');
  
  // 图片压缩函数
  function compressImage(file, maxWidth = 800, quality = 0.7) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
          // 计算缩放比例
          let width = img.width;
          let height = img.height;
          if (width > maxWidth) {
            height = (maxWidth / width) * height;
            width = maxWidth;
          }
          // 创建canvas进行压缩
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          // 输出为JPEG格式
          const compressedData = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedData);
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  
  if (bgUploadArea && chatBgInput) {
    bgUploadArea.addEventListener('click', function() {
      chatBgInput.click();
    });
    chatBgInput.addEventListener('change', async function(e) {
      const file = e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        showToast('请选择图片文件');
        return;
      }
      try {
        // 自动压缩图片
        const compressed = await compressImage(file, 800, 0.7);
        setChatBgProp('image', compressed);
        // 使用自定义图片时清除预设选择
        setChatBgProp('preset', 'none');
        applyChatBg();
        saveData();
        showToast('背景图设置成功');
      } catch (err) {
        // 压缩失败则使用原图
        const reader = new FileReader();
        reader.onload = function(ev) {
          setChatBgProp('image', ev.target.result);
          setChatBgProp('preset', 'none');
          applyChatBg();
          saveData();
          showToast('背景图设置成功');
        };
        reader.readAsDataURL(file);
      }
      // 重置input以便重复上传同一张图
      chatBgInput.value = '';
    });
  }
  
  // 预设背景点击
  if (bgPresetsEl) {
    bgPresetsEl.addEventListener('click', function(e) {
      const presetItem = e.target.closest('.bg-preset-item');
      if (!presetItem) return;
      const preset = presetItem.dataset.preset;
      setChatBgProp('preset', preset);
      // 选择预设时清除自定义图片
      if (preset !== 'none' || !getEffectiveChatBg().image) {
        setChatBgProp('image', '');
      }
      applyChatBg();
      saveData();
    });
  }
  
  // 重置背景
  if (resetChatBgBtn) {
    resetChatBgBtn.addEventListener('click', function() {
      // 重置当前生效目标（会话级独立时仅重置该会话）
      setChatBgProp('image', '');
      setChatBgProp('preset', 'none');
      setChatBgProp('opacity', 20);
      setChatBgProp('blur', 0);
      setChatBgProp('mode', 'cover');
      applyChatBg();
      saveData();
      showToast(isChatBgPerConv() ? '已恢复该会话默认背景' : '已恢复默认背景');
    });
  }
  
  // 背景浓度
  if (chatBgOpacity) {
    chatBgOpacity.addEventListener('input', function() {
      const val = parseInt(this.value);
      setChatBgProp('opacity', val);
      applyChatBg();
      if (chatBgOpacityVal) chatBgOpacityVal.textContent = val + '%';
    });
    chatBgOpacity.addEventListener('change', function() {
      saveData();
    });
  }
  
  // 背景模糊
  if (chatBgBlur) {
    chatBgBlur.addEventListener('input', function() {
      const val = parseInt(this.value);
      setChatBgProp('blur', val);
      applyChatBg();
      if (chatBgBlurVal) chatBgBlurVal.textContent = val + 'px';
    });
    chatBgBlur.addEventListener('change', function() {
      saveData();
    });
  }
  
  // 背景模式
  if (bgModeSelector) {
    bgModeSelector.addEventListener('click', function(e) {
      const modeBtn = e.target.closest('.bg-mode-btn');
      if (!modeBtn) return;
      const mode = modeBtn.dataset.mode;
      setChatBgProp('mode', mode);
      applyChatBg();
      saveData();
    });
  }
  
  // ===== 通话背景图上传 =====
  const callBgUploadArea = document.getElementById('callBgUploadArea');
  const callBgInput = document.getElementById('callBgInput');
  const resetCallBgBtn = document.getElementById('resetCallBgBtn');
  const callBgPresetsEl = document.getElementById('callBgPresets');
  const callBgOverlaySlider = document.getElementById('callBgOverlaySlider');
  const callBgOverlayVal = document.getElementById('callBgOverlayVal');
  
  if (callBgUploadArea && callBgInput) {
    callBgUploadArea.addEventListener('click', function() {
      callBgInput.click();
    });
    callBgInput.addEventListener('change', async function(e) {
      const file = e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        showToast('请选择图片文件');
        return;
      }
      try {
        const compressed = await compressImage(file, 800, 0.7);
        setCallBgProp('image', compressed);
        setCallBgProp('preset', 'none');
        applyCallBg();
        saveData();
        showToast('通话背景图设置成功');
      } catch (err) {
        const reader = new FileReader();
        reader.onload = function(ev) {
          setCallBgProp('image', ev.target.result);
          setCallBgProp('preset', 'none');
          applyCallBg();
          saveData();
          showToast('通话背景图设置成功');
        };
        reader.readAsDataURL(file);
      }
      callBgInput.value = '';
    });
  }
  
  // 通话预设背景点击
  if (callBgPresetsEl) {
    callBgPresetsEl.addEventListener('click', function(e) {
      const presetItem = e.target.closest('.bg-preset-item');
      if (!presetItem) return;
      const preset = presetItem.dataset.preset;
      setCallBgProp('preset', preset);
      if (preset !== 'none' || !getEffectiveCallBg().image) {
        setCallBgProp('image', '');
      }
      applyCallBg();
      saveData();
    });
  }
  
  // 重置通话背景
  if (resetCallBgBtn) {
    resetCallBgBtn.addEventListener('click', function() {
      // 重置当前生效目标（会话级独立时仅重置该会话）
      setCallBgProp('image', '');
      setCallBgProp('preset', 'none');
      setCallBgProp('overlay', 45);
      applyCallBg();
      saveData();
      showToast(isCallBgPerConv() ? '已恢复该会话默认通话背景' : '已恢复默认通话背景');
    });
  }
  
  // 通话背景遮罩浓度
  if (callBgOverlaySlider) {
    callBgOverlaySlider.addEventListener('input', function() {
      const val = parseInt(this.value);
      setCallBgProp('overlay', val);
      applyCallBg();
      if (callBgOverlayVal) callBgOverlayVal.textContent = val + '%';
    });
    callBgOverlaySlider.addEventListener('change', function() {
      saveData();
    });
  }
  
  const msToggleInit = document.getElementById('multiSentenceToggle');
  if (msToggleInit) msToggleInit.classList.toggle('active', !!appData.settings.multiSentence);
  const qrToggleInit = document.getElementById('quoteReplyToggle');
  if (qrToggleInit) qrToggleInit.classList.toggle('active', !!appData.settings.quoteReply);
  document.getElementById('multiSentenceToggle').addEventListener('click', function() {
    appData.settings.multiSentence = !appData.settings.multiSentence;
    this.classList.toggle('active', appData.settings.multiSentence);
    saveData();
    showToast(appData.settings.multiSentence ? '已开启连句模式：多条回复合并为一条' : '已关闭连句模式');
  });
  const mssInput = document.getElementById('multiSentenceSeps');
  if (mssInput) {
    mssInput.value = appData.settings.multiSentenceSeps || '，。~！';
    mssInput.addEventListener('change', () => {
      appData.settings.multiSentenceSeps = mssInput.value || '，。~！';
      saveData();
    });
  }
  const ttInput = document.getElementById('typingTextInput');
  if (ttInput) {
    ttInput.value = appData.settings.typingText || '';
    ttInput.addEventListener('change', () => {
      appData.settings.typingText = ttInput.value.trim();
      saveData();
      showToast('正在输入文案已更新');
    });
  }
  const rncInput = document.getElementById('readNoReplyChance');
  if (rncInput) {
    rncInput.addEventListener('change', () => {
      if (!appData.currentChatId) { showToast('请先选择一个会话'); return; }
      const convSet = getConvSettings(appData.currentChatType, appData.currentChatId);
      let v = parseInt(rncInput.value);
      if (isNaN(v)) v = 50;
      v = Math.max(0, Math.min(100, v));
      convSet.readNoReplyChance = v;
      rncInput.value = v;
      saveData();
      showToast('已读不回概率：' + v + '%');
    });
  }
  document.getElementById('quoteReplyToggle').addEventListener('click', function() {
    appData.settings.quoteReply = !appData.settings.quoteReply;
    this.classList.toggle('active', appData.settings.quoteReply);
    saveData();
  });

  // ===== 消息显示设置（头像/名称/时间戳/已读） =====
  const smaToggle = document.getElementById('showMsgAvatarToggle');
  if (smaToggle) {
    smaToggle.classList.toggle('active', appData.settings.showMsgAvatar !== false);
    smaToggle.addEventListener('click', function() {
      appData.settings.showMsgAvatar = !appData.settings.showMsgAvatar;
      this.classList.toggle('active', appData.settings.showMsgAvatar);
      saveData();
      renderChatMessages();
    });
  }
  const msnToggle = document.getElementById('showMsgSenderNameToggle');
  if (msnToggle) {
    msnToggle.classList.toggle('active', appData.settings.showMsgSenderName !== false);
    msnToggle.addEventListener('click', function() {
      appData.settings.showMsgSenderName = !appData.settings.showMsgSenderName;
      this.classList.toggle('active', appData.settings.showMsgSenderName);
      saveData();
      renderChatMessages();
    });
  }
  const mtmSelect = document.getElementById('msgTimeModeSelect');
  if (mtmSelect) {
    mtmSelect.value = appData.settings.msgTimeMode || 'tap';
    mtmSelect.addEventListener('change', () => {
      appData.settings.msgTimeMode = mtmSelect.value;
      expandedTimeIdxs.clear();
      saveData();
      renderChatMessages();
    });
  }
  const srsToggle = document.getElementById('showReadStatusToggle');
  if (srsToggle) {
    srsToggle.classList.toggle('active', appData.settings.showReadStatus !== false);
    srsToggle.addEventListener('click', function() {
      appData.settings.showReadStatus = !appData.settings.showReadStatus;
      this.classList.toggle('active', appData.settings.showReadStatus);
      saveData();
      renderChatMessages();
    });
  }
  const rtInput = document.getElementById('readTextInput');
  if (rtInput) {
    rtInput.value = appData.settings.readText || '已读';
    rtInput.addEventListener('change', () => {
      appData.settings.readText = rtInput.value.trim() || '已读';
      saveData();
      renderChatMessages();
    });
  }
  const rnrtInput = document.getElementById('readNoReplyTextInput');
  if (rnrtInput) {
    rnrtInput.value = appData.settings.readNoReplyText || '已读，对方不想回';
    rnrtInput.addEventListener('change', () => {
      appData.settings.readNoReplyText = rnrtInput.value.trim() || '已读，对方不想回';
      saveData();
      renderChatMessages();
    });
  }
  // 自定义字体（CSS font-family + @import URL）
  const cffInput = document.getElementById('customFontFamilyInput');
  const cfuInput = document.getElementById('customFontUrlInput');
  const cfBtn = document.getElementById('applyCustomFontBtn');
  if (cffInput && cfuInput && cfBtn) {
    cffInput.value = appData.settings.customFontFamily || '';
    cfuInput.value = appData.settings.customFontUrl || '';
    cfBtn.addEventListener('click', () => {
      appData.settings.customFontFamily = cffInput.value.trim();
      appData.settings.customFontUrl = cfuInput.value.trim();
      saveData();
      applyCustomFont();
      showToast('字体已应用');
    });
  }
  
  // 已读不回（按联系人独立记录）
  document.getElementById('readNoReplyToggle').addEventListener('click', function() {
    if (!appData.currentChatId) {
      showToast('请先选择一个会话');
      return;
    }
    const convSet = getConvSettings(appData.currentChatType, appData.currentChatId);
    convSet.readNoReply = !convSet.readNoReply;
    this.classList.toggle('active', convSet.readNoReply);
    saveData();
    showToast(convSet.readNoReply ? '已开启：对方可能已读不回' : '已关闭：恢复正常回复');
  });
  
  // 定时主动消息（按会话独立配置）
  document.getElementById('timedMsgToggle').addEventListener('click', function() {
    if (!appData.currentChatId) {
      showToast('请先选择一个会话');
      return;
    }
    const convSet = getConvSettings(appData.currentChatType, appData.currentChatId);
    convSet.timedEnabled = !convSet.timedEnabled;
    appData.settings.timedMsgEnabled = convSet.timedEnabled;
    this.classList.toggle('active', convSet.timedEnabled);
    saveData();
    restartTimedMsgTimer();
    showToast(convSet.timedEnabled ? '定时消息已开启' : '定时消息已关闭');
  });
  
  // 定时间隔（1~180分钟）
  const timedIntervalInput = document.getElementById('timedMsgInterval');
  if (timedIntervalInput) {
    timedIntervalInput.addEventListener('change', function() {
      let val = parseInt(this.value) || 30;
      val = Math.max(1, Math.min(180, val));
      this.value = val;
      appData.settings.timedMsgInterval = val;
      if (appData.currentChatId) {
        const convSet = getConvSettings(appData.currentChatType, appData.currentChatId);
        convSet.timedInterval = val;
        restartTimedMsgTimer();
      }
      saveData();
    });
  }
  
  // 对方主动发问卷（按会话独立配置，时机完全随机）
  document.getElementById('surveyAutoToggle').addEventListener('click', function() {
    if (!appData.currentChatId) {
      showToast('请先选择一个会话');
      return;
    }
    const convSet = getConvSettings(appData.currentChatType, appData.currentChatId);
    convSet.surveyAutoEnabled = !convSet.surveyAutoEnabled;
    delete convSet.surveyAutoInterval; // 清理废弃的间隔配置
    this.classList.toggle('active', convSet.surveyAutoEnabled);
    saveData();
    restartSurveyAutoTimer();
    refreshConvSettingsUI();
    
    if (convSet.surveyAutoEnabled) {
      const libKey = getSurveyTemplateKey();
      const lib = (appData.surveyLibrary[libKey] || [])
        .filter(i => i.enabled !== false && (i.questions || []).length > 0);
      showToast(lib.length > 0 ? '已开启：对方会在随机时机主动发问卷' : '已开启：问卷库为空，入库后对方才会主动发');
    } else {
      showToast('已关闭对方主动发问卷');
    }
  });
  
  document.getElementById('autoCallToggle').addEventListener('click', function() {
    appData.settings.autoCall = !appData.settings.autoCall;
    this.classList.toggle('active', appData.settings.autoCall);
    saveData();
    if (appData.settings.autoCall) {
      scheduleAutoCall();
    }
  });

  (function bindIncomingLetterUI() {
    const tg = document.getElementById('incomingLetterToggle');
    const mn = document.getElementById('incomingLetterMinH');
    const mx = document.getElementById('incomingLetterMaxH');
    const wl = document.getElementById('incomingLetterWhitelist');
    if (tg) {
      tg.classList.toggle('active', appData.settings.incomingLetterEnabled === true);
      tg.addEventListener('click', function () {
        appData.settings.incomingLetterEnabled = !(appData.settings.incomingLetterEnabled === true);
        this.classList.toggle('active', appData.settings.incomingLetterEnabled);
        saveData();
        scheduleIncomingLetter();
      });
    }
    if (mn && mx) {
      mn.value = appData.settings.incomingLetterMinH || 2;
      mx.value = appData.settings.incomingLetterMaxH || 72;
      function commit() {
        let a = Number(mn.value); if (!isFinite(a)) a = 2;
        let b = Number(mx.value); if (!isFinite(b)) b = 72;
        a = Math.max(1, Math.min(240, Math.round(a)));
        b = Math.max(1, Math.min(240, Math.round(b)));
        if (b < a) b = a;
        appData.settings.incomingLetterMinH = a;
        appData.settings.incomingLetterMaxH = b;
        mn.value = a; mx.value = b;
        saveData();
        scheduleIncomingLetter();
      }
      mn.addEventListener('change', commit);
      mx.addEventListener('change', commit);
    }
    if (wl) {
      const cur = Array.isArray(appData.settings.incomingLetterWhitelist) ? appData.settings.incomingLetterWhitelist : [];
      wl.innerHTML = '';
      if (appData.contacts.length === 0) {
        wl.innerHTML = '<span style="font-size:12px;color:var(--text-tertiary);">还没有联系人</span>';
      }
      appData.contacts.forEach(function (c) {
        const btn = document.createElement('button');
        btn.className = 'mm-chip' + (cur.indexOf(c.id) >= 0 ? ' active' : '');
        btn.textContent = c.name || '未命名';
        btn.addEventListener('click', function () {
          btn.classList.toggle('active');
          const picked = Array.prototype.map.call(wl.querySelectorAll('.mm-chip.active'), function (b) { return b.textContent; });
          const ids = [];
          appData.contacts.forEach(function (x) {
            if (picked.indexOf(x.name || '未命名') >= 0) ids.push(x.id);
          });
          appData.settings.incomingLetterWhitelist = ids;
          saveData();
          scheduleIncomingLetter();
        });
        wl.appendChild(btn);
      });
    }
  })();

  (function bindMomentsCfgUI() {
    const cfg = getMomentsCfg();
    const raw = appData.settings || {};
    const defaults = {
      momentsCommentChance: 50, momentsLikeChance: 65, momentsReplyChance: 40, momentsInteractChance: 35,
      momentsBrowseMinMin: 5, momentsBrowseMaxMin: 180,
      momentsPostIntervalMin: 30, momentsPostIntervalMax: 1440,
      momentsDailyMin: 1, momentsDailyMax: 3,
      momentsWordMin: 2, momentsWordMax: 5
    };
    document.querySelectorAll('.mm-num').forEach(function (el) {
      const key = el.dataset.mk;
      const v = (typeof raw[key] === 'number') ? raw[key] : defaults[key];
      el.value = v;
      function commit() {
        let n = Number(el.value);
        if (!isFinite(n)) n = defaults[key];
        n = Math.round(n);
        const lo = Number(el.min) || 0;
        const hi = Number(el.max) || 1440;
        n = Math.max(lo, Math.min(hi, n));
        appData.settings[key] = n;
        el.value = n;
        if (key === 'momentsBrowseMinMin' && appData.settings.momentsBrowseMaxMin < n) appData.settings.momentsBrowseMaxMin = n;
        if (key === 'momentsPostIntervalMin' && appData.settings.momentsPostIntervalMax < n) appData.settings.momentsPostIntervalMax = n;
        if (key === 'momentsDailyMin' && appData.settings.momentsDailyMax < n) appData.settings.momentsDailyMax = n;
        if (key === 'momentsWordMin' && appData.settings.momentsWordMax < n) appData.settings.momentsWordMax = n;
        saveData();
        scheduleAiMomentsTimer();
      }
      el.addEventListener('change', commit);
      el.addEventListener('blur', commit);
    });
    document.querySelectorAll('.mm-chips').forEach(function (box) {
      const key = box.dataset.mk;
      const cur = Array.isArray(raw[key]) && raw[key].length ? raw[key] : (key === 'momentsPostTypes' ? ['text', 'image', 'kaomoji', 'emoji', 'sticker'] : ['text', 'kaomoji', 'emoji', 'sticker']);
      box.querySelectorAll('.mm-chip').forEach(function (btn) {
        btn.classList.toggle('active', cur.indexOf(btn.dataset.val) >= 0);
        btn.addEventListener('click', function () {
          const on = box.querySelectorAll('.mm-chip.active');
          if (this.classList.contains('active') && on.length <= 1) {
            showToast('至少留一种');
            return;
          }
          this.classList.toggle('active');
          const picked = Array.prototype.map.call(box.querySelectorAll('.mm-chip.active'), function (b) { return b.dataset.val; });
          appData.settings[key] = picked;
          saveData();
          scheduleAiMomentsTimer();
        });
      });
    });
    const mmT = document.getElementById('mmAutoPost');
    if (mmT) {
      mmT.classList.toggle('active', appData.settings.momentsAutoPost !== false);
      mmT.addEventListener('click', function () {
        appData.settings.momentsAutoPost = !(appData.settings.momentsAutoPost !== false);
        appData.settings.autoMoments = appData.settings.momentsAutoPost !== false;
        this.classList.toggle('active', appData.settings.momentsAutoPost);
        saveData();
        scheduleAiMomentsTimer();
      });
    }
  })();

  (function bindCustomThemeUI() {
    const elL = document.getElementById('customColorLight');
    const elD = document.getElementById('customColorDark');
    const elR = document.getElementById('customColorReset');
    const ta = document.getElementById('customBubbleCss');
    const ap = document.getElementById('customBubbleCssApply');
    const cl = document.getElementById('customBubbleCssClear');
    if (ta) ta.value = appData.settings.customBubbleCss || '';
    if (elL) {
      elL.addEventListener('input', function () {
        appData.settings.customColorLight = this.value;
        applyCustomTheme();
      });
      elL.addEventListener('change', function () { saveData(); });
    }
    if (elD) {
      elD.addEventListener('input', function () {
        appData.settings.customColorDark = this.value;
        applyCustomTheme();
      });
      elD.addEventListener('change', function () { saveData(); });
    }
    if (elR) {
      elR.addEventListener('click', function () {
        appData.settings.customColorLight = '';
        appData.settings.customColorDark = '';
        if (elL) elL.value = '#89b8e8';
        if (elD) elD.value = '#7eb8da';
        applyCustomTheme();
        saveData();
        showToast('已还原默认主色');
      });
    }
    if (ap && ta) {
      ap.addEventListener('click', function () {
        appData.settings.customBubbleCss = ta.value || '';
        applyCustomBubbleCss();
        saveData();
        showToast('气泡样式已应用');
      });
    }
    if (cl && ta) {
      cl.addEventListener('click', function () {
        ta.value = '';
        appData.settings.customBubbleCss = '';
        applyCustomBubbleCss();
        saveData();
        showToast('已清空气泡样式');
      });
    }
  })();

  (function bindAutoCallCfg() {
    const elC = document.getElementById('autoCallChance');
    const elA = document.getElementById('autoCallMinMin');
    const elB = document.getElementById('autoCallMaxMin');
    if (!elC || !elA || !elB) return;
    const cfg = getAutoCallCfg();
    elC.value = cfg.chance;
    elA.value = cfg.minMin;
    elB.value = cfg.maxMin;
    function commit() {
      let c = Number(elC.value); if (!isFinite(c)) c = 40;
      c = Math.max(0, Math.min(100, Math.round(c)));
      let a = Number(elA.value); if (!isFinite(a)) a = 120;
      let b = Number(elB.value); if (!isFinite(b)) b = 720;
      a = Math.max(1, Math.min(1440, Math.round(a)));
      b = Math.max(1, Math.min(1440, Math.round(b)));
      if (b < a) b = a;
      appData.settings.autoCallChance = c;
      appData.settings.autoCallMinMin = a;
      appData.settings.autoCallMaxMin = b;
      elC.value = c; elA.value = a; elB.value = b;
      saveData();
      if (appData.settings.autoCall) scheduleAutoCall();
    }
    [elC, elA, elB].forEach(function (el) {
      el.addEventListener('change', commit);
      el.addEventListener('blur', commit);
    });
  })();
  
  document.getElementById('desktopNotifyToggle').addEventListener('click', function () {
    const el = this;
    if (appData.settings.desktopNotify) {
      appData.settings.desktopNotify = false;
      el.classList.remove('active');
      saveData();
      return;
    }
    requestNotificationPermission().then(function (granted) {
      appData.settings.desktopNotify = !!granted;
      el.classList.toggle('active', !!granted);
      saveData();
    });
  });
  
  // 初始回填开关状态
  document.getElementById('desktopNotifyToggle').classList.toggle('active', !!appData.settings.desktopNotify);

  // 到点自动静音
  const qtEl = document.getElementById('quietToggle');
  if (qtEl) {
    qtEl.classList.toggle('active', !!appData.settings.quietNotify);
    qtEl.addEventListener('click', function () {
      appData.settings.quietNotify = !appData.settings.quietNotify;
      this.classList.toggle('active', !!appData.settings.quietNotify);
      saveData();
    });
  }
  const qsEl = document.getElementById('quietStart');
  const qeEl = document.getElementById('quietEnd');
  if (qsEl) {
    qsEl.value = appData.settings.quietStart || '23:00';
    qsEl.addEventListener('change', function () { appData.settings.quietStart = this.value || '23:00'; saveData(); });
  }
  if (qeEl) {
    qeEl.value = appData.settings.quietEnd || '07:00';
    qeEl.addEventListener('change', function () { appData.settings.quietEnd = this.value || '07:00'; saveData(); });
  }

  document.getElementById('keepAliveToggle').addEventListener('click', function() {
    appData.settings.keepAlive = !appData.settings.keepAlive;
    this.classList.toggle('active', appData.settings.keepAlive);
    saveData();
  });

  // ===== 按会话独立设置开关（聊天背景 / 通话背景 / 词条库） =====
  const chatBgPerConvEl = document.getElementById('chatBgPerConvToggle');
  if (chatBgPerConvEl) chatBgPerConvEl.addEventListener('click', toggleChatBgPerConv);
  const callBgPerConvEl = document.getElementById('callBgPerConvToggle');
  if (callBgPerConvEl) callBgPerConvEl.addEventListener('click', toggleCallBgPerConv);
  const convWordsToggleEl = document.getElementById('convWordsToggle');
  if (convWordsToggleEl) convWordsToggleEl.addEventListener('click', toggleConvWordsIndependent);
  
  // 输入框设置
  ['replyDelayMin', 'replyDelayMax', 'replyCountMin', 'replyCountMax', 'wordsPerMessage',
   'letterDelayMin', 'letterDelayMax', 'letterWordCountMin', 'letterWordCountMax', 'statusInterval'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.value = appData.settings[id] || el.value;
      el.addEventListener('change', () => {
        appData.settings[id] = parseInt(el.value) || 1;
        saveData();
      });
    }
  });
}

// ==================== 模态弹窗系统 ====================
function showModal(title, bodyContent, footerContent = '', options = {}) {
  const container = document.getElementById('modalContainer');
  const modalId = 'modal_' + generateId();
  
  const modalHTML = `
    <div class="modal-overlay show" id="${modalId}" onclick="if(event.target===this)closeModal('${modalId}')">
      <div class="modal">
        <div class="modal-header">
          <div class="modal-title">${title}</div>
          <div class="close-btn" onclick="closeModal('${modalId}')"><i class="fas fa-times"></i></div>
        </div>
        <div class="modal-body">${bodyContent}</div>
        ${footerContent ? `<div class="modal-footer">${footerContent}</div>` : ''}
      </div>
    </div>
  `;
  
  container.insertAdjacentHTML('beforeend', modalHTML);
  
  // ESC关闭
  const escHandler = (e) => {
    if (e.key === 'Escape') {
      closeModal(modalId);
      document.removeEventListener('keydown', escHandler);
    }
  };
  document.addEventListener('keydown', escHandler);
  
  return modalId;
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('show');
    setTimeout(() => modal.remove(), 300);
  }
}

// ==================== 下拉菜单 ====================
document.addEventListener('click', (e) => {
  document.querySelectorAll('.dropdown-menu.show').forEach(menu => {
    if (!menu.parentElement.contains(e.target)) {
      menu.classList.remove('show');
    }
  });
});

document.querySelectorAll('.dropdown').forEach(dropdown => {
  const btn = dropdown.querySelector('.add-btn, .action-btn');
  const menu = dropdown.querySelector('.dropdown-menu');
  if (btn && menu) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      // 关闭其他下拉菜单
      document.querySelectorAll('.dropdown-menu.show').forEach(m => {
        if (m !== menu) m.classList.remove('show');
      });
      menu.classList.toggle('show');
    });
  }
});

// ==================== 联系人模块 ====================
let newContactAvatarData = '';
let randomAvatarColors = [
  '#89b8e8', '#b8a8e0', '#86c9b4', '#d8b89c', '#e8a5b8',
  '#6ec2bc', '#8e9ce0', '#e8a880', '#f0a4b4', '#78c4a8'
];

function generateRandomAvatar(name) {
  const color = randomAvatarColors[Math.floor(Math.random() * randomAvatarColors.length)];
  const initial = getInitial(name || '新');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
    <rect width="100" height="100" fill="${color}" rx="12"/>
    <text x="50" y="50" text-anchor="middle" dy=".35em" fill="#fff" font-size="40" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-weight="600">${initial}</text>
  </svg>`;
  return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
}

function openAddContactModal(contact = null) {
  const isEdit = !!contact;
  // 获取已有分组
  const groups = [...new Set(appData.contacts.map(c => c.group || '朋友'))];
  
  const body = `
    <div class="form-group">
      <label>头像</label>
      <div class="avatar-upload-row">
        <div id="newContactAvatarPreview" class="avatar avatar-lg">${contact?.avatar ? `<img src="${contact.avatar}">` : getInitial(contact?.name || '新')}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-secondary" onclick="document.getElementById('newContactAvatar').click()">
            <i class="fas fa-upload"></i> 上传
          </button>
          <button class="avatar-random-btn" onclick="randomContactAvatar()">
            <i class="fas fa-dice"></i> 随机
          </button>
        </div>
        <input type="file" id="newContactAvatar" accept="image/*" style="display:none;" onchange="handleNewContactAvatar(event)">
      </div>
    </div>
    <div class="form-group">
      <label>昵称 *</label>
      <input type="text" class="input" id="newContactName" value="${contact?.name || ''}" placeholder="请输入昵称" oninput="updateContactAvatarPreview()">
    </div>
    <div class="form-group">
      <label>状态签名</label>
      <input type="text" class="input" id="newContactStatus" value="${contact?.status || ''}" placeholder="个性签名">
    </div>
    <div class="form-group">
      <label>分组标签</label>
      <div class="group-select-wrapper" id="groupSelectWrapper">
        <input type="text" class="input" id="newContactGroup" value="${contact?.group || '朋友'}" placeholder="选择或输入分组" 
               onclick="toggleGroupDropdown()" oninput="filterGroupOptions()">
        <div class="select-dropdown" id="groupDropdown">
          ${groups.map(g => `<div class="select-option" onclick="selectGroupOption('${g}')">${g}</div>`).join('')}
        </div>
      </div>
    </div>
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="saveContact(${isEdit ? `'${contact.id}'` : 'null'})">${isEdit ? '保存' : '添加'}</button>
  `;
  
  window.currentModalId = showModal(isEdit ? '编辑联系人' : '添加联系人', body, footer);
  newContactAvatarData = contact?.avatar || '';
}

function randomContactAvatar() {
  const name = document.getElementById('newContactName').value.trim();
  newContactAvatarData = generateRandomAvatar(name);
  document.getElementById('newContactAvatarPreview').innerHTML = `<img src="${newContactAvatarData}">`;
}

function updateContactAvatarPreview() {
  const name = document.getElementById('newContactName').value.trim();
  const preview = document.getElementById('newContactAvatarPreview');
  if (!newContactAvatarData && preview.querySelector('img') === null) {
    preview.textContent = getInitial(name || '新');
  }
}

function toggleGroupDropdown() {
  const dropdown = document.getElementById('groupDropdown');
  const willShow = !dropdown.classList.contains('show');
  dropdown.classList.toggle('show');
  event.stopPropagation();
  
  if (willShow) {
    // 添加全局点击关闭监听
    setTimeout(() => {
      document.addEventListener('click', closeGroupDropdownOnOutside);
    }, 0);
  }
}

function closeGroupDropdownOnOutside(e) {
  const wrapper = document.getElementById('groupSelectWrapper');
  if (wrapper && !wrapper.contains(e.target)) {
    closeGroupDropdown();
  }
}

function closeGroupDropdown() {
  const dropdown = document.getElementById('groupDropdown');
  if (dropdown) dropdown.classList.remove('show');
  document.removeEventListener('click', closeGroupDropdownOnOutside);
}

function filterGroupOptions() {
  const input = document.getElementById('newContactGroup').value.toLowerCase();
  const dropdown = document.getElementById('groupDropdown');
  const options = dropdown.querySelectorAll('.select-option');
  let hasMatch = false;
  options.forEach(opt => {
    const match = opt.textContent.toLowerCase().includes(input);
    opt.style.display = match ? '' : 'none';
    if (match) hasMatch = true;
  });
  dropdown.classList.add('show');
}

function selectGroupOption(group) {
  document.getElementById('newContactGroup').value = group;
  closeGroupDropdown();
}

function handleNewContactAvatar(event) {
  const file = event.target.files[0];
  if (file) {
    compressImageFile(file, 256, 0.82).then(base64 => {
      newContactAvatarData = base64;
      document.getElementById('newContactAvatarPreview').innerHTML = `<img src="${base64}">`;
    });
  }
}

function saveContact(contactId) {
  const name = document.getElementById('newContactName').value.trim();
  if (!name) {
    showToast('请输入昵称');
    return;
  }
  
  const status = document.getElementById('newContactStatus').value.trim();
  const group = document.getElementById('newContactGroup').value.trim() || '朋友';
  
  if (contactId) {
    // 编辑
    const contact = appData.contacts.find(c => c.id === contactId);
    if (contact) {
      contact.name = name;
      contact.status = status;
      contact.group = group;
      if (newContactAvatarData) contact.avatar = newContactAvatarData;
    }
  } else {
    // 新增
    const newContact = {
      id: generateId(),
      name,
      status: status || randomPick(appData.statusWords),
      group,
      avatar: newContactAvatarData || '',
      createdAt: Date.now()
    };
    appData.contacts.push(newContact);
    // 初始化聊天记录
    appData.chatRecords['contact_' + newContact.id] = [];
  }
  
  newContactAvatarData = '';
  saveData();
  closeModal(window.currentModalId);
  renderConversations();
  renderContacts();
  showToast(contactId ? '已保存' : '添加成功');
}

function deleteContact(contactId) {
  if (!confirm('确定删除该联系人吗？聊天记录也会被删除。')) return;
  
  appData.contacts = appData.contacts.filter(c => c.id !== contactId);
  delete appData.chatRecords['contact_' + contactId];
  delete appData.convSettings['contact_' + contactId];
  delete appData.unreadMap['contact_' + contactId];
  delete appData.surveyTemplates['contact_' + contactId];
  delete appData.surveyLibrary['contact_' + contactId];
  delete appData.mySurveyLibrary['contact_' + contactId];
  if (appData.currentChatId === contactId && appData.currentChatType === 'contact') {
    stopSurveyAutoTimer();
  }
  
  // 从群聊中移除
  appData.groups.forEach(g => {
    g.memberIds = g.memberIds.filter(id => id !== contactId);
  });
  
  if (appData.currentChatId === contactId && appData.currentChatType === 'contact') {
    appData.currentChatId = null;
    appData.currentChatType = null;
    renderChatMessages();
  }
  
  saveData();
  renderConversations();
  renderContacts();
  showToast('已删除');
}

function viewContactInfo() {
  if (!appData.currentChatId || appData.currentChatType !== 'contact') return;
  
  const contact = appData.contacts.find(c => c.id === appData.currentChatId);
  if (!contact) return;
  
  const body = `
    <div style="text-align:center;margin-bottom:14px;">
      <div id="profileAvatarWrap" onclick="pickAvatarFor('contact','${contact.id}')" title="点一下换头像">${getAvatarHTML(contact.avatar, contact.name, 'lg')}</div>
      <div id="profileNameText" style="font-size:18px;font-weight:500;margin-top:10px;cursor:pointer;" onclick="renameProfile('contact','${contact.id}')" title="点一下改名">${contact.name}</div>
      <div style="font-size:13px;color:var(--text-secondary);margin-top:4px;">${contact.status || '暂无签名'}</div>
      <div style="font-size:12px;color:var(--text-tertiary);margin-top:4px;">分组：${contact.group} · 钱包 ¥${fmtMoney(getContactWallet(contact.id))}</div>
    </div>
    <div class="profile-quick-row">
      <div class="profile-quick-btn" onclick="closeModal(currentModalId);momentsFilter='${contact.id}';syncMomentsFilterBtn();switchPage('moments')"><i class="fas fa-camera"></i>朋友圈</div>
      <div class="profile-quick-btn" onclick="closeModal(currentModalId);switchPage('settings');openPanelById('notesCollapsible');switchNotesTab('notes')"><i class="fas fa-pen-nib"></i>记事本</div>
      <div class="profile-quick-btn" onclick="closeModal(currentModalId);switchPage('settings');openPanelById('notesCollapsible');switchNotesTab('todos')"><i class="fas fa-list-check"></i>待办</div>
      <div class="profile-quick-btn" onclick="openContactWalletModal('${contact.id}')"><i class="fas fa-wallet"></i>钱包</div>
    </div>
    <div class="ring-set-row"><label>TA 的心动</label>
      <button class="btn btn-secondary" style="margin-left:auto;padding:4px 12px;font-size:12px;" onclick="openTaHeart('${contact.id}')">看看 ♥</button>
    </div>
    <div class="ring-set-row"><label>来电铃声</label>
      <select onchange="setContactRingtone('${contact.id}','ringtoneCall',this.value)">
        <option value="" ${!contact.ringtoneCall ? 'selected' : ''}>跟随全局</option>
        ${getRingtoneOptionsHtml(contact.ringtoneCall)}
      </select>
    </div>
    <div class="ring-set-row"><label>消息提示音</label>
      <select onchange="setContactRingtone('${contact.id}','ringtoneMsg',this.value)">
        <option value="" ${!contact.ringtoneMsg ? 'selected' : ''}>跟随全局</option>
        ${getRingtoneOptionsHtml(contact.ringtoneMsg)}
      </select>
    </div>
    <div class="ring-set-row" style="border-bottom:1px solid var(--border-color);padding-bottom:12px;">
      <label>私聊免打扰</label>
      <div class="toggle ${contact.msgDnd ? 'active' : ''}" style="margin-left:auto;" onclick="toggleContactMsgDnd('${contact.id}')"></div>
    </div>
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>
    <button class="btn btn-primary" onclick="closeModal(currentModalId);openAddContactModal(appData.contacts.find(c=>c.id==='${contact.id}'))">编辑</button>
  `;
  
  window.currentModalId = showModal('联系人资料', body, footer);
}

// ==================== 群聊模块 ====================
let groupMemberSearchKeyword = '';
let groupMemberFilterGroup = 'all';
let newGroupAvatarData = '';
let groupSelectedMemberIds = [];

function openCreateGroupModal(group = null) {
  const isEdit = !!group;
  const groups = [...new Set(appData.contacts.map(c => c.group || '朋友'))];
  groupSelectedMemberIds = group?.memberIds ? [...group.memberIds] : [];
  groupMemberSearchKeyword = '';
  groupMemberFilterGroup = 'all';
  
  const body = `
    <div class="form-group">
      <label>群名称 *</label>
      <input type="text" class="input" id="newGroupName" value="${group?.name || ''}" placeholder="请输入群名称">
    </div>
    <div class="form-group">
      <label>群头像</label>
      <div class="avatar-upload-row">
        <div id="newGroupAvatarPreview" class="avatar avatar-lg">${group?.avatar ? `<img src="${group.avatar}">` : '群'}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-secondary" onclick="document.getElementById('newGroupAvatar').click()">
            <i class="fas fa-upload"></i> 上传
          </button>
          <button class="avatar-random-btn" onclick="generateGroupAvatar()">
            <i class="fas fa-magic"></i> 生成
          </button>
        </div>
        <input type="file" id="newGroupAvatar" accept="image/*" style="display:none;" onchange="handleNewGroupAvatar(event)">
      </div>
    </div>
    <div class="form-group">
      <label>群成员</label>
      
      <!-- 已选成员栏 -->
      <div class="member-selected-bar" id="memberSelectedBar" style="display:none;">
        <div class="member-selected-avatars" id="selectedAvatars"></div>
        <span class="member-selected-count">已选 <span id="selectedCount">0</span> 人</span>
      </div>
      
      <!-- 工具栏：搜索 + 操作按钮 -->
      <div class="group-member-toolbar">
        <div class="search-box" style="margin:0;">
          <i class="fas fa-search"></i>
          <input type="text" id="memberSearchInput" placeholder="搜索联系人" oninput="filterGroupMembers()">
        </div>
        <div class="action-btns">
          <button onclick="selectAllMembers()">全选</button>
          <button onclick="invertMembers()">反选</button>
          <button onclick="clearMembers()">清空</button>
        </div>
      </div>
      
      <!-- 分组筛选 -->
      ${groups.length > 1 ? `
      <div class="group-filter-tabs" id="groupFilterTabs">
        <div class="group-filter-tab active" data-group="all" onclick="filterCreateGroupByGroup('all')">全部</div>
        ${groups.map(g => `<div class="group-filter-tab" data-group="${g}" onclick="filterCreateGroupByGroup('${g}')">${g}</div>`).join('')}
      </div>
      ` : ''}
      
      <div class="member-selector" id="memberSelector">
        ${renderMemberCheckboxes()}
      </div>
    </div>
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="saveGroup(${isEdit ? `'${group.id}'` : 'null'})">${isEdit ? '保存' : '创建'}</button>
  `;
  
  window.currentModalId = showModal(isEdit ? '管理群聊' : '创建群聊', body, footer);
  newGroupAvatarData = group?.avatar || '';
  
  // 初始化已选状态
  setTimeout(() => {
    updateSelectedMembersBar();
  }, 10);
}

function renderMemberCheckboxes() {
  if (appData.contacts.length === 0) {
    return '<div class="member-empty-tip">暂无联系人，请先添加联系人</div>';
  }
  
  const keyword = groupMemberSearchKeyword.toLowerCase();
  const filterGroup = groupMemberFilterGroup;
  
  const filtered = appData.contacts.filter(c => {
    const matchKeyword = c.name.toLowerCase().includes(keyword);
    const matchGroup = filterGroup === 'all' || (c.group || '朋友') === filterGroup;
    return matchKeyword && matchGroup;
  });
  
  if (filtered.length === 0) {
    return '<div class="member-empty-tip">没有匹配的联系人</div>';
  }
  
  return filtered.map(c => `
    <label class="member-checkbox">
      <input type="checkbox" value="${c.id}" ${groupSelectedMemberIds.includes(c.id) ? 'checked' : ''} onchange="toggleMemberSelection('${c.id}')">
      ${getAvatarHTML(c.avatar, c.name, 'sm')}
      <span>${c.name}</span>
    </label>
  `).join('');
}

function toggleMemberSelection(id) {
  const idx = groupSelectedMemberIds.indexOf(id);
  if (idx > -1) {
    groupSelectedMemberIds.splice(idx, 1);
  } else {
    groupSelectedMemberIds.push(id);
  }
  updateSelectedMembersBar();
}

function filterGroupMembers() {
  groupMemberSearchKeyword = document.getElementById('memberSearchInput').value;
  document.getElementById('memberSelector').innerHTML = renderMemberCheckboxes();
}

function filterCreateGroupByGroup(group) {
  groupMemberFilterGroup = group;
  document.querySelectorAll('#groupFilterTabs .group-filter-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.group === group);
  });
  document.getElementById('memberSelector').innerHTML = renderMemberCheckboxes();
}

function selectAllMembers() {
  const keyword = groupMemberSearchKeyword.toLowerCase();
  const filterGroup = groupMemberFilterGroup;
  
  const filtered = appData.contacts.filter(c => {
    const matchKeyword = c.name.toLowerCase().includes(keyword);
    const matchGroup = filterGroup === 'all' || (c.group || '朋友') === filterGroup;
    return matchKeyword && matchGroup;
  });
  
  filtered.forEach(c => {
    if (!groupSelectedMemberIds.includes(c.id)) {
      groupSelectedMemberIds.push(c.id);
    }
  });
  
  document.getElementById('memberSelector').innerHTML = renderMemberCheckboxes();
  updateSelectedMembersBar();
}

function invertMembers() {
  const keyword = groupMemberSearchKeyword.toLowerCase();
  const filterGroup = groupMemberFilterGroup;
  
  const filteredIds = appData.contacts
    .filter(c => {
      const matchKeyword = c.name.toLowerCase().includes(keyword);
      const matchGroup = filterGroup === 'all' || (c.group || '朋友') === filterGroup;
      return matchKeyword && matchGroup;
    })
    .map(c => c.id);
  
  filteredIds.forEach(id => {
    const idx = groupSelectedMemberIds.indexOf(id);
    if (idx > -1) {
      groupSelectedMemberIds.splice(idx, 1);
    } else {
      groupSelectedMemberIds.push(id);
    }
  });
  
  document.getElementById('memberSelector').innerHTML = renderMemberCheckboxes();
  updateSelectedMembersBar();
}

function clearMembers() {
  groupSelectedMemberIds = [];
  document.getElementById('memberSelector').innerHTML = renderMemberCheckboxes();
  updateSelectedMembersBar();
}

function updateSelectedMembersBar() {
  const bar = document.getElementById('memberSelectedBar');
  const countEl = document.getElementById('selectedCount');
  const avatarsEl = document.getElementById('selectedAvatars');
  
  if (!bar) return;
  
  const count = groupSelectedMemberIds.length;
  if (countEl) countEl.textContent = count;
  
  if (count > 0) {
    bar.style.display = 'flex';
    // 显示前5个头像
    const displayContacts = appData.contacts.filter(c => groupSelectedMemberIds.includes(c.id)).slice(0, 5);
    const extra = count - 5;
    avatarsEl.innerHTML = displayContacts.map(c => getAvatarHTML(c.avatar, c.name, 'xs')).join('') +
      (extra > 0 ? `<div class="avatar avatar-xs" style="background:var(--bg-tertiary);color:var(--text-tertiary);font-size:10px;">+${extra}</div>` : '');
  } else {
    bar.style.display = 'none';
  }
}

function generateGroupAvatar() {
  const name = document.getElementById('newGroupName').value.trim() || '群';
  const color = randomAvatarColors[Math.floor(Math.random() * randomAvatarColors.length)];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
    <rect width="100" height="100" fill="${color}" rx="12"/>
    <text x="50" y="50" text-anchor="middle" dy=".35em" fill="#fff" font-size="36" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-weight="600">${name.charAt(0)}</text>
  </svg>`;
  newGroupAvatarData = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
  document.getElementById('newGroupAvatarPreview').innerHTML = `<img src="${newGroupAvatarData}">`;
}

function handleNewGroupAvatar(event) {
  const file = event.target.files[0];
  if (file) {
    compressImageFile(file, 256, 0.82).then(base64 => {
      newGroupAvatarData = base64;
      document.getElementById('newGroupAvatarPreview').innerHTML = `<img src="${base64}">`;
    });
  }
}

function saveGroup(groupId) {
  const name = document.getElementById('newGroupName').value.trim();
  if (!name) {
    showToast('请输入群名称');
    return;
  }
  
  const memberIds = groupSelectedMemberIds;
  if (memberIds.length < 2) {
    showToast('请至少选择2位成员');
    return;
  }
  
  if (groupId) {
    const group = appData.groups.find(g => g.id === groupId);
    if (group) {
      group.name = name;
      group.memberIds = memberIds;
      if (newGroupAvatarData) group.avatar = newGroupAvatarData;
    }
  } else {
    const newGroup = {
      id: generateId(),
      name,
      memberIds,
      avatar: newGroupAvatarData || '',
      createdAt: Date.now()
    };
    appData.groups.push(newGroup);
    appData.chatRecords['group_' + newGroup.id] = [];
  }
  
  newGroupAvatarData = '';
  groupSelectedMemberIds = [];
  saveData();
  closeModal(window.currentModalId);
  renderConversations();
  renderContacts();
  showToast(groupId ? '已保存' : '创建成功');
}

function deleteGroup(groupId) {
  if (!confirm('确定解散该群聊吗？聊天记录也会被删除。')) return;
  
  appData.groups = appData.groups.filter(g => g.id !== groupId);
  delete appData.chatRecords['group_' + groupId];
  delete appData.convSettings['group_' + groupId];
  delete appData.unreadMap['group_' + groupId];
  delete appData.surveyTemplates['group_' + groupId];
  delete appData.surveyLibrary['group_' + groupId];
  delete appData.mySurveyLibrary['group_' + groupId];
  stopTimedMsgTimer();
  stopSurveyAutoTimer();
  
  if (appData.currentChatId === groupId && appData.currentChatType === 'group') {
    appData.currentChatId = null;
    appData.currentChatType = null;
    renderChatMessages();
  }
  
  saveData();
  renderConversations();
  renderContacts();
  showToast('群聊已解散');
}

// ==================== 会话列表 ====================
function getConversations() {
  const conversations = [];
  
  // 联系人会话
  appData.contacts.forEach(contact => {
    const key = 'contact_' + contact.id;
    const records = appData.chatRecords[key] || [];
    const lastMsg = records[records.length - 1];
    const conv = {
      id: contact.id,
      type: 'contact',
      key,
      name: contact.name,
      avatar: contact.avatar,
      lastTime: lastMsg ? lastMsg.time : contact.createdAt,
      unread: appData.unreadMap[key] || 0,
      lastMsg: lastMsg || null,
      pinned: !!appData.pinnedConversations[key],
      archived: !!(appData.archivedConversations && appData.archivedConversations[key])
    };
    conv.preview = formatConvPreview(conv, lastMsg);
    conversations.push(conv);
  });
  
  // 群聊会话
  appData.groups.forEach(group => {
    const key = 'group_' + group.id;
    const records = appData.chatRecords[key] || [];
    const lastMsg = records[records.length - 1];
    const conv = {
      id: group.id,
      type: 'group',
      key,
      name: group.name,
      avatar: group.avatar,
      isGroup: true,
      groupData: group,
      memberCount: group.memberIds.length,
      lastTime: lastMsg ? lastMsg.time : group.createdAt,
      unread: appData.unreadMap[key] || 0,
      lastMsg: lastMsg || null,
      pinned: !!appData.pinnedConversations[key],
      archived: !!(appData.archivedConversations && appData.archivedConversations[key])
    };
    conv.preview = formatConvPreview(conv, lastMsg);
    conversations.push(conv);
  });
  
  // 置顶优先，同组内按最后消息时间排序
  conversations.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.lastTime - a.lastTime;
  });
  
  return conversations;
}

function formatLastMsg(msg) {
  if (msg.type === 'image') return msg.isEmoji ? '[表情包]' : '[图片]';
  if (msg.type === 'transfer') return `[转账] ¥${fmtMoney(msg.amount)}`;
  if (msg.type === 'poke') return '[戳一戳]';
  if (msg.type === 'survey') {
    const title = (msg.survey && msg.survey.title) ? msg.survey.title : '问卷';
    const short = title.length > 8 ? title.substring(0, 8) + '…' : title;
    return `[问卷] ${short}`;
  }
  if (msg.type === 'call') {
    const short = (msg.content || '通话').length > 14 ? (msg.content || '').substring(0, 14) + '…' : msg.content;
    return `[通话] ${short}`;
  }
  if (msg.type === 'weather') return '[天气] ' + ((msg.weather && msg.weather.city) || '');
  if (msg.type === 'together_invite') return '[一起听]';
  if (msg.type === 'together_summary') return '[一起听] 结束了';
  if (msg.type === 'game') return '[小游戏] ' + ((msg.game && msg.game.name) || '玩了一局');
  if (msg.type === 'gameinvite') return '[小游戏邀请] ' + ((msg.inv && msg.inv.name) || '小游戏');
  if (msg.content && msg.content.length > 20) {
    return msg.content.substring(0, 20) + '...';
  }
  return msg.content || '';
}

// 会话列表消息预览：带上发送者标识（我: / 群内成员名: ）
function formatConvPreview(conv, lastMsg) {
  if (!lastMsg) return '暂无消息';
  const base = formatLastMsg(lastMsg);
  if (isSelf(lastMsg.sender)) return `我: ${base}`;
  if (conv.isGroup && lastMsg.type !== 'poke') {
    const member = appData.contacts.find(c => c.id === lastMsg.sender);
    const name = member ? member.name : '';
    if (name) {
      const shortName = name.length > 6 ? name.substring(0, 6) + '…' : name;
      return `${shortName}: ${base}`;
    }
  }
  return base;
}

function renderConversations() {
  const list = document.getElementById('conversationList');
  const conversations = getConversations();
  const searchTerm = document.getElementById('convSearch')?.value?.toLowerCase() || '';
  
  // 会话搜索：同时匹配名称与历史消息内容
  let filtered = conversations;
  const archivedAll = conversations.filter(c => c.archived);
  filtered = window.showArchivedConvs ? filtered.filter(c => c.archived) : filtered.filter(c => !c.archived);
  if (searchTerm) {
    filtered = conversations.filter(c => {
      if (c.name.toLowerCase().includes(searchTerm)) return true;
      const records = appData.chatRecords[c.key] || [];
      return records.some(m => (m.content || '').toLowerCase().includes(searchTerm));
    });
  }
  
  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-comment-slash"></i>
        <p>${searchTerm ? '没有匹配的会话' : '暂无会话'}</p>
      </div>
      ${archivedAll.length > 0 ? `<div class="conv-archive-toggle" onclick="toggleShowArchived()">${window.showArchivedConvs ? '返回全部会话' : ('已归档会话（' + archivedAll.length + '）')}</div>` : ''}
    `;
    return;
  }
  
  list.innerHTML = filtered.map(conv => `
    <div class="conversation-item ${appData.currentChatId === conv.id && appData.currentChatType === conv.type ? 'active' : ''} ${conv.pinned ? 'pinned' : ''}" 
         data-conv-key="${conv.key}"
         onclick="selectConversation('${conv.id}', '${conv.type}')">
      <div class="conv-avatar-wrap">
        ${conv.isGroup ? getGroupAvatarHTML(conv.groupData) : getAvatarHTML(conv.avatar, conv.name)}
        ${conv.pinned ? '<div class="pin-badge" title="已置顶"><i class="fas fa-thumbtack"></i></div>' : ''}
      </div>
      <div class="conv-info">
        <div class="conv-name">
          <span class="conv-name-text">${conv.name}</span>
          ${conv.isGroup ? `<span class="conv-member-count"><i class="fas fa-user-friends"></i> ${conv.memberCount}</span>` : ''}
        </div>
        <div class="conv-msg">${conv.preview}</div>
      </div>
      <div class="conv-side">
        <div class="conv-time">${formatTime(conv.lastTime)}</div>
        ${conv.unread > 0 ? `<div class="badge">${conv.unread}</div>` : ''}
        <div class="conv-more-btn" onclick="openConvMenu(event, '${conv.key}')" title="会话操作"><i class="fas fa-ellipsis-h"></i></div>
      </div>
    </div>
  `).join('');
  if (archivedAll.length > 0) {
    list.insertAdjacentHTML('beforeend', `<div class="conv-archive-toggle" onclick="toggleShowArchived()">${window.showArchivedConvs ? '返回全部会话' : ('已归档会话（' + archivedAll.length + '）')}</div>`);
  }
}

// 会话操作菜单（置顶/取消置顶）
function openConvMenu(event, key) {
  event.stopPropagation();
  const isPinned = !!appData.pinnedConversations[key];
  const unread = appData.unreadMap[key] || 0;
  window.__convMenuKey = key;
  
  const menu = document.getElementById('convContextMenu');
  const btn = event.currentTarget;
  const rect = btn.getBoundingClientRect();
  
  menu.innerHTML = `
    <div class="conv-menu-item" onclick="toggleConvPin('${key}')">
      <i class="fas fa-thumbtack"></i> ${isPinned ? '取消置顶' : '置顶该会话'}
    </div>
    ${unread > 0 ? `
    <div class="conv-menu-item" onclick="markConvRead('${key}')">
      <i class="fas fa-check-double"></i> 标记已读（${unread > 99 ? '99+' : unread}）
    </div>` : ''}
    <div class="conv-menu-item" onclick="toggleConvDnd('${key}')">
      <i class="fas fa-bell-slash"></i> ${isConvDnd(key) ? '取消免打扰' : '消息免打扰'}
    </div>
    <div class="conv-menu-item" onclick="toggleConvArchive('${key}')">
      <i class="fas fa-box-archive"></i> ${(appData.archivedConversations && appData.archivedConversations[key]) ? '取消归档' : '归档该会话'}
    </div>
    <div class="conv-menu-item" onclick="clearConvHistoryByKey('${key}')">
      <i class="fas fa-eraser"></i> 清空聊天记录
    </div>
  `;
  menu.classList.add('show');
  
  // 定位到按钮下方，限制在可视区域内
  const menuH = menu.offsetHeight || 44;
  let top = rect.bottom + 6;
  if (top + menuH > window.innerHeight - 10) top = rect.top - menuH - 6;
  let left = rect.left - 8;
  if (left < 10) left = 10;
  menu.style.top = top + 'px';
  menu.style.left = Math.min(left, window.innerWidth - 10 - menu.offsetWidth) + 'px';
}

function closeConvMenu() {
  const menu = document.getElementById('convContextMenu');
  if (menu) menu.classList.remove('show');
}

function toggleConvPin(key) {
  if (appData.pinnedConversations[key]) {
    delete appData.pinnedConversations[key];
    showToast('已取消置顶');
  } else {
    appData.pinnedConversations[key] = true;
    showToast('已置顶该会话');
  }
  saveData();
  closeConvMenu();
  renderConversations();
}

// 标记会话为已读（清除未读角标）
function markConvRead(key) {
  if (appData.unreadMap[key]) {
    delete appData.unreadMap[key];
    saveData();
    showToast('已标记为已读');
  }
  closeConvMenu();
  renderConversations();
}

// 按会话键清空聊天记录（从会话菜单触发，支持非当前会话）
function markAllConversationsRead() {
  let n = 0;
  Object.keys(appData.unreadMap || {}).forEach(function (k) { n += appData.unreadMap[k] || 0; delete appData.unreadMap[k]; });
  saveData();
  renderConversations();
  try { updateHomeBadges(); updateBadges(); } catch (e) {}
  showToast(n ? '已全部标为已读' : '现在没有未读');
}

function clearConvHistoryByKey(key) {
  const records = appData.chatRecords[key] || [];
  if (records.length === 0) {
    showToast('该会话暂无聊天记录');
    closeConvMenu();
    return;
  }
  window.__clearConvKey = key;
  closeConvMenu();
  const body = `<p style="color:var(--text-secondary);line-height:1.7;">确定要清空该会话的 <strong>${records.length}</strong> 条聊天记录吗？此操作不可恢复。</p>`;
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-danger" onclick="closeModal(currentModalId);confirmClearConvByKey()">清空</button>
  `;
  window.currentModalId = showModal('清空聊天记录', body, footer);
}

function confirmClearConvByKey() {
  const key = window.__clearConvKey;
  if (!key) return;
  delete appData.chatRecords[key];
  if (appData.unreadMap[key]) delete appData.unreadMap[key];
  saveData();
  // 若清空的是当前会话，刷新消息区
  const viewingKey = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  if (viewingKey === key) {
    renderChatMessages();
  }
  renderConversations();
  showToast('聊天记录已清空');
}

// 点击其他区域关闭会话菜单
document.addEventListener('click', (e) => {
  const menu = document.getElementById('convContextMenu');
  if (menu && menu.classList.contains('show') && !e.target.closest('#convContextMenu') && !e.target.closest('.conv-more-btn')) {
    closeConvMenu();
  }
});

function selectConversation(id, type) {
  // 切换前保存旧会话输入草稿
  saveCurrentDraft();
  appData.currentChatId = id;
  appData.currentChatType = type;
  
  const chatTitle = document.getElementById('chatTitle');
  const chatInputArea = document.getElementById('chatInputArea');
  
  if (type === 'contact') {
    const contact = appData.contacts.find(c => c.id === id);
    chatTitle.textContent = contact ? contact.name : '';
  } else {
    const group = appData.groups.find(g => g.id === id);
    chatTitle.textContent = group ? group.name : '';
  }
  chatTitle.removeAttribute('title');

  chatInputArea.style.display = 'flex';
  
  // 清除该会话未读标记（先算出未读条数，用于「以下是新消息」分隔线）
  const key = (type === 'group' ? 'group_' : 'contact_') + id;
  const unreadCnt = appData.unreadMap[key] || 0;
  if (appData.unreadMap[key]) {
    delete appData.unreadMap[key];
    saveData();
  }
  const _msgs = appData.chatRecords[key] || [];
  unreadDivider = { key: key, at: unreadCnt > 0 ? Math.max(0, _msgs.length - unreadCnt) : -1 };
  
  // 清空待引用状态
  clearPendingQuote(true);

  // 切换会话：重置新消息角标与滚动状态
  newMsgsWhileAway = 0;
  userScrolledUp = false;
  const badgeReset = document.getElementById('newMsgBadge');
  if (badgeReset) badgeReset.style.display = 'none';

  renderConversations();
  renderChatMessages();

  // 切换会话：应用该会话的独立聊天背景
  applyChatBg();
  refreshPeerStatus();
  // 刷新词条库显示（独立词库按会话切换）
  renderWordCategories();
  renderWordList();
  // 刷新"按会话独立"三个开关状态
  refreshPerConvUI();
  
  // 重建当前会话的定时消息计时器（切换联系人时重置）
  restartTimedMsgTimer();
  // 重建当前会话的对方主动发问卷计时器
  restartSurveyAutoTimer();
  // 刷新设置面板中"当前会话"相关配置显示
  refreshConvSettingsUI();
  // 加载当前会话的问卷模板
  loadSurveyTemplate();
  
  // 恢复新会话输入草稿
  restoreCurrentDraft();
  
  setTimeout(function () { try { maybePeerGameInvite(); } catch (e) {} }, 2200);
  // 移动端隐藏侧边栏
  if (window.innerWidth <= 640) {
    document.getElementById('conversationSidebar').classList.remove('show');
  }
}

// 搜索
document.getElementById('convSearch').addEventListener('input', renderConversations);

// 移动端返回按钮
document.getElementById('chatBackBtn').addEventListener('click', () => {
  document.getElementById('conversationSidebar').classList.add('show');
});

// 长聊天快速回顶：双击标题 / 点日期分隔
var chatTitleTapAt = 0;
function scrollChatToTop() {
  const c = document.getElementById('chatMessages');
  if (!c) return;
  try { c.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { c.scrollTop = 0; }
}
document.getElementById('chatTitle').addEventListener('click', function () {
  const now = Date.now();
  if (now - chatTitleTapAt < 320) scrollChatToTop();
  chatTitleTapAt = now;
});
document.getElementById('chatMessages').addEventListener('click', function (e) {
  if (e.target && e.target.closest && e.target.closest('.msg-date-divider')) scrollChatToTop();
});

// 滚动监听：更新"回到底部"按钮显隐
document.getElementById('chatMessages').addEventListener('scroll', () => {
  updateScrollBottomUI(document.getElementById('chatMessages'));
});

// ==================== 聊天消息 ====================
// 追踪"正在上滑浏览历史"状态与新消息计数
let newMsgsWhileAway = 0;
let userScrolledUp = false;

function isScrolledAway(container) {
  return container.scrollHeight - container.scrollTop - container.clientHeight > 200;
}

// 更新"回到底部"按钮显隐与新消息角标
function updateScrollBottomUI(container) {
  const btn = document.getElementById('scrollBottomBtn');
  const badge = document.getElementById('newMsgBadge');
  if (!btn || !container) return;
  const away = isScrolledAway(container);
  userScrolledUp = away;
  btn.classList.toggle('show', away);
  if (!away) {
    newMsgsWhileAway = 0;
    if (badge) {
      badge.style.display = 'none';
      badge.textContent = '0';
    }
  }
}

// 平滑滚动到底部（点击浮动按钮时）
function scrollToBottomSmooth() {
  const container = document.getElementById('chatMessages');
  container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
}

// 点击消息展开的时间戳状态（按会话隔离，不持久化）
let msgRenderOffset = 0;
let msgRenderKey = '';
let skipAutoScrollOnce = false;
let expandedTimeIdxs = new Set();
let expandedTimeKey = '';

function loadMoreMessages() {
  const c = document.getElementById('chatMessages');
  const before = c ? c.scrollHeight : 0;
  const beforeTop = c ? c.scrollTop : 0;
  msgRenderOffset += 80;
  skipAutoScrollOnce = true;
  renderChatMessages();
  const c2 = document.getElementById('chatMessages');
  if (c2) c2.scrollTop = c2.scrollHeight - before + beforeTop - 40;
}
function renderChatMessages() {
  const container = document.getElementById('chatMessages');
  
  if (!appData.currentChatId) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-comments"></i>
        <p>选择一个联系人开始聊天</p>
      </div>
    `;
    container.__msgCount = 0;
    updateScrollBottomUI(container);
    return;
  }
  
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const messages = appData.chatRecords[key] || [];

  // 点击显示的时间戳按会话隔离，切换会话后清空展开状态
  if (expandedTimeKey !== key) { expandedTimeIdxs.clear(); expandedTimeKey = key; }
  if (msgRenderKey !== key) { msgRenderKey = key; msgRenderOffset = 0; }

  if (messages.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-comment"></i>
        <p>还没有消息，开始聊天吧</p>
      </div>
    `;
    container.__msgCount = 0;
    updateScrollBottomUI(container);
    return;
  }
  
  // 记录渲染前的滚动状态：用户上滑浏览历史时，新消息不强制拉到底部
  const prevMsgCount = container.__msgCount || 0;
  const wasAway = userScrolledUp && isScrolledAway(container);
  const distanceFromBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
  
  const startIdx = Math.max(0, messages.length - 80 - msgRenderOffset);
  const visibleMessages = messages.slice(startIdx);
  let html = startIdx > 0 ? `<div class="load-earlier" onclick="loadMoreMessages()"><i class="fas fa-chevron-up"></i> 查看更早的消息（还有 ${startIdx} 条）</div>` : '';
  let lastTime = 0;
  let lastDateStr = '';
  let lastMyMsgIdx = -1;
  
  // 找到最后一条当前视角"自己"消息的索引（用于显示已读状态）
  const selfId = getSelfId();
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].sender === selfId) { lastMyMsgIdx = i; break; }
  }
  
  visibleMessages.forEach((msg, k) => {
    const idx = startIdx + k;
    // 跨天时显示日期分割线（今天/昨天/星期/具体日期）
    const msgDate = new Date(msg.time);
    const dateStr = msgDate.getFullYear() + '-' + (msgDate.getMonth() + 1) + '-' + msgDate.getDate();
    if (dateStr !== lastDateStr) {
      html += `<div class="msg-date-divider"><span>${formatDateDivider(msg.time)}</span></div>`;
      lastDateStr = dateStr;
    }
    // 同一天内间隔超过30分钟补时间提示（仅"自动显示"模式）
    if ((appData.settings.msgTimeMode || 'tap') === 'auto' && msg.time - lastTime > 30 * 60 * 1000) {
      html += `<div class="msg-time">${formatFullTime(msg.time).split(' ')[1]}</div>`;
    }
    lastTime = msg.time;

    // 未读分隔线：只在本次进入会话的第一屏出现
    if (unreadDivider.key === key && unreadDivider.at >= 0 && idx === unreadDivider.at) {
      html += '<div class="unread-divider"><span>以下是新消息</span></div>';
    }

    const isMine = isSelf(msg.sender);
    
    if (msg.type === 'poke') {
      html += `<div class="poke-msg">${msg.content}</div>`;
      return;
    }
    
    // 已撤回消息：显示系统提示
    if (msg.recalled) {
      const who = isSelf(msg.sender)
        ? '你'
        : (appData.contacts.find(c => c.id === msg.sender)?.name || '对方');
      html += `<div class="recall-msg"><i class="fas fa-ban"></i> ${who}撤回了一条消息</div>`;
      return;
    }
    
    let senderName = '';
    if (appData.currentChatType === 'group' && !isMine && appData.settings.showMsgSenderName !== false) {
      const contact = appData.contacts.find(c => c.id === msg.sender);
      senderName = contact ? contact.name : '未知';
    }
    
    const selCls = multiSelectMode && selectedMsgIdxs.has(idx) ? ' selected' : '';
    const selClick = multiSelectMode ? ` onclick="toggleMsgSelect(${idx})"` : '';
    html += `
      <div class="msg-row ${isMine ? 'mine' : 'other'}${multiSelectMode ? ' selectable' : ''}${selCls}" data-msg-index="${idx}"${selClick}>
        ${getSenderAvatar(msg)}
        <div class="msg-content">
          ${senderName ? `<div class="msg-sender">${senderName}</div>` : ''}
          ${msg.quote ? renderQuoteBubble(msg.quote) : ''}
          ${renderMessageBubble(msg, idx)}
          ${msg.forwarded ? `<div class="msg-read-status"><i class="fas fa-share"></i> 转发</div>` : ''}
          ${isMine && idx === lastMyMsgIdx && msg.readStatus && appData.settings.showReadStatus !== false ? 
            `<div class="msg-read-status ${msg.readStatus}">${msg.readStatus === 'read-noreply' ? escapeHtml(appData.settings.readNoReplyText || '已读，对方不想回') : escapeHtml(appData.settings.readText || '已读')}</div>` : ''}
          ${expandedTimeIdxs.has(idx) ? `<div class="msg-tap-time">${formatFullTime(msg.time)}</div>` : ''}
          ${msg.edited ? `<div class="msg-tap-time">已编辑</div>` : ''}
          ${msg.reactions && msg.reactions.length > 0 ? renderMsgReactions(msg.reactions, idx) : ''}
        </div>
      </div>
    `;
  });
  
  container.innerHTML = html;
  container.__msgCount = messages.length;

  // 多选模式：在消息区顶部显示操作条
  const oldBar = document.getElementById('msgSelectBar');
  if (oldBar) oldBar.remove();
  if (multiSelectMode) {
    const bar = document.createElement('div');
    bar.className = 'msg-select-bar';
    bar.id = 'msgSelectBar';
    bar.innerHTML = `
      <span><i class="fas fa-check-double"></i> 已选 ${selectedMsgIdxs.size} 条</span>
      <span style="flex:1;"></span>
      <button style="background:rgba(255,255,255,.2);color:#fff;" onclick="exitMultiSelectMode()">取消</button>
      <button style="background:rgba(255,80,80,.9);color:#fff;" onclick="confirmMultiDelete()"><i class="fas fa-trash"></i> 删除</button>
      <button style="background:#fff;color:var(--primary);" onclick="confirmMultiForward()">转发</button>
    `;
    container.parentNode.insertBefore(bar, container);
  }

  if (wasAway && messages.length > prevMsgCount) {
    // 用户正在浏览历史：保持视口位置，累计新消息数并显示角标
    newMsgsWhileAway += messages.length - prevMsgCount;
    const badge = document.getElementById('newMsgBadge');
    if (badge) {
      badge.textContent = newMsgsWhileAway > 99 ? '99+' : newMsgsWhileAway;
      badge.style.display = '';
    }
    // 补偿新增内容高度，让视口停留在原本浏览的位置
    container.scrollTop = container.scrollHeight - container.clientHeight - distanceFromBottom;
  } else if (!skipAutoScrollOnce) {
    container.scrollTop = container.scrollHeight;
  }
  skipAutoScrollOnce = false;
  updateScrollBottomUI(container);
  // v33：切回会话时把“正在输入”补回去
  const _tk = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  if (typingState[_tk] && typingState[_tk].active) {
    showTypingIndicator(typingState[_tk].chatType, typingState[_tk].chatId);
  }
}
function getSenderAvatar(msg) {
  if (appData.settings.showMsgAvatar === false) return '';
  if (isSelf(msg.sender)) {
    return getAvatarHTML(getSelfAvatar(), getSelfName());
  }
  const contact = appData.contacts.find(c => c.id === msg.sender);
  if (contact) return getAvatarHTML(contact.avatar, contact.name);
  return '<div class="avatar">?</div>';
}

function renderQuoteBubble(quote, level = 0) {
  const sender = isSelf(quote.sender) ? getSelfName() :
    (appData.contacts.find(c => c.id === quote.sender)?.name || '');
  const content = quote.type === 'image' ? '[图片]' :
    (quote.type === 'survey' ? '[问卷]' :
    (quote.content?.substring(0, 30) || ''));
  const nested = (level < 1 && quote.quote) ? renderQuoteBubble(quote.quote, level + 1) : '';
  const jump = quote.time ? ' onclick="jumpToQuoted(' + Number(quote.time) + ',event)"' : '';
  const cls = quote.time ? 'bubble quote quote-jump' : 'bubble quote';
  return `<div class="${cls}"${jump}>${nested}<strong>${sender}：</strong>${content}</div>`;
}
function jumpToQuoted(t, ev) {
  if (ev && ev.stopPropagation) ev.stopPropagation();
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const recs = appData.chatRecords[key] || [];
  let idx = -1;
  for (let i = 0; i < recs.length; i++) { if (Number(recs[i].time) === Number(t)) { idx = i; break; } }
  if (idx < 0) { showToast('原消息找不到了'); return; }
  jumpToMsg(idx);
}

// ===== v43.0 自动识别屏幕比例并调整布局 =====
function applyDeviceAspectFit() {
  const ae = document.activeElement;
  if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) return;
  const w = window.innerWidth || document.documentElement.clientWidth || 0;
  const h = window.innerHeight || document.documentElement.clientHeight || 0;
  if (!w || !h) return;
  const ratio = Math.max(w, h) / Math.min(w, h);
  const body = document.body;
  body.classList.remove('ar-tall', 'ar-standard', 'ar-wide', 'ar-landscape');
  let cls = ratio >= 2.05 ? 'ar-tall' : (ratio <= 1.55 ? 'ar-wide' : 'ar-standard');
  if (w > h) cls += ' ar-landscape';
  cls.split(' ').forEach(function (c) { if (c) body.classList.add(c); });
  document.documentElement.style.setProperty('--device-ratio', ratio.toFixed(3));
}

// ===== v34.2 全屏 / 键盘弹起时，按可视高度收 #app =====
function initViewportHeight() {
  const root = document.documentElement;
  const apply = function () {
    const vv = window.visualViewport;
    const h = vv ? vv.height : window.innerHeight;
    if (h && h > 200) root.style.setProperty('--app-h', Math.round(h) + 'px');
    applyDeviceAspectFit();
  };
  apply();
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', apply);
    window.visualViewport.addEventListener('scroll', apply);
  }
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', function () { setTimeout(apply, 260); });
  const mi = document.getElementById('messageInput');
  if (mi) {
    mi.addEventListener('focus', function () {
      setTimeout(function () {
        apply();
        const cm = document.getElementById('chatMessages');
        if (cm) cm.scrollTop = cm.scrollHeight;
      }, 320);
    });
    mi.addEventListener('blur', function () { setTimeout(apply, 200); });
  }
}
// ===== 31 联系人主动来信 =====
const incomingLetterTimer = { id: null };
function getIncomingLetterCfg() {
  const st = appData.settings || {};
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let mn = Number(st.incomingLetterMinH);
  if (!isFinite(mn)) mn = 2;
  let mx = Number(st.incomingLetterMaxH);
  if (!isFinite(mx)) mx = 72;
  mn = clamp(Math.round(mn), 1, 240);
  mx = clamp(Math.round(mx), 1, 240);
  if (mx < mn) { const t = mn; mn = mx; mx = t; }
  let wl = Array.isArray(st.incomingLetterWhitelist) ? st.incomingLetterWhitelist.filter(Boolean) : [];
  return { on: st.incomingLetterEnabled === true, minH: mn, maxH: mx, whitelist: wl };
}
function scheduleIncomingLetter() {
  if (incomingLetterTimer.id) { clearTimeout(incomingLetterTimer.id); incomingLetterTimer.id = null; }
  const cfg = getIncomingLetterCfg();
  if (!cfg.on) return;
  if (appData.contacts.length === 0) return;
  const hours = randomInt(cfg.minH, Math.max(cfg.minH, cfg.maxH));
  const delay = Math.min(hours * 3600000, 2147483000);
  incomingLetterTimer.id = setTimeout(function () {
    incomingLetterTimer.id = null;
    deliverIncomingLetter();
    scheduleIncomingLetter();
  }, delay);
}
function deliverIncomingLetter() {
  const cfg = getIncomingLetterCfg();
  if (!cfg.on) return;
  let pool = appData.contacts.slice();
  if (cfg.whitelist.length > 0) {
    const set = {};
    cfg.whitelist.forEach(id => { set[id] = true; });
    const filtered = pool.filter(c => set[c.id]);
    if (filtered.length > 0) pool = filtered;
  }
  if (pool.length === 0) return;
  const c = pool[Math.floor(Math.random() * pool.length)];
  const words = pickContactWords(c);
  let text = '';
  if (words.length > 0) {
    const n = randomInt(1, 3);
    const parts = [];
    for (let i = 0; i < n; i++) parts.push(randomPick(words));
    text = parts.join('，') + randomPick(['。', '~', '～', '！']);
  } else {
    text = randomPick(['在吗', '想你了', '今天过得怎么样', '有空吗', '刚想起你', '早点睡']);
  }
  addMessageTo('contact', c.id, {
    type: 'text',
    content: text,
    sender: c.id,
    time: Date.now()
  });
}
function openCallDetail(idx) {
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const arr = appData.chatRecords[key] || [];
  const m = arr[idx];
  if (!m || m.type !== 'call') return;
  const mine = isSelf(m.sender);
  const peerName = appData.currentChatType === 'group'
    ? '群成员'
    : ((appData.contacts.find(c => c.id === appData.currentChatId) || {}).name || '对方');
  const direction = m.callDirection === 'incoming'
    ? (mine ? '对方呼入' : '呼入')
    : (m.callDirection === 'outgoing' ? (mine ? '我呼出' : '呼出') : (mine ? '我发起' : '对方发起'));
  const durText = m.durationText || (typeof m.duration === 'number' ? formatCallDuration(m.duration) : '—');
  const hangText = m.missed ? '未接' : (m.hangupBy === 'self' ? '你挂的' : (m.hangupBy === 'peer' ? peerName + ' 挂的' : (m.hangupBy === 'timeout' ? '超时结束' : '—')));
  const rows = [
    ['对方', escapeHtml(peerName)],
    ['方向', escapeHtml(direction)],
    ['时长', escapeHtml(String(durText))],
    ['结束', escapeHtml(hangText)],
    ['时间', escapeHtml(formatFullTime(m.time))]
  ];
  const body = '<div class="call-detail">' + rows.map(r => `
    <div class="call-detail-row"><span class="cd-label">${r[0]}</span><span class="cd-value">${r[1]}</span></div>
  `).join('') + '</div>';
  const footer = `<button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>`;
  window.currentModalId = showModal('通话详情', body, footer);
}
function isEmojiContent(src) {
  if (!src || typeof src !== 'string') return false;
  const pools = [appData.myEmojis || [], appData.otherEmojis || []];
  for (let i = 0; i < pools.length; i++) {
    if (pools[i].indexOf(src) >= 0) return true;
  }
  return false;
}
function renderMessageBubble(msg, idx) {
  if (msg.type === 'image') {
    // 判断是否为表情包（自己发的、对方表情库里的，都算）
    const isEmoji = !!msg.isEmoji || isEmojiContent(msg.content);
    return `<div class="bubble ${isEmoji ? 'emoji-msg' : ''}"><img class="msg-img${isEmoji ? ' is-sticker' : ''}" src="${msg.content}" onclick="openImagePreview('${msg.content}')" alt="表情包"></div>`;
  }
  if (msg.type === 'call') {
    return `<div class="bubble call-bubble${msg.missed ? ' missed' : ''}" onclick="openCallDetail(${idx})"><i class="fas fa-phone"></i> ${escapeHtml(msg.content)}</div>`;
  }
  if (msg.type === 'survey') {
    return renderSurveyBubble(msg);
  }
  if (msg.type === 'redpacket') {
    return renderRedPacketBubble(msg.rpId);
  }
  if (msg.type === 'transfer') {
    return renderTransferBubble(msg);
  }
  if (msg.type === 'moments_share') {
    return renderMomentsShareBubble(msg);
  }
  if (msg.type === 'weather') {
    return renderWeatherBubble(msg);
  }
  if (msg.type === 'together_invite') {
    return renderTogetherInviteBubble(msg);
  }
  if (msg.type === 'together_summary') {
    return renderTogetherSummaryBubble(msg);
  }
  if (msg.type === 'gameinvite') {
    return renderGameInviteBubble(msg);
  }
  if (msg.type === 'game') {
    return renderGameBubble(msg);
  }
  return `<div class="bubble">${escapeHtml(msg.content)}</div>`;
}

// ==================== 问卷消息渲染 ====================
function renderSurveyBubble(msg) {
  const s = msg.survey || {};
  const qs = s.questions || [];
  const answers = s.answers;
  const fromMe = isSelf(msg.sender);
  // 对方发来的且未作答 → 显示"作答"按钮
  const pending = !answers && !fromMe;
  // 我发起的且对方未回 → 等待提示
  const waiting = !answers && fromMe;
  
  // 状态标签
  let statusTag = '';
  if (answers) {
    statusTag = '<span class="survey-status-tag answered"><i class="fas fa-check"></i> 已作答</span>';
  } else if (pending) {
    statusTag = '<span class="survey-status-tag pending"><i class="fas fa-pen"></i> 待作答</span>';
  } else if (waiting) {
    statusTag = s.expired
      ? '<span class="survey-status-tag expired"><i class="fas fa-times-circle"></i> 已过期未作答</span>'
      : '<span class="survey-status-tag waiting"><i class="fas fa-hourglass-half"></i> 等待对方</span>';
  }
  
  let inner = `
    <div class="survey-head">
      <i class="fas fa-clipboard-list"></i>
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;">${escapeHtml(s.title || '问卷')}</span>
      ${statusTag}
    </div>
  `;
  
  qs.forEach((q, i) => {
    let ansHTML = '';
    if (answers && answers[i] !== undefined) {
      const ans = Array.isArray(answers[i]) ? answers[i] : [answers[i]];
      ansHTML = `<br><span class="q-ans">答：${ans.map(a => escapeHtml(String(a))).join('、')}</span>`;
    }
    inner += `<div class="survey-q"><span class="q-label">Q${i + 1}</span>${escapeHtml(q.text || '')}${ansHTML}</div>`;
  });
  
  if (pending) {
    const idx = getMsgIndexById(msg);
    inner += `<button class="survey-btn" onclick="openSurveyAnswerModal(${idx})"><i class="fas fa-pen"></i> 作答问卷</button>`;
  }
  
  return `<div class="bubble survey-bubble">${inner}</div>`;
}

function getMsgIndexById(msg) {
  if (!appData.currentChatId) return -1;
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const records = appData.chatRecords[key] || [];
  return records.findIndex(m => m.time === msg.time && m.sender === msg.sender);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 当前视角的"自己"ID
function getSelfId() { return 'me'; }

// 当前视角的"自己"名称
function getSelfName() { return appData.myProfile.nickname || '我'; }

// 当前视角的"自己"头像
function getSelfAvatar() { return appData.myProfile.avatar; }

// 判断某 authorId 是否是当前视角的"自己"
function isSelf(authorId) { return authorId === 'me'; }

// 已废弃，固定返回 false
function isSimulating() { return false; }

// ==================== 发送消息 ====================
function sendMessage() {
  const input = document.getElementById('messageInput');
  const content = input.value.trim();
  if (!content || !appData.currentChatId) return;
  
  const msg = {
    type: 'text',
    content,
    sender: 'me',
    time: Date.now()
  };
  
  // 携带待发送的引用
  if (pendingQuote) {
    msg.quote = { ...pendingQuote };
    clearPendingQuote();
  }
  
  addMessage(msg);
  
  input.value = '';
  autoResizeTextarea();
  clearCurrentDraft();
  
  // 对方自动回复
  scheduleReply();
}



// ==================== 引用消息 ====================
let pendingQuote = null;

// 长按/右键菜单选择引用
function quoteMessageFromMenu() {
  hideMsgContextMenu();
  if (msgMenuTargetIndex < 0) return;
  
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const records = appData.chatRecords[key] || [];
  const msg = records[msgMenuTargetIndex];
  if (!msg) return;
  
  pendingQuote = {
    sender: msg.sender,
    content: msg.type === 'image' ? '[表情包/图片]' : (msg.type === 'survey' ? '[问卷]' : msg.content),
    type: msg.type,
    time: msg.time
  };
  renderQuotePreviewBar();
}

// 编辑已发出的文本消息
function editMessageFromMenu() {
  hideMsgContextMenu();
  const idx = msgMenuTargetIndex;
  if (idx < 0) return;
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const records = appData.chatRecords[key] || [];
  const msg = records[idx];
  if (!msg) return;
  if (!isSelf(msg.sender) || msg.type !== 'text' || msg.recalled) { showToast('这条改不了'); return; }
  const body = `
    <div class="form-group">
      <label>改这条消息</label>
      <textarea class="textarea" id="editMsgInput" rows="4" style="width:100%;">${escapeHtml(msg.content || '')}</textarea>
    </div>
    <div class="setting-desc" style="font-size:11px;">改完会在时间下面标一个「已编辑」</div>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="applyMessageEdit(${idx})">保存</button>
  `;
  window.currentModalId = showModal('编辑消息', body, footer);
  setTimeout(function () {
    const el = document.getElementById('editMsgInput');
    if (el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) {} }
  }, 120);
}
function applyMessageEdit(idx) {
  const el = document.getElementById('editMsgInput');
  if (!el) return;
  const val = (el.value || '').trim();
  if (!val) { showToast('不能改成空的'); return; }
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const records = appData.chatRecords[key] || [];
  const msg = records[idx];
  if (!msg) { showToast('这条找不到了'); return; }
  if (val === msg.content) { closeModal(window.currentModalId); return; }
  msg.content = val;
  msg.edited = true;
  msg.editedAt = Date.now();
  saveData();
  closeModal(window.currentModalId);
  renderChatMessages();
  showToast('已改');
}
// 删除单条消息（本地删除，无撤回提示）
function deleteMessageFromMenu() {
  hideMsgContextMenu();
  if (msgMenuTargetIndex < 0) return;
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const records = appData.chatRecords[key] || [];
  if (!records[msgMenuTargetIndex]) return;
  if (!confirm('确定删除这条消息吗？')) return;
  records.splice(msgMenuTargetIndex, 1);
  saveData();
  renderChatMessages();
  renderConversations();
  showToast('已删除');
}

// 点击自己发送的消息：快捷存入字卡库（存入前可修改）
function saveWordFromMenu() {
  hideMsgContextMenu();
  if (msgMenuTargetIndex < 0) return;
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const msg = (appData.chatRecords[key] || [])[msgMenuTargetIndex];
  if (!msg || msg.type !== 'text') return;
  const groups = getActiveWordGroups();
  const body = `
    <div class="form-group">
      <label>字卡内容（存入前可修改）</label>
      <textarea class="textarea" id="saveWordContent" rows="3">${escapeHtml(msg.content)}</textarea>
    </div>
    <div class="form-group">
      <label>存入分组</label>
      <select class="input" id="saveWordGroup" style="width:100%;">
        ${groups.map(g => `<option value="${g.id}" ${g.id === getActiveWordGroupId() ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')}
      </select>
    </div>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="confirmSaveWordFromMenu()">存入字卡库</button>
  `;
  window.currentModalId = showModal('存入字卡库', body, footer);
}

function confirmSaveWordFromMenu() {
  const content = document.getElementById('saveWordContent').value.trim();
  const groupId = document.getElementById('saveWordGroup').value;
  if (!content) { showToast('内容不能为空'); return; }
  const group = getActiveWordGroups().find(g => g.id === groupId);
  if (!group) { showToast('分组不存在'); return; }
  if (!group.items) group.items = [];
  if (group.items.includes(content)) { showToast('该字卡已存在'); return; }
  group.items.push(content);
  saveData();
  renderWordCategories();
  renderWordList();
  closeModal(window.currentModalId);
  showToast('已存入字卡库「' + group.name + '」');
}

function clearPendingQuote(silent) {
  pendingQuote = null;
  if (!silent) renderQuotePreviewBar();
  else {
    const bar = document.getElementById('quotePreviewBar');
    if (bar) bar.classList.remove('show');
  }
}

function renderQuotePreviewBar() {
  const bar = document.getElementById('quotePreviewBar');
  const textEl = document.getElementById('quotePreviewText');
  if (!bar || !textEl) return;
  
  if (pendingQuote) {
    const sender = isSelf(pendingQuote.sender) ? '我' : 
      (appData.contacts.find(c => c.id === pendingQuote.sender)?.name || '对方');
    const content = pendingQuote.type === 'text' ? 
      (pendingQuote.content?.substring(0, 40) || '') : pendingQuote.content;
    textEl.innerHTML = `<strong>${escapeHtml(sender)}：</strong>${escapeHtml(content)}`;
    bar.classList.add('show');
  } else {
    bar.classList.remove('show');
  }
}

// ==================== 消息长按/右键菜单 ====================
let msgMenuTargetIndex = -1;
let longPressTimer = null;
// v34.7 未读分隔线
let unreadDivider = { key: '', at: -1 };

function showMsgContextMenu(x, y, msgIndex) {
  const menu = document.getElementById('msgContextMenu');
  if (!menu) return;
  msgMenuTargetIndex = msgIndex;
  
  // 按消息状态显示/隐藏菜单项
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const msg = (appData.chatRecords[key] || [])[msgIndex];
  const recallItem = document.getElementById('menuRecallItem');
  const saveImgItem = document.getElementById('menuSaveImgItem');
  if (recallItem) recallItem.style.display = (msg && canRecallMsg(msg)) ? '' : 'none';
  if (saveImgItem) saveImgItem.style.display = (msg && msg.type === 'image' && !msg.recalled) ? '' : 'none';
  const editItem = document.getElementById('menuEditItem');
  if (editItem) editItem.style.display = (msg && isSelf(msg.sender) && msg.type === 'text' && !msg.recalled) ? '' : 'none';
  const copyItem = document.getElementById('menuCopyTextItem');
  if (copyItem) copyItem.style.display = (msg && msg.type === 'text' && !msg.recalled) ? '' : 'none';
  // 存入字卡库：仅自己的文本消息
  const saveWordItem = document.getElementById('menuSaveWordItem');
  if (saveWordItem) saveWordItem.style.display = (msg && isSelf(msg.sender) && msg.type === 'text' && !msg.recalled) ? '' : 'none';
  
  menu.classList.add('show');
  menu.style.display = 'block';
  menu.style.visibility = 'hidden';
  
  // 边界限制在可视窗口内
  const rect = menu.getBoundingClientRect();
  let left = Math.min(x, window.innerWidth - rect.width - 8);
  let top = Math.min(y, window.innerHeight - rect.height - 8);
  left = Math.max(8, left);
  top = Math.max(8, top);
  
  menu.style.left = left + 'px';
  menu.style.top = top + 'px';
  menu.style.visibility = 'visible';
}

function hideMsgContextMenu() {
  const menu = document.getElementById('msgContextMenu');
  if (menu) {
    menu.classList.remove('show');
    menu.style.display = 'none';
  }
  // 注意：不要在此重置 msgMenuTargetIndex，菜单项onclick先隐藏菜单再读索引，重置会导致所有菜单动作失效
}

// 绑定消息区域：右键 + 长按弹出引用菜单
(function initMsgContextMenu() {
  const container = document.getElementById('chatMessages');
  if (!container) return;
  
  container.addEventListener('contextmenu', (e) => {
    const row = e.target.closest('.msg-row');
    if (row && row.dataset.msgIndex !== undefined) {
      e.preventDefault();
      showMsgContextMenu(e.clientX, e.clientY, parseInt(row.dataset.msgIndex));
    }
  });
  
  container.addEventListener('touchstart', (e) => {
    const row = e.target.closest('.msg-row');
    if (!row || row.dataset.msgIndex === undefined) return;
    const touch = e.touches[0];
    const x = touch.clientX;
    const y = touch.clientY;
    const idx = parseInt(row.dataset.msgIndex);
    longPressTimer = setTimeout(() => {
      if (navigator.vibrate) navigator.vibrate(15);
      showMsgContextMenu(x, y, idx);
    }, 500);
  }, { passive: true });
  
  container.addEventListener('touchend', () => {
    if (longPressTimer) clearTimeout(longPressTimer);
  }, { passive: true });
  container.addEventListener('touchmove', () => {
    if (longPressTimer) clearTimeout(longPressTimer);
  }, { passive: true });
  
  // 点击消息切换时间戳显示（"点击消息显示"模式下生效）
  container.addEventListener('click', (e) => {
    if (multiSelectMode) return;
    if ((appData.settings.msgTimeMode || 'tap') !== 'tap') return;
    const row = e.target.closest('.msg-row');
    if (!row || row.dataset.msgIndex === undefined) return;
    // 不拦截气泡上的交互元素（红包/问卷/图片/按钮等）
    if (e.target.closest('[onclick],button,a,img,input,textarea,select')) return;
    const idx = parseInt(row.dataset.msgIndex);
    if (expandedTimeIdxs.has(idx)) expandedTimeIdxs.delete(idx);
    else expandedTimeIdxs.add(idx);
    renderChatMessages();
  });

  // 点击其他区域关闭菜单
  document.addEventListener('click', (e) => {
    const menu = document.getElementById('msgContextMenu');
    if (menu && !menu.contains(e.target)) hideMsgContextMenu();
  });
  document.addEventListener('scroll', hideMsgContextMenu, true);
})();

function addMessage(msg) {
  if (!appData.currentChatId) return;
  addMessageTo(appData.currentChatType, appData.currentChatId, msg);
}

// 向指定会话写入消息（切换联系人后仍正确归属，不串频道）
function addMessageTo(chatType, chatId, msg) {
  if (!chatId) return;
  
  const key = (chatType === 'group' ? 'group_' : 'contact_') + chatId;
  if (!appData.chatRecords[key]) {
    appData.chatRecords[key] = [];
  }
  appData.chatRecords[key].push(msg);
  saveData();
  
  const isViewing = appData.currentChatId === chatId && appData.currentChatType === chatType;
  if (isViewing) {
    renderChatMessages();
  } else {
    // 非当前会话：累计未读
    appData.unreadMap[key] = (appData.unreadMap[key] || 0) + 1;
    saveData();
  }
  renderConversations();
  
  // 消息提示音
  if (!isSelf(msg.sender) && !msg._noSound) {
    const soundType = chatType === 'group' ? 'msg_group' : 'msg_private';
    playNotifySound(soundType, { chatId });
  }

  // 己方发送音效
  if (isSelf(msg.sender) && !msg._noSound) playSendSound();
  
  // 桌面通知（会话免打扰时不弹）
  const dndConv = chatType === 'group'
    ? (appData.groups.find(x => x.id === chatId) || {}).groupDnd
    : (appData.contacts.find(x => x.id === chatId) || {}).msgDnd;
  if (appData.settings.desktopNotify && !isSelf(msg.sender) && !dndConv) {
    let notifyName = '新消息';
    let notifyIcon = '';
    if (chatType === 'group') {
      const g = appData.groups.find(x => x.id === chatId);
      notifyName = g ? g.name : notifyName;
      notifyIcon = (g && g.avatar) || '';
    } else {
      const c = appData.contacts.find(x => x.id === chatId);
      notifyName = c ? c.name : notifyName;
      notifyIcon = (c && c.avatar) || '';
    }
    showNotification(notifyName, msgNotifyPreview(msg), {
      tag: 'chat-' + chatType + '-' + chatId + '-' + Date.now(), force: true, // 同一会话通知替换更新，不堆积
      icon: notifyIcon || undefined,
      onClick: () => { selectConversation(chatId, chatType); switchPage('chat'); }
    });
  }
}

// 自动调整输入框高度
function autoResizeTextarea() {
  const textarea = document.getElementById('messageInput');
  textarea.style.height = 'auto';
  textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
}

document.getElementById('messageInput').addEventListener('input', autoResizeTextarea);

// 发送按钮
document.getElementById('sendBtn').addEventListener('click', sendMessage);

// 回车发送，Shift+回车换行
document.getElementById('messageInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

// ==================== 自动回复 ====================
let replyTimer = null; // 旧变量，留着不动
// v33：回复等待按会话分开，互不打断
const replyTimers = {};
// v33：哪个会话正在等回复（切走再切回来能补上“正在输入”）
const typingState = {};

// 获取指定会话的独立配置（已读不回/定时消息）
function getConvSettings(chatType, chatId) {
  const key = (chatType === 'group' ? 'group_' : 'contact_') + chatId;
  if (!appData.convSettings[key]) appData.convSettings[key] = {};
  return appData.convSettings[key];
}

// ==================== 按会话独立配置（聊天背景 / 通话背景 / 词条库） ====================
// 获取会话键
function getConvKey(chatType, chatId) {
  return (chatType === 'group' ? 'group_' : 'contact_') + chatId;
}

// 读取会话配置（不存在时不创建，返回 null）
function peekConvSettings(chatType, chatId) {
  if (!chatType || !chatId) return null;
  return appData.convSettings[getConvKey(chatType, chatId)] || null;
}

// 当前会话显示名
function getCurrentConvName() {
  if (!appData.currentChatId) return '';
  if (appData.currentChatType === 'group') {
    return appData.groups.find(g => g.id === appData.currentChatId)?.name || '';
  }
  return appData.contacts.find(c => c.id === appData.currentChatId)?.name || '';
}

// ---------- 聊天背景 ----------
function isChatBgPerConv() {
  const cs = peekConvSettings(appData.currentChatType, appData.currentChatId);
  return !!(cs && cs.chatBgIndependent);
}

// 获取当前生效的聊天背景配置（会话级优先，回退全局）
function getEffectiveChatBg() {
  const cs = peekConvSettings(appData.currentChatType, appData.currentChatId);
  if (cs && cs.chatBgIndependent && cs.chatBg) {
    return {
      image: cs.chatBg.image || '',
      preset: cs.chatBg.preset || 'none',
      opacity: cs.chatBg.opacity !== undefined ? cs.chatBg.opacity : 20,
      blur: cs.chatBg.blur !== undefined ? cs.chatBg.blur : 0,
      mode: cs.chatBg.mode || 'cover',
      perConv: true
    };
  }
  return {
    image: appData.settings.chatBgImage || '',
    preset: appData.settings.chatBgPreset || 'none',
    opacity: appData.settings.chatBgOpacity !== undefined ? appData.settings.chatBgOpacity : 20,
    blur: appData.settings.chatBgBlur !== undefined ? appData.settings.chatBgBlur : 0,
    mode: appData.settings.chatBgMode || 'cover',
    perConv: false
  };
}

// 写入聊天背景属性（自动分发到会话级或全局）
function setChatBgProp(field, value) {
  if (isChatBgPerConv() && appData.currentChatId) {
    const cs = getConvSettings(appData.currentChatType, appData.currentChatId);
    if (!cs.chatBg) cs.chatBg = {};
    cs.chatBg[field] = value;
  } else {
    const map = { image: 'chatBgImage', preset: 'chatBgPreset', opacity: 'chatBgOpacity', blur: 'chatBgBlur', mode: 'chatBgMode' };
    appData.settings[map[field]] = value;
  }
}

// ---------- 通话背景 ----------
function isCallBgPerConv() {
  const cs = peekConvSettings(appData.currentChatType, appData.currentChatId);
  return !!(cs && cs.callBgIndependent);
}

// 获取生效的通话背景配置（可指定目标会话 key，通话发起时使用）
function getEffectiveCallBg(targetKey) {
  const cs = targetKey ? (appData.convSettings[targetKey] || null)
    : peekConvSettings(appData.currentChatType, appData.currentChatId);
  if (cs && cs.callBgIndependent && cs.callBg) {
    return {
      image: cs.callBg.image || '',
      preset: cs.callBg.preset || 'none',
      overlay: cs.callBg.overlay !== undefined ? cs.callBg.overlay : 45,
      perConv: true
    };
  }
  return {
    image: appData.settings.callBgImage || '',
    preset: appData.settings.callBgPreset || 'none',
    overlay: appData.settings.callBgOverlay !== undefined ? appData.settings.callBgOverlay : 45,
    perConv: false
  };
}

// 写入通话背景属性（自动分发到会话级或全局）
function setCallBgProp(field, value) {
  if (isCallBgPerConv() && appData.currentChatId) {
    const cs = getConvSettings(appData.currentChatType, appData.currentChatId);
    if (!cs.callBg) cs.callBg = {};
    cs.callBg[field] = value;
  } else {
    const map = { image: 'callBgImage', preset: 'callBgPreset', overlay: 'callBgOverlay' };
    appData.settings[map[field]] = value;
  }
}

// ---------- 词条库 ----------
function isConvWordsEnabled() {
  const cs = peekConvSettings(appData.currentChatType, appData.currentChatId);
  return !!(cs && cs.wordsIndependent);
}

// 按会话取生效词库（供回复/回信生成使用）
function getWordGroupsForKey(chatType, chatId) {
  const cs = peekConvSettings(chatType, chatId);
  if (cs && cs.wordsIndependent && Array.isArray(cs.wordGroups) && cs.wordGroups.length > 0) {
    return cs.wordGroups;
  }
  return appData.wordGroups;
}

// 设置页当前生效的词库数组（受"按联系人独立"开关控制）
function getActiveWordGroups() {
  if (isConvWordsEnabled() && appData.currentChatId) {
    const cs = getConvSettings(appData.currentChatType, appData.currentChatId);
    if (!Array.isArray(cs.wordGroups) || cs.wordGroups.length === 0) {
      cs.wordGroups = [{ id: 'default', name: '默认', color: '#89b8e8', disabled: false, _collapsed: false, items: [] }];
    }
    return cs.wordGroups;
  }
  return appData.wordGroups;
}

// 当前生效库的选中分类 ID
function getActiveWordGroupId() {
  if (isConvWordsEnabled() && appData.currentChatId) {
    const cs = getConvSettings(appData.currentChatType, appData.currentChatId);
    if (!cs.currentWordGroupId || !(cs.wordGroups || []).some(g => g.id === cs.currentWordGroupId)) {
      cs.currentWordGroupId = (cs.wordGroups || [])[0]?.id || 'default';
    }
    return cs.currentWordGroupId;
  }
  return appData.currentWordGroupId;
}

function setActiveWordGroupId(id) {
  if (isConvWordsEnabled() && appData.currentChatId) {
    getConvSettings(appData.currentChatType, appData.currentChatId).currentWordGroupId = id;
  } else {
    appData.currentWordGroupId = id;
  }
}

// ---------- 三个独立开关的切换 ----------
function toggleChatBgPerConv() {
  if (!appData.currentChatId) {
    showToast('请先在聊天页选择一个会话');
    return;
  }
  const cs = getConvSettings(appData.currentChatType, appData.currentChatId);
  if (!cs.chatBgIndependent) {
    // 首次开启：以当前生效背景为起点，方便在其基础上修改
    if (!cs.chatBg) {
      const cur = getEffectiveChatBg();
      cs.chatBg = { image: cur.image, preset: cur.preset, opacity: cur.opacity, blur: cur.blur, mode: cur.mode };
    }
    cs.chatBgIndependent = true;
    showToast('已为「' + getCurrentConvName() + '」启用独立聊天背景');
  } else {
    cs.chatBgIndependent = false;
    showToast('已恢复全局聊天背景');
  }
  saveData();
  applyChatBg();
  refreshPerConvUI();
}

function toggleCallBgPerConv() {
  if (!appData.currentChatId) {
    showToast('请先在聊天页选择一个会话');
    return;
  }
  const cs = getConvSettings(appData.currentChatType, appData.currentChatId);
  if (!cs.callBgIndependent) {
    if (!cs.callBg) {
      const cur = getEffectiveCallBg();
      cs.callBg = { image: cur.image, preset: cur.preset, overlay: cur.overlay };
    }
    cs.callBgIndependent = true;
    showToast('已为「' + getCurrentConvName() + '」启用独立通话背景');
  } else {
    cs.callBgIndependent = false;
    showToast('已恢复全局通话背景');
  }
  saveData();
  applyCallBg();
  refreshPerConvUI();
}

function toggleConvWordsIndependent() {
  if (!appData.currentChatId) {
    showToast('请先在聊天页选择一个会话');
    return;
  }
  const cs = getConvSettings(appData.currentChatType, appData.currentChatId);
  if (!cs.wordsIndependent) {
    // 首次开启：从全局词库复制一份作为起点
    if (!Array.isArray(cs.wordGroups) || cs.wordGroups.length === 0) {
      cs.wordGroups = JSON.parse(JSON.stringify(appData.wordGroups));
      cs.currentWordGroupId = cs.wordGroups[0]?.id || 'default';
    }
    cs.wordsIndependent = true;
    showToast('已为「' + getCurrentConvName() + '」启用独立词库');
  } else {
    cs.wordsIndependent = false;
    showToast('已恢复使用全局词库');
  }
  saveData();
  renderWordCategories();
  renderWordList();
  refreshPerConvUI();
}

// 刷新"按会话独立"三个开关的显示状态
function refreshPerConvUI() {
  const name = getCurrentConvName();
  const hasConv = !!appData.currentChatId;

  const wordsToggle = document.getElementById('convWordsToggle');
  if (wordsToggle) {
    wordsToggle.classList.toggle('active', isConvWordsEnabled());
    const desc = document.getElementById('convWordsDesc');
    if (desc) desc.textContent = hasConv
      ? (isConvWordsEnabled() ? `当前：${name} 的专属词库` : `当前：全局词库（未对 ${name} 单独设置）`)
      : '请先在聊天页选择一个会话';
  }

  const chatBgToggle = document.getElementById('chatBgPerConvToggle');
  if (chatBgToggle) {
    chatBgToggle.classList.toggle('active', isChatBgPerConv());
    const desc = document.getElementById('chatBgPerConvDesc');
    if (desc) desc.textContent = hasConv
      ? (isChatBgPerConv() ? `仅对 ${name} 的聊天界面生效` : '关闭时修改全局背景（所有会话共用）')
      : '请先在聊天页选择一个会话';
  }

  const callBgToggle = document.getElementById('callBgPerConvToggle');
  if (callBgToggle) {
    callBgToggle.classList.toggle('active', isCallBgPerConv());
    const desc = document.getElementById('callBgPerConvDesc');
    if (desc) desc.textContent = hasConv
      ? (isCallBgPerConv() ? `仅对 ${name} 的通话生效` : '关闭时修改全局通话背景（所有联系人共用）')
      : '请先在聊天页选择一个会话';
  }
}

function isViewingChat(chatType, chatId) {
  return appData.currentChatId === chatId && appData.currentChatType === chatType;
}

// 标记对方已读我的最后一条消息
function markMyMsgRead(chatType, chatId, mode) {
  const key = (chatType === 'group' ? 'group_' : 'contact_') + chatId;
  const records = appData.chatRecords[key] || [];
  for (let i = records.length - 1; i >= 0; i--) {
    if (isSelf(records[i].sender)) {
      records[i].readStatus = mode; // 'read-reply' | 'read-noreply'
      break;
    }
  }
}

function scheduleReply() {
  // 在调度时捕获目标会话，防止切换联系人后消息串频道
  const targetType = appData.currentChatType;
  const targetId = appData.currentChatId;
  if (!targetId) return;

  const rkey = (targetType === 'group' ? 'group_' : 'contact_') + targetId;
  // 只清这个会话自己的等待，不碰别人的
  if (replyTimers[rkey]) { clearTimeout(replyTimers[rkey]); delete replyTimers[rkey]; }

  const convSet = getConvSettings(targetType, targetId);

  // 已读不回：按概率选择不回复，仅标记已读
  const rnc = convSet.readNoReplyChance !== undefined ? convSet.readNoReplyChance : 50;
  if (targetType !== 'group' && convSet.readNoReply && Math.random() * 100 < rnc) {
    typingState[rkey] = null;
    replyTimers[rkey] = setTimeout(() => {
      delete replyTimers[rkey];
      markMyMsgRead(targetType, targetId, 'read-noreply');
      saveData();
      if (isViewingChat(targetType, targetId)) renderChatMessages();
      renderConversations();
    }, randomInt(1, 2) * 1000);
    return;
  }

  const { replyDelayMin, replyDelayMax, replyCountMin, replyCountMax, wordsPerMessage } = appData.settings;
  const delay = randomInt(replyDelayMin, replyDelayMax) * 1000;

  // 记下这个会话正在等，切走再切回来也能补上
  typingState[rkey] = { active: true, chatType: targetType, chatId: targetId, at: Date.now(), delay: delay };
  if (isViewingChat(targetType, targetId)) {
    showTypingIndicator(targetType, targetId);
  }

  replyTimers[rkey] = setTimeout(() => {
    delete replyTimers[rkey];
    typingState[rkey] = null;
    if (isViewingChat(targetType, targetId)) hideTypingIndicator();
    if (targetType !== 'group') {
      markMyMsgRead(targetType, targetId, 'read-reply');
    }
    generateReply(targetType, targetId, replyCountMin, replyCountMax, wordsPerMessage);
    if (isViewingChat(targetType, targetId)) renderChatMessages();
  }, delay);
}
// ==================== 输入区辅助 ====================

function showTypingIndicator(chatType, chatId) {
  const container = document.getElementById('chatMessages');
  const indicator = document.getElementById('typingIndicator');
  if (indicator) indicator.remove();
  if (!container || !isViewingChat(chatType, chatId)) return;
  
  const senderInfo = getReplySender(chatType, chatId);
  const typingText = (appData.settings.typingText || '').trim();
  const typingHTML = `
    <div class="msg-row other" id="typingIndicator">
      ${appData.settings.showMsgAvatar !== false ? getAvatarHTML(senderInfo.avatar, senderInfo.name) : ''}
      <div class="bubble">
        ${typingText ? `<div style="font-size:12px;color:var(--text-secondary);margin-bottom:3px;">${escapeHtml(typingText)}</div>` : ''}
        <div class="typing-indicator">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>
  `;
  container.insertAdjacentHTML('beforeend', typingHTML);
  container.scrollTop = container.scrollHeight;
}

function hideTypingIndicator() {
  const indicator = document.getElementById('typingIndicator');
  if (indicator) indicator.remove();
}

function getReplySender(chatType, chatId) {
  if (chatType === 'group') {
    const group = appData.groups.find(g => g.id === chatId);
    if (group && group.memberIds.length > 0) {
      const randomId = randomPick(group.memberIds);
      const contact = appData.contacts.find(c => c.id === randomId);
      return {
        id: randomId,
        name: contact?.name || '未知',
        avatar: contact?.avatar || ''
      };
    }
  }
  const contact = appData.contacts.find(c => c.id === chatId);
  return {
    id: chatId,
    name: contact?.name || '',
    avatar: contact?.avatar || ''
  };
}

function generateReply(chatType, chatId, countMin, countMax, wordsPerMsg) {
  if (!chatId) return;
  chatType = chatType || appData.currentChatType;
  
  const count = randomInt(countMin, countMax);
  const key = (chatType === 'group' ? 'group_' : 'contact_') + chatId;
  const messages = appData.chatRecords[key] || [];
  
  // 获取该会话生效词库（独立词库优先）中所有启用分类的词条
  let allWords = [];
  getWordGroupsForKey(chatType, chatId).forEach(g => {
    pushGroupWords(g, allWords);
  });

  // 关键词触发：命中规则就直接回设定好的那句
  const kwReply = matchKeywordReply(chatType, chatId);
  if (kwReply) {
    allWords = [kwReply];
  } else if (allWords.length === 0) {
    allWords.push('你好', '嗯嗯', '好的', '哈哈', '是的', '没错', '这样啊', '有道理');
  }

  // 记一次使用，供“常用”排序
  const pickWord = () => { const w = randomPick(allWords); bumpWordUsage(w); return w; };

  // 连句模式：多条回复合并为一条，随机符号分隔，看起来像一条消息
  if (appData.settings.multiSentence && count > 1) {
    setTimeout(() => {
      const exists = chatType === 'group'
        ? appData.groups.some(g => g.id === chatId)
        : appData.contacts.some(c => c.id === chatId);
      if (!exists) return;
      const senderInfo = getReplySender(chatType, chatId);
      const seps = (appData.settings.multiSentenceSeps || '，。~！').split('').filter(s => s);
      const parts = [];
      for (let j = 0; j < count; j++) {
        let part = '';
        for (let k = 0; k < wordsPerMsg; k++) part += pickWord();
        parts.push(part);
      }
      let content = parts[0];
      for (let j = 1; j < parts.length; j++) {
        content += (seps.length ? randomPick(seps) : '，') + parts[j];
      }
      const msg = { type: 'text', content, sender: senderInfo.id, time: Date.now() };
      addMessageTo(chatType, chatId, msg);
    }, randomInt(300, 800));
    return;
  }

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      // 会话可能已被删除，校验存在
      const exists = chatType === 'group'
        ? appData.groups.some(g => g.id === chatId)
        : appData.contacts.some(c => c.id === chatId);
      if (!exists) return;
      
      const senderInfo = getReplySender(chatType, chatId);
      
      // 构建消息内容
      let content = '';
      for (let j = 0; j < wordsPerMsg; j++) {
        content += pickWord();
      }
      
      const msg = {
        type: 'text',
        content,
        sender: senderInfo.id,
        time: Date.now()
      };
      
      // 引用回复：从我的近十条消息中随机挑选一条引用
      if (appData.settings.quoteReply && Math.random() < 0.3 && messages.length > 0) {
        const myMsgs = messages.filter(m => isSelf(m.sender) && !m.recalled && m.type === 'text').slice(-10);
        if (myMsgs.length > 0) {
          const pick = randomPick(myMsgs);
          msg.quote = {
            sender: pick.sender,
            content: pick.content,
            type: pick.type
          };
        }
      }
      
      // 表情消息
      if (appData.otherEmojis.length > 0 && Math.random() < 0.2) {
        msg.type = 'image';
        msg.content = randomPick(appData.otherEmojis);
      }

      
      // 通过 addMessageTo 归属到捕获的会话（不随切换串频道）
      addMessageTo(chatType, chatId, msg);
    }, i * randomInt(500, 1500));
  }

  // AI 小概率主动发红包（消耗对方自身钱包余额）
  if (appData.settings.aiRedPacket && Math.random() * 100 < (appData.settings.aiRedPacketChance || 8)) {
    const aiSender = getReplySender(chatType, chatId);
    if (aiSender && aiSender.id) {
      trackManagedTimeout('aiRpSend', () => aiSendRedPacket(chatType, chatId, aiSender.id), (count + 1) * 1000 + randomInt(500, 2000));
    }
  }
}

// ==================== 词条统计 / 关键词触发 ====================
function bumpWordUsage(w) {
  if (!w) return;
  if (!appData.wordUsage) appData.wordUsage = {};
  appData.wordUsage[w] = (appData.wordUsage[w] || 0) + 1;
  saveData();
}

function parseKeywordRules() {
  const raw = appData.settings.keywordRules || '';
  return raw.split('\n').map(l => l.trim()).filter(Boolean).map(line => {
    const i = line.indexOf('=>');
    if (i < 0) return null;
    const kw = line.slice(0, i).trim();
    const reply = line.slice(i + 2).trim();
    return (kw && reply) ? { kw, reply } : null;
  }).filter(Boolean);
}

function matchKeywordReply(chatType, chatId) {
  const rules = parseKeywordRules();
  if (!rules.length) return '';
  const key = (chatType === 'group' ? 'group_' : 'contact_') + chatId;
  const recs = appData.chatRecords[key] || [];
  const last = [...recs].reverse().find(m => isSelf(m.sender) && m.type === 'text' && m.content);
  if (!last) return '';
  const hit = rules.find(r => last.content.includes(r.kw));
  return hit ? hit.reply : '';
}

// ==================== 会话免打扰 ====================
function parseConvKey(key) {
  if (key.indexOf('group_') === 0) return { type: 'group', id: key.slice(6) };
  return { type: 'contact', id: key.slice(8) };
}

function isConvDnd(key) {
  const p = parseConvKey(key);
  const item = p.type === 'group'
    ? appData.groups.find(x => x.id === p.id)
    : appData.contacts.find(x => x.id === p.id);
  return !!(item && (p.type === 'group' ? item.groupDnd : item.msgDnd));
}

function toggleConvDnd(key) {
  const p = parseConvKey(key);
  const item = p.type === 'group'
    ? appData.groups.find(x => x.id === p.id)
    : appData.contacts.find(x => x.id === p.id);
  if (!item) return;
  if (p.type === 'group') item.groupDnd = !item.groupDnd;
  else item.msgDnd = !item.msgDnd;
  saveData();
  closeConvMenu();
  renderConversations();
  showToast((p.type === 'group' ? item.groupDnd : item.msgDnd) ? '已开启免打扰' : '已关闭免打扰');
}

// ==================== 数据备份 ====================
function exportAllData() {
  flushSaveData();
  const data = JSON.stringify(appData, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const d = new Date();
  const stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0');
  a.href = url;
  a.download = '传讯全量备份-' + stamp + '.json';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
  showToast('已导出');
}

function restoreAllData(input) {
  const file = input.files && input.files[0];
  input.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function () {
    let d = null;
    try { d = JSON.parse(reader.result); } catch (e) { showToast('这个文件读不了'); return; }
    if (!d || typeof d !== 'object' || Array.isArray(d)) { showToast('不是备份文件'); return; }
    const choice = prompt('恢复哪部分？填数字\n1 全部（覆盖现有）\n2 只恢复聊天记录\n3 只恢复词条库\n4 只恢复设置\n取消就不恢复', '1');
    if (!choice) return;
    if (choice === '1') {
      if (!confirm('会覆盖现在的全部数据，确定？')) return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
      location.reload();
      return;
    }
    if (choice === '2') {
      if (!d.chatRecords) { showToast('备份里没有聊天记录'); return; }
      appData.chatRecords = d.chatRecords;
      appData.unreadMap = d.unreadMap || {};
    } else if (choice === '3') {
      if (!Array.isArray(d.wordGroups)) { showToast('备份里没有词条库'); return; }
      appData.wordGroups = d.wordGroups;
      appData.currentWordGroupId = d.currentWordGroupId || (d.wordGroups[0] && d.wordGroups[0].id) || 'default';
      if (d.wordUsage) appData.wordUsage = d.wordUsage;
    } else if (choice === '4') {
      if (!d.settings) { showToast('备份里没有设置'); return; }
      appData.settings = Object.assign({}, appData.settings, d.settings);
    } else {
      showToast('没这个选项');
      return;
    }
    flushSaveData();
    showToast('已恢复，正在刷新');
    setTimeout(function () { location.reload(); }, 600);
  };
  reader.readAsText(file);
}

// ==================== 音乐播放器 ====================
function musicStreamUrl(id, backup) {
  if (backup) {
    return 'https://music.163.com/song/media/outer/url?id=' + encodeURIComponent(id) + '.mp3';
  }
  return 'https://api.injahow.cn/meting/?server=netease&type=url&id=' + encodeURIComponent(id);
}

function musicApiUrl(id, type) {
  return 'https://api.injahow.cn/meting/?server=netease&type=' + type + '&id=' + encodeURIComponent(id);
}

function parseNeteaseId(raw) {
  if (!raw) return '';
  const m = raw.match(/[?&#]id=(\d+)/) || raw.match(/song\/(\d+)/) || raw.match(/^\s*(\d{5,})\s*$/);
  return m ? m[1] : '';
}

function parsePlaylistId(raw) {
  if (!raw) return '';
  const m = raw.match(/[?&#]id=(\d+)/) || raw.match(/playlist\/(\d+)/) || raw.match(/toplist\/(\d+)/) || raw.match(/^\s*(\d{4,})\s*$/);
  return m ? m[1] : '';
}

function fmtTime(sec) {
  sec = Math.floor(sec || 0);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}

function ensureMusicLists() {
  if (!Array.isArray(appData.musicLists) || appData.musicLists.length === 0) {
    appData.musicLists = [{ id: 'list_default', name: '我的歌单', songs: (appData.music || []).slice() }];
    appData.currentListId = 'list_default';
  }
  const hasLove = appData.musicLists.some(function (l) { return l.id === 'list_love'; });
  if (!hasLove) {
    appData.musicLists.push({ id: 'list_love', name: '♥心动', songs: [] });
  }
  appData.musicLists.forEach(function (l) { if (l.id === 'list_love') l.name = '♥心动'; });
  if (!appData.currentListId || !appData.musicLists.some(function (l) { return l.id === appData.currentListId; })) {
    appData.currentListId = appData.musicLists[0].id;
  }
}

function getCurrentList() {
  ensureMusicLists();
  const l = appData.musicLists.find(function (x) { return x.id === appData.currentListId; });
  return l || appData.musicLists[0];
}

function getCurrentSongs() {
  const l = getCurrentList();
  if (!Array.isArray(l.songs)) l.songs = [];
  return l.songs;
}


var musicSel = {};
var shuffleUsed = {};
var shuffleHistory = [];

function fmtDur(v) {
  if (!v || !isFinite(v) || v <= 0) return '--:--';
  var t = Math.round(v);
  var m = Math.floor(t / 60);
  var r = t % 60;
  return m + ':' + (r < 10 ? '0' + r : r);
}
function selectedSongCount() {
  var n = 0;
  getCurrentSongs().forEach(function (s) { if (musicSel[s.id]) n++; });
  return n;
}
function toggleMusicSel(id, on) {
  if (on) musicSel[id] = 1; else delete musicSel[id];
  updateMusicBatchBar();
}
function selectAllSongs() {
  getCurrentSongs().forEach(function (s) { musicSel[s.id] = 1; });
  renderMusicList();
}
function clearMusicSel() {
  musicSel = {};
  renderMusicList();
}
function deleteSelectedSongs() {
  var songs = getCurrentSongs();
  var n = songs.filter(function (s) { return musicSel[s.id]; }).length;
  if (!n) { showToast('没选歌'); return; }
  if (!confirm('删掉选中的 ' + n + ' 首？删了找不回来')) return;
  musicDeleteMode = false;
  var l = getCurrentList();
  l.songs = songs.filter(function (s) { return !musicSel[s.id]; });
  musicSel = {};
  pruneTaHeart();
  saveData();
  renderMusicList();
  renderMusicListSelect();
  showToast('已删 ' + n + ' 首');
}
function ensureMusicBatchBar(list) {
  var bar = document.getElementById('musicBatchBar');
  if (bar) return bar;
  bar = document.createElement('div');
  bar.id = 'musicBatchBar';
  bar.style.cssText = 'flex:0 0 auto;display:none;align-items:center;gap:6px;padding:6px 16px 2px;font-size:12px;';
  list.parentNode.insertBefore(bar, list);
  return bar;
}
function updateMusicBatchBar() {
  var bar = document.getElementById('musicBatchBar');
  if (!bar) return;
  var songs = getCurrentSongs();
  if (!songs.length || !musicDeleteMode) { bar.style.display = 'none'; bar.innerHTML = ''; return; }
  var n = selectedSongCount();
  var html = '<span style="color:var(--text-secondary);">已选 ' + n + '</span>';
  html += '<button class="btn btn-secondary" style="padding:3px 10px;font-size:11px;" onclick="selectAllSongs()">全选</button>';
  if (n) html += '<button class="btn btn-danger" style="padding:3px 10px;font-size:11px;" onclick="deleteSelectedSongs()">删掉</button>';
  html += '<button class="btn btn-secondary" style="padding:3px 10px;font-size:11px;" onclick="toggleMusicDeleteMode()">退出</button>';
  bar.innerHTML = html;
  bar.style.display = 'flex';
}

function getMusicMode() {
  var m = appData.settings ? appData.settings.musicMode : '';
  if (m === 'one' || m === 'shuffle') return m;
  return 'order';
}
function setMusicModeIcon() {
  var btn = document.getElementById('musicModeBtn');
  if (!btn) return;
  var k = getMusicMode();
  var icon = k === 'one' ? 'fa-redo' : (k === 'shuffle' ? 'fa-random' : 'fa-list-ol');
  btn.innerHTML = '<i class="fas ' + icon + '"></i>';
  btn.title = k === 'one' ? '单曲循环' : (k === 'shuffle' ? '随机播放' : '顺序播放');
  var mb = document.getElementById('mapModeBtn');
  if (mb) { mb.innerHTML = '<i class="fas ' + icon + '"></i>'; mb.title = btn.title; }
}
function cycleMusicMode() {
  var k = getMusicMode();
  var n = k === 'order' ? 'one' : (k === 'one' ? 'shuffle' : 'order');
  if (!appData.settings) appData.settings = {};
  appData.settings.musicMode = n;
  saveData();
  setMusicModeIcon();
  showToast(n === 'one' ? '单曲循环' : (n === 'shuffle' ? '随机播放' : '顺序播放'));
}
function playRandomSong() {
  var list = getCurrentSongs().filter(function (m) { return !m.bad; });
  if (!list.length) return;
  var pool = list.filter(function (m) { return !shuffleUsed[m.id] && m.id !== appData.currentMusicId; });
  if (!pool.length) {
    shuffleUsed = {};
    pool = list.filter(function (m) { return m.id !== appData.currentMusicId; });
  }
  if (!pool.length) pool = list;
  var pick = pool[Math.floor(Math.random() * pool.length)];
  shuffleUsed[pick.id] = 1;
  if (appData.currentMusicId && appData.currentMusicId !== pick.id) shuffleHistory.push(appData.currentMusicId);
  playMusic(pick.id);
}

// ==================== v32：心动 / 资料编辑 / 删除锁 ====================
var musicDeleteMode = false;

function loveList() {
  ensureMusicLists();
  return appData.musicLists.find(function (l) { return l.id === 'list_love'; });
}
function isLoved(id) {
  var l = loveList();
  if (!l || !Array.isArray(l.songs)) return false;
  return l.songs.some(function (s) { return s.id === id; });
}
function findSongAnywhere(id) {
  var out = null;
  (appData.musicLists || []).forEach(function (l) {
    if (l.id === 'list_love') return;
    (l.songs || []).forEach(function (s) { if (!out && s.id === id) out = s; });
  });
  return out;
}
function toggleLove(id) {
  var l = loveList();
  if (!l) return;
  if (!Array.isArray(l.songs)) l.songs = [];
  var idx = -1;
  l.songs.forEach(function (s, i) { if (s.id === id) idx = i; });
  if (idx >= 0) {
    l.songs.splice(idx, 1);
    showToast('从心动里拿掉了');
  } else {
    var src = findSongAnywhere(id);
    if (!src) return;
    var copy = { id: src.id, name: src.name, artist: src.artist || '', dur: src.dur || 0 };
    if (src.bad) copy.bad = true;
    l.songs.push(copy);
    showToast('放进心动里了 ♥');
  }
  saveData();
  renderMusicList();
  renderMusicListSelect();
}
function toggleMusicDeleteMode() {
  musicDeleteMode = !musicDeleteMode;
  musicSel = {};
  renderMusicList();
  showToast(musicDeleteMode ? '勾要删的歌，然后点“删掉”' : '退出删除模式');
}

function profileObj(kind, id) {
  if (kind === 'group') return appData.groups.find(function (g) { return g.id === id; });
  return appData.contacts.find(function (c) { return c.id === id; });
}
function pickAvatarFor(kind, id) {
  var obj = profileObj(kind, id);
  if (!obj) return;
  var inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'image/*';
  inp.onchange = function () {
    var f = inp.files && inp.files[0];
    if (!f) return;
    showToast('正在处理图片');
    compressImageFile(f, 256, 0.82).then(function (dataUrl) {
      if (!dataUrl) { showToast('这张图读不出来'); return; }
      obj.avatar = dataUrl;
      flushSaveData();
      try { renderConversations(); } catch (e) {}
      try { renderContacts(); } catch (e) {}
      var w = document.getElementById('profileAvatarWrap');
      if (w) w.innerHTML = (kind === 'group') ? getGroupAvatarHTML(obj) : getAvatarHTML(obj.avatar, obj.name, 'lg');
      showToast('头像换好了');
    });
  };
  inp.click();
}
function renameProfile(kind, id) {
  var obj = profileObj(kind, id);
  if (!obj) return;
  var n = prompt(kind === 'group' ? '群名称' : '昵称', obj.name || '');
  if (n === null) return;
  n = n.trim();
  if (!n) { showToast('名字不能空着'); return; }
  obj.name = n;
  saveData();
  try { renderConversations(); } catch (e) {}
  try { renderContacts(); } catch (e) {}
  var el = document.getElementById('profileNameText');
  if (el) el.textContent = n;
  var t = document.getElementById('chatTitle');
  if (t && appData.currentChatId === obj.id) t.textContent = n;
  showToast('改好了');
}

function pruneTaHeart() {
  const alive = {};
  (appData.musicLists || []).forEach(function (l) {
    if (l.id === 'list_love') return;
    (l.songs || []).forEach(function (x) { alive[x.id] = true; });
  });
  (appData.contacts || []).forEach(function (c) {
    if (Array.isArray(c.taHeart)) c.taHeart = c.taHeart.filter(function (x) { return alive[x.id]; });
  });
}
function ensureTaHeart(contact) {
  if (!contact) return [];
  if (Array.isArray(contact.taHeart) && contact.taHeart.length) return contact.taHeart;
  var pool = [];
  (appData.musicLists || []).forEach(function (l) {
    if (l.id === 'list_love') return;
    (l.songs || []).forEach(function (s) {
      if (s.bad) return;
      var dup = pool.some(function (x) { return x.id === s.id; });
      if (!dup) pool.push({ id: s.id, name: s.name, artist: s.artist || '', dur: s.dur || 0 });
    });
  });
  if (!pool.length) return [];
  var n = Math.min(pool.length, 3 + Math.floor(Math.random() * 3));
  var out = [];
  for (var i = 0; i < n; i++) {
    var k = Math.floor(Math.random() * pool.length);
    out.push(pool.splice(k, 1)[0]);
  }
  contact.taHeart = out;
  saveData();
  return out;
}
function openTaHeart(contactId) {
  var contact = appData.contacts.find(function (c) { return c.id === contactId; });
  if (!contact) return;
  var arr = ensureTaHeart(contact);
  var _before = arr.length;
  arr = arr.filter(function (s) { return !!findSongAnywhere(s.id); });
  if (arr.length !== _before) { contact.taHeart = arr; saveData(); }
  var body = '';
  if (!arr.length) {
    body = '<div style="font-size:12px;color:var(--text-tertiary);padding:10px 0;">你自己的歌单还空着，TA 没什么可心动的。</div>';
  } else {
    body = '<div style="font-size:12px;color:var(--text-tertiary);padding:0 0 8px;">TA 的心动。只能听，改不了。</div>'
      + arr.map(function (s) {
        return '<div style="display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px solid var(--border-color);" onclick="playMusic(\'' + s.id + '\')">'
          + '<span style="flex:0 0 auto;color:#e8456a;font-size:14px;">♥</span>'
          + '<span style="flex:1;min-width:0;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(s.name + (s.artist ? ' - ' + s.artist : '')) + '</span>'
          + '<span style="flex:0 0 auto;font-size:11px;color:var(--text-tertiary);">' + fmtDur(s.dur) + '</span>'
          + '</div>';
      }).join('');
  }
  var footer = '<button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>';
  window.currentModalId = showModal(contact.name + '的心动', body, footer);
}
function openTaHeartForCurrent() {
  if (!appData.currentChatId || appData.currentChatType !== 'contact') { showToast('群聊没有心动列表'); return; }
  var cid = appData.currentChatId;
  try { closeModal(window.currentModalId); } catch (e) {}
  setTimeout(function () { openTaHeart(cid); }, 80);
}

function renderMusicListSelect() {
  const sel = document.getElementById('musicListSelect');
  if (!sel) return;
  ensureMusicLists();
  sel.innerHTML = appData.musicLists.map(function (l) {
    const n = Array.isArray(l.songs) ? l.songs.length : 0;
    return '<option value="' + l.id + '"' + (l.id === appData.currentListId ? ' selected' : '') + '>' + escapeHtml(l.name) + ' (' + n + ')</option>';
  }).join('');
}

function switchMusicList(id) {
  appData.currentListId = id;
  saveData();
  renderMusicListSelect();
  renderMusicList();
}

function newMusicList() {
  const n = prompt('新歌单名字', '新歌单');
  if (n === null) return;
  const name = n.trim() || ('歌单 ' + (appData.musicLists.length + 1));
  const id = 'list_' + Date.now();
  ensureMusicLists();
  appData.musicLists.push({ id: id, name: name, songs: [] });
  appData.currentListId = id;
  saveData();
  renderMusicListSelect();
  renderMusicList();
  showToast('已新建');
}

function renameMusicList() {
  const l = getCurrentList();
  if (l.id === 'list_love') { showToast('心动歌单不用改名'); return; }
  const n = prompt('歌单名字', l.name || '');
  if (n === null) return;
  l.name = n.trim() || l.name;
  saveData();
  renderMusicListSelect();
}

function deleteMusicList() {
  ensureMusicLists();
  const l = getCurrentList();
  if (l.id === 'list_love') { showToast('心动歌单删不了'); return; }
  if (!confirm('删掉歌单“' + l.name + '”？里面的歌也没有了')) return;
  appData.musicLists = appData.musicLists.filter(function (x) { return x.id !== l.id; });
  if (!appData.musicLists.length) {
    appData.musicLists = [{ id: 'list_default', name: '我的歌单', songs: [] }];
  }
  appData.currentListId = appData.musicLists[0].id;
  pruneTaHeart();
  saveData();
  renderMusicListSelect();
  renderMusicList();
  showToast('已删除');
}

function collectSongIds(text) {
  const out = [];
  const seen = {};
  const re = /(\d{5,})/g;
  let m;
  while ((m = re.exec(String(text || '')))) {
    const id = m[1];
    if (seen[id]) continue;
    seen[id] = 1;
    out.push(id);
  }
  return out;
}

function addSongsByIds(ids) {
  const list = getCurrentList();
  if (!Array.isArray(list.songs)) list.songs = [];
  let added = 0;
  ids.forEach(function (id) {
    if (list.songs.some(function (s) { return s.id === id; })) return;
    list.songs.push({ id: id, name: '网易云 ' + id, artist: '', addedAt: Date.now() });
    added++;
  });
  saveData();
  renderMusicList();
  renderMusicListSelect();
  showToast(added ? ('导入 ' + added + ' 首，开始查') : '都已在歌单里');
  if (added) probeList(list, 4);
}

function importPlaylistPrompt() {
  const raw = prompt('粘贴网易云歌单链接，或直接填歌单ID\n也可以一行一个歌曲链接/歌曲ID，批量导入');
  if (!raw) return;
  const isListLink = /playlist|toplist|歌单/i.test(raw);
  if (!isListLink) {
    const quick = collectSongIds(raw);
    if (quick.length >= 2 || (quick.length === 1 && raw.indexOf('\n') >= 0)) {
      addSongsByIds(quick);
      return;
    }
  }
  const pid = parsePlaylistId(raw);
  if (!pid) { showToast('没认出歌单ID'); return; }
  showToast('正在拉歌单…');
  fetch(musicApiUrl(pid, 'playlist')).then(function (r) { return r.json(); }).then(function (arr) {
    if (arr && !Array.isArray(arr) && arr.message) {
      showToast('接口今天的额度用完了，明天再导。也可以一行贴一首歌的链接批量加');
      return;
    }
    if (!Array.isArray(arr) || arr.length === 0) { showToast('歌单是空的或抓不到'); return; }
    const list = getCurrentList();
    if (!Array.isArray(list.songs)) list.songs = [];
    let added = 0;
    arr.forEach(function (it) {
      const mm = String(it.url || '').match(/[?&]id=(\d+)/);
      const id = mm ? mm[1] : '';
      if (!id) return;
      if (list.songs.some(function (s) { return s.id === id; })) return;
      list.songs.push({
        id: id,
        name: it.name || ('网易云 ' + id),
        artist: it.artist || '',
        pic: String(it.pic || '').replace(/^http:/, 'https:')
      });
      added++;
    });
    saveData();
    renderMusicList();
    renderMusicListSelect();
    showToast('导入 ' + added + ' 首，开始查能不能播');
    probeList(list, 4);
  }).catch(function () { showToast('歌单抓不到，换个链接试试'); });
}

// 音乐面板「检查」：全部重探一遍（之前探过的也重来）
function checkMusicList() {
  const list = getCurrentList();
  if (!list || !Array.isArray(list.songs) || !list.songs.length) { showToast('这个歌单是空的'); return; }
  list.songs.forEach(function (s) { delete s.probe; });
  showToast('开始检查 ' + list.songs.length + ' 首，慢慢来');
  probeList(list, 3);
}
// 音乐面板「清✕」：把标记成放不了的删掉
function removeBadSongs() {
  const list = getCurrentList();
  if (!list || !Array.isArray(list.songs)) { showToast('歌单读不到'); return; }
  const bad = list.songs.filter(function (s) { return s && s.bad; });
  if (!bad.length) { showToast('没有标记成放不了的歌'); return; }
  if (!confirm('删掉 ' + bad.length + ' 首放不了的？删了就找不回来了')) return;
  const before = list.songs.length;
  list.songs = list.songs.filter(function (s) { return !(s && s.bad); });
  saveData();
  renderMusicList();
  renderMusicListSelect();
  showToast('删掉 ' + (before - list.songs.length) + ' 首');
}
let musicProbeToken = 0;
function probeList(list, concurrency) {
  if (!list || !Array.isArray(list.songs)) return;
  const token = ++musicProbeToken;
  const queue = list.songs.filter(function (s) { return !s.probe; });
  if (!queue.length) { showToast('都检查过了'); return; }
  let idx = 0, done = 0, bad = 0, unknown = 0;
  function next() {
    if (token !== musicProbeToken) return;
    if (idx >= queue.length) {
      if (done < queue.length) return;
      saveData();
      renderMusicList();
      renderMusicListSelect();
      showToast('检查完：' + bad + ' 首放不了' + (unknown ? ('，' + unknown + ' 首没探出来') : ''));
      return;
    }
    const s = queue[idx++];
    probeOne(s.id).then(function (r) {
      done++;
      if (r && r.ok === true) {
        s.probe = 1;
        delete s.bad;
        if (r.dur && isFinite(r.dur) && r.dur > 0) s.dur = Math.round(r.dur);
      } else if (r && r.ok === false) {
        s.probe = 1;
        s.bad = true;
        bad++;
      } else {
        unknown++;
      }
      if (done % 5 === 0 || done === queue.length) { saveData(); renderMusicList(); }
      next();
    });
  }
  for (let k = 0; k < Math.min(concurrency || 4, queue.length); k++) next();
}

function probeOne(id) {
  return new Promise(function (resolve) {
    var a = document.createElement('audio');
    var done = false;
    var dur = 0;
    var timer = setTimeout(function () { fin(null); }, 15000);
    function fin(v) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      a.onloadedmetadata = null;
      a.oncanplay = null;
      a.onerror = null;
      try { if ((!dur || !isFinite(dur)) && a.duration && isFinite(a.duration)) dur = a.duration; } catch (e) {}
      try { a.pause(); } catch (e) {}
      a.removeAttribute('src');
      if (v === null) { resolve(null); return; }
      resolve({ ok: v, dur: dur });
    }
    a.preload = 'metadata';
    a.onloadedmetadata = function () {
      try { dur = a.duration; } catch (e) { dur = 0; }
      fin(true);
    };
    a.oncanplay = function () { fin(true); };
    a.onerror = function () { fin(false); };
    a.src = musicStreamUrl(id);
  });
}


// ==================== v38.0 独立音乐 App ====================

// ==================== v38.2 音乐 App · 一起听页 ====================
var musicAppTgTarget = null;
function openMusicAppTogether() {
  const v = document.getElementById('mapTogether');
  if (!v) return;
  v.classList.add('open');
  musicAppTgTarget = null;
  const sl = document.getElementById('mapTgSongs');
  if (sl) sl.style.display = 'none';
  syncMusicAppTogether();
}
function closeMusicAppTogether() {
  const v = document.getElementById('mapTogether');
  if (v) v.classList.remove('open');
}
function musicAppTgSeek(v) {
  seekTogether(v);
  try { syncMusicAppTogetherProgress(); } catch (e) {}
}
function syncMusicAppTogetherProgress() {
  const au = document.getElementById('togetherAudio');
  const seek = document.getElementById('mapTgSeek');
  const cur = document.getElementById('mapTgCur');
  const dur = document.getElementById('mapTgDur');
  if (!au) return;
  const d = isFinite(au.duration) ? au.duration : 0;
  if (seek) seek.value = d ? Math.round((au.currentTime / d) * 1000) : 0;
  if (cur) cur.textContent = fmtTime(au.currentTime || 0);
  if (dur) dur.textContent = d ? fmtTime(d) : '--:--';
}
function syncMusicAppTogether() {
  const view = document.getElementById('mapTogether');
  if (!view || !view.classList.contains('open')) return;
  const main = document.getElementById('mapTgMain');
  const empty = document.getElementById('mapTgEmpty');
  if (togetherSession) {
    if (main) main.style.display = 'flex';
    if (empty) empty.style.display = 'none';
    const nm = document.getElementById('mapTgName');
    const ar = document.getElementById('mapTgArtist');
    if (nm) nm.textContent = togetherSession.songName || '—';
    if (ar) ar.textContent = togetherSession.artist || '';
    const me = document.getElementById('mapTgMe');
    if (me) { me.innerHTML = getAvatarHTML(getSelfAvatar(), getSelfName()); }
    const peer = document.getElementById('mapTgPeer');
    let peerName = 'TA';
    const pc = (appData.contacts || []).find(function (x) { return x.id === togetherSession.chatId; });
    if (pc) peerName = pc.name;
    if (peer) { peer.innerHTML = pc ? getAvatarHTML(pc.avatar, pc.name) : peerName.slice(0, 1); }
    const pl = document.getElementById('mapTgPeerLine');
    if (pl) pl.textContent = '和 ' + peerName + ' 一起听';
    const au = document.getElementById('togetherAudio');
    const playing = !!(au && !au.paused);
    const pb = document.getElementById('mapTgPlay');
    if (pb) pb.innerHTML = '<i class="fas fa-' + (playing ? 'pause' : 'play') + '"></i>';
    syncMusicAppTogetherProgress();
  } else {
    if (main) main.style.display = 'none';
    if (empty) empty.style.display = 'flex';
    renderMusicAppTgContacts();
  }
}
function renderMusicAppTgContacts() {
  const box = document.getElementById('mapTgContacts');
  if (!box) return;
  if (musicAppTgTarget) {
    // 在选歌
    box.innerHTML = '';
    return;
  }
  const cs = (appData.contacts || []).filter(function (c) { return !c.deleted; });
  if (!cs.length) { box.innerHTML = '<div class="map-tg-empty-s">通讯录里还没有人</div>'; return; }
  box.innerHTML = cs.map(function (c) {
    return '<button class="map-tg-contact" onclick="musicAppPickContact(\'' + c.id + '\')">' +
      getAvatarHTML(c.avatar, c.name) +
      '<span><span class="name">' + escapeHtml(c.name) + '</span><br><span class="sub">' + escapeHtml(c.liveStatus || c.status || '打个招呼') + '</span></span>' +
      '<span class="go">一起听 ›</span></button>';
  }).join('');
}
function musicAppPickContact(id) {
  const c = (appData.contacts || []).find(function (x) { return x.id === id; });
  if (!c) return;
  try { selectConversation(id, 'contact'); } catch (e) {}
  musicAppTgTarget = id;
  const songs = getCurrentSongs().filter(function (s) { return !s.bad; });
  const list = document.getElementById('mapTgSongs');
  const contacts = document.getElementById('mapTgContacts');
  if (contacts) contacts.innerHTML = '<button class="map-tg-back" onclick="musicAppTgBack()">‹ 换个人</button>';
  if (!list) return;
  list.style.display = 'flex';
  if (!songs.length) { list.innerHTML = '<div class="map-tg-empty-s" style="text-align:center;">歌单是空的，先去音乐里加歌</div>'; return; }
  list.innerHTML = '<div class="map-tg-empty-s" style="text-align:left;">给 ' + escapeHtml(c.name) + ' 挑一首</div>' + songs.map(function (s) {
    return '<button class="map-tg-song" onclick="musicAppSendInvite(\'' + s.id + '\')">' +
      '<i class="fas fa-music" style="opacity:.55;"></i>' +
      '<span><span class="nm">' + escapeHtml(tgSongName(s)) + '</span><br><span class="ar">' + escapeHtml(s.artist || '') + '</span></span>' +
    '</button>';
  }).join('');
}
function musicAppTgBack() {
  musicAppTgTarget = null;
  const list = document.getElementById('mapTgSongs');
  if (list) list.style.display = 'none';
  renderMusicAppTgContacts();
}
function musicAppSendInvite(songId) {
  if (togetherSession) { showToast('已经在一起听'); return; }
  try { sendTogetherInvite(songId); } catch (e) {}
  const list = document.getElementById('mapTgSongs');
  if (list) list.style.display = 'none';
  const contacts = document.getElementById('mapTgContacts');
  if (contacts) contacts.innerHTML = '<div class="map-tg-empty-s">邀请已发出，等 TA 回应…</div>';
  setTimeout(function () { syncMusicAppTogether(); }, 1600);
  setTimeout(function () { syncMusicAppTogether(); }, 3200);
}
function openMusicApp() {
  const el = document.getElementById('musicApp');
  if (!el) { openMusicSheet(); return; }
  try { renderMusicListSelect(); } catch (e) {}
  el.style.display = 'flex';
  requestAnimationFrame(function () { el.classList.add('open'); });
  syncMusicApp();
  renderMusicAppList();
  const fab = document.getElementById('musicFab');
  if (fab) fab.style.display = 'none';
}
function closeMusicApp() {
  const el = document.getElementById('musicApp');
  if (!el) return;
  el.classList.remove('open');
  const list = document.getElementById('mapList');
  if (list) list.classList.remove('open');
  setTimeout(function () { if (!el.classList.contains('open')) el.style.display = 'none'; }, 300);
  if (!appData.settings.musicFabHidden && appData.settings.desktopMode === false) {
    const fab = document.getElementById('musicFab');
    if (fab) fab.style.display = 'flex';
  }
}
function findCurrentMusic() {
  let m = null;
  const id = appData.currentMusicId;
  (appData.musicLists || []).forEach(function (l) {
    (l.songs || []).forEach(function (s) { if (s.id === id) m = s; });
  });
  return m;
}
function syncMusicAppProgress() {
  const au = document.getElementById('musicAudio');
  const seek = document.getElementById('mapSeek');
  const cur = document.getElementById('mapCur');
  const dur = document.getElementById('mapDur');
  if (!au) { if (seek) seek.value = 0; if (cur) cur.textContent = '0:00'; if (dur) dur.textContent = '0:00'; return; }
  const d = au.duration || 0;
  if (seek) seek.value = d ? Math.round((au.currentTime / d) * 1000) : 0;
  if (cur) cur.textContent = fmtTime(au.currentTime);
  if (dur) dur.textContent = fmtTime(d);
}
function syncMusicApp() {
  try { if (typeof syncMusicAppTogether === 'function') syncMusicAppTogether(); } catch (e) {}
  const el = document.getElementById('musicApp');
  if (!el || el.style.display === 'none') { syncMusicAppProgress(); return; }
  const m = findCurrentMusic();
  const title = document.getElementById('mapTitle');
  const artist = document.getElementById('mapArtist');
  const cover = document.getElementById('mapCover');
  const bg = document.getElementById('mapBg');
  if (title) title.textContent = m ? m.name : '还没选歌';
  if (artist) artist.textContent = (m && m.artist) ? m.artist : (m ? '未知歌手' : '—');
  if (cover) {
    if (m && m.pic) {
      cover.style.backgroundImage = 'url(' + m.pic + ')';
      cover.innerHTML = '';
    } else {
      cover.style.backgroundImage = (window.HS_ASSETS && HS_ASSETS.cover) ? ('url(' + HS_ASSETS.cover + ')') : 'linear-gradient(135deg,#8fb8e8,#b9a8e8)';
      cover.innerHTML = (window.HS_ASSETS && HS_ASSETS.cover) ? '' : '<i class="fas fa-music"></i>';
    }
  }
  if (bg) {
    if (m && m.pic) {
      bg.style.backgroundImage = 'url(' + m.pic + ')';
    } else {
      bg.style.backgroundImage = (window.HS_ASSETS && HS_ASSETS.cover) ? ('url(' + HS_ASSETS.cover + ')') : 'linear-gradient(160deg,#3a2b4d,#1a1a22)';
    }
  }
  const au = document.getElementById('musicAudio');
  const playing = !!(au && !au.paused);
  const icon = document.getElementById('mapPlayIcon');
  if (icon) icon.className = 'fas fa-' + (playing ? 'pause' : 'play');
  const disc = document.getElementById('mapDisc');
  if (disc) disc.classList.toggle('spin', playing);
  const mb = document.getElementById('mapModeBtn');
  if (mb) {
    const k = getMusicMode();
    mb.innerHTML = '<i class="fas ' + (k === 'one' ? 'fa-redo' : (k === 'shuffle' ? 'fa-random' : 'fa-list-ol')) + '"></i>';
    mb.title = k === 'one' ? '单曲循环' : (k === 'shuffle' ? '随机播放' : '顺序播放');
  }
  const ly = document.getElementById('mapLyric');
  if (ly) ly.textContent = m ? ('《' + m.name + '》') : '歌词暂缺';
  syncMusicAppProgress();
}
function musicAppSeek(v) {
  seekMusic(v);
  try { syncMusicAppProgress(); } catch (e) {}
}
function toggleMusicAppList() {
  const list = document.getElementById('mapList');
  if (!list) return;
  const open = list.classList.toggle('open');
  if (open) renderMusicAppList();
}
function renderMusicAppList() {
  const body = document.getElementById('mapListBody');
  if (!body) return;
  const songs = getCurrentSongs();
  if (!songs.length) {
    body.innerHTML = '<div class="mapp-empty">这个歌单还是空的，去“管理歌单”里加几首</div>';
    return;
  }
  body.innerHTML = songs.map(function (s, i) {
    const on = s.id === appData.currentMusicId;
    return '<div class="mapp-row' + (on ? ' on' : '') + '" onclick="musicAppPlayIdx(' + i + ')">' +
      '<div class="idx">' + (on ? '<i class="fas fa-volume-up"></i>' : (i + 1)) + '</div>' +
      '<div class="info"><div class="nm">' + escapeHtml(s.name || '未命名') + (s.bad ? ' · 失效' : '') + '</div>' +
      '<div class="ar">' + escapeHtml(s.artist || '未知歌手') + '</div></div>' +
      '<div class="dur">' + (s.dur ? fmtTime(s.dur) : '') + '</div>' +
    '</div>';
  }).join('');
}
function musicAppPlayIdx(i) {
  const songs = getCurrentSongs();
  if (!songs[i]) return;
  playMusic(songs[i].id);
  syncMusicApp();
  renderMusicAppList();
}
function musicAppLike() {
  const h = document.getElementById('mapHeart');
  if (!h) return;
  const liked = h.classList.toggle('liked');
  h.className = (liked ? 'fas' : 'far') + ' fa-heart' + (liked ? ' liked' : '');
  showToast(liked ? '已喜欢' : '取消喜欢');
}
function openMusicSheet() {
  const panel = document.getElementById('musicPanel');
  const mask = document.getElementById('musicMask');
  if (!panel) return;
  try { renderMusicListSelect(); renderMusicList(); } catch (e) { console.error('音乐列表渲染失败', e); }
  try { setMusicModeIcon(); } catch (e) {}
  const curAu = document.getElementById('musicAudio');
  setMusicPlayIcon(!!curAu && !curAu.paused);
  window.__musicOpenAt = Date.now();
  if (mask) mask.style.display = 'block';
  panel.style.transform = 'translate(-50%,0)';
  const fab = document.getElementById('musicFab');
  if (fab) fab.style.display = 'none';
}

function closeMusicSheet() {
  const panel = document.getElementById('musicPanel');
  const mask = document.getElementById('musicMask');
  if (panel) panel.style.transform = 'translate(-50%,105%)';
  if (mask) setTimeout(function () { mask.style.display = 'none'; }, 320);
  if (!appData.settings.musicFabHidden && appData.settings.desktopMode === false) {
    const fab = document.getElementById('musicFab');
    if (fab) fab.style.display = 'flex';
  }
}

function toggleMusicPanel() {
  const mask = document.getElementById('musicMask');
  if (mask && mask.style.display === 'block') closeMusicSheet();
  else openMusicSheet();
}
// v35.1：面板刚打开那一下，别被同一次点击的 mask 事件顺手关掉
function closeMusicSheetGuarded() {
  if (Date.now() - (window.__musicOpenAt || 0) < 320) return;
  closeMusicSheet();
}

function addMusicFromInput() {
  const el = document.getElementById('musicInput');
  if (!el) return;
  const raw = (el.value || '').trim();
  if (!raw) return;
  const id = parseNeteaseId(raw);
  if (!id) { showToast('没认出歌曲ID，复制带 id= 的链接'); return; }
  let name = '';
  const quoted = raw.match(/《([^》]+)》/);
  if (quoted) name = quoted[1].trim();
  const songs = getCurrentSongs();
  if (!songs.some(function (s) { return s.id === id; })) {
    songs.unshift({ id: id, name: name || ('网易云 ' + id), artist: '', addedAt: Date.now() });
  }
  el.value = '';
  saveData();
  renderMusicListSelect();
  playMusic(id);
  fetchMusicInfo(id);
}

function fetchMusicInfo(id) {
  fetch(musicApiUrl(id, 'song')).then(function (r) { return r.json(); }).then(function (list) {
    const info = Array.isArray(list) ? list[0] : list;
    if (!info || !info.name) return;
    let found = null;
    (appData.musicLists || []).forEach(function (l) {
      (l.songs || []).forEach(function (s) { if (s.id === id) found = s; });
    });
    if (!found) return;
    found.name = info.name;
    found.artist = info.artist || '';
    if (info.pic) found.pic = String(info.pic).replace(/^http:/, 'https:');
    saveData();
    renderMusicList();
    if (appData.currentMusicId === id) updateMusicHero();
  }).catch(function () {});
}

function updateMusicHero() {
  const id = appData.currentMusicId;
  let m = null;
  (appData.musicLists || []).forEach(function (l) {
    (l.songs || []).forEach(function (s) { if (s.id === id) m = s; });
  });
  const titleEl = document.getElementById('musicTitle');
  const artistEl = document.getElementById('musicArtist');
  const cover = document.getElementById('musicCover');
  if (titleEl) titleEl.textContent = m ? m.name : '还没选歌';
  if (artistEl) artistEl.textContent = (m && m.artist) ? m.artist : (m ? '未知歌手' : '贴个链接开始');
  if (cover) {
    if (m && m.pic) {
      cover.style.backgroundImage = 'url(' + m.pic + ')';
      cover.innerHTML = '';
    } else {
      cover.style.backgroundImage = 'linear-gradient(135deg,#8fb8e8,#b9a8e8)';
      cover.innerHTML = '<i class="fas fa-music"></i>';
    }
  }
  try { updateMediaSession(); } catch (e) {}
}
var mediaSessionBound = false;
function updateMediaSession() {
  if (!('mediaSession' in navigator)) return;
  if (!mediaSessionBound) {
    mediaSessionBound = true;
    try {
      navigator.mediaSession.setActionHandler('play', function () { toggleMusicPlay(); });
      navigator.mediaSession.setActionHandler('pause', function () { toggleMusicPlay(); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { musicPrev(); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { musicNext(); });
    } catch (e) {}
  }
  var m = null;
  try { m = findCurrentMusic(); } catch (e) {}
  var au = document.getElementById('musicAudio');
  var playing = !!(au && !au.paused);
  if (!m) {
    try { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = 'none'; } catch (e) {}
    document.title = 'Vislta';
    return;
  }
  try {
    if (window.MediaMetadata) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: m.name || '未知歌曲',
        artist: m.artist || '',
        album: 'Vislta',
        artwork: m.pic ? [{ src: m.pic, sizes: '512x512', type: 'image/jpeg' }] : []
      });
    }
    navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
  } catch (e) {}
  document.title = (playing ? '▶ ' : '') + (m.name || '音乐') + ' · Vislta';
}

function setMusicPlayIcon(playing) {
  const btn = document.getElementById('musicPlayBtn');
  if (btn) btn.innerHTML = '<i class="fas fa-' + (playing ? 'pause' : 'play') + '"></i>';
  const hmp = document.getElementById('hsMiniPlay');
  if (hmp) hmp.className = 'fas fa-' + (playing ? 'pause' : 'play');
  try { if (typeof syncMusicApp === 'function') syncMusicApp(); } catch (e) {}
  try { updateMediaSession(); } catch (e) {}
}

function updateMusicProgress() {
  try { if (typeof syncMusicAppProgress === 'function') syncMusicAppProgress(); } catch (e) {}
  const au = document.getElementById('musicAudio');
  const seek = document.getElementById('musicSeek');
  const cur = document.getElementById('musicCur');
  const dur = document.getElementById('musicDur');
  if (!au) return;
  const d = au.duration || 0;
  if (seek) seek.value = d ? Math.round((au.currentTime / d) * 1000) : 0;
  if (cur) cur.textContent = fmtTime(au.currentTime);
  if (dur) dur.textContent = fmtTime(d);
}

function seekMusic(v) {
  const au = document.getElementById('musicAudio');
  if (!au || !au.duration) return;
  au.currentTime = (v / 1000) * au.duration;
}

function pauseTogetherForSoloMusic() {
  const au = document.getElementById('togetherAudio');
  if (au && !au.paused) { au.pause(); setTgPlayIcon(false); }
  if (togetherSession) {
    const note = document.getElementById('tgNote');
    if (note) note.textContent = '自己在听歌，一起听先停了';
  }
}
function stopSoloMusicForTogether() {
  const au = document.getElementById('musicAudio');
  if (au && !au.paused) { au.pause(); setMusicPlayIcon(false); }
}
function playMusic(id) {
  const box = document.getElementById('musicPlayerBox');
  if (!box || !id) return;
  appData.currentMusicId = id;
  pauseTogetherForSoloMusic();
  updateMusicHero();
  box.innerHTML = '<audio id="musicAudio" preload="none" src="' + musicStreamUrl(id) + '"></audio>';
  const au = document.getElementById('musicAudio');
  if (au) {
    au.addEventListener('timeupdate', updateMusicProgress);
    au.addEventListener('loadedmetadata', function () {
      updateMusicProgress();
      if (!isCur()) return;
      try {
        if (au.duration && isFinite(au.duration) && au.duration > 0) {
          var s0 = null;
          getCurrentSongs().forEach(function (x) { if (x.id === id) s0 = x; });
          var d0 = Math.round(au.duration);
          if (s0 && s0.dur !== d0) { s0.dur = d0; saveData(); renderMusicList(); }
        }
      } catch (e) {}
    });
    const isCur = function () { return document.getElementById('musicAudio') === au; };
    au.addEventListener('play', function () { if (isCur()) setMusicPlayIcon(true); });
    au.addEventListener('playing', function () { if (isCur()) setMusicPlayIcon(true); });
    au.addEventListener('pause', function () { if (isCur()) setMusicPlayIcon(false); });
    au.addEventListener('ended', function () {
      if (!isCur()) return;
      if (getMusicMode() === 'one') {
        try { au.currentTime = 0; } catch (e) {}
        var pp = au.play();
        if (pp && pp.catch) pp.catch(function () {});
        setMusicPlayIcon(true);
        return;
      }
      musicNext();
    });
    au.addEventListener('error', function () {
      if (!au.dataset.triedBackup) {
        au.dataset.triedBackup = '1';
        au.src = musicStreamUrl(id, true);
        const p2 = au.play();
        if (p2 && p2.catch) p2.catch(function () {});
        return;
      }
      setMusicPlayIcon(false);
      const songs = getCurrentSongs();
      const s = songs.find(function (x) { return x.id === id; });
      if (s) { s.bad = true; saveData(); renderMusicList(); }
      showToast('这首放不了，可能下架了');
    });
    const pr = au.play();
    if (pr && pr.catch) pr.catch(function () { if (isCur()) setMusicPlayIcon(false); });
    setMusicPlayIcon(true);
  }
  saveData();
  renderMusicList();
}

function toggleMusicPlay() {
  const au = document.getElementById('musicAudio');
  if (!au) { if (appData.currentMusicId) playMusic(appData.currentMusicId); return; }
  if (au.paused) {
    pauseTogetherForSoloMusic();
    const pr = au.play();
    if (pr && pr.catch) pr.catch(function () {});
  } else {
    au.pause();
  }
  setMusicPlayIcon(!au.paused);
}

var musicSleepTimer = null, musicSleepUntil = 0;
function updateMusicSleepIcon() {
  var ic = document.getElementById('mapSleepIcon');
  if (ic) ic.className = 'fas fa-clock' + (musicSleepTimer ? ' sleep-on' : '');
}
function clearMusicSleep() {
  if (musicSleepTimer) clearTimeout(musicSleepTimer);
  musicSleepTimer = null; musicSleepUntil = 0;
  updateMusicSleepIcon();
}
function setMusicSleep(min) {
  clearMusicSleep();
  if (!min) { showToast('已关闭音乐定时'); return; }
  musicSleepUntil = Date.now() + min * 60000;
  musicSleepTimer = setTimeout(function () {
    var au = document.getElementById('musicAudio');
    if (au && !au.paused) au.pause();
    try { setMusicPlayIcon(false); syncMusicApp(); } catch (e) {}
    musicSleepTimer = null; musicSleepUntil = 0; updateMusicSleepIcon();
    showToast('定时到了，音乐已停');
  }, min * 60000);
  updateMusicSleepIcon();
  showToast(min + ' 分钟后自动停');
}
function openMusicSleepModal() {
  var left = musicSleepUntil ? Math.max(1, Math.ceil((musicSleepUntil - Date.now()) / 60000)) : 0;
  var body = '<div class="pt-note" style="text-align:center;margin-bottom:12px;">' +
    (left ? ('还有约 ' + left + ' 分钟自动停') : '现在没有定时') + '</div>' +
    '<div class="pt-chips" style="justify-content:center;">' +
    '<button class="pt-chip" onclick="setMusicSleep(15);closeModal(window.currentModalId)">15 分钟</button>' +
    '<button class="pt-chip" onclick="setMusicSleep(30);closeModal(window.currentModalId)">30 分钟</button>' +
    '<button class="pt-chip" onclick="setMusicSleep(60);closeModal(window.currentModalId)">60 分钟</button>' +
    '</div>';
  window.currentModalId = showModal('音乐定时关闭', body, '<button class="btn btn-secondary" onclick="clearMusicSleep();closeModal(window.currentModalId)">取消定时</button>');
}

function musicStep(delta) {
  const list = getCurrentSongs();
  if (!list.length) return;
  let i = list.findIndex(function (m) { return m.id === appData.currentMusicId; });
  if (i < 0) i = 0;
  let n = 0;
  do {
    i = (i + delta + list.length) % list.length;
    n++;
  } while (list[i].bad && n < list.length);
  playMusic(list[i].id);
}

function musicPrev() {
  if (getMusicMode() === 'shuffle' && shuffleHistory.length) {
    playMusic(shuffleHistory.pop());
    return;
  }
  musicStep(-1);
}
function musicNext() {
  if (getMusicMode() === 'shuffle') { playRandomSong(); return; }
  musicStep(1);
}

function renameMusic(id) {
  let m = null;
  getCurrentSongs().forEach(function (s) { if (s.id === id) m = s; });
  if (!m) return;
  const v = prompt('歌名', m.name || '');
  if (v === null) return;
  m.name = v.trim() || m.name;
  saveData();
  renderMusicList();
  if (appData.currentMusicId === id) updateMusicHero();
}

function removeMusic(index) {
  const songs = getCurrentSongs();
  songs.splice(index, 1);
  pruneTaHeart();
  saveData();
  renderMusicList();
  renderMusicListSelect();
  showToast('已删除');
}

function renderMusicList() {
  const list = document.getElementById('musicList');
  if (!list) return;
  const songs = getCurrentSongs();
  const isLoveList = appData.currentListId === 'list_love';
  ensureMusicBatchBar(list);
  if (!songs.length) {
    musicSel = {};
    list.innerHTML = '<div style="font-size:12px;color:var(--text-tertiary);padding:8px 0;">' + (isLoveList ? '还没点过心。点歌后面的 ♡，它就进来了。' : '这个歌单还空着。上面贴链接，或者点“导入”') + '</div>';
    updateMusicBatchBar();
    return;
  }
  list.innerHTML = songs.map(function (m, i) {
    const active = m.id === appData.currentMusicId;
    const color = active ? 'color:var(--accent-color,#3a7bd5);font-weight:600;' : (m.bad ? 'color:var(--text-tertiary);text-decoration:line-through;' : '');
    const label = (m.bad ? '✕ ' : '') + m.name + (m.artist ? ' - ' + m.artist : '');
    const loved = isLoved(m.id);
    const cb = musicDeleteMode ? ('<input type="checkbox" style="flex:0 0 auto;width:15px;height:15px;margin:0;accent-color:#4f8ef7;"' + (musicSel[m.id] ? ' checked' : '') + ' onchange="toggleMusicSel(\'' + m.id + '\', this.checked)">') : '';
    return '<div style="display:flex;align-items:center;gap:6px;padding:8px 0;border-top:1px solid var(--border-color);">'
      + cb
      + '<span style="flex:0 0 auto;font-size:16px;line-height:1;padding:0 2px;cursor:pointer;color:' + (loved ? '#e8456a' : 'var(--text-tertiary)') + ';" onclick="toggleLove(\'' + m.id + '\')" title="心动">' + (loved ? '♥' : '♡') + '</span>'
      + '<span style="flex:1;min-width:0;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' + color + '" onclick="playMusic(\'' + m.id + '\')">' + escapeHtml(label) + '</span>'
      + '<span style="flex:0 0 auto;font-size:11px;color:var(--text-tertiary);">' + fmtDur(m.dur) + '</span>'
      + (isLoveList ? '' : '<button class="btn btn-secondary" style="padding:3px 8px;font-size:11px;" onclick="renameMusic(\'' + m.id + '\')">名</button>')
      + '<button class="btn btn-danger" style="padding:3px 8px;font-size:11px;" onclick="removeMusic(' + i + ')">删</button>'
      + '</div>';
  }).join('');
  updateMusicBatchBar();
}

function initMusicFab() {
  const fab = document.getElementById('musicFab');
  if (!fab) return;
  // v34.5：applyTheme 会被反复调用，这里必须幂等。否则每次切主题都会再绑一套监听，
  // 点一下等于连点好几次，面板开了又关，看起来就是“点不开”。
  if (fab.dataset.fabInited === '1') return;
  fab.dataset.fabInited = '1';
  if (appData.settings.musicFabHidden) fab.style.display = 'none';
  const pos = appData.settings.musicFabPos;
  if (pos && typeof pos.x === 'number' && typeof pos.y === 'number') {
    const w = 38, h = 38;
    const x = Math.max(4, Math.min(window.innerWidth - w - 4, pos.x));
    const y = Math.max(4, Math.min(window.innerHeight - h - 4, pos.y));
    fab.style.left = x + 'px';
    fab.style.top = y + 'px';
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
  }
  let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false, moved = false, lastDragEnd = 0, lastToggleAt = 0, pressToggled = false, pressOpenTimer = null;
  // v33.4：手指点一下会抖，阈值放宽；拖完不留后遗症
  let justDragged = false;
  fab.addEventListener('pointerdown', function (e) {
    if (e.button && e.button !== 0) return;
    const r = fab.getBoundingClientRect();
    sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
    moved = false; dragging = true; justDragged = false;
    try { fab.setPointerCapture(e.pointerId); } catch (err) {}
    // v35.1：按下 90ms 内没动就开，不等松手；一动就是拖动，定时器会取消
    pressToggled = false;
    if (pressOpenTimer) { clearTimeout(pressOpenTimer); pressOpenTimer = null; }
    pressOpenTimer = setTimeout(function () {
      pressOpenTimer = null;
      if (!dragging || moved || pressToggled) return;
      pressToggled = true;
      lastToggleAt = Date.now();
      toggleMusicPanel();
    }, 90);
  });
  fab.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && pressOpenTimer && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) { clearTimeout(pressOpenTimer); pressOpenTimer = null; }
    if (!moved && Math.abs(dx) < 14 && Math.abs(dy) < 14) return;
    moved = true;
    if (pressOpenTimer) { clearTimeout(pressOpenTimer); pressOpenTimer = null; }
    const w = fab.offsetWidth || 38, h = fab.offsetHeight || 38;
    const x = Math.max(4, Math.min(window.innerWidth - w - 4, ox + dx));
    const y = Math.max(4, Math.min(window.innerHeight - h - 4, oy + dy));
    fab.style.left = x + 'px';
    fab.style.top = y + 'px';
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
  });
  fab.addEventListener('pointerup', function () {
    if (!dragging) return;
    dragging = false;
    if (moved) {
      const r = fab.getBoundingClientRect();
      appData.settings.musicFabPos = { x: Math.round(r.left), y: Math.round(r.top) };
      lastDragEnd = Date.now();
      justDragged = true;
      setTimeout(function () { justDragged = false; }, 350);
      saveData();
    } else {
      // v35.1：没拖动 = 点了一下，立刻开（拖动的定时器已经被取消）
      if (pressOpenTimer) { clearTimeout(pressOpenTimer); pressOpenTimer = null; }
      if (!pressToggled && Date.now() - lastToggleAt >= 400) {
        pressToggled = true;
        lastToggleAt = Date.now();
        toggleMusicPanel();
      }
    }
  });
  fab.addEventListener('pointercancel', function () {
    dragging = false;
    if (pressOpenTimer) { clearTimeout(pressOpenTimer); pressOpenTimer = null; }
  });
  fab.addEventListener('click', function (e) {
    // v35.1：pointerdown 已经开过了，这次 click 只吞掉
    if (pressToggled) { pressToggled = false; e.preventDefault(); e.stopPropagation(); return; }
    // 刚拖过就吞掉这次点击；平时点一下立刻开
    if (justDragged) { justDragged = false; e.preventDefault(); e.stopPropagation(); return; }
    if (Date.now() - lastToggleAt < 400) { e.preventDefault(); e.stopPropagation(); return; }
    lastToggleAt = Date.now();
    toggleMusicPanel();
  });
}

function hideMusicFab() {
  const fab = document.getElementById('musicFab');
  if (!fab) return;
  if (!confirm('隐藏这个按钮？以后在 设置-数据备份 里点“显示音乐按钮”就能找回来')) return;
  fab.style.display = 'none';
  appData.settings.musicFabHidden = true;
  saveData();
  closeMusicSheet();
  showToast('已隐藏');
}

function showMusicFab() {
  const fab = document.getElementById('musicFab');
  if (fab) fab.style.display = 'flex';
  appData.settings.musicFabHidden = false;
  saveData();
  showToast('已显示');
}

function resetMusicFabPos() {
  const fab = document.getElementById('musicFab');
  if (!fab) return;
  fab.style.left = '';
  fab.style.top = '';
  fab.style.right = '12px';
  fab.style.bottom = '84px';
  appData.settings.musicFabPos = null;
  saveData();
  showToast('位置已复位');
}


function applyThemeColorMeta() {
  const m = document.querySelector('meta[name="theme-color"]');
  if (!m) return;
  m.setAttribute('content', appData.settings.darkMode ? '#111418' : '#ffffff');
}

function toggleFullscreen() {
  const el = document.documentElement;
  const isFs = document.fullscreenElement || document.webkitFullscreenElement;
  if (!isFs) {
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req) { showToast('这个浏览器不支持，加到主屏试试'); return; }
    try {
      const pr = req.call(el);
      if (pr && pr.catch) pr.catch(function () { showToast('没成功，可能被浏览器拦了'); });
    } catch (e) { showToast('没成功'); }
  } else {
    const ex = document.exitFullscreen || document.webkitExitFullscreen;
    if (ex) { try { ex.call(document); } catch (e) {} }
  }
}

function updateFullscreenState() {
  const el = document.getElementById('fullscreenState');
  if (!el) return;
  const on = !!(document.fullscreenElement || document.webkitFullscreenElement);
  el.textContent = on ? '开' : '关';
  const item = el.closest ? el.closest('.setting-item') : null;
  if (item) {
    const icon = item.querySelector('.setting-icon i');
    if (icon) icon.className = 'fas fa-' + (on ? 'compress' : 'expand');
  }
}

document.addEventListener('fullscreenchange', updateFullscreenState);
document.addEventListener('webkitfullscreenchange', updateFullscreenState);

function bytesOf(v) {
  try { return new Blob([typeof v === 'string' ? v : JSON.stringify(v)]).size; } catch (e) { return 0; }
}
function computeStorageParts() {
  const isImg = v => (typeof v === 'string' && v.slice(0, 5) === 'data:');
  let imgBytes = 0, chatImgBytes = 0, momentImgBytes = 0;
  const add = v => { if (isImg(v)) imgBytes += bytesOf(v); };
  (appData.contacts || []).forEach(c => add(c.avatar));
  (appData.groups || []).forEach(g => add(g.avatar));
  if (appData.myProfile) add(appData.myProfile.avatar);

  const records = appData.chatRecords || {};
  Object.keys(records).forEach(k => {
    (records[k] || []).forEach(m => {
      if (m.content && isImg(m.content)) { chatImgBytes += bytesOf(m.content); imgBytes += bytesOf(m.content); }
    });
  });
  (appData.moments || []).forEach(m => {
    (m.images || []).forEach(img => {
      if (isImg(img)) { momentImgBytes += bytesOf(img); imgBytes += bytesOf(img); }
    });
    (m.comments || []).forEach(cm => {
      if (cm.img && isImg(cm.img)) { momentImgBytes += bytesOf(cm.img); imgBytes += bytesOf(cm.img); }
    });
  });

  const chatTotal = bytesOf(records);
  const momentTotal = bytesOf(appData.moments || []);
  const wordTotal = bytesOf({ a: appData.wordGroups || [], b: appData.wordLibrary || [], c: appData.wordRules || [] });
  const letterTotal = bytesOf(appData.letters || []);
  const allTotal = bytesOf(appData);
  const rest = Math.max(0, allTotal - chatTotal - momentTotal - wordTotal - letterTotal);
  return [
    { label: '图片（头像 / 聊天图 / 朋友圈图）', bytes: imgBytes },
    { label: '聊天记录', bytes: Math.max(0, chatTotal - chatImgBytes) },
    { label: '朋友圈', bytes: Math.max(0, momentTotal - momentImgBytes) },
    { label: '词条库', bytes: wordTotal },
    { label: '信件', bytes: letterTotal },
    { label: '其他（设置 / 问卷 / 规则）', bytes: rest },
    { label: '合计（应用数据）', bytes: allTotal, strong: true }
  ];
}
function fmtBytes(n) {
  if (!n) return '0 KB';
  if (n > 1024 * 1024) return (n / 1024 / 1024).toFixed(2) + ' MB';
  return (n / 1024).toFixed(1) + ' KB';
}
// ===== 图片瘦身：把聊天图、朋友圈图重压一遍 =====
function compressOneImage(src, maxSide, quality) {
  return new Promise(function (res) {
    const img = new Image();
    img.onload = function () {
      try {
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (!w || !h) return res(null);
        const scale = Math.min(1, maxSide / Math.max(w, h));
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));
        const cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        const ctx = cv.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        res(cv.toDataURL('image/jpeg', quality));
      } catch (e) { res(null); }
    };
    img.onerror = function () { res(null); };
    img.src = src;
  });
}
function compressStoredImages() {
  const targets = [];
  const records = appData.chatRecords || {};
  Object.keys(records).forEach(function (k) {
    (records[k] || []).forEach(function (m) {
      if (m && m.type === 'image' && typeof m.content === 'string' &&
          m.content.indexOf('data:') === 0 && m.content.length > 120000) {
        targets.push({ holder: m, key: 'content', src: m.content });
      }
    });
  });
  (appData.moments || []).forEach(function (mo) {
    (mo.images || []).forEach(function (src, i) {
      if (typeof src === 'string' && src.indexOf('data:') === 0 && src.length > 120000) {
        targets.push({ holder: mo.images, key: i, src: src });
      }
    });
  });
  if (targets.length === 0) {
    showToast('没有特别大的图，不用压');
    return;
  }
  showToast('开始压 ' + targets.length + ' 张，别关掉');
  let before = 0, after = 0, done = 0, i = 0;
  const step = function () {
    if (i >= targets.length) {
      flushSaveData();
      showToast('压了 ' + done + ' 张，省下 ' + fmtBytes(Math.max(0, before - after)));
      setTimeout(function () { callStorageAllFiles(); }, 700);
      return;
    }
    const t = targets[i++];
    before += t.src.length;
    compressOneImage(t.src, 720, 0.62).then(function (out) {
      if (out && out.length < t.src.length) {
        t.holder[t.key] = out;
        after += out.length;
        done++;
      } else {
        after += t.src.length;
      }
      step();
    }).catch(function () {
      after += t.src.length;
      step();
    });
  };
  step();
}
function callStorageAllFiles() {
  try { showStorageUsage(); } catch (e) {}
}
function showStorageUsage() {
  flushSaveData();
  const parts = computeStorageParts();
  const total = parts[parts.length - 1].bytes || 1;
  const body = `
    <div class="storage-list">
      ${parts.map(p => `
        <div class="storage-row${p.strong ? ' strong' : ''}">
          <span class="st-label">${p.label}</span>
          <span class="st-value">${fmtBytes(p.bytes)}</span>
        </div>
        ${p.strong ? '' : `<div class="storage-bar"><i style="width:${Math.min(100, (p.bytes / total) * 100).toFixed(1)}%"></i></div>`}
      `).join('')}
    </div>
    <div class="storage-quota" id="storageQuotaLine">容量：计算中…</div>
  `;
  const footer = `<button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>
    <button class="btn btn-primary" onclick="compressStoredImages()">压缩大图</button>`;
  window.currentModalId = showModal('存储占用', body, footer);
  if (navigator.storage && navigator.storage.estimate) {
    navigator.storage.estimate().then(function (est) {
      const line = document.getElementById('storageQuotaLine');
      if (!line) return;
      const used = est.usage || total;
      const quota = est.quota || 0;
      line.textContent = quota
        ? '设备已用 ' + fmtBytes(used) + ' / 剩余 ' + fmtBytes(Math.max(0, quota - used)) + '（含缓存，不只是数据）'
        : '已用 ' + fmtBytes(used);
    }).catch(function () {});
  }
}
// 【继续】按钮：对方立即主动发言（可连续点击）
function triggerContinue() {
  if (!appData.currentChatId) {
    showToast('请先选择一个会话');
    return;
  }
  const targetType = appData.currentChatType;
  const targetId = appData.currentChatId;
  const { replyCountMin, replyCountMax, wordsPerMessage } = appData.settings;

  // 已读不回：点击说话按钮时对方也可能按概率不回复
  const convSet = getConvSettings(targetType, targetId);
  const rnc = convSet.readNoReplyChance !== undefined ? convSet.readNoReplyChance : 50;
  if (targetType !== 'group' && convSet.readNoReply && Math.random() * 100 < rnc) {
    showTypingIndicator(targetType, targetId);
    setTimeout(() => {
      hideTypingIndicator();
      showToast('对方已读，但不想回复');
    }, randomInt(800, 1600));
    return;
  }

  showTypingIndicator(targetType, targetId);
  setTimeout(() => {
    hideTypingIndicator();
    generateReply(targetType, targetId, replyCountMin, replyCountMax, wordsPerMessage);
  }, randomInt(600, 1200));
}

// ==================== 定时主动消息 ====================
let timedMsgTimer = null;

function stopTimedMsgTimer() {
  if (timedMsgTimer) {
    clearTimeout(timedMsgTimer);
    timedMsgTimer = null;
  }
}

function restartTimedMsgTimer() {
  stopTimedMsgTimer();
  if (!appData.currentChatId) return;
  
  const convSet = getConvSettings(appData.currentChatType, appData.currentChatId);
  if (!convSet.timedEnabled) return;
  
  let interval = convSet.timedInterval || appData.settings.timedMsgInterval || 30;
  interval = Math.max(1, Math.min(180, interval));
  
  scheduleNextTimedMsg(interval);
}

function scheduleNextTimedMsg(intervalMinutes) {
  const targetType = appData.currentChatType;
  const targetId = appData.currentChatId;
  if (!targetId) return;
  
  // 在设定分钟数内随机一个时机触发（轻量化：只用一个 setTimeout，触发后重新调度）
  const randomMinutes = randomInt(1, Math.max(1, Math.round(intervalMinutes)));
  timedMsgTimer = setTimeout(() => {
    // 会话仍存在才发送
    const exists = targetType === 'group'
      ? appData.groups.some(g => g.id === targetId)
      : appData.contacts.some(c => c.id === targetId);
    if (exists) {
      const { wordsPerMessage } = appData.settings;
      generateReply(targetType, targetId, 1, 2, wordsPerMessage);
    }
    // 继续下一轮（若该会话的定时开关仍开启且仍是当前会话），每轮重新随机时机
    const convSet = getConvSettings(targetType, targetId);
    if (convSet.timedEnabled && appData.currentChatId === targetId && appData.currentChatType === targetType) {
      scheduleNextTimedMsg(intervalMinutes);
    }
  }, randomMinutes * 60 * 1000);
}

// 刷新设置面板中"当前会话"相关配置显示
function refreshConvSettingsUI() {
  const readToggle = document.getElementById('readNoReplyToggle');
  const readDesc = document.getElementById('readNoReplyDesc');
  const timedToggle = document.getElementById('timedMsgToggle');
  const timedInput = document.getElementById('timedMsgInterval');
  const timedDesc = document.getElementById('timedMsgDesc');
  const surveyToggle = document.getElementById('surveyAutoToggle');
  const surveyDesc = document.getElementById('surveyAutoDesc');
  
  if (!appData.currentChatId) {
    if (readDesc) readDesc.textContent = '对方可能已读但不回复（按联系人独立记录）';
    if (timedDesc) timedDesc.textContent = '范围 1 ~ 180，当前会话独立配置';
    if (surveyDesc) surveyDesc.textContent = '开启后对方会在完全随机的时机主动发问卷，时机不受我方控制（按会话独立）';
    if (surveyToggle) surveyToggle.classList.remove('active');
    return;
  }
  
  const convSet = getConvSettings(appData.currentChatType, appData.currentChatId);
  const target = appData.currentChatType === 'group'
    ? appData.groups.find(g => g.id === appData.currentChatId)
    : appData.contacts.find(c => c.id === appData.currentChatId);
  const targetName = target ? target.name : '当前会话';
  
  if (readToggle) readToggle.classList.toggle('active', !!convSet.readNoReply);
  if (readDesc) readDesc.textContent = `「${targetName}」可能已读但不回复`;
  const rncInput2 = document.getElementById('readNoReplyChance');
  if (rncInput2) rncInput2.value = convSet.readNoReplyChance !== undefined ? convSet.readNoReplyChance : 50;
  const rncDesc = document.getElementById('readNoReplyChanceDesc');
  if (rncDesc) rncDesc.textContent = `0~100，当前：「${targetName}」`;
  if (timedToggle) timedToggle.classList.toggle('active', !!convSet.timedEnabled);
  if (timedInput && convSet.timedInterval) timedInput.value = convSet.timedInterval;
  if (timedDesc) timedDesc.textContent = `范围 1 ~ 180，当前：「${targetName}」`;
  if (surveyToggle) surveyToggle.classList.toggle('active', !!convSet.surveyAutoEnabled);
  if (surveyDesc) surveyDesc.textContent = convSet.surveyAutoEnabled
    ? `「${targetName}」会在随机时机主动发问卷（时机完全随机，不受控制）`
    : '开启后对方会在完全随机的时机主动发问卷，时机不受我方控制';

  // 对方作答参数回填
  const ansMin = document.getElementById('surveyAnsMinInput');
  const ansMax = document.getElementById('surveyAnsMaxInput');
  const ansExpire = document.getElementById('surveyAnsExpireInput');
  if (ansMin) ansMin.value = appData.settings.surveyAnswerMinSec;
  if (ansMax) ansMax.value = appData.settings.surveyAnswerMaxSec;
  if (ansExpire) ansExpire.value = appData.settings.surveyAnswerExpireSec;
}

// 保存"对方作答"参数（延迟范围 / 作答时限）
function setSurveyAnswerCfg() {
  const min = Math.max(1, parseInt(document.getElementById('surveyAnsMinInput')?.value) || 4);
  let max = Math.max(1, parseInt(document.getElementById('surveyAnsMaxInput')?.value) || 10);
  const expire = Math.max(0, parseInt(document.getElementById('surveyAnsExpireInput')?.value) || 0);
  if (max < min) max = min;
  appData.settings.surveyAnswerMinSec = Math.min(min, 3600);
  appData.settings.surveyAnswerMaxSec = Math.min(max, 3600);
  appData.settings.surveyAnswerExpireSec = Math.min(expire, 86400);
  saveData();
  document.getElementById('surveyAnsMinInput').value = appData.settings.surveyAnswerMinSec;
  document.getElementById('surveyAnsMaxInput').value = appData.settings.surveyAnswerMaxSec;
  document.getElementById('surveyAnsExpireInput').value = appData.settings.surveyAnswerExpireSec;
  showToast('对方作答参数已保存');
}

// ==================== 调查问卷模块 ====================
let surveyEditorData = [];

function getSurveyTemplateKey() {
  return (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
}

// 加载当前会话的问卷模板到编辑器
function loadSurveyTemplate() {
  const tpl = appData.surveyTemplates[getSurveyTemplateKey()];
  if (tpl) {
    document.getElementById('surveyTitleInput').value = tpl.title || '';
    surveyEditorData = JSON.parse(JSON.stringify(tpl.questions || []));
  } else {
    document.getElementById('surveyTitleInput').value = '';
    surveyEditorData = [];
  }
  renderSurveyEditor();
  renderSurveyLibrary();
  renderMySurveyLibrary();
}

function saveSurveyTemplate() {
  const title = document.getElementById('surveyTitleInput').value.trim();
  appData.surveyTemplates[getSurveyTemplateKey()] = {
    title,
    questions: JSON.parse(JSON.stringify(surveyEditorData))
  };
  saveData();
}

function renderSurveyEditor() {
  const list = document.getElementById('surveyEditorList');
  if (!list) return;
  
  if (surveyEditorData.length === 0) {
    list.innerHTML = '<div style="font-size:12px;color:var(--text-tertiary);padding:6px 0 10px;">尚未添加问题，点击下方"添加问题"开始编辑</div>';
    return;
  }
  
  list.innerHTML = surveyEditorData.map((q, qi) => `
    <div class="survey-editor-q" data-qtype="${q.type || 'single'}">
      <div class="q-head">
        <span style="font-size:12px;color:var(--primary);font-weight:600;flex-shrink:0;">Q${qi + 1}</span>
        <input type="text" class="input" placeholder="输入问题" value="${escapeAttr(q.text || '')}" oninput="updateSurveyQText(${qi}, this.value)">
        <select class="q-type-sel" onchange="updateSurveyQType(${qi}, this.value)">
          <option value="single" ${(!q.type || q.type === 'single') ? 'selected' : ''}>单选</option>
          <option value="multi" ${q.type === 'multi' ? 'selected' : ''}>多选</option>
          <option value="text" ${q.type === 'text' ? 'selected' : ''}>填空</option>
        </select>
        <div class="opt-del" title="删除问题" onclick="delSurveyQuestion(${qi})"><i class="fas fa-trash"></i></div>
      </div>
      ${(q.options || []).map((opt, oi) => `
        <div class="survey-opt-row">
          <span class="opt-idx">${oi + 1}</span>
          <input type="text" class="input" placeholder="选项内容" value="${escapeAttr(opt)}" oninput="updateSurveyOpt(${qi}, ${oi}, this.value)">
          <div class="opt-del" onclick="delSurveyOption(${qi}, ${oi})"><i class="fas fa-times"></i></div>
        </div>
      `).join('')}
      <button class="survey-add-btn" onclick="addSurveyOption(${qi})"><i class="fas fa-plus"></i> 添加选项</button>
    </div>
  `).join('');
}

function escapeAttr(text) {
  return String(text || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function addSurveyQuestion() {
  surveyEditorData.push({ text: '', type: 'single', options: ['', ''] });
  renderSurveyEditor();
}

function delSurveyQuestion(qi) {
  surveyEditorData.splice(qi, 1);
  renderSurveyEditor();
}

function updateSurveyQText(qi, val) { surveyEditorData[qi].text = val; }
function updateSurveyQType(qi, val) { surveyEditorData[qi].type = val; }
function updateSurveyOpt(qi, oi, val) { surveyEditorData[qi].options[oi] = val; }
function delSurveyOption(qi, oi) {
  surveyEditorData[qi].options.splice(oi, 1);
  renderSurveyEditor();
}
function addSurveyOption(qi) {
  surveyEditorData[qi].options.push('');
  renderSurveyEditor();
}

// 校验并构建可发送的问卷数据
function buildValidSurvey() {
  const title = document.getElementById('surveyTitleInput').value.trim() || '调查问卷';
  const questions = surveyEditorData
    .map(q => ({
      text: (q.text || '').trim(),
      type: q.type || 'single',
      options: (q.options || []).map(o => o.trim()).filter(o => o)
    }))
    .filter(q => q.text && (q.type === 'text' || q.options.length >= 2));
  
  if (questions.length === 0) {
    showToast('请至少完善一道题（题目+两个选项）');
    return null;
  }
  return { title, questions };
}

// 我方 → 对方发起问卷（对方延时自动作答）
// 对方延时自动作答（支持自定义延迟范围与作答时限）
function schedulePeerSurveyAnswer(targetType, targetId, myMsg, survey) {
  const min = Math.max(1, appData.settings.surveyAnswerMinSec || 4);
  const max = Math.max(min, appData.settings.surveyAnswerMaxSec || 10);
  const expireSec = Math.max(0, appData.settings.surveyAnswerExpireSec || 0);
  const delay = randomInt(min, max);

  const doAnswer = () => {
    const exists = targetType === 'group'
      ? appData.groups.some(g => g.id === targetId)
      : appData.contacts.some(c => c.id === targetId);
    if (!exists) return;
    if (myMsg.survey && myMsg.survey.expired) return; // 已超时限，不再作答
    const senderInfo = getReplySender(targetType, targetId);
    const answers = survey.questions.map(q => {
      if (q.type === 'text') {
        const cc = targetType === 'group' ? null : appData.contacts.find(x => x.id === targetId);
        const ww = cc ? pickContactWords(cc) : [];
        if (ww.length) {
          const n = randomInt(1, 3);
          const ps = [];
          for (let i = 0; i < n; i++) ps.push(randomPick(ww));
          return [ps.join('，')];
        }
        return [randomPick(['好', '还行', '不知道', '看情况', '都可以'])];
      }
      if (q.type === 'multi') {
        const shuffled = [...q.options].sort(() => Math.random() - 0.5);
        const n = randomInt(1, Math.min(2, q.options.length));
        return shuffled.slice(0, n);
      }
      return [randomPick(q.options)];
    });
    addMessageTo(targetType, targetId, {
      type: 'survey',
      content: '[问卷作答] ' + survey.title,
      sender: senderInfo.id,
      time: Date.now(),
      survey: { ...survey, answers }
    });
  };

  // 作答时限：超时未答则该问卷标记过期
  if (expireSec > 0) {
    trackManagedTimeout('surveyExpire', () => {
      if (myMsg.survey && !myMsg.survey.expired) {
        myMsg.survey.expired = true;
        saveData();
        if (isViewingChat(targetType, targetId)) renderChatMessages();
      }
    }, expireSec * 1000);
  }
  trackManagedTimeout('surveyAnswer', doAnswer, delay * 1000);
}

function sendSurveyToContact() {
  if (!appData.currentChatId) { showToast('请先选择一个会话'); return; }
  const survey = buildValidSurvey();
  if (!survey) return;
  
  saveSurveyTemplate();
  
  const targetType = appData.currentChatType;
  const targetId = appData.currentChatId;
  
  const myMsg = {
    type: 'survey',
    content: '[问卷] ' + survey.title,
    sender: getSelfId(),
    time: Date.now(),
    survey
  };
  addMessage(myMsg);

  showToast('问卷已发送，等待对方作答');
  schedulePeerSurveyAnswer(targetType, targetId, myMsg, survey);
}

// ==================== 对方问卷库（对方可自主选择发送的问卷） ====================
const SURVEY_PRESETS = [
  {
    title: '认识一下你',
    questions: [
      { text: '你平时的作息是？', type: 'single', options: ['早睡早起', '夜猫子', '看心情'] },
      { text: '周末喜欢做什么？', type: 'multi', options: ['宅家', '出门玩', '看电影', '运动', '打游戏'] },
      { text: '你更喜欢哪种聊天方式？', type: 'single', options: ['语音', '文字', '视频', '都行'] }
    ]
  },
  {
    title: '口味小调查',
    questions: [
      { text: '你能吃辣吗？', type: 'single', options: ['无辣不欢', '微辣可以', '完全不行'] },
      { text: '喜欢的饮品？', type: 'multi', options: ['奶茶', '咖啡', '果汁', '白开水', '汽水'] },
      { text: '甜党还是咸党？', type: 'single', options: ['甜党', '咸党', '都可以'] }
    ]
  },
  {
    title: '心情晴雨表',
    questions: [
      { text: '今天心情怎么样？', type: 'single', options: ['超好', '还不错', '一般般', '有点低落'] },
      { text: '什么会让你开心起来？', type: 'multi', options: ['吃好吃的', '听音乐', '买东西', '被人夸', '睡觉'] },
      { text: '想聊点什么？', type: 'single', options: ['随便聊聊', '分享趣事', '倾诉烦恼', '不想说话'] }
    ]
  },
  {
    title: '默契度测试',
    questions: [
      { text: '你觉得我是什么样的人？', type: 'single', options: ['温柔', '有趣', '靠谱', '神秘'] },
      { text: '我们的默契度打几分？', type: 'single', options: ['满分', '80分', '及格线', '不及格'] },
      { text: '想和我一起做什么？', type: 'multi', options: ['看电影', '吃饭', '旅行', '打游戏', '聊天到深夜'] }
    ]
  }
];

// 对方发问卷前的开场白台词池
const SURVEY_OPENERS = [
  '给你发个小问卷，帮我填一下嘛~',
  '刷到个有趣的问卷，你来试试！',
  '想更了解你一点，填个问卷吧？',
  '闲着也是闲着，帮我做个小调查？',
  '这个问卷只有你能答，来看看！'
];

// 我方作答后对方的反馈台词池
const SURVEY_FEEDBACKS = [
  '看完你的答案了，有点意思~',
  '原来你是这样想的啊！',
  '你的回答我都记下来了哦。',
  '感觉更了解你一点了呢。',
  '答案跟我猜的不太一样，有点意外。',
  '谢谢你的认真作答呀！'
];

// 获取当前会话的对方问卷库
function getSurveyLibrary() {
  if (!appData.currentChatId) return [];
  const key = getSurveyTemplateKey();
  if (!Array.isArray(appData.surveyLibrary[key])) appData.surveyLibrary[key] = [];
  return appData.surveyLibrary[key];
}

// 渲染对方问卷库列表（支持关键词过滤）
function renderSurveyLibrary() {
  const listEl = document.getElementById('surveyLibList');
  if (!listEl) return;
  const lib = getSurveyLibrary();
  
  if (lib.length === 0) {
    listEl.innerHTML = '<div class="survey-empty-tip">对方问卷库还是空的：可「从编辑器存入」「新建对方问卷」或「导入预设」</div>';
    return;
  }
  
  // 关键词过滤：匹配标题与题目内容
  const term = document.getElementById('surveyLibSearch')?.value?.trim().toLowerCase() || '';
  let items = lib;
  if (term) {
    items = lib.filter(item =>
      (item.title || '').toLowerCase().includes(term) ||
      (item.questions || []).some(q => (q.text || '').toLowerCase().includes(term))
    );
  }
  
  if (items.length === 0) {
    listEl.innerHTML = '<div class="survey-empty-tip">没有匹配的问卷</div>';
    return;
  }
  
  listEl.innerHTML = items.map(item => {
    const enabled = item.enabled !== false;
    const qCount = (item.questions || []).length;
    return `
      <div class="survey-lib-item ${enabled ? '' : 'disabled'}">
        <div class="survey-lib-icon"><i class="fas fa-clipboard"></i></div>
        <div class="survey-lib-info">
          <div class="survey-lib-title">${escapeHtml(item.title || '未命名问卷')}</div>
          <div class="survey-lib-meta">${qCount} 道题${enabled ? '' : ' · <span class="lib-disabled-tag">已停用，对方不会选它</span>'}</div>
        </div>
        <div class="survey-lib-actions">
          <button class="survey-lib-btn ${enabled ? 'on' : ''}" title="${enabled ? '停用' : '启用'}" onclick="toggleSurveyLibItem('${item.id}')"><i class="fas fa-toggle-${enabled ? 'on' : 'off'}"></i></button>
          <button class="survey-lib-btn" title="编辑" onclick="openSurveyLibEditor('${item.id}')"><i class="fas fa-pen"></i></button>
          <button class="survey-lib-btn" title="让对方发送这份" onclick="sendSurveyFromContact('${item.id}')"><i class="fas fa-paper-plane"></i></button>
          <button class="survey-lib-btn danger" title="删除" onclick="deleteSurveyLibItem('${item.id}')"><i class="fas fa-trash"></i></button>
        </div>
      </div>
    `;
  }).join('');
}

// ==================== 我方问卷库（我方可建立多个问卷） ====================

// 获取当前会话的我方问卷库
function getMySurveyLibrary() {
  if (!appData.currentChatId) return [];
  const key = getSurveyTemplateKey();
  if (!Array.isArray(appData.mySurveyLibrary[key])) appData.mySurveyLibrary[key] = [];
  return appData.mySurveyLibrary[key];
}

// 渲染我方问卷库列表（支持关键词过滤）
function renderMySurveyLibrary() {
  const listEl = document.getElementById('mySurveyLibList');
  if (!listEl) return;
  const lib = getMySurveyLibrary();
  
  if (lib.length === 0) {
    listEl.innerHTML = '<div class="survey-empty-tip">我方问卷库还是空的：可「从编辑器存入」「新建我方问卷」</div>';
    return;
  }
  
  const term = document.getElementById('mySurveyLibSearch')?.value?.trim().toLowerCase() || '';
  let items = lib;
  if (term) {
    items = lib.filter(item =>
      (item.title || '').toLowerCase().includes(term) ||
      (item.questions || []).some(q => (q.text || '').toLowerCase().includes(term))
    );
  }
  
  if (items.length === 0) {
    listEl.innerHTML = '<div class="survey-empty-tip">没有匹配的问卷</div>';
    return;
  }
  
  listEl.innerHTML = items.map(item => {
    const enabled = item.enabled !== false;
    const qCount = (item.questions || []).length;
    return `
      <div class="survey-lib-item ${enabled ? '' : 'disabled'}">
        <div class="survey-lib-icon"><i class="fas fa-file-alt"></i></div>
        <div class="survey-lib-info">
          <div class="survey-lib-title">${escapeHtml(item.title || '未命名问卷')}</div>
          <div class="survey-lib-meta">${qCount} 道题${enabled ? '' : ' · <span class="lib-disabled-tag">已停用</span>'}</div>
        </div>
        <div class="survey-lib-actions">
          <button class="survey-lib-btn ${enabled ? 'on' : ''}" title="${enabled ? '停用' : '启用'}" onclick="toggleMySurveyLibItem('${item.id}')"><i class="fas fa-toggle-${enabled ? 'on' : 'off'}"></i></button>
          <button class="survey-lib-btn" title="编辑" onclick="openMySurveyLibEditor('${item.id}')"><i class="fas fa-pen"></i></button>
          <button class="survey-lib-btn" title="加载到编辑器" onclick="loadMySurveyToEditor('${item.id}')"><i class="fas fa-download"></i></button>
          <button class="survey-lib-btn" title="直接发送这份" onclick="sendMySurveyById('${item.id}')"><i class="fas fa-paper-plane"></i></button>
          <button class="survey-lib-btn danger" title="删除" onclick="deleteMySurveyLibItem('${item.id}')"><i class="fas fa-trash"></i></button>
        </div>
      </div>
    `;
  }).join('');
}

// 从编辑器复制到我方问卷库
function addMySurveyFromEditor() {
  const survey = buildValidSurvey();
  if (!survey) return;
  
  getMySurveyLibrary().push({
    id: generateId(),
    title: survey.title,
    questions: survey.questions,
    enabled: true
  });
  saveSurveyTemplate();
  saveData();
  renderMySurveyLibrary();
  showToast('已存入我方问卷库');
}

// 启用/停用我方问卷库条目
function toggleMySurveyLibItem(libId) {
  const item = getMySurveyLibrary().find(i => i.id === libId);
  if (!item) return;
  item.enabled = item.enabled === false ? true : false;
  saveData();
  renderMySurveyLibrary();
}

// 删除我方问卷库条目
function deleteMySurveyLibItem(libId) {
  if (!confirm('确定从我方问卷库删除该问卷吗？')) return;
  const key = getSurveyTemplateKey();
  appData.mySurveyLibrary[key] = getMySurveyLibrary().filter(i => i.id !== libId);
  saveData();
  renderMySurveyLibrary();
  showToast('已删除');
}

// 加载我方问卷库条目到编辑器
function loadMySurveyToEditor(libId) {
  const item = getMySurveyLibrary().find(i => i.id === libId);
  if (!item) { showToast('问卷不存在'); return; }
  document.getElementById('surveyTitleInput').value = item.title || '';
  surveyEditorData = JSON.parse(JSON.stringify(item.questions || []));
  renderSurveyEditor();
  showToast('已加载到编辑器');
}

// 直接从库中发送指定问卷
function sendMySurveyById(libId) {
  if (!appData.currentChatId) { showToast('请先选择一个会话'); return; }
  const item = getMySurveyLibrary().find(i => i.id === libId);
  if (!item || !item.questions || item.questions.length === 0) {
    showToast('问卷无效');
    return;
  }
  
  const survey = { title: item.title, questions: JSON.parse(JSON.stringify(item.questions)) };
  const targetType = appData.currentChatType;
  const targetId = appData.currentChatId;
  
  const myMsg = {
    type: 'survey',
    content: '[问卷] ' + survey.title,
    sender: getSelfId(),
    time: Date.now(),
    survey
  };
  addMessage(myMsg);

  showToast('问卷已发送，等待对方作答');
  schedulePeerSurveyAnswer(targetType, targetId, myMsg, survey);
}

// 聊天工具栏问卷快捷菜单
// ==================== 设置中心快捷入口 ====================
const SETTINGS_HUB_ITEMS = [
  { id: 'themeCollapsible', icon: 'fa-palette', title: '主题设置' },
  { id: 'chatCollapsible', icon: 'fa-comments', title: '对话参数配置' },
  { id: 'timedMsgCollapsible', icon: 'fa-clock', title: '定时主动消息' },
  { id: 'surveyCollapsible', icon: 'fa-clipboard-list', title: '调查问卷' },
  { id: 'letterCollapsible', icon: 'fa-envelope', title: '信件参数' },
  { id: 'statusCollapsible', icon: 'fa-heart', title: '联系人状态' },
  { id: 'callCollapsible', icon: 'fa-phone', title: '通话设置' },
  { id: 'notifyCollapsible', icon: 'fa-bell', title: '通知设置' },
  { id: 'wordsCollapsible', icon: 'fa-book', title: '词条库管理' },
  { id: 'emojiCollapsible', icon: 'fa-smile', title: '表情管理' },
  { id: 'walletCollapsible', icon: 'fa-wallet', title: '钱包' },
  { id: 'soundCollapsible', icon: 'fa-music', title: '铃声与音效' },
  { id: 'notesCollapsible', icon: 'fa-pen-to-square', title: '记事本&待办' },
  { id: 'favoritesCollapsible', icon: 'fa-star', title: '收藏夹' },
  { id: 'advToolsCollapsible', icon: 'fa-screwdriver-wrench', title: '高级工具' },
  { id: 'backupCollapsible', icon: 'fa-database', title: '数据备份' },
  { action: 'surveyEditor', icon: 'fa-pen-to-square', title: '问卷编辑器' },
  { action: 'mySurveyLib', icon: 'fa-folder-open', title: '我的问卷库' },
  { action: 'quickSurvey', icon: 'fa-paper-plane', title: '发问卷给Ta' },
  { action: 'selfCheck', icon: 'fa-stethoscope', title: '自检' },
  { action: 'globalSearch', icon: 'fa-magnifying-glass', title: '全局搜索' },
  { action: 'funMenu', icon: 'fa-dice', title: '小互动' },
  { action: 'anniversary', icon: 'fa-calendar-days', title: '纪念日' },
  { action: 'autoBackup', icon: 'fa-cloud-arrow-up', title: '数据备份' }
];

function openChatSettingsHub() {
  const body = `
    <div class="settings-hub-grid">
      ${SETTINGS_HUB_ITEMS.map((it, i) => `
        <div class="settings-hub-item" data-hub-idx="${i}">
          <i class="fas ${it.icon}"></i><span>${it.title}</span>
        </div>`).join('')}
    </div>
    <div style="font-size:11px;color:var(--text-tertiary);margin-top:10px;text-align:center;">点面板项跳设置页；问卷三项直接打开</div>
  `;
  window.currentModalId = showModal('设置中心', body);
  const grid = document.querySelector('.modal-overlay:last-child .settings-hub-grid');
  if (grid) {
    grid.addEventListener('click', (e) => {
      const item = e.target.closest('[data-hub-idx]');
      if (!item) return;
      const it = SETTINGS_HUB_ITEMS[+item.dataset.hubIdx];
      if (!it) return;
      if (it.action) {
        closeModal(currentModalId);
        if (it.action === 'surveyEditor') { openMySurveyLibEditor(null); return; }
        if (it.action === 'mySurveyLib') { openMySurveyPicker(); return; }
        if (it.action === 'quickSurvey') { openSurveyQuickMenu(); return; }
        if (it.action === 'selfCheck') { setTimeout(runSelfCheck, 120); return; }
        if (it.action === 'globalSearch') { openGlobalSearch(); return; }
        if (it.action === 'funMenu') { openFunMenu(); return; }
        if (it.action === 'anniversary') { openAnniversaryModal(); return; }
        if (it.action === 'autoBackup') { openAutoBackupModal(); return; }
        return;
      }
      jumpToSettingsPanel(it.id);
    });
  }
}

function jumpToSettingsPanel(panelId) {
  closeModal(currentModalId);
  switchPage('settings');
  openPanelById(panelId);
}

function openSurveyQuickMenu() {
  if (!appData.currentChatId) { showToast('请先选择一个会话'); return; }
  openChatSurveyEditor(null);
}
// ==================== 聊天页内联问卷编辑器（v34.4） ====================
let chatSurveyEditData = [];
let chatSurveyEditId = null;
let chatSurveyModalId = null;

function openChatSurveyEditor(item) {
  if (!appData.currentChatId) { showToast('请先选择一个会话'); return; }
  if (chatSurveyModalId) { const old = document.getElementById(chatSurveyModalId); if (old) old.remove(); chatSurveyModalId = null; }

  chatSurveyEditId = item && item.id ? item.id : null;
  chatSurveyEditData = item
    ? JSON.parse(JSON.stringify(item.questions || []))
    : [{ text: '', type: 'single', options: ['', ''] }];

  const body = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
      <span style="font-size:12px;color:var(--text-tertiary);">写完点发送，直接进聊天</span>
      <button class="survey-add-btn" style="padding:5px 10px;font-size:12px;margin:0;" onclick="chatSurveyPickFromLib()"><i class="fas fa-folder-open"></i> 从库导入</button>
    </div>
    <div class="form-group">
      <label>问卷标题</label>
      <input type="text" class="input" id="chatSurveyTitle" value="${escapeAttr(item ? item.title || '' : '')}" placeholder="输入问卷标题">
    </div>
    <div id="chatSurveyEditList"></div>
    <button class="survey-add-btn" onclick="chatSurveyAddQ()"><i class="fas fa-plus"></i> 添加问题</button>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="chatSurveyClose()">取消</button>
    <button class="btn btn-secondary" onclick="chatSurveySaveOnly()">存库</button>
    <button class="btn btn-primary" onclick="chatSurveySend()">发送</button>
  `;
  chatSurveyModalId = showModal('编写问卷', body, footer);
  window.currentModalId = chatSurveyModalId;
  renderChatSurveyEditor();
}

function chatSurveyClose() {
  if (chatSurveyModalId) closeModal(chatSurveyModalId);
  chatSurveyModalId = null;
}

function renderChatSurveyEditor() {
  const list = document.getElementById('chatSurveyEditList');
  if (!list) return;
  if (chatSurveyEditData.length === 0) {
    list.innerHTML = '<div style="font-size:12px;color:var(--text-tertiary);padding:4px 0 10px;">还没加题目，点下面「添加问题」</div>';
    return;
  }
  list.innerHTML = chatSurveyEditData.map((q, qi) => `
    <div class="survey-editor-q" data-qtype="${q.type || 'single'}">
      <div class="q-head">
        <span style="font-size:12px;color:var(--primary);font-weight:600;flex-shrink:0;">Q${qi + 1}</span>
        <input type="text" class="input" placeholder="输入问题" value="${escapeAttr(q.text || '')}" oninput="chatSurveyQText(${qi}, this.value)">
        <select class="q-type-sel" onchange="chatSurveyQType(${qi}, this.value)">
          <option value="single" ${(!q.type || q.type === 'single') ? 'selected' : ''}>单选</option>
          <option value="multi" ${q.type === 'multi' ? 'selected' : ''}>多选</option>
          <option value="text" ${q.type === 'text' ? 'selected' : ''}>填空</option>
        </select>
        <div class="opt-del" title="删除问题" onclick="chatSurveyDelQ(${qi})"><i class="fas fa-trash"></i></div>
      </div>
      ${(q.options || []).map((opt, oi) => `
        <div class="survey-opt-row">
          <span class="opt-idx">${oi + 1}</span>
          <input type="text" class="input" placeholder="选项内容" value="${escapeAttr(opt)}" oninput="chatSurveyOpt(${qi}, ${oi}, this.value)">
          <div class="opt-del" onclick="chatSurveyDelOpt(${qi}, ${oi})"><i class="fas fa-times"></i></div>
        </div>
      `).join('')}
      <button class="survey-add-btn" onclick="chatSurveyAddOpt(${qi})"><i class="fas fa-plus"></i> 添加选项</button>
    </div>
  `).join('');
}

function chatSurveyAddQ() {
  chatSurveyEditData.push({ text: '', type: 'single', options: ['', ''] });
  renderChatSurveyEditor();
}
function chatSurveyDelQ(qi) {
  chatSurveyEditData.splice(qi, 1);
  renderChatSurveyEditor();
}
function chatSurveyQText(qi, val) {
  if (chatSurveyEditData[qi]) chatSurveyEditData[qi].text = val;
}
function chatSurveyQType(qi, val) {
  const q = chatSurveyEditData[qi];
  if (!q) return;
  q.type = val;
  if (val !== 'text' && (!q.options || q.options.length < 2)) q.options = ['', ''];
  renderChatSurveyEditor();
}
function chatSurveyOpt(qi, oi, val) {
  const q = chatSurveyEditData[qi];
  if (q && q.options) q.options[oi] = val;
}
function chatSurveyAddOpt(qi) {
  const q = chatSurveyEditData[qi];
  if (!q) return;
  if (!q.options) q.options = [];
  q.options.push('');
  renderChatSurveyEditor();
}
function chatSurveyDelOpt(qi, oi) {
  const q = chatSurveyEditData[qi];
  if (!q || !q.options) return;
  q.options.splice(oi, 1);
  renderChatSurveyEditor();
}

function buildChatSurveyPayload() {
  const titleEl = document.getElementById('chatSurveyTitle');
  const title = (titleEl ? titleEl.value : '').trim() || '调查问卷';
  const questions = chatSurveyEditData
    .map(q => ({
      text: (q.text || '').trim(),
      type: q.type || 'single',
      options: (q.options || []).map(o => (o || '').trim()).filter(o => o)
    }))
    .filter(q => q.text && (q.type === 'text' || q.options.length >= 2));

  if (questions.length === 0) {
    showToast('至少写一道完整的题（题目+两个选项）');
    return null;
  }
  return { title, questions };
}

function chatSurveyStore(survey) {
  const lib = getMySurveyLibrary();
  if (chatSurveyEditId) {
    const item = lib.find(i => i.id === chatSurveyEditId);
    if (item) {
      item.title = survey.title;
      item.questions = JSON.parse(JSON.stringify(survey.questions));
      item.enabled = true;
      saveData();
      return;
    }
  }
  const id = generateId();
  lib.push({ id, title: survey.title, questions: JSON.parse(JSON.stringify(survey.questions)), enabled: true });
  chatSurveyEditId = id;
  saveData();
}

function chatSurveySaveOnly() {
  const survey = buildChatSurveyPayload();
  if (!survey) return;
  chatSurveyStore(survey);
  if (typeof renderMySurveyLibrary === 'function') renderMySurveyLibrary();
  showToast('已存进我方问卷库');
}

function chatSurveySend() {
  const survey = buildChatSurveyPayload();
  if (!survey) return;
  chatSurveyClose();
  dispatchChatSurvey(survey);
}

function dispatchChatSurvey(survey) {
  if (!appData.currentChatId) { showToast('请先选择一个会话'); return; }
  const targetType = appData.currentChatType;
  const targetId = appData.currentChatId;
  const myMsg = {
    type: 'survey',
    content: '[问卷] ' + survey.title,
    sender: getSelfId(),
    time: Date.now(),
    survey
  };
  addMessage(myMsg);
  showToast('问卷已发送，等待对方作答');
  schedulePeerSurveyAnswer(targetType, targetId, myMsg, survey);
}

function chatSurveyPickFromLib() {
  const lib = getMySurveyLibrary();
  if (!lib.length) { showToast('我方问卷库还是空的'); return; }
  const body = `
    <div class="call-picker-tip">选一份载进来继续改</div>
    ${lib.map(item => `
      <button class="survey-pick-card" onclick="chatSurveyLoadLib('${item.id}')">
        <div class="pick-icon"><i class="fas fa-file-alt"></i></div>
        <div class="pick-info">
          <div class="pick-title">${escapeHtml(item.title || '未命名问卷')}</div>
          <div class="pick-meta">${(item.questions || []).length} 道题 · 点击载入</div>
        </div>
        <i class="fas fa-download pick-go"></i>
      </button>
    `).join('')}
  `;
  const pickId = showModal('从库导入', body);
  pickIdRef = pickId;
}
let pickIdRef = null;
function chatSurveyLoadLib(id) {
  const item = getMySurveyLibrary().find(i => i.id === id);
  if (pickIdRef) { closeModal(pickIdRef); pickIdRef = null; }
  if (!item) { showToast('问卷不见了'); return; }
  openChatSurveyEditor(item);
}


// 从我方问卷库中选择发送
function openMySurveyPicker() {
  if (!appData.currentChatId) { showToast('请先选择一个会话'); return; }
  
  const lib = getMySurveyLibrary().filter(i => i.enabled !== false && (i.questions || []).length > 0);
  
  if (lib.length === 0) {
    showToast('我方问卷库为空，请先添加问卷');
    return;
  }
  
  const body = `
    <div class="call-picker-tip">从下方我方问卷库中挑选一份发起：</div>
    ${lib.map(item => `
      <button class="survey-pick-card" onclick="sendMySurveyById('${item.id}'); closeModal(window.mySurveyPickerId);">
        <div class="pick-icon"><i class="fas fa-file-alt"></i></div>
        <div class="pick-info">
          <div class="pick-title">${escapeHtml(item.title || '未命名问卷')}</div>
          <div class="pick-meta">${item.questions.length} 道题 · 点击发送</div>
        </div>
        <i class="fas fa-paper-plane pick-go"></i>
      </button>
    `).join('')}
  `;
  window.mySurveyPickerId = showModal('从库中选择问卷', body);
}

// ===== 我方问卷库条目编辑弹窗 =====
let mySurveyLibEditData = [];
let mySurveyLibEditId = null;

function openMySurveyLibEditor(libId = null) {
  const lib = getMySurveyLibrary();
  const item = libId ? lib.find(i => i.id === libId) : null;
  mySurveyLibEditId = libId;
  mySurveyLibEditData = item
    ? JSON.parse(JSON.stringify(item.questions || []))
    : [{ text: '', type: 'single', options: ['', ''] }];
  
  const body = `
    <div class="form-group">
      <label>问卷标题</label>
      <input type="text" class="input" id="mySurveyLibTitle" value="${escapeAttr(item ? item.title || '' : '')}" placeholder="输入问卷标题">
    </div>
    <div id="mySurveyLibEditList"></div>
    <button class="survey-add-btn" onclick="addMySurveyLibQ()"><i class="fas fa-plus"></i> 添加问题</button>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="saveMySurveyLibItem()">保存</button>
  `;
  window.currentModalId = showModal(item ? '编辑我方问卷' : '新建我方问卷', body, footer);
  renderMySurveyLibEditor();
}

function renderMySurveyLibEditor() {
  const list = document.getElementById('mySurveyLibEditList');
  if (!list) return;
  
  if (mySurveyLibEditData.length === 0) {
    list.innerHTML = '<div class="survey-empty-tip">尚未添加问题，点击下方"添加问题"开始编辑</div>';
    return;
  }
  
  list.innerHTML = mySurveyLibEditData.map((q, qi) => `
    <div class="survey-editor-q" data-qtype="${q.type || 'single'}">
      <div class="q-head">
        <span style="font-size:12px;color:var(--primary);font-weight:600;flex-shrink:0;">Q${qi + 1}</span>
        <input type="text" class="input" placeholder="输入问题" value="${escapeAttr(q.text || '')}" oninput="updMySurveyLibQText(${qi}, this.value)">
        <select class="q-type-sel" onchange="updMySurveyLibQType(${qi}, this.value)">
          <option value="single" ${(!q.type || q.type === 'single') ? 'selected' : ''}>单选</option>
          <option value="multi" ${q.type === 'multi' ? 'selected' : ''}>多选</option>
          <option value="text" ${q.type === 'text' ? 'selected' : ''}>填空</option>
        </select>
        <div class="opt-del" title="删除问题" onclick="delMySurveyLibQ(${qi})"><i class="fas fa-trash"></i></div>
      </div>
      ${(q.options || []).map((opt, oi) => `
        <div class="survey-opt-row">
          <span class="opt-idx">${oi + 1}</span>
          <input type="text" class="input" placeholder="选项内容" value="${escapeAttr(opt)}" oninput="updMySurveyLibOpt(${qi}, ${oi}, this.value)">
          <div class="opt-del" onclick="delMySurveyLibOpt(${qi}, ${oi})"><i class="fas fa-times"></i></div>
        </div>
      `).join('')}
      <button class="survey-add-btn" onclick="addMySurveyLibOpt(${qi})"><i class="fas fa-plus"></i> 添加选项</button>
    </div>
  `).join('');
}

function addMySurveyLibQ() { mySurveyLibEditData.push({ text: '', type: 'single', options: ['', ''] }); renderMySurveyLibEditor(); }
function delMySurveyLibQ(qi) { mySurveyLibEditData.splice(qi, 1); renderMySurveyLibEditor(); }
function updMySurveyLibQText(qi, val) { mySurveyLibEditData[qi].text = val; }
function updMySurveyLibQType(qi, val) { mySurveyLibEditData[qi].type = val; }
function updMySurveyLibOpt(qi, oi, val) { mySurveyLibEditData[qi].options[oi] = val; }
function delMySurveyLibOpt(qi, oi) { mySurveyLibEditData[qi].options.splice(oi, 1); renderMySurveyLibEditor(); }
function addMySurveyLibOpt(qi) { mySurveyLibEditData[qi].options.push(''); renderMySurveyLibEditor(); }

function saveMySurveyLibItem() {
  const title = document.getElementById('mySurveyLibTitle').value.trim() || '未命名问卷';
  const questions = mySurveyLibEditData
    .map(q => ({
      text: (q.text || '').trim(),
      type: q.type || 'single',
      options: (q.options || []).map(o => o.trim()).filter(o => o)
    }))
    .filter(q => q.text && (q.type === 'text' || q.options.length >= 2));
  
  if (questions.length === 0) {
    showToast('请至少完善一道题（题目+两个选项）');
    return;
  }
  
  const lib = getMySurveyLibrary();
  if (mySurveyLibEditId) {
    const item = lib.find(i => i.id === mySurveyLibEditId);
    if (item) {
      item.title = title;
      item.questions = questions;
    }
  } else {
    lib.push({ id: generateId(), title, questions, enabled: true });
  }
  
  saveData();
  renderMySurveyLibrary();
  closeModal(window.currentModalId);
  showToast('已保存到我方问卷库');
}

// ==================== 我方问卷库 END ====================

// 从我方编辑器复制到对方问卷库
function addSurveyLibFromEditor() {
  const survey = buildValidSurvey();
  if (!survey) return;
  
  getSurveyLibrary().push({
    id: generateId(),
    title: survey.title,
    questions: survey.questions,
    enabled: true
  });
  saveSurveyTemplate();
  saveData();
  renderSurveyLibrary();
  showToast('已存入对方问卷库');
}

// 启用/停用对方问卷库条目
function toggleSurveyLibItem(libId) {
  const item = getSurveyLibrary().find(i => i.id === libId);
  if (!item) return;
  item.enabled = item.enabled === false ? true : false;
  saveData();
  renderSurveyLibrary();
}

// 删除对方问卷库条目
function deleteSurveyLibItem(libId) {
  if (!confirm('确定从对方问卷库删除该问卷吗？')) return;
  const key = getSurveyTemplateKey();
  appData.surveyLibrary[key] = getSurveyLibrary().filter(i => i.id !== libId);
  saveData();
  renderSurveyLibrary();
  showToast('已删除');
}

// ===== 对方问卷库条目编辑弹窗 =====
let surveyLibEditData = [];
let surveyLibEditId = null;

function openSurveyLibEditor(libId = null) {
  const lib = getSurveyLibrary();
  const item = libId ? lib.find(i => i.id === libId) : null;
  surveyLibEditId = libId;
  surveyLibEditData = item
    ? JSON.parse(JSON.stringify(item.questions || []))
    : [{ text: '', type: 'single', options: ['', ''] }];
  
  const body = `
    <div class="form-group">
      <label>问卷标题</label>
      <input type="text" class="input" id="surveyLibTitle" value="${escapeAttr(item ? item.title || '' : '')}" placeholder="输入问卷标题">
    </div>
    <div id="surveyLibEditList"></div>
    <button class="survey-add-btn" onclick="addSurveyLibQ()"><i class="fas fa-plus"></i> 添加问题</button>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="saveSurveyLibItem()">保存</button>
  `;
  window.currentModalId = showModal(item ? '编辑对方问卷' : '新建对方问卷', body, footer);
  renderSurveyLibEditor();
}

function renderSurveyLibEditor() {
  const list = document.getElementById('surveyLibEditList');
  if (!list) return;
  
  if (surveyLibEditData.length === 0) {
    list.innerHTML = '<div class="survey-empty-tip">尚未添加问题，点击下方"添加问题"开始编辑</div>';
    return;
  }
  
  list.innerHTML = surveyLibEditData.map((q, qi) => `
    <div class="survey-editor-q" data-qtype="${q.type || 'single'}">
      <div class="q-head">
        <span style="font-size:12px;color:var(--primary);font-weight:600;flex-shrink:0;">Q${qi + 1}</span>
        <input type="text" class="input" placeholder="输入问题" value="${escapeAttr(q.text || '')}" oninput="updSurveyLibQText(${qi}, this.value)">
        <select class="q-type-sel" onchange="updSurveyLibQType(${qi}, this.value)">
          <option value="single" ${(!q.type || q.type === 'single') ? 'selected' : ''}>单选</option>
          <option value="multi" ${q.type === 'multi' ? 'selected' : ''}>多选</option>
          <option value="text" ${q.type === 'text' ? 'selected' : ''}>填空</option>
        </select>
        <div class="opt-del" title="删除问题" onclick="delSurveyLibQ(${qi})"><i class="fas fa-trash"></i></div>
      </div>
      ${(q.options || []).map((opt, oi) => `
        <div class="survey-opt-row">
          <span class="opt-idx">${oi + 1}</span>
          <input type="text" class="input" placeholder="选项内容" value="${escapeAttr(opt)}" oninput="updSurveyLibOpt(${qi}, ${oi}, this.value)">
          <div class="opt-del" onclick="delSurveyLibOpt(${qi}, ${oi})"><i class="fas fa-times"></i></div>
        </div>
      `).join('')}
      <button class="survey-add-btn" onclick="addSurveyLibOpt(${qi})"><i class="fas fa-plus"></i> 添加选项</button>
    </div>
  `).join('');
}

function addSurveyLibQ() { surveyLibEditData.push({ text: '', type: 'single', options: ['', ''] }); renderSurveyLibEditor(); }
function delSurveyLibQ(qi) { surveyLibEditData.splice(qi, 1); renderSurveyLibEditor(); }
function updSurveyLibQText(qi, val) { surveyLibEditData[qi].text = val; }
function updSurveyLibQType(qi, val) { surveyLibEditData[qi].type = val; }
function updSurveyLibOpt(qi, oi, val) { surveyLibEditData[qi].options[oi] = val; }
function delSurveyLibOpt(qi, oi) { surveyLibEditData[qi].options.splice(oi, 1); renderSurveyLibEditor(); }
function addSurveyLibOpt(qi) { surveyLibEditData[qi].options.push(''); renderSurveyLibEditor(); }

function saveSurveyLibItem() {
  const title = document.getElementById('surveyLibTitle').value.trim() || '未命名问卷';
  const questions = surveyLibEditData
    .map(q => ({
      text: (q.text || '').trim(),
      type: q.type || 'single',
      options: (q.options || []).map(o => o.trim()).filter(o => o)
    }))
    .filter(q => q.text && (q.type === 'text' || q.options.length >= 2));
  
  if (questions.length === 0) {
    showToast('请至少完善一道题（题目+两个选项）');
    return;
  }
  
  const lib = getSurveyLibrary();
  if (surveyLibEditId) {
    const item = lib.find(i => i.id === surveyLibEditId);
    if (item) {
      item.title = title;
      item.questions = questions;
    }
  } else {
    lib.push({ id: generateId(), title, questions, enabled: true });
  }
  
  saveData();
  renderSurveyLibrary();
  closeModal(window.currentModalId);
  showToast('已保存到对方问卷库');
}

// 预设问卷导入
function showSurveyPresetPicker() {
  const body = SURVEY_PRESETS.map((p, i) => `
    <button class="survey-pick-card" onclick="importSurveyPreset(${i})">
      <div class="pick-icon"><i class="fas fa-box-open"></i></div>
      <div class="pick-info">
        <div class="pick-title">${escapeHtml(p.title)}</div>
        <div class="pick-meta">${p.questions.length} 道题 · 点击导入到对方问卷库</div>
      </div>
      <i class="fas fa-chevron-right pick-go"></i>
    </button>
  `).join('');
  window.surveyPresetModalId = showModal('导入预设问卷', body);
}

function importSurveyPreset(idx) {
  const p = SURVEY_PRESETS[idx];
  if (!p) return;
  
  getSurveyLibrary().push({
    id: generateId(),
    title: p.title,
    questions: JSON.parse(JSON.stringify(p.questions)),
    enabled: true
  });
  saveData();
  renderSurveyLibrary();
  
  if (window.surveyPresetModalId) {
    closeModal(window.surveyPresetModalId);
    window.surveyPresetModalId = null;
  }
  showToast('已导入「' + p.title + '」');
}

// ===== 让对方选择发送问卷 =====
function openSurveyFromContactPicker() {
  if (!appData.currentChatId) { showToast('请先选择一个会话'); return; }
  
  const target = appData.currentChatType === 'group'
    ? appData.groups.find(g => g.id === appData.currentChatId)
    : appData.contacts.find(c => c.id === appData.currentChatId);
  const targetName = target ? target.name : '对方';
  const lib = getSurveyLibrary().filter(i => i.enabled !== false && (i.questions || []).length > 0);
  
  if (lib.length === 0) {
    showToast('对方问卷库为空，请先在上方添加问卷');
    return;
  }
  
  const body = `
    <div class="call-picker-tip">「${escapeHtml(targetName)}」将从下方问卷中挑选一份发给你；点「让对方自主选择」则由TA随机挑选。</div>
    <button class="call-all-btn" onclick="sendSurveyFromContact('random')">
      <i class="fas fa-dice"></i> 让对方自主选择（随机）
    </button>
    ${lib.map(item => `
      <button class="survey-pick-card" onclick="sendSurveyFromContact('${item.id}')">
        <div class="pick-icon"><i class="fas fa-clipboard-list"></i></div>
        <div class="pick-info">
          <div class="pick-title">${escapeHtml(item.title || '未命名问卷')}</div>
          <div class="pick-meta">${item.questions.length} 道题 · 指定对方发送这份</div>
        </div>
        <i class="fas fa-paper-plane pick-go"></i>
      </button>
    `).join('')}
  `;
  window.surveyPickModalId = showModal('对方发送问卷', body);
}

// 对方发送问卷（libId 为 'random' 时由对方自主随机挑选）
function sendSurveyFromContact(libId) {
  if (!appData.currentChatId) { showToast('请先选择一个会话'); return; }
  
  const lib = getSurveyLibrary();
  let item;
  if (libId === 'random') {
    const enabled = lib.filter(i => i.enabled !== false && (i.questions || []).length > 0);
    if (enabled.length === 0) { showToast('对方问卷库为空'); return; }
    item = randomPick(enabled);
  } else {
    item = lib.find(i => i.id === libId);
    if (!item) { showToast('问卷不存在'); return; }
  }
  
  // 关闭选择弹窗
  if (window.surveyPickModalId) {
    closeModal(window.surveyPickModalId);
    window.surveyPickModalId = null;
  }
  
  const targetType = appData.currentChatType;
  const targetId = appData.currentChatId;
  const survey = { title: item.title, questions: JSON.parse(JSON.stringify(item.questions)) };
  
  showToast('对方正在挑选问卷…');
  
  // 对方先发一条开场白，再发送问卷
  setTimeout(() => {
    const exists = targetType === 'group'
      ? appData.groups.some(g => g.id === targetId)
      : appData.contacts.some(c => c.id === targetId);
    if (!exists) return;
    
    const senderInfo = getReplySender(targetType, targetId);
    addMessageTo(targetType, targetId, {
      type: 'text',
      content: randomPick(SURVEY_OPENERS),
      sender: senderInfo.id,
      time: Date.now()
    });
    
    // 稍后发送问卷本体
    setTimeout(() => {
      const stillExists = targetType === 'group'
        ? appData.groups.some(g => g.id === targetId)
        : appData.contacts.some(c => c.id === targetId);
      if (!stillExists) return;
      
      addMessageTo(targetType, targetId, {
        type: 'survey',
        content: '[问卷] ' + survey.title,
        sender: getReplySender(targetType, targetId).id,
        time: Date.now(),
        survey
      });
    }, randomInt(800, 1800));
  }, randomInt(1500, 3500));
}

// ==================== 对方随时主动发问卷（定时随机） ====================
let surveyAutoTimer = null;

function stopSurveyAutoTimer() {
  if (surveyAutoTimer) {
    clearTimeout(surveyAutoTimer);
    surveyAutoTimer = null;
  }
}

function restartSurveyAutoTimer() {
  stopSurveyAutoTimer();
  if (!appData.currentChatId) return;
  
  const convSet = getConvSettings(appData.currentChatType, appData.currentChatId);
  if (!convSet.surveyAutoEnabled) return;
  
  scheduleNextSurveyAuto();
}

// 完全随机延迟：1 ~ 180 分钟内任一时刻，由对方"自己决定"，不受我方控制
function randomSurveyDelayMs() {
  return randomInt(1, 180) * 60 * 1000;
}

function scheduleNextSurveyAuto() {
  const targetType = appData.currentChatType;
  const targetId = appData.currentChatId;
  if (!targetId) return;
  
  const delay = randomSurveyDelayMs();
  surveyAutoTimer = setTimeout(() => {
    const exists = targetType === 'group'
      ? appData.groups.some(g => g.id === targetId)
      : appData.contacts.some(c => c.id === targetId);
    
    if (exists) {
      const libKey = (targetType === 'group' ? 'group_' : 'contact_') + targetId;
      const lib = (appData.surveyLibrary[libKey] || [])
        .filter(i => i.enabled !== false && (i.questions || []).length > 0);
      
      // 问卷库非空时对方才主动发送（空库本轮跳过，等待问卷入库）
      if (lib.length > 0) {
        const item = randomPick(lib);
        const survey = { title: item.title, questions: JSON.parse(JSON.stringify(item.questions)) };
        const senderInfo = getReplySender(targetType, targetId);
        
        addMessageTo(targetType, targetId, {
          type: 'text',
          content: randomPick(SURVEY_OPENERS),
          sender: senderInfo.id,
          time: Date.now()
        });
        
        setTimeout(() => {
          const stillExists = targetType === 'group'
            ? appData.groups.some(g => g.id === targetId)
            : appData.contacts.some(c => c.id === targetId);
          if (!stillExists) return;
          
          addMessageTo(targetType, targetId, {
            type: 'survey',
            content: '[问卷] ' + survey.title,
            sender: getReplySender(targetType, targetId).id,
            time: Date.now(),
            survey
          });
        }, randomInt(800, 1800));
      }
    }
    
    // 继续下一轮（开关仍开启且仍是当前会话），下一轮时机再次完全随机
    const convSet = getConvSettings(targetType, targetId);
    if (convSet.surveyAutoEnabled && appData.currentChatId === targetId && appData.currentChatType === targetType) {
      scheduleNextSurveyAuto();
    }
  }, delay);
}

// 打开作答弹窗
function openSurveyAnswerModal(msgIndex) {
  if (!appData.currentChatId) return;
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const records = appData.chatRecords[key] || [];
  const msg = records[msgIndex];
  if (!msg || !msg.survey) return;
  
  const s = msg.survey;
  const body = `
    <div style="font-size:13px;color:var(--text-secondary);margin-bottom:14px;">
      <i class="fas fa-clipboard-list" style="color:var(--primary);"></i>
      ${escapeHtml(s.title || '问卷')} · 共 ${s.questions.length} 题
    </div>
    ${s.questions.map((q, qi) => `
      <div class="survey-answer-q">
        <div class="q-title">${qi + 1}. ${escapeHtml(q.text)}<span class="q-type-tag">${q.type === 'multi' ? '多选' : (q.type === 'text' ? '填空' : '单选')}</span></div>
        ${q.type === 'text'
          ? `<textarea class="input survey-text-answer" name="survey_q_${qi}" rows="2" placeholder="填写你的答案"></textarea>`
          : q.options.map((opt, oi) => `
          <label class="survey-answer-opt">
            <input type="${q.type === 'multi' ? 'checkbox' : 'radio'}" name="survey_q_${qi}" value="${escapeAttr(opt)}">
            <span>${escapeHtml(opt)}</span>
          </label>
        `).join('')}
      </div>
    `).join('')}
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="submitSurveyAnswer(${msgIndex})">提交问卷</button>
  `;
  
  window.currentModalId = showModal('作答问卷', body, footer);
}

// 提交我的作答，结果以消息形式保存
function submitSurveyAnswer(msgIndex) {
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const records = appData.chatRecords[key] || [];
  const msg = records[msgIndex];
  if (!msg || !msg.survey) return;
  
  // 收集答案
  const answers = msg.survey.questions.map((q, qi) => {
    if (q.type === 'text') {
      const box = document.querySelector(`[name="survey_q_${qi}"]`);
      const v = box ? String(box.value || '').trim() : '';
      return v ? [v] : [];
    }
    return Array.from(document.querySelectorAll(`input[name="survey_q_${qi}"]:checked`)).map(el => el.value);
  });
  
  // 校验单选题必答
  for (let i = 0; i < answers.length; i++) {
    if (msg.survey.questions[i].type !== 'multi' && answers[i].length === 0) {
      showToast(`第 ${i + 1} 题还没答`);
      return;
    }
  }
  
  closeModal(window.currentModalId);
  
  addMessage({
    type: 'survey',
    content: '[问卷作答] ' + (msg.survey.title || '问卷'),
    sender: getSelfId(),
    time: Date.now(),
    survey: { ...msg.survey, answers }
  });
  
  showToast('问卷已提交');
  scheduleReply();
  
  // 对方延时对作答给出反馈（引用作答内容）
  const targetType = appData.currentChatType;
  const targetId = appData.currentChatId;
  const answeredTitle = msg.survey.title || '问卷';
  setTimeout(() => {
    const exists = targetType === 'group'
      ? appData.groups.some(g => g.id === targetId)
      : appData.contacts.some(c => c.id === targetId);
    if (!exists) return;
    
    const senderInfo = getReplySender(targetType, targetId);
    addMessageTo(targetType, targetId, {
      type: 'text',
      content: randomPick(SURVEY_FEEDBACKS),
      sender: senderInfo.id,
      time: Date.now(),
      quote: {
        sender: getSelfId(),
        content: '[问卷作答] ' + answeredTitle,
        type: 'text'
      }
    });
  }, randomInt(3, 8) * 1000);
}

// ==================== 悬浮通话窗拖拽 ====================
let floatingCallJustDragged = false;

(function initFloatingCallDrag() {
  const floatEl = document.getElementById('floatingCall');
  const handle = document.getElementById('callDragHandle');
  if (!floatEl || !handle) return;
  
  let dragging = false;
  let moved = false;
  let startX = 0, startY = 0, startLeft = 0, startTop = 0;
  let rafId = null;
  let pendingPos = null;
  
  function onDown(e) {
    dragging = true;
    moved = false;
    const point = e.touches ? e.touches[0] : e;
    startX = point.clientX;
    startY = point.clientY;
    const rect = floatEl.getBoundingClientRect();
    startLeft = rect.left;
    startTop = rect.top;
    // 首次拖拽切换为 left/top 定位
    floatEl.style.right = 'auto';
    floatEl.style.left = startLeft + 'px';
    floatEl.style.top = startTop + 'px';
    floatEl.classList.add('dragging');
    if (e.cancelable) e.preventDefault();
  }
  
  function applyPos() {
    if (pendingPos) {
      floatEl.style.left = pendingPos.x + 'px';
      floatEl.style.top = pendingPos.y + 'px';
      pendingPos = null;
    }
    rafId = null;
  }
  
  function onMove(e) {
    if (!dragging) return;
    const point = e.touches ? e.touches[0] : e;
    const dx = point.clientX - startX;
    const dy = point.clientY - startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
    
    const rect = floatEl.getBoundingClientRect();
    // 边界限制在可视窗口内
    let x = Math.max(4, Math.min(startLeft + dx, window.innerWidth - rect.width - 4));
    let y = Math.max(4, Math.min(startTop + dy, window.innerHeight - rect.height - 4));
    
    // rAF 节流，拖拽顺滑
    pendingPos = { x, y };
    if (!rafId) rafId = requestAnimationFrame(applyPos);
    
    if (e.cancelable) e.preventDefault();
  }
  
  function onUp() {
    if (!dragging) return;
    dragging = false;
    floatEl.classList.remove('dragging');
    if (moved) {
      floatingCallJustDragged = true;
      setTimeout(() => { floatingCallJustDragged = false; }, 100);
    }
  }
  
  handle.addEventListener('mousedown', onDown);
  handle.addEventListener('touchstart', onDown, { passive: false });
  document.addEventListener('mousemove', onMove);
  document.addEventListener('touchmove', onMove, { passive: false });
  document.addEventListener('mouseup', onUp);
  document.addEventListener('touchend', onUp);
})();

function onFloatingCallClick() {
  if (floatingCallJustDragged) return;
  expandCall();
}

// ==================== 表情面板 ====================
const defaultEmojis = [
  '😀','😃','😄','😁','😆','😅','🤣','😂','🙂','🙃',
  '😉','😊','😇','🥰','😍','🤩','😘','😗','😚','😙',
  '🥲','😋','😛','😜','🤪','😝','🤑','🤗','🤭','🤫',
  '🤔','🤐','🤨','😐','😑','😶','😏','😒','🙄','😬',
  '😮‍💨','🤥','😌','😔','😪','🤤','😴','😷','🤒','🤕',
  '🤢','🤮','🤧','🥵','🥶','🥴','😵','🤯','🤠','🥳',
  '🥸','😎','🤓','🧐','😕','😟','🙁','☹️','😮','😯',
  '😲','😳','🥺','🥹','😦','😧','😨','😰','😥','😢',
  '😭','😱','😖','😣','😞','😓','😩','😫','🥱','😤',
  '😡','😠','🤬','😈','👿','💀','💩','🤡','👹','👺'
];

let currentEmojiTab = 'emoji';

function renderEmojiPanel() {
  const grid = document.getElementById('emojiGrid');
  
  if (currentEmojiTab === 'emoji') {
    grid.innerHTML = defaultEmojis.map(emoji => 
      `<div class="emoji-item" onclick="insertEmoji('${emoji}')">${emoji}</div>`
    ).join('');
  } else {
    if (appData.myEmojis.length === 0) {
      grid.innerHTML = '<div class="empty-state" style="padding:20px;"><i class="fas fa-face-smile" style="font-size:32px;"></i><p>暂无自定义表情</p></div>';
    } else {
      grid.innerHTML = appData.myEmojis.map((emoji, idx) => 
        `<div class="emoji-item custom-emoji-item" onclick="sendEmoji(${idx})">
          <img src="${emoji}" alt="">
        </div>`
      ).join('');
    }
  }
}

function insertEmoji(emoji) {
  const input = document.getElementById('messageInput');
  const start = input.selectionStart;
  const end = input.selectionEnd;
  const value = input.value;
  input.value = value.substring(0, start) + emoji + value.substring(end);
  input.selectionStart = input.selectionEnd = start + emoji.length;
  input.focus();
  autoResizeTextarea();
}

function sendEmoji(idx) {
  if (!appData.currentChatId) return;
  
  addMessage({
    type: 'image',
    content: appData.myEmojis[idx],
    sender: getSelfId(),
    time: Date.now(),
    isEmoji: true
  });
  
  document.getElementById('emojiPanel').classList.remove('show');
  document.getElementById('emojiBtn').classList.remove('active');
  
  scheduleReply();
}

// 继续按钮：对方立即主动发言
document.getElementById('continueBtn').addEventListener('click', triggerContinue);

// 问卷快捷入口
document.getElementById('surveyBtn').addEventListener('click', openSurveyQuickMenu);
document.getElementById('togetherBtn').addEventListener('click', function () { openTogetherPicker(); });
document.getElementById('funBtn').addEventListener('click', function () { openFunMenu(); });

document.getElementById('emojiBtn').addEventListener('click', () => {
  const panel = document.getElementById('emojiPanel');
  const btn = document.getElementById('emojiBtn');
  panel.classList.toggle('show');
  btn.classList.toggle('active');
  if (panel.classList.contains('show')) {
    renderEmojiPanel();
  }
});

document.querySelectorAll('.emoji-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.emoji-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentEmojiTab = tab.dataset.tab;
    renderEmojiPanel();
  });
});

// ==================== 图片上传 ====================
document.getElementById('imageBtn').addEventListener('click', () => {
  document.getElementById('imageUpload').click();
});

document.getElementById('imageUpload').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file && appData.currentChatId) {
    compressImageFile(file, 1280, 0.8).then(base64 => {
      addMessage({
        type: 'image',
        content: base64,
        sender: getSelfId(),
        time: Date.now()
      });
      scheduleReply();
    });
  }
  e.target.value = '';
});

// ==================== 图片预览 ====================
var imagePreviewList = [], imagePreviewIdx = 0, imagePreviewTouchX = null;
function openImagePreview(src, list) {
  if (Array.isArray(list) && list.length) {
    imagePreviewList = list.slice();
  } else {
    imagePreviewList = [];
    try {
      const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
      const recs = appData.chatRecords[key] || [];
      recs.forEach(function (m) {
        if (m && m.type === 'image' && m.content && !m.recalled && imagePreviewList.indexOf(m.content) < 0) imagePreviewList.push(m.content);
      });
    } catch (e) {}
    if (!imagePreviewList.length) imagePreviewList = [src];
  }
  imagePreviewIdx = imagePreviewList.indexOf(src);
  if (imagePreviewIdx < 0) { imagePreviewList.unshift(src); imagePreviewIdx = 0; }
  showImagePreviewAt(imagePreviewIdx);
  document.getElementById('imagePreview').classList.add('show');
}
function showImagePreviewAt(i) {
  if (!imagePreviewList.length) return;
  imagePreviewIdx = (i + imagePreviewList.length) % imagePreviewList.length;
  const img = document.getElementById('previewImage');
  if (img) img.src = imagePreviewList[imagePreviewIdx];
  const prev = document.getElementById('imgPrevBtn'), next = document.getElementById('imgNextBtn');
  const many = imagePreviewList.length > 1;
  if (prev) prev.style.display = many ? 'flex' : 'none';
  if (next) next.style.display = many ? 'flex' : 'none';
}
function imagePreviewStep(delta) { showImagePreviewAt(imagePreviewIdx + delta); }
function imagePreviewTouchStart(e) { if (e.touches && e.touches[0]) imagePreviewTouchX = e.touches[0].clientX; }
function imagePreviewTouchEnd(e) {
  if (imagePreviewTouchX === null || !e.changedTouches || !e.changedTouches[0]) return;
  const dx = e.changedTouches[0].clientX - imagePreviewTouchX;
  imagePreviewTouchX = null;
  if (Math.abs(dx) > 45) { imagePreviewStep(dx < 0 ? 1 : -1); }
}
function closeImagePreview() {
  document.getElementById('imagePreview').classList.remove('show');
}

// ==================== 戳一戳 ====================
function pokeContact() {
  if (!appData.currentChatId) return;
  
  let content;
  if (appData.currentChatType === 'group') {
    const group = appData.groups.find(g => g.id === appData.currentChatId);
    content = `我戳了戳群成员`;
  } else {
    const contact = appData.contacts.find(c => c.id === appData.currentChatId);
    content = `我戳了戳 ${contact?.name || ''}`;
  }
  
  addMessage({
    type: 'poke',
    content,
    sender: getSelfId(),
    time: Date.now()
  });
  
  // 对方可能回戳
  if (Math.random() < 0.5) {
    const pokeType = appData.currentChatType;
    const pokeId = appData.currentChatId;
    setTimeout(() => {
      const senderInfo = getReplySender(pokeType, pokeId);
      addMessageTo(pokeType, pokeId, {
        type: 'poke',
        content: `${senderInfo.name} 戳了戳你`,
        sender: senderInfo.id,
        time: Date.now()
      });
    }, randomInt(500, 2000));
  }
}

// ==================== 清空聊天记录 ====================
function clearChatHistory() {
  if (!appData.currentChatId) return;
  if (!confirm('确定清空当前聊天记录吗？')) return;
  
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  appData.chatRecords[key] = [];
  saveData();
  renderChatMessages();
  renderConversations();
  showToast('已清空');
}

// ==================== 通讯录页面 ====================
let currentGroupFilter = 'all';

function renderContacts() {
  const list = document.getElementById('contactsList');
  const searchTerm = document.getElementById('contactSearch')?.value?.toLowerCase() || '';
  
  // 渲染分组标签
  const groups = [...new Set(appData.contacts.map(c => c.group || '未分组'))];
  const groupTabs = document.getElementById('groupTabs');
  groupTabs.innerHTML = `
    <div class="group-tab ${currentGroupFilter === 'all' ? 'active' : ''}" onclick="filterByGroup('all')">全部</div>
    ${groups.map(g => 
      `<div class="group-tab ${currentGroupFilter === g ? 'active' : ''}" onclick="filterByGroup('${g}')">${g}</div>`
    ).join('')}
  `;
  
  // 过滤联系人
  let filtered = appData.contacts;
  if (currentGroupFilter !== 'all') {
    filtered = filtered.filter(c => c.group === currentGroupFilter);
  }
  if (searchTerm) {
    filtered = filtered.filter(c => 
      c.name.toLowerCase().includes(searchTerm) ||
      (c.status && c.status.toLowerCase().includes(searchTerm))
    );
  }
  
  // 按名称排序
  filtered.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
  
  // 群聊部分
  let html = '';
  if (currentGroupFilter === 'all' && appData.groups.length > 0) {
    html += `<div class="section-title">群聊 <span class="section-count">${appData.groups.length}</span></div>`;
    html += appData.groups.map(group => `
      <div class="contact-item" onclick="onGroupClick('${group.id}')">
        ${getGroupAvatarHTML(group)}
        <div class="contact-info">
          <div class="contact-name">${group.name}</div>
          <div class="contact-status">${group.memberIds.length} 位成员</div>
        </div>
        <div class="contact-tag">群聊</div>
      </div>
    `).join('');
    html += `<div class="section-title">联系人 <span class="section-count">${filtered.length}</span></div>`;
  }
  
  if (filtered.length === 0) {
    const isFiltering = currentGroupFilter !== 'all' || !!searchTerm;
    html += `
      <div class="empty-state">
        <i class="fas fa-${isFiltering ? 'user-slash' : 'address-book'}"></i>
        <p>${isFiltering ? '没有匹配的联系人' : '还没有联系人'}</p>
        ${!isFiltering ? `
        <div class="empty-actions">
          <div class="quick-add-btn contact-btn" onclick="openAddContactModal()">
            <i class="fas fa-user-plus"></i><span class="btn-label">新建联系人</span>
          </div>
          <div class="quick-add-btn group-btn" onclick="openCreateGroupModal()">
            <i class="fas fa-users"></i><span class="btn-label">创建群聊</span>
          </div>
        </div>
        ` : ''}
      </div>
    `;
  } else {
    html += filtered.map(contact => `
      <div class="contact-item" onclick="onContactClick('${contact.id}')">
        ${getAvatarHTML(contact.avatar, contact.name)}
        <div class="contact-info">
          <div class="contact-name">${contact.name}</div>
          <div class="contact-status">${contact.liveStatus || contact.status || '暂无签名'}</div>
        </div>
        <div class="contact-tag">${contact.group || '未分组'}</div>
      </div>
    `).join('');
  }
  
  list.innerHTML = html;
}

function filterByGroup(group) {
  currentGroupFilter = group;
  renderContacts();
}

function onContactClick(contactId) {
  const contact = appData.contacts.find(c => c.id === contactId);
  if (!contact) return;
  
  const body = `
    <div style="text-align:center;margin-bottom:14px;">
      <div id="profileAvatarWrap" onclick="pickAvatarFor('contact','${contact.id}')" title="点一下换头像">${getAvatarHTML(contact.avatar, contact.name, 'lg')}</div>
      <div id="profileNameText" style="font-size:18px;font-weight:500;margin-top:10px;cursor:pointer;" onclick="renameProfile('contact','${contact.id}')" title="点一下改名">${contact.name}</div>
      <div style="font-size:13px;color:var(--text-secondary);margin-top:4px;">${contact.status || '暂无签名'}</div>
      <div style="font-size:12px;color:var(--text-tertiary);margin-top:4px;">分组：${contact.group || '未分组'} · 钱包 ¥${fmtMoney(getContactWallet(contactId))}</div>
    </div>
    <div class="profile-quick-row">
      <div class="profile-quick-btn" onclick="closeModal(currentModalId);momentsFilter='${contactId}';syncMomentsFilterBtn();switchPage('moments')"><i class="fas fa-camera"></i>朋友圈</div>
      <div class="profile-quick-btn" onclick="closeModal(currentModalId);switchPage('settings');openPanelById('notesCollapsible');switchNotesTab('notes')"><i class="fas fa-pen-nib"></i>记事本</div>
      <div class="profile-quick-btn" onclick="closeModal(currentModalId);switchPage('settings');openPanelById('notesCollapsible');switchNotesTab('todos')"><i class="fas fa-list-check"></i>待办</div>
      <div class="profile-quick-btn" onclick="openContactWalletModal('${contactId}')"><i class="fas fa-wallet"></i>钱包</div>
    </div>
    <div class="ring-set-row"><label>TA 的心动</label>
      <button class="btn btn-secondary" style="margin-left:auto;padding:4px 12px;font-size:12px;" onclick="openTaHeart('${contact.id}')">看看 ♥</button>
    </div>
    <div class="ring-set-row"><label>来电铃声</label>
      <select onchange="setContactRingtone('${contactId}','ringtoneCall',this.value)">
        <option value="" ${!contact.ringtoneCall ? 'selected' : ''}>跟随全局</option>
        ${getRingtoneOptionsHtml(contact.ringtoneCall)}
      </select>
    </div>
    <div class="ring-set-row"><label>消息提示音</label>
      <select onchange="setContactRingtone('${contactId}','ringtoneMsg',this.value)">
        <option value="" ${!contact.ringtoneMsg ? 'selected' : ''}>跟随全局</option>
        ${getRingtoneOptionsHtml(contact.ringtoneMsg)}
      </select>
    </div>
    <div class="ring-set-row" style="border-bottom:1px solid var(--border-color);padding-bottom:12px;">
      <label>私聊免打扰</label>
      <div class="toggle ${contact.msgDnd ? 'active' : ''}" style="margin-left:auto;" onclick="toggleContactMsgDnd('${contactId}')"></div>
    </div>
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>
    <button class="btn btn-primary" onclick="closeModal(currentModalId);selectConversation('${contact.id}','contact');switchPage('chat');">发消息</button>
    <button class="btn btn-secondary" onclick="closeModal(currentModalId);openAddContactModal(appData.contacts.find(c=>c.id==='${contact.id}'))">编辑</button>
    <button class="btn btn-danger" onclick="closeModal(currentModalId);deleteContact('${contact.id}')">删除</button>
  `;
  
  window.currentModalId = showModal('联系人详情', body, footer);
}

function onGroupClick(groupId) {
  const group = appData.groups.find(g => g.id === groupId);
  if (!group) return;
  
  const memberNames = group.memberIds.map(id => {
    const c = appData.contacts.find(ct => ct.id === id);
    return c ? c.name : '未知';
  }).join('、');
  
  const body = `
    <div style="text-align:center;margin-bottom:14px;">
      <div id="profileAvatarWrap" style="display:flex;justify-content:center;" onclick="pickAvatarFor('group','${group.id}')" title="点一下换群头像">${getGroupAvatarHTML(group)}</div>
      <div id="profileNameText" style="font-size:18px;font-weight:500;margin-top:10px;cursor:pointer;" onclick="renameProfile('group','${group.id}')" title="点一下改群名">${group.name}</div>
      <div style="font-size:13px;color:var(--text-secondary);margin-top:4px;">${group.memberIds.length} 位成员</div>
      <div style="font-size:12px;color:var(--text-tertiary);margin-top:8px;line-height:1.5;">成员：${memberNames || '暂无成员'}</div>
    </div>
    <div class="ring-set-row"><label>群消息提示音</label>
      <select onchange="setGroupRingtone('${group.id}',this.value)">
        <option value="" ${!group.groupRingtone ? 'selected' : ''}>跟随全局</option>
        ${getRingtoneOptionsHtml(group.groupRingtone)}
      </select>
    </div>
    <div class="ring-set-row" style="border-bottom:1px solid var(--border-color);padding-bottom:12px;">
      <label>群会话免打扰</label>
      <div class="toggle ${group.groupDnd ? 'active' : ''}" style="margin-left:auto;" onclick="toggleGroupDnd('${group.id}')"></div>
    </div>
    <div class="setting-desc" style="font-size:11px;">开启后群消息不播提示音；红包领取通知音效不受群免打扰控制</div>
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>
    <button class="btn btn-primary" onclick="closeModal(currentModalId);selectConversation('${group.id}','group');switchPage('chat');">发消息</button>
    <button class="btn btn-secondary" onclick="closeModal(currentModalId);openCreateGroupModal(appData.groups.find(g=>g.id==='${group.id}'))">管理</button>
    <button class="btn btn-danger" onclick="closeModal(currentModalId);deleteGroup('${group.id}')">解散</button>
  `;
  
  window.currentModalId = showModal('群聊详情', body, footer);
}

document.getElementById('contactSearch').addEventListener('input', renderContacts);

// 信件搜索输入即时过滤
document.getElementById('letterSearch').addEventListener('input', renderLetters);

// ==================== 信件模块 ====================
// 信件筛选状态：all / pending / replied
let letterFilter = 'all';

function setLetterFilter(filter) {
  letterFilter = filter;
  document.querySelectorAll('#letterFilterTabs .letter-filter-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.filter === filter);
  });
  renderLetters();
}

// 获取信件状态：pending 等待回信 / sent 已寄出（超时未回）/ replied 已回复
function getLetterStatus(letter) {
  if (letter.replied) return 'replied';
  if (letter.replyAt > Date.now()) return 'pending';
  return 'sent';
}

function renderLetters() {
  const list = document.getElementById('lettersList');
  const searchTerm = document.getElementById('letterSearch')?.value?.trim().toLowerCase() || '';

  // 更新筛选标签上的数量角标
  const counts = { all: appData.letters.length, pending: 0, replied: 0 };
  appData.letters.forEach(l => {
    const st = getLetterStatus(l);
    if (st === 'pending') counts.pending++;
    if (st === 'replied') counts.replied++;
  });
  document.querySelectorAll('#letterFilterTabs .letter-filter-tab').forEach(tab => {
    const cnt = counts[tab.dataset.filter] || 0;
    const label = tab.dataset.filter === 'all' ? '全部' : tab.dataset.filter === 'pending' ? '等待回信' : '已回复';
    tab.innerHTML = label + (cnt > 0 ? `<span class="tab-count">${cnt}</span>` : '');
  });

  if (appData.letters.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-envelope-open"></i>
        <p>还没有信件</p>
        <p class="empty-subtitle">点击右上角写一封信</p>
      </div>
    `;
    return;
  }
  
  // 按时间倒序
  let sorted = [...appData.letters].sort((a, b) => b.createdAt - a.createdAt);

  // 状态筛选
  if (letterFilter !== 'all') {
    sorted = sorted.filter(l => getLetterStatus(l) === letterFilter);
  }

  // 关键词搜索：标题 / 内容 / 收件人 / 回信内容
  if (searchTerm) {
    sorted = sorted.filter(l =>
      (l.title || '').toLowerCase().includes(searchTerm) ||
      (l.content || '').toLowerCase().includes(searchTerm) ||
      (l.recipient || '').toLowerCase().includes(searchTerm) ||
      (l.replyContent || '').toLowerCase().includes(searchTerm)
    );
  }

  if (sorted.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-search"></i>
        <p>${searchTerm ? '没有匹配的信件' : '该分类下暂无信件'}</p>
      </div>
    `;
    return;
  }
  
  list.innerHTML = sorted.map(letter => {
    let statusText, statusClass, extraMeta = '';
    if (letter.deliverAt && letter.deliverAt > Date.now()) {
      const leftMin = Math.max(1, Math.round((letter.deliverAt - Date.now()) / 60000));
      statusText = '在途';
      statusClass = 'sent';
      extraMeta = `<span class="letter-eta"><i class="far fa-clock"></i> 约 ${leftMin} 分钟后送达</span>`;
    } else if (letter.replied) {
      statusText = '已回复';
      statusClass = 'replied';
    } else if (letter.replyAt > Date.now()) {
      statusText = '等待回信';
      statusClass = 'pending';
      // 显示预计回信时间
      const waitMs = letter.replyAt - Date.now();
      const waitHrs = waitMs / (60 * 60 * 1000);
      const eta = waitHrs >= 1
        ? `约 ${Math.floor(waitHrs)} 小时${Math.round(waitHrs % 1 * 60) > 0 ? ' ' + Math.round(waitHrs % 1 * 60) + ' 分' : ''}后`
        : `约 ${Math.max(1, Math.round(waitMs / (60 * 1000)))} 分钟后`;
      extraMeta = `<span class="letter-eta"><i class="far fa-clock"></i> ${eta}回信</span>`;
    } else {
      statusText = '已寄出';
      statusClass = 'sent';
    }
    
    // 预览转义并截断，防止长内容破坏布局
    const previewRaw = (letter.content || '').replace(/\s+/g, ' ').trim();
    const preview = previewRaw.length > 60 ? previewRaw.substring(0, 60) + '…' : previewRaw;
    
    return `
      <div class="letter-item" onclick="openLetterDetail('${letter.id}')">
        <div class="letter-title">
          <span>${escapeHtml(letter.title || '无标题')}</span>
          <span class="letter-status ${statusClass}">${statusText}</span>
        </div>
        <div class="letter-preview">${escapeHtml(preview)}</div>
        <div class="letter-meta">
          <span>${formatFullTime(letter.createdAt)}</span>
          <span>收件人：${escapeHtml(letter.recipient || '未知')}</span>
          ${letter.readAt ? '<span>· 对方已读</span>' : ''}
          ${extraMeta}
        </div>
      </div>
    `;
  }).join('');
}

function openWriteLetterModal() {
  const contactOptions = appData.contacts.map(c => 
    `<option value="${c.id}">${c.name}</option>`
  ).join('');
  
  const body = `
    <div class="form-group">
      <label>收件人</label>
      <select class="select" id="letterRecipient">
        ${contactOptions || '<option value="">请先添加联系人</option>'}
      </select>
    </div>
    <div class="form-group">
      <label>标题</label>
      <input type="text" class="input" id="letterTitle" placeholder="信件标题（可选）">
    </div>
    <div class="form-group">
      <label>内容 <span class="letter-word-count" id="letterWordCount">0 字</span></label>
      <textarea class="textarea" id="letterContent" placeholder="写下你想说的话..." rows="6" oninput="updateLetterWordCount()"></textarea>
    </div>
    <div class="form-group">
      <label>回信延迟（小时）</label>
      <div style="display:flex;gap:8px;align-items:center;">
        <input type="number" class="input" id="letterDelayInput" value="${appData.settings.letterDelayMin}" min="0" style="width:80px;">
        <span style="color:var(--text-secondary);">~</span>
        <input type="number" class="input" id="letterDelayMaxInput" value="${appData.settings.letterDelayMax}" min="1" style="width:80px;">
        <span style="color:var(--text-secondary);font-size:12px;">小时后回信</span>
      </div>
    </div>
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="sendLetter()">寄出</button>
  `;
  
  window.currentModalId = showModal('写新信', body, footer);
}

// 信件字数统计
function updateLetterWordCount() {
  const el = document.getElementById('letterWordCount');
  const textarea = document.getElementById('letterContent');
  if (!el || !textarea) return;
  const len = textarea.value.length;
  el.textContent = len + ' 字';
  el.classList.toggle('warn', len > 500);
}

function sendLetter() {
  const recipientId = document.getElementById('letterRecipient').value;
  if (!recipientId) {
    showToast('请选择收件人');
    return;
  }
  
  const content = document.getElementById('letterContent').value.trim();
  if (!content) {
    showToast('请输入信件内容');
    return;
  }
  
  const title = document.getElementById('letterTitle').value.trim();
  const delayMin = parseInt(document.getElementById('letterDelayInput').value) || appData.settings.letterDelayMin;
  const delayMax = parseInt(document.getElementById('letterDelayMaxInput').value) || appData.settings.letterDelayMax;
  
  const contact = appData.contacts.find(c => c.id === recipientId);
  
  const letter = {
    id: generateId(),
    recipientId,
    recipient: contact?.name || '未知',
    title,
    content,
    createdAt: Date.now(),
    deliverAt: Date.now() + Math.max(0, appData.settings.letterDeliverDelay || 0) * 60 * 1000,
    replyAt: Date.now() + randomInt(delayMin, delayMax) * 60 * 60 * 1000,
    replied: false,
    replyContent: ''
  };
  
  appData.letters.push(letter);
  saveData();
  closeModal(window.currentModalId);
  renderLetters();
  showToast('信件已寄出');
  
  // 安排回信
  scheduleLetterReply(letter.id);
}

function scheduleLetterReply(letterId) {
  const letter = appData.letters.find(l => l.id === letterId);
  if (!letter || letter.replied) return;
  
  const delay = letter.replyAt - Date.now();
  if (delay <= 0) {
    generateLetterReply(letterId);
    return;
  }
  
  setTimeout(() => {
    generateLetterReply(letterId);
  }, Math.min(delay, 2147483000)); // 防止setTimeout溢出
}

function generateLetterReply(letterId) {
  const letter = appData.letters.find(l => l.id === letterId);
  if (!letter || letter.replied) return;
  
  // 从收件人的生效词库生成回信（独立词库优先，只使用启用的分类）
  const allWords = [];
  getWordGroupsForKey('contact', letter.recipientId).forEach(g => {
    pushGroupWords(g, allWords);
  });
  
  const wordCountMin = appData.settings.letterWordCountMin || 3;
  const wordCountMax = appData.settings.letterWordCountMax || 5;
  const wordCount = Math.floor(Math.random() * (wordCountMax - wordCountMin + 1)) + wordCountMin;
  let reply = '';
  for (let i = 0; i < wordCount; i++) {
    reply += randomPick(allWords.length > 0 ? allWords : ['你好', '嗯嗯', '好的']);
    if (Math.random() < 0.3) reply += '，';
    else if (Math.random() < 0.2) reply += '。';
  }
  if (!reply.endsWith('。')) reply += '。';
  
  letter.replied = true;
  letter.replyContent = reply;
  letter.repliedAt = Date.now();
  saveData();
  renderLetters();
  
  if (appData.settings.desktopNotify) {
    showNotification('收到回信', `来自${letter.recipient}的回信`, {
      tag: 'letter-reply', force: true,
      onClick: () => switchPage('letters')
    });
  }
}

function openLetterDetail(letterId) {
  const letter = appData.letters.find(l => l.id === letterId);
  if (!letter) return;
  if (!letter.readAt) { letter.readAt = Date.now(); saveData(); renderLetters(); }
  
  const replyHTML = letter.replied ? `
    <div class="letter-reply">
      <div class="reply-label">${letter.recipient} 的回信</div>
      <div class="letter-body">${letter.replyContent}</div>
      <div style="font-size:11px;color:var(--text-tertiary);margin-top:10px;text-align:right;">
        ${formatFullTime(letter.repliedAt)}
      </div>
    </div>
  ` : `
    <div style="text-align:center;padding:20px;color:var(--text-secondary);">
      <i class="fas fa-clock" style="font-size:32px;margin-bottom:8px;"></i>
      <p>等待回信中...</p>
      <p style="font-size:12px;">预计 ${formatFullTime(letter.replyAt)} 左右收到回信</p>
    </div>
  `;
  
  const body = `
    <div class="letter-detail">
      <div class="letter-header">
        <h3>${letter.title || '无标题'}</h3>
        <div class="meta">
          收件人：${letter.recipient} · ${formatFullTime(letter.createdAt)}
        </div>
      </div>
      <div class="letter-body">${letter.content}</div>
      ${replyHTML}
    </div>
  `;
  
  const footer = `
    <button class="btn btn-danger" onclick="deleteLetter('${letter.id}')">删除</button>
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>
  `;
  
  window.currentModalId = showModal('信件详情', body, footer);
}

function deleteLetter(letterId) {
  if (!confirm('确定删除这封信吗？')) return;
  
  appData.letters = appData.letters.filter(l => l.id !== letterId);
  saveData();
  closeModal(window.currentModalId);
  renderLetters();
  showToast('已删除');
}

// ==================== 设置 - 头像 ====================
function openAvatarSetting() {
  const body = `
    <div style="text-align:center;">
      <div id="avatarSettingPreview" style="width:100px;height:100px;border-radius:50%;background:var(--primary);color:#fff;display:flex;align-items:center;justify-content:center;font-size:36px;margin:0 auto 20px;overflow:hidden;">
        ${appData.myProfile.avatar ? `<img src="${appData.myProfile.avatar}" style="width:100%;height:100%;object-fit:cover;">` : getInitial(appData.myProfile.nickname)}
      </div>
      <button class="btn btn-primary" onclick="document.getElementById('avatarUpload').click()">
        <i class="fas fa-upload"></i> 上传头像
      </button>
      <input type="file" id="avatarUpload" accept="image/*" style="display:none;" onchange="handleAvatarUpload(event)">
    </div>
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>
  `;
  
  window.currentModalId = showModal('我的头像', body, footer);
}

function handleAvatarUpload(event) {
  const file = event.target.files[0];
  if (file) {
    compressImageFile(file, 256, 0.82).then(base64 => {
      appData.myProfile.avatar = base64;
      saveData();
      document.getElementById('avatarSettingPreview').innerHTML = `<img src="${base64}" style="width:100%;height:100%;object-fit:cover;">`;
      updateMyAvatarPreview();
      renderChatMessages();
      showToast('头像已更新');
    });
  }
}

function updateMyAvatarPreview() {
  const preview = document.getElementById('myAvatarPreview');
  if (preview) {
    if (appData.myProfile.avatar) {
      preview.innerHTML = `<img src="${appData.myProfile.avatar}" alt="">`;
    } else {
      preview.textContent = getInitial(appData.myProfile.nickname);
    }
  }
  // 同步昵称显示
  const nameEl = document.getElementById('myNicknameText');
  if (nameEl) nameEl.textContent = appData.myProfile.nickname || '我';
}

function openNicknameSetting() {
  const body = `
    <div class="form-group">
      <label>昵称</label>
      <input type="text" class="input" id="nicknameInput" value="${appData.myProfile.nickname}" placeholder="请输入昵称">
    </div>
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="saveNickname()">保存</button>
  `;
  
  window.currentModalId = showModal('修改昵称', body, footer);
}

function saveNickname() {
  const nickname = document.getElementById('nicknameInput').value.trim();
  if (!nickname) {
    showToast('请输入昵称');
    return;
  }
  
  appData.myProfile.nickname = nickname;
  saveData();
  document.getElementById('myNicknameText').textContent = nickname;
  updateMyAvatarPreview();
  closeModal(window.currentModalId);
  showToast('昵称已更新');
}

// ==================== 设置 - 状态词库 ====================
function openStatusWordsModal() {
  const body = `
    <div style="display:flex;gap:8px;margin-bottom:12px;">
      <input type="text" class="input" id="newStatusWord" placeholder="输入新的状态词">
      <button class="btn btn-primary" style="padding:8px 16px;" onclick="addStatusWord()">添加</button>
    </div>
    <div id="statusWordsList" style="max-height:300px;overflow-y:auto;">
      ${renderStatusWordsList()}
    </div>
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>
  `;
  
  window.currentModalId = showModal('状态词库管理', body, footer);
}

function renderStatusWordsList() {
  return appData.statusWords.map((word, idx) => `
    <div style="display:flex;align-items:center;padding:8px 0;border-bottom:1px solid var(--border-color);gap:8px;">
      <span style="flex:1;">${word}</span>
      <button class="btn btn-danger" style="padding:4px 8px;font-size:12px;" onclick="deleteStatusWord(${idx})">删除</button>
    </div>
  `).join('');
}

function addStatusWord() {
  const input = document.getElementById('newStatusWord');
  const word = input.value.trim();
  if (!word) return;
  if (appData.statusWords.includes(word)) {
    showToast('该状态词已存在');
    return;
  }
  appData.statusWords.push(word);
  saveData();
  input.value = '';
  document.getElementById('statusWordsList').innerHTML = renderStatusWordsList();
}

function deleteStatusWord(idx) {
  if (appData.statusWords.length <= 1) {
    showToast('至少保留一个状态词');
    return;
  }
  appData.statusWords.splice(idx, 1);
  saveData();
  document.getElementById('statusWordsList').innerHTML = renderStatusWordsList();
}

// ==================== 设置 - 免打扰 ====================
function openDNDSetting(event) {
  if (event) event.stopPropagation();
  
  const body = `
    <div class="form-group">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <label style="margin:0;">启用免打扰</label>
        <div class="toggle ${appData.settings.dndEnabled ? 'active' : ''}" id="dndToggle" onclick="this.classList.toggle('active');appData.settings.dndEnabled=this.classList.contains('active');saveData();"></div>
      </div>
    </div>
    <div class="form-group">
      <label>开始时间</label>
      <input type="time" class="input" id="dndStartInput" value="${appData.settings.dndStart}">
    </div>
    <div class="form-group">
      <label>结束时间</label>
      <input type="time" class="input" id="dndEndInput" value="${appData.settings.dndEnd}">
    </div>
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="saveDNDSetting()">保存</button>
  `;
  
  window.currentModalId = showModal('免打扰设置', body, footer);
}

function saveDNDSetting() {
  appData.settings.dndStart = document.getElementById('dndStartInput').value;
  appData.settings.dndEnd = document.getElementById('dndEndInput').value;
  appData.settings.dndEnabled = document.getElementById('dndToggle').classList.contains('active');
  saveData();
  updateDNDText();
  closeModal(window.currentModalId);
  showToast('已保存');
}

function updateDNDText() {
  const el = document.getElementById('dndText');
  if (el) {
    if (appData.settings.dndEnabled) {
      el.textContent = `${appData.settings.dndStart} - ${appData.settings.dndEnd}`;
    } else {
      el.textContent = '未设置';
    }
  }
}

// ==================== 词条库管理 ====================
let currentMenuGroupId = null;

function getCurrentWordGroup() {
  const groups = getActiveWordGroups();
  return groups.find(g => g.id === getActiveWordGroupId()) || groups[0];
}

// 收集分组中未屏蔽的词条（供回复/回信/朋友圈等抽取使用，屏蔽字卡不参与）
function pushGroupWords(g, arr) {
  if (!g.disabled && g.items) {
    const blocked = g.blocked || [];
    if (blocked.length === 0) arr.push(...g.items);
    else g.items.forEach(w => { if (!blocked.includes(w)) arr.push(w); });
  }
}

function renderWordCategories() {
  const list = document.getElementById('wordCategoryList');
  const activeGroups = getActiveWordGroups();
  const activeId = getActiveWordGroupId();
  list.innerHTML = activeGroups.map(group => {
    const isActive = activeId === group.id;
    const count = group.items ? group.items.length : 0;
    return `
      <div class="word-group-item ${isActive ? 'active' : ''} ${group.disabled ? 'disabled' : ''}" 
           onclick="switchWordGroup('${group.id}')"
           style="--group-color: ${group.color};">
        <span class="group-dot" style="background: ${group.color};"></span>
        <span class="group-name">${escapeHtml(group.name)}</span>
        <span class="group-count">${count}</span>
        <div class="group-menu" onclick="event.stopPropagation(); toggleGroupMenu(event, '${group.id}')">
          <i class="fas fa-ellipsis-h"></i>
        </div>
      </div>
    `;
  }).join('') + `
    <div class="word-group-item add-group" onclick="addWordGroup()">
      <i class="fas fa-plus"></i> 新建分类
    </div>
  `;
}

function switchWordGroup(id) {
  const group = getActiveWordGroups().find(g => g.id === id);
  if (!group || group.disabled) return;
  setActiveWordGroupId(id);
  if (typeof wordSelected !== 'undefined') wordSelected.clear(); // 切换分类清空选择
  saveData();
  renderWordCategories();
  renderWordList();
  closeAllGroupMenus();
}

function toggleGroupMenu(e, id) {
  const menu = document.getElementById('globalGroupMenu');
  const group = getActiveWordGroups().find(g => g.id === id);
  const isOpen = menu.classList.contains('show') && currentMenuGroupId === id;
  
  closeAllGroupMenus();
  
  if (!isOpen && group) {
    currentMenuGroupId = id;
    
    // 更新菜单中的启用/禁用文字和图标
    const toggleText = document.getElementById('menuToggleText');
    const toggleIcon = menu.querySelectorAll('div')[1].querySelector('i');
    if (group.disabled) {
      toggleText.textContent = '启用';
      toggleIcon.className = 'fas fa-eye';
    } else {
      toggleText.textContent = '禁用';
      toggleIcon.className = 'fas fa-eye-slash';
    }
    
    // 计算菜单位置
    const rect = e.currentTarget.getBoundingClientRect();
    const menuWidth = 130;
    let left = rect.right - menuWidth + 8;
    let top = rect.bottom + 6;
    
    // 防止超出右边界
    if (left + menuWidth > window.innerWidth - 10) {
      left = window.innerWidth - menuWidth - 10;
    }
    // 防止超出左边界
    if (left < 10) left = 10;
    
    // 防止超出底部
    const menuHeight = 120;
    if (top + menuHeight > window.innerHeight - 10) {
      top = rect.top - menuHeight - 6;
    }
    
    menu.style.left = left + 'px';
    menu.style.top = top + 'px';
    
    // 延迟添加show类以触发过渡动画
    requestAnimationFrame(() => {
      menu.classList.add('show');
    });
  }
}

function closeAllGroupMenus() {
  const menu = document.getElementById('globalGroupMenu');
  if (menu) menu.classList.remove('show');
  currentMenuGroupId = null;
}

document.addEventListener('click', closeAllGroupMenus);

// 滚动和窗口大小改变时关闭菜单
window.addEventListener('scroll', closeAllGroupMenus, true);
window.addEventListener('resize', closeAllGroupMenus);

function addWordGroup() {
  showGroupEditModal(null);
}

function editWordGroup(id) {
  closeAllGroupMenus();
  const group = getActiveWordGroups().find(g => g.id === id);
  if (group) showGroupEditModal(group);
}

function showGroupEditModal(group) {
  const isEdit = !!group;
  const colors = ['#89b8e8', '#b8a8e0', '#86c9b4', '#d8b89c', '#e8a5b8', '#6ec2bc', '#8e9ce0', '#e8a880', '#f0a4b4', '#78c4a8'];
  const selectedColor = group ? group.color : colors[0];
  
  const body = `
    <div class="form-group">
      <label>分类名称</label>
      <input type="text" class="input" id="groupNameInput" placeholder="请输入分类名称" value="${isEdit ? escapeHtml(group.name) : ''}">
    </div>
    <div class="form-group">
      <label>分类颜色</label>
      <div class="color-picker">
        ${colors.map(c => `
          <div class="color-option ${c === selectedColor ? 'active' : ''}" 
               style="background: ${c};"
               data-color="${c}"
               onclick="selectGroupColor('${c}')"></div>
        `).join('')}
      </div>
    </div>
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="saveGroupEdit(${isEdit ? `'${group.id}'` : 'null'})">
      ${isEdit ? '保存' : '创建'}
    </button>
  `;
  
  window.currentModalId = showModal(isEdit ? '编辑分类' : '新建分类', body, footer);
  
  // 初始化颜色选择
  setTimeout(() => {
    window._selectedGroupColor = selectedColor;
  }, 50);
}

function selectGroupColor(color) {
  window._selectedGroupColor = color;
  document.querySelectorAll('.color-option').forEach(el => {
    el.classList.toggle('active', el.dataset.color === color);
  });
}

function saveGroupEdit(id) {
  const name = document.getElementById('groupNameInput').value.trim();
  if (!name) {
    showToast('请输入分类名称');
    return;
  }
  
  const color = window._selectedGroupColor || '#89b8e8';
  const activeGroups = getActiveWordGroups();
  const isEdit = !!id;
  
  if (id) {
    // 编辑
    const group = activeGroups.find(g => g.id === id);
    if (group) {
      group.name = name;
      group.color = color;
    }
  } else {
    // 新建
    const newGroup = {
      id: 'grp_' + Date.now(),
      name: name,
      color: color,
      disabled: false,
      _collapsed: false,
      items: []
    };
    activeGroups.push(newGroup);
    setActiveWordGroupId(newGroup.id);
  }
  
  saveData();
  renderWordCategories();
  renderWordList();
  closeModal(window.currentModalId);
  showToast(isEdit ? '已保存' : '已创建');
}

function toggleGroupDisabled(id) {
  closeAllGroupMenus();
  const activeGroups = getActiveWordGroups();
  const group = activeGroups.find(g => g.id === id);
  if (!group) return;
  group.disabled = !group.disabled;
  // 如果当前选中的分类被禁用，切换到第一个可用分类
  if (group.disabled && getActiveWordGroupId() === id) {
    const firstActive = activeGroups.find(g => !g.disabled);
    if (firstActive) setActiveWordGroupId(firstActive.id);
  }
  saveData();
  renderWordCategories();
  renderWordList();
  showToast(group.disabled ? '已禁用' : '已启用');
}

function deleteWordGroup(id) {
  closeAllGroupMenus();
  const activeGroups = getActiveWordGroups();
  const group = activeGroups.find(g => g.id === id);
  if (!group) return;
  if (activeGroups.length <= 1) {
    showToast('至少保留一个分类');
    return;
  }
  if (!confirm(`确定删除分类"${group.name}"吗？该分类下的所有词条也会被删除。`)) return;
  
  const idx = activeGroups.findIndex(g => g.id === id);
  activeGroups.splice(idx, 1);
  
  // 如果删除的是当前分类，切换到第一个
  if (getActiveWordGroupId() === id) {
    setActiveWordGroupId(activeGroups[0].id);
  }
  
  saveData();
  renderWordCategories();
  renderWordList();
  showToast('已删除');
}

// 字卡库：搜索 / 排序 / 屏蔽 / 批量管理状态
let wordSearchQuery = '';
let wordSortMode = 'default'; // default | asc | desc（仅影响显示）
let wordManageMode = false;
let wordSelected = new Set(); // 存放真实索引

// 生成当前分类的显示列表（含真实索引映射，过滤+排序不影响原始顺序）
function getWordDisplayList() {
  const group = getCurrentWordGroup();
  const words = group ? (group.items || []) : [];
  const blocked = group && group.blocked ? group.blocked : [];
  let list = words.map((w, i) => ({ w, i, blocked: blocked.includes(w) }));
  const q = wordSearchQuery.trim().toLowerCase();
  if (q) list = list.filter(x => x.w.toLowerCase().includes(q));
  if (wordSortMode === 'asc') list = list.slice().sort((a, b) => a.w.localeCompare(b.w, 'zh'));
  else if (wordSortMode === 'desc') list = list.slice().sort((a, b) => b.w.localeCompare(a.w, 'zh'));
  else if (wordSortMode === 'freq') list = list.slice().sort((a, b) => ((appData.wordUsage || {})[b.w] || 0) - ((appData.wordUsage || {})[a.w] || 0) || a.w.localeCompare(b.w, 'zh'));
  return list;
}

function updateWordManageBar() {
  const el = document.getElementById('wordManageCount');
  if (el) el.textContent = wordManageMode ? `已选 ${wordSelected.size} 项` : '';
}

function renderWordList() {
  const list = document.getElementById('wordList');
  const group = getCurrentWordGroup();
  const words = group ? (group.items || []) : [];
  const display = getWordDisplayList();

  if (words.length === 0) {
    list.innerHTML = '<div class="empty-state" style="padding:30px;"><i class="fas fa-book-open" style="font-size:32px;"></i><p>暂无词条，添加一些吧</p></div>';
    updateWordManageBar();
    return;
  }
  if (display.length === 0) {
    list.innerHTML = '<div class="empty-state" style="padding:30px;"><i class="fas fa-search" style="font-size:32px;"></i><p>没有匹配的词条</p></div>';
    updateWordManageBar();
    return;
  }

  list.innerHTML = display.map(x => `
    <div class="word-item ${x.blocked ? 'word-blocked' : ''}">
      ${wordManageMode
        ? `<input type="checkbox" class="word-check" ${wordSelected.has(x.i) ? 'checked' : ''} onchange="toggleWordSelect(${x.i})">`
        : `<span class="word-index">${x.i + 1}</span>`}
      <span class="word-text">${escapeHtml(x.w)}</span>
      <div class="word-actions">
        <button onclick="toggleWordBlocked(${x.i})" title="${x.blocked ? '取消屏蔽' : '屏蔽'}"><i class="fas ${x.blocked ? 'fa-eye' : 'fa-eye-slash'}"></i></button>
        <button onclick="editWord(${x.i})" title="编辑"><i class="fas fa-edit"></i></button>
        <button onclick="openMoveWordsModal(${x.i})" title="移动到别的分类"><i class="fas fa-folder-open"></i></button>
        <button onclick="deleteWord(${x.i})" title="删除"><i class="fas fa-trash"></i></button>
      </div>
    </div>
  `).join('');
  updateWordManageBar();
}

// 屏蔽 / 取消屏蔽单条字卡（屏蔽后不参与回复抽取）
function toggleWordBlocked(idx) {
  const group = getCurrentWordGroup();
  if (!group || !group.items) return;
  if (!group.blocked) group.blocked = [];
  const w = group.items[idx];
  const bi = group.blocked.indexOf(w);
  if (bi >= 0) group.blocked.splice(bi, 1);
  else group.blocked.push(w);
  saveData();
  renderWordList();
  showToast(bi >= 0 ? '已取消屏蔽' : '已屏蔽');
}

// 批量管理模式
function toggleWordManageMode() {
  wordManageMode = !wordManageMode;
  if (!wordManageMode) wordSelected.clear();
  const bar = document.getElementById('wordManageBar');
  const btn = document.getElementById('wordManageBtn');
  if (bar) bar.style.display = wordManageMode ? 'flex' : 'none';
  if (btn) {
    btn.classList.toggle('btn-primary', wordManageMode);
    btn.classList.toggle('btn-secondary', !wordManageMode);
  }
  renderWordList();
}

function toggleWordSelect(idx) {
  if (wordSelected.has(idx)) wordSelected.delete(idx);
  else wordSelected.add(idx);
  updateWordManageBar();
}

function wordSelectAll() {
  const display = getWordDisplayList();
  const allSelected = display.length > 0 && display.every(x => wordSelected.has(x.i));
  display.forEach(x => {
    if (allSelected) wordSelected.delete(x.i);
    else wordSelected.add(x.i);
  });
  renderWordList();
}

// 批量删除选中字卡
function batchDeleteWords() {
  if (wordSelected.size === 0) {
    showToast('请先选择词条');
    return;
  }
  if (!confirm(`确定删除选中的 ${wordSelected.size} 条词条吗？`)) return;
  const group = getCurrentWordGroup();
  [...wordSelected].sort((a, b) => b - a).forEach(i => group.items.splice(i, 1));
  // 清理屏蔽表中已不存在的词
  if (group.blocked) group.blocked = group.blocked.filter(w => group.items.includes(w));
  wordSelected.clear();
  saveData();
  renderWordList();
  renderWordCategories();
  showToast('已删除');
}

// 移动字卡到别的分类（单条传 idx，批量不传参）
function openMoveWordsModal(singleIdx) {
  const group = getCurrentWordGroup();
  const targets = getActiveWordGroups().filter(g => g.id !== group.id);
  if (targets.length === 0) {
    showToast('没有其他分类，请先新建');
    return;
  }
  const idxs = (typeof singleIdx === 'number') ? [singleIdx] : [...wordSelected];
  if (idxs.length === 0) {
    showToast('请先选择词条');
    return;
  }
  window._moveWordIdxs = idxs;
  const body = `
    <div style="display:flex;flex-direction:column;gap:8px;">
      ${targets.map(g => `
        <button class="btn btn-secondary" style="text-align:left;" onclick="confirmMoveWords('${g.id}')">
          <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${g.color};margin-right:8px;"></span>
          ${escapeHtml(g.name)}（${(g.items || []).length} 条）
        </button>
      `).join('')}
    </div>
  `;
  const footer = `<button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>`;
  window.currentModalId = showModal(`移动 ${idxs.length} 条词条到…`, body, footer);
}

function confirmMoveWords(targetId) {
  const group = getCurrentWordGroup();
  const target = getActiveWordGroups().find(g => g.id === targetId);
  const idxs = (window._moveWordIdxs || []).slice().sort((a, b) => b - a);
  if (!target || idxs.length === 0) {
    closeModal(window.currentModalId);
    return;
  }
  if (!target.items) target.items = [];
  let moved = 0;
  idxs.forEach(i => {
    const w = group.items[i];
    if (typeof w === 'string') {
      if (!target.items.includes(w)) target.items.push(w); // 自动去重
      group.items.splice(i, 1);
      moved++;
    }
  });
  if (group.blocked) group.blocked = group.blocked.filter(w => group.items.includes(w));
  wordSelected.clear();
  window._moveWordIdxs = null;
  saveData();
  closeModal(window.currentModalId);
  renderWordCategories();
  renderWordList();
  showToast(`已移动 ${moved} 条到"${target.name}"`);
}

function addWord() {
  const input = document.getElementById('newWordInput');
  const word = input.value.trim();
  if (!word) return;
  
  const group = getCurrentWordGroup();
  if (!group.items) group.items = [];
  
  if (group.items.includes(word)) {
    showToast('该词条已存在');
    return;
  }
  
  group.items.push(word);
  saveData();
  input.value = '';
  renderWordList();
  renderWordCategories();
  showToast('已添加');
}

function editWord(idx) {
  const group = getCurrentWordGroup();
  const words = group.items || [];
  const newWord = prompt('编辑词条：', words[idx]);
  if (newWord === null || !newWord.trim()) return;
  
  words[idx] = newWord.trim();
  saveData();
  renderWordList();
  showToast('已保存');
}

function deleteWord(idx) {
  if (!confirm('确定删除该词条吗？')) return;
  const group = getCurrentWordGroup();
  group.items.splice(idx, 1);
  saveData();
  renderWordList();
  renderWordCategories();
  showToast('已删除');
}

function openImportWordsModal() {
  const body = `
    <div style="margin-bottom:12px;padding:10px 12px;background:var(--primary-soft);border-radius:8px;font-size:12px;color:var(--primary);">
      <i class="fas fa-info-circle"></i> 支持格式：JSON数组、每行一词、【分组名】分行格式、字卡库导出文件。<br>
      批量添加时每一行一个字卡，单独一行写【分组名称】则该行以下内容归入此分组（选"智能识别分类"生效）。
    </div>
    <textarea class="textarea" id="importWordsText" placeholder="粘贴词条内容，或点击下方从文件导入..." rows="6"></textarea>
    <div style="margin-top:10px;display:flex;gap:8px;">
      <input type="file" id="importWordsFile" accept=".json,.txt" style="display:none;" onchange="handleImportWordsFile(event)">
      <button class="btn btn-secondary" style="flex:1;" onclick="document.getElementById('importWordsFile').click()">
        <i class="fas fa-file-import"></i> 从文件导入
      </button>
    </div>
    <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border-color);">
      <div style="font-size:13px;font-weight:500;margin-bottom:8px;">导入方式</div>
      <div style="display:flex;gap:8px;">
        <button class="btn btn-primary" style="flex:1;padding:8px;font-size:12px;" onclick="importWordsFromText('current')">
          导入到当前分类
        </button>
        <button class="btn btn-secondary" style="flex:1;padding:8px;font-size:12px;" onclick="importWordsFromText('smart')">
          智能识别分类
        </button>
      </div>
    </div>
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
  `;
  
  window.currentModalId = showModal('批量导入词条', body, footer);
}

function handleImportWordsFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    document.getElementById('importWordsText').value = e.target.result;
  };
  reader.readAsText(file);
}

function importWordsFromText(mode) {
  const text = document.getElementById('importWordsText').value.trim();
  if (!text) {
    showToast('请输入或选择内容');
    return;
  }
  
  let importData = null;
  let isGroupFormat = false;
  
  // 尝试解析JSON
  try {
    importData = JSON.parse(text);
    // 检测是否为带分类的格式
    if (importData.customReplyGroups && Array.isArray(importData.customReplyGroups)) {
      isGroupFormat = true;
    } else if (Array.isArray(importData) && importData.length > 0 && typeof importData[0] === 'object' && importData[0].items) {
      // 直接是分组数组
      isGroupFormat = true;
      importData = { customReplyGroups: importData };
    }
    // 兼容无分类格式：{ customReplies: [...] } / { words: [...] }
    if (!isGroupFormat && importData && !Array.isArray(importData) && typeof importData === 'object') {
      var flat = importData.customReplies || importData.words || importData.replies;
      if (Array.isArray(flat)) importData = flat;
    }
  } catch (e) {
    // 不是JSON，按纯文本处理（支持【分组名】行：该行为分组，以下内容归入当前分组）
    const lines = text.split('\n');
    const hasGroupHeaders = lines.some(l => /^【.+】\s*$/.test(l.trim()));
    if (hasGroupHeaders) {
      const groups = [];
      let cur = null;
      lines.forEach(l => {
        const t = l.trim();
        if (!t) return;
        const m = t.match(/^【(.+)】\s*$/);
        if (m) {
          cur = { name: m[1].trim(), items: [] };
          groups.push(cur);
        } else {
          if (!cur) {
            cur = { name: '未分组', items: [] };
            groups.push(cur);
          }
          if (!cur.items.includes(t)) cur.items.push(t); // 自动去重
        }
      });
      importData = { customReplyGroups: groups };
      isGroupFormat = true;
    } else {
      importData = lines.map(w => w.trim()).filter(w => w);
    }
  }
  
  let totalCount = 0;
  let groupCount = 0;
  
  if (isGroupFormat && mode === 'smart') {
    // 智能识别：按分类导入（导入到当前生效库）
    const groups = importData.customReplyGroups;
    const activeGroups = getActiveWordGroups();
    groups.forEach(grp => {
      if (!grp.items || !Array.isArray(grp.items)) return;
      
      // 查找同名分类，没有则新建
      let existing = activeGroups.find(g => g.name === grp.name);
      if (!existing) {
        existing = {
          id: 'grp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
          name: grp.name,
          color: grp.color || getRandomColor(),
          disabled: grp.disabled || false,
          _collapsed: grp._collapsed || false,
          items: []
        };
        activeGroups.push(existing);
        groupCount++;
      }
      
      if (!existing.items) existing.items = [];
      
      grp.items.forEach(w => {
        if (typeof w === 'string' && w.trim() && !existing.items.includes(w.trim())) {
          existing.items.push(w.trim());
          totalCount++;
        }
      });
    });
    
    showToast(`导入 ${totalCount} 条词条，${groupCount > 0 ? '新建 ' + groupCount + ' 个分类' : '合并到已有分类'}`);
  } else {
    // 导入到当前分类
    let words = [];
    if (Array.isArray(importData)) {
      words = importData;
    } else if (isGroupFormat) {
      // 带分类格式但选择了导入当前分类，提取所有词条
      importData.customReplyGroups.forEach(grp => {
        if (grp.items && Array.isArray(grp.items)) {
          words = words.concat(grp.items);
        }
      });
    }
    
    const group = getCurrentWordGroup();
    if (!group.items) group.items = [];
    
    words.forEach(w => {
      if (typeof w === 'string' && w.trim() && !group.items.includes(w.trim())) {
        group.items.push(w.trim());
        totalCount++;
      }
    });
    
    showToast(`成功导入 ${totalCount} 条词条到"${group.name}"`);
  }
  
  saveData();
  renderWordCategories();
  renderWordList();
  closeModal(window.currentModalId);
}

function getRandomColor() {
  const colors = ['#89b8e8', '#b8a8e0', '#86c9b4', '#d8b89c', '#e8a5b8', '#6ec2bc', '#8e9ce0', '#e8a880'];
  return colors[Math.floor(Math.random() * colors.length)];
}

function exportWords() {
  // 导出为 customReplyGroups 格式，兼容字卡库格式（导出当前生效库）
  const allWords = [];
  const customReplyGroups = getActiveWordGroups().map(g => ({
    id: g.id,
    name: g.name,
    color: g.color,
    disabled: g.disabled,
    items: g.items || [],
    _collapsed: g._collapsed
  }));
  
  customReplyGroups.forEach(g => {
    allWords.push(...g.items);
  });
  
  const exportData = {
    exportDate: new Date().toISOString(),
    modules: ['replies'],
    customReplies: allWords,
    customReplyGroups: customReplyGroups,
    _groupExport: true,
    _groupExportType: 'replies'
  };
  
  const convSuffix = isConvWordsEnabled() ? '_' + getCurrentConvName() : '';
  downloadJSON(exportData, '词条库' + convSuffix + '_' + new Date().toISOString().slice(0,10) + '.json');
  showToast('已导出 ' + allWords.length + ' 条词条' + (isConvWordsEnabled() ? '（' + getCurrentConvName() + ' 专属）' : ''));
}

// 导出为 TXT（【分组名】分行格式，每行一个字卡，可用"智能识别分类"原样导回）
function exportWordsTxt() {
  const groups = getActiveWordGroups();
  const lines = [];
  groups.forEach(g => {
    lines.push(`【${g.name}】`);
    (g.items || []).forEach(w => lines.push(w));
    lines.push('');
  });
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const convSuffix = isConvWordsEnabled() ? '_' + getCurrentConvName() : '';
  a.download = '字卡库' + convSuffix + '_' + new Date().toISOString().slice(0,10) + '.txt';
  a.click();
  URL.revokeObjectURL(a.href);
  const total = groups.reduce((s, g) => s + (g.items ? g.items.length : 0), 0);
  showToast('已导出 ' + total + ' 条字卡（TXT）');
}

function clearWords() {
  const group = getCurrentWordGroup();
  if (!confirm(`确定清空分类"${group.name}"下的所有词条吗？`)) return;
  group.items = [];
  saveData();
  renderWordList();
  renderWordCategories();
  showToast('已清空');
}

function clearAllWords() {
  const groups = getActiveWordGroups();
  let total = 0;
  groups.forEach(g => { if (g.items) total += g.items.length; });
  if (!total) { showToast('词条已经是空的'); return; }
  const scope = isConvWordsEnabled() ? '当前联系人的专属词库' : '全局词库';
  if (!confirm(`确定清空${scope}里的全部 ${total} 条词条吗？
所有分类一起清，分类本身保留。`)) return;
  groups.forEach(g => { g.items = []; });
  saveData();
  renderWordList();
  renderWordCategories();
  showToast('已清空 ' + total + ' 条词条');
}

// ==================== 表情管理 ====================
function openAddMyEmojiModal() {
  openAddEmojiModal('my');
}

function openAddOtherEmojiModal() {
  openAddEmojiModal('other');
}

function openAddEmojiModal(type) {
  const body = `
    <p style="margin-bottom:12px;font-size:13px;color:var(--text-secondary);">
      选择图片添加到${type === 'my' ? '我的' : '对方'}表情库
    </p>
    <input type="file" id="emojiUploadInput" accept="image/*" multiple style="display:none;" onchange="handleEmojiUpload(event, '${type}')">
    <div style="text-align:center;padding:30px;border:2px dashed var(--border-color);border-radius:8px;cursor:pointer;" 
         onclick="document.getElementById('emojiUploadInput').click()">
      <i class="fas fa-cloud-upload-alt" style="font-size:36px;color:var(--text-tertiary);margin-bottom:8px;display:block;"></i>
      <p style="color:var(--text-secondary);">点击或拖拽上传图片</p>
      <p style="font-size:12px;color:var(--text-tertiary);margin-top:4px;">支持多选</p>
    </div>
  `;
  
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>
  `;
  
  window.currentModalId = showModal(`添加${type === 'my' ? '我的' : '对方'}表情`, body, footer);
}

function handleEmojiUpload(event, type) {
  const files = Array.from(event.target.files);
  if (files.length === 0) return;
  
  Promise.all(files.map(file => fileToBase64(file))).then(emojis => {
    if (type === 'my') {
      appData.myEmojis.push(...emojis);
    } else {
      appData.otherEmojis.push(...emojis);
    }
    saveData();
    renderEmojiLists();
    closeModal(window.currentModalId);
    showToast(`已添加 ${emojis.length} 个表情`);
  });
}

function renderEmojiLists() {
  const myList = document.getElementById('myEmojiList');
  const otherList = document.getElementById('otherEmojiList');
  
  if (myList) {
    if (appData.myEmojis.length === 0) {
      myList.innerHTML = '<div class="empty-state" style="padding:20px;grid-column:1/-1;"><p style="font-size:12px;">暂无表情</p></div>';
    } else {
      myList.innerHTML = appData.myEmojis.map((emoji, idx) => `
        <div class="emoji-item custom-emoji-item" style="position:relative;" onclick="deleteEmoji('my', ${idx})">
          <img src="${emoji}" alt="">
          <div style="position:absolute;top:0;right:0;width:16px;height:16px;background:var(--danger);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;opacity:0;transition:opacity 0.2s;" class="emoji-del-btn">
            <i class="fas fa-times"></i>
          </div>
        </div>
      `).join('');
    }
  }
  
  if (otherList) {
    if (appData.otherEmojis.length === 0) {
      otherList.innerHTML = '<div class="empty-state" style="padding:20px;grid-column:1/-1;"><p style="font-size:12px;">暂无表情</p></div>';
    } else {
      otherList.innerHTML = appData.otherEmojis.map((emoji, idx) => `
        <div class="emoji-item custom-emoji-item" style="position:relative;" onclick="deleteEmoji('other', ${idx})">
          <img src="${emoji}" alt="">
          <div style="position:absolute;top:0;right:0;width:16px;height:16px;background:var(--danger);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;" class="emoji-del-btn">
            <i class="fas fa-times"></i>
          </div>
        </div>
      `).join('');
    }
  }
}

function deleteEmoji(type, idx) {
  if (!confirm('确定删除该表情吗？')) return;
  if (type === 'my') {
    appData.myEmojis.splice(idx, 1);
  } else {
    appData.otherEmojis.splice(idx, 1);
  }
  saveData();
  renderEmojiLists();
  showToast('已删除');
}

function clearMyEmojis() {
  if (!confirm('确定清空我的所有表情吗？')) return;
  appData.myEmojis = [];
  saveData();
  renderEmojiLists();
  showToast('已清空');
}

function clearOtherEmojis() {
  if (!confirm('确定清空对方所有表情吗？')) return;
  appData.otherEmojis = [];
  saveData();
  renderEmojiLists();
  showToast('已清空');
}

// ==================== 数据备份 ====================

function importAllData(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (typeof data !== 'object' || data === null) throw new Error('格式错误');
      if (!confirm('导入将覆盖现有数据（自动校验并修复脏字段），确定继续吗？')) return;
      
      appData = { ...appData, ...data };
      loadData();   // loadData 内含全部字段校验与自动修复逻辑
      saveData();
      location.reload();
    } catch (err) {
      showToast('文件格式错误');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

function clearAllDataConfirm() {
  if (!confirm('警告：此操作将删除所有数据，包括联系人、聊天记录、信件、词条等，且不可恢复！确定继续吗？')) return;
  if (!confirm('真的要清空全部数据吗？')) return;
  
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
}

// ==================== 通话 ====================
let callState = {
  active: false,
  type: 'outgoing', // outgoing, incoming, connected
  chatType: 'contact', // 'contact' 或 'group'
  chatId: null,
  members: [], // 参与通话的成员 [{id, name, avatar}]
  contactId: null,
  contactName: '',
  contactAvatar: '',
  startTime: 0,
  timerInterval: null,
  muted: false,
  minimized: false
};

function startCall() {
  if (callState.active) {
    showToast('当前已有通话进行中');
    return;
  }
  if (!appData.currentChatId) {
    showToast('请先选择一个联系人或群聊');
    return;
  }
  
  if (appData.currentChatType === 'group') {
    // 群聊：弹出成员选择器（可指定成员或多人通话）
    openGroupCallPicker();
  } else if (appData.currentChatType === 'contact') {
    const contact = appData.contacts.find(c => c.id === appData.currentChatId);
    if (!contact) return;
    beginCall('contact', contact.id);
  }
}

// ===== 群聊通话成员选择器 =====
function openGroupCallPicker() {
  const group = appData.groups.find(g => g.id === appData.currentChatId);
  if (!group) return;
  
  // 清理残留的选择器弹窗（含关闭动画期间的所有情况，避免出现重复ID）
  document.querySelectorAll('#modalContainer .call-member-list').forEach(list => {
    const overlay = list.closest('.modal-overlay');
    if (overlay) overlay.remove();
  });
  window.callPickerModalId = null;
  
  const members = group.memberIds
    .map(id => appData.contacts.find(c => c.id === id))
    .filter(Boolean);
  
  if (members.length === 0) {
    showToast('该群聊暂无可通话的成员');
    return;
  }
  
  const body = `
    <div class="call-picker-tip">勾选成员后点击「呼叫选中成员」进行指定通话（选1人为单聊通话，多人则为多人通话）；也可直接发起全员多人通话。</div>
    <button class="call-all-btn" onclick="startGroupCallFromPicker('all')">
      <i class="fas fa-users"></i> 全员多人通话（${members.length}人）
    </button>
    <div class="call-member-list" id="callMemberList">
      ${members.map(m => `
        <label class="call-member-item" data-id="${m.id}" onclick="toggleCallMemberItem(this, event)">
          <input type="checkbox" class="call-member-check" value="${m.id}">
          <span class="call-member-avatar">${m.avatar ? `<img src="${m.avatar}" alt="">` : getInitial(m.name)}</span>
          <span class="call-member-name">${escapeHtml(m.name)}</span>
        </label>`).join('')}
    </div>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="closeCallPicker()">取消</button>
    <button class="btn btn-primary" onclick="startGroupCallFromPicker('selected')"><i class="fas fa-phone"></i> 呼叫选中成员</button>
  `;
  window.callPickerModalId = showModal('发起群聊通话 · ' + escapeHtml(group.name), body, footer);
}

function toggleCallMemberItem(labelEl, event) {
  // 点击整行切换勾选状态（点击checkbox本身时交给原生处理）
  if (event.target.classList.contains('call-member-check')) return;
  event.preventDefault();
  const cb = labelEl.querySelector('.call-member-check');
  cb.checked = !cb.checked;
  labelEl.classList.toggle('checked', cb.checked);
}

function closeCallPicker() {
  if (window.callPickerModalId) {
    closeModal(window.callPickerModalId);
    window.callPickerModalId = null;
  }
}

function startGroupCallFromPicker(mode) {
  const group = appData.groups.find(g => g.id === appData.currentChatId);
  if (!group) return;
  
  let memberIds;
  if (mode === 'all') {
    memberIds = group.memberIds.filter(id => appData.contacts.find(c => c.id === id));
  } else {
    // 限定在当前选择器弹窗内读取勾选状态，避免与其他弹窗串扰
    const pickerEl = window.callPickerModalId ? document.getElementById(window.callPickerModalId) : null;
    if (!pickerEl) return;
    pickerEl.querySelectorAll('.call-member-item').forEach(labelEl => {
      const cb = labelEl.querySelector('.call-member-check');
      labelEl.classList.toggle('checked', cb.checked);
    });
    memberIds = Array.from(pickerEl.querySelectorAll('.call-member-check:checked')).map(i => i.value);
  }
  
  if (!memberIds.length) {
    showToast('请至少勾选1位成员');
    return;
  }
  
  closeCallPicker();
  beginCall('group', group.id, memberIds);
}

// ===== 发起通话（联系人与群聊统一入口）=====
function beginCall(chatType, chatId, memberIds = []) {
  if (callState.active) return;
  
  // 解析通话成员
  let members = [];
  if (chatType === 'group') {
    members = memberIds.map(id => {
      const c = appData.contacts.find(x => x.id === id);
      return c ? { id: c.id, name: c.name, avatar: c.avatar } : null;
    }).filter(Boolean);
    if (members.length === 0) return;
  }
  
  let displayName = '';
  let displayAvatar = '';
  if (chatType === 'group') {
    const group = appData.groups.find(g => g.id === chatId);
    if (!group) return;
    if (members.length === 1) {
      // 指定单人通话：显示该成员
      displayName = members[0].name;
      displayAvatar = members[0].avatar;
    } else {
      // 多人通话：显示群名称与群头像
      displayName = group.name;
      displayAvatar = group.avatar;
    }
  } else {
    const contact = appData.contacts.find(c => c.id === chatId);
    if (!contact) return;
    displayName = contact.name;
    displayAvatar = contact.avatar;
    members = [{ id: contact.id, name: contact.name, avatar: contact.avatar }];
  }
  
  callState = {
    active: true,
    type: 'outgoing',
    chatType,
    chatId,
    members,
    contactId: members.length === 1 ? members[0].id : null,
    contactName: displayName,
    contactAvatar: displayAvatar,
    startTime: 0,
    timerInterval: null,
    muted: false,
    minimized: false
  };
  
  updateCallUI();
  document.getElementById('callModal').classList.add('show');
  document.getElementById('callAcceptBtn').style.display = 'none';

  // 应用该会话的独立通话背景（会话级优先，回退全局）
  applyCallBg(getConvKey(chatType, chatId));

  // 对方自动接听
  setTimeout(() => {
    if (callState.active && callState.type === 'outgoing') {
      acceptCall();
    }
  }, randomInt(2000, 5000));
}

// 获取当前通话记录写入的key
function getCallRecordKey() {
  return (callState.chatType === 'group' ? 'group_' : 'contact_') + callState.chatId;
}

function acceptCall() {
  if (!callState.active) return;

  // 记录接听前的通话方向（呼入的通话记录归对方一侧）
  const wasIncoming = callState.type === 'incoming';

  // 接听后停止来电铃声
  stopAllSounds();

  callState.type = 'connected';
  callState.startTime = Date.now();
  
  document.getElementById('callStatus').textContent = '通话中...';
  document.getElementById('callTimer').style.display = 'block';
  document.getElementById('callAcceptBtn').style.display = 'none';
  
  // 开始计时
  callState.timerInterval = setInterval(updateCallTimer, 1000);
  
  // 写入聊天记录
  const key = getCallRecordKey();
  let callContent, callSender;
  if (callState.chatType === 'group') {
    const names = callState.members.map(m => m.name);
    callContent = callState.members.length > 1
      ? `发起多人语音通话（${callState.members.length}人：${names.join('、')}）`
      : `发起语音通话（与 ${names[0]}）`;
    callSender = getSelfId();
  } else if (wasIncoming) {
    // 对方打来的电话：记录归对方一侧
    callContent = '语音通话（呼入）';
    callSender = callState.contactId;
  } else {
    callContent = '语音通话（呼出）';
    callSender = getSelfId();
  }
  if (!appData.chatRecords[key]) appData.chatRecords[key] = [];
  appData.chatRecords[key].push({
    type: 'call',
    content: callContent,
    sender: callSender,
    time: Date.now(),
    callDirection: wasIncoming ? 'incoming' : 'outgoing',
    callChatType: callState.chatType || 'contact'
  });
  // 记住是哪一条，挂断时按它回写时长（中间来多少消息都不丢）
  callState.recordKey = key;
  callState.recordIndex = appData.chatRecords[key].length - 1;
  saveData();
  renderChatMessages();
  renderConversations();
}

// v33：通话时长统一 时:分:秒
function formatCallDuration(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s2 = sec % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s2).padStart(2, '0');
}
// v33：按索引/回溯找那条通话记录
function findCallRecord(arr, idx) {
  if (!arr || !arr.length) return null;
  if (typeof idx === 'number' && arr[idx] && arr[idx].type === 'call') return arr[idx];
  for (let i = arr.length - 1; i >= 0; i--) {
    if (arr[i].type === 'call') return arr[i];
  }
  return null;
}
// v33：通知图标（不再落成系统默认的 G）
function appNotifyIcon() {
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='192' height='192'>"
    + "<rect width='192' height='192' rx='46' fill='#7EB8DA'/>"
    + "<circle cx='96' cy='74' r='30' fill='#ffffff'/>"
    + "<path d='M42 168c0-30 24-54 54-54s54 24 54 54z' fill='#ffffff'/></svg>";
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
function updateCallTimer() {
  const elapsed = Math.floor((Date.now() - callState.startTime) / 1000);
  const timeStr = formatCallDuration(elapsed);
  
  document.getElementById('callTimer').textContent = timeStr;
  document.getElementById('floatingCallTime').textContent = timeStr;
}

function hangUp() {
  if (!callState.active) return;
  
  // 挂断通话：立刻停止全部音效
  stopAllSounds();
  
  if (callState.timerInterval) {
    clearInterval(callState.timerInterval);
  }
  
  // 写入通话结束记录
  const ckey = callState.recordKey || getCallRecordKey();
  if (!appData.chatRecords[ckey]) appData.chatRecords[ckey] = [];
  const carr = appData.chatRecords[ckey];

  if (callState.type === 'connected') {
    const elapsed = Math.max(0, Math.floor((Date.now() - callState.startTime) / 1000));
    const durationStr = formatCallDuration(elapsed);

    let endContent;
    if (callState.chatType === 'group') {
      const names = callState.members.map(m => m.name);
      endContent = callState.members.length > 1
        ? `多人语音通话 ${durationStr}（${callState.members.length}人：${names.join('、')}）`
        : `与 ${names[0]} 语音通话 ${durationStr}`;
    } else {
      endContent = `语音通话 ${durationStr}`;
    }

    const target = findCallRecord(carr, callState.recordIndex);
    if (target) {
      target.content = endContent;
      target.duration = elapsed;
      target.durationText = durationStr;
      target.hangupBy = 'self';
    }
    saveData();
    renderChatMessages();
    renderConversations();
  } else if (callState.type === 'incoming') {
    // 响铃没接就挂断，也留一条
    carr.push({
      type: 'call',
      content: '未接来电',
      sender: callState.contactId,
      time: Date.now(),
      callDirection: 'incoming',
      callChatType: 'contact',
      missed: true
    });
    saveData();
    renderChatMessages();
    renderConversations();
  }
  
  callState.active = false;
  callState.minimized = false;
  callState.members = [];
  
  document.getElementById('callModal').classList.remove('show');
  document.getElementById('floatingCall').classList.remove('show');
  
  // 重置UI
  document.getElementById('callAcceptBtn').style.display = '';
  document.getElementById('callTimer').style.display = 'none';
  document.getElementById('callAvatar').style.display = '';
  document.getElementById('callAvatarsGrid').style.display = 'none';
  document.getElementById('callAvatarsGrid').innerHTML = '';
  document.getElementById('callMembersCount').style.display = 'none';
  // 重置静音按钮
  const muteBtn = document.getElementById('callMuteBtn');
  if (muteBtn) {
    muteBtn.innerHTML = '<i class="fas fa-microphone"></i>';
    muteBtn.style.background = 'rgba(255,255,255,0.2)';
  }
}

function toggleMute() {
  callState.muted = !callState.muted;
  const btn = document.getElementById('callMuteBtn');
  btn.innerHTML = callState.muted ? '<i class="fas fa-microphone-slash"></i>' : '<i class="fas fa-microphone"></i>';
  btn.style.background = callState.muted ? 'var(--danger)' : 'rgba(255,255,255,0.2)';
}

function minimizeCall() {
  if (!callState.active) return;
  callState.minimized = true;
  document.getElementById('callModal').classList.remove('show');
  document.getElementById('floatingCall').classList.add('show');
  
  // 悬浮窗名称：群聊多人通话显示「群名 · N人通话」
  const isGroupMulti = callState.chatType === 'group' && callState.members.length > 1;
  document.getElementById('floatingCallName').textContent = isGroupMulti
    ? `${callState.contactName} · ${callState.members.length}人通话`
    : callState.contactName;
  const avatarEl = document.getElementById('floatingCallAvatar');
  if (callState.contactAvatar) {
    avatarEl.innerHTML = `<img src="${callState.contactAvatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
  } else {
    avatarEl.textContent = getInitial(callState.contactName);
  }
}

function expandCall() {
  if (!callState.active || !callState.minimized) return;
  callState.minimized = false;
  document.getElementById('floatingCall').classList.remove('show');
  document.getElementById('callModal').classList.add('show');
}

function updateCallUI() {
  document.getElementById('callName').textContent = callState.contactName;
  const avatarEl = document.getElementById('callAvatar');
  const gridEl = document.getElementById('callAvatarsGrid');
  const countEl = document.getElementById('callMembersCount');
  const isMulti = callState.chatType === 'group' && callState.members.length > 1;
  
  if (isMulti) {
    // 多人通话：显示成员头像网格（最多展示4个，超出显示+N）
    avatarEl.style.display = 'none';
    gridEl.style.display = 'grid';
    const shown = callState.members.slice(0, 4);
    let gridHTML = shown.map((m, i) => `
      <div class="call-avatar-cell">
        <div class="call-avatar-tile" style="--tile-delay:${(i * 0.25).toFixed(2)}s">${m.avatar ? `<img src="${m.avatar}" alt="">` : getInitial(m.name)}</div>
        <div class="cell-name">${escapeHtml(m.name)}</div>
      </div>`).join('');
    if (callState.members.length > 4) {
      gridHTML += `
        <div class="call-avatar-cell">
          <div class="tile-extra">+${callState.members.length - 4}</div>
          <div class="cell-name">更多成员</div>
        </div>`;
    }
    gridEl.innerHTML = gridHTML;
    countEl.style.display = 'inline-block';
    countEl.textContent = `共 ${callState.members.length} 人参与通话`;
  } else {
    // 单人通话：显示单个头像
    avatarEl.style.display = '';
    gridEl.style.display = 'none';
    gridEl.innerHTML = '';
    if (callState.chatType === 'group' && callState.members.length === 1) {
      // 群内指定单人通话：标注来源群聊
      const group = appData.groups.find(g => g.id === callState.chatId);
      countEl.style.display = 'inline-block';
      countEl.textContent = `来自群聊 · ${group ? group.name : ''}`;
    } else {
      countEl.style.display = 'none';
      countEl.textContent = '';
    }
    if (callState.contactAvatar) {
      avatarEl.innerHTML = `<img src="${callState.contactAvatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`;
    } else {
      avatarEl.textContent = getInitial(callState.contactName);
    }
  }
  
  if (callState.type === 'outgoing') {
    document.getElementById('callStatus').textContent = isMulti ? '正在呼叫成员加入...' : '正在呼叫...';
    document.getElementById('callAcceptBtn').style.display = 'none';
  } else if (callState.type === 'incoming') {
    document.getElementById('callStatus').textContent = isMulti ? '邀请你加入多人通话...' : '来电...';
    document.getElementById('callAcceptBtn').style.display = '';
  }
}

// 聊天页面通话按钮
document.getElementById('chatCallBtn').addEventListener('click', startCall);

// ==================== 自动来电 ====================
let autoCallTimer = null;

function getAutoCallCfg() {
  const st = appData.settings || {};
  let chance = Number(st.autoCallChance);
  if (!isFinite(chance)) chance = 40;
  chance = Math.max(0, Math.min(100, chance));
  let mn = Number(st.autoCallMinMin);
  if (!isFinite(mn)) mn = 120;
  let mx = Number(st.autoCallMaxMin);
  if (!isFinite(mx)) mx = 720;
  mn = Math.max(1, Math.min(1440, mn));
  mx = Math.max(1, Math.min(1440, mx));
  if (mx < mn) { const t = mn; mn = mx; mx = t; }
  return { chance: chance, minMin: mn, maxMin: mx };
}
function scheduleAutoCall() {
  if (!appData.settings.autoCall || appData.contacts.length === 0) return;
  if (autoCallTimer) clearTimeout(autoCallTimer);

  const cfg = getAutoCallCfg();
  const lo = Math.round(cfg.minMin * 60);
  const hi = Math.round(cfg.maxMin * 60);
  const delay = randomInt(lo, Math.max(lo, hi)) * 1000;

  autoCallTimer = setTimeout(() => {
    if (!appData.settings.autoCall) return;
    if (isDNDTime()) {
      scheduleAutoCall();
      return;
    }
    if (Math.random() * 100 > cfg.chance) {
      scheduleAutoCall();
      return;
    }
    triggerIncomingCall();
  }, delay);
}
function isDNDTime() {
  if (!appData.settings.dndEnabled) return false;
  
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  
  const [startH, startM] = appData.settings.dndStart.split(':').map(Number);
  const [endH, endM] = appData.settings.dndEnd.split(':').map(Number);
  
  const startMins = startH * 60 + startM;
  const endMins = endH * 60 + endM;
  
  if (startMins <= endMins) {
    return currentMins >= startMins && currentMins < endMins;
  } else {
    // 跨天
    return currentMins >= startMins || currentMins < endMins;
  }
}

function triggerIncomingCall() {
  if (callState.active) return;
  
  const contact = randomPick(appData.contacts);
  if (!contact) return;
  
  callState = {
    active: true,
    type: 'incoming',
    chatType: 'contact',
    chatId: contact.id,
    members: [{ id: contact.id, name: contact.name, avatar: contact.avatar }],
    contactId: contact.id,
    contactName: contact.name,
    contactAvatar: contact.avatar,
    startTime: 0,
    timerInterval: null,
    muted: false,
    minimized: false
  };
  
  updateCallUI();
  document.getElementById('callModal').classList.add('show');

  // 应用该联系人的独立通话背景（会话级优先，回退全局）
  applyCallBg(getConvKey('contact', contact.id));

  // 播放来电铃声（联系人专属优先，ended事件无缝循环）
  startCallRingtone(resolveSoundId('call', { contactId: contact.id }));

  if (appData.settings.desktopNotify) {
    showNotification('来电', `${contact.name} 来电中...`, {
      tag: 'incoming-call', force: true,
      onClick: () => { selectConversation(contact.id, 'contact'); switchPage('chat'); }
    });
  }
  
  // 响铃超时自动挂断
  setTimeout(() => {
    if (callState.active && callState.type === 'incoming') {
      hangUp(); // 未接记录由 hangUp 统一写入
    }
  }, 30000);
  
  // 安排下一次
  scheduleAutoCall();
}

// ==================== 桌面通知 ====================
let swRegisterPromise = null;
const _notifyClickHandlers = {};
let _notifyClickSeq = 0;

function registerNotificationWorker() {
  if (!('serviceWorker' in navigator)) return Promise.resolve(null);
  if (swRegisterPromise) return swRegisterPromise;
  swRegisterPromise = navigator.serviceWorker.register('sw.js')
    .then(function (reg) {
      try {
        if (reg.waiting && navigator.serviceWorker.controller) setTimeout(showAppUpdatePrompt, 1600);
        reg.addEventListener('updatefound', function () {
          var nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function () {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) showAppUpdatePrompt();
          });
        });
      } catch (e) {}
      return Promise.race([
        navigator.serviceWorker.ready,
        new Promise(function (resolve) {
          setTimeout(function () { resolve(reg.active ? reg : null); }, 1500);
        })
      ]);
    })
    .catch(function () {
      swRegisterPromise = null;
      return null;
    });
  return swRegisterPromise;
}

var updatePromptShown = false;
function showAppUpdatePrompt() {
  if (updatePromptShown) return;
  updatePromptShown = true;
  window.currentModalId = showModal('新版本',
    '<div style="font-size:13px;line-height:1.7;color:var(--text-secondary);">新版本已经下好，刷新一下就能用。</div>',
    '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">稍后</button><button class="btn btn-primary" onclick="location.reload()">刷新</button>');
}

function requestNotificationPermission() {
  return new Promise(function (resolve) {
    if (!('Notification' in window)) { showToast('这个浏览器不支持通知'); return resolve(false); }
    if (Notification.permission === 'granted') { registerNotificationWorker(); return resolve(true); }
    if (Notification.permission === 'denied') { showToast('通知被拦了，去浏览器站点设置里放开'); return resolve(false); }
    let settled = false;
    const done = function (perm) {
      if (settled) return;
      settled = true;
      if (perm === 'granted') {
        registerNotificationWorker();
        showToast('通知开了');
        resolve(true);
      } else {
        showToast('没给权限，弹不出来');
        resolve(false);
      }
    };
    try {
      const p = Notification.requestPermission(done);
      if (p && typeof p.then === 'function') p.then(done);
    } catch (e) { resolve(false); }
  });
}

function isQuietNow() {
  try {
    if (!appData.settings.quietNotify) return false;
    var s = appData.settings.quietStart || '23:00';
    var e = appData.settings.quietEnd || '07:00';
    var now = new Date();
    var cur = now.getHours() * 60 + now.getMinutes();
    var ps = s.split(':'), pe = e.split(':');
    var a = parseInt(ps[0], 10) * 60 + parseInt(ps[1] || '0', 10);
    var bb = parseInt(pe[0], 10) * 60 + parseInt(pe[1] || '0', 10);
    if (isNaN(a) || isNaN(bb) || a === bb) return false;
    return a < bb ? (cur >= a && cur < bb) : (cur >= a || cur < bb);
  } catch (err) { return false; }
}
function ntfSay(t){
  var d=document.getElementById('ntfBar');
  if(!d){d=document.createElement('div');d.id='ntfBar';d.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99999;background:rgba(0,140,0,.95);color:#fff;font-size:12px;line-height:18px;padding:4px 8px;font-family:monospace;white-space:nowrap;overflow:hidden;';document.body.appendChild(d);}
  if(!t){ d.style.display='none'; return; }
  d.style.display='';
  d.textContent=t;
}
function showNotification(title, body, options) {
  options = options || {};
  if (!('Notification' in window)) { ntfSay('无 Notification'); return; }
  if (Notification.permission !== 'granted') { ntfSay('权限=' + Notification.permission); return; }
  if (!options.force && document.visibilityState === 'visible') { ntfSay('前台跳过'); return; }
  if (!options.noQuiet && isQuietNow()) { return; }
  ;
  const tag = options.tag || 'chat-app';

  let clickId = null;
  if (typeof options.onClick === 'function') {
    clickId = ++_notifyClickSeq;
    _notifyClickHandlers[clickId] = options.onClick;
    setTimeout(function () { delete _notifyClickHandlers[clickId]; }, 30000);
  }

  const opt = {
    body: body || '',
    icon: options.icon || appNotifyIcon(),
    badge: options.badge || options.icon || appNotifyIcon(),
    tag: tag,
    renotify: true,
    silent: false,
    data: { url: location.href, clickId: clickId }
  };

  const fallback = function () {
    ntfSay('SW发不出去，走兜底');
    try {
      const n = new Notification(title, opt);
      n.onclick = function () {
        try { window.focus(); } catch (e) {}
        if (typeof options.onClick === 'function') options.onClick();
        n.close();
      };
      setTimeout(function () { n.close(); }, 8000);
    } catch (e) {}
  };

  registerNotificationWorker().then(function (reg) {
    if (reg && typeof reg.showNotification === 'function') {
      return reg.showNotification(title, opt).then(function(){ ntfSay(''); }).catch(fallback);
    }
    throw new Error('no sw');
  }).catch(fallback);
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', function (event) {
    const d = event.data;
    if (!d || d.type !== 'notification-click') return;
    const id = d.data && d.data.clickId;
    const fn = id && _notifyClickHandlers[id];
    if (fn) {
      try { fn(); } catch (e) {}
      delete _notifyClickHandlers[id];
    }
  });
}

function testDesktopNotification() {
  if (!('Notification' in window)) { showToast('浏览器不支持通知'); return; }
  if (Notification.permission === 'denied') { showToast('通知被浏览器拦了，去站点设置里放开'); return; }
  if (Notification.permission !== 'granted') {
    requestNotificationPermission().then(function (granted) {
      if (granted) showNotification('Vislta 测试通知', '能弹出来就说明通了。', { tag: 'test', noQuiet: true, force: true });
    });
    return;
  }
  showNotification('Vislta 测试通知', '能弹出来就说明通了。', { tag: 'test', force: true });
  showToast('发了，看通知栏');
}

// ==================== 应用内通知预览 ====================
// 消息内容 → 通知预览文本
function msgNotifyPreview(msg) {
  if (msg.type === 'image') return msg.isEmoji ? '[表情包]' : '[图片]';
  if (msg.type === 'survey') return '[问卷]';
  if (msg.type === 'redpacket') return '[红包]';
  if (msg.type === 'transfer') return `[转账] ¥${fmtMoney(msg.amount)}`;
  if (msg.type === 'call') return '[通话]';
  if (msg.type === 'poke') return msg.content || '[戳一戳]';
  if (msg.type === 'moments_share') return '[朋友圈动态]';
  if (msg.type === 'weather') return '[天气]';
  if (msg.type === 'together_invite') return '[一起听]';
  if (msg.type === 'together_summary') return '[一起听] 结束了';
  if (msg.type === 'game') return '[小游戏] ' + ((msg.game && msg.game.name) || '玩了一局');
  if (msg.type === 'gameinvite') return '[小游戏邀请] ' + ((msg.inv && msg.inv.name) || '小游戏');
  return msg.content || '';
}

// ==================== 后台保活 ====================
function keepAlive() {
  if (!appData.settings.keepAlive) return;
  // 简单保活：定期触发一个事件
  setInterval(() => {
    // 检查是否有需要触发的信件回复
    appData.letters.forEach(letter => {
      if (!letter.replied && letter.replyAt <= Date.now()) {
        generateLetterReply(letter.id);
      }
    });
  }, 60000);
}

// ==================== 初始化默认数据 ====================
function initSampleData() {
  // 不初始化任何示例数据，保持空白
}


// ==================== 音效引擎（WebAudio全合成，无外部文件） ====================
let soundCtx = null;
const soundBufferCache = {};   // soundId -> AudioBuffer
let activeSoundSrcs = [];      // 播放中的源节点
let callLoopCtx = null;        // { soundId, src, stopped }

function getSoundCtx() {
  if (!soundCtx) {
    try { soundCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { soundCtx = null; }
  }
  return soundCtx;
}

// 首次用户交互解锁音频（兼容浏览器自动播放限制）
function unlockSoundEngine() {
  const ctx = getSoundCtx();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
['click', 'touchstart', 'keydown'].forEach(evt => {
  window.addEventListener(evt, unlockSoundEngine, { passive: true });
});

// 内置音效定义：notes = [频率, 起始秒, 时长秒]
const builtinSoundDefs = {
  call_classic:  { name: '经典铃声', notes: [[784,0,0.3],[988,0.35,0.3],[784,0.7,0.3],[988,1.05,0.3],[784,1.4,0.3],[988,1.75,0.3]] },
  call_sunny:    { name: '晴朗', notes: [[659,0,0.25],[784,0.28,0.25],[880,0.56,0.25],[1046,0.84,0.35],[880,1.24,0.25],[1046,1.52,0.4]] },
  call_digital:  { name: '数码', notes: [[1200,0,0.12],[900,0.15,0.12],[1200,0.3,0.12],[900,0.45,0.12],[1200,0.6,0.12],[900,0.75,0.12],[1200,0.9,0.12],[900,1.05,0.12]] },
  msg_default:   { name: '默认提示', notes: [[1046,0,0.15],[1318,0.16,0.2]] },
  msg_ding:      { name: '叮', notes: [[1318,0,0.12],[1760,0.1,0.28]] },
  msg_soft:      { name: '轻柔', notes: [[880,0,0.2],[1108,0.18,0.32]] },
  grp_default:   { name: '默认提示', notes: [[784,0,0.12],[988,0.13,0.2]] },
  grp_pop:       { name: '泡泡', notes: [[587,0,0.1],[784,0.11,0.1],[988,0.22,0.22]] },
  sys_default:   { name: '默认通知', notes: [[1046,0,0.1],[1318,0.12,0.1],[1568,0.24,0.22]] },
  sys_chime:     { name: '风铃', notes: [[1568,0,0.3],[1318,0.15,0.3],[1046,0.3,0.42]] },
  redpacket:     { name: '红包音效', notes: [[880,0,0.1],[1108,0.1,0.1],[1318,0.2,0.1],[1568,0.3,0.35]] },
  moments_reply: { name: '评论提示', notes: [[1174,0,0.12],[1568,0.13,0.28]] },
  survey_notify: { name: '问卷提示', notes: [[659,0,0.15],[880,0.16,0.15],[1318,0.32,0.32]] },
  send_pop:      { name: '发送·啵', notes: [[988,0,0.08],[1318,0.07,0.12]] },
  send_swoosh:   { name: '发送·嗖', notes: [[523,0,0.06],[784,0.05,0.06],[1174,0.1,0.1]] },
  send_ding:     { name: '发送·叮', notes: [[1568,0,0.14]] }
};

// 按类别分组（设置面板下拉用）
const soundCategories = [
  { key: 'call',     label: '来电铃声',   setting: 'ringtoneCall' },
  { key: 'private',  label: '私聊消息提示音', setting: 'ringtoneMsg' },
  { key: 'group',    label: '群消息提示音', setting: 'ringtoneGroup' },
  { key: 'system',   label: '系统通知音效', setting: 'ringtoneSystem' }
];

// base64(dataURL) -> ArrayBuffer
function dataUrlToArrayBuffer(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const bin = atob(base64);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return buf.buffer;
}

// 合成模式 -> AudioBuffer（OfflineAudioContext渲染，缓存）
function renderPatternToBuffer(def) {
  const total = Math.max(...def.notes.map(n => n[1] + n[2])) + 0.15;
  const offline = new OfflineAudioContext(1, Math.ceil(44100 * total), 44100);
  def.notes.forEach(([freq, t, d]) => {
    const osc = offline.createOscillator();
    const g = offline.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    osc.connect(g); g.connect(offline.destination);
    osc.start(t); osc.stop(t + d + 0.05);
  });
  return offline.startRendering();
}

// 自定义铃声 -> AudioBuffer
async function decodeCustomRingtone(cr) {
  const ctx = getSoundCtx();
  if (!ctx) return null;
  const buf = await ctx.decodeAudioData(dataUrlToArrayBuffer(cr.data));
  return buf;
}

async function getSoundBuffer(soundId) {
  if (soundBufferCache[soundId]) return soundBufferCache[soundId];
  const ctx = getSoundCtx();
  if (!ctx) return null;
  let buf = null;
  if (builtinSoundDefs[soundId]) {
    buf = await renderPatternToBuffer(builtinSoundDefs[soundId]);
  } else if (soundId && soundId.startsWith('custom_')) {
    const cr = appData.customRingtones.find(r => r.id === soundId);
    if (cr) { try { buf = await decodeCustomRingtone(cr); } catch (e) { buf = null; } }
  }
  if (buf) soundBufferCache[soundId] = buf;
  return buf;
}

function getSoundVolume() {
  const v = Number(appData.settings.soundVolume);
  return (isFinite(v) && v >= 0 && v <= 100 ? v : 80) / 100;
}

// 播放一个音效（loop=true 时通过 ended 事件无缝循环）
async function playSoundBuffer(soundId, opts = {}) {
  const ctx = getSoundCtx();
  if (!ctx) return null;
  if (ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) {} }
  const buf = await getSoundBuffer(soundId);
  if (!buf) return null;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const g = ctx.createGain();
  g.gain.value = opts.volume !== undefined ? opts.volume : getSoundVolume();
  src.connect(g); g.connect(ctx.destination);
  src.start();
  activeSoundSrcs.push(src);
  src.addEventListener('ended', () => {
    const i = activeSoundSrcs.indexOf(src);
    if (i > -1) activeSoundSrcs.splice(i, 1);
  });
  return src;
}

// ---- 来电铃声循环（ended事件驱动，不用原生loop） ----
async function startCallRingtone(soundId) {
  stopCallRingtone();
  const ctx = getSoundCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) {} }
  const buf = await getSoundBuffer(soundId);
  if (!buf) return;
  callLoopCtx = { soundId, stopped: false };
  const playOnce = () => {
    if (!callLoopCtx || callLoopCtx.stopped || callLoopCtx.soundId !== soundId) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = getSoundVolume();
    src.connect(g); g.connect(ctx.destination);
    src.start();
    activeSoundSrcs.push(src);
    src.addEventListener('ended', () => {
      const i = activeSoundSrcs.indexOf(src);
      if (i > -1) activeSoundSrcs.splice(i, 1);
      // ended事件无缝循环
      if (callLoopCtx && !callLoopCtx.stopped) setTimeout(playOnce, 350);
    });
  };
  playOnce();
}

function stopCallRingtone() {
  if (callLoopCtx) { callLoopCtx.stopped = true; callLoopCtx = null; }
}

// 停止全部音效（页面切后台/挂断时调用）
function stopAllSounds() {
  stopCallRingtone();
  activeSoundSrcs.forEach(s => { try { s.stop(); } catch (e) {} });
  activeSoundSrcs = [];
  stopPreviewSound();
}

// ---- 预览（不受免打扰约束） ----
let previewSrc = null;
async function playPreviewSound(soundId) {
  stopPreviewSound();
  const src = await playSoundBuffer(soundId, { volume: getSoundVolume() });
  if (src) previewSrc = src;
}
function stopPreviewSound() {
  if (previewSrc) { try { previewSrc.stop(); } catch (e) {} previewSrc = null; }
}

// ---- 多层免打扰校验（优先级从高到低） ----
function isGlobalDndNow() {
  const s = appData.settings;
  if (!s.dndEnabled) return false;
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = String(s.dndStart || '22:00').split(':').map(Number);
  const [eh, em] = String(s.dndEnd || '08:00').split(':').map(Number);
  const start = (sh || 0) * 60 + (sm || 0), end = (eh || 0) * 60 + (em || 0);
  return start <= end ? (cur >= start && cur < end) : (cur >= start || cur < end);
}

// soundType: 'call' | 'msg_private' | 'msg_group' | 'system' | 'redpacket' | 'moments' | 'survey'
function shouldPlaySound(soundType, opts = {}) {
  if (!appData.settings.soundEnabled) return false;            // ① 音效总开关
  if (isGlobalDndNow()) return false;                          // ② 全局免打扰时段
  // ③ 会话独立免打扰：仅该会话消息提示音静音
  if (soundType === 'msg_private' && opts.chatId) {
    const c = appData.contacts.find(x => x.id === opts.chatId);
    if (c && c.msgDnd) return false;
  }
  if (soundType === 'msg_group' && opts.chatId) {
    const g = appData.groups.find(x => x.id === opts.chatId);
    if (g && g.groupDnd) return false;
  }
  // ④ 朋友圈通知独立免打扰：仅屏蔽朋友圈评论回复音效
  if (soundType === 'moments' && appData.settings.momentsNotifyDnd) return false;
  // 红包、问卷通知音效不受朋友圈免打扰限制 —— 直接放行
  return true;
}

// 解析某类别当前生效的铃声ID（联系人/群专属优先）
function resolveSoundId(soundType, opts = {}) {
  const s = appData.settings;
  if (soundType === 'call' && opts.contactId) {
    const c = appData.contacts.find(x => x.id === opts.contactId);
    if (c && c.ringtoneCall) return c.ringtoneCall;
  }
  if (soundType === 'msg_private' && opts.chatId) {
    const c = appData.contacts.find(x => x.id === opts.chatId);
    if (c && c.ringtoneMsg) return c.ringtoneMsg;
  }
  if (soundType === 'msg_group' && opts.chatId) {
    const g = appData.groups.find(x => x.id === opts.chatId);
    if (g && g.groupRingtone) return g.groupRingtone;
  }
  switch (soundType) {
    case 'call': return s.ringtoneCall || 'call_classic';
    case 'msg_private': return s.ringtoneMsg || 'msg_default';
    case 'msg_group': return s.ringtoneGroup || 'grp_default';
    case 'system': return s.ringtoneSystem || 'sys_default';
    case 'redpacket': return 'redpacket';
    case 'moments': return s.ringtoneMoments || 'moments_reply';
    case 'survey': return 'survey_notify';
  }
  return 'sys_default';
}

// 播放通知音效（带免打扰校验）
async function playNotifySound(soundType, opts = {}) {
  if (!shouldPlaySound(soundType, opts)) return;
  const id = resolveSoundId(soundType, opts);
  await playSoundBuffer(id);
}

// 下拉选项：内置 + 自定义
function getRingtoneOptionsHtml(selected) {
  let html = '';
  Object.keys(builtinSoundDefs).forEach(id => {
    html += `<option value="${id}" ${id === selected ? 'selected' : ''}>${builtinSoundDefs[id].name}</option>`;
  });
  if (appData.customRingtones.length > 0) {
    html += '<optgroup label="自定义铃声">';
    appData.customRingtones.forEach(r => {
      html += `<option value="${r.id}" ${r.id === selected ? 'selected' : ''}>${escapeHtml(r.name)}</option>`;
    });
    html += '</optgroup>';
  }
  return html;
}

// ==================== 钱包 & 红包系统 ====================
function fmtMoney(n) { return (Math.round(Number(n || 0) * 100) / 100).toFixed(2); }

// 金额校验：非数字/负数/零 拦截，返回两位小数或 null
function validateAmount(v) {
  const n = parseFloat(v);
  if (isNaN(n) || !isFinite(n) || n <= 0) return null;
  return Math.round(n * 100) / 100;
}

function getMyWallet() { return Math.round((appData.walletBalance || 0) * 100) / 100; }
function setMyWallet(v) { appData.walletBalance = Math.round(v * 100) / 100; saveData(); }
function addMyWallet(delta) { setMyWallet(getMyWallet() + Math.round(delta * 100) / 100); }

function getContactWallet(contactId) {
  const c = appData.contacts.find(x => x.id === contactId);
  if (!c) return 0;
  if (typeof c.walletBalance !== 'number' || c.walletBalance < 0) c.walletBalance = 500;
  return Math.round(c.walletBalance * 100) / 100;
}
function addContactWallet(contactId, delta) {
  const c = appData.contacts.find(x => x.id === contactId);
  if (!c) return;
  if (typeof c.walletBalance !== 'number') c.walletBalance = 500;
  c.walletBalance = Math.round((c.walletBalance + delta) * 100) / 100;
  saveData();
}

// 红包流水
function addWalletRecord(type, amount, peer, rpId) {
  appData.redPacketRecords.unshift({
    time: Date.now(), type, amount: Math.round(amount * 100) / 100, peer: peer || '', rpId: rpId || null
  });
  if (appData.redPacketRecords.length > 500) appData.redPacketRecords.length = 500;
  saveData();
}

// 群红包随机分金额（保留两位小数，保证剩余可分）
function randomSplitAmount(remainAmount, remainCount) {
  if (remainCount <= 1) return Math.round(remainAmount * 100) / 100;
  const avg = remainAmount / remainCount;
  let amt = avg * (0.4 + Math.random() * 1.2);
  const maxAmt = remainAmount - (remainCount - 1) * 0.01;
  amt = Math.max(0.01, Math.min(amt, maxAmt));
  return Math.round(amt * 100) / 100;
}

const rpCovers = [
  { id: 'classic', name: '经典橙', css: 'linear-gradient(135deg,#f7a44e,#e8742e)', icon: 'fa-gift' },
  { id: 'red',     name: '喜庆红', css: 'linear-gradient(135deg,#f5504e,#c93431)', icon: 'fa-fire' },
  { id: 'blue',    name: '静谧蓝', css: 'linear-gradient(135deg,#5b9df9,#3a6fe0)', icon: 'fa-coins' },
  { id: 'green',   name: '生机绿', css: 'linear-gradient(135deg,#5ec98f,#2f9d63)', icon: 'fa-leaf' },
  { id: 'pink',    name: '浪漫粉', css: 'linear-gradient(135deg,#f08fb0,#d05a8a)', icon: 'fa-heart' }
];
function getRpCover(id) { return rpCovers.find(c => c.id === id) || rpCovers[0]; }

let rpDraft = { cover: 'classic' };

// 红包 / 转账 合并弹窗
function openMoneyModal(defaultTab = 'rp') {
  if (!appData.currentChatId) { showToast('请先选择一个会话'); return; }
  const isGroup = appData.currentChatType === 'group';
  const balance = getMyWallet();
  const peerName = getCurrentConvName();
  rpDraft = { cover: 'classic', count: isGroup ? 3 : 1 };
  const tab = (isGroup || defaultTab !== 'tf') ? 'rp' : 'tf';

  const rpPane = `
    <div style="padding:10px 12px;background:var(--bg-tertiary);border-radius:10px;margin-bottom:12px;">
      <div style="font-size:12px;color:var(--text-secondary);">当前余额（我的钱包）</div>
      <div style="font-size:22px;font-weight:700;color:#e8433f;">¥ ${fmtMoney(balance)}</div>
    </div>
    <div class="form-group">
      <label>金额（元）${isGroup ? '（总金额，按份数随机分配）' : ''}</label>
      <input type="number" class="input" id="rpAmountInput" placeholder="0.00" min="0.01" step="0.01">
    </div>
    ${isGroup ? `
    <div class="form-group">
      <label>份数</label>
      <input type="number" class="input" id="rpCountInput" value="3" min="1" step="1">
    </div>` : ''}
    <div class="form-group">
      <label>留言</label>
      <input type="text" class="input" id="rpMsgInput" placeholder="恭喜发财，大吉大利" maxlength="30">
    </div>
    <div class="form-group">
      <label>红包封面</label>
      <div class="rp-cover-options" id="rpCoverOptions">
        ${rpCovers.map(c => `
          <div class="rp-cover-opt ${c.id === 'classic' ? 'active' : ''}" data-cover="${c.id}" style="background:${c.css};"
               onclick="selectRpCover('${c.id}')"><i class="fas ${c.icon}"></i> ${c.name}</div>
        `).join('')}
      </div>
    </div>
    <div class="setting-desc" style="font-size:11px;">对方：${escapeHtml(peerName)} · 红包24小时未领完将自动退回</div>
    <button class="btn btn-primary" style="width:100%;margin-top:12px;" onclick="confirmSendRedPacket()">塞钱进红包</button>
  `;

  const tfPane = isGroup ? '' : `
    <div style="padding:10px 12px;background:var(--bg-tertiary);border-radius:10px;margin-bottom:12px;">
      <div style="font-size:12px;color:var(--text-secondary);">当前余额（我的钱包）</div>
      <div style="font-size:22px;font-weight:700;color:#ef8f2e;">¥ ${fmtMoney(balance)}</div>
    </div>
    <div class="form-group">
      <label>转账金额（元）</label>
      <input type="number" class="input" id="tfAmountInput" placeholder="0.00" min="0.01" step="0.01">
    </div>
    <div class="form-group">
      <label>转账说明</label>
      <input type="text" class="input" id="tfNoteInput" placeholder="转账" maxlength="20">
    </div>
    <div class="setting-desc" style="font-size:11px;">收款方：${escapeHtml(peerName)} · 对方将在几秒内自动确认收款</div>
    <button class="btn btn-primary" style="width:100%;margin-top:12px;background:#ef8f2e;border-color:#ef8f2e;" onclick="confirmTransfer()">转账</button>
  `;

  const body = `
    ${isGroup ? '' : `
    <div class="money-tabs">
      <div class="money-tab ${tab === 'rp' ? 'active' : ''}" id="moneyTabRp" onclick="switchMoneyTab('rp')">发红包</div>
      <div class="money-tab ${tab === 'tf' ? 'active' : ''}" id="moneyTabTf" onclick="switchMoneyTab('tf')">转账</div>
    </div>`}
    <div id="moneyPaneRp" style="display:${tab === 'rp' ? 'block' : 'none'};">${rpPane}</div>
    ${isGroup ? '' : `<div id="moneyPaneTf" style="display:${tab === 'tf' ? 'block' : 'none'};">${tfPane}</div>`}
  `;
  const footer = `<button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>`;
  window.currentModalId = showModal('红包 / 转账', body, footer);
}

function switchMoneyTab(tab) {
  const rpTab = document.getElementById('moneyTabRp');
  const tfTab = document.getElementById('moneyTabTf');
  const rpPane = document.getElementById('moneyPaneRp');
  const tfPane = document.getElementById('moneyPaneTf');
  if (!rpPane) return;
  if (rpTab) rpTab.classList.toggle('active', tab === 'rp');
  if (tfTab) tfTab.classList.toggle('active', tab === 'tf');
  rpPane.style.display = tab === 'rp' ? 'block' : 'none';
  if (tfPane) tfPane.style.display = tab === 'tf' ? 'block' : 'none';
}

function selectRpCover(id) {
  rpDraft.cover = id;
  document.querySelectorAll('#rpCoverOptions .rp-cover-opt').forEach(el => {
    el.classList.toggle('active', el.dataset.cover === id);
  });
}

function confirmSendRedPacket() {
  const amount = validateAmount(document.getElementById('rpAmountInput')?.value);
  if (!amount) { showToast('请输入正确的金额（正数，两位小数）'); return; }
  const isGroup = appData.currentChatType === 'group';
  let count = 1;
  if (isGroup) {
    count = parseInt(document.getElementById('rpCountInput')?.value);
    if (!count || count < 1) { showToast('请输入正确的份数'); return; }
    count = Math.min(count, 100);
  }
  if (amount < count * 0.01) { showToast('金额不足以分配'); return; }
  const message = (document.getElementById('rpMsgInput')?.value || '').trim() || '恭喜发财，大吉大利';

  const senderId = 'me';
  const walletNow = getMyWallet();
  if (walletNow < amount) { showToast('余额不足，无法发送'); return; }

  // 扣除余额
  addMyWallet(-amount);

  const rpId = 'rp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  appData.redPackets[rpId] = {
    id: rpId, sender: senderId, chatType: appData.currentChatType, chatId: appData.currentChatId,
    totalAmount: amount, count, remainCount: count, remainAmount: amount,
    message, cover: rpDraft.cover, time: Date.now(), expireAt: Date.now() + 24 * 3600 * 1000,
    claimedBy: [], status: 'active'
  };

  const peerName = getCurrentConvName();
  addWalletRecord('send', amount, peerName, rpId);

  addMessageTo(appData.currentChatType, appData.currentChatId, {
    type: 'redpacket', rpId, sender: senderId, time: Date.now(), content: message
  });

  closeModal(window.currentModalId);
  showToast('红包已发出');
  // 我发的红包：AI 定时来领取
  scheduleAiClaims(rpId);
  refreshWalletPanel();
}

// AI 领取我发的红包（逐份延迟领取）
function scheduleAiClaims(rpId) {
  const rp = appData.redPackets[rpId];
  if (!rp) return;
  const claimOne = () => {
    const p = appData.redPackets[rpId];
    if (!p || p.status !== 'active' || p.remainCount <= 0) return;
    // 私聊红包：对方可能拒收（每个红包只掷一次骰）
    if (p.chatType !== 'group' && !p.rejectRolled) {
      p.rejectRolled = true;
      if (Math.random() < PEER_REJECT_CHANCE) {
        const c = appData.contacts.find(x => x.id === p.chatId);
        const refundAmt = p.remainAmount;
        p.rejected = true;
        p.status = 'done';
        p.remainAmount = 0;
        setMyWallet(getMyWallet() + refundAmt);
        addWalletRecord('refund', refundAmt, c ? c.name : '');
        const key0 = 'contact_' + p.chatId;
        if (!appData.chatRecords[key0]) appData.chatRecords[key0] = [];
        appData.chatRecords[key0].push({
          type: 'poke',
          content: `${c ? c.name : '对方'} 拒收了你的红包，金额已退回 ¥${fmtMoney(refundAmt)}`,
          sender: p.chatId, time: Date.now()
        });
        saveData();
        if (appData.currentChatId === p.chatId && appData.currentChatType === p.chatType) renderChatMessages();
        renderConversations();
        showToast('对方拒收了红包，金额已退回');
        if (shouldPlaySound('redpacket', {})) playSoundBuffer('redpacket');
        if (window.currentPage === 'settings') refreshWalletPanel();
        return;
      }
      saveData();
    }
    // 领取人：群聊从成员里随机，私聊为对方
    let claimerId;
    if (p.chatType === 'group') {
      const g = appData.groups.find(x => x.id === p.chatId);
      const pool = (g ? g.memberIds : []).filter(id => id !== p.sender);
      if (pool.length === 0) pool.push(...appData.contacts.map(c => c.id).slice(0, 1));
      claimerId = pool[Math.floor(Math.random() * pool.length)] || appData.contacts[0]?.id;
    } else {
      claimerId = p.chatId;
    }
    const c = appData.contacts.find(x => x.id === claimerId);
    if (!c) return;
    const amount = p.count === 1 ? p.remainAmount : randomSplitAmount(p.remainAmount, p.remainCount);
    p.remainAmount = Math.round((p.remainAmount - amount) * 100) / 100;
    p.remainCount -= 1;
    p.claimedBy.push({ who: claimerId, amount, time: Date.now() });
    addContactWallet(claimerId, amount);
    if (p.remainCount <= 0) { p.remainAmount = 0; p.status = 'done'; }
    saveData();

    // 系统消息 + 领取通知音效（不受朋友圈免打扰限制，仅受总开关/全局免打扰限制）
    const key = (p.chatType === 'group' ? 'group_' : 'contact_') + p.chatId;
    if (!appData.chatRecords[key]) appData.chatRecords[key] = [];
    appData.chatRecords[key].push({ type: 'poke', content: `${c.name} 领取了${isSelf(p.sender) ? '你的' : '红包'}红包 ¥${fmtMoney(amount)}`, sender: claimerId, time: Date.now() });
    saveData();
    if (appData.currentChatId === p.chatId && appData.currentChatType === p.chatType) renderChatMessages();
    renderConversations();
    if (shouldPlaySound('redpacket', {})) playSoundBuffer('redpacket');
    if (window.currentPage === 'settings') refreshWalletPanel();

    if (appData.redPackets[rpId] && appData.redPackets[rpId].status === 'active') {
      trackManagedTimeout('rpClaims', claimOne, randomInt(3000, 12000));
    }
  };
  trackManagedTimeout('rpClaims', claimOne, randomInt(3000, 10000));
}

// ==================== AI 主动发红包（消耗对方自身钱包） ====================
function aiSendRedPacket(chatType, chatId, senderId) {
  const sender = appData.contacts.find(c => c.id === senderId);
  if (!sender) return;
  // 会话可能已被删除
  const exists = chatType === 'group'
    ? appData.groups.some(g => g.id === chatId)
    : appData.contacts.some(c => c.id === chatId);
  if (!exists) return;

  const balance = getContactWallet(senderId);
  if (balance < 1) return; // 余额不足1元不发

  // 金额：余额的 5%~20%，至少1元，最多50元且不超余额
  let amount = Math.round(balance * (0.05 + Math.random() * 0.15) * 100) / 100;
  amount = Math.max(1, Math.min(amount, 50, balance));

  const isGroup = chatType === 'group';
  const count = isGroup ? randomInt(2, 5) : 1;
  if (amount < count * 0.01) return;

  addContactWallet(senderId, -amount);
  // AI发红包也记录流水（对方出账）
  addWalletRecord('send', amount, sender.name, rpId);

  const rpId = 'rp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  appData.redPackets[rpId] = {
    id: rpId, sender: senderId, chatType, chatId,
    totalAmount: amount, count, remainCount: count, remainAmount: amount,
    message: randomPick(['恭喜发财，大吉大利', '手气红包', '一点心意', '发个红包开心一下', '看看谁是运气王']),
    cover: rpCovers[Math.floor(Math.random() * rpCovers.length)].id,
    time: Date.now(), expireAt: Date.now() + 24 * 3600 * 1000,
    claimedBy: [], status: 'active'
  };
  saveData();
  addMessageTo(chatType, chatId, {
    type: 'redpacket', rpId, sender: senderId, time: Date.now(),
    content: appData.redPackets[rpId].message
  });
  showToast(`${sender.name} 发了一个红包，快去领取`);
  // 群红包：其他AI成员稍后陆续来抢
  if (isGroup) scheduleAiClaims(rpId);
  if (window.currentPage === 'settings') refreshWalletPanel();
}

function toggleAiRedPacket() {
  appData.settings.aiRedPacket = !appData.settings.aiRedPacket;
  saveData();
  refreshWalletPanel();
  showToast(appData.settings.aiRedPacket ? 'AI随机发红包已开启' : 'AI随机发红包已关闭');
}

function setAiRedPacketChance(v) {
  const n = parseInt(v);
  if (!n || n < 1 || n > 100) { showToast('概率范围 1~100'); refreshWalletPanel(); return; }
  appData.settings.aiRedPacketChance = n;
  saveData();
  refreshWalletPanel();
  showToast('触发概率已设为 ' + n + '%');
}

// 红包状态判定
function getRpView(rpId) {
  const rp = appData.redPackets[rpId];
  if (!rp) return null;
  const selfId = 'me';
  const mineSent = rp.sender === selfId;
  const myClaim = rp.claimedBy.find(c => c.who === selfId);
  let state;
  if (rp.rejected) state = 'rejected';
  else if (rp.status === 'expired' || Date.now() > rp.expireAt) state = 'expired';
  else if (rp.remainCount <= 0) state = 'done';
  else if (myClaim) state = 'claimed';
  else if (mineSent) state = 'mine';
  else state = 'claimable';
  return { rp, mineSent, myClaim, state };
}

// 红包消息气泡渲染（renderMessageBubble 调用）
function renderRedPacketBubble(rpId) {
  const v = getRpView(rpId);
  if (!v) return '<div class="bubble">[红包已失效]</div>';
  const { rp, state, myClaim } = v;
  const cover = getRpCover(rp.cover);
  let subText = '';
  if (state === 'rejected') subText = '对方已拒收，金额已退回';
  else if (state === 'expired') subText = '已过期';
  else if (state === 'done') subText = rp.count > 1 ? `${rp.count}/${rp.count} 已被领完` : '已被领取';
  else if (state === 'claimed') subText = `已领取 ¥${fmtMoney(myClaim.amount)}`;
  else if (state === 'mine') subText = `${rp.count - rp.remainCount}/${rp.count} 已领取`;
  else subText = '领取红包';
  const stateCls = (state === 'expired' || state === 'done') ? (state === 'done' && !myClaim ? 'done' : (state === 'expired' ? 'expired' : '')) : '';
  return `
    <div class="rp-bubble ${state === 'expired' || state === 'rejected' ? 'expired' : ''} ${state === 'done' && !myClaim ? 'done' : ''}" onclick="openRedPacketDetail('${rpId}')">
      <div class="rp-bubble-top">
        <div class="rp-cover-icon" style="background:${cover.css};color:#fff;"><i class="fas ${cover.icon}"></i></div>
        <div style="min-width:0;">
          <div class="rp-bubble-msg">${escapeHtml(rp.message || '恭喜发财，大吉大利')}</div>
          <div class="rp-bubble-sub">${subText}</div>
        </div>
      </div>
      <div class="rp-bubble-bottom"><i class="fas fa-gift"></i> 红包 · 24小时未领完退回</div>
    </div>
  `;
}

// 红包详情/领取弹窗
function openRedPacketDetail(rpId) {
  const v = getRpView(rpId);
  if (!v) return;
  const { rp, state, myClaim, mineSent } = v;
  const cover = getRpCover(rp.cover);
  const senderName = isSelf(rp.sender) ? getSelfName() :
    (appData.contacts.find(c => c.id === rp.sender)?.name || '对方');

  let body = `
    <div style="text-align:center;padding:20px 0 10px;background:${cover.css};border-radius:12px;margin-bottom:14px;">
      <div style="color:#fff;font-size:14px;">${escapeHtml(senderName)} 的红包</div>
      <div style="color:rgba(255,255,255,.9);font-size:12px;margin-top:4px;">${escapeHtml(rp.message || '恭喜发财，大吉大利')}</div>
      <div style="color:#fff;font-size:13px;margin-top:12px;">
        ${state === 'claimed' ? `已领取 <b style="font-size:26px;">¥${fmtMoney(myClaim.amount)}</b>` :
          (state === 'claimable' ? '点击下方按钮领取' :
           (state === 'mine' ? `已领取 ${rp.count - rp.remainCount}/${rp.count} 份` :
            (state === 'rejected' ? '对方已拒收，红包金额已退回' :
             (state === 'done' ? '手慢了，红包已被领完' : '红包已过期，金额已退回')))) }
      </div>
    </div>
    <div class="rp-detail-row"><span>总金额</span><span>¥ ${fmtMoney(rp.totalAmount)}</span></div>
    <div class="rp-detail-row"><span>份数</span><span>${rp.count} 份（剩 ${Math.max(0, rp.remainCount)} 份）</span></div>
    ${rp.claimedBy.length > 0 ? `
      <div class="panel-section-title" style="margin:10px 0 4px;">领取记录</div>
      ${rp.claimedBy.map(cl => {
        const nm = isSelf(cl.who) ? getSelfName() : (appData.contacts.find(c => c.id === cl.who)?.name || '未知');
        return `<div class="rp-record-row"><span>${escapeHtml(nm)}</span><span class="amt in">+¥${fmtMoney(cl.amount)}</span></div>`;
      }).join('')}` : ''}
  `;

  let footer = `<button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>`;
  if (state === 'claimable') {
    footer = `<button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>
      <button class="btn btn-primary" style="background:#e8433f;" onclick="claimRedPacket('${rpId}')"><i class="fas fa-gift"></i> 领取</button>`;
  }
  window.currentModalId = showModal('红包详情', body, footer);
}

// 我方领取红包
function claimRedPacket(rpId) {
  const v = getRpView(rpId);
  if (!v || v.state !== 'claimable') return;
  const { rp } = v;
  const amount = rp.count === 1 ? rp.remainAmount : randomSplitAmount(rp.remainAmount, rp.remainCount);
  rp.remainAmount = Math.round((rp.remainAmount - amount) * 100) / 100;
  rp.remainCount -= 1;
  const selfId = 'me';
  rp.claimedBy.push({ who: selfId, amount, time: Date.now() });
  if (rp.remainCount <= 0) { rp.remainAmount = 0; rp.status = 'done'; }
  addMyWallet(amount); addWalletRecord('receive', amount, isSelf(rp.sender) ? '' : (appData.contacts.find(c => c.id === rp.sender)?.name || ''), rpId);
  saveData();

  // 红包领取音效（不受朋友圈免打扰/群免打扰限制）
  if (shouldPlaySound('redpacket', {})) playSoundBuffer('redpacket');

  closeModal(window.currentModalId);
  showToast(`已领取红包 ¥${fmtMoney(amount)}`);
  renderChatMessages();
  refreshWalletPanel();
  // 如果还有剩余份数，重新打开红包详情让用户看到最新状态
  if (rp.status === 'active' && rp.remainCount > 0) {
    setTimeout(() => openRedPacketDetail(rpId), 200);
  }
}

// 红包过期退回（24小时）
function refundExpiredRedPackets() {
  const now = Date.now();
  let changed = false;
  Object.values(appData.redPackets).forEach(rp => {
    if (rp.status === 'active' && now > rp.expireAt && rp.remainCount > 0) {
      rp.status = 'expired';
      const refund = rp.remainAmount;
      if (rp.sender === 'me') {
        addMyWallet(refund);
        addWalletRecord('refund', refund, '', rp.id);
      } else {
        addContactWallet(rp.sender, refund);
      }
      rp.remainAmount = 0;
      // 系统提示消息
      const key = (rp.chatType === 'group' ? 'group_' : 'contact_') + rp.chatId;
      if (appData.chatRecords[key]) {
        appData.chatRecords[key].push({ type: 'poke', content: '红包已过期，剩余金额已退回', sender: 'system', time: Date.now() });
      }
      changed = true;
    }
  });
  if (changed) {
    saveData();
    if (appData.currentChatId) renderChatMessages();
    if (window.currentPage === 'settings') refreshWalletPanel();
  }
}

// 过期检查定时器（60秒一次）
function startRedPacketExpireTimer() {
  if (managedTimers.rpExpire) clearInterval(managedTimers.rpExpire);
  managedTimers.rpExpire = setInterval(refundExpiredRedPackets, 60 * 1000);
}

// 分项导出：红包流水
function exportRedPacketRecords() {
  if (appData.redPacketRecords.length === 0) { showToast('暂无红包流水'); return; }
  downloadJSON(appData.redPacketRecords, '红包流水_' + new Date().toISOString().slice(0, 10) + '.json');
  showToast('已导出红包流水');
}

// ---- 钱包设置面板 ----
function refreshWalletPanel() {
  const body = document.getElementById('walletPanelBody');
  if (!body) return;
  const records = appData.redPacketRecords.slice(0, 30);
  const typeLabel = { send: '发出', receive: '收到', refund: '退回', transfer_out: '转账支出', transfer_in: '转账收款' };
  body.innerHTML = `
    <div class="wallet-balance-card">
      <div class="wallet-balance-label"><i class="fas fa-wallet"></i> 我的钱包余额</div>
      <div class="wallet-balance-val">¥ ${fmtMoney(getMyWallet())}</div>
      <div class="wallet-quick-row">
        <button class="wallet-quick-btn" onclick="openWalletModifyModal()">修改余额</button>
        <button class="wallet-quick-btn" onclick="resetMyWallet()">重置余额</button>
      </div>
    </div>
    <div class="panel-section-title">联系人钱包（对方红包余额）
      <span>
        <button class="mini-btn" onclick="openBatchContactWalletModal()">批量修改</button>
        <button class="mini-btn" style="color:var(--danger);margin-left:8px;" onclick="resetAllContactWallets()">全部重置</button>
      </span>
    </div>
    ${appData.contacts.length === 0 ? '<div class="empty-mini">暂无联系人</div>' : `
    <div class="contact-wallet-list">
      ${appData.contacts.map(c => {
        return `
        <div class="contact-wallet-row ${getContactWallet(c.id) < 10 ? 'low-balance' : ''}">
          ${getAvatarHTML(c.avatar, c.name)}
          <div class="nm">
            <div class="n">${escapeHtml(c.name)}</div>
            <div class="b">¥ ${fmtMoney(getContactWallet(c.id))}</div>
          </div>
          <button class="cw-op-btn" onclick="openContactWalletModal('${c.id}')">修改</button>
          <button class="cw-op-btn danger" onclick="resetContactWallet('${c.id}')">重置</button>
        </div>`;
      }).join('')}
    </div>`}
    <div class="wallet-stats-row">
      <span>联系人总计 ${appData.contacts.length} 人</span>
      <span>合计余额 <span class="v">¥${fmtMoney(appData.contacts.reduce((s, c) => s + getContactWallet(c.id), 0))}</span></span>
    </div>
    <div class="setting-desc" style="padding:2px 14px 6px;font-size:11px;">修改对方余额不影响我方钱包；对方视角发红包将消耗其余额</div>
    <div class="panel-section-title">AI 红包行为</div>
    <div class="setting-item">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label">AI随机发红包</div>
        <div class="setting-desc">聊天中对方小概率主动发红包，消耗其自身余额</div>
      </div>
      <div class="toggle ${appData.settings.aiRedPacket ? 'active' : ''}" onclick="toggleAiRedPacket()"></div>
    </div>
    ${appData.settings.aiRedPacket ? `
    <div class="setting-item">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label">触发概率</div>
        <div class="setting-desc">每次对方回复时判定，范围 1~100</div>
      </div>
      <div style="display:flex;align-items:center;gap:4px;padding-right:12px;">
        <input type="number" class="input" style="width:64px;text-align:center;" min="1" max="100" value="${appData.settings.aiRedPacketChance}" onchange="setAiRedPacketChance(this.value)">%
      </div>
    </div>` : ''}
    <div class="panel-section-title">红包流水记录
      <span>
        <button class="mini-btn" onclick="exportRedPacketRecords()">导出</button>
        <button class="mini-btn" style="color:var(--danger);margin-left:8px;" onclick="clearRpRecords()">清空</button>
      </span>
    </div>
    ${records.length === 0 ? '<div class="empty-mini">暂无红包流水</div>' : records.map(r => `
      <div class="rp-record-row" style="margin:6px 12px;">
        <div style="min-width:0;">
          <div style="color:var(--text-primary);">${typeLabel[r.type] || r.type} ${r.peer ? '· ' + escapeHtml(r.peer) : ''}</div>
          <div style="color:var(--text-tertiary);font-size:11px;">${formatFullTime(r.time)}</div>
        </div>
        <span class="amt ${['receive', 'transfer_in'].includes(r.type) ? 'in' : 'out'}">${['send', 'transfer_out'].includes(r.type) ? '-' : '+'}¥${fmtMoney(r.amount)}</span>
      </div>
    `).join('')}
  `;
}

function openWalletModifyModal() {
  const body = `
    <div class="form-group">
      <label>新的余额（元）</label>
      <input type="number" class="input" id="newWalletVal" placeholder="0.00" min="0" step="0.01" value="${fmtMoney(getMyWallet())}">
    </div>
    ${quickAmountBtnsHTML('newWalletVal', 'myw')}
    <div class="setting-desc">金额需为非负数字，保留两位小数</div>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="confirmWalletModify()">保存</button>
  `;
  window.currentModalId = showModal('修改钱包余额', body, footer);
}

function confirmWalletModify() {
  const n = validateBalance(document.getElementById('newWalletVal')?.value);
  if (n === null) { showToast('请输入正确的金额（非负数字）'); return; }
  setMyWallet(n);
  closeModal(window.currentModalId);
  showToast('余额已更新');
  refreshWalletPanel();
}

function resetMyWallet() {
  if (!confirm('确定将余额重置为 ¥1000.00 吗？')) return;
  setMyWallet(1000);
  showToast('余额已重置');
  refreshWalletPanel();
}

// ---- 联系人钱包管理（修改对方红包余额） ----
// 余额校验：允许0，非负数字，保留两位小数；非法返回 null
function validateBalance(v) {
  const n = parseFloat(v);
  if (isNaN(n) || !isFinite(n) || n < 0) return null;
  return Math.round(n * 100) / 100;
}

// 公共快捷金额按钮HTML（inputId: 目标输入框id, prefix: 按钮前缀避免冲突）
function quickAmountBtnsHTML(inputId, prefix) {
  const p = prefix || 'q';
  return `
    <div class="form-group">
      <label>快捷设置</label>
      <div class="wallet-quick-row" style="margin-top:0;">
        <button class="wallet-quick-btn flat" onclick="setQuickAmt('${inputId}',100,'${p}')">¥100</button>
        <button class="wallet-quick-btn flat" onclick="setQuickAmt('${inputId}',500,'${p}')">¥500</button>
        <button class="wallet-quick-btn flat" onclick="setQuickAmt('${inputId}',1000,'${p}')">¥1000</button>
        <button class="wallet-quick-btn flat" onclick="setQuickAmt('${inputId}',9999,'${p}')">¥9999</button>
      </div>
      <label style="margin-top:8px;">快捷充值（在当前基础上增加）</label>
      <div class="wallet-quick-row" style="margin-top:0;">
        <button class="wallet-quick-btn flat" onclick="addQuickAmt('${inputId}',50,'${p}')">+¥50</button>
        <button class="wallet-quick-btn flat" onclick="addQuickAmt('${inputId}',100,'${p}')">+¥100</button>
        <button class="wallet-quick-btn flat" onclick="addQuickAmt('${inputId}',500,'${p}')">+¥500</button>
        <button class="wallet-quick-btn flat" onclick="addQuickAmt('${inputId}',1000,'${p}')">+¥1000</button>
      </div>
    </div>`;
}

// 快捷设置绝对金额
function setQuickAmt(inputId, amt, prefix) {
  const el = document.getElementById(inputId);
  if (el) el.value = amt.toFixed(2);
  // 更新增量基准
  if (prefix) window['_base_' + prefix] = amt;
}

// 快捷增量：在当前输入框值基础上叠加
function addQuickAmt(inputId, amt, prefix) {
  const el = document.getElementById(inputId);
  if (!el) return;
  const cur = validateBalance(el.value) || 0;
  el.value = (cur + amt).toFixed(2);
}

function setContactWallet(contactId, v) {
  const c = appData.contacts.find(x => x.id === contactId);
  if (!c) return;
  const n = Math.round(v * 100) / 100;
  if (isNaN(n) || !isFinite(n) || n < 0) return;
  c.walletBalance = n;
  saveData();
}

function openContactWalletModal(contactId) {
  const c = appData.contacts.find(x => x.id === contactId);
  if (!c) return;
  const body = `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
      ${getAvatarHTML(c.avatar, c.name)}
      <div style="min-width:0;">
        <div style="font-size:15px;font-weight:600;color:var(--text-primary);">${escapeHtml(c.name)}</div>
        <div style="font-size:12px;color:#e8433f;font-weight:600;">当前余额 ¥ ${fmtMoney(getContactWallet(contactId))}</div>
      </div>
    </div>
    <div class="form-group">
      <label>新的余额（元）</label>
      <input type="number" class="input" id="newContactWalletVal" placeholder="0.00" min="0" step="0.01" value="${fmtMoney(getContactWallet(contactId))}">
    </div>
    ${quickAmountBtnsHTML('newContactWalletVal', 'cw')}
    <div class="setting-desc">金额需为非负数字，保留两位小数。修改的是「${escapeHtml(c.name)}」的虚拟钱包，不影响我方钱包余额。</div>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="confirmContactWalletModify('${contactId}')">保存</button>
  `;
  window.currentModalId = showModal('修改对方钱包余额', body, footer);
}

function confirmContactWalletModify(contactId) {
  const n = validateBalance(document.getElementById('newContactWalletVal')?.value);
  if (n === null) { showToast('请输入正确的金额（非负数字）'); return; }
  const c = appData.contacts.find(x => x.id === contactId);
  setContactWallet(contactId, n);
  closeModal(window.currentModalId);
  showToast(`「${c ? c.name : '联系人'}」余额已更新为 ¥${fmtMoney(n)}`);
  refreshWalletPanel();
}

function resetContactWallet(contactId) {
  const c = appData.contacts.find(x => x.id === contactId);
  if (!c) return;
  if (!confirm(`确定将「${c.name}」的余额重置为 ¥500.00 吗？`)) return;
  setContactWallet(contactId, 500);
  showToast(`「${c.name}」余额已重置`);
  refreshWalletPanel();
}

function resetAllContactWallets() {
  if (appData.contacts.length === 0) { showToast('暂无联系人'); return; }
  if (!confirm(`确定将全部 ${appData.contacts.length} 位联系人的余额重置为 ¥500.00 吗？`)) return;
  appData.contacts.forEach(c => { c.walletBalance = 500; });
  saveData();
  showToast('全部联系人余额已重置');
  refreshWalletPanel();
}

function openBatchContactWalletModal() {
  if (appData.contacts.length === 0) { showToast('暂无联系人'); return; }
  const body = `
    <div class="form-group">
      <label>统一设置全部联系人余额（元）</label>
      <input type="number" class="input" id="batchWalletVal" placeholder="0.00" min="0" step="0.01" value="500.00">
    </div>
    ${quickAmountBtnsHTML('batchWalletVal', 'bw')}
    <div class="setting-desc">将一次性应用到全部 ${appData.contacts.length} 位联系人。金额需为非负数字，保留两位小数，不影响我方钱包。</div>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="confirmBatchContactWallet()">应用</button>
  `;
  window.currentModalId = showModal('批量修改联系人钱包', body, footer);
}

function confirmBatchContactWallet() {
  const n = validateBalance(document.getElementById('batchWalletVal')?.value);
  if (n === null) { showToast('请输入正确的金额（非负数字）'); return; }
  appData.contacts.forEach(c => { c.walletBalance = n; });
  saveData();
  closeModal(window.currentModalId);
  showToast(`已将 ${appData.contacts.length} 位联系人余额设为 ¥${fmtMoney(n)}`);
  refreshWalletPanel();
}

function clearRpRecords() {
  if (appData.redPacketRecords.length === 0) { showToast('暂无流水可清空'); return; }
  if (!confirm('确定清空全部红包流水记录吗？')) return;
  appData.redPacketRecords = [];
  saveData();
  showToast('红包流水已清空');
  refreshWalletPanel();
}


// ==================== 朋友圈模块 ====================
let momentsFilter = null; // null=全部 | 'mine' | contactId
let pubDraftImages = [];  // 发布弹窗内的图片
let pubDraftVis = 'public';
let pubDraftVisibleIds = [];

function getMomentById(id) { return appData.moments.find(m => m.id === id); }

// 渲染朋友圈页面（头像/昵称/背景）
function renderMomentsPage() {
  // 对方视角下显示对方的头像和昵称，不显示我方信息
  const avatarEl = document.getElementById('momentsMyAvatar');
  if (avatarEl) avatarEl.innerHTML = getAvatarHTML(getSelfAvatar(), getSelfName(), 'lg');
  const nameEl = document.getElementById('momentsMyName');
  if (nameEl) nameEl.textContent = getSelfName();
  applyMomentsBg();
  renderMomentsFeed();
}

function applyMomentsBg() {
  const cover = document.getElementById('momentsCover');
  if (!cover) return;
  const bg = appData.settings.momentsBgImage;
  if (bg) {
    cover.style.background = `url("${bg}") center/cover no-repeat`;
  } else {
    cover.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  }
}

// 背景设置弹窗
function openMomentsBgModal() {
  const body = `
    <div class="avatar-upload-row">
      <div class="avatar avatar-lg" id="momentsBgPreview" style="border-radius:10px;width:120px;height:70px;background:${appData.settings.momentsBgImage ? `url('${appData.settings.momentsBgImage}') center/cover` : 'linear-gradient(135deg,#667eea,#764ba2)'};"></div>
      <div style="display:flex;gap:8px;flex-direction:column;">
        <button class="btn btn-secondary" onclick="document.getElementById('momentsBgFile').click()"><i class="fas fa-upload"></i> 上传背景图</button>
        ${appData.settings.momentsBgImage ? '<button class="btn btn-danger" onclick="resetMomentsBg()">恢复默认背景</button>' : ''}
      </div>
      <input type="file" id="momentsBgFile" accept="image/*" style="display:none;" onchange="handleMomentsBgUpload(event)">
    </div>
    <div class="setting-desc" style="margin-top:10px;">自定义朋友圈顶部背景图</div>
  `;
  const footer = `<button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>`;
  window.currentModalId = showModal('朋友圈背景', body, footer);
}

async function handleMomentsBgUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { showToast('请选择图片文件'); return; }
  try {
    const compressed = await compressImageFile(file, 900, 0.75);
    appData.settings.momentsBgImage = compressed;
    saveData();
    applyMomentsBg();
    closeModal(window.currentModalId);
    showToast('朋友圈背景已更新');
  } catch (e) {
    showToast('图片处理失败');
  }
  event.target.value = '';
}

function resetMomentsBg() {
  appData.settings.momentsBgImage = '';
  saveData();
  applyMomentsBg();
  closeModal(window.currentModalId);
  showToast('已恢复默认背景');
}

// 过滤切换：全部 → 我的 → 各联系人
function cycleMomentsFilter() {
  const selfId = getSelfId();
  const authors = [...new Set(appData.moments.map(m => m.authorId).filter(a => a !== selfId))];
  const states = [null, 'mine', ...authors];
  const curIdx = states.indexOf(momentsFilter);
  momentsFilter = states[(curIdx + 1) % states.length];
  const btn = document.getElementById('momentsFilterBtn');
  if (btn) {
    if (momentsFilter === null) btn.innerHTML = '<i class="fas fa-filter"></i> 全部';
    else if (momentsFilter === 'mine') btn.innerHTML = `<i class="fas fa-user"></i> 我的`;
    else {
      const c = appData.contacts.find(x => x.id === momentsFilter);
      btn.innerHTML = `<i class="fas fa-user"></i> ${escapeHtml(c ? c.name : 'TA')}`;
    }
  }
  renderMomentsFeed();
}

// 当前视角能看到该动态吗
function canISeeMoment(m) {
  if (m.authorId === getSelfId()) return true;
  if (m.visibility === 'private') return false;
  if (m.visibility === 'friends') return m.visibleIds.length === 0 || true;
  return true;
}

const visLabel = { public: '公开', friends: '部分可见', private: '仅自己可见' };

// 渲染动态流
function renderMomentsFeed() {
  const feed = document.getElementById('momentsFeed');
  if (!feed) return;
  let list = [...appData.moments].sort((a, b) => b.time - a.time);
  if (momentsFilter === 'mine') list = list.filter(m => m.authorId === getSelfId());
  else if (momentsFilter) list = list.filter(m => m.authorId === momentsFilter);
  const _mq = (window.momentsSearch || '').trim().toLowerCase();
  if (_mq) {
    list = list.filter(function (m) {
      const au = isSelf(m.authorId) ? getSelfName() : ((appData.contacts.find(c => c.id === m.authorId) || {}).name || '');
      const ct = (m.comments || []).map(function (c) { return c.text || ''; }).join(' ');
      return ((m.text || '') + ' ' + au + ' ' + ct).toLowerCase().indexOf(_mq) >= 0;
    });
  }

  if (list.length === 0) {
    feed.innerHTML = '<div class="moment-empty"><i class="fas fa-camera-retro"></i>还没有朋友圈动态<br><span style="font-size:12px;">发布一条动态试试吧</span></div>';
    return;
  }

  feed.innerHTML = list.map(m => renderMomentCard(m, false)).join('');
  // v35.1：多选操作条
  const oldSelBar = document.getElementById('momentSelBar');
  if (oldSelBar) oldSelBar.remove();
  if (momentSelMode) {
    const bar = document.createElement('div');
    bar.id = 'momentSelBar';
    bar.innerHTML = '<span><i class="fas fa-check-double"></i> 已选 ' + momentSelIds.length + ' 条</span><span style="flex:1;"></span><button class="tg-mini" onclick="exitMomentSelect()">取消</button><button class="tg-mini danger" onclick="confirmMomentBatchDelete()">删除</button>';
    document.body.appendChild(bar);
  }
}

// 渲染单条动态卡片（detail=true 时在弹窗内展示全部评论）
function renderMomentCard(m, detail) {
  const selfId = getSelfId();
  const isMine = m.authorId === selfId;
  const author = isMine
    ? { name: getSelfName(), avatar: getSelfAvatar() }
    : (appData.contacts.find(c => c.id === m.authorId) || { name: '未知联系人', avatar: '' });
  const liked = m.likes.includes(selfId);
  const comments = m.comments;
  const shownComments = detail ? comments : comments.slice(-4);
  const hiddenCount = Math.max(0, comments.length - shownComments.length);

  const imgCols = m.images.length === 1 ? 1 : (m.images.length === 2 || m.images.length === 4 ? 2 : 3);
  const selCls = (!detail && momentSelMode && !isMine) ? ' sel-mode' : '';
  const pickCls = (!detail && momentSelMode && momentSelIds.indexOf(m.id) >= 0) ? ' picked' : '';
  const cardAttr = detail ? '' : ` onclick="momentCardClick(event,'${m.id}',${isMine})" ontouchstart="momentCardPressStart(event,'${m.id}',${isMine})" ontouchend="momentCardPressEnd()" ontouchmove="momentCardPressMove()"`;
  const imgGrid = m.images.length > 0 ? `
    <div class="moment-img-grid cols-${imgCols}">
      ${m.images.map((img, i) => `
        <img src="${img}" alt="动态图片${i + 1}"
             onclick="momentImgClick(event,'${img}')"
             oncontextmenu="event.preventDefault();saveMomentsImage('${img}');return false;"
             ontouchstart="momentImgTouchStart('${img}')"
             ontouchend="momentImgTouchEnd()"
             ontouchmove="momentImgTouchEnd()">
      `).join('')}
    </div>` : '';

  const viewerText = m.viewers.length > 0
    ? `<i class="fas fa-eye"></i> ${m.viewers.slice(0, 3).map(v => escapeHtml(v.name)).join('、')}${m.viewers.length > 3 ? ` 等${m.viewers.length}人看过` : ' 看过'}`
    : '';

  return `
    <div class="moment-card${selCls}${pickCls}"${cardAttr}>
      <div class="moment-head">
        ${getAvatarHTML(author.avatar, author.name)}
        <div class="moment-author">
          <div class="moment-author-name">${escapeHtml(author.name)}</div>
          <div class="moment-time">
            ${formatFullTime(m.time)}
            <span class="moment-vis-tag"><i class="fas ${m.visibility === 'private' ? 'fa-lock' : (m.visibility === 'friends' ? 'fa-user-group' : 'fa-globe')}"></i> ${visLabel[m.visibility]}</span>
          </div>
        </div>
        ${isMine ? `<button class="moment-del-btn" title="删除" onclick="event.stopPropagation();deleteMoment('${m.id}')"><i class="fas fa-trash"></i></button>` : (detail ? '' : `<button class="moment-more-btn" title="更多" onclick="event.stopPropagation();openMomentMoreMenu('${m.id}')"><i class="fas fa-ellipsis"></i></button>`)}
      </div>
      ${(!detail && momentSelMode && !isMine) ? `<div class="moment-check"><i class="fas fa-check"></i></div>` : ''}
      ${m.text ? `<div class="moment-text">${escapeHtml(m.text)}</div>` : ''}
      ${imgGrid}
      ${viewerText ? `<div class="moment-viewers">${viewerText}${!detail && m.viewers.length > 0 ? `<span class="mc-more" onclick="openMomentDetail('${m.id}')" style="margin-left:auto;">全部访客</span>` : ''}</div>` : ''}
      <div class="moment-actions">
        <button class="moment-action-btn ${liked ? 'liked' : ''}" onclick="toggleMomentLike('${m.id}')">
          <i class="fas fa-thumbs-up"></i> ${liked ? '已赞' : '赞'} ${m.likes.length > 0 ? m.likes.length : ''}
        </button>
        <button class="moment-action-btn" onclick="openMomentCommentInput('${m.id}')"><i class="fas fa-comment"></i> 评论 ${comments.length > 0 ? comments.length : ''}</button>
        <button class="moment-action-btn" onclick="shareMomentToChat('${m.id}')"><i class="fas fa-share"></i> 转发</button>
        ${!detail && comments.length > 4 ? `<button class="moment-action-btn" onclick="openMomentDetail('${m.id}')"><i class="fas fa-ellipsis"></i> 详情</button>` : ''}
      </div>
      ${comments.length > 0 ? `
      <div class="moment-comments">
        ${hiddenCount > 0 ? `<div class="mc-more" onclick="openMomentDetail('${m.id}')">展开全部${comments.length}条评论</div>` : ''}
        ${shownComments.map(cm => renderMomentComment(m, cm)).join('')}
      </div>` : ''}
    </div>
  `;
}

// 渲染单条评论（二级嵌套回复 + @标记）
function renderMomentComment(m, cm) {
  const isMine = isSelf(cm.authorId);
  const name = isMine ? getSelfName() :
    (appData.contacts.find(c => c.id === cm.authorId)?.name || '未知');
  const replyTag = cm.replyTo
    ? `<span class="mc-reply-tag">回复 <span class="mc-name" onclick="openMomentCommentInput('${m.id}','${cm.id}')">@${escapeHtml(getCommentAuthorName(m, cm.replyTo))}</span></span>`
    : '';
  return `
    <div class="mc-row">
      <span class="mc-name" onclick="openMomentCommentInput('${m.id}','${cm.id}')">${escapeHtml(name)}</span>
      ${replyTag}：${cm.img ? `<img class="mc-img" src="${cm.img}" onclick="openImagePreview('${cm.img}')">` : escapeHtml(cm.text)}
      ${isMine ? `<span class="mc-del" onclick="deleteMomentComment('${m.id}','${cm.id}')">删除</span>` : ''}
    </div>
  `;
}

function getCommentAuthorName(m, commentId) {
  const cm = m.comments.find(c => c.id === commentId);
  if (!cm) return '';
  return isSelf(cm.authorId) ? getSelfName() :
    (appData.contacts.find(c => c.id === cm.authorId)?.name || '未知');
}

// ---------- 发布弹窗（含草稿自动保存/恢复） ----------
function openMomentsPublishModal() {
  const draft = appData.momentsDraft;
  pubDraftImages = draft && Array.isArray(draft.images) ? [...draft.images] : [];
  pubDraftVis = draft ? (draft.visibility || 'public') : 'public';
  pubDraftVisibleIds = draft && Array.isArray(draft.visibleIds) ? [...draft.visibleIds] : [];
  const draftText = draft ? (draft.text || '') : '';
  const pubIdentityHint = '';

  const body = `
    ${pubIdentityHint}
    <div class="form-group">
      <label>这一刻的想法（可留空发纯图片）</label>
      <textarea class="textarea" id="pubMomentText" rows="3" maxlength="500" placeholder="分享此刻..." oninput="saveMomentsDraftLive()">${escapeHtml(draftText)}</textarea>
    </div>
    <div class="form-group">
      <label>图片（可发纯文字，最多9张）</label>
      <div class="pub-img-thumbs" id="pubImgThumbs"></div>
      ${pubDraftImages.length < 9 ? `<div class="pub-img-add" onclick="document.getElementById('pubImgFile').click()"><i class="fas fa-plus"></i></div>` : ''}
      <input type="file" id="pubImgFile" accept="image/*" multiple style="display:none;" onchange="handlePubImgUpload(event)">
    </div>
    <div class="form-group">
      <label>谁可以看</label>
      <div class="pub-vis-select">
        <div class="pub-vis-btn ${pubDraftVis === 'public' ? 'active' : ''}" data-vis="public" onclick="setPubVis('public')"><i class="fas fa-globe"></i> 公开</div>
        <div class="pub-vis-btn ${pubDraftVis === 'friends' ? 'active' : ''}" data-vis="friends" onclick="setPubVis('friends')"><i class="fas fa-user-group"></i> 部分好友</div>
        <div class="pub-vis-btn ${pubDraftVis === 'private' ? 'active' : ''}" data-vis="private" onclick="setPubVis('private')"><i class="fas fa-lock"></i> 仅自己</div>
      </div>
    </div>
    <div id="pubFriendPicker" style="display:${pubDraftVis === 'friends' ? 'block' : 'none'};">
      <div class="setting-desc" style="margin-bottom:4px;">勾选可见的好友（不选则全部好友可见）</div>
      <div class="pub-friend-chips">
        ${appData.contacts.map(c => `
          <div class="pub-friend-chip ${pubDraftVisibleIds.includes(c.id) ? 'active' : ''}" data-cid="${c.id}" onclick="togglePubVisFriend('${c.id}')">${escapeHtml(c.name)}</div>
        `).join('')}
      </div>
    </div>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="saveMomentsDraftAndClose()">存草稿</button>
    <button class="btn btn-primary" onclick="publishMoment()">发表</button>
  `;
  window.currentModalId = showModal('发表朋友圈', body, footer);
  renderPubThumbs();
}

function renderPubThumbs() {
  const box = document.getElementById('pubImgThumbs');
  if (!box) return;
  box.innerHTML = pubDraftImages.map((img, i) => `
    <div class="pub-img-thumb">
      <img src="${img}">
      <div class="rm" onclick="removePubImg(${i})"><i class="fas fa-times"></i></div>
    </div>
  `).join('');
  const addBtn = document.querySelector('#modalContainer .pub-img-add');
  if (addBtn) addBtn.style.display = pubDraftImages.length >= 9 ? 'none' : 'flex';
}

async function handlePubImgUpload(event) {
  const files = [...event.target.files];
  event.target.value = '';
  for (const file of files) {
    if (pubDraftImages.length >= 9) { showToast('最多9张图片'); break; }
    if (!file.type.startsWith('image/')) continue;
    try {
      const compressed = await compressImageFile(file, 900, 0.75);
      pubDraftImages.push(compressed);
    } catch (e) {}
  }
  renderPubThumbs();
  saveMomentsDraftLive();
}

function removePubImg(i) {
  pubDraftImages.splice(i, 1);
  renderPubThumbs();
  saveMomentsDraftLive();
}

function setPubVis(v) {
  pubDraftVis = v;
  document.querySelectorAll('.pub-vis-btn').forEach(el => {
    el.classList.toggle('active', el.dataset.vis === v);
  });
  const picker = document.getElementById('pubFriendPicker');
  if (picker) picker.style.display = v === 'friends' ? 'block' : 'none';
  saveMomentsDraftLive();
}

function togglePubVisFriend(cid) {
  const i = pubDraftVisibleIds.indexOf(cid);
  if (i > -1) pubDraftVisibleIds.splice(i, 1); else pubDraftVisibleIds.push(cid);
  document.querySelectorAll(`.pub-friend-chip[data-cid="${cid}"]`).forEach(el => {
    el.classList.toggle('active', pubDraftVisibleIds.includes(cid));
  });
  saveMomentsDraftLive();
}

// 实时保存草稿（任何输入变化都保存，关闭弹窗自动保留）
function saveMomentsDraftLive() {
  const textEl = document.getElementById('pubMomentText');
  appData.momentsDraft = {
    text: textEl ? textEl.value : '',
    images: [...pubDraftImages],
    visibility: pubDraftVis,
    visibleIds: [...pubDraftVisibleIds]
  };
  saveData();
}

function saveMomentsDraftAndClose() {
  saveMomentsDraftLive();
  closeModal(window.currentModalId);
  showToast('草稿已保存，下次打开自动恢复');
}

// 发表
function publishMoment() {
  saveMomentsDraftLive();
  const d = appData.momentsDraft;
  if (!d.text.trim() && d.images.length === 0) { showToast('请输入文字或添加图片'); return; }
  const authorId = 'me';
  const authorName = appData.myProfile.nickname || '我';
  const authorAvatar = appData.myProfile.avatar;
  appData.moments.unshift({
    id: 'mom_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
    authorId, authorName, authorAvatar,
    text: d.text.trim(), images: [...d.images],
    visibility: d.visibility, visibleIds: [...d.visibleIds],
    time: Date.now(), likes: [], comments: [], viewers: []
  });
  appData.momentsDraft = null;
  saveData();
  closeModal(window.currentModalId);
  showToast('朋友圈已发表');
  renderMomentsFeed();
  // AI 联系人稍后来浏览/点赞/评论我发的动态
  scheduleAiBrowseDelay(true);
}

// ---------- 互动 ----------
function toggleMomentLike(id) {
  const m = getMomentById(id);
  if (!m) return;
  const selfId = getSelfId();
  const i = m.likes.indexOf(selfId);
  if (i > -1) { m.likes.splice(i, 1); } else { m.likes.push(selfId); }
  saveData();
  renderMomentsFeed();
}

// 评论输入弹窗（replyTo 可选）
function openMomentCommentInput(id, replyTo) {
  const m = getMomentById(id);
  if (!m) return;
  let replyHint = '';
  if (replyTo) {
    replyHint = `<div class="setting-desc" style="margin-bottom:8px;">回复 @${escapeHtml(getCommentAuthorName(m, replyTo))}</div>`;
  }
  const body = `
    ${replyHint}
    <div class="form-group">
      <textarea class="textarea" id="momentCommentText" rows="3" maxlength="200" placeholder="说点什么..."></textarea>
    </div>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="submitMomentComment('${id}', ${replyTo ? `'${replyTo}'` : 'null'})">发送</button>
  `;
  window.currentModalId = showModal('评论', body, footer);
  setTimeout(() => document.getElementById('momentCommentText')?.focus(), 100);
}

function submitMomentComment(id, replyTo) {
  const m = getMomentById(id);
  const el = document.getElementById('momentCommentText');
  if (!m || !el) return;
  const text = el.value.trim();
  if (!text) { showToast('请输入评论内容'); return; }
  const authorId = 'me';
  const cm = {
    id: 'cmc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    authorId, text, replyTo: replyTo || null, time: Date.now()
  };
  m.comments.push(cm);
  saveData();
  closeModal(window.currentModalId);
  renderMomentsFeed();
  showToast('评论已发表');

  // 我回复了 AI 的评论 → AI 有概率二次回复
  if (replyTo) {
    const replied = m.comments.find(c => c.id === replyTo);
    if (replied && !isSelf(replied.authorId)) {
      if (Math.random() < 0.5) {
        trackManagedTimeout('momentsReplys', () => aiReplyToComment(m.id, cm.id), randomInt(2500, 8000));
      }
    }
  }
}

function deleteMoment(id) {
  const m = getMomentById(id);
  if (!m) return;
  if (!isSelf(m.authorId)) return;
  if (!confirm('确定删除这条朋友圈动态吗？')) return;
  appData.moments = appData.moments.filter(x => x.id !== id);
  saveData();
  renderMomentsFeed();
  showToast('动态已删除');
}

function deleteMomentComment(id, commentId) {
  const m = getMomentById(id);
  if (!m) return;
  const cm = m.comments.find(c => c.id === commentId);
  if (!cm) return;
  if (!isSelf(cm.authorId)) return;
  if (!confirm('确定删除这条评论吗？')) return;
  // 同时移除对该评论的回复
  m.comments = m.comments.filter(c => c.id !== commentId && c.replyTo !== commentId);
  saveData();
  renderMomentsFeed();
  showToast('评论已删除');
}

// 动态详情（全部评论 + 完整访客浏览记录）
function openMomentDetail(id) {
  const m = getMomentById(id);
  if (!m) return;
  const viewers = m.viewers;
  const likers = (m.likes || []).map(function (uid) { return uid === getSelfId() ? getSelfName() : ((appData.contacts.find(c => c.id === uid) || {}).name || '有人'); });
  const body = `
    <div class="moment-detail">
    ${renderMomentCard(m, true)}
    <div class="panel-section-title">赞过的人（${likers.length}）</div>
    ${likers.length ? `<div class="moment-likers">${likers.map(n => `<span class="moment-liker">${escapeHtml(n)}</span>`).join('')}</div>` : '<div class="empty-mini">还没有人点赞</div>'}
    <div class="panel-section-title">访客浏览记录（${viewers.length}）</div>
    ${viewers.length === 0 ? '<div class="empty-mini">暂无访客记录</div>' : viewers.map(v => `
      <div class="rp-record-row" style="margin:6px 0;">
        <span>${escapeHtml(v.name)}</span>
        <span style="font-size:11px;color:var(--text-tertiary);">${formatFullTime(v.time)}</span>
      </div>
    `).join('')}
    </div>
  `;
  const footer = `<button class="btn btn-secondary" onclick="closeModal(currentModalId)">关闭</button>`;
  window.currentModalId = showModal('动态详情', body, footer, { wide: true });
}

// 转发分享到聊天会话
function shareMomentToChat(id) {
  const m = getMomentById(id);
  if (!m) return;
  const authorName = isSelf(m.authorId) ? getSelfName() :
    (appData.contacts.find(c => c.id === m.authorId)?.name || '未知');
  const targets = [
    ...appData.contacts.map(c => ({ key: 'contact_' + c.id, name: c.name, avatar: c.avatar, type: 'contact', id: c.id })),
    ...appData.groups.map(g => ({ key: 'group_' + g.id, name: g.name + '（群）', avatar: g.avatar, type: 'group', id: g.id }))
  ];
  const body = `
    <div class="setting-desc" style="margin-bottom:8px;">选择要转发到的会话：</div>
    <div class="conv-pick-list">
      ${targets.length === 0 ? '<div class="empty-mini">暂无可转发的会话</div>' : targets.map(t => `
        <div class="conv-pick-item" onclick="confirmShareMoment('${id}', '${t.type}', '${t.id}')">
          ${getAvatarHTML(t.avatar, t.name)}
          <span class="nm">${escapeHtml(t.name)}</span>
          <i class="fas fa-chevron-right" style="color:var(--text-tertiary);font-size:12px;"></i>
        </div>
      `).join('')}
    </div>
  `;
  const footer = `<button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>`;
  window.currentModalId = showModal('转发动态', body, footer);
}

function confirmShareMoment(momentId, chatType, chatId) {
  const m = getMomentById(momentId);
  if (!m) return;
  const authorName = isSelf(m.authorId) ? getSelfName() :
    (appData.contacts.find(c => c.id === m.authorId)?.name || '未知');
  closeModal(window.currentModalId);
  addMessageTo(chatType, chatId, {
    type: 'moments_share', momentId,
    sender: 'me',
    time: Date.now(),
    content: `[朋友圈] ${authorName}：${(m.text || '').slice(0, 40) || '[图片]'}`
  });
  showToast('已转发到会话');
}

// ---------- 图片长按保存 + 震动 ----------
let momentsImgPressTimer = null;
function momentImgTouchStart(img) {
  momentImgPressTimer = setTimeout(() => {
    if (navigator.vibrate) navigator.vibrate(50);
    saveMomentsImage(img);
  }, 600);
}
function momentImgTouchEnd() {
  if (momentsImgPressTimer) { clearTimeout(momentsImgPressTimer); momentsImgPressTimer = null; }
}

function saveMomentsImage(dataUrl) {
  try {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = '朋友圈图片_' + Date.now() + '.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('图片已保存至本地');
  } catch (e) {
    showToast('保存失败');
  }
}

// ---------- 小红点角标 ----------
function updateMomentsBadge() {
  const badge = document.getElementById('momentsBadge');
  if (!badge) return;
  const n = appData.momentsUnread || 0;
  badge.textContent = n > 99 ? '99+' : n;
  badge.style.display = n > 0 ? '' : 'none';
}
function bumpMomentsUnread(n) {
  appData.momentsUnread = (appData.momentsUnread || 0) + (n || 1);
  saveData();
  updateMomentsBadge();
}
function clearMomentsUnread() {
  if (appData.momentsUnread) {
    appData.momentsUnread = 0;
    saveData();
  }
  updateMomentsBadge();
}

// ---------- AI 朋友圈行为 ----------
// AI 定时发布 + 浏览我方动态
function scheduleAiMomentsTimer() {
  // v34.8 朋友圈调度：只认面板里的「联系人发朋友圈」，不再要求旧开关 autoMoments
  if (managedTimers.aiMoments) { clearTimeout(managedTimers.aiMoments); managedTimers.aiMoments = null; }
  if (!getMomentsCfg().autoPost) return;
  const loop = function () {
    managedTimers.aiMoments = setTimeout(function () {
      if (!getMomentsCfg().autoPost) return;
      aiMomentsTick();
      loop();
    }, nextAiMomentDelay());
  };
  loop();
}
function nextAiMomentDelay() {
  const cfg = getMomentsCfg();
  const now = new Date();
  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const posted = appData.moments.filter(m => !isSelf(m.authorId) && m.time >= dayStart).length;
  const dayEnd = dayStart + 86400000;
  if (posted >= cfg.dailyMax) {
    return Math.max(60000, dayEnd + 20 * 60000 - Date.now());
  }
  const ms = randomInt(cfg.postIntervalMin, cfg.postIntervalMax) * 60000;
  return Math.max(60000, Math.min(ms, dayEnd - Date.now() - 60000));
}
function aiMomentsTick() {
  if (Math.random() < 0.4) {
    aiBrowseMyMoments(randomInt(1, 2));
    return;
  }
  aiPostMoment();
}
// 生成一张朋友圈配图（本地 canvas，体积小）
function makeMomentGenImage(kind) {
  const size = 240;
  const cv = document.createElement('canvas');
  cv.width = size; cv.height = size;
  const ctx = cv.getContext('2d');
  if (!ctx) return '';
  if (kind === 'sticker') {
    const bg = randomPick(['#FFF6E5', '#EAF4FF', '#F3EFFF', '#EAFBF2', '#FFF0F3']);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    ctx.font = '120px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(randomPick(MOMENT_EMOJI), size / 2, size / 2 + 4);
  } else {
    const h = randomInt(0, 359);
    const g = ctx.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, 'hsl(' + h + ',60%,82%)');
    g.addColorStop(1, 'hsl(' + ((h + 40) % 360) + ',56%,66%)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(randomInt(10, size - 10), randomInt(10, size - 10), randomInt(12, 46), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  return cv.toDataURL('image/jpeg', 0.6);
}
// AI 发布朋友圈（文字 / 图片 / 颜文字 / emoji / 表情包）
function aiPostMoment(force) {
  const cfg = getMomentsCfg();
  if (!force && !cfg.autoPost) return;
  if (appData.contacts.length === 0) return;
  const c = appData.contacts[Math.floor(Math.random() * appData.contacts.length)];
  if (!c) return;

  const words = pickContactWords(c);
  const wordCount = function () {
    return randomInt(cfg.wordMin, Math.max(cfg.wordMin, cfg.wordMax));
  };
  const makeText = function () {
    if (words.length === 0) {
      return randomPick(['今天天气真好', '又是元气满满的一天', '随便走走', '生活需要仪式感', '记录一下今天', '分享好心情', '晚安世界', '忙碌的一周终于结束了']);
    }
    const n = wordCount();
    const parts = [];
    for (let i = 0; i < n; i++) parts.push(randomPick(words));
    return parts.join('，') + randomPick(['！', '。', '~', '～']);
  };

  const types = cfg.postTypes && cfg.postTypes.length ? cfg.postTypes : ['text'];
  const type = types[Math.floor(Math.random() * types.length)];
  let text = '';
  let images = [];
  if (type === 'kaomoji') {
    text = randomPick(MOMENT_KAOMOJI);
  } else if (type === 'emoji') {
    const n = randomInt(1, 3);
    for (let i = 0; i < n; i++) text += randomPick(MOMENT_EMOJI);
  } else if (type === 'image') {
    text = Math.random() < 0.6 ? makeText() : '';
    const img = makeMomentGenImage('image');
    if (img) images = [img];
  } else if (type === 'sticker') {
    const img = makeMomentGenImage('sticker');
    if (img) images = [img];
  } else {
    text = makeText();
  }

  appData.moments.unshift({
    id: 'mom_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
    authorId: c.id, authorName: c.name, authorAvatar: c.avatar,
    text, images, visibility: 'public', visibleIds: [],
    time: Date.now(), likes: [], comments: [], viewers: []
  });
  saveData();
  bumpMomentsUnread(1);
  if (window.currentPage === 'moments') renderMomentsFeed();
}
// ===== v33：朋友圈互动参数（没设过就用默认值）=====
function getMomentsCfg() {
  const st = appData.settings || {};
  const num = (v, d) => (typeof v === 'number' && !isNaN(v)) ? v : d;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const bMin = clamp(num(st.momentsBrowseMinMin, 5), 1, 1440);
  const bMax = clamp(num(st.momentsBrowseMaxMin, 180), bMin, 1440);
  const pMin = clamp(num(st.momentsPostIntervalMin, 30), 1, 1440);
  const pMax = clamp(num(st.momentsPostIntervalMax, 1440), pMin, 1440);
  let dMin = clamp(num(st.momentsDailyMin, 1), 1, 50);
  let dMax = clamp(num(st.momentsDailyMax, 3), dMin, 50);
  let wMin = clamp(num(st.momentsWordMin, 2), 1, 30);
  let wMax = clamp(num(st.momentsWordMax, 5), wMin, 30);
  return {
    like: clamp(num(st.momentsLikeChance, 65), 0, 100) / 100,
    comment: clamp(num(st.momentsCommentChance, 50), 0, 100) / 100,
    reply: clamp(num(st.momentsReplyChance, 40), 0, 100) / 100,
    interact: clamp(num(st.momentsInteractChance, 35), 0, 100) / 100,
    browseMinMin: bMin,
    browseMaxMin: bMax,
    autoPost: st.momentsAutoPost !== false,
    postIntervalMin: pMin,
    postIntervalMax: pMax,
    dailyMin: dMin,
    dailyMax: dMax,
    wordMin: wMin,
    wordMax: wMax,
    commentTypes: (Array.isArray(st.momentsCommentTypes) && st.momentsCommentTypes.length)
      ? st.momentsCommentTypes : ['text', 'kaomoji', 'emoji'],
    postTypes: (Array.isArray(st.momentsPostTypes) && st.momentsPostTypes.length)
      ? st.momentsPostTypes : ['text', 'image', 'kaomoji', 'emoji', 'sticker']
  };
}
const MOMENT_KAOMOJI = ['(￣▽￣)', '(*/ω＼*)', '(๑•̀ㅂ•́)و', '(´,,•ω•,,)', '(づ｡◕‿‿◕｡)づ', '(*´▽`*)', '(๑´ω`๑)'];
const MOMENT_EMOJI = ['😂', '🥰', '👍', '🤣', '😭', '💗', '👀', '✨'];

function pickContactWords(c) {
  const cs = peekConvSettings('contact', c.id);
  let src = null;
  if (cs && cs.wordsIndependent && Array.isArray(cs.wordGroups) && cs.wordGroups.length > 0) src = cs.wordGroups;
  else if (appData.wordGroups.length > 0) src = appData.wordGroups;
  const words = [];
  (src || []).forEach(g => pushGroupWords(g, words));
  return words;
}
// 按设置的评论类型抽一句话
function genMomentCommentText(c) {
  const cfg = getMomentsCfg();
  const type = cfg.commentTypes[Math.floor(Math.random() * cfg.commentTypes.length)];
  if (type === 'kaomoji') return MOMENT_KAOMOJI[Math.floor(Math.random() * MOMENT_KAOMOJI.length)];
  if (type === 'emoji') return MOMENT_EMOJI[Math.floor(Math.random() * MOMENT_EMOJI.length)];
  if (type === 'sticker') return '[表情包]';
  const words = pickContactWords(c);
  if (!words.length) return null;
  const cnt = randomInt(1, 2);
  const parts = [];
  for (let i = 0; i < cnt; i++) parts.push(randomPick(words));
  return parts.join('，');
}

// 我发布动态后，AI 延迟浏览（分三波来人，不再只来一个）
function scheduleAiBrowseDelay() {
  if (appData.contacts.length === 0) return;
  const cfg = getMomentsCfg();
  const minMs = cfg.browseMinMin * 60 * 1000;
  const maxMs = cfg.browseMaxMin * 60 * 1000;
  const waves = [
    randomInt(4000, 15000),
    randomInt(minMs, maxMs),
    randomInt(minMs, maxMs)
  ];
  waves.forEach((delay, idx) => {
    trackManagedTimeout('aiBrowseWaves', () => {
      aiBrowseMyMoments(idx === 0 ? randomInt(1, 2) : 1);
    }, delay);
  });
}
// AI 浏览我的动态：写访客 + 点赞 + 评论，一次来一到三个人
function aiBrowseMyMoments(count) {
  const myMoments = appData.moments.filter(m => isSelf(m.authorId));
  if (myMoments.length === 0 || appData.contacts.length === 0) return;
  const cfg = getMomentsCfg();
  const total = Math.max(1, count || randomInt(1, 3));
  const pool = appData.contacts.slice();
  let interacted = false;

  for (let i = 0; i < total && pool.length > 0; i++) {
    const c = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    const m = myMoments[Math.floor(Math.random() * myMoments.length)];
    if (!c || !m) continue;

    if (!m.viewers.some(v => v.id === c.id)) {
      m.viewers.push({ id: c.id, name: c.name, time: Date.now() });
    }
    if (!m.likes.includes(c.id) && Math.random() < cfg.like) {
      m.likes.push(c.id);
      interacted = true;
    }
    if (Math.random() < cfg.comment) {
      const txt = genMomentCommentText(c);
      if (txt) {
        m.comments.push({
          id: 'cmc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          authorId: c.id, text: txt, replyTo: null, time: Date.now()
        });
        interacted = true;
      }
    }
  }

  saveData();
  if (interacted) {
    bumpMomentsUnread(1);
    playNotifySound('moments', {});
  }
  if (window.currentPage === 'moments') renderMomentsFeed();
}
// AI 二次回复我的评论
function aiReplyToComment(momentId, myCommentId) {
  const m = getMomentById(momentId);
  if (!m) return;
  // v33：按设置的概率决定回不回
  if (Math.random() > getMomentsCfg().reply) return;
  const myCm = m.comments.find(c => c.id === myCommentId);
  if (!myCm) return;
  // 找到我回复的那条AI评论的作者
  const targetId = myCm.replyTo ? (m.comments.find(c => c.id === myCm.replyTo)?.authorId) : null;
  const aiId = targetId || (appData.contacts.length > 0 ? appData.contacts[Math.floor(Math.random() * appData.contacts.length)].id : null);
  if (!aiId) return;
  const c = appData.contacts.find(x => x.id === aiId);
  if (!c) return;

  // 词库优先（独立 → 全局）
  const cs = peekConvSettings('contact', c.id);
  let wordSource = (cs && cs.wordsIndependent && Array.isArray(cs.wordGroups) && cs.wordGroups.length > 0) ? cs.wordGroups : appData.wordGroups;
  const words = [];
  (wordSource || []).forEach(g => pushGroupWords(g, words));
  if (words.length === 0) return; // 无词条只点赞不输出文字

  const cnt = randomInt(1, 2);
  const parts = [];
  for (let i = 0; i < cnt; i++) parts.push(randomPick(words));
  m.comments.push({
    id: 'cmc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    authorId: c.id, text: parts.join('，'), replyTo: myCommentId, time: Date.now()
  });
  saveData();
  bumpMomentsUnread(1);
  playNotifySound('moments', {});
  if (window.currentPage === 'moments') renderMomentsFeed();
}

// 分项导出：朋友圈动态
function exportMomentsData() {
  if (appData.moments.length === 0) { showToast('暂无朋友圈动态'); return; }
  downloadJSON(appData.moments, '朋友圈动态_' + new Date().toISOString().slice(0, 10) + '.json');
  showToast('已导出朋友圈动态');
}


// ==================== 统一定时器管理 ====================
const managedTimers = { rpExpire: null, aiMoments: null, aiBrowse: null, rpClaims: [], momentsReplys: [] };

// 托管一次性定时器：执行后自动从数组移除，避免句柄堆积
function trackManagedTimeout(key, fn, delay) {
  const arr = Array.isArray(managedTimers[key]) ? managedTimers[key] : (managedTimers[key] = []);
  // 数组上限保护：超过50个时清理最早的一半
  if (arr.length > 50) arr.splice(0, 25);
  const t = setTimeout(() => {
    const i = arr.indexOf(t);
    if (i > -1) arr.splice(i, 1);
    fn();
  }, delay);
  arr.push(t);
  return t;
}

function stopAllManagedTimers() {
  Object.keys(managedTimers).forEach(k => {
    const t = managedTimers[k];
    if (Array.isArray(t)) {
      t.forEach(x => { try { clearTimeout(x); } catch (e) {} });
      managedTimers[k] = [];
    } else if (t) {
      try { clearInterval(t); } catch (e) { try { clearTimeout(t); } catch (e2) {} }
      managedTimers[k] = null;
    }
  });
}

// 页面切后台：立刻停止全部音效
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopAllSounds();
});

// 页面卸载：清除全部定时器 + 停止音效，避免内存泄漏
window.addEventListener('beforeunload', () => {
  stopAllManagedTimers();
  stopAllSounds();
  if (typeof stopTimedMsgTimer === 'function') stopTimedMsgTimer();
  if (typeof stopCallRing === 'function') stopCallRing();
});

// ==================== 消息撤回 / 转发 / 收藏 ====================
// 通过菜单目标索引取消息
function getMsgByMenuIndex() {
  if (msgMenuTargetIndex < 0 || !appData.currentChatId) return null;
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const records = appData.chatRecords[key] || [];
  const msg = records[msgMenuTargetIndex];
  return msg ? { key, records, msg } : null;
}

// 撤回时间校验：仅发送后2分钟内
function canRecallMsg(msg) {
  if (msg.sender !== 'me') return false;
  if (msg.recalled) return false;
  return (Date.now() - msg.time) <= 2 * 60 * 1000;
}

function recallMessageFromMenu() {
  hideMsgContextMenu();
  const ctx = getMsgByMenuIndex();
  if (!ctx) return;
  const { msg } = ctx;
  if (msg.sender !== 'me') { showToast('只能撤回自己发送的消息'); return; }
  if (Date.now() - msg.time > 2 * 60 * 1000) { showToast('发送超过2分钟，无法撤回'); return; }
  msg.recalled = true;
  saveData();
  renderChatMessages();
  showToast('消息已撤回');
}

// 收藏消息
// 渲染消息的表情回应
function renderMsgReactions(reactions, msgIdx) {
  // 合并相同表情
  const grouped = {};
  reactions.forEach(r => {
    if (!grouped[r.emoji]) grouped[r.emoji] = { count: 0, bySelf: false };
    grouped[r.emoji].count++;
    if (r.by === getSelfId()) grouped[r.emoji].bySelf = true;
  });
  
  return `<div class="msg-reactions">${
    Object.entries(grouped).map(([emoji, info]) =>
      `<span class="msg-reaction-chip" onclick="toggleReaction(${msgIdx}, '${emoji}')">${emoji}<span class="reaction-count">${info.count}</span></span>`
    ).join('')
  }</div>`;
}

// 切换表情回应（点击已有回应chip）
function toggleReaction(msgIdx, emoji) {
  addReactionToMsg(msgIdx, emoji);
}

// 复制消息文本到剪贴板
function copyTextFromMenu() {
  hideMsgContextMenu();
  const ctx = getMsgByMenuIndex();
  if (!ctx) return;
  const { msg } = ctx;
  if (msg.type !== 'text') { showToast('只能复制文本消息'); return; }
  
  const text = msg.content || '';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('已复制到剪贴板');
    }).catch(() => {
      fallbackCopy(text);
    });
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); showToast('已复制到剪贴板'); }
  catch { showToast('复制失败'); }
  document.body.removeChild(ta);
}

// 表情回应快捷面板
const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🎉', '🔥', '👏'];

function addReactionFromMenu() {
  hideMsgContextMenu();
  const ctx = getMsgByMenuIndex();
  if (!ctx) return;
  
  const body = `
    <div class="reaction-picker-grid">
      ${QUICK_REACTIONS.map(emoji => `
        <button class="reaction-pick-btn" onclick="addReactionToMsg(${ctx.idx}, '${emoji}'); closeModal(window.currentModalId);">
          ${emoji}
        </button>
      `).join('')}
    </div>
  `;
  window.currentModalId = showModal('选择回应表情', body);
}

function addReactionToMsg(msgIdx, emoji) {
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const records = appData.chatRecords[key] || [];
  if (msgIdx < 0 || msgIdx >= records.length) return;
  
  const msg = records[msgIdx];
  if (!msg.reactions) msg.reactions = [];
  
  // 同一表情只保留一次，再次点击取消
  const exist = msg.reactions.findIndex(r => r.emoji === emoji && r.by === getSelfId());
  if (exist >= 0) {
    msg.reactions.splice(exist, 1);
    showToast('已取消回应');
  } else {
    msg.reactions.push({ emoji, by: getSelfId(), time: Date.now() });
    showToast('已回应');
  }
  
  saveData();
  renderChatMessages();
  
  // 对方有概率回应
  if (Math.random() < 0.4 && exist < 0) {
    setTimeout(() => {
      const targetType = appData.currentChatType;
      const targetId = appData.currentChatId;
      const exists = targetType === 'group'
        ? appData.groups.some(g => g.id === targetId)
        : appData.contacts.some(c => c.id === targetId);
      if (!exists) return;
      
      const senderInfo = getReplySender(targetType, targetId);
      const otherReactions = QUICK_REACTIONS.filter(e => e !== emoji);
      const replyEmoji = Math.random() < 0.5 ? emoji : otherReactions[Math.floor(Math.random() * otherReactions.length)];
      
      if (!msg.reactions) msg.reactions = [];
      msg.reactions.push({ emoji: replyEmoji, by: senderInfo.id, time: Date.now() });
      saveData();
      renderChatMessages();
    }, randomInt(2, 6) * 1000);
  }
}

function favoriteMessageFromMenu() {
  hideMsgContextMenu();
  const ctx = getMsgByMenuIndex();
  if (!ctx) return;
  const { msg } = ctx;
  if (msg.recalled) { showToast('该消息已撤回'); return; }
  const senderName = isSelf(msg.sender) ? getSelfName() :
    (appData.contacts.find(c => c.id === msg.sender)?.name || '');
  appData.favorites.unshift({
    id: 'fav_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    type: msg.type, content: msg.content, senderName,
    chatName: getCurrentConvName(), msgTime: msg.time, favTime: Date.now(),
    quote: msg.quote ? { sender: msg.quote.sender, content: msg.quote.content } : null
  });
  if (appData.favorites.length > 200) appData.favorites.length = 200;
  saveData();
  showToast('已加入收藏夹');
}

function unfavoriteMsg(favId) {
  if (!confirm('确定取消收藏该消息吗？')) return;
  appData.favorites = appData.favorites.filter(f => f.id !== favId);
  saveData();
  renderFavoritesPanel();
  showToast('已取消收藏');
}

// 单条转发
function forwardMessageFromMenu() {
  hideMsgContextMenu();
  const ctx = getMsgByMenuIndex();
  if (!ctx) return;
  if (ctx.msg.recalled) { showToast('该消息已撤回'); return; }
  openForwardModal([msgMenuTargetIndex]);
}

// 多选模式
let multiSelectMode = false;
let selectedMsgIdxs = new Set();

function startMultiSelectMode() {
  hideMsgContextMenu();
  if (!appData.currentChatId) { showToast('请先选择一个会话'); return; }
  multiSelectMode = true;
  selectedMsgIdxs = new Set();
  renderChatMessages();
}

function exitMultiSelectMode() {
  multiSelectMode = false;
  selectedMsgIdxs = new Set();
  renderChatMessages();
}

function toggleMsgSelect(idx) {
  if (selectedMsgIdxs.has(idx)) selectedMsgIdxs.delete(idx); else selectedMsgIdxs.add(idx);
  renderChatMessages();
}

// 多选删除
function confirmMultiDelete() {
  if (selectedMsgIdxs.size === 0) { showToast('请先选择要删除的消息'); return; }
  if (!confirm(`确定删除选中的 ${selectedMsgIdxs.size} 条消息吗？`)) return;
  
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const records = appData.chatRecords[key] || [];
  
  // 从大到小排序，避免索引偏移
  const idxs = [...selectedMsgIdxs].sort((a, b) => b - a);
  idxs.forEach(idx => {
    if (idx >= 0 && idx < records.length) {
      records.splice(idx, 1);
    }
  });
  
  saveData();
  exitMultiSelectMode();
  renderMessages();
  showToast(`已删除 ${idxs.length} 条消息`);
}

// 多选后转发
function confirmMultiForward() {
  if (selectedMsgIdxs.size === 0) { showToast('请先点选要转发的消息'); return; }
  openForwardModal([...selectedMsgIdxs]);
}

// 选择目标会话弹窗
function openForwardModal(msgIdxList) {
  const targets = [
    ...appData.contacts.map(c => ({ name: c.name, avatar: c.avatar, type: 'contact', id: c.id })),
    ...appData.groups.map(g => ({ name: g.name + '（群）', avatar: g.avatar, type: 'group', id: g.id }))
  ];
  const body = `
    <div class="setting-desc" style="margin-bottom:8px;">已选 ${msgIdxList.length} 条消息，转发到：</div>
    <div class="conv-pick-list">
      ${targets.length === 0 ? '<div class="empty-mini">暂无可转发的会话</div>' : targets.map(t => `
        <div class="conv-pick-item" onclick='doForwardMessages(${JSON.stringify(msgIdxList)}, "${t.type}", "${t.id}")'>
          ${getAvatarHTML(t.avatar, t.name)}
          <span class="nm">${escapeHtml(t.name)}</span>
          <i class="fas fa-share" style="color:var(--primary);font-size:12px;"></i>
        </div>
      `).join('')}
    </div>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId);exitMultiSelectMode()">取消</button>
  `;
  window.currentModalId = showModal('转发消息', body, footer);
}

function doForwardMessages(msgIdxList, targetType, targetId) {
  const srcKey = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const records = appData.chatRecords[srcKey] || [];
  const valid = msgIdxList.map(i => records[i]).filter(m => m && !m.recalled);
  if (valid.length === 0) { showToast('没有可转发的消息'); return; }
  closeModal(window.currentModalId);
  const sender = 'me';
  valid.forEach(m => {
    const copy = { ...m, sender, time: Date.now(), forwarded: true };
    delete copy.readStatus;
    addMessageTo(targetType, targetId, copy);
  });
  exitMultiSelectMode();
  showToast(`已转发 ${valid.length} 条消息`);
}

// 长按菜单：保存图片
function saveImageFromMenu() {
  hideMsgContextMenu();
  const ctx = getMsgByMenuIndex();
  if (!ctx || ctx.msg.type !== 'image' || !ctx.msg.content) return;
  if (navigator.vibrate) navigator.vibrate(50);
  saveMomentsImage(ctx.msg.content);
}

// ==================== 会话消息搜索 ====================
function toggleMsgSearch(show) {
  const bar = document.getElementById('msgSearchBar');
  const results = document.getElementById('msgSearchResults');
  if (!bar) return;
  bar.style.display = show ? 'flex' : 'none';
  if (!show) {
    results.style.display = 'none';
    results.innerHTML = '';
    document.getElementById('msgSearchInput').value = '';
  } else {
    document.getElementById('msgSearchInput').focus();
  }
}

function runMsgSearch() {
  const kw = document.getElementById('msgSearchInput')?.value?.trim().toLowerCase();
  const results = document.getElementById('msgSearchResults');
  if (!appData.currentChatId || !kw) { results.style.display = 'none'; results.innerHTML = ''; return; }
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const records = appData.chatRecords[key] || [];
  const hits = [];
  records.forEach((m, idx) => {
    if (m.recalled) return;
    if (m.type === 'text' && m.content && m.content.toLowerCase().includes(kw)) hits.push({ idx, m });
  });
  if (hits.length === 0) {
    results.innerHTML = '<div class="msr-item" style="color:var(--text-tertiary);">没有匹配的消息</div>';
    results.style.display = 'block';
    return;
  }
  results.innerHTML = hits.slice(0, 50).map(h => {
    const sender = isSelf(h.m.sender) ? getSelfName() :
      (appData.contacts.find(c => c.id === h.m.sender)?.name || '');
    const pos = h.m.content.toLowerCase().indexOf(kw);
    const snippet = h.m.content.substring(Math.max(0, pos - 12), Math.min(h.m.content.length, pos + kw.length + 20));
    const hl = snippet.replace(new RegExp(`(${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), '<b>$1</b>');
    return `
      <div class="msr-item" onclick="jumpToMsg(${h.idx})">
        <div class="t">${escapeHtml(sender)} · ${formatFullTime(h.m.time)}</div>
        <div class="c">...${escapeHtml(snippet).replace(new RegExp('(' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<b>$1</b>')}...</div>
      </div>
    `;
  }).join('');
  results.style.display = 'block';
}

function openChatDateJump() {
  if (!appData.currentChatId) { showToast('先选一个会话'); return; }
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const recs = appData.chatRecords[key] || [];
  const seen = {}, list = [];
  recs.forEach(function (m, i) {
    if (!m || m.recalled) return;
    const label = formatDateDivider(m.time);
    if (label && !seen[label]) { seen[label] = 1; list.push({ label: label, idx: i }); }
  });
  if (!list.length) { showToast('还没有聊天记录'); return; }
  const body = '<div class="survey-date-jump">' + list.map(function (x, i) {
    return '<button class="tg-btn" style="margin:4px 0;width:100%;" onclick="closeModal(window.currentModalId);jumpToMsg(' + x.idx + ')">' + escapeHtml(x.label) + '</button>';
  }).join('') + '</div>';
  window.currentModalId = showModal('按日期跳转', body, '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button>');
}

function jumpToMsg(idx) {
  const container = document.getElementById('chatMessages');
  let row = container.querySelector(`[data-msg-index="${idx}"]`);
  let guard = 0;
  while (!row && guard < 200) {
    const before = msgRenderOffset;
    msgRenderOffset += 80;
    skipAutoScrollOnce = true;
    try { renderChatMessages(); } catch (e) { break; }
    row = container.querySelector(`[data-msg-index="${idx}"]`);
    if (msgRenderOffset === before) break;
    guard++;
  }
  if (!row) { showToast('消息已不在当前视图'); return; }
  container.querySelectorAll('.msg-row.search-hit').forEach(r => r.classList.remove('search-hit'));
  row.scrollIntoView({ block: 'center', behavior: 'smooth' });
  row.classList.add('search-hit');
  setTimeout(() => row.classList.remove('search-hit'), 1800);
}

// ==================== 转账 ====================
function confirmTransfer() {
  const amount = validateAmount(document.getElementById('tfAmountInput')?.value);
  if (!amount) { showToast('请输入正确的金额（正数，两位小数）'); return; }
  if (getMyWallet() < amount) { showToast('我的钱包余额不足'); return; }
  const note = (document.getElementById('tfNoteInput')?.value || '').trim().slice(0, 20) || '转账';
  const chatType = appData.currentChatType;
  const chatId = appData.currentChatId;
  const peerName = getCurrentConvName();
  setMyWallet(getMyWallet() - amount);
  addWalletRecord('transfer_out', amount, peerName);
  closeModal(currentModalId);
  addMessageTo(chatType, chatId, {
    type: 'transfer', amount, note, transferStatus: 'pending',
    content: `[转账] ¥${fmtMoney(amount)}`,
    sender: getSelfId(), time: Date.now()
  });
  showToast('转账已发出');
  // 对方 2~6 秒后确认收款或拒收
  trackManagedTimeout('transferAccept', () => {
    if (Math.random() < PEER_REJECT_CHANCE) rejectTransfer(chatType, chatId);
    else acceptTransfer(chatType, chatId);
  }, randomInt(2000, 6000));
}

// 对方拒收概率（转账 / 私聊红包通用）
const PEER_REJECT_CHANCE = 0.2;

function acceptTransfer(chatType, chatId) {
  const key = (chatType === 'group' ? 'group_' : 'contact_') + chatId;
  const msgs = appData.chatRecords[key] || [];
  const msg = [...msgs].reverse().find(m => m.type === 'transfer' && m.transferStatus === 'pending' && isSelf(m.sender));
  if (!msg) return;
  msg.transferStatus = 'received';
  msg.content = `[转账] ¥${fmtMoney(msg.amount)}（已收款）`;
  addContactWallet(chatId, msg.amount);
  addWalletRecord('transfer_in', msg.amount, getSelfName());
  saveData();
  // 对方侧"已收款"回执聊天记录
  addMessageTo(chatType, chatId, {
    type: 'transfer', amount: msg.amount, note: msg.note, transferStatus: 'received',
    content: `[转账] ¥${fmtMoney(msg.amount)}（已收款）`,
    sender: chatId, time: Date.now()
  });
  renderChatMessages();
  renderConversations();
  const c = appData.contacts.find(x => x.id === chatId);
  showToast(`${c ? c.name : '对方'} 已收款 ¥${fmtMoney(msg.amount)}`);
  playSoundBuffer('msg_private', { volume: 0.5 });
}

// 对方拒收转账：退回我的钱包 + 对方侧"已退还"回执
function rejectTransfer(chatType, chatId) {
  const key = (chatType === 'group' ? 'group_' : 'contact_') + chatId;
  const msgs = appData.chatRecords[key] || [];
  const msg = [...msgs].reverse().find(m => m.type === 'transfer' && m.transferStatus === 'pending' && isSelf(m.sender));
  if (!msg) return;
  msg.transferStatus = 'rejected';
  msg.content = `[转账] ¥${fmtMoney(msg.amount)}（已退还）`;
  setMyWallet(getMyWallet() + msg.amount);
  const c = appData.contacts.find(x => x.id === chatId);
  addWalletRecord('refund', msg.amount, c ? c.name : '');
  saveData();
  addMessageTo(chatType, chatId, {
    type: 'transfer', amount: msg.amount, note: msg.note, transferStatus: 'rejected',
    content: `[转账] ¥${fmtMoney(msg.amount)}（已退还）`,
    sender: chatId, time: Date.now()
  });
  renderChatMessages();
  renderConversations();
  showToast(`${c ? c.name : '对方'} 拒收了转账，金额已退回`);
  playSoundBuffer('msg_private', { volume: 0.5 });
}

function renderTransferBubble(msg) {
  const received = msg.transferStatus === 'received';
  const rejected = msg.transferStatus === 'rejected';
  return `<div class="bubble transfer-bubble ${received ? 'received' : ''} ${rejected ? 'rejected' : ''}">
    <div class="tf-row">
      <div class="tf-icon"><i class="fas fa-exchange-alt"></i></div>
      <div style="min-width:0;">
        <div class="tf-amount">¥${fmtMoney(msg.amount)}</div>
        <div class="tf-note">${escapeHtml(msg.note || '转账')}</div>
      </div>
    </div>
    <div class="tf-status">${received ? '已收款' : (rejected ? '已退还' : '待收款')}</div>
  </div>`;
}

// 朋友圈转发卡片气泡
function renderMomentsShareBubble(msg) {
  const m = getMomentById(msg.momentId);
  const authorName = m ? (isSelf(m.authorId) ? getSelfName() :
    (appData.contacts.find(c => c.id === m.authorId)?.name || '')) : '';
  const text = m ? (m.text || '[图片动态]') : (msg.content || '[朋友圈动态]');
  const imgs = m && m.images.length > 0 ? `<img src="${m.images[0]}" style="width:100%;height:90px;object-fit:cover;border-radius:6px;margin-top:6px;">` : '';
  return `
    <div class="bubble" style="padding:10px;min-width:180px;cursor:pointer;" onclick="switchPage('moments')">
      <div style="font-size:11px;color:var(--text-tertiary);"><i class="fas fa-camera"></i> 朋友圈 · ${escapeHtml(authorName)}</div>
      <div style="font-size:13px;margin-top:4px;line-height:1.5;">${escapeHtml(text.slice(0, 60))}</div>
      ${imgs}
    </div>
  `;
}

// ==================== 会话输入草稿 ====================
let draftSaveTimer = null;

function saveCurrentDraft() {
  if (!appData.currentChatId) return;
  const input = document.getElementById('messageInput');
  if (!input) return;
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const val = input.value;
  if (val) {
    appData.chatDrafts[key] = val;
  } else {
    delete appData.chatDrafts[key];
  }
  // 防抖持久化（避免每敲一个字全量写localStorage）
  if (draftSaveTimer) clearTimeout(draftSaveTimer);
  draftSaveTimer = setTimeout(() => saveData(), 600);
}

function restoreCurrentDraft() {
  if (!appData.currentChatId) return;
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  const input = document.getElementById('messageInput');
  if (input) {
    input.value = appData.chatDrafts[key] || '';
    autoResizeTextarea();
  }
}

function clearCurrentDraft() {
  if (!appData.currentChatId) return;
  const key = (appData.currentChatType === 'group' ? 'group_' : 'contact_') + appData.currentChatId;
  delete appData.chatDrafts[key];
  saveData();
}

// ==================== 记事本 & 待办 ====================
let notesTab = 'notes';

function renderNotesPanel() {
  const body = document.getElementById('notesPanelBody');
  if (!body) return;
  body.innerHTML = `
    <div class="note-tabs">
      <div class="note-tab ${notesTab === 'notes' ? 'active' : ''}" onclick="switchNotesTab('notes')"><i class="fas fa-pen-nib"></i> 记事本</div>
      <div class="note-tab ${notesTab === 'todos' ? 'active' : ''}" onclick="switchNotesTab('todos')"><i class="fas fa-list-check"></i> 待办</div>
    </div>
    ${notesTab === 'notes' ? renderNotesList() : renderTodosList()}
  `;
}

function switchNotesTab(t) { notesTab = t; renderNotesPanel(); }

function renderNotesList() {
  return `
    <div style="padding:10px 12px 0;">
      <button class="btn btn-primary" style="width:100%;" onclick="openNoteEditModal()"><i class="fas fa-plus"></i> 新建笔记</button>
    </div>
    ${appData.notes.length === 0 ? '<div class="empty-mini">还没有笔记</div>' : appData.notes.map(n => `
      <div class="note-item">
        <div class="note-item-title">
          <span>${escapeHtml(n.title || '无标题')}</span>
          <span class="note-ops">
            <span onclick="openNoteEditModal('${n.id}')"><i class="fas fa-edit"></i> 编辑</span>
            <span onclick="deleteNote('${n.id}')" style="color:var(--danger);"><i class="fas fa-trash"></i> 删除</span>
          </span>
        </div>
        ${n.content ? `<div class="note-item-content">${escapeHtml(n.content)}</div>` : ''}
        <div class="note-item-time">创建于 ${formatFullTime(n.createdAt)}</div>
      </div>
    `).join('')}
  `;
}

function renderTodosList() {
  const undone = appData.todos.filter(t => !t.done);
  const done = appData.todos.filter(t => t.done);
  const renderTodo = t => `
    <div class="todo-item ${t.done ? 'done' : ''}">
      <div class="todo-check" onclick="toggleTodo('${t.id}')"><i class="fas fa-check"></i></div>
      <div class="todo-text">${escapeHtml(t.text)}</div>
      <span style="color:var(--text-tertiary);font-size:11px;cursor:pointer;" onclick="deleteTodo('${t.id}')"><i class="fas fa-trash"></i></span>
    </div>
  `;
  return `
    <div style="padding:10px 12px 0;display:flex;gap:8px;">
      <input type="text" class="input" id="newTodoInput" placeholder="输入新的待办事项..." style="flex:1;" onkeydown="if(event.key==='Enter')addTodoFromPanel()">
      <button class="btn btn-primary" onclick="addTodoFromPanel()"><i class="fas fa-plus"></i></button>
    </div>
    ${appData.todos.length === 0 ? '<div class="empty-mini">暂无待办事项</div>' : `
      ${undone.length > 0 ? '<div class="panel-section-title">未完成（' + undone.length + '）</div>' + undone.map(renderTodo).join('') : ''}
      ${done.length > 0 ? '<div class="panel-section-title">已完成（' + done.length + '）</div>' + done.map(renderTodo).join('') : ''}
    `}
  `;
}

function openNoteEditModal(noteId) {
  const n = noteId ? appData.notes.find(x => x.id === noteId) : null;
  const body = `
    <div class="form-group">
      <label>标题</label>
      <input type="text" class="input" id="noteTitleInput" placeholder="笔记标题" maxlength="50" value="${n ? escapeHtml(n.title) : ''}">
    </div>
    <div class="form-group">
      <label>正文</label>
      <textarea class="textarea" id="noteContentInput" rows="5" placeholder="记录内容...">${n ? escapeHtml(n.content) : ''}</textarea>
    </div>
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="closeModal(currentModalId)">取消</button>
    <button class="btn btn-primary" onclick="saveNoteEdit(${noteId ? `'${noteId}'` : 'null'})">保存</button>
  `;
  window.currentModalId = showModal(n ? '编辑笔记' : '新建笔记', body, footer);
}

function saveNoteEdit(noteId) {
  const title = document.getElementById('noteTitleInput').value.trim();
  const contentV = document.getElementById('noteContentInput').value.trim();
  if (!title && !contentV) { showToast('请输入标题或内容'); return; }
  if (noteId) {
    const n = appData.notes.find(x => x.id === noteId);
    if (n) { n.title = title; n.content = contentV; }
  } else {
    appData.notes.unshift({ id: 'note_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), title, content: contentV, createdAt: Date.now() });
  }
  saveData();
  closeModal(window.currentModalId);
  renderNotesPanel();
  showToast('笔记已保存');
}

function deleteNote(noteId) {
  if (!confirm('确定删除这条笔记吗？')) return;
  appData.notes = appData.notes.filter(n => n.id !== noteId);
  saveData();
  renderNotesPanel();
  showToast('笔记已删除');
}

function addTodoFromPanel() {
  const input = document.getElementById('newTodoInput');
  const text = input ? input.value.trim() : '';
  if (!text) { showToast('请输入待办内容'); return; }
  appData.todos.unshift({ id: 'todo_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6), text, done: false, createdAt: Date.now() });
  saveData();
  renderNotesPanel();
  showToast('待办已添加');
}

function toggleTodo(todoId) {
  const t = appData.todos.find(x => x.id === todoId);
  if (!t) return;
  t.done = !t.done;
  saveData();
  renderNotesPanel();
}

function deleteTodo(todoId) {
  if (!confirm('确定删除该待办吗？')) return;
  appData.todos = appData.todos.filter(t => t.id !== todoId);
  saveData();
  renderNotesPanel();
}

// ==================== 收藏夹面板 ====================
function renderFavoritesPanel() {
  const body = document.getElementById('favoritesPanelBody');
  if (!body) return;
  if (appData.favorites.length === 0) {
    body.innerHTML = '<div class="empty-mini" style="padding:24px;">还没有收藏消息<br>长按消息 → 收藏 即可加入收藏夹</div>';
    return;
  }
  body.innerHTML = appData.favorites.map(f => `
    <div class="fav-item">
      <div class="fav-item-head">
        <span class="src"><i class="fas fa-comment"></i> ${escapeHtml(f.chatName || '')} · ${escapeHtml(f.senderName || '')}</span>
        <span>${formatFullTime(f.msgTime)}</span>
        <span class="fav-unfav" onclick="unfavoriteMsg('${f.id}')">取消收藏</span>
      </div>
      <div class="fav-item-content">
        ${f.type === 'image' ? `<img src="${f.content}" onclick="openImagePreview('${f.content}')">` :
          (f.type === 'file' ? `<i class="fas fa-file"></i> ${escapeHtml(f.content || '')}` :
           (f.type === 'redpacket' ? '<i class="fas fa-gift" style="color:#e8433f;"></i> [红包] ' + escapeHtml(f.content || '') :
            escapeHtml(f.content || '')))}
      </div>
    </div>
  `).join('');
}

// ==================== 铃声与音效面板 ====================
function refreshSoundPanel() {
  const body = document.getElementById('soundPanelBody');
  if (!body) return;
  const s = appData.settings;
  body.innerHTML = `
    <div class="setting-item">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label">音效总开关</div>
        <div class="setting-desc">关闭后全部静音</div>
      </div>
      <div class="toggle ${s.soundEnabled ? 'active' : ''}" onclick="toggleSoundMaster()"></div>
    </div>
    <div class="setting-item" style="flex-direction:column;align-items:stretch;">
      <div class="setting-content" style="padding-left:60px;padding-bottom:4px;">
        <div class="setting-label">音量调节</div>
        <div class="setting-desc" id="soundVolumeDesc">${s.soundVolume}%</div>
      </div>
      <input type="range" class="vol-slider" min="0" max="100" value="${s.soundVolume}" oninput="setSoundVolume(this.value)">
    </div>
    ${soundCategories.map(cat => `
      <div class="sound-card">
        <div class="sound-card-head">
          <div class="sound-card-title"><i class="fas fa-bell" style="color:var(--primary);"></i> ${cat.label}</div>
          <button class="sound-mini-btn play" onclick="previewSoundFromPanel('${s[cat.setting]}')"><i class="fas fa-play"></i> 预览</button>
          <button class="sound-mini-btn" onclick="stopPreviewSound()"><i class="fas fa-stop"></i> 停止</button>
        </div>
        <div class="sound-select-row">
          <select onchange="setCategoryRingtone('${cat.setting}', this.value)">
            ${getRingtoneOptionsHtml(s[cat.setting])}
          </select>
        </div>
      </div>
    `).join('')}
    <div class="setting-item">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label">朋友圈通知免打扰</div>
        <div class="setting-desc">开启后朋友圈评论/点赞不播提示音（红包、问卷不受限）</div>
      </div>
      <div class="toggle ${s.momentsNotifyDnd ? 'active' : ''}" onclick="toggleMomentsNotifyDnd()"></div>
    </div>
    <div class="panel-section-title">朋友圈自动发布</div>
    <div class="setting-item">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label">AI定时自动发朋友圈</div>
        <div class="setting-desc">随机联系人按词库自动发布动态</div>
      </div>
      <div class="toggle ${s.autoMoments ? 'active' : ''}" onclick="toggleAutoMoments()"></div>
    </div>
    ${s.autoMoments ? `
    <div class="setting-item">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label">发布间隔（分钟）</div>
        <div class="setting-desc">每隔多久可能触发一次</div>
      </div>
      <input type="number" class="input" style="width:70px;text-align:center;" min="1" max="240" value="${s.autoMomentsInterval}" onchange="setAutoMomentsInterval(this.value)">
    </div>` : ''}
    <div class="panel-section-title">发送音效</div>
    <div class="setting-item">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label">发送消息音效</div>
        <div class="setting-desc">发送消息时播放音效</div>
      </div>
      <div class="toggle ${s.sendSoundEnabled ? 'active' : ''}" onclick="toggleSendSound()"></div>
    </div>
    ${s.sendSoundEnabled ? `
    <div class="sound-card">
      <div class="sound-card-head">
        <div class="sound-card-title"><i class="fas fa-paper-plane" style="color:var(--primary);"></i> 音效选择</div>
        <button class="sound-mini-btn play" onclick="previewSoundFromPanel('${s.sendSoundId}')"><i class="fas fa-play"></i> 预览</button>
        <button class="sound-mini-btn" onclick="stopPreviewSound()"><i class="fas fa-stop"></i> 停止</button>
      </div>
      <div class="sound-select-row">
        <select onchange="setSendSoundId(this.value)">
          ${getRingtoneOptionsHtml(s.sendSoundId)}
        </select>
      </div>
    </div>
    <div class="setting-item">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label">随机播放</div>
        <div class="setting-desc">每次发送从音效池中随机播放一个</div>
      </div>
      <div class="toggle ${s.sendSoundRandom ? 'active' : ''}" onclick="toggleSendSoundRandom()"></div>
    </div>
    ${s.sendSoundRandom ? `
    <div style="padding:0 14px 8px;">
      <div class="setting-desc" style="font-size:11px;margin-bottom:4px;">音效池（勾选参与随机的音效）</div>
      ${getSendSoundPoolOptions().map(o => `
        <label style="display:flex;align-items:center;gap:8px;padding:5px 2px;font-size:13px;color:var(--text-primary);cursor:pointer;">
          <input type="checkbox" style="accent-color:var(--primary);" ${s.sendSoundPool.includes(o.id) ? 'checked' : ''} onchange="toggleSendSoundPool('${o.id}')"> ${escapeHtml(o.name)}
        </label>
      `).join('')}
    </div>` : ''}` : ''}
    <div class="panel-section-title">自定义铃声（mp3 / wav）</div>
    <div style="padding:0 12px 8px;">
      <button class="btn btn-secondary" style="width:100%;" onclick="document.getElementById('ringtoneUpload').click()"><i class="fas fa-upload"></i> 上传自定义铃声</button>
      <input type="file" id="ringtoneUpload" accept=".mp3,.wav,audio/*" style="display:none;" onchange="handleRingtoneUpload(event)">
    </div>
    ${appData.customRingtones.length === 0 ? '<div class="empty-mini">暂无自定义铃声</div>' : appData.customRingtones.map(r => `
      <div class="custom-ring-row">
        <i class="fas fa-music" style="color:var(--primary);"></i>
        <span class="nm">${escapeHtml(r.name)}</span>
        <button class="sound-mini-btn play" onclick="previewSoundFromPanel('${r.id}')"><i class="fas fa-play"></i></button>
        <button class="sound-mini-btn" style="color:var(--danger);border-color:var(--danger);" onclick="deleteCustomRingtone('${r.id}')"><i class="fas fa-trash"></i></button>
      </div>
    `).join('')}
    <div class="setting-desc" style="padding:4px 14px 10px;font-size:11px;">免打扰优先级：音效总开关 &gt; 全局免打扰时段 &gt; 会话独立免打扰 &gt; 朋友圈通知免打扰；红包/问卷音效不受朋友圈免打扰限制</div>
  `;
}

// ==================== 发送音效 ====================
function playSendSound() {
  const s = appData.settings;
  if (!s.soundEnabled || s.sendSoundEnabled === false) return;
  let id = s.sendSoundId || 'send_pop';
  if (s.sendSoundRandom && Array.isArray(s.sendSoundPool) && s.sendSoundPool.length > 0) {
    id = randomPick(s.sendSoundPool);
  }
  playSoundBuffer(id);
}

function toggleSendSound() {
  appData.settings.sendSoundEnabled = !appData.settings.sendSoundEnabled;
  saveData();
  refreshSoundPanel();
  showToast(appData.settings.sendSoundEnabled ? '发送音效已开启' : '发送音效已关闭');
}

function setSendSoundId(v) {
  appData.settings.sendSoundId = v;
  saveData();
  refreshSoundPanel();
}

function toggleSendSoundRandom() {
  appData.settings.sendSoundRandom = !appData.settings.sendSoundRandom;
  saveData();
  refreshSoundPanel();
}

function getSendSoundPoolOptions() {
  const opts = Object.keys(builtinSoundDefs).map(id => ({ id, name: builtinSoundDefs[id].name }));
  appData.customRingtones.forEach(r => opts.push({ id: r.id, name: r.name + '（自定义）' }));
  return opts;
}

function toggleSendSoundPool(id) {
  const pool = appData.settings.sendSoundPool;
  const i = pool.indexOf(id);
  if (i >= 0) {
    if (pool.length <= 1) {
      showToast('音效池至少保留一个');
      refreshSoundPanel();
      return;
    }
    pool.splice(i, 1);
  } else {
    pool.push(id);
  }
  saveData();
  refreshSoundPanel();
}

function toggleSoundMaster() {
  appData.settings.soundEnabled = !appData.settings.soundEnabled;
  if (!appData.settings.soundEnabled) stopAllSounds();
  saveData();
  refreshSoundPanel();
  showToast(appData.settings.soundEnabled ? '音效已开启' : '音效已全部静音');
}

function setSoundVolume(v) {
  appData.settings.soundVolume = Math.max(0, Math.min(100, parseInt(v) || 0));
  const desc = document.getElementById('soundVolumeDesc');
  if (desc) desc.textContent = appData.settings.soundVolume + '%';
  saveData();
}

function setCategoryRingtone(setting, value) {
  appData.settings[setting] = value;
  saveData();
  showToast('铃声已更新');
}

function toggleMomentsNotifyDnd() {
  appData.settings.momentsNotifyDnd = !appData.settings.momentsNotifyDnd;
  saveData();
  refreshSoundPanel();
}

function toggleAutoMoments() {
  appData.settings.autoMoments = !appData.settings.autoMoments;
  saveData();
  refreshSoundPanel();
  scheduleAiMomentsTimer();
}

function setAutoMomentsInterval(v) {
  const n = parseInt(v);
  if (!n || n < 1) { showToast('请输入有效间隔'); refreshSoundPanel(); return; }
  appData.settings.autoMomentsInterval = Math.min(240, n);
  saveData();
  scheduleAiMomentsTimer();
  showToast('间隔已更新');
}

function previewSoundFromPanel(soundId) {
  playPreviewSound(soundId);
}

function handleRingtoneUpload(event) {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  if (!/\.(mp3|wav)$/i.test(file.name) && !file.type.startsWith('audio/')) { showToast('仅支持 mp3 / wav 音频'); return; }
  if (file.size > 2 * 1024 * 1024) { showToast('音频不能超过2MB'); return; }
  const reader = new FileReader();
  reader.onload = e => {
    const id = 'custom_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    appData.customRingtones.push({ id, name: file.name, data: e.target.result });
    saveData();
    refreshSoundPanel();
    showToast('自定义铃声已上传，可在各铃声下拉中选择');
  };
  reader.readAsDataURL(file);
}

function deleteCustomRingtone(id) {
  if (!confirm('确定删除该自定义铃声吗？')) return;
  appData.customRingtones = appData.customRingtones.filter(r => r.id !== id);
  delete soundBufferCache[id];
  // 清理引用了该铃声的配置，回退默认
  ['ringtoneCall', 'ringtoneMsg', 'ringtoneGroup', 'ringtoneSystem'].forEach(k => {
    if (appData.settings[k] === id) appData.settings[k] = { ringtoneCall: 'call_classic', ringtoneMsg: 'msg_default', ringtoneGroup: 'grp_default', ringtoneSystem: 'sys_default' }[k];
  });
  appData.contacts.forEach(c => { if (c.ringtoneCall === id) c.ringtoneCall = ''; if (c.ringtoneMsg === id) c.ringtoneMsg = ''; });
  appData.groups.forEach(g => { if (g.groupRingtone === id) g.groupRingtone = ''; });
  saveData();
  refreshSoundPanel();
  showToast('已删除');
}

// ==================== 高级工具面板 ====================
function renderAdvToolsPanel() {
  const body = document.getElementById('advToolsPanelBody');
  if (!body) return;
  body.innerHTML = `
    <div class="setting-item" onclick="runSelfCheck()">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label">自检（找 bug）</div>
        <div class="setting-desc">扫一遍元素、按钮绑定、数据、存储、定时任务，顺便看最近抓到的报错</div>
      </div>
      <i class="fas fa-stethoscope" style="color:var(--text-tertiary);"></i>
    </div>
    <div class="setting-item" onclick="resetThemeStyleOnly()">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label">一键重置主题样式配置</div>
        <div class="setting-desc">仅重置主题/气泡/字体等样式参数，保留全部业务数据</div>
      </div>
      <i class="fas fa-palette" style="color:var(--text-tertiary);"></i>
    </div>
    <div class="panel-section-title">分项导出</div>
    <div class="setting-item" onclick="exportWordLibraryOnly()">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label">导出词条库</div>
        <div class="setting-desc">导出全局词库JSON</div>
      </div>
      <i class="fas fa-download" style="color:var(--text-tertiary);"></i>
    </div>
    <div class="setting-item" onclick="exportMomentsData()">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label">导出朋友圈动态</div>
        <div class="setting-desc">含点赞/评论/访客记录</div>
      </div>
      <i class="fas fa-download" style="color:var(--text-tertiary);"></i>
    </div>
    <div class="setting-item" onclick="exportRedPacketRecords()">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label">导出红包流水</div>
        <div class="setting-desc">红包收支记录JSON</div>
      </div>
      <i class="fas fa-download" style="color:var(--text-tertiary);"></i>
    </div>
    <div class="panel-section-title">配置重置</div>
    <div class="setting-item" onclick="resetSettingsOnly()">
      <div class="setting-content" style="padding-left:60px;">
        <div class="setting-label" style="color:var(--warning, #e6a23c);">仅重置设置配置</div>
        <div class="setting-desc">恢复默认设置，保留联系人/聊天/朋友圈/红包/笔记等数据</div>
      </div>
      <i class="fas fa-rotate-left" style="color:var(--text-tertiary);"></i>
    </div>
    <div class="setting-desc" style="padding:4px 14px 10px;font-size:11px;">「清空全部数据」在下方数据备份面板中，两者相互独立</div>
  `;
}

// 仅重置主题样式（保留业务数据）
function resetThemeStyleOnly() {
  if (!confirm('确定重置主题样式配置吗？（主题色/深色模式/气泡样式/字体大小/背景等将恢复默认，业务数据不受影响）')) return;
  const keep = {
    themeColor: 'blue', darkMode: false, autoTheme: false, themeTime: false,
    bubbleStyle: 'standard', msgFontSize: 15, bubbleSizeLevel: 1, avatarSize: 42,
    chatBgImage: '', chatBgPreset: 'none', chatBgOpacity: 20, chatBgBlur: 0, chatBgMode: 'cover',
    callBgImage: '', callBgPreset: 'none', callBgOverlay: 45
  };
  Object.assign(appData.settings, keep);
  saveData();
  applyTheme();
  applyChatBg();
  applyCallBg();
  showToast('主题样式已重置');
}

// 仅重置设置配置（保留业务数据）
function resetSettingsOnly() {
  if (!confirm('确定将全部设置恢复默认吗？联系人、聊天记录、朋友圈、红包、笔记等数据会完整保留。')) return;
  const businessKeys = ['contacts', 'groups', 'chatRecords', 'convSettings', 'letters', 'moments', 'momentsDraft',
    'redPackets', 'redPacketRecords', 'walletBalance', 'customRingtones', 'notes', 'todos', 'favorites',
    'chatDrafts', 'myEmojis', 'otherEmojis', 'wordGroups', 'statusWords', 'surveyTemplates', 'surveyLibrary', 'mySurveyLibrary',
    'myProfile', 'unreadMap', 'pinnedConversations'];
  const backup = {};
  businessKeys.forEach(k => { backup[k] = appData[k]; });
  localStorage.removeItem(STORAGE_KEY);
  appData = JSON.parse(JSON.stringify(defaultAppData || appData));
  businessKeys.forEach(k => { if (backup[k] !== undefined) appData[k] = backup[k]; });
  saveData();
  showToast('设置已重置，业务数据已保留');
  setTimeout(() => location.reload(), 800);
}

// 词库单独导出
function exportWordLibraryOnly() {
  const data = { wordGroups: appData.wordGroups, convSettings: appData.convSettings };
  downloadJSON(data, '词条库_' + new Date().toISOString().slice(0, 10) + '.json');
  showToast('已导出词条库');
}

// 汇总渲染所有新面板
function renderAllNewPanels() {
  refreshWalletPanel();
  refreshSoundPanel();
  renderNotesPanel();
  renderFavoritesPanel();
  renderAdvToolsPanel();
}


// ==================== 联系人/群 铃声与免打扰设置 ====================
function setContactRingtone(contactId, field, value) {
  const c = appData.contacts.find(x => x.id === contactId);
  if (!c) return;
  c[field] = value;
  saveData();
  showToast(value ? '专属铃声已设置' : '已恢复跟随全局');
}

function toggleContactMsgDnd(contactId) {
  const c = appData.contacts.find(x => x.id === contactId);
  if (!c) return;
  c.msgDnd = !c.msgDnd;
  saveData();
  showToast(c.msgDnd ? '已开启该联系人私聊免打扰' : '已关闭私聊免打扰');
  // 刷新可能打开的资料弹窗状态
  const modal = document.querySelector('#modalContainer .modal');
  if (modal) {
    const toggles = modal.querySelectorAll('.toggle');
    toggles.forEach(t => { if (t.getAttribute('onclick')?.includes(contactId)) t.classList.toggle('active', c.msgDnd); });
  }
}

function setGroupRingtone(groupId, value) {
  const g = appData.groups.find(x => x.id === groupId);
  if (!g) return;
  g.groupRingtone = value;
  saveData();
  showToast(value ? '群专属提示音已设置' : '已恢复跟随全局');
}

function toggleGroupDnd(groupId) {
  const g = appData.groups.find(x => x.id === groupId);
  if (!g) return;
  g.groupDnd = !g.groupDnd;
  saveData();
  showToast(g.groupDnd ? '已开启群会话免打扰（红包领取音效不受限）' : '已关闭群会话免打扰');
  const modal = document.querySelector('#modalContainer .modal');
  if (modal) {
    const toggles = modal.querySelectorAll('.toggle');
    toggles.forEach(t => { if (t.getAttribute('onclick')?.includes(groupId)) t.classList.toggle('active', g.groupDnd); });
  }
}

// 打开设置页指定折叠面板
function openPanelById(panelId) {
  setTimeout(() => {
    const panel = document.getElementById(panelId);
    if (panel) {
      document.querySelectorAll('.collapsible').forEach(c => c.classList.remove('open'));
      panel.classList.add('open');
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (panelId === 'notesCollapsible') renderNotesPanel();
    if (panelId === 'favoritesCollapsible') renderFavoritesPanel();
  }, 150);
}

// 同步朋友圈过滤按钮文字（供资料页快捷入口调用）
function syncMomentsFilterBtn() {
  const btn = document.getElementById('momentsFilterBtn');
  if (!btn) return;
  if (momentsFilter === null) btn.innerHTML = '<i class="fas fa-filter"></i> 全部';
  else if (momentsFilter === 'mine') btn.innerHTML = '<i class="fas fa-user"></i> 我的';
  else {
    const c = appData.contacts.find(x => x.id === momentsFilter);
    btn.innerHTML = `<i class="fas fa-user"></i> ${escapeHtml(c ? c.name : 'TA')}`;
  }
}

// ==================== 新工具栏按钮绑定 ====================
(function initNewToolbar() {
  // 红包 / 转账 合并入口
  const rpBtn = document.getElementById('redpacketBtn');
  if (rpBtn) rpBtn.addEventListener('click', () => openMoneyModal('rp'));
  // 会话搜索
  const searchBtn = document.getElementById('chatSearchBtn');
  if (searchBtn) searchBtn.addEventListener('click', () => {
    const bar = document.getElementById('msgSearchBar');
    toggleMsgSearch(bar.style.display === 'none');
  });
  const searchInput = document.getElementById('msgSearchInput');
  if (searchInput) searchInput.addEventListener('input', runMsgSearch);
  // 输入草稿实时保存
  const msgInput = document.getElementById('messageInput');
  if (msgInput) msgInput.addEventListener('input', saveCurrentDraft);
})();

// 自定义字体：注入 @import 与 font-family 覆盖（作用于全局与气泡）
function applyCustomFont() {
  const s = appData.settings;
  let st = document.getElementById('customFontStyle');
  if (!st) {
    st = document.createElement('style');
    st.id = 'customFontStyle';
    document.head.appendChild(st);
  }
  let css = '';
  if (s.customFontUrl) css += `@import url("${s.customFontUrl}");\n`;
  if (s.customFontFamily) {
    css += `body, .bubble, .msg-content, .word-text, input, textarea, button, select { font-family: ${s.customFontFamily} !important; }\n`;
  }
  st.textContent = css;
}

// ==================== 应用初始化 ====================

// ==================== v35.1 朋友圈：删除他人动态 + 多选 ====================
var momentSelMode = false;
var momentSelIds = [];
var momentPressTimer = null;
var momentPressTriggered = false;

function momentCardPressStart(e, id, isMine) {
  if (momentSelMode || isMine) return;
  momentPressTriggered = false;
  if (momentPressTimer) { clearTimeout(momentPressTimer); momentPressTimer = null; }
  momentPressTimer = setTimeout(function () {
    momentPressTimer = null;
    momentPressTriggered = true;
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) {}
    enterMomentSelect(id);
    setTimeout(function () { momentPressTriggered = false; }, 500);
  }, 520);
}
function momentCardPressMove() {
  if (momentPressTimer) { clearTimeout(momentPressTimer); momentPressTimer = null; }
}
function momentCardPressEnd() {
  if (momentPressTimer) { clearTimeout(momentPressTimer); momentPressTimer = null; }
}
function momentImgClick(e, src) {
  if (momentSelMode) { if (e) e.stopPropagation(); return; }
  openImagePreview(src);
}
function momentCardClick(e, id, isMine) {
  if (momentPressTriggered) { momentPressTriggered = false; return; }
  if (!momentSelMode || isMine) return;
  toggleMomentSelect(id);
}
function enterMomentSelect(id) {
  momentSelMode = true;
  if (id && momentSelIds.indexOf(id) < 0) momentSelIds.push(id);
  renderMomentsFeed();
}
function exitMomentSelect() {
  momentSelMode = false;
  momentSelIds = [];
  renderMomentsFeed();
}
function toggleMomentSelect(id) {
  const i = momentSelIds.indexOf(id);
  if (i >= 0) momentSelIds.splice(i, 1);
  else momentSelIds.push(id);
  if (momentSelIds.length === 0) momentSelMode = false;
  renderMomentsFeed();
}
function openMomentMoreMenu(id) {
  const m = getMomentById(id);
  if (!m || isSelf(m.authorId)) return;
  const body = `
    <div style="display:flex;flex-direction:column;gap:8px;">
      <button class="btn btn-secondary" onclick="closeModal(window.currentModalId);deleteOtherMoment('${id}')"><i class="fas fa-trash"></i> 删除这条动态</button>
      <button class="btn btn-secondary" onclick="closeModal(window.currentModalId);enterMomentSelect('${id}')"><i class="fas fa-check-double"></i> 多选管理</button>
      <button class="btn btn-secondary" onclick="closeModal(window.currentModalId);openMomentDetail('${id}')"><i class="fas fa-comment"></i> 看详情</button>
    </div>`;
  window.currentModalId = showModal('这条动态', body, `<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">取消</button>`);
}
function momentBrief(m) {
  const t = (m.text || '').replace(/\s+/g, ' ').trim();
  if (t) return t.length > 24 ? t.slice(0, 24) + '…' : t;
  return (m.images && m.images.length) ? '（图片 ' + m.images.length + ' 张）' : '（无文字）';
}
function deleteOtherMoment(id) {
  const m = getMomentById(id);
  if (!m) return;
  if (isSelf(m.authorId)) { deleteMoment(id); return; }
  const likes = m.likes ? m.likes.length : 0;
  const cmts = m.comments ? m.comments.length : 0;
  const imgs = m.images ? m.images.length : 0;
  if (!confirm('删除这条动态？\n\n「' + momentBrief(m) + '」\n赞 ' + likes + ' · 评论 ' + cmts + ' · 图片 ' + imgs + '\n\n会一起删掉，5 秒内可以撤销。')) return;
  const idx = appData.moments.findIndex(function (x) { return x.id === id; });
  if (idx < 0) return;
  const removed = appData.moments.splice(idx, 1)[0];
  saveData();
  renderMomentsFeed();
  showUndoBar('已删除 1 条动态', function () {
    appData.moments.splice(Math.min(idx, appData.moments.length), 0, removed);
    saveData();
    renderMomentsFeed();
    showToast('已恢复');
  });
}
function confirmMomentBatchDelete() {
  const ids = momentSelIds.slice();
  if (!ids.length) { showToast('还没选'); return; }
  if (!confirm('删除选中的 ' + ids.length + ' 条动态？\n点赞、评论、图片会一起删掉，5 秒内可以撤销。')) return;
  const stash = [];
  ids.forEach(function (id) {
    const i = appData.moments.findIndex(function (x) { return x.id === id; });
    if (i >= 0) { stash.push({ i: i, item: appData.moments[i] }); appData.moments.splice(i, 1); }
  });
  stash.sort(function (a, b) { return a.i - b.i; });
  momentSelMode = false;
  momentSelIds = [];
  saveData();
  renderMomentsFeed();
  showUndoBar('已删除 ' + stash.length + ' 条动态', function () {
    stash.forEach(function (x) { appData.moments.splice(Math.min(x.i, appData.moments.length), 0, x.item); });
    saveData();
    renderMomentsFeed();
    showToast('已恢复');
  });
}
var __undoBarTimer = null;
var __undoAction = null;
function showUndoBar(text, onUndo) {
  const old = document.getElementById('undoBar');
  if (old) old.remove();
  if (__undoBarTimer) { clearTimeout(__undoBarTimer); __undoBarTimer = null; }
  const bar = document.createElement('div');
  bar.id = 'undoBar';
  bar.className = 'undo-bar';
  const span = document.createElement('span');
  span.textContent = text;
  const btn = document.createElement('button');
  btn.textContent = '撤销';
  btn.onclick = function () {
    if (__undoAction) __undoAction();
    if (__undoBarTimer) { clearTimeout(__undoBarTimer); __undoBarTimer = null; }
    __undoAction = null;
    bar.remove();
  };
  bar.appendChild(span);
  bar.appendChild(btn);
  document.body.appendChild(bar);
  __undoAction = onUndo;
  __undoBarTimer = setTimeout(function () { bar.remove(); __undoAction = null; }, 5200);
}

// ==================== v35.1 一起听歌 ====================
var togetherSession = null;
var togetherTickTimer = null;
var togetherSwitchTimer = null;
var togetherMiniOn = false;

function tgKey(chatType, chatId) { return (chatType === 'group' ? 'group_' : 'contact_') + chatId; }
function tgFindMsg(chatType, chatId, time) {
  const arr = appData.chatRecords[tgKey(chatType, chatId)] || [];
  return arr.find(function (m) { return m.type === 'together_invite' && m.time === time; }) || null;
}
function tgSongName(s) { return (s && s.name) ? s.name : '这首歌'; }
function getTogetherPeer() {
  if (appData.currentChatType === 'group') return null;
  return appData.contacts.find(function (c) { return c.id === appData.currentChatId; }) || null;
}
function openTogetherPicker(mode) {
  const switching = (mode === 'switch') && !!togetherSession;
  if (!switching) {
    if (togetherSession) {
      const tc = appData.contacts.find(function (x) { return x.id === togetherSession.chatId; });
      showToast('正在和 ' + (tc ? tc.name : 'TA') + ' 一起听，先结束');
      return;
    }
    if (appData.currentChatType === 'group') { showToast('一起听只能和单个联系人'); return; }
    if (!getTogetherPeer()) { showToast('先打开一个会话'); return; }
  }
  const all = getCurrentSongs().filter(function (s) { return !s.bad; });
  if (!all.length) { showToast('歌单空的，先去音乐面板加歌'); return; }
  const fn = mode === 'switch' ? 'requestTogetherSwitch' : 'sendTogetherInvite';
  const body = '<div class="tg-pick-list">' + all.map(function (s) {
    return '<div class="tg-pick-row" onclick="closeModal(window.currentModalId);' + fn + '(\'' + s.id + '\')">' +
      '<i class="fas fa-music"></i>' +
      '<div style="flex:1;min-width:0;">' +
        '<div class="tg-pick-name">' + escapeHtml(tgSongName(s)) + '</div>' +
        '<div class="tg-pick-artist">' + escapeHtml(s.artist || '') + '</div>' +
      '</div></div>';
  }).join('') + '</div>';
  window.currentModalId = showModal('一起听 · 选一首', body, '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">取消</button>');
}
function sendTogetherInvite(songId) {
  if (togetherSession) {
    const tc = appData.contacts.find(function (x) { return x.id === togetherSession.chatId; });
    showToast('正在和 ' + (tc ? tc.name : 'TA') + ' 一起听，先结束');
    return;
  }
  const peer = getTogetherPeer();
  const s = getCurrentSongs().find(function (x) { return x.id === songId; });
  if (!peer || !s) return;
  const time = Date.now();
  const chatType = appData.currentChatType;
  const chatId = appData.currentChatId;
  addMessage({
    type: 'together_invite', sender: getSelfId(), time: time,
    tg: { songId: s.id, songName: tgSongName(s), artist: s.artist || '', cover: '', status: 'pending', from: 'me', expireAt: time + 5 * 60000 }
  });
  appData.settings.togetherLastInviteAt = time;
  saveData();
  setTimeout(function () {
    const msg = tgFindMsg(chatType, chatId, time);
    if (!msg || !msg.tg || msg.tg.status !== 'pending') return;
    if (Math.random() < 0.78) {
      msg.tg.status = 'accepted';
      saveData();
      if (appData.currentChatId === chatId && appData.currentChatType === chatType) renderChatMessages();
      startTogether(chatType, chatId, msg.tg, time);
    } else {
      msg.tg.status = 'rejected';
      saveData();
      addMessageTo(chatType, chatId, {
        type: 'text', sender: chatId, time: Date.now(),
        content: randomPick(['现在不太方便，晚点吧', '手上有点事，等下再听', '这首下次听，好不好'])
      });
      if (appData.currentChatId === chatId) renderChatMessages();
    }
  }, randomInt(1400, 2800));
}
function acceptTogetherInvite(time) {
  const chatType = appData.currentChatType;
  const chatId = appData.currentChatId;
  const msg = tgFindMsg(chatType, chatId, time);
  if (!msg || !msg.tg || msg.tg.status !== 'pending') return;
  if (togetherSession && togetherSession.chatId !== chatId) {
    const tc = appData.contacts.find(function (x) { return x.id === togetherSession.chatId; });
    showToast('还在和 ' + (tc ? tc.name : 'TA') + ' 一起听，先结束');
    return;
  }
  msg.tg.status = 'accepted';
  saveData();
  renderChatMessages();
  startTogether(chatType, chatId, msg.tg, time);
}
function rejectTogetherInvite(time) {
  const chatType = appData.currentChatType;
  const chatId = appData.currentChatId;
  const msg = tgFindMsg(chatType, chatId, time);
  if (!msg || !msg.tg || msg.tg.status !== 'pending') return;
  msg.tg.status = 'rejected';
  saveData();
  renderChatMessages();
  setTimeout(function () {
    addMessageTo(chatType, chatId, { type: 'text', sender: chatId, time: Date.now(), content: randomPick(['好吧，那下次', '嗯，改天']) });
    if (appData.currentChatId === chatId) renderChatMessages();
  }, 1200);
}
function startTogether(chatType, chatId, tg, inviteTime) {
  if (togetherSession && togetherSession.chatType === chatType && togetherSession.chatId === chatId && togetherSession.songId === tg.songId) {
    if (inviteTime) togetherSession.inviteTime = inviteTime;
    openTogetherPanel();
    return;
  }
  togetherSession = {
    chatType: chatType, chatId: chatId, inviteTime: inviteTime || null,
    songId: tg.songId, songName: tg.songName || '这首歌', artist: tg.artist || '',
    count: 1, songs: [tg.songName || '这首歌'], startedAt: Date.now()
  };
  openTogetherPanel();
  loadTogetherSong({ id: tg.songId, name: tg.songName, artist: tg.artist });
  scheduleTogetherPeerSwitch();
}
function loadTogetherSong(song) {
  if (!song || !song.id) return;
  stopSoloMusicForTogether();
  if (togetherSession) {
    togetherSession.songId = song.id;
    togetherSession.songName = song.name || togetherSession.songName;
    togetherSession.artist = song.artist || '';
    if (song.name && togetherSession.songs.indexOf(song.name) < 0) togetherSession.songs.push(song.name);
  }
  const box = document.getElementById('togetherAudioBox');
  if (box) box.innerHTML = '<audio id="togetherAudio" preload="none" src="' + musicStreamUrl(song.id) + '"></audio>';
  const au = document.getElementById('togetherAudio');
  if (au) {
    au.addEventListener('error', function () {
      if (au.dataset.bk === '1') { setTgPlayIcon(false); return; }
      au.dataset.bk = '1';
      au.src = musicStreamUrl(song.id, true);
      const p = au.play();
      if (p && p.catch) p.catch(function () {});
    });
    const p = au.play();
    if (p && p.catch) p.catch(function () { setTgPlayIcon(false); });
    au.addEventListener('ended', function () {
      if (!togetherSession) return;
      const pool = getCurrentSongs().filter(function (x) { return !x.bad; });
      if (!pool.length) return;
      let i = pool.findIndex(function (x) { return x.id === togetherSession.songId; });
      if (i < 0) i = 0;
      const nx = pool[(i + 1) % pool.length];
      togetherSession.count++;
      loadTogetherSong({ id: nx.id, name: tgSongName(nx), artist: nx.artist || '' });
    });
  }
  updateTogetherHero();
  setTgPlayIcon(true);
}
function updateTogetherHero() {
  try { if (typeof syncMusicAppTogether === 'function') syncMusicAppTogether(); } catch (e) {}
  const sess = togetherSession;
  const title = document.getElementById('tgTitle');
  const artist = document.getElementById('tgArtist');
  if (title) title.textContent = sess ? sess.songName : '还没开始';
  if (artist) artist.textContent = sess ? (sess.artist || '一起听') : '';
  const meAv = document.getElementById('tgMeAv');
  const peerAv = document.getElementById('tgPeerAv');
  if (meAv && meAv.dataset.done !== '1') { meAv.innerHTML = getAvatarHTML(getSelfAvatar(), getSelfName()); meAv.dataset.done = '1'; }
  if (peerAv && peerAv.dataset.done !== '1' && sess) {
    const c = appData.contacts.find(function (x) { return x.id === sess.chatId; });
    if (c) { peerAv.innerHTML = getAvatarHTML(c.avatar, c.name); peerAv.dataset.done = '1'; }
  }
}
function setTgPlayIcon(playing) {
  const btn = document.getElementById('tgPlayBtn');
  if (btn) btn.innerHTML = '<i class="fas fa-' + (playing ? 'pause' : 'play') + '"></i>';
  const mi = document.getElementById('tgMiniIcon');
  if (mi) mi.className = 'fas fa-' + (playing ? 'pause' : 'play');
  try { if (typeof syncMusicAppTogether === 'function') syncMusicAppTogether(); } catch (e) {}
}
function openTogetherPanel() {
  const panel = document.getElementById('togetherPanel');
  const mask = document.getElementById('togetherMask');
  if (!panel || !togetherSession) return;
  updateTogetherHero();
  const peer = appData.contacts.find(function (x) { return x.id === togetherSession.chatId; });
  const note = document.getElementById('tgNote');
  if (note) note.textContent = (peer ? peer.name : 'TA') + ' 在另一边听着';
  const mini = document.getElementById('togetherMini');
  if (mini) mini.style.display = 'none';
  if (mask) mask.style.display = 'block';
  panel.style.transform = 'translate(-50%,0)';
  window.__togetherOpenAt = Date.now();
  const au = document.getElementById('togetherAudio');
  stopSoloMusicForTogether();
  if (au && au.paused) { const p = au.play(); if (p && p.catch) p.catch(function () {}); }
  setTgPlayIcon(!!au && !au.paused);
  if (togetherTickTimer) clearInterval(togetherTickTimer);
  togetherTickTimer = setInterval(togetherTick, 500);
}
function closeTogetherPanel() {
  const panel = document.getElementById('togetherPanel');
  const mask = document.getElementById('togetherMask');
  const mini = document.getElementById('togetherMini');
  togetherMiniOn = false;
  if (mini) mini.style.display = 'none';
  if (panel) panel.style.transform = 'translate(-50%,110%)';
  if (mask) setTimeout(function () { mask.style.display = 'none'; }, 300);
  if (togetherTickTimer) { clearInterval(togetherTickTimer); togetherTickTimer = null; }
  const au = document.getElementById('togetherAudio');
  if (au && !au.paused) au.pause();
  setTgPlayIcon(false);
}
// v35.2：收起面板，改成一条小条，聊天不受影响；音乐不断
function minimizeTogether() {
  const panel = document.getElementById('togetherPanel');
  const mask = document.getElementById('togetherMask');
  const mini = document.getElementById('togetherMini');
  if (panel) panel.style.transform = 'translate(-50%,110%)';
  if (mask) mask.style.display = 'none';
  togetherMiniOn = true;
  if (mini) {
    if (togetherSession) {
      const t = document.getElementById('tgMiniTitle');
      if (t) t.textContent = togetherSession.songName || '一起听';
      mini.style.display = 'flex';
    } else mini.style.display = 'none';
  }
}
function expandTogether() {
  if (!togetherSession) return;
  togetherMiniOn = false;
  const panel = document.getElementById('togetherPanel');
  const mask = document.getElementById('togetherMask');
  const mini = document.getElementById('togetherMini');
  if (mini) mini.style.display = 'none';
  if (mask) mask.style.display = 'block';
  if (panel) panel.style.transform = 'translate(-50%,0)';
  window.__togetherOpenAt = Date.now();
}
function reopenTogether(time) {
  const msg = tgFindMsg(appData.currentChatType, appData.currentChatId, time);
  if (!msg) return;
  if (!togetherSession || togetherSession.songId !== msg.tg.songId) startTogether(appData.currentChatType, appData.currentChatId, msg.tg, time);
  else openTogetherPanel();
}
function toggleTogetherPlay() {
  const au = document.getElementById('togetherAudio');
  if (!au) return;
  if (au.paused) {
    stopSoloMusicForTogether();
    const p = au.play(); if (p && p.catch) p.catch(function () {});
  } else au.pause();
  setTimeout(function () { setTgPlayIcon(!au.paused); }, 80);
}
function seekTogether(v) {
  const au = document.getElementById('togetherAudio');
  if (!au || !au.duration) return;
  au.currentTime = (v / 1000) * au.duration;
}
function togetherTick() {
  const au = document.getElementById('togetherAudio');
  const cur = document.getElementById('tgCur');
  const dur = document.getElementById('tgDur');
  const seek = document.getElementById('tgSeek');
  if (!au) return;
  const d = isFinite(au.duration) ? au.duration : 0;
  if (cur) cur.textContent = fmtTime(au.currentTime || 0);
  if (dur) dur.textContent = d ? fmtTime(d) : '--:--';
  if (seek) seek.value = d ? Math.round((au.currentTime / d) * 1000) : 0;
  setTgPlayIcon(!au.paused);
  const mt = document.getElementById('tgMiniTitle');
  if (mt && togetherSession) mt.textContent = togetherSession.songName || '一起听';
}
function togetherSwitchAsk() { openTogetherPicker('switch'); }
function requestTogetherSwitch(songId) {
  const s = getCurrentSongs().find(function (x) { return x.id === songId; });
  if (!s) return;
  const note = document.getElementById('tgNote');
  if (note) note.innerHTML = '<i class="fas fa-hourglass-half"></i> 等 TA 点头…';
  setTimeout(function () {
    if (!togetherSession) return;
    const n = document.getElementById('tgNote');
    if (Math.random() < 0.82) {
      togetherSession.count++;
      loadTogetherSong({ id: s.id, name: tgSongName(s), artist: s.artist || '' });
      if (n) n.innerHTML = '<i class="fas fa-check"></i> TA 说这首好听';
    } else {
      if (n) n.textContent = 'TA 想再听会儿这首';
    }
  }, randomInt(1200, 2200));
}
function scheduleTogetherPeerSwitch() {
  if (togetherSwitchTimer) clearTimeout(togetherSwitchTimer);
  togetherSwitchTimer = setTimeout(function () {
    if (!togetherSession) return;
    const pool = getCurrentSongs().filter(function (x) { return !x.bad && x.id !== togetherSession.songId; });
    if (pool.length && Math.random() < 0.5) {
      const s = randomPick(pool);
      const note = document.getElementById('tgNote');
      if (note) {
        note.innerHTML = 'TA 想换成《' + escapeHtml(tgSongName(s)) + '》 <button class="tg-mini primary" onclick="tgAcceptPeerSwitch(\'' + s.id + '\')">好</button><button class="tg-mini" onclick="tgDeclinePeerSwitch()">不用</button>';
      }
      togetherSession.pendingPeerSong = s;
    }
    scheduleTogetherPeerSwitch();
  }, randomInt(60000, 130000));
}
function tgAcceptPeerSwitch(songId) {
  if (!togetherSession) return;
  const s = getCurrentSongs().find(function (x) { return x.id === songId; });
  const note = document.getElementById('tgNote');
  if (s) {
    togetherSession.count++;
    loadTogetherSong({ id: s.id, name: tgSongName(s), artist: s.artist || '' });
    if (note) note.textContent = '换成了《' + tgSongName(s) + '》';
  }
  togetherSession.pendingPeerSong = null;
}
function tgDeclinePeerSwitch() {
  const note = document.getElementById('tgNote');
  if (note) note.textContent = '还是听这首';
  if (togetherSession) togetherSession.pendingPeerSong = null;
}
function endTogether() {
  if (!togetherSession) { closeTogetherPanel(); return; }
  if (!confirm('结束一起听？')) return;
  const sess = togetherSession;
  const mins = Math.max(1, Math.round((Date.now() - sess.startedAt) / 60000));
  closeTogetherPanel();
  const au = document.getElementById('togetherAudio');
  if (au) au.pause();
  if (sess.inviteTime) {
    const im = tgFindMsg(sess.chatType, sess.chatId, sess.inviteTime);
    if (im && im.tg) im.tg.status = 'ended';
  }
  addMessageTo(sess.chatType, sess.chatId, {
    type: 'together_summary', sender: getSelfId(), time: Date.now(),
    tg: { count: sess.count, minutes: mins, songs: sess.songs.slice() }
  });
  togetherSession = null;
  saveData();
  if (togetherSwitchTimer) { clearTimeout(togetherSwitchTimer); togetherSwitchTimer = null; }
}
function maybePeerTogetherInvite() {
  if (appData.settings.togetherAutoOff === true) return;
  const last = appData.settings.togetherLastInviteAt || 0;
  if (Date.now() - last < 20 * 3600 * 1000) return;
  if (Math.random() > 0.35) return;
  const pool = (appData.contacts || []).filter(function (c) { return !c.deleted; });
  if (!pool.length) return;
  const songs = getCurrentSongs().filter(function (s) { return !s.bad; });
  if (!songs.length) return;
  const c = randomPick(pool);
  const s = randomPick(songs);
  const time = Date.now();
  addMessageTo('contact', c.id, {
    type: 'together_invite', sender: c.id, time: time,
    tg: { songId: s.id, songName: tgSongName(s), artist: s.artist || '', cover: '', status: 'pending', from: 'peer', expireAt: time + 5 * 60000 }
  });
  appData.settings.togetherLastInviteAt = time;
  saveData();
}
function renderTogetherInviteBubble(msg) {
  const tg = msg.tg || {};
  const mine = isSelf(msg.sender);
  const expired = tg.status === 'pending' && tg.expireAt && Date.now() > tg.expireAt;
  const st = expired ? 'expired' : (tg.status || 'pending');
  let tag = '';
  if (st === 'accepted') tag = '<span class="tg-tag ok">已经开始</span>';
  else if (st === 'ended') tag = '<span class="tg-tag">已结束</span>';
  else if (st === 'rejected') tag = '<span class="tg-tag">TA 没接</span>';
  else if (st === 'expired') tag = '<span class="tg-tag">已过期</span>';
  else tag = mine ? '<span class="tg-tag">等 TA 回应</span>' : '<span class="tg-tag">邀请你一起听</span>';
  let btns = '';
  if (st === 'pending' && !mine) {
    btns = '<div class="tg-actions"><button class="tg-btn primary" onclick="event.stopPropagation();acceptTogetherInvite(' + msg.time + ')">接受</button><button class="tg-btn" onclick="event.stopPropagation();rejectTogetherInvite(' + msg.time + ')">不用了</button></div>';
  } else if (st === 'accepted') {
    btns = '<div class="tg-actions"><button class="tg-btn primary" onclick="event.stopPropagation();reopenTogether(' + msg.time + ')"><i class="fas fa-headphones"></i> 回到一起听</button></div>';
  }
  return '<div class="bubble tg-card">' +
    '<div class="tg-top">' +
      '<div class="tg-cover"><i class="fas fa-music"></i></div>' +
      '<div style="flex:1;min-width:0;">' +
        '<div class="tg-name">' + escapeHtml(tg.songName || '一起听') + '</div>' +
        '<div class="tg-sub">' + escapeHtml(tg.artist || '陪我听完这首') + '</div>' +
      '</div>' +
    '</div>' +
    '<div class="tg-row-tag"><i class="fas fa-headphones"></i> 一起听 ' + tag + '</div>' +
    btns +
  '</div>';
}
function renderTogetherSummaryBubble(msg) {
  const tg = msg.tg || {};
  const names = (tg.songs || []).slice(0, 3).map(function (x) { return escapeHtml(String(x)); }).join('、');
  return '<div class="bubble tg-card tg-summary">' +
    '<div class="tg-row-tag"><i class="fas fa-headphones"></i> 一起听 · 结束了</div>' +
    '<div class="tg-name" style="margin-top:6px;">听了 ' + (tg.count || 1) + ' 首，共 ' + (tg.minutes || 1) + ' 分钟</div>' +
    '<div class="tg-sub">' + names + ((tg.songs || []).length > 3 ? ' 等' : '') + '</div>' +
  '</div>';
}
setTimeout(function () { try { maybePeerTogetherInvite(); } catch (e) {} }, 12000);
setInterval(function () { try { maybePeerTogetherInvite(); } catch (e) {} }, 20 * 60 * 1000);


// ==================== v36.0：一口气补完 ====================
var showArchivedConvs = false;
window.momentsSearch = '';

// ---- ③ 归档 ----
function toggleShowArchived() {
  window.showArchivedConvs = !window.showArchivedConvs;
  renderConversations();
}
function toggleConvArchive(key) {
  if (!appData.archivedConversations) appData.archivedConversations = {};
  if (appData.archivedConversations[key]) {
    delete appData.archivedConversations[key];
    showToast('已取消归档');
  } else {
    appData.archivedConversations[key] = true;
    showToast('已归档，列表底部能看到');
  }
  saveData();
  closeConvMenu();
  renderConversations();
}

// ---- ⑮ 朋友圈搜索 ----
function setMomentsSearch(v) {
  window.momentsSearch = v;
  renderMomentsFeed();
}

// ---- ⑤ 角色状态行 ----
var STATUS_ACTS_DAY = ['在听歌', '摸鱼中', '刷手机', '看窗外', '正在发呆', '刚放下手机', '在忙别的事'];
function pickLiveStatus() {
  const words = (appData.statusWords && appData.statusWords.length) ? appData.statusWords : ['在线'];
  const h = new Date().getHours();
  let acts = STATUS_ACTS_DAY;
  if (h >= 23 || h < 6) acts = ['准备睡了', '已经躺下了', '刷手机还没睡'];
  else if (h < 9) acts = ['刚醒', '赖床中', '洗漱中'];
  else if (h >= 12 && h < 14) acts = ['在吃午饭', '午休中'];
  else if (h >= 18 && h < 21) acts = ['在吃饭', '刚下班'];
  return randomPick(words) + ' · ' + randomPick(acts);
}
function refreshPeerStatus() {
  const line = document.getElementById('chatStatusLine');
  if (!line) return;
  if (!appData.currentChatId || appData.currentChatType === 'group') { line.style.display = 'none'; return; }
  const c = appData.contacts.find(function (x) { return x.id === appData.currentChatId; });
  if (!c) { line.style.display = 'none'; return; }
  if (!c.liveStatus) c.liveStatus = pickLiveStatus();
  line.textContent = c.liveStatus;
  line.style.display = 'block';
}
function syncStatusUI() {
  refreshPeerStatus();
  if (window.currentPage === 'contacts') renderContacts();
}
function rotateLiveStatuses(force) {
  (appData.contacts || []).forEach(function (x) {
    if (!x.liveStatus || force || Math.random() < 0.65) x.liveStatus = pickLiveStatus();
  });
  appData.settings.lastStatusRotate = Date.now();
  saveData();
  syncStatusUI();
}
function statusTick() {
  const iv = Number(appData.settings.statusInterval) || 30;
  const last = appData.settings.lastStatusRotate || 0;
  if (Date.now() - last >= iv * 60000) rotateLiveStatuses(false);
}
setInterval(function () { try { statusTick(); } catch (e) {} }, 60000);
setTimeout(function () {
  try {
    let ch = false;
    (appData.contacts || []).forEach(function (x) { if (!x.liveStatus) { x.liveStatus = pickLiveStatus(); ch = true; } });
    if (!appData.settings.lastStatusRotate) appData.settings.lastStatusRotate = Date.now();
    if (ch) saveData();
    refreshPeerStatus();
    if (window.currentPage === 'contacts') renderContacts();
  } catch (e) {}
}, 1300);

// ---- ⑭ 小互动 ----
function openFunMenu() {
  if (!appData.currentChatId) { showToast('先选一个会话'); return; }
  const body = `<div class="fun-grid">
    <button class="fun-item" onclick="closeModal(window.currentModalId);funDice()"><i class="fas fa-dice"></i><span>掷骰子</span></button>
    <button class="fun-item" onclick="closeModal(window.currentModalId);funRps()"><i class="fas fa-hand-scissors"></i><span>猜拳</span></button>
    <button class="fun-item" onclick="closeModal(window.currentModalId);funCoin()"><i class="fas fa-coins"></i><span>抛硬币</span></button>
    <button class="fun-item" onclick="closeModal(window.currentModalId);openWeatherCard()"><i class="fas fa-cloud-sun"></i><span>天气卡片</span></button>
  </div>`;
  window.currentModalId = showModal('小互动', body, `<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">取消</button>`);
}
function funDice() { addMessage({ type: 'text', sender: getSelfId(), time: Date.now(), content: '🎲 掷出了 ' + randomInt(1, 6) + ' 点' }); }
function funRps() { addMessage({ type: 'text', sender: getSelfId(), time: Date.now(), content: '猜拳：' + randomPick(['✊ 石头', '✌️ 剪刀', '🖐 布']) }); }
function funCoin() { addMessage({ type: 'text', sender: getSelfId(), time: Date.now(), content: '🪙 ' + randomPick(['正面', '反面']) }); }

// ---- ⑯ 天气卡片 ----
var WEATHER_CODE = { 0: ['晴', '☀️'], 1: ['多云', '⛅'], 2: ['多云', '⛅'], 3: ['阴', '☁️'], 45: ['有雾', '🌫'], 48: ['雾凇', '🌫'], 51: ['小雨', '🌦'], 53: ['小雨', '🌦'], 55: ['雨', '🌧'], 61: ['小雨', '🌧'], 63: ['中雨', '🌧'], 65: ['大雨', '🌧'], 66: ['冻雨', '🌧'], 67: ['冻雨', '🌧'], 71: ['小雪', '🌨'], 73: ['中雪', '🌨'], 75: ['大雪', '❄️'], 77: ['雪', '🌨'], 80: ['阵雨', '🌦'], 81: ['阵雨', '🌧'], 82: ['强阵雨', '⛈'], 85: ['阵雪', '🌨'], 86: ['强阵雪', '❄️'], 95: ['雷雨', '⛈'], 96: ['雷雨冰雹', '⛈'], 99: ['雷雨冰雹', '⛈'] };
function openWeatherCard() {
  if (!appData.currentChatId) { showToast('先选一个会话'); return; }
  const city = appData.settings.weatherCity || '';
  const body = `<div class="form-group"><label>城市</label><input class="input" id="weatherCityInput" placeholder="例如：北京" value="${escapeAttr(city)}"></div><div class="setting-desc">会往当前会话发一张天气卡片</div>`;
  const footer = `<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">取消</button><button class="btn btn-primary" onclick="fetchWeatherAndSend()">查天气并发送</button>`;
  window.currentModalId = showModal('天气卡片', body, footer);
}
function fetchWeatherAndSend() {
  const el = document.getElementById('weatherCityInput');
  const city = (el && el.value || '').trim();
  if (!city) { showToast('输入城市'); return; }
  appData.settings.weatherCity = city;
  showToast('正在查天气…');
  fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=zh&format=json&name=' + encodeURIComponent(city))
    .then(function (r) { return r.json(); })
    .then(function (g) {
      if (!g.results || !g.results.length) { showToast('没找到这个城市'); return; }
      const loc = g.results[0];
      return fetch('https://api.open-meteo.com/v1/forecast?latitude=' + loc.latitude + '&longitude=' + loc.longitude + '&current=temperature_2m,weather_code&timezone=auto')
        .then(function (r) { return r.json(); })
        .then(function (w) {
          const cur = w.current || {};
          const m = WEATHER_CODE[cur.weather_code] || ['天气', '🌤'];
          if (window.currentModalId) closeModal(window.currentModalId);
          addMessage({ type: 'weather', sender: getSelfId(), time: Date.now(), weather: { city: loc.name || city, temp: Math.round(cur.temperature_2m), code: cur.weather_code, desc: m[0], icon: m[1] } });
        });
    })
    .catch(function () { showToast('网络不通，查不到天气'); });
}
function renderWeatherBubble(msg) {
  const w = msg.weather || {};
  return '<div class="bubble weather-bubble"><div class="wb-top"><span class="wb-icon">' + (w.icon || '🌤') + '</span><div style="flex:1;"><div class="wb-city">' + escapeHtml(w.city || '') + '</div><div class="wb-desc">' + escapeHtml(w.desc || '') + '</div></div><div class="wb-temp">' + (w.temp !== undefined ? w.temp + '°' : '') + '</div></div></div>';
}

// ---- ⑫ 纪念日 ----
function daysUntilAnniv(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return 9999;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let next = new Date(today.getFullYear(), d.getMonth(), d.getDate());
  if (next < today) next = new Date(today.getFullYear() + 1, d.getMonth(), d.getDate());
  return Math.round((next - today) / 86400000);
}
function openAnniversaryModal() {
  if (!Array.isArray(appData.settings.anniversaries)) appData.settings.anniversaries = [];
  const list = appData.settings.anniversaries.map(function (a, i) {
    const left = daysUntilAnniv(a.date);
    return '<div class="anniv-row"><div><div class="anniv-name">' + escapeHtml(a.name) + '</div><div class="anniv-date">' + escapeHtml(a.date) + ' · ' + (left === 0 ? '就是今天' : ('还有 ' + left + ' 天')) + '</div></div><i class="fas fa-trash anniv-del" onclick="delAnniversary(' + i + ')"></i></div>';
  }).join('') || '<div class="empty-mini">还没有纪念日</div>';
  const body = '<div>' + list + '</div><div class="form-group" style="margin-top:14px;"><label>添加纪念日</label><input class="input" id="annivName" placeholder="名称，例如 在一起" style="margin-bottom:6px;"><input type="date" class="input" id="annivDate"></div>';
  window.currentModalId = showModal('纪念日', body, '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button><button class="btn btn-primary" onclick="addAnniversary()">添加</button>');
}
function addAnniversary() {
  const n = (document.getElementById('annivName').value || '').trim();
  const d = document.getElementById('annivDate').value;
  if (!n || !d) { showToast('名称和日期都要填'); return; }
  appData.settings.anniversaries.push({ name: n, date: d });
  saveData();
  openAnniversaryModal();
  showToast('已添加');
}
function delAnniversary(i) {
  appData.settings.anniversaries.splice(i, 1);
  saveData();
  openAnniversaryModal();
}
function checkAnniversaries() {
  const arr = appData.settings.anniversaries;
  if (!Array.isArray(arr) || !arr.length) return;
  const now = new Date();
  const md = (now.getMonth() + 1) + '-' + now.getDate();
  const year = now.getFullYear();
  arr.forEach(function (a) {
    const d = new Date(a.date + 'T00:00:00');
    if (isNaN(d.getTime())) return;
    if (((d.getMonth() + 1) + '-' + d.getDate()) !== md) return;
    if (appData.settings.annivRemindedYear === year) return;
    appData.settings.annivRemindedYear = year;
    saveData();
    const c = (appData.contacts || [])[0];
    if (!c) return;
    addMessageTo('contact', c.id, { type: 'text', sender: c.id, time: Date.now(), content: '今天是「' + a.name + '」的纪念日。' });
  });
}

// ---- ⑥ 自动备份 ----
function backupTodayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function doAutoBackup(manual) {
  const date = backupTodayStr();
  let raw = '';
  try { raw = JSON.stringify(appData); } catch (e) { showToast('备份失败'); return; }
  if (raw.length > 8 * 1024 * 1024) { showToast('数据太大（超过 8MB），这次没备份'); return; }
  idbSet('bak_' + date, raw);
  if (!Array.isArray(appData.settings.backupDates)) appData.settings.backupDates = [];
  if (appData.settings.backupDates.indexOf(date) < 0) appData.settings.backupDates.unshift(date);
  appData.settings.backupDates = appData.settings.backupDates.slice(0, 7);
  appData.settings.lastAutoBackup = date;
  saveData();
  if (manual) showToast('已备份 ' + date);
}
function autoBackupTick() {
  const day = backupTodayStr();
  try {
    if (localStorage.getItem('vislta_backup_remind_day') === day) return;
    localStorage.setItem('vislta_backup_remind_day', day);
  } catch (e) {}
  showBackupReminder();
}
function showBackupReminder() {
  const old = document.getElementById('backupRemindBar');
  if (old) old.remove();
  const bar = document.createElement('div');
  bar.id = 'backupRemindBar';
  bar.innerHTML = '<span><i class="fas fa-cloud-arrow-up"></i> 今天还没备份</span>' +
    '<button onclick="openBackupRemindModal()">去备份</button>' +
    '<button class="x" aria-label="关闭" onclick="document.getElementById(\'backupRemindBar\').remove()"><i class="fas fa-times"></i></button>';
  document.body.appendChild(bar);
}
function openBackupRemindModal() {
  const bar = document.getElementById('backupRemindBar');
  if (bar) bar.remove();
  openAutoBackupModal();
}
function openAutoBackupModal() {
  const dates = appData.settings.backupDates || [];
  const rows = dates.length ? dates.map(function (d) {
    return '<div class="anniv-row"><div><div class="anniv-name">' + d + '</div></div><button class="tg-mini" onclick="restoreBackup(\'' + d + '\')">恢复</button></div>';
  }).join('') : '<div class="empty-mini">还没有备份</div>';
  const body = '<div class="setting-desc">每天第一次打开时提醒你手动备份一次，不再自动写入。手动备份最多留 7 份，存在本机的大容量存储里。</div>' +
    '<div style="margin-top:10px;">' + rows + '</div>';
  window.currentModalId = showModal('数据备份', body, '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button><button class="btn btn-primary" onclick="manualBackup()">立即备份</button>');
}
function toggleAutoBackup() {
  appData.settings.autoBackup = !appData.settings.autoBackup;
  saveData();
  if (window.currentModalId) closeModal(window.currentModalId);
  openAutoBackupModal();
}
function manualBackup() {
  doAutoBackup(true);
  if (window.currentModalId) closeModal(window.currentModalId);
  openAutoBackupModal();
}
function restoreBackup(date) {
  if (!confirm('用 ' + date + ' 的备份覆盖现在的数据？现在的数据会没。')) return;
  idbGet('bak_' + date).then(function (raw) {
    if (!raw) { showToast('读不到这份备份'); return; }
    try {
      const d = JSON.parse(raw);
      Object.keys(d).forEach(function (k) { appData[k] = d[k]; });
      try { flushSaveData(); } catch (e) {}
      showToast('已恢复，正在刷新');
      setTimeout(function () { location.reload(); }, 800);
    } catch (e) { showToast('备份损坏'); }
  });
}

// ---- ⑪ 全局搜索 ----
function openGlobalSearch() {
  const body = '<div class="search-box" style="margin:0 0 10px;"><i class="fas fa-search"></i><input type="text" id="globalSearchInput" placeholder="联系人 / 聊天 / 朋友圈 / 信件" oninput="runGlobalSearch(this.value)"></div><div id="globalSearchResults" class="gs-results"><div class="empty-mini">输入关键词开始找</div></div>';
  window.currentModalId = showModal('全局搜索', body, '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button>');
  setTimeout(function () { const i = document.getElementById('globalSearchInput'); if (i) i.focus(); }, 120);
}
function gsOpenConv(key) {
  if (window.currentModalId) closeModal(window.currentModalId);
  const type = key.indexOf('group_') === 0 ? 'group' : 'contact';
  const id = key.replace('group_', '').replace('contact_', '');
  switchPage('chat');
  selectConversation(id, type);
}
function runGlobalSearch(q) {
  const box = document.getElementById('globalSearchResults');
  if (!box) return;
  q = (q || '').trim().toLowerCase();
  if (!q) { box.innerHTML = '<div class="empty-mini">输入关键词开始找</div>'; return; }
  let out = '';
  const cs = (appData.contacts || []).filter(function (c) { return (c.name || '').toLowerCase().indexOf(q) >= 0; }).slice(0, 5);
  if (cs.length) out += '<div class="gs-group">联系人</div>' + cs.map(function (c) {
    return '<div class="gs-row" onclick="closeModal(window.currentModalId);switchPage(\'chat\');selectConversation(\'' + c.id + '\',\'contact\')">' + escapeHtml(c.name) + '</div>';
  }).join('');
  const mr = [];
  Object.keys(appData.chatRecords || {}).forEach(function (k) {
    if (mr.length >= 12) return;
    (appData.chatRecords[k] || []).forEach(function (m) {
      if (mr.length >= 12) return;
      if (m.type === 'text' && (m.content || '').toLowerCase().indexOf(q) >= 0) mr.push({ m: m, key: k });
    });
  });
  if (mr.length) out += '<div class="gs-group">聊天记录</div>' + mr.map(function (x) {
    return '<div class="gs-row" onclick="gsOpenConv(\'' + x.key + '\')"><span class="gs-text">' + escapeHtml((x.m.content || '').slice(0, 36)) + '</span><span class="gs-time">' + formatFullTime(x.m.time).slice(5, 16) + '</span></div>';
  }).join('');
  const mos = (appData.moments || []).filter(function (m) { return (m.text || '').toLowerCase().indexOf(q) >= 0; }).slice(0, 8);
  if (mos.length) out += '<div class="gs-group">朋友圈</div>' + mos.map(function (m) {
    return '<div class="gs-row" onclick="closeModal(window.currentModalId);switchPage(\'moments\');openMomentDetail(\'' + m.id + '\')"><span class="gs-text">' + escapeHtml((m.text || '').slice(0, 36)) + '</span></div>';
  }).join('');
  const ls = (appData.letters || []).filter(function (l) { return ((l.title || '') + ' ' + (l.content || '')).toLowerCase().indexOf(q) >= 0; }).slice(0, 6);
  if (ls.length) out += '<div class="gs-group">信件</div>' + ls.map(function (l) {
    return '<div class="gs-row" onclick="closeModal(window.currentModalId);switchPage(\'letters\');openLetterDetail(\'' + l.id + '\')"><span class="gs-text">' + escapeHtml(l.title || '无标题') + '</span></div>';
  }).join('');
  box.innerHTML = out || '<div class="empty-mini">没找到相关内容</div>';
}

setTimeout(function () { try { autoBackupTick(); } catch (e) {} }, 6000);
setTimeout(function () { try { checkAnniversaries(); } catch (e) {} }, 4000);
setTimeout(function () { try { refreshPeerStatus(); } catch (e) {} }, 1500);


// ==================== v37.0：小手机桌面 ====================
// ==================== v1.0特别版：AI 生成的小手机素材 ====================
var HS_ASSETS = {
  wallpapers: {
    snow: 'data:image/webp;base64,UklGRoZkAABXRUJQVlA4IHpkAACQxAKdASrQAjgEPnk8mUokoyWpIvT5iSAPCWlukprzI+SznZjqucdq5aC9d6k1glnQ0ifPfrL1/z75w1i+VYcrWH6d1X7Gv//9ue57cMf5H/6PPV88/1v/5/z++b++//v+j7Uf/Jo/+M/9vIJ/vc9H/r48/u//j5vP/i9Mn//xXu1//fhy87b/zxsv++0QfzuiH///TX+///wV/ocEmfCyE/53qWVWZ8LKrM+Br1QuZqm4PLjrPx6du2rC6dyLlkysSd21BeMydQMVKfowP/T1/Z/B4iZ2L9hS3djMZym6c/O0DtzZ8dlKKOX7W4staaJlgZK1ZsjirE70wM4JfFNPrstHBHVvs/FUMgfjcW7McVNr3nxrmrIhsbbHpW6Lw3UXZU5C0389vRUgtYtxvbOQfYL50jJMlB6YOwCYwZCGL/QAYE6CRCoaBjghnjVEful4x6SSRUVYqED7s403rTb3gwx9zz7Io1njYVZAlkqz2N7LEsCTpGTuyWZ6fJAwbrcFK9/Kjd/xS6liYlVR2o1A/FYfUVe5udMZssiZIg/proEUPS2/1knqUctVXOfClSEoKYUVJzt90dBU/udkeOvBGhT4cVRJcprWicPN73JltSzOFh2EW7CCq1uE2qwmrhMX2Ep8uYSUdRo67R64Bny5XtQf8fnPtvts/FqfzTUaiwxN+v0sd00Be9T51WNn6neKTW909aFIJrc9PZYI4rtcdqB0XiaUkERoyx7wOn2Ojy3O2Kg4AE3QdqEf14pINikHj/J2DWkf9SVFzH9DrLcU+5h42qqzZ/kL76KG231s2LItOI9EsBGy/cRgEG/pJFfq0nkX+dGLnSsvAhC5qVH6+wVe0P2oQbKpriPjCzh247X70zseF4C8BtSAdtwyjjTYv7Ar/uAX5EiDTFK5pe8/KBlBERsCHNfhO3/0bp+ZKSIvAvie/3PXcXCedLrAouZpT6YdrJBcGe31SIp1eKAmDlq8I1WMWVs+9ab/aNICLs5d3JLOwuU2H5Wghw1zVcMesSRXQNt1Xb24Q9G9RCRpIz4SHGmtgLqL8URQJSPVz6LGjEgOIF5kjSKYlXtuqG4GEzDPHlp9/mSJDeq09hynRY4J8i9q8TxZcY5/le1pITW4XlkpFoCcOAhBgKO+Tp1NXQxmMJMxJAjnXmNUqv6RJS2EJ/AEy+gttvqypgKz+qMj/1FrVeJlqhSM0YkOJZGTyRAndaKfCw7d6I6RbFINdaXublUzH3LuDmT7nMVy4OEiCoj4em21L0khlBKbk4gVkQGtLpQx8RkwjshWQo1LYbaMLAWKOpzVGYyDIpkUSpWCP0GcqQ9SpOiZeaK2cqTwZMG4rm8g8KwvWDf8BeVCkF7BmqSVbymjQcs7E7YuwCRHdtpcO5eR74csQbdLd40VQozEb4gdvRiHJT9vsu9My71M1lXOKw0eqtTI7GAjm73ZO0kAqZ5AAAlYqEHi7h9Wv+uu6B6ALLVjDO30JO/kfWK3hlkOI4HtXwW/7nfC10T4s6sS/E0vtFKT9wXHvTabji+QkF+710gbn3JGP80ycWBzTZJmpa62Geb1Nv8vjj3Bz5FxEgrZJGGOXI5FbK/pRE4KoQtblO7TPjRyJ14McuYkBmtVyhChOhn/v5184s0YCZgZn6a3wtkUdQDeNpa7uAd/xDcCsDz4idtWAgRveKcbElZyYuci+xAyoThw6PPgdWJKnGJB5LpqQrRyC8WqMw/l78qqW8N7p71txZO73IMzMMa83HG9PH5UFFMElmq3W+8qfR2+wraM0eRSjOCM+IH8n1J2kWHF5y+ejea1myxfac1nfeKwj7niKCj4XG5Sl8jONoL4ccq5TMgo5tPPfph8a+uOs63xysWeQlhC3632oO//TxxAyz98zuPXbXLTdPm+ZmiLve5VqmoVaqFt3d9lncKqsqHMyhBVZzfYyx6agXckCDBsOcjl6U8CYejtmEFXS4nb9YOCWzbMKOqWo2WqZx/9pki0PRkWx5Wy17lwMWuY+o985rBdtQXKdToxIjZ05h6ZA+SmrNZ2eHB/eZrhQpICY/M8IpqTuLWGtDjx0uH2sNznBUcvhFClxK4Ppjn9lQz3Tko/2kkXv7eAfBPQZ6FgBZ0WSB6UOP2HUkIuGt/TEr4/NrDQerz135MyXp7g/3I53Eoo+IGYyLMyoikfKG1hQsHrzM2DzagMMvxWOopwawhblTZjbYCd9Jm7LuPq6e5a137072BpZ44s2gOP6CMbPElRAB7gvnznKP7RUbiszQN78LzENCVW41l4vwXMdpxy1F1ANkOW36NJtCZBWfTaAErDlYiGNPDO//Ub/zrD5WZM8z8wfZl4E9qRBUMcRSNfdJ62A/5tbRYx7C0fLFOCVSZS99PO74G9AMdmvdkQYzPdcDNvQkh9hM6Ni7z3kQsQyPNTNFg7q5TRUI/l8wmFJayEEbIAh0q+7ogeKj0szn+j360CH/xVSTE35XGhVJN5UBwW4JfS4qNxJB8zBM8qWOOotQw7uVL2NYuZeW18UjNGFc+nsvDDDVC3JSPfvkahUcms0FS3Ie0As+530PVtXkSdGUbNe76jhHgqFYZZWIxSVXONvCo6XpCvHZ7JTAWyjSYRBqTiBSreNxcW6xKuycWQn1ui696U4ToICC/Z0wLWosuhTuGAYQPLKZfgUVRFiu7fTFEIPX+e47HFwIIYpp49RO0QZtGgdJkBvi+KzFAHk4xDXhF6wRTmQjfpXSsmc1fEcyIlpDBY0Iq8Tbx7BWsxssdnWokagR55p9jz9U6T5SwNN9c5lXstbwjHd/H+BfgGkCWkZodVNwN+AG08VEoXeyS04y92wFOTKSceEFM1IYuExKY+Yp+JObhBofLHtj3tg15qYspbc6Ejb61qxHG1/A7vkNUU3qRWzA7dcKSVDe418QQdHs3e6Uokn0HJUsbxr6xMJUMaXDm5i5Vtcz9v1WxpPfaUBuEgCOWrcuzAy/rlzjEAD6J3ITeDJTzZwn1Xj3PUTeWpeomu4CmVLInPiVxpUBC5bP0jdH1sSyfAJxLgUiUj7IT+Y/mJHbhK+FtiZnHeGpzsXSo6cMaqoyvgVsEIEf1aNWhR8olvzQAl14+m3UxewRev9bw2xVwncmPmCf1q1+hTgjppmiKLLODymGSMKVJwHhWtXu5wGun6MU2+Qa0U+WVm0I1ByIFQzVmoFmmKiBA18Td2ab2sinZXlASqFmJU5Lppa9BFAab4Hk0DFO7UDIpUInlIqXslNltXDDV2rdjGn1CPZ408S3qQWXKFVmLsOTjj6nZW9AUTwQyHX72ArbewtodCDrWpoxwImaKHpeZ4duWbwC7dDj3D2r/5WJngrw59TtvWITDWY0UExA/oQAIr542ynhbWkY7/dATDGFyK3T2pskJnXQXN8ZMJ+pvZitBJ2w/QKpaVnf+IsLGmsP2SfuACB7N/gICPEvCc/ve7yBSwWvXErSjToqaMOA+x/6lx8zaYFZcMI683zPJuNSvTI7mhOUpvx60aqI0/IR5cu3N9fNMl0eM/vkVijr0WUiPUXPyI5gwwvFJ42DQV/sIOclpcBINm23V3D4NbWbgOuniRhiwSV7d3qIC/FZvsfrOuJygiItUhQwxvHDDpM9IIolXGo1tdonX96njCVfiC1xOPhkCzYK3XC6u2lCttyYPJK2ysyERQw0QjRQivN6Cgk50YPg5JAJd9vea0hLHVT8OGUYHqRUQIdq3Yco2y+4z6VCCXGJNtYfyaZ20u9j5ytdd2HhCrbZr16ZFU74wQlIj2+YPzzoJIvBkz7reyaVYlHtwE2ftvaoSLCvJ38a0fL8qRDSwCEdYR2DQqxmMucADGn/JlrwJVamDwJ6hLAla9sn+O5L7VaCKqPR1qmbGorf5PjNSB4P9zZ2ci3TGlbkfL1UL1a3La51qPcDlNabumR4meJJ+MLOP7P2y5vRU2KrAsHdQ9PUPyyZP+Asi0lxSQBCT16hpV8UkvtJVBUAXg+qB88bpd1/X83xKWHosOBcySApPwfoq7+kOURcMeKmAcZ6UY/pUPnxQPL7dxmyvMJMXZynRZCAt7jlspTE770F3h11WB9VTR2rxqsZ+gAKKfQyIjyzLHFkbt7sgI5qG2k/F4M1IWvy3W2afwpFOO6+mmtrfJqctbldbU/Y63AN48xR1NUGSuln7uO8j9d3qsBKNjR531K+EYvKvrb1Or40IdAprF0rZi0PF3e5FtQceUbtXcvhJH515oL3TJSvYocGJaZEGcShJlmozX10YnFEi2Xs58bD7+vkcopBobp1JCnnWFbi+aImI7uoMysCuaJzNB7JM4H7Kbvfnl7on9gO+bBbU9vZ8YQmW89xxPAK8Abn3EQQrQ3/9RGpJMx5DM4g0+OfwF/Y9ByKVuCDbivNQmxpCDMXcjTkzboaDfur19FAg2m5IkaridEhJ4EUu0+7zkOjwGv/uExi9A23XNLejQhJgxO7hyL9rtg7/avS5UiOJnSDTc6w/Oq+BxwwsBCYdRsjc3HrN00t3or+DoDeYbaoLUo3wmL6cFdZIJsfyvCVE/NTpFxeOt+/SG5u8FY+xVhFVs8024h6L3/luoHHlZ01eZ+7VhQzq2d9sZZc+Y1OTrTpIJUSuSyZUVnkF2QNj7s1/mVvkiS6scWv43+e/IMcLobHTShDSCmTtcnG7XE1R/2exq6UxwYJOu4RmqB7Vobd1fs7UuROsRpkdPLci8g1EprxDGY4SyeynVVJVDbiXMvOIYlDWM4SA+0GZmkABVZ1SiJhttEJtgB7Nr97vUHYhhqKqvIjz8/C79l/soCvkqgBzJGv0jWHz/kfeDkjOP+f1sebRRQIdWq8g32HsYNNskiwyexXlihEF+Lf+7XwyIH8kQro2ut4EIj/uDgLoTsz7iPyu7jlQxHX1+N12Rgj3xCLweqySbg4ooL8uItEyxLbjylTyjlGbjV3bJ8L5sYNEOsPgdPulyN410OJUhJ5e6mtogbUvQdcUfi2HQZOq0PtIPw1hGx0D0wDTTt91DQHeiPvxYlXR6PW5QS+FXyiLRslv3A57MtMkS9XPR1/is533QxuIl7zkbY8+lD0ZjIL2NxLQpcZbrz7ROCtVQU6vYRQe3OCGjrJijz7uZKcSCFRi9+hdzfzfNkwKwPgXVuq/wE80IybyoRQKWDQ+rjzqmlSvTNlOp1IuxMcZBwos56lqcQha6uyB+HinX6/OE5kqUAhZwCj2CcNwzQvh+TU/4qcsFQdYZK+J+7rE1ywKow7EEy2S1IfK8K0jtkZRtn8yN5Vxkn/faFZJWKroMAYjBtopIDbf56xZqKbGCq1D9af9SUaMyM+/YFFby4HSw3h4+XcYi8g9kZdx629KpGKHZyZjysvdzwbFC4gqOi7qRocbEj/lVh9jdbyGirrCwA7mV0tfSmiJMVeLT6oerws0oGTUaIEiF7kwBLeJVzE8xU1R92pTu7kYsdaGhlDno6RLJao7gy3N7c+6WviU8YRvTkEHxSDD7vwH4vSvyjdzCbu825fpxflvOYbUk8ZLSa6MRFwD3Vv0UdJTqltoUelOj5wWXNdgdBPfl3zGS8rr4QD0XMCrqf5bEpS92ONupvZHcQBaoWDw9rbS1VQlt69MjyZdaT0c/SeOlFltyYJZEUPimEH1WrBiBY7Ys2YdGFX534dF9j5SVLSUWbQrmIq+1e93Kof+M1alD9Pv/pcBljvcAu9qb03xRvqgUzjUu9qxYoIlLhFHR7n1VNiTiamzF68/yAHB16CJY1j2vzyIgymW8huKSg7Zeoh7Z86tJea4hJAt0IPaYO3xJbkaD1xoDFcmlaCJ1ON0hY4RtilPHWfk6LVbsOgJ6UiJGL7jItW/KEiHnikp7yqJOxTGaRR16HGC/UaZjJcEpx1OFYqhViKXDnBCK8lrMzzksW7kZLVW8Y6HK5L2smVot9Gbw28++Lm4gnQV/kYeL87wdOjscwcuBDGGk8381cMFZFBX6TJg+Ggbgt0VHtwbAJ9YOETU9p/VRIo/ezWpgJDXkW6jgsgFzXkqcV6UlVXs5mI4yBcHgSrariyJZMFvxPFwzYWAkLuL4aNcdckURrIG6Eyxllyx2nJ9izf2+GBLIRP3n5AkO6XdKTYzuuF4RP5HI0Hp5BaZBmeLZM0SCgiH0GSofedaNX09Nq+2c+BMzcuSh59yCN0EXLvPc2LGhzh5x/ZEu5d9i/W4rfupaFDWO7sQUDCOBGBYMclf3j9A8cxVHGgUVQ7bToTxipEFQg2C/Aq9xybzCm38VoPCEfAVygqoqbdYRrdzUdjx7wjxOltzhlqk3sTiJtK7WEChmabW0PcnCS0p40wEwoI7duUdMfNCyGpVbiLkTCjSvqrRIz7lF/sH/GP6xQLBFaxYPJNm10k86XmMjVr8nPBs76BPCLXy4CWU7UnV/MTAyJPFSRGhvOXAmmG3IDtz5zbRQLPpsF/sIhvF+p9KpWhaYRXXTNNXJY9CTme4TIgv6HPQYahxkUONzhBV/A5Lh4xECPHOiCRJGCHOhOlzVPw5e2PsHQQxXJMFUZVwmuBitIP142cBWEZZ8UouP1j3NSa/acXI9v5JWk5jjrd9cZRxyZCZzvDajQTD2CVJYGNP3UoK+ive7ZTNWg1SHN1MMoeQA8K+lTfZ9IZWhEHQmSW8zsvsTRF1/jtaWD/B+eIRiFgDNV8jA5i/VLh9jSeE262zyRFZ7nZzOD8Pt9d81/7I+o2xg4Q/9clqzQuyiJyXa12M1UKkZEb7+stYiRp3kPJ5VNAL1Fo6BzuD+MstOsYLeoz8+RpjDFUFcKXCRc32fLqroZqqWQtaZ1ENLx/o3gbm62NAl+Jt0kln22nl7f/sshw+Az3moDSs8BcxOEC3yZ9+2vK6Unw+rLzkoXe4VRWOGFQjJJbbV03w4MKGfOq+YFNiNN+rCEoMyzbuxnqHFjgOullkrXtOAa1eiLYTQCkY95C1eeGlmZb0eMvusqGThFPAa9wQlAYvNbGuvEd1VJFkjMm0XqJCpvM92jlseA0+tqk31qPrIXOd1DeOMrFPx1I8rHIpGDcXcOj1LnOOut1gwpIAn/CWNarZP5FDmvPPw2KFlO7cwmI9aL5Z3ijc20q8ufo3kg537nhkr4UFhMDoJyonTt4t3cVY+MJeXdlJq8gjTDqSdneRvfmTG6E+HKPaq6uSzouHp0FksmNve5WaWrraplZd+JYdIQL6Wb3vYTSiHawokFDcdfiQ1XXFg3Y7rhTxbMt3r6JOZTXHHvwdu9OZGwqYqv8ab+VVySWphQabpF5ivInNHdvig23NnJkp1xyLFQ0EYCEkp4u5dqrLM6ptLgkWv0txlxejb8rXfv9iJiMuHxOXcroimtToNq4KRaaQMWk2vXbdAEPwv5GD7l2supgiw10Z2dGeLQzNtLnnJCwXGUPx+znoBB8Cp1gOYNFp6W+99jyyUGEqA+U41RGHYFXeJXtYVHGe1NP5A6bYBll2ZWwbygo/O6T/du5bc3MlRKZmYxMvOxpikKCMwGiagWPThMizB8a3OfRklp6pkDhGaxIc5mBkdyQUuILRgNzays+d58TNgAP7z/Wq9RbRkPHklRehGAALuMxIVjYb4bQ7Zb7n321i2ELmECON523odiuek76gKfjg9GXbDi1CjlacgNjiKcyzUcTgq/PiKT/1yVd06Db97oyK7T50NwLUMvWdC0bbSIvrDbr3AYHCzwPV6JCMLydRLDyVm7ceKQfdaY+FyE9ZmZZOS4MeLdqDIYDrbv+mO2q2AASBQwAAFfLfMRYAdewAAABXJUBiQdgtWog7Q+4R1pysj/DmQJzL1G4/icIG49/SSH78qPUR6asZ7WsaIe5Q7N/1/BlpxviALFik60GZ8JaAwhFiW5qMk09Ju6Nn7aGjcSfIXIdEsK+9lsXzRWAVl+yZDdFXbshANa9shAZmADTy6ZgABM6wZOiQAAJAkO466AOaxQyrYN3rX4oWTtK2uPkwWA1+GRbUe8/h85GpGIZFe0kCYTM4hq+GgaU2Ts59dnON4iEaz2d3DxiqpvSgQrsHxYQHkRYtPiOolmvhcl/Z9DzgtbGe5jAaA4GrMj8aeAAJ5G1r4JsgkQExoLl1LYlfPAnDAQXY01wG43FLsg1qCj8SUEmoa6OTffVxvxpZ8LdVY2TN/LijmsLi8asR7jetYjTvXqyYsr4W1/8d00wzA/bkT/PwFgXq0l6pKBTheyTGX4REDhATw7jdorfOl7ek/LGIFqej4+oxHcGWTO2ZCTXR4rkMR18bATZN65Fta7dRw9RgYTK8seZQTuveK+e1zYn+tyKFb0dY4qdJArcQuBqJNLIuz8nFFgt2h7Pe0YDDF3QKErKfToTWnOVC7W3qy0j1sCehDFHHhwcrfliXHMPNkzssny8FGR5dp32IN6ezGs1w7AxP1GY23D+RGx/1dHFLbpuXzyfSeN8+SliX8t46/J0nFlTUfvgT8hBIIIv/zz77fe//HlwAs1FA2yQ5MewALVaKQWzMREBNpuRSL6aRG/ALWZHnr9i7wwZ+LZBiWickcnmGeFSOU32iWA7kw9Yv69L8PWi9uENNxR1d9gcaHwcMEVPciJXbPbQCFrT1rAEy4gDCKAYiy02EcfSk5qLdyLa9OZ8fpA5p8vpRIEQjuaKHpgRRJhn6DU4Eadb1ZWphpFUYXWvLyRPl8FPcVFZnBHRvvkNBpejsuaz0j+UBBiaWUyUziaZK5R7IOA6d7cNWvShxQ4kRxubQmWeqVYMRN9fUWwAMm4AHG5EO1islZ9D3RcTD3CspF7dvSlCA6NPgpIEOB1iIbLJ+JimnlQlTpo+kUE5PBokAFBW/zsdIqcVa+iONssArqWrYntl1jQMzDpQf9d6txJF0pFUTU4Dd5wfHHJMHQgso5RplaPYIynoZ9iCcOi8sNRR5XfcWYVbcqWlDVbKWIzfYqjXTn1lg99Lp736l8eVc6rRU2dJanKJ+2Q1pg3jtMb7/fm/MvQuTNamenKdRfjkxWx8A08CRXSygxcBv+eeA8VdUzUActuzedis9V7gQjVyRVEaU5t5YVAlD/f83qX+n+8THo0dl7sO+KCmalz8HEU5ZQd4Rw8b4/HHsw0XnIgg2Qy0LVHIXDzuP50Ep/WiaKTZwrGqPRfyXgUQ4ulTn5I1G+GYEeQf6aJONmgrZt+PQ1h80q8Bp3ICOqIppwkigLooiUmYNq38odMLWXjcKTmrBlNbnmBq9CTemxffwg/fF6YT6Rg61ZqBvjUARkOgBkzVxzsNBhMFktVCOYgzdTgPdMkHE7lF1Q5bA9WTUlfQ9rus/hczgv24fWZnmY7GEkPmJGrnjU/engrul3TQixAyIJXGUOqUA3iKySsc16GGLtxspV+7XxNuc6VeV7PehcNS/1rxDeeACtL+YEf00IcvY/+5HiTg00lG8oODhw0RYOgEcndpVxEIxlss5J9HDgfDCE2g4xZOVii2WC43A/UQPjFcRW6FRYATiBMzCVjSt+qKxhFk9Yxkrs2W/Wmm0iT4UKFpTJMUi3imIxSAsQRg1316fzjfowpxWJlY1D1xUR5ctM0bVQvk0FCjf725HAycKers3D7Erjhs6XwIDgbmeDIAPWQFUwpPqADM+qIY+iKXwCQYIUXezv0haQybn5WCWDGmd24YiMja6yb+PukBJNeKBNNiwmeEMu55/+ok4aKMt1yqGvHJW/jAUbEwyMxOLxXrop11VnGzBs6vCgsN/GkmvqBC/cBYw+Xf5oVkr+aC65YMFrBfHh4hX9NWmS08c5IkZ1vE0NfVr6IGJCHGBO0D6jPaI1ZHk0l5iD2T+M/I0RlfQjjGQHbT92M6d3wLZWyV8t6jf8VQEgsTD2QhJgAe/Qz50kVwgW48YCgQZOamzHZZmbXEatGcS3KpwAQLSVPBhUrsefDUxC3xNAzdhj159Je0LfYhXVk0bIVVBANNQQNdhHTaRMy8D5FxCEdc8S78ZTuyMwOZs263q6Av4FbtRhCOUI6H/BTpzfQ/uxCh3BjoJUZCaTL6fqGMwN6DZKTR064VYUGsBdaopqPa/yF4k1J/mFiJZ/RcyCGWXq+o/X6AB+p8UedOVrAcoLwoio1bqUwg2N4AojDjEt6MJBIfNGWSdcFqcLeucpMqOV/WUSzHRlCqQrPKkoyhhnNwBHacAMxtFMcf4xuvQv8QAFPo/wBeK1rKgAF3AEyS0JIACq6tIC8mc3WRFJt2xkZ9mDV6mq0nrJFc/vdZSAZ5sJxpWXI7wA0IygfWh38gZ5nEDS+4z2NltEmzsOobx1mV7tBD9FjGRAMvN2Z663sp/T0A9qXQ9trIRvfLtCm7XLjXtMFwJvLn/sgYGHG7sg8FUFcJ9kD22cAsPhQlMU1SXDWyScWqVKUSBOVlVNUJYhFBvfaSgWYrVxBHOzedHk2g9/Pg5YIwhMgc4kWmfFje7q6dppvH0jSR1QN+3fYiLoA7xT+pZlbws3Tm0mXydpgtmWLTmrLgYY+RqU9++K8wD/qoNKjoueCMSAwx8bTb6J9gPR8ANv+pHM3CeBK9YOZZ37SXWOwEk+el9ksbmWVjvTJDkK3zQrLQcgO4bcoKRQf/v9ncSe257SIiG//mlUw9xd9xraRvOwcQlcrPMa5lIR/LxbnOFLV5bem+4wh1F9ecu4mmU0H7im1Zh10usrwtMSGXg/PdCj0Z+yAAAADzIZOIWGszwGg3lHsLziFIpqe8j9pZzl+vhMABsyV+/QNSW08TMUijklxj4Y1Q+2q8j1+DwfFGLPyek33ztfwuipydO4o6vMR9DoqurFebWZ0h92JkfKre+DvEO6Q58ma1brQgX30A0Ate0tDHk+mhDbYwaChxfV/fay0JCLscOA7ADAI86Oq2zu0/RoEmVSawwW2ryKko4u7s8no1lTpwMpx7253bqJkdpFexzNpp2MD5B7ncVYSUUUleeuFQwbF5vIhEBSzwHar+WhKoNYtNUP3nS6jTgFDgK8DdS2mkz0B/JdPxM/bDA0m5VoPzxHh9gJZbAbRpVimd7/X2c79tcGuraU6wrb9+IWuLbsOhrDWkj++s0xuFLr+KBUXYDzf9JQ/tjoKoUc4vHZnm97CD3Y9uRc6FVcU31r3XAgNDTemXOXfC8kw/toimhob4ty6FDNDcSnPl+Q1r1V3+I/Q3ITDFqIShHZzW6q24zmZpoqjxMGHhNKNtldSsGY+/ij4O6hd5hA0SDtX5yv5yfqCap7/FefJ+MJ6s/Ew0gaMhtgfPFFsC01lya+IRxtYHbtW8lSTl9+pFIj3S1Bf+yvDjv6qhy1juknBjUmCGmqhWvWqjK1laYM6N0iHbcchcTkkDsP2ApAuCYzSfwA6Va4EuTaXHTs3a9NTBxXxdnwgKYLfDXMO6ZSC7fxB9xM5vY2zk+NzefwtIT/v+3cQAqpoO1PhyeJry3JEM07+506icZwt1ez9cvUx7Xo78fdC8WVReM+0h8CARW4722fA/eriwCHBUqqCmwztQHgfGJnxoW4jBspmeobCc/ra9GbcjXRgylPTnzoFALwdF3A25GskRYRc97WpZaJzowppIJjIHQaw4afHmGWOYrygbuyYhCpL25CBR6Z+gjZVzDAmn0ES4ib7Ws6Y+t9sUaUJ6y48KvtoAeJ7kAqlUV1ZPknedwsuaFN7cR3JNTIh7IJ5piyI1viwNJ/IITTTlCzwOKR/OIXz9RO25MK9ylVncN6Hh8TKtxJLZWPXDZHkCroFdl7ErxcBry9eZZAZFZjqV1CNHixcQPxD33616w2x6IAhBz+/RYpn270FqHtYjhAPS8C27TsR5TzOFAqjzsoOWTWRygGNFTocXb1pI535e/Z6/JR8v4YWkf1Z7sJe8H9JYtmbEAVCkzNGiB/X8hxwSG5+64YEmj3Venre452eTeSJG2vpIPVzt0AjuXknkOqi9QFgiB9qNsHkhbm8WJ7koRaZWfZfWdyPvW72GLkWEt9+23i6n//1A9SUC5PN7NMOQ/JasDIAMustgNql6J/0A0w3Q0BC1JUpnZ8MzcidcB+MCn4F4jAmpao4ZKxyOCNrIwm5k++R6nif719Uu6Yla2H6GhiwhozQDla1Yn4wMKOkRDc86eL+x+zk0IBIrdR5Opn9jwuhyJvtXYSYHQe8c+1WhVeQgJnM/AvXzQgds7Hk5pC8X0Zc4Zt2lmWtZD3vD4BdB0vYElrInGd2N07Q2P1WJlWttDCiZPdQ6iYyl3gpIPv+J807vPTImSPIBGAzPjC1vkQMPQ7+RlM9UbsU9sgp0ybUuhaKeuqEuroAEEpYSynLldTzmAjrYmytHG+5KqN7Qp+XBjiqQZNr5HlJsYgkjxMZ8qi3InjnMBiWUVYpQ1DQYcHf1nuPuYy3T0OJii4eZcjw1UHdX7LhgxcK7COU4x+oAJJnPimVK8Wtp0cwsGRaiR+xEl6Smba+TD7kTkZTNPKWhZvIJ7CJ1T80u7/1JpNRE/FM6qq1it6ur7MzYv4ZEH8mx2yqR5fSy97+2nHTMX0WN0kOaHwUQU5sIged7Y8QFGmHzL/8QzT8Yw4AAavdEahcwJlKmRF9o8c1MmPtdCJEf9YjL9Atl+IPcPJFkQl6w1vdd8rpADYWIxa+8WJ8AQzrtOn+VFeHUqsXZ0f99pydQhSNzDLVOqfKwu3zNsp29eePSyO6RnoZU0jd1NKKpcHweLFI3d6GfCceDZop89pdhtF+RVP/QlgegBHzhJhfGVjPQIV0XRAZQ7dj/3afea14dLArCOl2BXydF6fPyear+fzBeRttc2M+h6jXEknR0hMtO5sY2Pql/ccZdTZwiYwjlX0wW8L0ZdVqTCjGryL2igib0ocgOLAR2cTS7bkqFJD3gcCxYBmQljc0m/kGqMbpxxMR2lt6oQVCwHHe31jr81kNfVerHdZXNj57iXNSINOndRJzsV5IbBzOF+2DmTUugbLhwfgsN3iFZ3O38emYS+0t1u2h0hI1wunxWqkTI+JhnqXaAdc/A4FzecfcwBnjsFH4fNgqXylhsLjVviE9e72gXlxgQ8pOuDIDPyZMLL2WyRMC1m2HKuNU9cWmXVS2I/nTyGuzCPCmEJu5ZeCema9qac1ikHDWWt6JQlNNwCxhj1+OUSpxESiuttygDkiUjW3gHxis6vmkAYA+XiUpHYGqXfMgQ4RwAz3RvaJPzLC1aei1lHI2HoyUGNWrAt+r1D3ejT1skBO/O7NPUQ4Y+nUfqwlkbsJVwpt99s9OpyuhRdydPRwL+bQGKTNmIccvFDsqWGzP0HQgOuESVLIdyev4NZXr+jw3VvEzrpI6EYr3DVs1JNH6CrK8h4zcGCKB8KIcAuImKOvYTQ7SmF13GcC//gmnhl2EFthiOGWsz56g78iCZCT7jYUEahK4RmwkPnvmCS+IA1LLcRP5HGwKi5zJIfvBLajCJwKVHk+udiprPcvZ5tVTnySQC4xznolItatqQ87v8L+2MFsTLxcZdlYPdMSpUMRQTXjT4Ii872OHQM7KfZ5ZScOrnQ9osGI42/4CA0VAkrY4v1aC6rDKTemawoptJGcMcb/ZCtkeay4KtYcuY5pNm7R/wHoVcfj+Tnc+xdchjIGVvuIOeuVX5v/7HN5wTZYCUM66oUZwaaLnV3uxLhW4AvUyzACpBupGqtD4DVOpy4/Pdj7+05XRReWWBDZDudJfdLltt3Malh6PLkzgu2INhVbydAqevZ7H9XYf3L1sp2z39S9xrP7sjv5RU8NnLctbVGWzB6HmeonaNA2IrKA/mJp25k+ZdgG8NoJ/2LOs5EIVaxBWN9savDSuxXML7es/RCNcXL+/qngCedpPmsqhqXqOp4AmR746Vf0y+hmdXY+f9b/AIhZeRBMhdbB3AvNgaBWBMLr6ImKb132ztVEnnLziM3hv1MMxHQzW1eVaoQnIwfSRUskgazrsT988B2o9OLVxLAYEa2aU0/M2XFE0GCg8VN+S5igqr2yX3GklsNy7ZWayvinlpyxvyutSFvOeoUmm06DWpflslYyy97ayQvS5uA0D8JFTk+qyPdR491WNLQzSWOENGUwm3PKu9AclHUQfKfaDXKGXPzaxFaCn6EK9yBzRXZ0zojNCZgu4HgAhQwtpP9xDJ31BcWt9mUt7lIrfYRwHzTaphhvEny/LZmZEDsYg6vYkGfhMypR9kQUkc7U/BfYbiN/vIXbMXwoGAsWeME4tr1t7BIEgORk0XqbUN7taX+SfehQ2R27hZeG9F0USnJ49gWUgjpWyRTxrasiZ7inI0IpompZWhrdf7nzCeNiiQ2q5jGeQ15UFzrUelP9ZhSHSjH42OfNJLXj5JHWQIfhhLaR+bjqbNXBkXvKvOs47Uw7s/m1UPaf15FhrTJQNHOWfnRKfeKNGGC7IxMRQMnSZ5ldrco1MIYU6v7hj3W85lbIpK3f9LCPN/Lply1d/supNFVHvtRrxrdfJwWV4qyOmCm2JF+vv2aogagiJYl6IC/dtnWYk1Lgo6logOTDKsMdCthUde4imYKeKwMspofOGme5uYJV4qNJPPgSFu0fx0VPBGjjySdtQReurNlrFwPNNPcq76J/yDZJzFZO0oZmvML3GOuCwyANHWtvRpvTUDKPl5lxDvu3SV26heoSR++2rvIth60HJAkaR0FFgGouS9BMw+D39ej+5EoW3zF2MM8X3E9bfDjOfyGcD7jM8BZpGoCmiAKfoP8UuKTLle7JRjp+wx44vTgErduk0MD5PbNoMRRo2r08dra2KMelEZEy/szkAY8eS+30smCUYo1z3wfFd2ejorDUQe9pIGMxS68EFmIhY5Ge7uWf4uT5riyvlGdn9lyYSZzLxFql9iu/fFQ+pA5GTKoMrrLf57137jRrly12farJl1uEAW9HYaGQA3ZTb+czj/rBvnRJ8DKa8St0E6F8EDSpnlrRW5LaTp9yJqMtnKey2c9XKKx+HooQ8CgyBcJEsYzzhWLAWuvOatbvPb3dnFO4Ln1YIAJECftlh1z/h9GU3Z9FJLyze6h7gBzEg/Y09pcf7YppO9Ad9HVOKKTp402/fpz7uO4jlNdJwwbDmLZYAEdIlWQkDg+e5NZF5PhOL9F4i/SFf1JdF2pev5S6SIKAAktnyPliX5mHsIIKf5et1kW/yS5L/C0+bDnQ4NgbvfIh/Hlstv9K2435wczTDh0t0LDTKxOxiRDFaVeeEIJBeqDGlqzxf+PV1z/yQqsxNuip3K5nwXddC/dUwxQdvD6d+HdkUPzvQjt/Q9WguQXcZL8t5DUTyVSj1YN9yNbHtSFrKS6htACi4RBLs6bQ1TbKprlExVm04MlxMBpDIKNj5xeDppHoHD4pnAF0H4nhGKwfn0AcoVvv4mMy6wcxTjgMhnVF/NN8QbGtTV5nHWTrFt7kO1yGZeKY70KkwBujdTBpj4/dR1JNvAnb0rLgIj+hlv16jiSRuWKz45ObsAg0JCvcG2f3L1NYQMA8wBgQ3sfNNcuSKElQnaAt1sJn+JJz2eIa44TLVNojX3omeA0OrcZ47Edx62W/PdUphmE18qkOiuPAuFBZ2pu2vk6Hpuc06X8Jv5sqolYYthVFmls+A/NzN38dOrlcOX48KW+DPeAp0+DRjDvNozmaeCP/vyGUb7eZ3LbuoHZORTAGoHRbjwdZKkTqRXTTqro1sRi87QfBGdUL9JvlwAY56l8hnZbCanq9J2q2qOhNpP8BzXssC9E7Ehp/RNVUad+QD3Du2k933swVKQMjT6Sm61ZI8WFaMpjgl4MT/8z4Y3nwKQJi9UnloJkXGRz2XSX8w3d/5I+/QH6nK5vp9LqnYduevtozF0AC/cn6+STf2MOILIEXzZ+KZ3OD6qJcAnEZWvgnPlDW2PAMgdvLTdNC4nxc56YgzOc+w41V5x+fiyN2pu/qcBAhm4GIqb2++8Z+1qO9glsvI0ZpoN7Loeez5d1qA3+OnUq/V9VyH7TGF7mjvUDTgnIgBwU3/IR6NuygPx4nQT3XMLSx+O8xxsat7a2nBzI3mojIsDO2TSE0gjmIANQlw4xKNObg09U0yjZnsHcInYK4b4X0JGoIYzUuTfTdkJ9NGwGVv7CZJIiBvrKIhgB4lG1T9lqq5zoRJ6VLn1fWThShlrZ8BlKhAy33HsTrGxoy1QqUFwiPwv76jm6RrSfisvcrKDr3sf11qNdx09qOuO49uUrvlYqIzQB3bUXR2Bb5UZHWiscUNPjS6zhgxqpvucbW4ILqTDH91dUbEXHZROcm1G7Ymd6kJGPRpHu2ISWJSuiQiwWgYLP5qFuECwsfzZccgbxmEJRO2m9ULFga3njAHdpAt8M52VABhKSniSCL6ILUZV3of7hK2g+gmDnhGrVQ8fv9pvPSWd7l9LBFeeqqCihSVKZPQpefTN6DsCUkLNA09nGLK6MJTWmI3lfh4Gpg5MaHMYE8VJ9ySg0Mnc2A2gUgO+kSz1x1wU7uDuW0kEj4WPc0LWr+S4zHIQORDzJaIHPLQdciKITh9k9QtLjhL7Gg/1GDLaM0jac8G/0V0Kh7jDxaH4r+PnQMibHC30kdrKAfM7wAPaH/ilhPzdw5DLfSqOyfftziUZyVCLb4PnrMb29erehBvQoZalYKDm3w4clptBakFoqpswkqmzhem03lxp10ZVsXRWF+w6GuWW0/R9Q8TMVsZlIMfW2i7I1y4aJBM9Hw5zljOjGrD84UFLgsiCML4dV26rwo9q6ZZ0ApbbXk8C//ky8rxlrDdn4Mh85/ezQ3yR3cbzN9TxIeqPcuems4kq4xMYuTPZn7dzpCtzkb7txVN405DcDxyP2FL+wvCFlsBCzE2RT3Qzrw7f4MJYuUp1B8+BcHIJf2GIAFVyT3hROF8CAmjZnIevgetPdSCINfeB4zDpry/J33R9bO8A22iqHCw8zK4kk2wBfY3rz5Jn6rJVGMTAqMvvRMS+3Dg4p6GbM0gVJ+936RFVLF3yIsKQDVcCe3UzxVlJ0ZR3awkETgaQiBwI2eJr/+LGLRQ0MMm7cHnyBWWN4ftrOkq99RVBIurpIughKzrTLzJYnVIf4+DSLBCguPCjDjFSM/S8gmtzmmqJvC2Ed3ujr72KUcuBMy/qQbnYRsfnD6QpDorx4dn5wk73Fz+AUF4ilFK7JEA2+hAvg5ksStzoA8v2CEHftVG90YeJzpABjCccd4EkGt/p4f197ukrG8AWZqmITYVTDZgK3opBuv1FoStbcV/gL2KnuxLHRSzHA/74eS3rouz8375ytddgoM1/+Y75khzFpp7hC8uGCO6BvXRDgNONYjWRtN9VPI8PCH2L/pTHwsYVrIHx5Mk8yKtxOdM3Dk0pOEBYHGYEMMvByGeXU+n+AbBrW+6MyxVSlkWDXUyLsrGNjsDux0rs1VaieVfPxOf5pkrv2V9lkAjIYYzrZKD7hFMxfPvcLGRYZWHKKa/LAbPwGjX3Ogv40vk4y/aSHXh51hZkKs0AxvEaqW/Yu/F6jy0NAKdBjvYPhbxhPRH5MBzZM5uWUyVbLELtO7sN9s8NYvjfoGDiAsV8m/FXUOAMxqcZApSh2oVjgG6+qrf4QfxNSwpwtVxu28/rHUdqaS1QyE0iNGCLdpLNuSPk9SIQwQlX7WfvaR/kqb3b9ba5RKtUQrhCkRWm7w3MPhLtbUWUCX46COedW1JX4d2EGfwKrelkUvrFYdCzHgMPKOgigwJEQYOMn0FZ36OOT32eyDpSK8rwXtTk+EX8UotxS8YThGeSG8xlphKl12Ar68N2ZWH/WRajYnRogXP1Ipd9769UIdeAYDAqLhR2jILjmI0qA0KBX8TlplQN7ZzlOR09aQeEL02wCnYS330pGnQFV+N1+oYwcXTOs+opQEp0ai534anw+ghTejbTCpOvS4MyGqva4yKg/ww8UwSpqXPGMgr0EVbOTiGCV3BhtRGM+wmef1evB/KrpH1uOteB5Q3el50jAgvy8usDsaz1DwZ1mOd0PbcYkWRJlm2BR6wXuJ9isCDbFo9H0O2uFszR8pazLaht/0H1XtI+TLOJwTU+QHC8SBi0j/cVl12g9eUYfQRTyFabc27GV4jmU09u8EPi+khEahzlOHLzp+NZul7K1Tv7H0IkY0pDKab+4o33zmEIJe7MbGNMHGSkpX2GDVxim/O7cOoTi9olDebb3S3IH9bagg0EMDvwGFm8nBhoAsd28juzQeZRsazGMGfESyUJ446iMVXwYZVXahn1CVJqIbQmpaVTXTmpKID1tNEUMi2ban5aF5f6AUtLyDgvyXeqoLbdfwQXv5bQNns7czh/SVVX/mMbUPIw6SJIBlignNVmeWHMoDxbmkcA2UozMjagUsuwaLI8gNF1Sq4BD6R/V6K4+mp8MlEevsTqb/xBT2Pmf5fb1m+c3DOHLVq/+HGWUno/PSmRenJp+weuy011zRIIZaBLMTVHWwhACnWCJOcBUK5hNH5c+Oi7J3UIgY+bldL51sHNy6E7iVK7uDivNIag4v7B8Rj+NH8Rt+VmTxjIOVl38x0jFfJ5Cc564vPrtSq4+cIX2km1v21vdrM6fkSutert3SrQh1kehTfeOzQ+ryOVztApvfg/V1C7i0v6Fbh9eQmusLV/A+HugDm3EE9rV9mwbjK+L78clbip03wXXq6vv0Eatw/JsBbDEemIekQESxXnqn/a+jSozk/aKoqFLwvJLIO08rxl/NSOATaQ9xWRfZ4zDVDMt5tmHmYFIzvORIBjMlCU3DMccIwsHou5wm0FhOdXmjQYDoXj3lkfk1Sisy9QBhc54wnIs90gfSeJ6cjg2lT9idrr3tNRGPnlqBBbtNvsQstEcseepekedEyBT9y1kppXnVS7BSsWhXtsqDhmGly/LKzLATKyPdnIbPoFVuQ6jUkOveK4mLaYUzY9JAOqf7fcnmzFP9vIVI6ZZakCrWPdPu1O63VUkKhNdwHzepWDYdULbFlnY7o31+wNTKIg22djVOM05xdR5GTPMtmmpX5aE24KLh/0Lm/G15O4bhEoMtelQFku4zKp0Bgm4V60JVkVFZS/i/JDikvaTHDfANHiqQ1s36RqqNUTuyn8yD9gALbVThYHbOcbvQfphRwyirDocCqMz/z740fXOrmTl3ZT7uRrOw9ib/aSYOdoTZYw8mmZBmSJSGYQk/9EgsB50g7qVq6gU4XoccLAuXnDz/I2yk7tSoqcNxNPJcMEKRPdjX0yiIKsjInPJmrBo8nSIAAHPZlF8KGZ3Dlfy3NPkpxcr69lCFC9Yn18eUWjKYu5p2LwL/YO46DQO6IGKi48vCq2svh8Jln8FIIuvgJg7x1azSjBAL21eBjYw5lrHr451XF6nuXJuHGkH+yvhwgGGxODno7Rhya85kNgZGf15wilhKoY5BX/AKV4dosx8DJc0wrSlzo2NJiM4c4jANb7cMjYuX/UQKreAZFgnJvt3Aq4bfktaWJqCDaJ/e3L178cBWSq4h1bVsJUjWE9e0j0/vspR63RMYS6PU+mrIrKny5AUOkqa2pgnEsIc7XXpIJVKNdJ4/ClXx2riaj07TJx4g2B9s8z12ZKcoM42Tfs0PPKgJSSVKZADZgTloq9Lf5NUcoeUhY9Eqc4MCdQB/kltrLDED5Ig6oGfihoZTyrcHvaWNLkvb/HaCaD888IILIlXYYzh6MdoRLF5PLpjQUScmgvCiOjnaSpVNoKdwdvVw3gLhSAaxI3ntqKrhRlauaUXKghfyqAYbFazM3f9rOr4ylJJJ9q7BsDu/mKSkgpj4R0mOk0d2UTNZrOLpMHT5ziuzNmntyVuxHnpRoiC9HZQvQXvPd6cfzGuOtc11qfVyvNFAaBEAXytt6G6DIGbZxrPW4T2dIFRT9D1hl+SSw4aJD6DasgCpV4d9jMqiVsisZ+6z5nCWJvM2jF0VZvn5koZWOAzLVSvBdp09LSwphGFR2UY83v6xYJd2FxE2S+1j429SGizRl8L4rVJUStY/DzDD0F51Oy8sGVPWFV9vaJYNYf7LvVmvql3ldGVBBGrQFSl0W4IsRpdHUzgsukYaMmkbhABVo2fZFMm/WCHafIIUG3/Qe/B/3PnzqsE3BRrbRtYBXRWHuEqiMhD5HVt196HuyMtFXA/nPXnBRcvX56k9Hf9NJ0cLk/5JdFUcA3W18JLPjMG7u3pbF5LmNlaJqSWVjJoQtN4F34ICRYvH8ueiyIajfsJMlBkpDLQcC7r7j7Lg3aSVj65EOxIXHd1MDBAOjtcZNj8SQmfkDMZm2wXgDQgELXUUs31Pf+nNotN/hVLubdQxUxGJJ09PLiYHAT5nIve0qaF5ivAGtrUwFf4lq/C/XN8Nbcx31ESiqapNQfN7GBQdXxgBsJ3zSk4rfgQPNx96K+4GPxCcB1/pjW97FzQ4nnaqKe+vFwCzfQcFCQJS3kspmONuMCkaz7CikxebnwxyPUd7MGOvRbp8Wz8jTejv7fud5YuAJ1dpcPJqMs7ynzLy8dgfBGSEraACOJn80B8otVraEYPNKhIEI5d1tQ2epSDfST3Srs1tkefr5Wp7HYTdeKwPm/OPbH+Y2PjCjKpk3ZfV4jqWnNn7XnEYUP5rJuR1onGzk5mOW/J+VYuuTMkl8UQJ8TATUbKjOITEl8kGE/F+t99d0axAEglLUzyHh7NlpomlHMsriNXuyu/cwPzxI4LsBapierqYvcTtkLIy4HiBqjRONPulVCADUX64Iif3zpYcrT4glgsUDibTUyFy4CEvblmdHT4wMkklWpmC3CwfRquVMvJ+KOq0SaA+aZHNLDOLnGm5LZ7ytZEq0Hrhp18+O6RBT/DQhHteTVp6MfZGsLai5y1/MbDEWZlKBdFGw8X4dfAqrVtNSd9Qo+fpzCo2+i1TySBfYALAAY9fswEk5gZzAjTPawHSlrlgHlmLiDYZRH42u5CfB/lh7NjU/kVXmnYo6p3AP3rw35Wp0WrKuufepxj56tKVhAiDD5mVzjjljE0jJnX/bMGntRVqc/AnbMBh2ucsaJKbJ1pi2rrvrUdnaiKzjBQ7CXyNyqV+S0yQ2FxryvbZEJY8TgphcmYUfP00KKDKWVlNBD3jTv5ybP74rK4BIfbXISWT02qW4A5DbCZSFBkRLDEU7I/GNV95hzlHWU1y2lKqt0av6xUWta1NSFXklnjgqpuLn38I3IfxiX7n/EB27suwxa99sl0RFN5CBG05uWBaiFAKmSjTyBcB23A3AH/7Nd2S3M56clX830KvYpeHzOp7/fNZjG3E/9TyX6Y7kO0R+ZF4ZvIN9qwSk5FvJvS0CHTHgt2MPwE7s+eHKHJ6AFehm825IpIL1F4EryyqQ/4YEDsvZt4criZEVzXKnmXzJ5+JLDOfjcCRKXahEqY2Xx5k5XuMXucCnvOKu/iUFhnw72uThNSjWTSKxQRpF98atJ27Mi0zQluGXas7GkHBNxtO4Iy914FLosloGgPLp1XoCqtmTHd7AQhSCU6LvOsgJ7DDcnJHOEI9sc0vOOHR46nsFVDMEdIzDDcTR17oqrLqJVX2FE+bGMqtTmgX01ZHUJda+Gb/ll5vVe8rWTayIQ+9XwG709wcwGzr4uO5hN7krvXUmS7sf7nvoDbihctOjMno+CXXmcrTpZmaRJtl65heo3x0f3203fndbjK2Tk4n4UroJYvtl4BQkw82TNSYeMAnfcQVQVD06c7deVbOsWRZXBZyq6bmDa4dhdumsmr1io1prquKlXVrvuaM7YcXHNVzSGJK4Mp/Mqsew01Ot21HWdAh2fnb6XIQIwUNlxL5KJlPKhMfrpkQ2yTlpXIuLIUBBslQ4GoWrxRAShMPAls9a0I14AI/Wfc5wh7HcBg411iU/f8c15CjwSFIXo6XFG0i+DJ23yXJhpusStn5YBMA74iJJjD0u+J0o74ktL2dvozl03dqvDk1R3hmgW8fh2MZBlj/SaR1muTHIcub+g5EziE8wapZFlMoY5FSHXf/ZoQpqTcpIX6CxrcqnO9u8G5zYMRej6CCfatf6c85gqYf1CxUMQaoyTzx7zS4i/nFx5ndSdchLpl9FeJUaizYNWvexy2FGMtL+i/ecLiWVDmjJOM2z1I/rJGH+7NLE167zfNlAW0CHjArZ8PhbgrZnKChISFkXmsDSHp2OHHtYJ8m8ge99KIQwK0Kfi91VdNqQm9GC2//1KjPppva5zy5U5+QsZ5yGgqFdjUzm65FH9hSi0ANNl17gTIrez+CU24wZfpgD17aYjHx1T7+PFJ6E5Og1b67stjQyMbsWv/De+C6FOWEp9xZqYG2Y2vzhQXjrOllannJKeEtfOj90jt0l0eLRsWAygTXzsm/2dDwMwtWsjdNkU0wp9EWhg4GkVs8Z8J+i9b501BcyHI+ZzQyYvsHzaS6V6lIIxSZ90xV9zwoU5qi3Bkd5AnnuEz5ZhtWn6Pj3zHCRmC5ww4nejAl0teTgpfdYsg/7FkOjSHNoyxeYJCnduJCpXNl3ZLQLKlA4CTKXzTlWUKi4XJG6HLhHgwpIKabA5HpDKNFIPwtZ8QduLGV7NATke30GrS2XIsFuIMt5OwJlU+/JMF6aOBnPCmdAyOBEfstfMir5fEzXvojDtxzTTSfA93x1VAvye5YGrqOrt/mtz8fDBJfEFYOivSRdPPqxDULSwMaLQkqHsCSzMNOFxhHhwYD3amqdg61/K3yl5YE9qQLzg6NFrtVP7PGAnnSWr990oENg6A63tPnBP7RHNrx4ZFyijMP9HeoW22E1l1ouZk70xMiL5NamceLYcObNWKDxtWs7pBRrV0/V6fkuMT5diMQC+x5YaGq54DUlUcWIvk+rMQTGVzkT3Q2YPV7ODSqQwFKLeaN1cPRlKtPcGLBkSnXKQ0ONePKtIgSD2P+2F0k9exhtYpAjV7AROGeEftyzjbMgIFkEtZgnxy+2J91cN0VvYicdV10VuF14Kp692PmIyXrrfOfIt9rtIK2qhWm1MaLh+qh2KoLC0U8hemiqophrZlF+J97epVRdLdKQstV71+4VQKSU5YfAXJpueWXp/RLoPfhE46jUqK9QjeOo2KV0VTaHUew4Nm33JfHVVBzFYDCQoFME4CxFQpE3w93lUiL4WoCXnVDf0leFGHqAEKRL3WtQl1064Eun69gskjHhUNkrA0g+q+Jw47brP/Sv2+iHRIhARPec6Bqlu6MsKGJe8Hz+cJNXkAv1dQJeMH2Gdbl4k7NtkOuzbA8IUb/HVrZgBWoPbDn9N1ebesxgg6V4J42YJc9hP3YzZR8/itsJz/k+OGB7MySab0lnDJ3u0HPdZGvwOhT5SyQ1J2xtBqVA4STk/Q5qrK8nRZiAUSl93hdIje2DcUtFsJREqY43u/Co7yX2fhsU37qCx/vhX5oXcG2H1gc/yESVGvK41c+QoO/ZNPzetT5PArPU+cnBA2as/8JLymjGCUaBBoyU8i03ZhvtZlqjVv3itS7G5PpxomXsVsLwqfkB6Mm6eNdokZusWGktlauHGdwTDluEnLtOCKA8Z2/crNnMG0uBiWKYsTVzmeEuziJRKJokYna87RnqRssOQDRdTNUNZTl5H+ok22hO8Vl0LXiF3b1D/0mIBx0w7B1cPfLUbEYKZtKHWMax3BsYVeg7ais6I15Ve6f7dnbzp02ZqOpzFeFfygJgPVMerekOq/uQlrKBhf5VrxfrFgcbpd8cyYSRH/Z+tPCyt2D/TDIeupUhXgI//TEGlT82j05qZ9jeg4A9LJPVyBIdlpvhgxpdJtoBK9Lp1m9eazakpFzng7IgjlET5FN3mHLdcZxaKZoB2NV1vEeH+j0ztwctXgCVpTnfnATz0kbhNT65mXt13Glu/IPhywGgn1TFK7j83vnNO6RiiWYXSGYmWXYQ5Z/x5p0RodtufscsT8kyxGBnnKYRr/3fwRgRdJ7NLTcyTH/1PKmD53ReuN0dnKJMh3AQ3iLcIA919yBtzICZMbgHFDciN5dlWaAP9GLHD3qOKmsXbDZZNB+Ogt3JVokQ02R6lZPLX3jrFl1dSOkydpsQd/9kDpoVgVCYOdaSSyLujF+8K0dLqyZ2KglI24C6rNVaZEEOzdBtx+hzeYO3d3mGzHQL0SgVR3lYu0E/TbmnWecdemkBxg1Jv5a5TniotVaaI2RapaFaCYNThU4bz7s+frQ/W3zEvNgZK+x11Qr19bkhvV1lNm4jcHdlK1N1yPEJiVsBb5CjV9AUDU9/+gjmH20qDDmLFrWkTmIAA80i6FdOK9sCPnDBPkplA4/7l08tWin55y1M+nG+026x5de5CAiFBnzPJjmaov98/37HgHEJKdLuzFxkhKRLLdmnxUr7u4ZH91no92kTMePIZNJLI3JmbmSZT4caX5wl9QRyflLAAvYvwNEfCrDm7yydYG9ETyWgB0s9uNcyHLuPv7MFz7/09FYHgGXdAbhuVvXDmKtp1VWMIWaZ9mHFgASzEj4PZurFcljHl+XTvGUiTTKOwEpsjMF6JN0/ahqmHQhZU9N+G3BPdag7HvXrqHZgMIJ6l1jOKIyyBU6NXeMNUiJLTuExM2UN8Q2jGkMo5OgCzGANE8xQoUejLGVlxYppwATeWCHT8sCMTL+A45eMSl9bCSJh5N4610oYP6nzTPRBwXEnPd7BJYhgRJw1jxHi0a5XL+BG6KLp1Ggte+9DLONfxiQBNoylPnazFgAedJbXZRoevl4PunHZRt2EuIPswn8F5KlagkA8nIP5qxj/E/pcNL3owY35eXIwOE3DQojZLUBoNjJ2dxIcPTb8WluYCj5OAsjQINuIck7HqPBRAwIiApCeIxauAxOHdKF24OFCUGqOALzuBl0DM7Q45X6Ty2NhRzOnqCJuxiLoXq1fNKIJQZdK73NnNqDl/l5DsmFettO6Mq0eu0O+ZhRLBhNcIR8EKFQbfCo5TqlcxT1Pc2w4iLebVJCRZNS97DzZtY3UOLWIRQ604I7/qtz+ETWs2T+rBNneMGU/ClkJIOKsuAcz2zERkzejMu67JaDPOKrOa9uloAovS39Srp/w73lpRkK42yTIvTWdsUDAR53mCr47R0tFC9vXGLtChQtyMiJHJGO+O+BhkSMT4jqNsXUX3waUSirskS1AzHbhxtSZROdZPGYYqn32hMabDJAydbiqClZrZ6f5IRQV7+ONgs8JqjpbEX0pfVPe0P/XunZpM6jVcxeLWZMfnsABN52H8kt6p/qRELbpEIlYqQwbQYl6CRoDn5aKZstL2nH/Nj3DwbmK8QD6o+TJyo4fPu5Z4LyaAKWdKNHZ0YgI0B/W6Eaua1w/50GTfTIOhWYRGfnEKgA1Z4+1NhXOnd0+EmAGPi/+qMs394BYAePtgXzqb/D1QCt8TeUlkCUNy/akJDmZkgmW69b9zPBp1UuwChKNBUMsAe2fGl0ucnVyHrLgk9Gnbj44wWwdwpCgTrgXyIZYn9RU4FVIA8D8xF+fiLSCCUCW9SGsx6pUTFE/qpDSwIliiPkaqXfSTEtmWjg0utLEg2JZro1beADD5ns/hTFxDTacF6/mLa12wH692D+64Jd1bEFTl2qiAZH1wI9QhpIqZnNmX9KdwS1XTBJZUGdyoOdbGczMQCNrWzGk+/MUG6fTbTyPHE1F1QnAHcqaNaCFGYgzt3dQ6A+eMFSyZllOnsp0Z69Zk9S850nhPoIMz7yhC8IQS1BXyhzuJVi5wFYzNhjcuhIcYcJgWJLMekUqNem1yxtOqcis9tykPcqUr1NIJeIyl/TrZEr6F/SY1zHAh0Ub1gS6ooQAk7D1apwdBn4IZDJ2QOWVSzxt4f07DmKlE4Fyzd0hsWREtZsqzH6xI5WLaCmTDX11iHHCrkJVqPlr9Df5P2n0zJRS10NmEXFSrNoH+VRcRu3jmkZhKypaa8gR/IviD3Q5+Tgi0ED0j+tDrmXqYvUGIBqF8fjCDgFeelpDXYOTcVF/WCleSUvaB8RjHbs5zRDX7HKL6ax5sKKH4PtlunAJLYddCymqYSVbV66DIOFVlu/vgzW9x+S/g6kVe0qVGLa3/xfJk2KdCDLkAklhu0flahKzo8q6bRVCyzeAAZLZ2U/em6/xyTOyWpigPUOYxilU9IqTUsGSdV4HQ09kc50QWDzI4P6hnNHTFiGVPX4qgPckxSdM2M67YDhoJ/3PRTWmlgw35OAMPLE8IkAGOC7OmrM4vUsFepBTi+R5EgBzWxoz6jvX5dW5SLZ0t0/VmvYjxk0Upkb/s9kGXTCowBUQxj+ntH/Ws0F3/4PZTuDOhRWUythQ7iYX4rlzvEDCW1N2Ho7dF4H2we4oBrjUzatInbcPp87V4eQk5ui/wlp8ITikMPQ9DE4yHoBLO6+Yqz4egc6USI+RdhnVoisSgpp3EDgUHKuEsw+ipssudg2gD4Pa9YXGevjIFZGLXhxi2xGK9GyrQHKCmOT4NI1hXwI8I31pgODOSs+Uv++lKjsD+EhsPRa1LG57MBk9x/sUPqQetqq2fSHNj8TD7t2eg8PGLvSaD1dZQBao6TFAaT9RFFieKs1N/ZzD/4uLBwtalNs531wGxdftjxGBazaa1QyC9NAwtpML0p/cGw58vDO0xFUMr72CZLTB+GgQPjQ6Qm4D+hfIVPLbvu/h1I7ANdasQHBwTTscl3Fg8KCu6i2FS8DRaQiYM7Q4nV1Lqsi3kgc2Ql/Sr2JcPXw0KcciNdliLtfsbmH9LzW5y0rR9Z3AzBzedqRejCTrQW/2GO0zs/EUwWOqE3Sryx9tnOj8kK4nY+jtXNxIgivZzubY5qNm+phPqoeu6/2GOD5ZFImIPeUpHQrf0rcYjcyDCGbcW/D2RBCOtz+8H5GxqHWMLfl6EDF6C3ewXbINIsOvQd8xQzVfKl777BKtx6jcxFSNw0LCgyRbIB48flOOoaOBih9vSdWnALBe5R1iv6G5uLCLRopc3hHMjmBmAJX3i1aAKzan7Sh9VfoNA3RnyrkYGbgPvX1xB0Mtsy1I3BDrofG4RoN3cxyT9yFfM/985jNdOgJiL+mPhBfieRAZbjILCVA0QLZdvNvnMuYZBWV2mOq7zWl3SN4/c3D8vNjDxOYtDqGGQz6vg3gjJAGbRXUVgWnJFetgozHFCcm+4oHJ36llSen8bK5afHu+z/VCe1+k29WErfDaoGDQJAj1WzUfDOqOq4ou87Liv1WEkOWtYif9co7EzmaNREbbikShv0r5EN9v16TYJg7aoR8NaoOS0KqQmF2gZPgHAtvxjJjccysM3qjKLN6QdzyE/sErYLK4wZsNYvH1LrTz+GvJGhcn7wh4uy6/Czevw1GZCvcLNdB1yhDPW76r3IZo926CNBEJ/f/DZ/Rm2OaFZ2a+kONDsFG9RWdqIsdJ6GKjOiCYOY2PT60xaZHXFbH/iu2jEBkSZSA78sy8nvcFATICysEqSYkYWOtZmBjZ8LhTPrEcFgU03bMpUn96scrNnoq+qLcr2hdY3KSSQP1rbXpGc8hlYJi+w82RRERu4/l8fDDCZ4h1RzdmEemal1TsZRIh9qGH7XIqF11VQRqkrCOfUY++h+kToutuRlJfwuT11rwO+f4mqfraJGccKEJAbCOQZaRg7JetBxujEZywHH4Ypq4ZGmwYZlBqznNPyuhBMDca46s/0A4uKhE9PCprWsWMTDrHnfT/jFLEKmpYNmWKPnssG7PdUlk4W9zU5IDkbrr6yIl5ELQ7rFI7pawYOY6BTQ0MBoqjW4sNIiyJepk+hulhVqdJppMcPNZ2z+Lz7JXheKmduRbYT1zMgGzcYNpRy6wqBtuQrSLXA0cQKHgfTXNqftmDszOZTj7iBan2+w/LGijf19Frq729iy7WxY01h7wf4zo2fkWzo1b657Hnyh8LYScKnCTczZXaQv54fTm7r2jrQhBP1mJuqzy5A8jZTbXTCVsDNQ0hRc6oG4u/j74K6ueHh2LKrcgfbHt3BgO5J8exgapltwi2a5Hx6sC1pFnPZNWqeBnQ0bRlnGPDLjuxCIY/tNaWgkQjCMb3OvJre1j/N0uMr8/jNfKn2by3Y/8nqqBGdnk75i9+c33Uj5s5rcWxsgUGAHENCpv6ZQG2L57iHMqI+kB9gCAK7MlHibtZFIYvHIdx/4kyA8KXN6DMtfqOStXWJtRGk7G8GaRHwbBonwzI/XvIoq0J11ZRxcGbe+qVOGVZE9ycMYvYXmWjWJvEhLGpIJefAyXZGIMl+3s9SwounxCiSAOaNuVeORA8bj51KckUk7Mhgt8t7B6whvjDxQJ2SXTkA+/SVrdRayvXlDE4cpR44PujqEjrwQRHdA1Ifq7BloM0fIeDQ1X9ODqZc5WLWvXhRfwrKmjFB9BFiZmvilgp5OXbWmLKUrJZfB0/P59147Se1wpfY8xIJ7CGH5ajhXBQ3tg3oWGQc6h9knwvV5O7r+huZp5z7UkmOGHzZWL+XuHl6Uo/p5ScLu0Zqg9/kQdGcYZXyNd+X5ul1PzuwnPDUF4oX78F5FrHjbp7ohCwr5v26qCEkwcBT1bQOgwcy4WkFVLWue/IAdOaUKn5qodVXhnLp9sCzl6XTOs7Uno+czrG4PDU3uWHSe902WB4YPMzuMDFOEvFkmMgHAzmqWi7ajzJPgEoh2vde89NdEBN0785LNKBrQcoKonabrc9JU1N2PLvoDVX4lz1mWY5DRusjUe58xzoVnR2jM6GcKYeBbwbdpISoc6mecOfZhRQlDIAVdFFNxpnv6wTGEAP18wVTRR2/22CN7mA3wZxuUaT3AlZi/FS6hBzLSQriJIWM28H8OydMuFFkxyd+ZXyGaMVy7k2p/PI1SguG7a2AK6Nh2bRPL466gfhSfBwBAw25/PY9XOfYB1OMz8dBV4HmckxBVNp6koniH4ZPB1Y9VvhlF7NGkGZu4kDz6burkDBzxBim8Di5SZhvdKDoXMb4SzZ6sfvD+qmF2AffT/NGEb5Hy+uUMS+eGogprRcCg7MBCHrEC5jA+xtJOqzg8IkKsDiD2v59sdwNvDtHBl87ECsy7Jb1kEU+ygtpIlxTkCYC1EcRfKpuMXk33Gj795ZK60Tov2lIPAG0nlkoj1edTFs06JUFp+mVeFQ6EbZe2mrYUpyC1f8shH2uduwW7IAaqgN78WWfKfxzHEtyGNr+uf1akerfyfpXRwby/9x5iRs6dS9Uuu4dy/T39z34ZtLvnY/ajFtFWfVhKDQD+8saowU1kIzupqhrIca9WhqQACvf2TEcHd3dk2t39eLNIrUKOCromRh5NeOUJWCi1cU/s8UcgYvCZy/05iAqWdBJXjlSIdkMtTb1u4bAIZF7jQ5x2Sl0Hev5iSCyDpPt/zta/pGQCCX+qFJH27HAhB6lMdW98n+B9A08lx7GGqBkQkKfjsoUMO0Mec59icgtk2f6afqzkrYrRYxQZYJ6cutRIzW27zI+nTdY4BtDTIbVeM3y0Huvj/9DnRgaWi6nDrK0ngGHrPXKZxhxTpmjMtK/oXp7QFirvrPqCql7op2MncovMKIo2OFPl6G2oMYlqR8e21R5UpDbztRYV1ENcpKM86KkWZe12HrjYRlVTGOXaxQHq2X9q9VtrdNUu2PtFOAOiQmuoMXKrxTrr4lDCH63xvwfkfxdHOEDP+Qe3akqaVgkAk/Dzrn2QxDZLwHteLl92MYn6lj+I+clJxLu0qQxlrhuwrxsHEmiPNN1aDulKmO82l3ZG4xATH/b80h21Vo1YXA93/A5Ne5H8iI7b0OPo/lqG1YW42ojT8aBoS6YJFxjfNKP+40h9zMvTGHnlzVk9cp4UiokZbSoApLCN9NImoTJ/flQO5kYXuVttMpLAiF1eP7Xi3zt3YNBqOsEEi43vOBmuq4k3JiXA7TwAXtQIwkPVbO+TazqKIhEoYPwiQD0oMTcnKT5xpeiCSb1ESKzekcbkBPz2vFk8xLRs/GrKEnRNSjZeUL++b4tyhZe4P2Tu4XF3slQ82ADLilCH3C9CPCfD72RsnsOtWXB9Kja2+SQCPjf8wMK+if9AnKGOn43veIS0livnZKHXckFrtLoMszqBwFSlRoVMBpcwmCuNyXke2lU9JVFqRgKpVzaKq2HH/0n+5obiACN1Qlr73yyTqI2+aH6adAeU6ukb+2Llzdsk1LwXwrUwnDkatwnZKS5/ipecP1+gOUQ28FKEq5SZMNY/or7ojz2shebtfzC52cRKqj5kTpXet99K/CnGt4B7Crc7+AXHrbpB+foZWF4VucKfAPezpSvuUsAkYaJ8oB2YZmJ0TGTdfIg6z8bd1sjQf1OvQrtRnJzk4iw34vl2/Ppyx3MHquBQdTDeLA6bwaNRbfwl4cNUfwzYL/kERpO3ZXVAE2yFLuLw81hFCZBoVw+giQ9+oacmQfXcjrd7N3sSm9gXT1S98oHw/h91RwxNWgKC4Lha7GTHL0oyq7OCsDbp297AtOrvqX2pPAd/M5KKt+Wwhsl9kBz9xvV2wuD52WSfFu0aOTFUibithTX8HU0VInMgo2BfWXjifjMZpPYkzYZig4naqoifreSn4uIZBGF+gn8J+IdEZ9kP666enmgq0AnquiJ8KRG47CszPak72/CmlgLdtn6GEAfM4RUphEyCyM5GVvpcIbhdLUtPT0IyEjCDLYKBLjCl5HL59s7GTodvNVQOR3o0d9t14B28sFoQmv1IrVq42sezaEaOa9ZJVp3RPTcNumNrX1R3fPQRLTNE2QnbZ88SiTwKzWPgCaBXv9hhSsaVUsl/D5LPgbTblJbJC1fuoOVnsCBQdge0WfRwGYI/YGH52vYXCnXb9CLZz3MT7ZNaEP77aBjRt4wZJVFQA5v+8AvjxBo319yNrwUsAkjkGE0r4Xn4iZBt7e8+ROWhfR0FV0g0LhZDaI6/TT2R8PuhNKz+xRm2HD839h3qPRIRib5nnGxxg09ytYBpaRhM5dwl5XeCIRYkTYp3Zuwi7rPa+YEpP4PWmEuReXslCcrYNYmURa+XHsfxcpmT3TJzeSRLdCEV4WjkTiqLgAdWfppalq997zmX7KXZyEO3R2h69bgjyaha8nY/MTRW3/lV1Xwfl/ltWhU6wt1J8xbeQcW1eog1cZWNeq6Q4hDQEoNWPrk3bQ8SjJcmS0eQw0r1pJ4qDVs8uFSN+CHKmB3ztXG6u+oMgWWLmkTpS5Uonw7WXNd9J2Dgb5+9YpqhXsAcDhmJzmKmj4hsLLb0L2rph5AnKjD2ezgL6WNp4v1dCZxltAOlUctZw0VI5MOTJba8EckpeccLqGW4dJWNszqRWWrDE2LMrGvsvQUDBOwkWrl7vaJq+V/ayQuHdkMggh/hSeJLEzSbBeM4IHEHL2iL0p8S/uoZzRE6Xm8Dj0bO8ca1i1ho1sg5jIGczPlUderUGT29QwdBGzZLaLYKMctXkwhTKCUOcUCR7hjmfTIydZkFgZ/zzM3826T9WKtjr5ef3x9G/SEKThYTU6Xj7WDsBEBlLNWnDIG1kwvPvElh5XE7aVloE+Tp0egb7wyaJHA+Miud/cyVHHIk2QX+FLyZX73fJQ4K3iR5FHWmDnUd3mpC3bC9/wz9obqvm0whPJhjKV7+FWHLXopyq6+Vqf5kLIh7gs8S7488tgFo/yEAbfGe/Iu5UUQi0yYBf9yWeBwDBhD7X8/+9umP6LKiA86orDtBIZ7I19aYqJ2l2rdJIVparHGfTeEa9viEJqVc19OX8PNLHFAhCbUVq7Z282kKmYN2EMHHAPITqI4/9Y+5XaoHlgc8faewmQsJlPLzOr80MwIghQwLctKyhM03FEAhJIS7KiG+h4Z/L3j4/CEiH4bku6pxkTu9Pu+MRkEKGis6NF42WQrPdkcwwm1THVOCvEDFu3ZS5IHLfXshW9pUNymD3PleOAcz1guucmZojJUrY3Ff22B9/Nez70VUJYLBWj6UkbbvJWO2boHbj29iYuKj8dMOQ2488azwOMYTReDV+AXv4A66aOgepdxjsdIVX7yFKWJ5Hoe/6S/tqcdU+vAoCH4G4SOWZFzVOJLkfv2ZfMCEEKDJ4gAi5czhxXzeT5AA1iNrXGOAIchOc02IX/8WInmwI6TsI9CjfzBwX/oD/Z+h6dbEXFYYp8cAXPAa7F7owtBfg3m2HKLbF85fXm6s4XrQIfOUwkQP73NA0H2iybNpwO8Y3ChsiB3L/QjSGoNKD5Zc4ismJZXUqUI99KQfCUKfJLRkIbk1QIo41sY39jcY88vf9ueo/jbSnn0ir8aP/VACIpct5+JjQgojqRdB5uJny80ZZnGAkNkO9tZwb9aAozUNIaWtIe6Ep2dVrosWkVhOJnmtW+5PONc9gu+D40TNDvW2Hnz02DKef54ACcCZds6FE2lABncpA7YsXWhP0vYM8HgDVmmxolokAZcNV2UnAQCwKFthV7YNkrGB05aCqOYtz+hHIliAcapuxq6av5Ex8rCw1HUAEUOilkZRyUaVmnqyLouWy3+P3beEX4Ldgca7Z3MnROgrXjV+YwT7YYD71oaoA7YiVuPzjrTsPjkDmllTf5JDI1DQ2h6BnN3nZ+AcYRxirpifuFyNIQunoST2ftbghRPH1DL+AGhTW0YABWrfNT1PrLHcGxlwii88TwqmWZguUQZq/eWJ3jHfkpVJKxyezuuEkOJ/YJPhIf6zh+i07xy0Ic4T6orOpMp/F/TIHgl6js88iMssBro3q6atTWFzJzDdm8e06uUJKCnbIFft7hq28joYLtvyEZmCwwWYBX1rueVxK94x/35IRiuIFNIGMLo5hwYmTBwOI3WVX9lfjPllgucq5Ym8IgKs2dKa42NzdQvxtVDu8plmc4QCKgVUr3nhfiJABrYdnxRUojH44+Mr4ElhJ+MYWg3scef+oOSds9101lBkzh2ItohotkUZQu6BSo04mD/xhiRC6+6aikbpRfVx3nVX78Q3SjtqAboqlr3vX6XtP+rAbE8YYbyguZ06/H84oRBX0x+KBKLvUp04wldIiodI6EUR5iOsloKUJf3x4TWT7fqsRkrdwu3I4Y+GburH5vP5pPwl9gP9KVme7Ow6wiSBFJzSy48+K2kGeCsl5heJNz6YRB+kOIzY+9fm8IHdobKecoeXsXHH1mxP/JjKY60sQITeBaTMcm9bDv7fvNZLfsO/CbSx/DRZv51GOSEbU4Wu2AMvUhRYMS5PW31cZmPyKISObGHfU9qw4IpxjU+XiXZf+50CNiSoPpiKJYEufcL7fOfYGqSkSvQ7bXT/Ogy46kKp5MCSX1ws1b+xfKxfABMwK3iQ5VqZDzf5JqM0FVW2eKXlFaCORcWo68Pd7hf3T0xjbVAEf2WCs2XvJ0vJq0z3Yk6d5p74FyxBZeuAR4w7HRrgr9WoDeorXgQ/uefR3Mt5DbQk5uPUNPGKCD3JGv7c0bHIT/3g2BsUtqG2707oufw47upqL5HhJZLbhW+6zD+Z32qcbduPYDBrJbXREfpd+aQPR89CK0yFkze8Gs+iJ3DERJmh9NTvI6v570lXPIcUtCDl/LYYKyUCIEBNCblle39VBNyyheK8slQ2zux1X4Gfk0RRr7nC/uuroE0ahS2Inc4NSZ7xSJNlSdZKRSt+a2n05C7yB0/LxgXCSnqcUFD2d/1JPcx9kRw7o0elYu92gF2q+CjSYsBzwBeGaMio59g7QP6CjkvXAI7+9uCkdDIITtZxBwA+BVe/nkCwzmT05GPLqFx5553vasi+no8Lf+CFv0egjeYBibvg5Z3xDGZPSVpjveCxH1ZyUhjKd16l1y9ApIuYBLi1QghuEkv6Dxi9We65EfgS42YNKvF+fJ0Y2ufqneKJgVZEQp4DrTcEoJEEq/WqG2/l3Rc/CFZIBt0k4Qi7yGY13e4tw7xHcfNn9QUtTNL9WX/K/KsTDSt5aqIluAH76J2JSHPmXNmtrDo2hLvXVEfa6Zm3KiAfjVS7aQea/MzJbo3K9X/5znLJa8GStI+etky2nHXJcS0hj6jC34DjJtsUAQt/7LGZtRfBpXRWvBcm/fPczmfKuceNTQXQItAuQt4cKUMKrYm7+mLpP/Ubk5er4izV6gpaiiMrvBgQkuea3V5NEOLp27iERPHF4/WN7xgQeNSqusrqpe0702VmiSq8KPmWJjE9QtiGTJ4GQzh0uLUbqViUpQ1LnA9dUhVfGQNeCFyWsc1eeMhob5Y8S+9g98HEerUly1lMuftN6riwla5/D9rJ/SDE2RXzcc0fNlI2mZ4XjsyowUbNLlClEjZnwZI53V5ZGvWZqODKZQ2xOt8p4p01UKBiIa0b91OFW+H9zvkMv5oE3Vb3bp6mTxh1ZJf5Q4H5b9UQEQGI3Osgo3DY1c3b3IA4koGH/fvgwy/EsrMAQURp2gLRndHjzDI+fiRCvBbDvSnnhxpITWloZScxnCvE4AAA=',
    white: 'data:image/webp;base64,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',
    star: 'data:image/webp;base64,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'
  },
  cover: 'data:image/webp;base64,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',
  icons: {
    chat: 'data:image/webp;base64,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',
    contacts: 'data:image/webp;base64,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',
    moments: 'data:image/webp;base64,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',
    music: 'data:image/webp;base64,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',
    letters: 'data:image/webp;base64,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',
    together: 'data:image/webp;base64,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',
    fun: 'data:image/webp;base64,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',
    weather: 'data:image/webp;base64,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',
    anniversary: 'data:image/webp;base64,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',
    survey: 'data:image/webp;base64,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',
    notes: 'data:image/webp;base64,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',
    favorites: 'data:image/webp;base64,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',
    wallet: 'data:image/webp;base64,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',
    selfcheck: 'data:image/webp;base64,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',
    backup: 'data:image/webp;base64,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',
    settings: 'data:image/webp;base64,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',
    calllog: 'data:image/webp;base64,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',
    gamehist: 'data:image/webp;base64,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'
  }
};

// v42.0 霜蓝线条图标
var HS_ICON_SVG = {
  chat: '<path d="M5 5.5h14a1.3 1.3 0 0 1 1.3 1.3v8.4A1.3 1.3 0 0 1 19 16.5H9l-4.5 3v-3H5a1.3 1.3 0 0 1-1.3-1.3V6.8A1.3 1.3 0 0 1 5 5.5z"/><path d="M8 9.5h8M8 12.5h5"/>',
  contacts: '<circle cx="12" cy="8" r="3.2"/><path d="M5.2 20c.4-4.2 3.1-6.4 6.8-6.4s6.4 2.2 6.8 6.4"/>',
  moments: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 3.5v3M20.5 12h-3M12 20.5v-3M3.5 12h3M18 6l-2.1 2.1M6 18l2.1-2.1M18 18l-2.1-2.1M6 6l2.1 2.1"/>',
  music: '<path d="M9 18V5l10-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  letters: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
  together: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="7" rx="1.6"/><rect x="17" y="13" width="4" height="7" rx="1.6"/>',
  fun: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r=".7" fill="currentColor"/><circle cx="15" cy="9" r=".7" fill="currentColor"/><circle cx="9" cy="15" r=".7" fill="currentColor"/><circle cx="15" cy="15" r=".7" fill="currentColor"/><path d="M12 10.5v3"/>',
  weather: '<circle cx="9" cy="9" r="3.4"/><path d="M9 3V1.8M9 16.2V15M3 9H1.8M16.2 9H15M4.8 4.8L3.9 3.9M14.1 14.1l-.9-.9M4.8 13.2l-.9.9"/><path d="M8.5 18.5h9a2.7 2.7 0 0 0 .2-5.4 4.2 4.2 0 0 0-8-1.1 3.3 3.3 0 0 0-1.2 6.5z"/>',
  anniversary: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/><path d="M12 17.2s-2.5-1.4-2.5-3.1a1.5 1.5 0 0 1 2.5-1 1.5 1.5 0 0 1 2.5 1c0 1.7-2.5 3.1-2.5 3.1z"/>',
  survey: '<rect x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 4.5V3h6v1.5M8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
  notes: '<path d="M5 19l1-4 9.5-9.5a1.8 1.8 0 0 1 2.6 2.6L8.6 17.6 5 19z"/><path d="M14 6.5l3.5 3.5"/>',
  favorites: '<path d="M12 3.8l2.6 5.3 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8z"/>',
  wallet: '<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v10a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z"/><path d="M15 11h5v4h-5a2 2 0 0 1 0-4z"/><circle cx="16.2" cy="13" r=".6" fill="currentColor"/>',
  selfcheck: '<path d="M3.5 12h4l2-5 4 10 2.5-5h4.5"/>',
  backup: '<ellipse cx="12" cy="6.5" rx="7" ry="3"/><path d="M5 6.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5M5 11.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
  settings: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M18 6l-1.4 1.4M7.4 16.6L6 18"/>',
  calllog: '<path d="M7.2 4.5l2.2 3-1.4 2a15 15 0 0 0 6.5 6.5l2-1.4 3 2.2-1 3.2c-.3.8-1 1.3-1.9 1.2C9.8 20.5 3.5 14.2 2.8 7.4c-.1-.9.4-1.6 1.2-1.9z"/>',
  gamehist: '<path d="M8 4.5h8v3.8a4 4 0 0 1-8 0z"/><path d="M8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a4 4 0 0 1-3 3M12 12.3V17M8.5 19.5h7"/>'
};
function hsLineSvg(id) {
  return '<svg class="hs-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (HS_ICON_SVG[id] || HS_ICON_SVG.chat) + '</svg>';
}
function findHomeApp(id) {
  return HOME_APPS_A.concat(HOME_APPS_B, HOME_DOCK).find(function (x) { return x.id === id; });
}
function homeIconInner(a) {
  var t = getPhoneTheme();
  var custom = t.icons && t.icons[a.id];
  if (custom) return '<img class="hs-app-img" src="' + custom + '" alt="">';
  if (window.HS_ASSETS && HS_ASSETS.icons && HS_ASSETS.icons[a.id]) return '<img class="hs-app-img" src="' + HS_ASSETS.icons[a.id] + '" alt="">';
  return hsLineSvg(a.id);
}
var hsLongPressTimer = null, hsLongPressAt = 0, hsIconPressId = '';
function hsIconPressDown(e, id) {
  if (e && e.button && e.button !== 0) return;
  hsIconPressId = id;
  clearTimeout(hsLongPressTimer);
  hsLongPressTimer = setTimeout(function () {
    if (hsIconPressId !== id) return;
    hsLongPressAt = Date.now();
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) {}
    hsIconMenu(null, id);
  }, 560);
}
function hsIconPressCancel() {
  hsIconPressId = '';
  clearTimeout(hsLongPressTimer);
}
function homeAppTap(e, id) {
  if (Date.now() - hsLongPressAt < 650) return;
  if (document.querySelector('#modalContainer .modal-overlay.show')) return;
  homeOpen(id);
}
function hsIconMenu(ev, id) {
  if (ev && ev.preventDefault) ev.preventDefault();
  hsIconPressCancel();
  var a = findHomeApp(id);
  if (!a) return;
  var t = getPhoneTheme();
  var custom = t.icons && t.icons[id];
  var html = '<div class="hs-icon-edit">' +
    '<div class="hs-icon-edit-prev"><span class="hs-app-icon" style="background:' + a.bg + '">' + homeIconInner(a) + '</span></div>' +
    '<div class="hs-icon-edit-name">' + a.name + '</div>' +
    '<div class="hs-icon-edit-note">' + (custom ? '当前是相册图片' : '当前是默认霜蓝图标') + '</div>' +
    '<div class="hs-icon-edit-btns">' +
      '<button class="btn btn-primary" onclick="hsIconPick(\'' + id + '\')">从相册换图</button>' +
      '<button class="btn btn-secondary" onclick="resetHomeIcon(\'' + id + '\')">恢复默认</button>' +
    '</div></div>';
  window.currentModalId = showModal('桌面图标', html, '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button>');
}
function hsIconPick(id) {
  window.__hsIconTarget = id;
  var inp = document.getElementById('hsIconFileInput');
  if (inp) { inp.value = ''; inp.click(); }
  try { closeModal(window.currentModalId); } catch (e) {}
}
function resetHomeIcon(id) {
  var t = getPhoneTheme();
  if (t.icons) delete t.icons[id];
  saveData();
  renderHome();
  renderPhoneThemeBodyInto();
  try { closeModal(window.currentModalId); } catch (e) {}
  showToast('已恢复默认图标');
}
function resetAllHomeIcons() {
  var t = getPhoneTheme();
  if (!t.icons || !Object.keys(t.icons).length) { showToast('现在全是默认图标'); return; }
  t.icons = {};
  saveData();
  renderHome();
  renderPhoneThemeBodyInto();
  showToast('已全部恢复默认');
}
function hsIconFilePicked(inp) {
  var f = inp.files && inp.files[0];
  var id = window.__hsIconTarget;
  if (!f || !id) return;
  showToast('正在处理图标…');
  var url = URL.createObjectURL(f);
  var img = new Image();
  img.onload = function () {
    try {
      var size = 256;
      var side = Math.min(img.width, img.height);
      var sx = Math.max(0, (img.width - side) / 2);
      var sy = Math.max(0, (img.height - side) / 2);
      var c = document.createElement('canvas');
      c.width = size; c.height = size;
      c.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, size, size);
      var durl = c.toDataURL('image/jpeg', 0.82);
      var t = getPhoneTheme();
      if (!t.icons) t.icons = {};
      t.icons[id] = durl;
      saveData();
      renderHome();
      showToast('图标换好了');
    } catch (e) { showToast('图片处理失败'); }
    try { URL.revokeObjectURL(url); } catch (e) {}
  };
  img.onerror = function () { showToast('这张图读不了'); };
  img.src = url;
}
var HOME_APPS_A = [
  { id: 'chat', name: '聊天', icon: 'fa-comment-dots', bg: 'linear-gradient(145deg,#5b93f7,#3f6fe0)', badge: 'chat' },
  { id: 'contacts', name: '通讯录', icon: 'fa-address-book', bg: 'linear-gradient(145deg,#37c8a4,#1e9e83)' },
  { id: 'moments', name: '朋友圈', icon: 'fa-camera', bg: 'linear-gradient(145deg,#ff8a9c,#e85772)', badge: 'moments' },
  { id: 'music', name: '音乐', icon: 'fa-music', bg: 'linear-gradient(145deg,#b378f6,#8350e0)' },
  { id: 'letters', name: '信件', icon: 'fa-envelope', bg: 'linear-gradient(145deg,#8f80f5,#6a58dd)' },
  { id: 'together', name: '一起听', icon: 'fa-headphones', bg: 'linear-gradient(145deg,#3cc3d8,#1a98b4)' },
  { id: 'fun', name: '小游戏', icon: 'fa-dice', bg: 'linear-gradient(145deg,#ffb057,#f08a1e)' },
  { id: 'weather', name: '天气', icon: 'fa-cloud-sun', bg: 'linear-gradient(145deg,#54b4f0,#2f7fc4)' }
];
var HOME_APPS_B = [
  { id: 'anniversary', name: '纪念日', icon: 'fa-calendar-days', bg: 'linear-gradient(145deg,#f8707b,#d9404e)' },
  { id: 'survey', name: '问卷', icon: 'fa-clipboard-list', bg: 'linear-gradient(145deg,#a97cf4,#7b4fd6)' },
  { id: 'notes', name: '记事本', icon: 'fa-pen-nib', bg: 'linear-gradient(145deg,#f0b04b,#d38a1e)' },
  { id: 'favorites', name: '收藏夹', icon: 'fa-star', bg: 'linear-gradient(145deg,#e8c04d,#c79a20)' },
  { id: 'wallet', name: '钱包', icon: 'fa-wallet', bg: 'linear-gradient(145deg,#43bb85,#23905f)' },
  { id: 'selfcheck', name: '自检', icon: 'fa-stethoscope', bg: 'linear-gradient(145deg,#7b8da3,#526074)' },
  { id: 'backup', name: '数据备份', icon: 'fa-database', bg: 'linear-gradient(145deg,#9b7a5e,#7a5b41)' },
  { id: 'settings', name: '设置', icon: 'fa-cog', bg: 'linear-gradient(145deg,#8b98a9,#5f6d7f)' },
  { id: 'calllog', name: '通话', icon: 'fa-phone', bg: 'linear-gradient(145deg,#58c48f,#2c9c68)' },
  { id: 'gamehist', name: '战绩', icon: 'fa-trophy', bg: 'linear-gradient(145deg,#e6b34c,#c08a1f)' }
];
var HOME_DOCK = [
  { id: 'chat', name: '聊天', icon: 'fa-comment-dots', bg: 'linear-gradient(145deg,#5b93f7,#3f6fe0)', badge: 'chat' },
  { id: 'contacts', name: '通讯录', icon: 'fa-address-book', bg: 'linear-gradient(145deg,#37c8a4,#1e9e83)' },
  { id: 'moments', name: '朋友圈', icon: 'fa-camera', bg: 'linear-gradient(145deg,#ff8a9c,#e85772)', badge: 'moments' },
  { id: 'music', name: '音乐', icon: 'fa-music', bg: 'linear-gradient(145deg,#b378f6,#8350e0)' }
];
function homeAppHTML(a) {
  return '<button class="hs-app" onclick="homeAppTap(event,\'' + a.id + '\')" oncontextmenu="hsIconMenu(event,\'' + a.id + '\');return false;" onpointerdown="hsIconPressDown(event,\'' + a.id + '\')" onpointerup="hsIconPressCancel()" onpointerleave="hsIconPressCancel()" onpointercancel="hsIconPressCancel()">' +
    '<span class="hs-app-icon" style="background:' + a.bg + '">' + homeIconInner(a) + '</span>' +
    '<span class="hs-app-label">' + a.name + '</span>' +
    (a.badge ? '<span class="hs-badge" data-hb="' + a.badge + '" style="display:none;"></span>' : '') +
  '</button>';
}
function renderHome() {
  const g1 = document.getElementById('homeGrid1');
  if (g1) g1.innerHTML = HOME_APPS_A.map(homeAppHTML).join('');
  const g2 = document.getElementById('homeGrid2');
  if (g2) g2.innerHTML = HOME_APPS_B.map(homeAppHTML).join('');
  const dock = document.getElementById('homeDock');
  if (dock) dock.innerHTML = HOME_DOCK.map(homeAppHTML).join('');
  refreshHomeClock();
  refreshHomeWidgets();
  updateHomeBadges();
  initHomeBattery();
}
function homeGoPage(i) {
  const pg = document.getElementById('homePages');
  if (!pg) return;
  pg.scrollTo({ left: i * pg.clientWidth, behavior: 'smooth' });
}
function homeOpenLatest() {
  try {
    const list = getConversations().filter(function (c) { return !c.archived; });
    if (!list.length) { switchPage('chat'); return; }
    selectConversation(list[0].id, list[0].type);
    switchPage('chat');
  } catch (e) { switchPage('chat'); }
}
function refreshHomeWidgets() {
  try {
    const ws = document.getElementById('wgSong');
    const wa = document.getElementById('wgArtist');
    const hmp = document.getElementById('hsMiniPlay');
    if (ws) {
      const m = findCurrentMusic();
      ws.textContent = m ? m.name : '还没在听歌';
      wa.textContent = (m && m.artist) ? m.artist : (m ? '未知歌手' : '点开播放器选一首');
    }
    const au = document.getElementById('musicAudio');
    if (hmp) hmp.className = 'fas fa-' + (au && !au.paused ? 'pause' : 'play');
    let annivText = '今天没有安排';
    const arr = (appData.settings && appData.settings.anniversaries) || [];
    let best = null;
    arr.forEach(function (a) {
      try {
        const n = daysUntilAnniv(a.date);
        if (!best || n < best.n) best = { a: a, n: n };
      } catch (e) {}
    });
    if (best) annivText = best.a.name + (best.n === 0 ? ' · 就是今天' : (' · 还有 ' + best.n + ' 天'));
    const an = document.getElementById('hsAnniv');
    if (an) an.textContent = annivText;
    const an2 = document.getElementById('hsAnniv2');
    if (an2) an2.textContent = annivText;
    const cn = document.getElementById('hsConvName');
    const cp = document.getElementById('hsConvPreview');
    if (cn) {
      let list = [];
      try { list = getConversations().filter(function (c) { return !c.archived; }); } catch (e) {}
      if (list.length) { cn.textContent = list[0].name; cp.textContent = list[0].preview || ''; }
      else { cn.textContent = '还没有会话'; cp.textContent = ''; }
    }
    const tt = document.getElementById('hsTgTitle');
    const ts = document.getElementById('hsTgSub');
    if (tt) {
      if (togetherSession) {
        tt.textContent = togetherSession.songName || '一起听着';
        let who = '';
        try {
          if (togetherSession.chatType === 'group') {
            const g = (appData.groups || []).find(function (x) { return x.id === togetherSession.chatId; });
            if (g) who = g.name;
          } else {
            const c = (appData.contacts || []).find(function (x) { return x.id === togetherSession.chatId; });
            if (c) who = c.name;
          }
        } catch (e) {}
        ts.textContent = who ? ('和 ' + who + ' 一起听') : '正在一起听';
      } else { tt.textContent = '还没人在听'; ts.textContent = '点这里发起'; }
    }
  } catch (e) {}
  try { updateHomeLyric(); } catch (e) {}
}
function homeOpen(id) {
  if (id === 'chat') { switchPage('chat'); return; }
  if (id === 'contacts') { switchPage('contacts'); return; }
  if (id === 'moments') { switchPage('moments'); return; }
  if (id === 'letters') { switchPage('letters'); return; }
  if (id === 'settings') { switchPage('settings'); return; }
  if (id === 'music') { openMusicApp(); return; }
  if (id === 'together') { if (togetherSession) openTogetherPanel(); else openTogetherPicker(); return; }
  if (id === 'fun') { openFunMenu(); return; }
  if (id === 'weather') { openWeatherCard(); return; }
  if (id === 'anniversary') { openAnniversaryModal(); return; }
  if (id === 'survey') {
    if (!appData.currentChatId) { switchPage('chat'); showToast('先选一个会话'); return; }
    openChatSurveyEditor(null); return;
  }
  if (id === 'notes') { switchPage('settings'); openPanelById('notesCollapsible'); switchNotesTab('notes'); return; }
  if (id === 'favorites') { switchPage('settings'); openPanelById('favoritesCollapsible'); return; }
  if (id === 'wallet') { switchPage('settings'); openPanelById('walletCollapsible'); return; }
  if (id === 'backup') { switchPage('settings'); openPanelById('backupCollapsible'); return; }
  if (id === 'selfcheck') { runSelfCheck(); return; }
  if (id === 'calllog') { openCallLogModal(); return; }
  if (id === 'gamehist') { openGameHistoryModal(); return; }
}
function refreshHomeClock() {
  const c = document.getElementById('homeClock');
  if (!c) return;
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  c.textContent = hh + ':' + mm;
  const sbt = document.getElementById('homeDateTop');
  const wk = ['周日','周一','周二','周三','周四','周五','周六'][d.getDay()];
  if (sbt) sbt.textContent = (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + wk;
  const tdDay = document.getElementById('hsTodayDay');
  if (tdDay) tdDay.textContent = d.getDate();
  const gg = document.getElementById('hsGreet');
  if (gg) { const h = d.getHours(); gg.textContent = h < 6 ? '夜深了' : (h < 11 ? '早上好' : (h < 14 ? '中午好' : (h < 18 ? '下午好' : (h < 23 ? '晚上好' : '夜深了')))); }
  const dt = document.getElementById('homeDate');
  if (dt) dt.textContent = (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
  const g = document.getElementById('homeGreet');
  if (g) {
    const h = d.getHours();
    g.textContent = h < 6 ? '夜深了' : (h < 11 ? '早上好' : (h < 14 ? '中午好' : (h < 18 ? '下午好' : (h < 23 ? '晚上好' : '夜深了'))));
  }
}
var homeBatteryBound = false;
function initHomeBattery() {
  if (homeBatteryBound) return;
  homeBatteryBound = true;
  if (!navigator.getBattery) { const el = document.getElementById('homeBattery'); if (el) el.textContent = '--%'; return; }
  navigator.getBattery().then(function (b) {
    const upd = function () {
      const auto = !appData.settings || appData.settings.autoPowerSave !== false;
      setLowBatteryPowerSave(auto && !b.charging && b.level <= 0.2);
      const el = document.getElementById('homeBattery');
      if (!el) return;
      el.textContent = (b.charging ? '⚡' : '') + Math.round(b.level * 100) + '%';
    };
    upd();
    try { b.addEventListener('levelchange', upd); b.addEventListener('chargingchange', upd); } catch (e) {}
  }).catch(function () {});
}
function updateHomeBadges() {
  let unread = 0;
  Object.keys(appData.unreadMap || {}).forEach(function (k) { unread += appData.unreadMap[k] || 0; });
  const set = function (id, n) {
    document.querySelectorAll('[data-hb="' + id + '"]').forEach(function (el) {
      if (n > 0) { el.textContent = n > 99 ? '99+' : n; el.style.display = 'flex'; }
      else el.style.display = 'none';
    });
  };
  set('chat', unread);
  set('moments', appData.momentsUnread || 0);
}
function applyDesktopModeUI() {
  const on = appData.settings.desktopMode !== false;
  const bar = document.querySelector('.tabbar');
  if (bar) bar.style.display = on ? 'none' : '';
  const st = document.getElementById('desktopModeState');
  if (st) st.textContent = on ? '开' : '关';
  document.body.classList.toggle('phone-mode', on);
  try { syncPhoneBackBtn(); } catch (e) {}
  try { applyPowerSaveUI(); } catch (e) {}
  const fab = document.getElementById('musicFab');
  if (fab) {
    if (on) fab.style.display = 'none';
    else if (!appData.settings.musicFabHidden) fab.style.display = 'flex';
  }
  try { if (typeof applyPhoneTheme === 'function') applyPhoneTheme(); } catch (e) {}
  if (!on && currentPage === 'home') switchPage('chat');
  if (on && currentPage !== 'home' && currentPage !== 'chat' && currentPage !== 'contacts' && currentPage !== 'moments' && currentPage !== 'letters' && currentPage !== 'settings') switchPage('home');
}
function backToHome() { if (currentPage !== 'home') switchPage('home'); }
function toggleDesktopMode() {
  appData.settings.desktopMode = (appData.settings.desktopMode === false);
  saveData();
  applyDesktopModeUI();
  if (appData.settings.desktopMode) switchPage('home');
  showToast(appData.settings.desktopMode ? '手机模式：开' : '手机模式：关，已回旧界面');
}
setInterval(function () {
  try {
    refreshHomeClock();
    if (currentPage === 'home') { updateHomeBadges(); refreshHomeWidgets(); }
    try { if (typeof syncMusicAppTogether === 'function') syncMusicAppTogether(); } catch (e) {}
  } catch (e) {}
}, 5000);
setTimeout(function () {
  try {
    renderHome(); applyDesktopModeUI(); applyPowerSaveUI(); initPhoneBack(); initIphoneNav();
    const pg = document.getElementById('homePages');
    if (pg) pg.addEventListener('scroll', function () {
      const i = pg.clientWidth ? Math.round(pg.scrollLeft / pg.clientWidth) : 0;
      document.querySelectorAll('#homeDots button').forEach(function (b, k) { b.classList.toggle('on', k === i); });
    }, { passive: true });
  } catch (e) {}
}, 900);

function init() {
  loadData();
  initTheme();
  applyCustomFont();
  initToggles();
  initSampleData();
  
  // 应用通话背景图
  applyCallBg();
  
  // 渲染初始页面
  renderConversations();
  renderContacts();
  renderLetters();
  updateMyAvatarPreview();
  document.getElementById('myNicknameText').textContent = appData.myProfile.nickname;
  updateDNDText();
  
  // 渲染设置页内容
  renderWordCategories();
  renderWordList();
  renderEmojiLists();
  
  // 初始化新增模块
  refreshConvSettingsUI();
  loadSurveyTemplate();
  const timedIntervalEl = document.getElementById('timedMsgInterval');
  if (timedIntervalEl && !timedIntervalEl.value) timedIntervalEl.value = appData.settings.timedMsgInterval;
  // 恢复对方主动发问卷计时器（时机完全随机）
  restartSurveyAutoTimer();
  
  // 启动自动来电
  if (appData.settings.autoCall) {
    scheduleAutoCall();
  }
  // 启动联系人主动来信
  scheduleIncomingLetter();
  // 从 IndexedDB 补回大图
  hydrateFromIDB();
  initViewportHeight();
  
  // 后台保活
  keepAlive();
  
  // ===== 新模块初始化 =====
  startRedPacketExpireTimer();          // 红包过期定时退回
  scheduleAiMomentsTimer();             // AI定时发朋友圈
  updateMomentsBadge();                 // 朋友圈小红点
  renderAllNewPanels();                 // 设置页新面板
  applyMomentsBg();                     // 朋友圈背景
  window.currentPage = currentPage;
  
  // 检查未回复的信件
  appData.letters.forEach(letter => {
    if (!letter.replied) {
      scheduleLetterReply(letter.id);
    }
  });
  
  setTimeout(autoShrinkAvatars, 1500);

  console.log('Vislta 已初始化');
}

// 启动
init();

// 开关迁移：有权限但开关是关的，自动打开一次
if (!appData.settings.ntfMigrated) {
  try {
    if (('Notification' in window) && Notification.permission === 'granted') appData.settings.desktopNotify = true;
  } catch (e) {}
  appData.settings.ntfMigrated = true;
  saveData();
}

if ('serviceWorker' in navigator) { window.addEventListener('load', function () { registerNotificationWorker(); }); }

// 通知状态矫正：开了却没权限就回弹，开了有权限就重新注册
setTimeout(function () {
  try {
    const dn = document.getElementById('desktopNotifyToggle');
    if (!('Notification' in window)) return;
    if (appData.settings.desktopNotify && Notification.permission !== 'granted') {
      appData.settings.desktopNotify = false;
      saveData();
      if (dn) dn.classList.remove('active');
    } else if (appData.settings.desktopNotify) {
      registerNotificationWorker();
      if (dn) dn.classList.add('active');
    }
  } catch (e) {}
}, 800);


// ==================== 自检 / 诊断（v34.6） ====================
const SELF_CHECK_VER = '1.0特别版';
const ERR_LOG_KEY = 'vislta_error_log';
const ERR_LOG_MAX = 80;

function installErrorTrap() {
  if (window.__errTrapInstalled) return;
  window.__errTrapInstalled = true;
  window.addEventListener('error', function (e) {
    try {
      pushErrLog({
        t: Date.now(),
        m: (e && e.message) || 'unknown error',
        s: (e && e.filename ? String(e.filename).split('/').pop() : '') + ':' + ((e && e.lineno) || 0)
      });
    } catch (err) {}
  });
  window.addEventListener('unhandledrejection', function (e) {
    try {
      const r = e && e.reason;
      pushErrLog({ t: Date.now(), m: 'Promise: ' + ((r && (r.message || r)) || 'unknown'), s: '' });
    } catch (err) {}
  });
}
function getErrLog() {
  try { return JSON.parse(localStorage.getItem(ERR_LOG_KEY) || '[]') || []; } catch (e) { return []; }
}
function pushErrLog(item) {
  const list = getErrLog();
  list.push(item);
  while (list.length > ERR_LOG_MAX) list.shift();
  try { localStorage.setItem(ERR_LOG_KEY, JSON.stringify(list)); } catch (e) {}
}
function clearErrLog() {
  try { localStorage.removeItem(ERR_LOG_KEY); } catch (e) {}
  showToast('错误日志已清空');
  rerunSelfCheck();
}

function selfCheckCollect() {
  const items = [];
  const add = (ok, name, detail) => items.push({ ok: !!ok, name: name, detail: detail || '' });

  // 1 关键元素
  const domMap = [
    ['chatMessages', '聊天消息容器'], ['messageInput', '输入框'], ['sendBtn', '发送按钮'],
    ['conversationList', '会话列表'], ['contactsList', '通讯录'], ['lettersList', '信件列表'],
    ['momentsFeed', '朋友圈流'], ['modalContainer', '弹窗容器'],
    ['musicFab', '音乐悬浮钮'], ['musicPanel', '音乐面板']
  ];
  const missDom = domMap.filter(d => !document.getElementById(d[0])).map(d => d[1]);
  add(missDom.length === 0, '关键元素', missDom.length ? ('缺：' + missDom.join('、')) : (domMap.length + ' 个都在'));

  // 2 重复 id
  const idCount = {};
  document.querySelectorAll('[id]').forEach(el => { idCount[el.id] = (idCount[el.id] || 0) + 1; });
  const dupIds = Object.keys(idCount).filter(k => idCount[k] > 1);
  add(dupIds.length === 0, '重复 id', dupIds.length ? (dupIds.slice(0, 5).join('、') + (dupIds.length > 5 ? ' 等' : '')) : '没有重复');

  // 3 内联事件
  const KW = { if: 1, for: 1, while: 1, switch: 1, return: 1, function: 1, typeof: 1, new: 1, delete: 1, void: 1, catch: 1, else: 1, this: 1, event: 1, alert: 1, console: 1, Math: 1, JSON: 1, Number: 1, String: 1, Boolean: 1, Array: 1, Object: 1, Date: 1, Promise: 1, parseInt: 1, parseFloat: 1, isNaN: 1, encodeURIComponent: 1, decodeURIComponent: 1, setTimeout: 1, clearTimeout: 1 };
  const attrs = ['onclick', 'oninput', 'onchange', 'onblur', 'onsubmit', 'onkeydown', 'onkeyup'];
  const badFns = new Set();
  document.querySelectorAll('[onclick],[oninput],[onchange],[onblur],[onsubmit],[onkeydown],[onkeyup]').forEach(el => {
    attrs.forEach(a => {
      const v = el.getAttribute(a);
      if (!v) return;
      const re = /([A-Za-z_$][\w$]*)\s*\(/g;
      let m;
      while ((m = re.exec(v))) {
        const fn = m[1];
        // 前面带点的是方法调用（document.getElementById / Math.max / event.stopPropagation）
        if (m.index > 0 && v.charAt(m.index - 1) === '.') continue;
        if (KW[fn]) continue;
        let isFn = false;
        try { isFn = typeof window[fn] === 'function'; } catch (e) { isFn = false; }
        if (!isFn) badFns.add(fn);
      }
    });
  });
  add(badFns.size === 0, '按钮绑定', badFns.size ? ('找不到函数：' + Array.from(badFns).slice(0, 6).join('、')) : '内联事件都接得上');

  // 4 关键函数
  const fns = ['addMessage', 'renderChatMessages', 'saveData', 'flushSaveData', 'applyTheme', 'initMusicFab',
    'toggleMusicPanel', 'renderMusicList', 'openSurveyQuickMenu', 'openChatSurveyEditor', 'sendSurveyToContact',
    'scheduleAutoCall', 'scheduleIncomingLetter', 'showStorageUsage', 'openCallDetail', 'loadMoreMessages',
    'compressStoredImages', 'openMySurveyLibEditor', 'getMomentsCfg', 'getAutoCallCfg', 'renderMomentsFeed'];
  const missFn = fns.filter(f => typeof window[f] !== 'function');
  add(missFn.length === 0, '关键函数', missFn.length ? ('缺：' + missFn.join('、')) : (fns.length + ' 个都在'));

  // 5 数据结构
  let d = null;
  try { d = appData; } catch (e) { d = null; }
  const structOk = !!d && typeof d === 'object' && !!d.settings && !!d.chatRecords;
  add(structOk, '数据结构', structOk ? 'chatRecords / settings 正常' : 'appData 读不到，可能要重新导入备份');

  // 6 消息完整性
  let msgCount = 0, brokenMsg = 0, convCount = 0;
  if (d && d.chatRecords && typeof d.chatRecords === 'object') {
    const keys = Object.keys(d.chatRecords);
    convCount = keys.length;
    keys.forEach(k => {
      const arr = d.chatRecords[k];
      if (!Array.isArray(arr)) { brokenMsg++; return; }
      msgCount += arr.length;
      arr.forEach(m => { if (!m || !m.type) brokenMsg++; });
    });
  }
  add(brokenMsg === 0, '聊天记录', convCount + ' 个会话 · ' + msgCount + ' 条消息' + (brokenMsg ? (' · 异常 ' + brokenMsg + ' 条') : ''));

  // 7 参数
  let cfgMsg = [];
  ['getAutoCallCfg', 'getIncomingLetterCfg', 'getMomentsCfg'].forEach(fn => {
    let ok = false;
    try { const r = window[fn](); ok = !!r && typeof r === 'object'; } catch (e) { ok = false; }
    cfgMsg.push((ok ? '' : '✗ ') + fn.replace('get', '').replace('Cfg', ''));
  });
  add(cfgMsg.every(x => x.indexOf('✗') !== 0), '参数读取', cfgMsg.join(' · '));

  // 8 存储
  let rawLen = 0, idbMode = false;
  try { rawLen = (localStorage.getItem(typeof STORAGE_KEY !== 'undefined' ? STORAGE_KEY : 'vislta_data') || '').length; } catch (e) {}
  try { idbMode = !!window.__idbMode; } catch (e) {}
  add(rawLen < 5000000, '本地存储', (rawLen / 1024 / 1024).toFixed(2) + ' MB（约 5 MB 上限）' + (idbMode ? ' · 已切大容量存储' : ''));

  // 9 图片体积
  let bigImgs = 0, bigMax = 0;
  if (d && d.chatRecords) {
    Object.keys(d.chatRecords).forEach(k => {
      (d.chatRecords[k] || []).forEach(m => {
        if (m && typeof m.content === 'string' && m.content.slice(0, 5) === 'data:' && m.content.length > 800000) {
          bigImgs++; bigMax = Math.max(bigMax, m.content.length);
        }
      });
    });
  }
  add(bigImgs < 15, '大图', bigImgs ? (bigImgs + ' 张超过 800KB' + (bigMax ? ('，最大 ' + (bigMax / 1024 / 1024).toFixed(1) + ' MB') : '') + '，可用存储弹窗里的「压缩大图」') : '没有特别大的图');

  // 10 音乐
  let songInfo = '读不到歌单';
  try {
    const songs = getCurrentSongs() || [];
    const bad = songs.filter(x => x && x.bad).length;
    songInfo = songs.length + ' 首' + (bad ? (' · ' + bad + ' 首标记放不了') : ' · 没有坏标记');
  } catch (e) { songInfo = '歌单读取报错'; }
  add(true, '音乐', songInfo);

  // 11 版本一致
  let pageVer = '';
  const sc = document.querySelector('script[src*="app.js?v="]');
  if (sc && sc.getAttribute('src')) {
    const m2 = sc.getAttribute('src').match(/v=([^&"]+)/);
    if (m2) pageVer = m2[1];
  }
  add(!pageVer || pageVer === SELF_CHECK_VER, '版本', pageVer ? ('页面 ' + pageVer + ' · 代码 ' + SELF_CHECK_VER) : ('没读到版本号 · 代码 ' + SELF_CHECK_VER));

  // 12 错误日志
  const log = getErrLog();
  add(log.length === 0, '运行错误', log.length ? ('抓到 ' + log.length + ' 条，看下面') : '没有记录');

  // 13 定时任务
  const tInfo = [];
  try { tInfo.push('来电 ' + (autoCallTimer ? '计时中' : '未计时')); } catch (e) { tInfo.push('来电 读不到'); }
  try { tInfo.push('来信 ' + (incomingLetterTimer && incomingLetterTimer.id ? '计时中' : '未计时')); } catch (e) { tInfo.push('来信 读不到'); }
  add(true, '定时任务', tInfo.join(' · '));

  return items;
}

function runSelfCheck() {
  const items = selfCheckCollect();
  const bad = items.filter(i => !i.ok);
  const log = getErrLog().slice(-5).reverse();
  const okColor = '#4caf50';
  const body = `
    <div style="display:flex;gap:10px;align-items:baseline;margin-bottom:10px;">
      <div style="font-size:14px;font-weight:700;color:${bad.length ? 'var(--danger)' : okColor};">${bad.length ? (bad.length + ' 项要看一下') : '全部正常'}</div>
      <div style="font-size:11px;color:var(--text-tertiary);">共 ${items.length} 项 · ${new Date().toLocaleTimeString()}</div>
    </div>
    <div style="display:flex;flex-direction:column;gap:6px;">
      ${items.map(i => `
        <div style="display:flex;gap:8px;padding:7px 9px;border-radius:8px;background:${i.ok ? 'var(--bg-tertiary, #f5f7fa)' : 'var(--danger-soft, #fde8e8)'};">
          <i class="fas ${i.ok ? 'fa-check' : 'fa-triangle-exclamation'}" style="color:${i.ok ? okColor : 'var(--danger)'};font-size:12px;margin-top:2px;"></i>
          <div style="flex:1;min-width:0;">
            <div style="font-size:12px;font-weight:600;">${i.name}</div>
            ${i.detail ? `<div style="font-size:11px;color:var(--text-tertiary);word-break:break-all;line-height:1.45;">${escapeHtml(i.detail)}</div>` : ''}
          </div>
        </div>`).join('')}
    </div>
    ${log.length ? `
      <div style="margin:14px 0 4px;font-size:12px;font-weight:600;">最近错误</div>
      ${log.map(l => `<div style="font-size:11px;color:var(--text-tertiary);padding:4px 0;border-bottom:1px solid var(--border-color);word-break:break-all;">${new Date(l.t).toLocaleString()} · ${escapeHtml(l.m)} ${l.s ? '· ' + escapeHtml(l.s) : ''}</div>`).join('')}
    ` : ''}
  `;
  const footer = `
    <button class="btn btn-secondary" onclick="clearErrLog()">清日志</button>
    <button class="btn btn-secondary" onclick="copySelfCheckReport()">复制</button>
    <button class="btn btn-primary" onclick="rerunSelfCheck()">重新检测</button>
  `;
  window.currentModalId = showModal('自检', body, footer);
  window.__lastSelfCheck = items;
}

function rerunSelfCheck() {
  if (window.currentModalId) closeModal(window.currentModalId);
  setTimeout(runSelfCheck, 150);
}

function copySelfCheckReport() {
  const items = window.__lastSelfCheck || [];
  const head = 'Vislta ' + SELF_CHECK_VER + ' 自检报告 ' + new Date().toLocaleString();
  const lines = items.map(i => (i.ok ? 'OK  ' : '!!  ') + i.name + '：' + (i.detail || ''));
  const text = head + '\n' + lines.join('\n');
  try {
    navigator.clipboard.writeText(text).then(function () { showToast('已复制'); }, function () { showToast('复制失败，长按选中也行'); });
  } catch (e) {
    showToast('复制失败');
  }
}

installErrorTrap();


// ==================== v42.0：省电模式 ====================
function applyPowerSaveUI() {
  var manual = !!(appData.settings && appData.settings.powerSave);
  var low = !!window.__lowBatteryPowerSave;
  var on = manual || low;
  document.body.classList.toggle('power-save', on);
  var st = document.getElementById('powerSaveState');
  if (st) st.textContent = on ? (low && !manual ? '省电·低电' : '省电') : '标准';
}
function togglePowerSave() {
  if (!appData.settings) appData.settings = {};
  appData.settings.powerSave = !appData.settings.powerSave;
  saveData();
  applyPowerSaveUI();
  showToast(appData.settings.powerSave ? '省电模式：开' : '省电模式：关，回到标准');
}
function setLowBatteryPowerSave(v) {
  window.__lowBatteryPowerSave = !!v;
  try { applyPowerSaveUI(); } catch (e) {}
}

// ==================== v40.0：手机主题 ====================
var HS_COLORS = { blue: '#4f7df3', purple: '#8b6df2', pink: '#ef6f9b', green: '#2eb98a', yellow: '#e8a420' };
function getPhoneTheme() {
  if (!appData.settings.phoneTheme || typeof appData.settings.phoneTheme !== 'object') appData.settings.phoneTheme = {};
  var t = appData.settings.phoneTheme;
  if (!t.wall) t.wall = 'snow';
  if (!t.color) t.color = 'blue';
  if (typeof t.dark !== 'boolean') t.dark = false;
  if (!t.radius) t.radius = 'round';
  if (typeof t.snow !== 'boolean') t.snow = true;
  if (!t.clock) t.clock = 'thin';
  if (!t.font) t.font = 'm';
  if (typeof t.lyric !== 'boolean') t.lyric = true;
  if (!t.icons || typeof t.icons !== 'object') t.icons = {};
  if (!t.widgets || typeof t.widgets !== 'object') t.widgets = { today: true, music: true, lyric: true };
  if (typeof t.widgets.today !== 'boolean') t.widgets.today = true;
  if (typeof t.widgets.music !== 'boolean') t.widgets.music = true;
  if (typeof t.widgets.lyric !== 'boolean') t.widgets.lyric = true;
  if (!Array.isArray(t.widgetOrder)) t.widgetOrder = ['today', 'music'];
  if (typeof t.autoColor !== 'boolean') t.autoColor = false;
  if (!t.customColor) t.customColor = '';
  return t;
}
function applyGenAssetVars(hp) {
  if (!window.HS_ASSETS || window.__hsAssetVars) return;
  window.__hsAssetVars = true;
  if (hp && HS_ASSETS.wallpapers) {
    if (HS_ASSETS.wallpapers.snow) hp.style.setProperty('--hs-wall-ice', 'url("' + HS_ASSETS.wallpapers.snow + '")');
    if (HS_ASSETS.wallpapers.white) hp.style.setProperty('--hs-wall-moon', 'url("' + HS_ASSETS.wallpapers.white + '")');
    if (HS_ASSETS.wallpapers.star) hp.style.setProperty('--hs-wall-star', 'url("' + HS_ASSETS.wallpapers.star + '")');
  }
  if (HS_ASSETS.cover) document.documentElement.style.setProperty('--hs-default-cover', 'url("' + HS_ASSETS.cover + '")');
}
function applyPhoneTheme() {
  var hp = document.getElementById('homePage');
  if (!hp) return;
  try { applyGenAssetVars(hp); } catch (e) {}
  var t = getPhoneTheme();
  hp.dataset.wall = t.wall || 'snow';
  hp.dataset.hsradius = t.radius || 'round';
  hp.dataset.hsclock = t.clock || 'thin';
  hp.dataset.hsdark = t.dark ? '1' : '0';
  hp.classList.toggle('hs-nosnow', !t.snow);
  hp.style.setProperty('--hsc', (t.autoColor && t.customColor) ? t.customColor : (HS_COLORS[t.color] || HS_COLORS.blue));
  if (t.wall === 'custom' && t.customWall) {
    hp.style.setProperty('--hs-wall-img', 'url("' + t.customWall + '")');
  }
  document.body.classList.remove('fs-s', 'fs-m', 'fs-l');
  document.body.classList.add('fs-' + (t.font || 'm'));
  applyHomeWidgetPrefs();
}
function applyHomeWidgetPrefs() {
  var t = getPhoneTheme();
  var wrap = document.getElementById('homeWidgets');
  var map = { today: document.querySelector('#homeWidgets .hs-today'), music: document.querySelector('#homeWidgets .hs-now') };
  if (wrap) {
    wrap.style.display = (t.widgets.today || t.widgets.music) ? '' : 'none';
    Object.keys(map).forEach(function (id, i) {
      var el = map[id];
      if (!el) return;
      el.style.display = t.widgets[id] ? '' : 'none';
      el.style.order = String(t.widgetOrder.indexOf(id) >= 0 ? t.widgetOrder.indexOf(id) : i);
    });
  }
  if (t.widgets.lyric === false) {
    var ly = document.getElementById('homeLyric');
    if (ly) ly.style.display = 'none';
  }
}
function toggleHomeWidget(id) {
  var t = getPhoneTheme();
  t.widgets[id] = !t.widgets[id];
  saveData();
  applyPhoneTheme();
  if (document.getElementById('ptBody')) renderPhoneThemeBodyInto();
}
function swapHomeWidgets() {
  var t = getPhoneTheme();
  t.widgetOrder = (t.widgetOrder[0] === 'today') ? ['music', 'today'] : ['today', 'music'];
  saveData();
  applyPhoneTheme();
  if (document.getElementById('ptBody')) renderPhoneThemeBodyInto();
}
function setPhoneTheme(k, v) {
  var t = getPhoneTheme();
  t[k] = v;
  if (k === 'dark') {
    appData.settings.darkMode = !!v;
    appData.settings.autoTheme = false;
    appData.settings.themeTime = false;
    applyTheme();
  }
  saveData();
  applyPhoneTheme();
  if (document.getElementById('ptBody')) renderPhoneThemeBodyInto();
}
function openPhoneThemeModal() {
  window.currentModalId = showModal('手机模式主题', '<div id="ptBody"></div>', '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button>');
  renderPhoneThemeBodyInto();
}
function renderPhoneThemeBodyInto() {
  var box = document.getElementById('ptBody');
  if (!box) return;
  var t = getPhoneTheme();
  var wallChips = [['snow', '冰雾'], ['white', '月白'], ['pink', '暖粉'], ['star', '冰蓝夜']].map(function (x) {
    return '<button class="pt-chip' + (t.wall === x[0] ? ' on' : '') + '" onclick="setPhoneTheme(\'wall\',\'' + x[0] + '\')">' + x[1] + '</button>';
  }).join('');
  var colorSw = [['blue', '#4f7df3'], ['purple', '#8b6df2'], ['pink', '#ef6f9b'], ['green', '#2eb98a'], ['yellow', '#e8a420']].map(function (c) {
    return '<button class="pt-swatch' + (t.color === c[0] ? ' on' : '') + '" style="background:' + c[1] + '" onclick="setPhoneTheme(\'color\',\'' + c[0] + '\')"></button>';
  }).join('');
  var radiusChips = [['round', '圆角'], ['square', '方形'], ['circle', '圆形']].map(function (x) {
    return '<button class="pt-chip' + (t.radius === x[0] ? ' on' : '') + '" onclick="setPhoneTheme(\'radius\',\'' + x[0] + '\')">' + x[1] + '</button>';
  }).join('');
  var clockChips = [['thin', '细体大字'], ['normal', '普通']].map(function (x) {
    return '<button class="pt-chip' + (t.clock === x[0] ? ' on' : '') + '" onclick="setPhoneTheme(\'clock\',\'' + x[0] + '\')">' + x[1] + '</button>';
  }).join('');
  var fontChips = [['s', '小'], ['m', '中'], ['l', '大']].map(function (x) {
    return '<button class="pt-chip' + (t.font === x[0] ? ' on' : '') + '" onclick="setPhoneTheme(\'font\',\'' + x[0] + '\')">' + x[1] + '</button>';
  }).join('');
  box.innerHTML =
    '<div class="pt-row"><div class="pt-label">壁纸</div><div class="pt-chips">' + wallChips +
      '<label class="pt-chip" style="display:inline-block;">从相册选…<input type="file" accept="image/*" style="display:none;" onchange="ptWallFile(this)"></label>' +
    '</div>' + (t.wall === 'custom' ? '<div class="pt-note">正在用相册图片做壁纸</div>' : '') + '</div>' +
    '<div class="pt-row"><div class="pt-label">主色</div><div class="pt-chips">' + colorSw +
            '<button class="pt-chip' + (t.autoColor ? ' on' : '') + '" onclick="setPhoneTheme(\'autoColor\',' + (!t.autoColor) + ')">壁纸取色</button>' +
      '</div></div>' +
    '<div class="pt-row"><div class="pt-label">深浅色</div><div class="pt-chips">' +
      '<button class="pt-chip' + (!t.dark ? ' on' : '') + '" onclick="setPhoneTheme(\'dark\',false)">浅色</button>' +
      '<button class="pt-chip' + (t.dark ? ' on' : '') + '" onclick="setPhoneTheme(\'dark\',true)">深色</button></div></div>' +
    '<div class="pt-row"><div class="pt-label">图标圆角</div><div class="pt-chips">' + radiusChips + '</div></div>' +
    '<div class="pt-row"><div class="pt-label">雪花动效</div><div class="pt-chips">' +
      '<button class="pt-chip' + (t.snow ? ' on' : '') + '" onclick="setPhoneTheme(\'snow\',true)">开</button>' +
      '<button class="pt-chip' + (!t.snow ? ' on' : '') + '" onclick="setPhoneTheme(\'snow\',false)">关</button></div></div>' +
    '<div class="pt-row"><div class="pt-label">时钟样式</div><div class="pt-chips">' + clockChips + '</div></div>' +
    '<div class="pt-row"><div class="pt-label">字号</div><div class="pt-chips">' + fontChips + '</div></div>' +
    '<div class="pt-row"><div class="pt-label">桌面歌词</div><div class="pt-chips">' +
      '<button class="pt-chip' + (t.lyric ? ' on' : '') + '" onclick="setPhoneTheme(\'lyric\',true)">开</button>' +
      '<button class="pt-chip' + (!t.lyric ? ' on' : '') + '" onclick="setPhoneTheme(\'lyric\',false)">关</button></div></div>' +
    '<div class="pt-row"><div class="pt-label">桌面小组件</div><div class="pt-chips">' +
      '<button class="pt-chip' + (t.widgets.today ? ' on' : '') + '" onclick="toggleHomeWidget(\'today\')">今天</button>' +
      '<button class="pt-chip' + (t.widgets.music ? ' on' : '') + '" onclick="toggleHomeWidget(\'music\')">正在听</button>' +
      '<button class="pt-chip' + (t.widgets.lyric ? ' on' : '') + '" onclick="toggleHomeWidget(\'lyric\')">歌词</button>' +
      '<button class="pt-chip" onclick="swapHomeWidgets()">今天 ↔ 正在听</button></div></div>' +
    '<div class="pt-row"><div class="pt-label">桌面图标</div><div class="pt-chips">' +
      '<button class="pt-chip" onclick="resetAllHomeIcons()">全部恢复默认</button></div>' +
      '<div class="pt-note">长按桌面上的单个图标，可以从相册换图或恢复默认。</div></div>';
}
function ptWallFile(inp) {
  var f = inp.files && inp.files[0];
  if (!f) return;
  showToast('正在处理图片…');
  var url = URL.createObjectURL(f);
  var img = new Image();
  img.onload = function () {
    try {
      var mw = 900;
      var sc = Math.min(1, mw / Math.max(img.width, img.height));
      var c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * sc));
      c.height = Math.max(1, Math.round(img.height * sc));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      var durl = c.toDataURL('image/jpeg', 0.72);
      var t = getPhoneTheme();
      try {
        var c2 = document.createElement('canvas'); c2.width = 1; c2.height = 1;
        c2.getContext('2d').drawImage(c, 0, 0, 1, 1);
        var px = c2.getContext('2d').getImageData(0, 0, 1, 1).data;
        var cr = Math.min(245, Math.round(px[0] * 0.82 + 35));
        var cg = Math.min(245, Math.round(px[1] * 0.82 + 35));
        var cb = Math.min(245, Math.round(px[2] * 0.82 + 35));
        t.customColor = '#' + [cr, cg, cb].map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
      } catch (e2) {}
      t.customWall = durl;
      t.wall = 'custom';
      saveData();
      applyPhoneTheme();
      if (document.getElementById('ptBody')) renderPhoneThemeBodyInto();
    } catch (e) { showToast('图片处理失败'); }
    try { URL.revokeObjectURL(url); } catch (e) {}
  };
  img.onerror = function () { showToast('这张图读不了'); };
  img.src = url;
}

// ==================== v40.0：主屏歌词 ====================
function updateHomeLyric() {
  var el = document.getElementById('homeLyric');
  if (!el) return;
  var t = getPhoneTheme();
  var m = null;
  try { m = findCurrentMusic(); } catch (e) {}
  var au = document.getElementById('musicAudio');
  var playing = !!(au && !au.paused);
  if (!t.lyric || t.widgets.lyric === false || !m || !playing) { el.style.display = 'none'; return; }
  el.style.display = 'flex';
  var tx = document.getElementById('homeLyricText');
  if (tx) tx.textContent = '♪ ' + m.name + (m.artist ? (' - ' + m.artist) : '') + ' · 正在听';
}

// ==================== v42.0：返回逻辑（系统返回键 / 侧滑 / 左上箭头共用） ====================
function syncPhoneBackBtn() {
  var b = document.getElementById('phoneBackBtn');
  if (!b) return;
  var show = document.body.classList.contains('phone-mode') && currentPage !== 'home' && currentPage !== 'chat';
  b.classList.toggle('show', show);
}
function phoneBack(fromSystem) {
  var mods = document.querySelectorAll('#modalContainer .modal-overlay.show');
  if (mods.length) {
    var last = mods[mods.length - 1];
    closeModal(last.id);
    return true;
  }
  var ip = document.getElementById('imagePreview');
  if (ip && ip.classList.contains('show')) { closeImagePreview(); return true; }
  var ma = document.getElementById('musicApp');
  if (ma && ma.classList.contains('open')) { closeMusicApp(); return true; }
  var rec = document.getElementById('recentsOverlay');
  if (rec) { rec.remove(); return true; }
  var tp = document.getElementById('togetherPanel');
  if (tp) {
    var r = tp.getBoundingClientRect();
    if (r.top < window.innerHeight / 2) { minimizeTogether(); return true; }
  }
  var menus = document.querySelectorAll('.dropdown-menu.show');
  if (menus.length) { menus.forEach(function (m) { m.classList.remove('show'); }); return true; }
  var sb = document.getElementById('msgSearchBar');
  if (sb && sb.style.display !== 'none') { toggleMsgSearch(false); return true; }
  var ae = document.activeElement;
  if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) { try { ae.blur(); } catch (e) {} return true; }
  if (currentPage === 'chat' && document.body.classList.contains('phone-mode')) {
    var side = document.getElementById('conversationSidebar');
    if (side && !side.classList.contains('show')) { side.classList.add('show'); return true; }
  }
  if (currentPage !== 'home') { switchPage('home'); return true; }
  return false;
}
var lastHomeBackAt = 0, phoneBackInited = false;
function initPhoneBack() {
  if (phoneBackInited) return;
  phoneBackInited = true;
  try { history.pushState({ vislta: 1 }, ''); } catch (e) {}
  window.addEventListener('popstate', function () {
    var handled = false;
    try { handled = phoneBack(true); } catch (e) {}
    if (handled) {
      try { history.pushState({ vislta: 1 }, ''); } catch (e) {}
      return;
    }
    var now = Date.now();
    if (now - lastHomeBackAt < 1700) {
      lastHomeBackAt = 0;
      try { history.back(); } catch (e) {}
      return;
    }
    lastHomeBackAt = now;
    showToast('再按一次退出');
    try { history.pushState({ vislta: 1 }, ''); } catch (e) {}
  });
}
// ==================== v37.2：iPhone 式导航（底部横条 + 左缘返回） ====================
var __iphoneNavInited = false;
function iphoneGoHome() {
  if (!document.body.classList.contains('phone-mode')) return;
  var mods = document.querySelectorAll('#modalContainer .modal-overlay.show');
  if (mods.length) { try { closeModal(mods[mods.length - 1].id); } catch (e) {} return; }
  var ma = document.getElementById('musicApp');
  if (ma && ma.classList.contains('open')) { try { closeMusicApp(); } catch (e) {} }
  var rec = document.getElementById('recentsOverlay');
  if (rec) rec.remove();
  var tp = document.getElementById('togetherPanel');
  if (tp && tp.getBoundingClientRect().top < window.innerHeight / 2) { try { minimizeTogether(); } catch (e) {} }
  if (currentPage !== 'home') switchPage('home');
}
function initIphoneNav() {
  if (__iphoneNavInited) return;
  __iphoneNavInited = true;
  var bar = document.getElementById('iphoneHomeBar');
  if (bar) {
    bar.addEventListener('click', iphoneGoHome);
    var sy = 0;
    bar.addEventListener('touchstart', function (e) { sy = e.touches[0].clientY; }, { passive: true });
    bar.addEventListener('touchend', function (e) {
      if (sy - e.changedTouches[0].clientY > 12) iphoneGoHome();
    }, { passive: true });
  }
  var edgeX = 0, edgeY = 0, edgeOn = false;
  document.addEventListener('touchstart', function (e) {
    if (!document.body.classList.contains('phone-mode') || currentPage === 'home') return;
    var t = e.touches[0];
    edgeX = t.clientX; edgeY = t.clientY;
    edgeOn = edgeX <= 26;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!edgeOn) return;
    edgeOn = false;
    var t = e.changedTouches[0];
    var dx = t.clientX - edgeX, dy = t.clientY - edgeY;
    if (dx > 58 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      try { phoneBack(); } catch (err) {}
    }
  }, { passive: true });
}
function openRecents() {
  var old = document.getElementById('recentsOverlay');
  if (old) old.remove();
  var pages = [
    ['home', '主页', 'fa-house'],
    ['chat', '聊天', 'fa-comment-dots'],
    ['contacts', '通讯录', 'fa-address-book'],
    ['moments', '朋友圈', 'fa-camera'],
    ['letters', '信件', 'fa-envelope'],
    ['settings', '设置', 'fa-cog']
  ];
  var items = pages.map(function (x) {
    return '<div class="recents-item" onclick="closeRecents();switchPage(\'' + x[0] + '\')"><i class="fas ' + x[2] + '"></i>' + x[1] + '</div>';
  }).join('');
  items += '<div class="recents-item" onclick="closeRecents();openMusicApp()"><i class="fas fa-music"></i>音乐</div>';
  var ov = document.createElement('div');
  ov.id = 'recentsOverlay';
  ov.innerHTML = '<div class="recents-box" onclick="event.stopPropagation()"><div class="recents-head"><span>多任务</span><button onclick="closeRecents()"><i class="fas fa-times"></i></button></div>' + items + '</div>';
  ov.addEventListener('click', closeRecents);
  document.body.appendChild(ov);
}
function closeRecents() {
  var ov = document.getElementById('recentsOverlay');
  if (ov) ov.remove();
}

// ==================== v40.0：一起听（整页 + 聊天） ====================
function tgCurrentPeerName() {
  if (!togetherSession) return 'TA';
  var c = (appData.contacts || []).find(function (x) { return x.id === togetherSession.chatId; });
  return c ? c.name : 'TA';
}
function tgDistanceKm(id) {
  var h = 0, s = String(id || '');
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return 8 + (h % 900);
}
function tgUpdateMeta() {
  if (!togetherSession) return;
  var el = document.getElementById('tgMeta');
  if (!el) return;
  var mins = Math.max(0, Math.floor((Date.now() - (togetherSession.startedAt || Date.now())) / 60000));
  var h = Math.floor(mins / 60), m = mins % 60;
  el.textContent = '相距 ' + tgDistanceKm(togetherSession.chatId) + ' 公里 · 一起听了 ' + h + ' 小时 ' + m + ' 分钟';
  var ly = document.getElementById('tgLyric');
  if (ly) ly.textContent = '《' + (togetherSession.songName || '这首歌') + '》' + (togetherSession.artist ? (' · ' + togetherSession.artist) : '');
}
function togetherTick() {
  const au = document.getElementById('togetherAudio');
  const cur = document.getElementById('tgCur');
  const dur = document.getElementById('tgDur');
  const seek = document.getElementById('tgSeek');
  if (!au) return;
  const d = isFinite(au.duration) ? au.duration : 0;
  if (cur) cur.textContent = fmtTime(au.currentTime || 0);
  if (dur) dur.textContent = d ? fmtTime(d) : '--:--';
  if (seek) seek.value = d ? Math.round((au.currentTime / d) * 1000) : 0;
  setTgPlayIcon(!au.paused);
  const mt = document.getElementById('tgMiniTitle');
  if (mt && togetherSession) mt.textContent = togetherSession.songName || '一起听';
  try { tgUpdateMeta(); } catch (e) {}
  try {
    var chat = document.getElementById('tgChat');
    if (chat && chat.classList.contains('open')) renderTogetherChat();
  } catch (e) {}
}
function toggleTogetherChat() {
  var c = document.getElementById('tgChat');
  if (!c) return;
  var open = c.classList.toggle('open');
  if (open) {
    renderTogetherChat(true);
    setTimeout(function () { var i = document.getElementById('tgChatInput'); if (i) i.focus(); }, 240);
  }
}
function renderTogetherChat(force) {
  if (!togetherSession) return;
  var box = document.getElementById('tgChatList');
  if (!box) return;
  var key = tgKey(togetherSession.chatType, togetherSession.chatId);
  var all = appData.chatRecords[key] || [];
  var msgs = all.filter(function (m) { return m && (m.type === 'text') && !m.recalled; }).slice(-40);
  if (!force && box.dataset.c === String(msgs.length)) return;
  box.dataset.c = String(msgs.length);
  var html = msgs.map(function (m) {
    var mine = isSelf(m.sender);
    return '<div class="tgf-cmsg ' + (mine ? 'me' : 'peer') + '">' + escapeHtml(m.content || '') + '</div>';
  }).join('');
  box.innerHTML = html || '<div class="tgf-cmsg sys">说点什么，TA 会在这里回你。</div>';
  box.scrollTop = box.scrollHeight;
}
function tgChatSend() {
  if (!togetherSession) { showToast('还没在一起听'); return; }
  var inp = document.getElementById('tgChatInput');
  if (!inp) return;
  var v = (inp.value || '').trim();
  if (!v) return;
  inp.value = '';
  var chatType = togetherSession.chatType;
  var chatId = togetherSession.chatId;
  var key = tgKey(chatType, chatId);
  var before = appData.unreadMap[key] || 0;
  var viewing = appData.currentChatId === chatId && appData.currentChatType === chatType;
  addMessageTo(chatType, chatId, { type: 'text', sender: getSelfId(), time: Date.now(), content: v });
  if (!viewing && appData.unreadMap[key]) {
    appData.unreadMap[key] = before;
    saveData();
    renderConversations();
  }
  renderTogetherChat(true);
  setTimeout(function () {
    if (!togetherSession) return;
    try {
      generateReply(chatType, chatId, appData.settings.replyCountMin || 1, appData.settings.replyCountMax || 2, appData.settings.wordsPerMessage || 8);
    } catch (e) {}
    setTimeout(function () {
      try {
        if (togetherSession) {
          var k = tgKey(chatType, chatId);
          var stillViewing = appData.currentChatId === chatId && appData.currentChatType === chatType;
          if (!stillViewing && appData.unreadMap[k]) {
            appData.unreadMap[k] = Math.max(0, appData.unreadMap[k] - 1);
            saveData();
            renderConversations();
          }
        }
      } catch (e) {}
    }, 900);
  }, randomInt(1100, 2400));
}

// ==================== v40.0：互动小游戏 ====================
function gamePeerName() {
  if (!appData.currentChatId) return 'TA';
  if (appData.currentChatType === 'group') {
    var g = (appData.groups || []).find(function (x) { return x.id === appData.currentChatId; });
    return g ? g.name : '群里';
  }
  var c = (appData.contacts || []).find(function (x) { return x.id === appData.currentChatId; });
  return c ? c.name : 'TA';
}
function gameLogPush(kind, name, result) {
  if (!Array.isArray(appData.gameLog)) appData.gameLog = [];
  appData.gameLog.unshift({
    kind: kind, name: name, result: result,
    peer: gamePeerName(), peerId: appData.currentChatId || '', at: Date.now()
  });
  if (appData.gameLog.length > 300) appData.gameLog.length = 300;
  saveData();
}
function finishGame(kind, name, result, detail) {
  gameLogPush(kind, name, result);
  try {
    addMessage({ type: 'game', sender: getSelfId(), time: Date.now(), game: { kind: 'result', name: name, result: result, detail: detail || '', done: true } });
  } catch (e) {}
}
var GAME_KINDS = ['', 'rps', 'ttt', 'gomoku', 'guess', 'idiom', 'draw'];
var GAME_LABELS = { rps: '石头剪刀布', ttt: '井字棋', gomoku: '五子棋', guess: '猜数字', idiom: '成语接龙', draw: '你画我猜' };
function openFunMenu() {
  if (!appData.currentChatId) { showToast('先选一个会话'); return; }
  var body = '<div class="game-sub">选一个发起邀请，对方可以接受或拒绝</div><div class="fun-grid">' +
    '<button class="fun-item" onclick="closeModal(window.currentModalId);sendGameInvite(1)"><i class="fas fa-hand-scissors"></i><span>石头剪刀布</span></button>' +
    '<button class="fun-item" onclick="closeModal(window.currentModalId);sendGameInvite(2)"><i class="fas fa-hashtag"></i><span>井字棋</span></button>' +
    '<button class="fun-item" onclick="closeModal(window.currentModalId);sendGameInvite(3)"><i class="fas fa-border-all"></i><span>五子棋</span></button>' +
    '<button class="fun-item" onclick="closeModal(window.currentModalId);sendGameInvite(4)"><i class="fas fa-question"></i><span>猜数字</span></button>' +
    '<button class="fun-item" onclick="closeModal(window.currentModalId);sendGameInvite(5)"><i class="fas fa-book"></i><span>成语接龙</span></button>' +
    '<button class="fun-item" onclick="closeModal(window.currentModalId);sendGameInvite(6)"><i class="fas fa-paintbrush"></i><span>你画我猜</span></button>' +
    '<button class="fun-item" onclick="closeModal(window.currentModalId);funDice()"><i class="fas fa-dice"></i><span>掷骰子</span></button>' +
    '<button class="fun-item" onclick="closeModal(window.currentModalId);funCoin()"><i class="fas fa-coins"></i><span>抛硬币</span></button>' +
    '<button class="fun-item" onclick="closeModal(window.currentModalId);peerInviteGame(true)"><i class="fas fa-envelope-open-text"></i><span>等 TA 约我</span></button>' +
    '<button class="fun-item" onclick="closeModal(window.currentModalId);openWeatherCard()"><i class="fas fa-cloud-sun"></i><span>天气卡片</span></button>' +
    '</div>';
  window.currentModalId = showModal('小游戏', body, '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">取消</button>');
}
function openGameByKind(kind) {
  if (kind === 'rps') return openRpsGame();
  if (kind === 'ttt') return openTttGame();
  if (kind === 'gomoku') return openGomokuGame();
  if (kind === 'guess') return openGuessGame();
  if (kind === 'idiom') return openIdiomGame();
  if (kind === 'draw') return openDrawGuessGame();
}
function gameInviteByTime(time) {
  var key = tgKey(appData.currentChatType, appData.currentChatId);
  var arr = appData.chatRecords[key] || [];
  return arr.find(function (x) { return x && x.time === time && x.type === 'gameinvite'; });
}
function sendGameInvite(kind) {
  if (typeof kind === 'number') kind = GAME_KINDS[kind];
  if (!appData.currentChatId) { showToast('先选一个会话'); return; }
  var name = GAME_LABELS[kind] || '小游戏';
  var type = appData.currentChatType, id = appData.currentChatId;
  var time = Date.now();
  var inv = { id: 'gi' + time, kind: kind, name: name, status: 'pending', fromSelf: true };
  addMessage({ type: 'gameinvite', sender: getSelfId(), time: time, inv: inv });
  setTimeout(function () { resolveOutgoingGameInvite(tgKey(type, id), time); }, randomInt(1300, 2400));
}
function resolveOutgoingGameInvite(key, time) {
  var arr = appData.chatRecords[key] || [];
  var m = arr.find(function (x) { return x && x.time === time && x.type === 'gameinvite'; });
  if (!m || !m.inv || m.inv.status !== 'pending') return;
  var accepted = Math.random() < 0.70;
  m.inv.status = accepted ? 'accepted' : 'declined';
  m.inv.resolvedAt = Date.now();
  saveData();
  if (appData.currentChatId && tgKey(appData.currentChatType, appData.currentChatId) === key) renderChatMessages();
  if (accepted) {
    showToast('TA 接受了');
    setTimeout(function () {
      if (!appData.currentChatId || tgKey(appData.currentChatType, appData.currentChatId) !== key) return;
      openGameByKind(m.inv.kind);
    }, 520);
  } else {
    showToast('TA 拒绝了这次邀请');
  }
}
function peerInviteGame(force) {
  if (!appData.currentChatId) { showToast('先选一个会话'); return; }
  var key = tgKey(appData.currentChatType, appData.currentChatId);
  var arr = appData.chatRecords[key] || [];
  if (arr.some(function (x) { return x && x.type === 'gameinvite' && x.inv && x.inv.status === 'pending'; })) {
    if (force) showToast('还有一条邀请没处理');
    return;
  }
  var kinds = ['rps', 'ttt', 'gomoku', 'guess', 'idiom', 'draw'];
  var kind = randomPick(kinds);
  var name = GAME_LABELS[kind];
  var time = Date.now();
  var sender = appData.currentChatId;
  var inv = { id: 'gi' + time, kind: kind, name: name, status: 'pending', fromSelf: false };
  addMessage({ type: 'gameinvite', sender: sender, time: time, inv: inv });
  __lastPeerGameInvite[key] = time;
  if (force) showToast('TA 发来一条小游戏邀请');
}
var __lastPeerGameInvite = {};
function maybePeerGameInvite() {
  if (!appData.currentChatId) return;
  if (appData.settings && appData.settings.gameInviteAuto === false) return;
  var key = tgKey(appData.currentChatType, appData.currentChatId);
  if (Date.now() - (__lastPeerGameInvite[key] || 0) < 8 * 60 * 1000) return;
  if (Math.random() > 0.30) return;
  peerInviteGame(false);
}
function gameInviteRespond(time, act) {
  if (act === 1) act = 'accept'; else if (act === 2) act = 'decline'; else if (act === 3) act = 'cancel';
  var m = gameInviteByTime(time);
  if (!m || !m.inv || m.inv.status !== 'pending') return;
  if (act === 'cancel') { m.inv.status = 'cancelled'; saveData(); renderChatMessages(); return; }
  if (act === 'decline') { m.inv.status = 'declined'; saveData(); renderChatMessages(); return; }
  if (act === 'accept') {
    m.inv.status = 'accepted'; saveData(); renderChatMessages();
    setTimeout(function () { openGameByKind(m.inv.kind); }, 180);
  }
}
function renderGameInviteBubble(msg) {
  var g = msg.inv || {};
  var mine = g.fromSelf;
  var st = g.status || 'pending';
  var statusText = '', cls = '';
  if (st === 'pending') { statusText = mine ? '等待对方回应…' : 'TA 想跟你玩一局'; }
  else if (st === 'accepted') { statusText = '已接受'; cls = 'ok'; }
  else if (st === 'declined') { statusText = mine ? 'TA 拒绝了，不玩这局' : '已拒绝'; cls = 'no'; }
  else if (st === 'cancelled') { statusText = '已取消'; cls = 'no'; }
  else { statusText = '已过期'; cls = 'no'; }
  var btns = '';
  if (st === 'pending' && !mine) {
    btns = '<div class="gi-actions"><button class="gi-btn primary" onclick="gameInviteRespond(' + msg.time + ',1)">接受</button>' +
      '<button class="gi-btn ghost" onclick="gameInviteRespond(' + msg.time + ',2)">拒绝</button></div>';
  } else if (st === 'pending' && mine) {
    btns = '<div class="gi-actions"><button class="gi-btn ghost" onclick="gameInviteRespond(' + msg.time + ',3)">取消邀请</button></div>';
  }
  return '<div class="bubble game-invite"><div class="gi-k">' + (mine ? '小游戏邀请' : 'TA 的邀请') + '</div>' +
    '<div class="gi-title">' + escapeHtml(g.name || '小游戏') + '</div>' +
    '<div class="gi-sub">' + (mine ? '等 TA 接受就开局' : '接受就开一局，拒绝也没关系') + '</div>' +
    '<div class="gi-status ' + cls + '">' + statusText + '</div>' + btns + '</div>';
}
function renderGameBubble(msg) {
  var g = msg.game || {};
  if (g.kind === 'rps') {
    var em = { rock: '✊', scissors: '✌️', paper: '🖐' };
    var my = g.my ? (em[g.my] || '') : '—';
    var ta = g.ta ? (em[g.ta] || '') : '…';
    var res = '';
    if (!g.done) res = '<span class="game-res">等 TA 出拳…</span>';
    else if (g.result === 'win') res = '<span class="game-res win">你赢了</span>';
    else if (g.result === 'lose') res = '<span class="game-res lose">你输了</span>';
    else res = '<span class="game-res">平手</span>';
    return '<div class="bubble game-bubble"><div class="game-b-title">石头剪刀布</div>' +
      '<div class="game-b-row"><span>你 ' + my + '</span><span>TA ' + ta + '</span></div>' + res + '</div>';
  }
  if (g.kind === 'draw') {
    return '<div class="bubble game-bubble"><div class="game-b-title">你画我猜</div>' +
      '<div style="font-size:13px;">你画的：' + escapeHtml(g.word || '') + '</div>' +
      '<div class="game-res ' + (g.correct ? 'win' : 'lose') + '">TA 猜：' + escapeHtml(g.guess || '') + (g.correct ? ' · 猜中了' : ' · 没猜中') + '</div></div>';
  }
  if (g.kind === 'result') {
    var cls = g.result === 'win' ? 'win' : (g.result === 'lose' ? 'lose' : '');
    var txt = g.result === 'win' ? '你赢了' : (g.result === 'lose' ? '你输了' : '平局');
    return '<div class="bubble game-bubble"><div class="game-b-title">' + escapeHtml(g.name || '小游戏') + '</div>' +
      '<div class="game-res ' + cls + '">' + txt + (g.detail ? (' · ' + escapeHtml(g.detail)) : '') + '</div></div>';
  }
  return '<div class="bubble game-bubble"><div class="game-b-title">小游戏</div></div>';
}
var RPS_EMO = { rock: ['✊', '石头'], scissors: ['✌️', '剪刀'], paper: ['🖐', '布'] };
function openRpsGame() {
  var body = '<div class="game-sub">跟 ' + escapeHtml(gamePeerName()) + ' 玩一局</div><div class="rps-row">' +
    ['rock', 'scissors', 'paper'].map(function (k) {
      return '<button class="rps-btn" onclick="rpsPick(\'' + k + '\')">' + RPS_EMO[k][0] + '<span>' + RPS_EMO[k][1] + '</span></button>';
    }).join('') + '</div>';
  window.currentModalId = showModal('石头剪刀布', body, '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">算了</button>');
}
function rpsPick(my) {
  if (window.currentModalId) closeModal(window.currentModalId);
  var chatType = appData.currentChatType, chatId = appData.currentChatId;
  var time = Date.now();
  addMessage({ type: 'game', sender: getSelfId(), time: time, game: { kind: 'rps', my: my, ta: null, result: null, done: false } });
  setTimeout(function () {
    var key = tgKey(chatType, chatId);
    var arr = appData.chatRecords[key] || [];
    var m = arr.find(function (x) { return x && x.time === time && x.type === 'game' && x.game && x.game.kind === 'rps'; });
    if (!m) return;
    var ta = randomPick(['rock', 'scissors', 'paper']);
    var res = (my === ta) ? 'draw' : (((my === 'rock' && ta === 'scissors') || (my === 'scissors' && ta === 'paper') || (my === 'paper' && ta === 'rock')) ? 'win' : 'lose');
    m.game.ta = ta; m.game.result = res; m.game.done = true;
    saveData();
    gameLogPush('rps', '石头剪刀布', res);
    if (appData.currentChatId === chatId && appData.currentChatType === chatType) renderChatMessages();
  }, randomInt(1200, 2200));
}

// ---- 井字棋 ----
var __ttt = { board: null, over: false, msg: '' };
var TTT_WINS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
function openTttGame() {
  __ttt = { board: ['', '', '', '', '', '', '', '', ''], over: false, msg: '' };
  window.currentModalId = showModal('井字棋', '<div id="tttBody"></div>', '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button>');
  renderTttBody();
}
function tttCheck(b) {
  for (var i = 0; i < 8; i++) {
    var w = TTT_WINS[i];
    if (b[w[0]] && b[w[0]] === b[w[1]] && b[w[1]] === b[w[2]]) return b[w[0]];
  }
  return '';
}
function renderTttBody() {
  var box = document.getElementById('tttBody');
  if (!box) return;
  var b = __ttt.board;
  var cells = b.map(function (v, i) {
    var cls = 'gb-cell' + (v === 'X' ? ' x' : (v === 'O' ? ' o' : ''));
    return '<button class="' + cls + '" onclick="tttMove(' + i + ')">' + v + '</button>';
  }).join('');
  var st = __ttt.over ? __ttt.msg : ('轮到你 · 你 X，' + escapeHtml(gamePeerName()) + ' O');
  box.innerHTML = '<div class="game-sub">先连成三子赢</div><div class="gb-board" style="grid-template-columns:repeat(3,1fr)">' + cells + '</div><div class="gb-status">' + st + '</div>';
}
function tttMove(i) {
  if (__ttt.over || __ttt.board[i]) return;
  __ttt.board[i] = 'X';
  var w = tttCheck(__ttt.board);
  if (w) { __ttt.over = true; __ttt.msg = '你赢了！'; finishGame('ttt', '井字棋', 'win'); renderTttBody(); return; }
  if (__ttt.board.indexOf('') < 0) { __ttt.over = true; __ttt.msg = '平局'; finishGame('ttt', '井字棋', 'draw'); renderTttBody(); return; }
  var empties = [];
  __ttt.board.forEach(function (v, k) { if (!v) empties.push(k); });
  var mv = -1;
  for (var k = 0; k < empties.length; k++) { __ttt.board[empties[k]] = 'O'; if (tttCheck(__ttt.board) === 'O') { mv = empties[k]; break; } __ttt.board[empties[k]] = ''; }
  if (mv < 0) { for (var k2 = 0; k2 < empties.length; k2++) { __ttt.board[empties[k2]] = 'X'; if (tttCheck(__ttt.board) === 'X') { mv = empties[k2]; break; } __ttt.board[empties[k2]] = ''; } }
  if (mv < 0) mv = empties[Math.floor(Math.random() * empties.length)];
  __ttt.board[mv] = 'O';
  w = tttCheck(__ttt.board);
  if (w) { __ttt.over = true; __ttt.msg = 'TA 赢了'; finishGame('ttt', '井字棋', 'lose'); renderTttBody(); return; }
  if (__ttt.board.indexOf('') < 0) { __ttt.over = true; __ttt.msg = '平局'; finishGame('ttt', '井字棋', 'draw'); renderTttBody(); return; }
  renderTttBody();
}

// ---- 五子棋（9×9） ----
var __gmk = { board: null, over: false, msg: '' };
function openGomokuGame() {
  var b = [];
  for (var i = 0; i < 81; i++) b.push('');
  __gmk = { board: b, over: false, msg: '' };
  window.currentModalId = showModal('五子棋', '<div id="gmkBody"></div>', '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button>');
  renderGmkBody();
}
function gmkWin(b, idx, ch) {
  var r = Math.floor(idx / 9), c = idx % 9;
  var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (var d = 0; d < 4; d++) {
    var n = 1;
    for (var s = 1; s < 5; s++) { var rr = r + dirs[d][0] * s, cc = c + dirs[d][1] * s; if (rr < 0 || rr > 8 || cc < 0 || cc > 8 || b[rr * 9 + cc] !== ch) break; n++; }
    for (var s2 = 1; s2 < 5; s2++) { var rr2 = r - dirs[d][0] * s2, cc2 = c - dirs[d][1] * s2; if (rr2 < 0 || rr2 > 8 || cc2 < 0 || cc2 > 8 || b[rr2 * 9 + cc2] !== ch) break; n++; }
    if (n >= 5) return true;
  }
  return false;
}
function renderGmkBody() {
  var box = document.getElementById('gmkBody');
  if (!box) return;
  var b = __gmk.board;
  var cells = b.map(function (v, i) { return '<button class="gb-cell g' + (v === '●' ? ' x' : (v === '○' ? ' o' : '')) + '" onclick="gmkMove(' + i + ')">' + v + '</button>'; }).join('');
  var st = __gmk.over ? __gmk.msg : ('你 ●，' + escapeHtml(gamePeerName()) + ' ○');
  box.innerHTML = '<div class="game-sub">五子连珠就赢 · 9×9</div><div class="gb-board" style="grid-template-columns:repeat(9,1fr);gap:2px;width:min(88vw,320px);">' + cells + '</div><div class="gb-status">' + st + '</div>';
}
function gmkMove(i) {
  if (__gmk.over || __gmk.board[i]) return;
  __gmk.board[i] = '●';
  if (gmkWin(__gmk.board, i, '●')) { __gmk.over = true; __gmk.msg = '你赢了！'; finishGame('gomoku', '五子棋', 'win'); renderGmkBody(); return; }
  var b = __gmk.board;
  var cands = [];
  for (var k = 0; k < 81; k++) {
    if (b[k]) continue;
    var r = Math.floor(k / 9), c = k % 9, near = false;
    for (var dr = -2; dr <= 2 && !near; dr++) for (var dc = -2; dc <= 2; dc++) {
      var rr = r + dr, cc = c + dc;
      if (rr < 0 || rr > 8 || cc < 0 || cc > 8) continue;
      if (b[rr * 9 + cc]) { near = true; break; }
    }
    if (near) cands.push(k);
  }
  if (!cands.length) cands.push(40);
  var mv = -1;
  for (var x = 0; x < cands.length; x++) { var t = cands[x]; b[t] = '○'; if (gmkWin(b, t, '○')) { mv = t; break; } b[t] = ''; }
  if (mv < 0) for (var y = 0; y < cands.length; y++) { var t2 = cands[y]; b[t2] = '●'; if (gmkWin(b, t2, '●')) { mv = t2; break; } b[t2] = ''; }
  if (mv < 0) mv = cands[Math.floor(Math.random() * cands.length)];
  b[mv] = '○';
  if (gmkWin(b, mv, '○')) { __gmk.over = true; __gmk.msg = 'TA 赢了'; finishGame('gomoku', '五子棋', 'lose'); renderGmkBody(); return; }
  if (b.indexOf('') < 0) { __gmk.over = true; __gmk.msg = '平局'; finishGame('gomoku', '五子棋', 'draw'); renderGmkBody(); return; }
  renderGmkBody();
}

// ---- 猜数字 ----
var __guess = null;
function openGuessGame() {
  __guess = { num: randomInt(1, 100), tries: 0, log: [] };
  window.currentModalId = showModal('猜数字', '<div id="guessBody"></div>', '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button>');
  renderGuessBody();
}
function renderGuessBody() {
  var box = document.getElementById('guessBody');
  if (!box) return;
  var log = __guess.log.slice(-6).join('<br>');
  box.innerHTML = '<div class="game-sub">TA 想了一个 1~100 的数，你来猜</div>' +
    '<div class="guess-log">' + (log || '还没猜过') + '</div>' +
    '<div style="display:flex;gap:8px;"><input id="guessInput" class="input" type="number" min="1" max="100" placeholder="1~100" style="flex:1;min-width:0;" onkeydown="if(event.key===\'Enter\')guessSubmit()"><button class="btn btn-primary" onclick="guessSubmit()">猜</button></div>' +
    '<div style="text-align:center;margin-top:8px;"><button class="btn btn-secondary" onclick="guessGiveUp()">不猜了</button></div>';
}
function guessSubmit() {
  if (!__guess) return;
  var inp = document.getElementById('guessInput');
  if (!inp) return;
  var v = parseInt(inp.value, 10);
  if (isNaN(v) || v < 1 || v > 100) { showToast('请输入 1~100'); return; }
  __guess.tries++;
  if (v === __guess.num) {
    finishGame('guess', '猜数字', 'win', '用了 ' + __guess.tries + ' 次');
    __guess = null;
    if (window.currentModalId) closeModal(window.currentModalId);
    showToast('猜中了！');
    return;
  }
  __guess.log.push(v + ' → ' + (v < __guess.num ? '小了' : '大了'));
  renderGuessBody();
}
function guessGiveUp() {
  if (!__guess) return;
  finishGame('guess', '猜数字', 'lose', '答案是 ' + __guess.num);
  __guess = null;
  if (window.currentModalId) closeModal(window.currentModalId);
}

// ---- 成语接龙 ----
var IDIOM_LIST = ['一心一意', '意气风发', '发扬光大', '大吉大利', '利欲熏心', '心花怒放', '放虎归山', '山清水秀', '秀色可餐', '餐风露宿',
  '风花雪月', '月明星稀', '稀奇古怪', '怪模怪样', '样样精通', '通情达理', '理直气壮', '壮志凌云', '云开雾散', '散兵游勇',
  '勇往直前', '前赴后继', '继往开来', '来日方长', '长驱直入', '入木三分', '分秒必争', '争先恐后', '后来居上', '上善若水',
  '水落石出', '出人头地', '地大物博', '博学多才', '才华横溢', '溢于言表', '表里如一', '一鸣惊人', '人山人海', '海阔天空',
  '空前绝后', '后患无穷', '穷途末路', '路不拾遗', '遗臭万年', '年富力强', '强词夺理', '理屈词穷', '穷山恶水', '水到渠成',
  '成千上万', '万无一失', '失之交臂', '臂膀如铁', '铁树开花', '花好月圆', '圆满成功', '功成名就', '就事论事', '事在人为',
  '为所欲为', '为人师表', '表里不一', '一清二楚', '楚河汉界', '界限分明', '明明白白', '白头偕老', '老马识途', '途穷日暮',
  '暮色苍茫', '茫然若失', '失魂落魄', '魄力过人', '人杰地灵', '灵机一动', '动人心弦', '弦外之音', '音容笑貌', '貌合神离',
  '离群索居', '居高临下', '下不为例', '例行公事', '事半功倍', '倍道兼行', '行云流水', '水泄不通', '通宵达旦', '旦夕之间',
  '间不容发', '发奋图强', '强人所难', '难能可贵', '贵在坚持', '持之以恒', '恒河沙数', '数不胜数', '数一数二', '二话不说',
  '说一不二', '二龙戏珠', '珠圆玉润', '润物无声', '声色俱厉', '厉兵秣马', '马到成功', '功亏一篑', '篑土成山', '山高水长',
  '天长地久', '久而久之', '之乎者也', '也步也趋', '趋之若鹜', '鹜蚌相争', '争分夺秒', '秒不可言', '言而有信', '信口开河',
  '河东狮吼', '吼声如雷', '雷厉风行', '行尸走肉', '肉眼凡胎', '胎死腹中', '中流砥柱', '柱石之坚', '坚不可摧', '摧枯拉朽',
  '朽木可雕', '雕虫小技', '技高一筹', '筹谋已久', '久别重逢', '逢凶化吉', '吉祥如意', '意味深长', '长命百岁', '岁岁平安',
  '安然无恙', '恙虫之患', '患得患失', '失而复得', '得失之间', '间不容缓', '缓兵之计', '计上心来', '来者不拒', '拒之门外',
  '外强中干', '干柴烈火', '火上浇油', '油然而生', '生龙活虎', '虎头蛇尾', '尾大不掉', '掉以轻心', '心照不宣', '宣之于口',
  '口是心非', '非同小可', '可歌可泣', '泣不成声', '声东击西', '西风落叶', '叶公好龙', '龙飞凤舞', '舞文弄墨', '墨守成规',
  '规行矩步', '步步高升', '升堂入室', '室雅人和', '和颜悦色', '色厉内荏', '荏苒时光', '光阴似箭', '箭在弦上', '上行下效',
  '效犬马力', '力不从心', '心旷神怡', '怡然自得', '得心应手', '手舞足蹈', '蹈常袭故', '故弄玄虚', '虚怀若谷', '谷贱伤农',
  '农谚如金', '金玉满堂', '堂堂正正', '正大光明', '明察秋毫', '毫不犹豫', '豫章故郡', '郡县相连', '连绵不断', '断章取义',
  '义无反顾', '顾名思义', '义正词严', '严阵以待', '待人接物', '物美价廉', '廉洁奉公', '公而忘私', '私心杂念', '念念不忘',
  '忘乎所以', '以身作范', '范张琴瑟', '瑟瑟发抖', '抖擞精神', '神采飞扬', '扬眉吐气', '气吞山河', '河东狮吼', '吼天喊地',
  '地动山摇', '摇头晃脑', '脑满肠肥', '肥水不流', '流连忘返', '返老还童', '童言无忌', '忌贪忌嗔', '嗔笑怒骂', '骂不绝口',
  '口若悬河', '河清海晏', '晏然自若', '若无其事', '事与愿违', '违心之论', '论功行赏', '赏心悦目', '目不转睛', '睛明眼亮',
  '亮一亮嗓', '嗓门不小', '小试牛刀', '刀山火海', '海纳百川', '川流不息', '息事宁人', '人浮于事', '事不过三', '三心二意',
  '意想不到', '到此为止', '止步不前', '前因后果', '果不其然', '然然升起', '起死回生', '生搬硬套', '套中之人', '人云亦云',
  '云泥之别', '别出心裁', '裁云剪水', '水乳交融', '融为一体', '体贴入微', '微乎其微', '微不足道', '道听途说', '说三道四',
  '四面八方', '方兴未艾', '艾发衰容', '容光焕发', '发人深省', '省吃俭用', '用心良苦', '苦尽甘来', '来龙去脉', '脉脉含情',
  '情投意合', '合情合理', '理直气和', '和风细雨', '雨过天晴', '晴空万里', '里应外合', '合二为一', '一往情深', '深情厚谊',
  '谊重如山', '山盟海誓', '誓不两立', '立足之地', '地广人稀', '稀世之宝', '宝刀未老', '老当益壮', '壮志未酬', '酬勤天道',
  '道貌岸然', '然诺千金', '金榜题名', '名列前茅', '茅塞顿开', '开门见山', '山明水秀', '秀外慧中', '中规中矩', '矩步方行',
  '行家里手', '手到擒来', '来回复去', '去伪存真', '真相大白', '白手起家', '家喻户晓', '晓风残月', '月朗星稀', '稀里糊涂',
  '涂脂抹粉', '粉身碎骨', '骨瘦如柴', '柴米油盐', '盐梅相成', '成双成对', '对牛弹琴', '琴棋书画', '画龙点睛', '睛若点漆',
  '漆身吞炭', '炭火连天', '天衣无缝', '缝缝补补', '补天浴日', '日新月异', '异想天开', '开卷有益', '益寿延年', '年深日久',
  '久负盛名', '名正言顺', '顺理成章', '章句之徒', '徒有虚名', '名列前茅', '茅屋采椽', '椽笔如飞', '飞黄腾达', '达官显贵',
  '贵人多忘', '忘恩负义', '义薄云天', '天南地北', '北风呼啸', '啸傲山林', '林林总总', '总而言之', '之死靡他', '他乡异客',
  '客随主便', '便中得利', '利令智昏', '昏天黑地', '地久天长', '长话短说', '说长道短', '短兵相接', '接二连三', '三言两语',
  '语重心长', '长年累月', '月晕而风', '风声鹤唳', '唳声入云', '云淡风轻', '轻描淡写', '写意人生', '生财有道', '道不拾遗',
  '遗世独立', '立竿见影', '影影绰绰', '绰约多姿', '姿态万千', '千方百计', '计日程功', '功德无量', '量力而行', '行之有效',
  '效法前贤', '贤妻良母', '母慈子孝', '孝子贤孙', '孙康映雪', '雪中送炭', '炭中之冰', '冰天雪地', '地覆天翻', '翻天覆地',
  '地灵人杰', '杰出人物', '物换星移', '移花接木', '木已成舟', '舟车劳顿', '顿开茅塞', '塞翁失马', '马不停蹄', '蹄疾步稳',
  '稳操胜券', '券在握中', '中气十足', '足智多谋', '谋事在人', '人定胜天', '天真烂漫', '漫山遍野', '野鹤闲云', '云消雾散',
  '散花天女', '女中豪杰', '杰作流传', '传为佳话', '话不投机', '机不可失', '失魂丢魄', '魄散魂飞', '飞沙走石', '石破天惊',
  '惊涛骇浪', '浪子回头', '头头是道', '道听途见', '见多识广', '广开言路', '路见不平', '平步青云', '云起龙骧', '骧首奋蹄',
  '蹄声如雷', '雷打不动', '动如脱兔', '兔起鹘落', '落花流水', '水天一色', '色彩斑斓', '斓斑陆离', '离奇古怪', '怪力乱神',
  '神出鬼没', '没齿难忘', '忘年之交', '交相辉映', '映雪读书', '书声琅琅', '琅琅上口', '口口相传', '传宗接代', '代代相传'];
var __idiom = null;
function openIdiomGame() {
  var start = randomPick(IDIOM_LIST);
  __idiom = { cur: start, used: [start], over: false, msg: 'TA 先说：' + start };
  window.currentModalId = showModal('成语接龙', '<div id="idiomBody"></div>', '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button>');
  renderIdiomBody();
}
function renderIdiomBody() {
  var box = document.getElementById('idiomBody');
  if (!box) return;
  box.innerHTML = '<div class="game-sub">接 TA 成语的最后一个字（同音也算）</div>' +
    '<div style="text-align:center;font-size:22px;font-weight:600;letter-spacing:2px;margin:8px 0;">' + (__idiom ? escapeHtml(__idiom.cur) : '') + '</div>' +
    '<div class="gb-status">' + (__idiom ? escapeHtml(__idiom.msg) : '') + '</div>' +
    (__idiom && __idiom.over ? '' :
      '<div style="display:flex;gap:8px;margin-top:8px;"><input id="idiomInput" class="input" placeholder="输入一个成语" style="flex:1;min-width:0;" onkeydown="if(event.key===\'Enter\')idiomSubmit()"><button class="btn btn-primary" onclick="idiomSubmit()">接</button></div>' +
      '<div style="text-align:center;margin-top:8px;"><button class="btn btn-secondary" onclick="idiomGiveUp()">接不上，认输</button></div>');
}
function idiomSubmit() {
  if (!__idiom || __idiom.over) return;
  var inp = document.getElementById('idiomInput');
  var v = (inp && inp.value || '').trim().replace(/\s+/g, '');
  if (v.length < 2) { showToast('写个成语'); return; }
  var need = __idiom.cur.slice(-1);
  if (v.charAt(0) !== need) { __idiom.msg = '首字要接「' + need + '」'; renderIdiomBody(); return; }
  __idiom.used.push(v);
  var cand = IDIOM_LIST.filter(function (x) { return x.charAt(0) === v.slice(-1) && __idiom.used.indexOf(x) < 0; });
  if (!cand.length) {
    __idiom.over = true; __idiom.msg = 'TA 接不上了，你赢了！';
    finishGame('idiom', '成语接龙', 'win');
    renderIdiomBody();
    return;
  }
  var next = randomPick(cand);
  __idiom.used.push(next);
  __idiom.cur = next;
  __idiom.msg = 'TA 接了「' + next + '」';
  renderIdiomBody();
}
function idiomGiveUp() {
  if (!__idiom || __idiom.over) return;
  __idiom.over = true; __idiom.msg = '你认输了，TA 赢了';
  finishGame('idiom', '成语接龙', 'lose');
  renderIdiomBody();
}

// ---- 你画我猜 ----
var DG_WORDS = ['月亮', '雪人', '猫咪', '桂花', '冰淇淋', '鲸鱼', '风筝', '胡萝卜', '雨伞', '星星', '苹果', '地球', '太阳', '小熊'];
var __dg = null;
function openDrawGuessGame() {
  __dg = { word: randomPick(DG_WORDS) };
  var body = '<div class="game-sub">你要画：<b>' + escapeHtml(__dg.word) + '</b>（TA 看不见）</div>' +
    '<div class="game-canvas-wrap"><canvas id="dgCanvas" width="300" height="240"></canvas></div>' +
    '<div style="text-align:center;margin-top:4px;"><button class="btn btn-secondary" onclick="dgClear()">清空画板</button></div>';
  window.currentModalId = showModal('你画我猜', body, '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button><button class="btn btn-primary" onclick="dgSend()">画好了，发过去</button>');
  setTimeout(dgInitCanvas, 80);
}
function dgInitCanvas() {
  var c = document.getElementById('dgCanvas');
  if (!c) return;
  var ctx = c.getContext('2d');
  ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.strokeStyle = '#1c2537';
  var drawing = false, lx = 0, ly = 0;
  function pos(e) {
    var r = c.getBoundingClientRect();
    var t = (e.touches && e.touches[0]) ? e.touches[0] : e;
    return { x: (t.clientX - r.left) * c.width / r.width, y: (t.clientY - r.top) * c.height / r.height };
  }
  function down(e) { e.preventDefault(); drawing = true; var p = pos(e); lx = p.x; ly = p.y; ctx.beginPath(); ctx.arc(lx, ly, 1.6, 0, Math.PI * 2); ctx.fillStyle = '#1c2537'; ctx.fill(); }
  function move(e) { if (!drawing) return; e.preventDefault(); var p = pos(e); ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(p.x, p.y); ctx.stroke(); lx = p.x; ly = p.y; }
  function up() { drawing = false; }
  c.addEventListener('pointerdown', down);
  c.addEventListener('pointermove', move);
  c.addEventListener('pointerup', up);
  c.addEventListener('pointerleave', up);
  c.addEventListener('pointercancel', up);
}
function dgClear() {
  var c = document.getElementById('dgCanvas');
  if (!c) return;
  c.getContext('2d').clearRect(0, 0, c.width, c.height);
}
function dgSend() {
  if (!__dg) return;
  var answer = __dg.word;
  var correct = Math.random() < 0.45;
  var guess = answer;
  if (!correct) {
    var pool = DG_WORDS.filter(function (x) { return x !== answer; });
    guess = randomPick(pool);
  }
  try {
    addMessage({ type: 'game', sender: getSelfId(), time: Date.now(), game: { kind: 'draw', word: answer, guess: guess, correct: correct, name: '你画我猜', done: true } });
  } catch (e) {}
  gameLogPush('draw', '你画我猜', correct ? 'win' : 'lose');
  __dg = null;
  if (window.currentModalId) closeModal(window.currentModalId);
  showToast(correct ? 'TA 猜中了！' : ('TA 猜成了「' + guess + '」'));
}

// ---- 战绩 ----
function openGameHistoryModal() {
  var logs = Array.isArray(appData.gameLog) ? appData.gameLog : [];
  var w = 0, l = 0, d = 0;
  logs.forEach(function (x) { if (x.result === 'win') w++; else if (x.result === 'lose') l++; else d++; });
  var rows = logs.slice(0, 40).map(function (x) {
    var txt = x.result === 'win' ? '赢' : (x.result === 'lose' ? '输' : '平');
    var cls = x.result === 'win' ? 'win' : (x.result === 'lose' ? 'lose' : '');
    var t = new Date(x.at);
    var tm = (t.getMonth() + 1) + '/' + t.getDate() + ' ' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
    return '<div class="cl-row"><div class="ci">' + (x.kind === 'rps' ? '✊' : (x.kind === 'guess' ? '?' : (x.kind === 'idiom' ? '📖' : (x.kind === 'draw' ? '🎨' : '✚')))) + '</div>' +
      '<div><div class="cname">' + escapeHtml(x.name || '小游戏') + ' <span class="game-res ' + cls + '">' + txt + '</span></div>' +
      '<div class="csub">' + escapeHtml(x.peer || '') + '</div></div><div class="ctime">' + tm + '</div></div>';
  }).join('');
  var body = '<div class="game-sub">共 ' + logs.length + ' 局 · 赢 ' + w + ' · 输 ' + l + ' · 平 ' + d + '</div>' +
    (rows || '<div class="cl-empty">还没玩过，去聊天里点「小互动」开一局</div>');
  window.currentModalId = showModal('小游戏战绩', body,
    '<button class="btn btn-secondary" onclick="clearGameLog()">清空</button><button class="btn btn-primary" onclick="closeModal(window.currentModalId)">关闭</button>');
}
function clearGameLog() {
  if (!confirm('清空全部战绩？')) return;
  appData.gameLog = [];
  saveData();
  if (window.currentModalId) closeModal(window.currentModalId);
  showToast('战绩清空了');
}

// ---- 通话记录 ----
function collectCallLogs() {
  var out = [];
  Object.keys(appData.chatRecords || {}).forEach(function (k) {
    if (k.indexOf('contact_') !== 0) return;
    var cid = k.slice(8);
    var c = (appData.contacts || []).find(function (x) { return x.id === cid; });
    (appData.chatRecords[k] || []).forEach(function (m) {
      if (m && m.type === 'call') out.push({ m: m, name: c ? c.name : (m.sender || '未知'), cid: cid });
    });
  });
  out.sort(function (a, b) { return (b.m.time || 0) - (a.m.time || 0); });
  return out;
}
function setCallFilter(f) { window.__callFilter = f; renderCallLogBody(); }
function renderCallLogBody() {
  var box = document.getElementById('clBody');
  if (!box) return;
  var f = window.__callFilter || 'all';
  var all = collectCallLogs();
  var rows = all.filter(function (x) {
    if (f === 'missed') return !!x.m.missed;
    if (f === 'in') return !x.m.missed && !isSelf(x.m.sender);
    if (f === 'out') return !x.m.missed && isSelf(x.m.sender);
    return true;
  }).slice(0, 80).map(function (x) {
    var m = x.m;
    var missed = !!m.missed;
    var isOut = !missed && isSelf(m.sender);
    var icon = missed ? 'fa-phone-slash' : (isOut ? 'fa-arrow-up' : 'fa-arrow-down');
    var dirText = missed ? '未接' : (isOut ? '呼出' : '呼入');
    var dur = m.durationText || (typeof m.duration === 'number' ? formatCallDuration(m.duration) : '');
    var t = new Date(m.time);
    var tm = (t.getMonth() + 1) + '/' + t.getDate() + ' ' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
    return '<div class="cl-row' + (missed ? ' missed' : '') + '"><div class="ci"><i class="fas ' + icon + '"></i></div>' +
      '<div><div class="cname">' + escapeHtml(x.name) + '</div><div class="csub">' + dirText + (dur ? (' · ' + escapeHtml(String(dur))) : '') + '</div></div>' +
      '<div class="ctime">' + tm + '</div></div>';
  }).join('');
  box.innerHTML = '<div class="cl-filters">' +
    ['all', 'missed', 'in', 'out'].map(function (k) {
      var nm = { all: '全部', missed: '未接', in: '呼入', out: '呼出' }[k];
      return '<button class="cl-filter' + (f === k ? ' on' : '') + '" onclick="setCallFilter(\'' + k + '\')">' + nm + '</button>';
    }).join('') + '</div>' + (rows || '<div class="cl-empty">还没有通话记录</div>');
}
function openCallLogModal() {
  window.__callFilter = 'all';
  window.currentModalId = showModal('通话记录', '<div id="clBody"></div>', '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button>');
  renderCallLogBody();
}

// ==================== v40.0：启动时应用主题 ====================
setTimeout(function () {
  try { applyPhoneTheme(); } catch (e) {}
  try { updateHomeLyric(); } catch (e) {}
}, 700);
