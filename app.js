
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
      cover.style.backgroundImage = 'linear-gradient(135deg,#8fb8e8,#b9a8e8)';
      cover.innerHTML = '<i class="fas fa-music"></i>';
    }
  }
  if (bg) {
    if (m && m.pic) {
      bg.style.backgroundImage = 'url(' + m.pic + ')';
    } else {
      bg.style.backgroundImage = 'linear-gradient(160deg,#3a2b4d,#1a1a22)';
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
    if (Array.isArray(appData.myEmojiGroups)) appData.myEmojiGroups.splice(idx, 1);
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
  appData.myEmojiGroups = [];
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
  gamehist: '<path d="M8 4.5h8v3.8a4 4 0 0 1-8 0z"/><path d="M8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a4 4 0 0 1-3 3M12 12.3V17M8.5 19.5h7"/>',
  love: '<path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.6 12 20 12 20z"/>',
  period: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/><circle cx="12" cy="15" r="1.8"/>',
  photowall: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M5 17l4.5-4 3 2.5 3-3L19 17"/>'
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
  { id: 'gamehist', name: '战绩', icon: 'fa-trophy', bg: 'linear-gradient(145deg,#e6b34c,#c08a1f)' },
  { id: 'love', name: '情话', icon: 'fa-heart', bg: 'linear-gradient(145deg,#f3a2b5,#d96786)' },
  { id: 'period', name: '经期', icon: 'fa-calendar-check', bg: 'linear-gradient(145deg,#e88f9f,#cf5b72)' },
  { id: 'photowall', name: '照片墙', icon: 'fa-images', bg: 'linear-gradient(145deg,#7fb7e8,#518fc9)' }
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
  if (id === 'love') { openLoveQuotes(); return; }
  if (id === 'period') { openPeriodCalendar(); return; }
  if (id === 'photowall') { openPhotoWall(); return; }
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
const SELF_CHECK_VER = '37.3';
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
    const m2 = sc.getAttribute('src').match(/v=([\d.]+)/);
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
function applyPhoneTheme() {
  var hp = document.getElementById('homePage');
  if (!hp) return;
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
  var wallChips = [['snow', '霜白晨雾'], ['white', '纯白'], ['pink', '暖粉'], ['star', '深蓝星空']].map(function (x) {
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

// ==================== v37.2+：未做功能补齐 ====================
var LOVE_QUOTES = [
  '月亮很亮，亮也没用，没用也亮。我喜欢你，喜欢也没用，没用也喜欢。',
  '你不用多好，我喜欢就好；我没有很好，你不嫌弃就好。',
  '世界万物皆苦，你明目张胆的偏爱就是救赎。',
  '我想陪你走很远的路，看很多次月亮，说很多句晚安。',
  '你不用刻意温柔，你可以冲我发小脾气，我哄你就好。',
  '我见众生皆草木，唯你是青山。',
  '你是我藏在心底，连风都不舍得告诉的秘密。',
  '只要你回头，我就在；只要你想走，我就陪。',
  '喜欢是棋逢对手，爱是甘拜下风。',
  '今晚的月色真美，风也温柔，你也是。',
  '如果世界对你不温柔，那我把我的温柔都给你。',
  '我想和你一起生活，在某个安静的小城，共享无尽的黄昏。'
];
var __loveQuoteIdx = Math.floor(Math.random() * LOVE_QUOTES.length);
function openLoveQuotes() {
  window.currentModalId = showModal('情话', '<div id="loveQuoteBox" class="love-quote-box"></div>',
    '<button class="btn btn-secondary" onclick="nextLoveQuote()"><i class="fas fa-rotate"></i> 换一句</button>' +
    '<button class="btn btn-primary" onclick="sendLoveQuoteToChat()"><i class="fas fa-paper-plane"></i> 发到当前会话</button>');
  renderLoveQuote();
}
function renderLoveQuote() {
  var box = document.getElementById('loveQuoteBox');
  if (!box) return;
  box.innerHTML = '<i class="fas fa-quote-left"></i><p>' + escapeHtml(LOVE_QUOTES[__loveQuoteIdx] || '') + '</p>';
}
function nextLoveQuote() { __loveQuoteIdx = (__loveQuoteIdx + 1) % LOVE_QUOTES.length; renderLoveQuote(); }
function sendLoveQuoteToChat() {
  if (!appData.currentChatId) { showToast('先选一个会话'); return; }
  addMessage({ type: 'text', sender: getSelfId(), time: Date.now(), content: LOVE_QUOTES[__loveQuoteIdx] });
  closeModal(window.currentModalId);
  showToast('已发送');
}

// ---- 经期日历 ----
var __pcalView = null;
function pcalStr(y, m, d) { return y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0'); }
function openPeriodCalendar() {
  if (!Array.isArray(appData.settings.periodMarks)) appData.settings.periodMarks = [];
  var d = new Date();
  __pcalView = { y: d.getFullYear(), m: d.getMonth() };
  window.currentModalId = showModal('经期日历', '<div id="periodBody"></div>',
    '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button>');
  renderPeriodCalendar();
}
function periodMove(delta) {
  if (!__pcalView) return;
  __pcalView.m += delta;
  if (__pcalView.m < 0) { __pcalView.m = 11; __pcalView.y--; }
  if (__pcalView.m > 11) { __pcalView.m = 0; __pcalView.y++; }
  renderPeriodCalendar();
}
function periodToggle(dateStr) {
  var a = appData.settings.periodMarks || [];
  var i = a.indexOf(dateStr);
  if (i >= 0) a.splice(i, 1); else a.push(dateStr);
  appData.settings.periodMarks = a;
  saveData();
  renderPeriodCalendar();
}
function renderPeriodCalendar() {
  var box = document.getElementById('periodBody');
  if (!box || !__pcalView) return;
  var y = __pcalView.y, m = __pcalView.m;
  var first = new Date(y, m, 1).getDay();
  var days = new Date(y, m + 1, 0).getDate();
  var today = new Date();
  var marks = appData.settings.periodMarks || [];
  var cells = '';
  for (var i = 0; i < first; i++) cells += '<div class="pcal-day blank"></div>';
  for (var d = 1; d <= days; d++) {
    var ds = pcalStr(y, m, d);
    var cls = 'pcal-day' + (marks.indexOf(ds) >= 0 ? ' on' : '') + ((today.getFullYear() === y && today.getMonth() === m && today.getDate() === d) ? ' today' : '');
    cells += '<button class="' + cls + '" onclick="periodToggle(\'' + ds + '\')">' + d + '</button>';
  }
  var count = marks.filter(function (x) { return x.indexOf(y + '-' + String(m + 1).padStart(2, '0')) === 0; }).length;
  box.innerHTML = '<div class="pcal-head"><button class="btn btn-secondary pcal-nav" onclick="periodMove(-1)"><i class="fas fa-chevron-left"></i></button><b>' + y + ' 年 ' + (m + 1) + ' 月</b><button class="btn btn-secondary pcal-nav" onclick="periodMove(1)"><i class="fas fa-chevron-right"></i></button></div>' +
    '<div class="pcal-week"><span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span></div>' +
    '<div class="pcal-grid">' + cells + '</div>' +
    '<div class="pcal-note">本月标记 ' + count + ' 天 · 点日期标记或取消</div>';
}

// ---- 照片墙 ----
var __photoWallList = [];
function collectPhotoWall() {
  var out = [], seen = {};
  function add(src) { if (typeof src !== 'string' || !src || seen[src]) return; seen[src] = 1; out.push(src); }
  Object.keys(appData.chatRecords || {}).forEach(function (key) {
    (appData.chatRecords[key] || []).forEach(function (m) {
      if (m && m.type === 'image' && !m.recalled && m.content) add(m.content);
    });
  });
  (appData.moments || []).forEach(function (m) { (m.images || []).forEach(add); });
  return out;
}
function openPhotoWall() {
  __photoWallList = collectPhotoWall();
  var html = __photoWallList.length ? '<div class="photo-wall">' + __photoWallList.map(function (src, i) {
    return '<button class="photo-wall-item" onclick="openPhotoWallAt(' + i + ')"><img src="' + src + '" alt=""></button>';
  }).join('') + '</div>' : '<div class="empty-state" style="padding:30px;"><i class="fas fa-images"></i><p>还没有照片</p></div>';
  window.currentModalId = showModal('照片墙', html, '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button>');
}
function openPhotoWallAt(i) {
  var src = __photoWallList[i];
  if (!src) return;
  try { closeModal(window.currentModalId); } catch (e) {}
  openImagePreview(src, __photoWallList);
}

// ---- 长截图 ----
var __lastLongShot = '';
function __shotRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
function __shotWrap(ctx, text, maxW) {
  var lines = [], line = '';
  String(text || '').split('\n').forEach(function (para) {
    if (!para) { lines.push(''); return; }
    for (var i = 0; i < para.length; i++) {
      var ch = para[i];
      if (ctx.measureText(line + ch).width > maxW && line) { lines.push(line); line = ch; }
      else line += ch;
    }
    if (line) { lines.push(line); line = ''; }
  });
  if (!lines.length) lines.push('');
  return lines;
}
function __shotText(m) {
  if (!m) return '';
  if (m.type === 'text') return m.content || '';
  if (m.type === 'image') return '[图片]';
  try { return formatLastMsg(m); } catch (e) { return '[消息]'; }
}
function exportLongScreenshot() {
  document.querySelectorAll('.dropdown-menu.show').forEach(function (m) { m.classList.remove('show'); });
  if (!appData.currentChatId) { showToast('先选一个会话'); return; }
  var key = tgKey(appData.currentChatType, appData.currentChatId);
  var all = appData.chatRecords[key] || [];
  if (!all.length) { showToast('这个会话还没有消息'); return; }
  var msgs = all.slice(-80);
  var W = 720, pad = 34, maxBubble = 540, lh = 31, fs = 21;
  var tmp = document.createElement('canvas').getContext('2d');
  tmp.font = fs + 'px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  var rows = [];
  var total = 110;
  msgs.forEach(function (m) {
    var lines = __shotWrap(tmp, __shotText(m), maxBubble);
    if (lines.length > 12) lines = lines.slice(0, 12).concat(['…']);
    var h = 22 + lines.length * lh + 18;
    var mine = isSelf(m.sender);
    rows.push({ lines: lines, h: h, mine: mine, who: mine ? '我' : (appData.currentChatType === 'group' ? (function () { var c = (appData.contacts || []).find(function (x) { return x.id === m.sender; }); return c ? c.name : 'TA'; })() : (document.getElementById('chatTitle').textContent || 'TA')) });
    total += h;
  });
  if (total > 16000) { total = 16000; }
  var c = document.createElement('canvas');
  c.width = W; c.height = total;
  var ctx = c.getContext('2d');
  ctx.fillStyle = '#eef3fa'; ctx.fillRect(0, 0, W, total);
  ctx.fillStyle = '#f8fbff'; ctx.fillRect(0, 0, W, 84);
  ctx.fillStyle = '#2c3e50'; ctx.font = 'bold 26px -apple-system, sans-serif'; ctx.textBaseline = 'middle';
  ctx.fillText((document.getElementById('chatTitle').textContent || '聊天') + ' · 聊天记录', pad, 42);
  var y = 106;
  rows.forEach(function (r) {
    if (y + r.h > total) return;
    var textW = Math.min(maxBubble, Math.max.apply(null, r.lines.map(function (l) { return tmp.measureText(l).width; })) + 28);
    var bx = r.mine ? W - pad - textW : pad;
    ctx.fillStyle = 'rgba(0,0,0,.03)'; __shotRoundRect(ctx, bx, y + 17, textW, r.h - 22, 16); ctx.fill();
    ctx.fillStyle = r.mine ? '#b8d4ef' : '#ffffff'; __shotRoundRect(ctx, bx, y + 15, textW, r.h - 22, 16); ctx.fill();
    ctx.fillStyle = '#7890aa'; ctx.font = '16px -apple-system, sans-serif'; ctx.textBaseline = 'top';
    ctx.fillText(r.who, r.mine ? W - pad - ctx.measureText(r.who).width : pad, y);
    ctx.fillStyle = '#2c3e50'; ctx.font = fs + 'px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    r.lines.forEach(function (line, li) { ctx.fillText(line, bx + 14, y + 24 + li * lh); });
    y += r.h;
  });
  try {
    __lastLongShot = c.toDataURL('image/png');
    window.currentModalId = showModal('聊天长截图', '<div style="max-height:58vh;overflow:auto;border-radius:12px;"><img src="' + __lastLongShot + '" style="width:100%;display:block;border-radius:12px;"></div>',
      '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button><button class="btn btn-primary" onclick="saveLongScreenshot()"><i class="fas fa-download"></i> 保存图片</button>');
  } catch (e) { showToast('截图生成失败'); }
}
function saveLongScreenshot() {
  if (!__lastLongShot) return;
  var a = document.createElement('a');
  a.href = __lastLongShot;
  a.download = '聊天长截图_' + new Date().toISOString().slice(0, 10) + '.png';
  document.body.appendChild(a); a.click(); a.remove();
  showToast('已保存');
}

// ---- 预约发送 ----
function __localDT(ts) {
  var d = new Date(ts);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
function openScheduleSendModal() {
  if (!appData.currentChatId) { showToast('先选一个会话'); return; }
  if (!Array.isArray(appData.settings.scheduledMessages)) appData.settings.scheduledMessages = [];
  var def = __localDT(Date.now() + 5 * 60 * 1000);
  var body = '<div class="pt-label">发给：' + escapeHtml(document.getElementById('chatTitle').textContent || '当前会话') + '</div>' +
    '<textarea class="input" id="schedMsgText" rows="4" placeholder="要预约发送的内容…" style="width:100%;box-sizing:border-box;margin-bottom:10px;"></textarea>' +
    '<input class="input" id="schedMsgTime" type="datetime-local" value="' + def + '" style="width:100%;box-sizing:border-box;margin-bottom:10px;">' +
    '<div class="pt-note">到时间会自动发到当前会话，App 开着就行。</div>';
  window.currentModalId = showModal('预约发送', body, '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">取消</button><button class="btn btn-primary" onclick="saveScheduledMessage()">预约</button>');
}
function saveScheduledMessage() {
  var txt = (document.getElementById('schedMsgText').value || '').trim();
  var t = document.getElementById('schedMsgTime').value;
  if (!txt) { showToast('先写内容'); return; }
  var at = new Date(t).getTime();
  if (!at || at < Date.now() + 5000) { showToast('时间要晚于现在'); return; }
  var list = appData.settings.scheduledMessages || [];
  list.push({ id: 'sched' + Date.now(), chatType: appData.currentChatType, chatId: appData.currentChatId, content: txt, at: at });
  appData.settings.scheduledMessages = list;
  saveData();
  closeModal(window.currentModalId);
  showToast('已预约');
}
function schedTick() {
  var list = appData.settings && appData.settings.scheduledMessages;
  if (!Array.isArray(list) || !list.length) return;
  var now = Date.now(), keep = [], sent = 0;
  list.forEach(function (s) {
    if (!s || !s.at || !s.chatId) return;
    if (s.at <= now) {
      try {
        addMessageTo(s.chatType || 'contact', s.chatId, { type: 'text', sender: getSelfId(), time: Date.now(), content: s.content || '' });
        sent++;
      } catch (e) {}
    } else keep.push(s);
  });
  if (sent) { appData.settings.scheduledMessages = keep; saveData(); showToast('预约消息已发送'); }
}
setInterval(function () { try { schedTick(); } catch (e) {} }, 15000);

// ---- 表情包分组 ----
var currentEmojiGroup = '全部';
function ensureEmojiGroups() {
  if (!appData.settings) appData.settings = {};
  if (!Array.isArray(appData.settings.emojiGroups) || !appData.settings.emojiGroups.length) appData.settings.emojiGroups = ['默认'];
  if (!Array.isArray(appData.myEmojiGroups)) appData.myEmojiGroups = [];
  while (appData.myEmojiGroups.length < (appData.myEmojis || []).length) appData.myEmojiGroups.push('默认');
  if (appData.myEmojiGroups.length > (appData.myEmojis || []).length) appData.myEmojiGroups.length = (appData.myEmojis || []).length;
  (appData.myEmojiGroups || []).forEach(function (g, i) { if (appData.settings.emojiGroups.indexOf(g) < 0) appData.settings.emojiGroups.push(g); });
}
function renderEmojiPanel() {
  ensureEmojiGroups();
  var grid = document.getElementById('emojiGrid');
  var tabs = document.getElementById('emojiGroupTabs');
  if (!grid) return;
  if (tabs) {
    if (currentEmojiTab === 'custom') {
      var groups = ['全部'].concat(appData.settings.emojiGroups || []);
      tabs.style.display = 'flex';
      tabs.innerHTML = groups.map(function (g) {
        return '<button class="emoji-group-chip' + (currentEmojiGroup === g ? ' on' : '') + '" onclick="setEmojiGroupFilter(\'' + g.replace(/'/g, '\\\'') + '\')">' + escapeHtml(g) + '</button>';
      }).join('');
    } else tabs.style.display = 'none';
  }
  if (currentEmojiTab === 'emoji') {
    grid.innerHTML = defaultEmojis.map(function (emoji) { return '<div class="emoji-item" onclick="insertEmoji(\'' + emoji + '\')">' + emoji + '</div>'; }).join('');
    return;
  }
  var list = [];
  (appData.myEmojis || []).forEach(function (emoji, idx) {
    var g = appData.myEmojiGroups[idx] || '默认';
    if (currentEmojiGroup === '全部' || currentEmojiGroup === g) list.push({ emoji: emoji, idx: idx });
  });
  if (!list.length) {
    grid.innerHTML = '<div class="empty-state" style="padding:20px;"><i class="fas fa-face-smile" style="font-size:32px;"></i><p>这个分组还没有表情</p></div>';
  } else {
    grid.innerHTML = list.map(function (x) {
      return '<div class="emoji-item custom-emoji-item" onclick="sendEmoji(' + x.idx + ')"><img src="' + x.emoji + '" alt=""></div>';
    }).join('');
  }
}
function setEmojiGroupFilter(g) { currentEmojiGroup = g; renderEmojiPanel(); }
function openEmojiGroupManager() {
  ensureEmojiGroups();
  window.currentModalId = showModal('表情包分组', '<div id="emojiGroupMgr"></div>', '<button class="btn btn-secondary" onclick="closeModal(window.currentModalId)">关闭</button>');
  renderEmojiGroupManager();
}
function renderEmojiGroupManager() {
  ensureEmojiGroups();
  var box = document.getElementById('emojiGroupMgr');
  if (!box) return;
  var groups = appData.settings.emojiGroups || ['默认'];
  var options = groups.map(function (g) { return '<option value="' + escapeHtml(g) + '">' + escapeHtml(g) + '</option>'; }).join('');
  var rows = (appData.myEmojis || []).map(function (emoji, idx) {
    var cur = appData.myEmojiGroups[idx] || '默认';
    var opts = groups.map(function (g) { return '<option' + (g === cur ? ' selected' : '') + '>' + escapeHtml(g) + '</option>'; }).join('');
    return '<div class="emoji-group-row"><img src="' + emoji + '" alt=""><select class="input" onchange="setEmojiGroup(' + idx + ',this.value)">' + opts + '</select></div>';
  }).join('');
  box.innerHTML = '<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;"><input class="input" id="newEmojiGroupName" placeholder="新分组名" style="flex:1;min-width:0;"><button class="btn btn-primary" onclick="addEmojiGroup()">新建</button></div>' +
    (rows || '<div class="empty-state" style="padding:20px;"><p style="font-size:12px;">还没有自定义表情</p></div>');
}
function setEmojiGroup(idx, g) {
  ensureEmojiGroups();
  appData.myEmojiGroups[idx] = g;
  saveData();
  renderEmojiGroupManager();
}
function addEmojiGroup() {
  var inp = document.getElementById('newEmojiGroupName');
  var name = inp ? (inp.value || '').trim() : '';
  if (!name) { showToast('写个分组名'); return; }
  if ((appData.settings.emojiGroups || []).indexOf(name) >= 0) { showToast('分组已经有了'); return; }
  appData.settings.emojiGroups.push(name);
  saveData();
  renderEmojiGroupManager();
  showToast('分组已建');
}
