const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const AGENDA = require('./agenda');
const AGENDA_PAGES = require('./agenda-pages');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Prevent browser caching for all static files (important for rapid iterations)
app.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});
app.use(express.static(path.join(__dirname, 'public')));

// ===== MULTI-SESSION STATE =====
const sessions = new Map(); // sessionId -> sessionState

function getOrCreateSession(sessionId) {
  if (!sessionId) sessionId = 'default';
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, createSession(sessionId));
  }
  return sessions.get(sessionId);
}

function createSession(sessionId) {
  const state = {
    sessionId,
    agenda: AGENDA,
    currentTopicIndex: -1,
    currentPageIndex: 0,
    groupType: null,
    sessionSlot: null, // e.g. 'sh1', 'cd1', etc.
    participants: {},
    topicData: {},
    stickyNotes: [],
    timer: { running: false, seconds: 0 },
    sessionPin: '8888',
    startedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    // NEW: activity reveal state — moderator must click "发布活动" before players see it
    activityRevealed: false,
    // NEW: playlist card focus — which card is enlarged for all viewers
    playlistFocus: null,
    // NEW: Host notes — per-page, keyed by topicId, shared across moderators
    hostNotes: {}
  };
  AGENDA.forEach(t => {
    state.topicData[t.id] = {
      ratings: {},
      comments: [],
      moderatorNotes: '',
      quotes: [],
      // NEW: keyed by pageId, then playerName — independent per-player state
      activityResponses: {}
    };
  });
  return state;
}

function getFilteredAgenda(groupType) {
  if (!groupType) return AGENDA.filter(t => t.group === 'all');
  return AGENDA.filter(t => t.group === 'all' || t.group === groupType);
}

function getFilteredIndex(sessionState, groupType) {
  const filtered = getFilteredAgenda(groupType);
  if (sessionState.currentTopicIndex < 0) return -1;
  const currentId = AGENDA[sessionState.currentTopicIndex]?.id;
  if (!currentId) return -1;
  return filtered.findIndex(t => t.id === currentId);
}

function getTopicPages(topicId) {
  return AGENDA_PAGES[topicId] || null;
}

function getCurrentPage(topicId, pageIndex) {
  const pages = getTopicPages(topicId);
  if (!pages || pageIndex < 0 || pageIndex >= pages.length) return null;
  return pages[pageIndex];
}

// ===== ACTIVITY AGGREGATION =====
// Real-time aggregation for moderator view — different logic per activity type
function getActivityAggregation(sessionState, topicId, pageId, activity) {
  if (!activity) return null;
  const data = sessionState.topicData[topicId];
  if (!data) return null;
  const pageResponses = data.activityResponses[pageId] || {};
  const responses = Object.entries(pageResponses); // [[name, responseData], ...]
  
  if (responses.length === 0) return { type: activity.type, count: 0, data: {} };

  const agg = { type: activity.type, count: responses.length, data: {} };

  switch (activity.type) {
    // ===== coordinate-placement: collect all positions per item =====
    case 'coordinate-placement': {
      const itemPositions = {};
      activity.items.forEach(item => { itemPositions[item] = []; });
      responses.forEach(([name, resp]) => {
        const positions = resp.positions || {};
        Object.entries(positions).forEach(([item, pos]) => {
          if (!itemPositions[item]) itemPositions[item] = [];
          itemPositions[item].push({ name, x: pos.x, y: pos.y });
        });
      });
      agg.data.itemPositions = itemPositions;
      break;
    }

    // ===== multi-select: count votes per item =====
    case 'multi-select': {
      const voteCount = {};
      const otherTexts = [];
      activity.items.forEach(item => { voteCount[item] = 0; });
      responses.forEach(([name, resp]) => {
        const selected = resp.selected || [];
        selected.forEach(item => {
          if (voteCount[item] !== undefined) voteCount[item]++;
          else voteCount[item] = 1;
        });
        if (selected.includes('其他') && resp.otherText && resp.otherText.trim()) {
          otherTexts.push({ name, text: resp.otherText.trim() });
        }
      });
      agg.data.voteCount = voteCount;
      agg.data.otherTexts = otherTexts;
      agg.data.sortedItems = Object.entries(voteCount)
        .sort((a, b) => b[1] - a[1])
        .map(([item, count]) => ({ item, count, percent: Math.round(count / responses.length * 100) }));
      break;
    }

    // ===== categorize-2zone: count per category per item =====
    case 'categorize-2zone': {
      const catCount = {};
      const otherTexts = {}; // collect "其他" custom texts
      activity.categories.forEach(cat => {
        catCount[cat.key] = {};
        otherTexts[cat.key] = [];
        activity.items.forEach(item => { catCount[cat.key][item] = 0; });
      });
      responses.forEach(([name, resp]) => {
        activity.categories.forEach(cat => {
          const val = resp[cat.key];
          if (Array.isArray(val)) {
            val.forEach(item => {
              if (catCount[cat.key][item] !== undefined) catCount[cat.key][item]++;
              else catCount[cat.key][item] = 1;
            });
          } else if (typeof val === 'string' && val) {
            if (catCount[cat.key][val] !== undefined) catCount[cat.key][val]++;
            else catCount[cat.key][val] = 1;
            // Collect "其他" custom text
            if (val === '其他' && resp[cat.key + '_otherText']) {
              otherTexts[cat.key].push({ name, text: resp[cat.key + '_otherText'] });
            }
          }
        });
      });
      agg.data.categoryCount = catCount;
      agg.data.otherTexts = otherTexts;
      break;
    }

    // ===== three-box: collect texts per box + rating distribution =====
    case 'three-box': {
      const boxTexts = {};
      activity.boxes.forEach(box => { boxTexts[box.key] = []; });
      responses.forEach(([name, resp]) => {
        activity.boxes.forEach(box => {
          const text = resp[box.key];
          if (text && text.trim()) boxTexts[box.key].push({ name, text: text.trim() });
        });
      });
      agg.data.boxTexts = boxTexts;
      
      if (activity.hasRating) {
        const ratingDist = {};
        for (let i = 1; i <= (activity.ratingScale || 5); i++) ratingDist[i] = 0;
        let ratingSum = 0, ratingCount = 0;
        responses.forEach(([name, resp]) => {
          const r = parseInt(resp.rating);
          if (r && r >= 1 && r <= (activity.ratingScale || 5)) {
            ratingDist[r]++;
            ratingSum += r;
            ratingCount++;
          }
        });
        agg.data.ratingDistribution = ratingDist;
        agg.data.ratingAvg = ratingCount > 0 ? (ratingSum / ratingCount).toFixed(1) : '-';
        agg.data.ratingCount = ratingCount;
      }
      break;
    }

    // ===== complex-eval: aggregate each part =====
    case 'complex-eval': {
      const partAgg = {};
      activity.parts.forEach(part => {
        if (part.type === 'rating-1-5') {
          const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
          let sum = 0, count = 0;
          responses.forEach(([name, resp]) => {
            const r = parseInt(resp[part.key]);
            if (r && r >= 1 && r <= 5) { dist[r]++; sum += r; count++; }
          });
          partAgg[part.key] = { type: 'rating', distribution: dist, avg: count > 0 ? (sum / count).toFixed(1) : '-', count };
        } else if (part.type === 'text-input') {
          const texts = [];
          responses.forEach(([name, resp]) => {
            const t = resp[part.key];
            if (t && t.trim()) texts.push({ name, text: t.trim() });
          });
          partAgg[part.key] = { type: 'text', entries: texts };
        }
      });
      agg.data.parts = partAgg;
      break;
    }

    // ===== vote: count per option =====
    case 'vote': {
      const voteCount = {};
      const otherTexts = [];
      activity.options.forEach(opt => { voteCount[opt] = 0; });
      responses.forEach(([name, resp]) => {
        const selected = resp.selected || resp.choice || '';
        if (Array.isArray(selected)) {
          selected.forEach(opt => { if (voteCount[opt] !== undefined) voteCount[opt]++; });
          if (selected.includes('其他') && resp.otherText && resp.otherText.trim()) {
            otherTexts.push({ name, text: resp.otherText.trim() });
          }
        } else if (selected && voteCount[selected] !== undefined) {
          voteCount[selected]++;
          if (selected === '其他' && resp.otherText && resp.otherText.trim()) {
            otherTexts.push({ name, text: resp.otherText.trim() });
          }
        }
      });
      agg.data.voteCount = voteCount;
      agg.data.otherTexts = otherTexts;
      agg.data.sortedOptions = Object.entries(voteCount)
        .sort((a, b) => b[1] - a[1])
        .map(([opt, count]) => ({ option: opt, count, percent: Math.round(count / responses.length * 100) }));
      break;
    }

    // ===== rating-1-5: distribution + average =====
    case 'rating-1-5': {
      const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      let sum = 0, count = 0;
      responses.forEach(([name, resp]) => {
        const r = parseInt(resp.rating || resp.value);
        if (r && r >= 1 && r <= 5) { dist[r]++; sum += r; count++; }
      });
      agg.data.distribution = dist;
      agg.data.avg = count > 0 ? (sum / count).toFixed(1) : '-';
      agg.data.count = count;
      if (activity.ratingLabels) agg.data.ratingLabels = activity.ratingLabels;
      break;
    }

    // ===== rating-1-10: distribution + average =====
    case 'rating-1-10':
    case 'rating-select': {
      const dist = {};
      for (let i = 1; i <= 10; i++) dist[i] = 0;
      let sum = 0, count = 0;
      responses.forEach(([name, resp]) => {
        const r = parseInt(resp.rating || resp.value);
        if (r && r >= 1 && r <= 10) { dist[r]++; sum += r; count++; }
      });
      agg.data.distribution = dist;
      agg.data.avg = count > 0 ? (sum / count).toFixed(1) : '-';
      agg.data.count = count;
      break;
    }

    // ===== text-list: collect all responses =====
    case 'text-list': {
      const allResponses = responses.map(([name, resp]) => {
        const fields = {};
        if (activity.fields) {
          activity.fields.forEach(f => { fields[f.key] = resp[f.key] || ''; });
        }
        return { name, fields };
      });
      agg.data.responses = allResponses;
      break;
    }

    // ===== text-input: collect all texts (+ optional rating) =====
    case 'text-input': {
      const allResponses = responses.map(([name, resp]) => ({
        name,
        text: resp.text || '',
        rating: resp.rating || null
      }));
      agg.data.responses = allResponses;
      if (activity.hasRating) {
        const dist = {};
        const scale = activity.ratingScale || 10;
        for (let i = 1; i <= scale; i++) dist[i] = 0;
        let sum = 0, count = 0;
        responses.forEach(([name, resp]) => {
          const r = parseInt(resp.rating);
          if (r && r >= 1 && r <= scale) { dist[r]++; sum += r; count++; }
        });
        agg.data.ratingDistribution = dist;
        agg.data.ratingAvg = count > 0 ? (sum / count).toFixed(1) : '-';
        agg.data.ratingCount = count;
      }
      break;
    }

    default:
      agg.data.raw = Object.fromEntries(responses);
  }

  return agg;
}

function getAggregatedRatings(sessionState, topicId) {
  const data = sessionState.topicData[topicId];
  if (!data) return {};
  const agg = {};
  Object.values(data.ratings).forEach(userRatings => {
    Object.entries(userRatings).forEach(([item, val]) => {
      if (!agg[item]) agg[item] = { sum: 0, count: 0, byUser: {} };
      agg[item].sum += val;
      agg[item].count += 1;
    });
  });
  Object.entries(data.ratings).forEach(([name, userRatings]) => {
    Object.entries(userRatings).forEach(([item, val]) => {
      if (agg[item]) agg[item].byUser[name] = val;
    });
  });
  Object.keys(agg).forEach(k => {
    agg[k].avg = agg[k].count > 0 ? (agg[k].sum / agg[k].count).toFixed(1) : '-';
  });
  return agg;
}

// ===== STATE GETTERS =====

function getPublicState(sessionState, socket) {
  const groupType = socket?.data?.groupType || sessionState.groupType || null;
  const filteredAgenda = getFilteredAgenda(groupType);
  const filteredIndex = getFilteredIndex(sessionState, groupType);
  const topic = filteredIndex >= 0 ? filteredAgenda[filteredIndex] : null;
  const topicData = topic ? sessionState.topicData[topic.id] : null;
  const pages = topic ? getTopicPages(topic.id) : null;
  const currentPage = topic ? getCurrentPage(topic.id, sessionState.currentPageIndex) : null;
  const pageId = currentPage?.id || null;
  const myName = socket?.data?.name;
  const isParticipant = !socket?.data?.isModerator && !socket?.data?.isAudience;

  // Only include activity if revealed, and only include THIS player's own responses
  const activityRevealed = sessionState.activityRevealed;
  const activity = (activityRevealed && currentPage?.activity) ? currentPage.activity : null;
  
  // Player sees only their own response — independent operations
  let myActivityResponse = null;
  if (activityRevealed && topicData && pageId && topicData.activityResponses[pageId] && myName) {
    myActivityResponse = topicData.activityResponses[pageId][myName] || null;
  }

  return {
    sessionId: sessionState.sessionId,
    agenda: filteredAgenda,
    currentTopicIndex: filteredIndex,
    currentPageIndex: topic ? sessionState.currentPageIndex : 0,
    totalPages: pages ? pages.length : 1,
    groupType: groupType,
    participants: Object.values(sessionState.participants).map(p => ({ name: p.name, online: p.online, groupType: p.groupType })),
    timer: { running: sessionState.timer.running, seconds: sessionState.timer.seconds },
    activityRevealed: activityRevealed,
    playlistFocus: sessionState.playlistFocus,
    currentTopic: topic ? {
      id: topic.id,
      title: topic.title,
      module: topic.module,
      duration: topic.duration,
      pageTitle: currentPage ? currentPage.pageTitle : topic.title,
      pageContent: currentPage ? currentPage.pageContent : '',
      pageCode: currentPage ? currentPage.pageCode : '',
      pageId: pageId,
      videoLinks: currentPage?.videoLinks || [],
      activity: activity,
      displayItems: currentPage?.displayItems || [],
      imagePlaceholder: currentPage?.imagePlaceholder || '',
      imageUrls: currentPage?.imageUrls || [],
      coverText: currentPage?.coverText || '',
      coverImage: currentPage?.coverImage || '',
      isPlaylistPage: currentPage?.isPlaylistPage || false,
      playlistCountry: currentPage?.playlistCountry || null,
      twoColumnLayout: currentPage?.twoColumnLayout || null,
      largeImages: currentPage?.largeImages || false,
      moderatorHint: null, // Never show moderator hints to participants
      myActivityResponse: myActivityResponse,
      comments: topicData ? topicData.comments : [],
      myName: myName,
      isParticipant: isParticipant
    } : null,
    stickyNotes: sessionState.stickyNotes,
    totalTopics: filteredAgenda.length
  };
}

function getModeratorState(sessionState) {
  const groupType = sessionState.groupType;
  const filteredAgenda = getFilteredAgenda(groupType);
  const filteredIndex = getFilteredIndex(sessionState, groupType);
  const topic = filteredIndex >= 0 ? filteredAgenda[filteredIndex] : null;
  const topicData = topic ? sessionState.topicData[topic.id] : null;
  const pages = topic ? getTopicPages(topic.id) : null;
  const currentPage = topic ? getCurrentPage(topic.id, sessionState.currentPageIndex) : null;
  const pageId = currentPage?.id || null;

  // Compute activity aggregation for moderator
  let activityAggregation = null;
  if (currentPage?.activity && topicData && pageId) {
    activityAggregation = getActivityAggregation(sessionState, topic.id, pageId, currentPage.activity);
  }

  // Get all player responses for current page
  let allPageResponses = {};
  if (topicData && pageId) {
    allPageResponses = topicData.activityResponses[pageId] || {};
  }

  return {
    sessionId: sessionState.sessionId,
    sessionPin: sessionState.sessionPin,
    sessionSlot: sessionState.sessionSlot,
    agenda: filteredAgenda,
    currentTopicIndex: filteredIndex,
    currentPageIndex: topic ? sessionState.currentPageIndex : 0,
    totalPages: pages ? pages.length : 1,
    groupType: groupType,
    participants: Object.values(sessionState.participants).map(p => ({ name: p.name, online: p.online, groupType: p.groupType })),
    timer: { running: sessionState.timer.running, seconds: sessionState.timer.seconds },
    activityRevealed: sessionState.activityRevealed,
    playlistFocus: sessionState.playlistFocus,
    currentTopic: topic ? {
      id: topic.id,
      title: topic.title,
      module: topic.module,
      duration: topic.duration,
      objective: topic.objective,
      moderatorScript: topic.moderatorScript,
      followUps: topic.followUps || [],
      deepDives: topic.deepDives || [],
      pageTitle: currentPage ? currentPage.pageTitle : topic.title,
      pageContent: currentPage ? currentPage.pageContent : '',
      pageCode: currentPage ? currentPage.pageCode : '',
      pageId: pageId,
      pageActivity: currentPage?.activity || null,
      pageDisplayItems: currentPage?.displayItems || [],
      imagePlaceholder: currentPage?.imagePlaceholder || '',
      imageUrls: currentPage?.imageUrls || [],
      isPlaylistPage: currentPage?.isPlaylistPage || false,
      playlistCountry: currentPage?.playlistCountry || null,
      moderatorHint: currentPage?.moderatorHint || '',
      // New 4-section moderator fields
      mainQuestion: currentPage?.mainQuestion || '',
      videoLinks: currentPage?.videoLinks || [],
      activityHint: currentPage?.activityHint || '',
      followUpQuestions: currentPage?.followUpQuestions || [],
      moderatorRef: currentPage?.moderatorRef || '',
      postActivityFollowUps: currentPage?.postActivityFollowUps || [],
      sectionOrder: currentPage?.sectionOrder || null,
      coverText: currentPage?.coverText || '',
      coverImage: currentPage?.coverImage || '',
      activity: currentPage?.activity || null,
      displayItems: currentPage?.displayItems || [],
      comments: topicData ? topicData.comments : [],
      activityResponses: allPageResponses,
      activityAggregation: activityAggregation,
      quotes: topicData ? topicData.quotes : [],
      moderatorNotes: topicData ? topicData.moderatorNotes : '',
      ratings: topic ? getAggregatedRatings(sessionState, topic.id) : {}
    } : null,
    pages_list: pages || [],
    stickyNotes: sessionState.stickyNotes,
    allTopicData: sessionState.topicData,
    totalTopics: filteredAgenda.length,
    hostNotes: sessionState.hostNotes || {}
  };
}

function getAudienceState(sessionState) {
  const groupType = sessionState.groupType;
  const filteredAgenda = getFilteredAgenda(groupType);
  const filteredIndex = getFilteredIndex(sessionState, groupType);
  const topic = filteredIndex >= 0 ? filteredAgenda[filteredIndex] : null;
  const currentPage = topic ? getCurrentPage(topic.id, sessionState.currentPageIndex) : null;
  const pages = topic ? getTopicPages(topic.id) : null;

  // Audience (投屏) sees activity only when revealed, but NO player responses
  const activity = (sessionState.activityRevealed && currentPage?.activity) ? currentPage.activity : null;

  return {
    sessionId: sessionState.sessionId,
    type: 'audience',
    groupType: groupType,
    activityRevealed: sessionState.activityRevealed,
    playlistFocus: sessionState.playlistFocus,
    currentTopic: topic ? {
      id: topic.id,
      title: topic.title,
      module: topic.module,
      duration: topic.duration,
      pageTitle: currentPage ? currentPage.pageTitle : (topic ? topic.title : ''),
      pageContent: currentPage ? currentPage.pageContent : '',
      pageCode: currentPage ? currentPage.pageCode : '',
      pageId: currentPage ? currentPage.id : null,
      videoLinks: currentPage?.videoLinks || [],
      activity: activity,
      displayItems: currentPage?.displayItems || [],
      imagePlaceholder: currentPage?.imagePlaceholder || '',
      imageUrls: currentPage?.imageUrls || [],
      coverText: currentPage?.coverText || '',
      coverImage: currentPage?.coverImage || '',
      isPlaylistPage: currentPage?.isPlaylistPage || false,
      playlistCountry: currentPage?.playlistCountry || null,
      twoColumnLayout: currentPage?.twoColumnLayout || null,
      largeImages: currentPage?.largeImages || false
    } : null,
    currentPageIndex: topic ? sessionState.currentPageIndex : 0,
    totalPages: pages ? pages.length : 1,
    timer: { running: sessionState.timer.running, seconds: sessionState.timer.seconds },
    participantsCount: Object.values(sessionState.participants).filter(p => p.online).length,
    totalTopics: filteredAgenda.length,
    filteredIndex: filteredIndex
  };
}

function broadcastState(sessionState) {
  const sessionId = sessionState.sessionId;
  const allSockets = Array.from(io.sockets.sockets.values());

  allSockets.forEach(s => {
    if (s.data.sessionId !== sessionId) return;

    if (s.data.isModerator) {
      s.emit('session-state', getModeratorState(sessionState));
    } else if (s.data.isAudience) {
      s.emit('session-state', getAudienceState(sessionState));
    } else {
      s.emit('session-state', getPublicState(sessionState, s));
    }
  });
}

// Timer ticks per session
setInterval(() => {
  sessions.forEach((sessionState, sessionId) => {
    if (sessionState.timer.running) {
      sessionState.timer.seconds++;
      const allSockets = Array.from(io.sockets.sockets.values());
      allSockets.forEach(s => {
        if (s.data.sessionId === sessionId) {
          s.emit('timer-sync', { running: true, seconds: sessionState.timer.seconds });
        }
      });
    }
  });
}, 1000);

// ===== SOCKET.IO =====
io.on('connection', (socket) => {
  console.log(`[连接] ${socket.id}`);

  let currentSession = null;

  function getSess() {
    if (!currentSession) {
      const sid = socket.data.sessionId || 'default';
      currentSession = getOrCreateSession(sid);
    }
    return currentSession;
  }

  // JOIN SESSION
  socket.on('join-session', ({ name, isModerator, isAudience, pin, groupType, sessionSlot, sessionId }) => {
    const sid = sessionId || 'default';
    socket.data.sessionId = sid;
    currentSession = getOrCreateSession(sid);
    const ss = getSess();

    // Save session slot if provided (by any role)
    if (sessionSlot) {
      ss.sessionSlot = sessionSlot;
    }

    // --- MODERATOR ---
    if (isModerator) {
      if (pin !== ss.sessionPin) {
        socket.emit('join-error', { message: 'PIN 码不正确' });
        return;
      }
      socket.data.isModerator = true;
      socket.data.name = name || '主持人';
      if (groupType) {
        ss.groupType = groupType;
      }
      console.log(`[主持人] ${socket.data.name} → 会话:${sid}`);
      socket.emit('session-state', getModeratorState(ss));
      return;
    }

    // --- AUDIENCE (投屏) ---
    if (isAudience) {
      if (pin !== ss.sessionPin) {
        socket.emit('join-error', { message: 'PIN 码不正确' });
        return;
      }
      socket.data.isAudience = true;
      socket.data.name = '投屏';
      console.log(`[投屏] → 会话:${sid}`);
      socket.emit('session-state', getAudienceState(ss));
      return;
    }

    // --- PARTICIPANT ---
    if (!name || !name.trim()) {
      socket.emit('join-error', { message: '请输入你的称呼' });
      return;
    }
    const cleanName = name.trim();
    const existing = Object.entries(ss.participants).find(([, p]) => p.name === cleanName);
    if (existing) {
      delete ss.participants[existing[0]];
    }
    socket.data.name = cleanName;
    socket.data.isModerator = false;
    socket.data.isAudience = false;
    socket.data.groupType = groupType || ss.groupType;
    ss.participants[socket.id] = {
      name: cleanName,
      joinedAt: new Date().toISOString(),
      online: true,
      groupType: socket.data.groupType
    };
    console.log(`[参与者] ${cleanName} → 会话:${sid}`);
    Array.from(io.sockets.sockets.values()).filter(s => s.data.sessionId === sid)
      .forEach(s => s.emit('participant-update', Object.values(ss.participants).map(p => ({ name: p.name, online: p.online, groupType: p.groupType, sessionId: sid }))));
    socket.emit('session-state', getPublicState(ss, socket));
    // Notify moderator
    Array.from(io.sockets.sockets.values())
      .filter(s => s.data.isModerator && s.data.sessionId === sid)
      .forEach(s => s.emit('session-state', getModeratorState(ss)));
  });

  // MODERATOR: set group type
  socket.on('set-group', ({ groupType }) => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    ss.groupType = groupType;
    Object.values(ss.participants).forEach(p => { p.groupType = groupType; });
    const sid = ss.sessionId;
    Array.from(io.sockets.sockets.values()).filter(s => s.data.sessionId === sid).forEach(s => { s.data.groupType = groupType; });
    broadcastState(ss);
  });

  // MODERATOR: change topic — RESET activity reveal
  socket.on('topic-change', ({ index }) => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    const filteredAgenda = getFilteredAgenda(ss.groupType);
    if (index < 0 || index >= filteredAgenda.length) return;
    const topicId = filteredAgenda[index].id;
    ss.currentTopicIndex = AGENDA.findIndex(t => t.id === topicId);
    ss.currentPageIndex = 0;
    ss.timer.running = false;
    ss.timer.seconds = 0;
    ss.activityRevealed = false; // RESET
    ss.playlistFocus = null; // RESET
    broadcastState(ss);
  });

  // MODERATOR: next/prev topic — RESET activity reveal
  socket.on('topic-nav', ({ direction }) => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    const filteredAgenda = getFilteredAgenda(ss.groupType);
    let currentFiltered = getFilteredIndex(ss, ss.groupType);
    if (currentFiltered < 0) currentFiltered = -1;
    const newIndex = currentFiltered + (direction === 'next' ? 1 : -1);
    if (newIndex < 0 || newIndex >= filteredAgenda.length) return;
    const topicId = filteredAgenda[newIndex].id;
    ss.currentTopicIndex = AGENDA.findIndex(t => t.id === topicId);
    ss.currentPageIndex = 0;
    ss.timer.running = false;
    ss.timer.seconds = 0;
    ss.activityRevealed = false; // RESET
    ss.playlistFocus = null; // RESET
    broadcastState(ss);
  });

  // MODERATOR: change page — RESET activity reveal
  socket.on('page-nav', ({ direction }) => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    const filteredAgenda = getFilteredAgenda(ss.groupType);
    const filteredIdx = getFilteredIndex(ss, ss.groupType);
    if (filteredIdx < 0) return;
    const topic = filteredAgenda[filteredIdx];
    const pages = getTopicPages(topic.id);
    if (!pages) return;
    const newPage = ss.currentPageIndex + (direction === 'next' ? 1 : -1);
    if (newPage < 0 || newPage >= pages.length) return;
    ss.currentPageIndex = newPage;
    ss.activityRevealed = false; // RESET
    ss.playlistFocus = null; // RESET
    broadcastState(ss);
  });

  // MODERATOR: go to specific page — RESET activity reveal
  socket.on('page-goto', ({ pageIndex }) => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    const filteredAgenda = getFilteredAgenda(ss.groupType);
    const filteredIdx = getFilteredIndex(ss, ss.groupType);
    if (filteredIdx < 0) return;
    const topic = filteredAgenda[filteredIdx];
    const pages = getTopicPages(topic.id);
    if (!pages) return;
    if (pageIndex < 0 || pageIndex >= pages.length) return;
    ss.currentPageIndex = pageIndex;
    ss.activityRevealed = false; // RESET
    ss.playlistFocus = null; // RESET
    broadcastState(ss);
  });

  // ===== NEW: MODERATOR: reveal activity (发布活动) =====
  socket.on('reveal-activity', () => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    ss.activityRevealed = true;
    console.log(`[发布活动] 主持人 ${socket.data.name} → 会话:${ss.sessionId}`);
    broadcastState(ss);
  });

  // ===== NEW: MODERATOR: hide activity (收回活动) =====
  socket.on('hide-activity', () => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    ss.activityRevealed = false;
    broadcastState(ss);
  });

  // ===== NEW: MODERATOR: playlist card focus =====
  socket.on('playlist-focus', ({ cardIndex }) => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    ss.playlistFocus = cardIndex;
    broadcastState(ss);
  });

  socket.on('playlist-unfocus', () => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    ss.playlistFocus = null;
    broadcastState(ss);
  });

  // PARTICIPANT: activity response — INDEPENDENT, only notify moderator
  socket.on('activity-response', ({ topicId, pageId, responseData }) => {
    const name = socket.data.name;
    if (!name || socket.data.isModerator || socket.data.isAudience) return;
    const ss = getSess();
    if (!ss.topicData[topicId]) {
      ss.topicData[topicId] = { ratings: {}, comments: [], moderatorNotes: '', quotes: [], activityResponses: {} };
    }
    if (!ss.topicData[topicId].activityResponses[pageId]) {
      ss.topicData[topicId].activityResponses[pageId] = {};
    }
    // Store this player's response independently
    ss.topicData[topicId].activityResponses[pageId][name] = responseData;
    
    const sid = ss.sessionId;
    // Send ack to the player — their own state is updated
    socket.emit('activity-ack', { topicId, pageId, saved: true, myResponse: responseData });
    
    // Update moderator with aggregation — but NOT other participants
    Array.from(io.sockets.sockets.values())
      .filter(s => s.data.isModerator && s.data.sessionId === sid)
      .forEach(s => s.emit('session-state', getModeratorState(ss)));
    
    // Update audience (投屏) with aggregation view if needed
    Array.from(io.sockets.sockets.values())
      .filter(s => s.data.isAudience && s.data.sessionId === sid)
      .forEach(s => s.emit('session-state', getAudienceState(ss)));
    
    // DO NOT broadcast to other participants — their operations are independent
  });

  // PARTICIPANT: comment
  socket.on('comment-add', ({ topicId, text }) => {
    const name = socket.data.name;
    if (!name || socket.data.isModerator || socket.data.isAudience || !text?.trim()) return;
    const ss = getSess();
    if (!ss.topicData[topicId]) {
      ss.topicData[topicId] = { ratings: {}, comments: [], moderatorNotes: '', quotes: [], activityResponses: {} };
    }
    const comment = { participantName: name, text: text.trim(), time: new Date().toISOString() };
    ss.topicData[topicId].comments.push(comment);
    const sid = ss.sessionId;
    const allSockets = Array.from(io.sockets.sockets.values());
    allSockets.forEach(s => {
      if (s.data.sessionId === sid) {
        s.emit('comments-sync', { topicId, comments: ss.topicData[topicId].comments });
      }
    });
    allSockets.filter(s => s.data.isModerator && s.data.sessionId === sid)
      .forEach(s => s.emit('session-state', getModeratorState(ss)));
  });

  // MODERATOR: notes (per-topic)
  socket.on('moderator-note', ({ topicId, notes }) => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    if (!ss.topicData[topicId]) {
      ss.topicData[topicId] = { ratings: {}, comments: [], moderatorNotes: '', quotes: [], activityResponses: {} };
    }
    ss.topicData[topicId].moderatorNotes = notes;
  });

  // MODERATOR: host notes (per-page, keyed by topicId, synced between moderators)
  socket.on('host-notes', ({ topicId, notes }) => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    if (!topicId) return;
    if (!ss.hostNotes) ss.hostNotes = {};
    if (notes) {
      ss.hostNotes[topicId] = notes;
    } else {
      delete ss.hostNotes[topicId];
    }
    // Broadcast to all other moderators in the same session
    const sid = socket.data.sessionId || 'default';
    const allSockets = Array.from(io.sockets.sockets.values());
    allSockets.forEach(s => {
      if (s.id !== socket.id && s.data.isModerator && s.data.sessionId === sid) {
        s.emit('host-notes-sync', { topicId, notes });
      }
    });
  });

  // MODERATOR: quotes
  socket.on('quote-add', ({ topicId, text }) => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    if (!ss.topicData[topicId]) {
      ss.topicData[topicId] = { ratings: {}, comments: [], moderatorNotes: '', quotes: [], activityResponses: {} };
    }
    ss.topicData[topicId].quotes.push(text);
    const sid = ss.sessionId;
    Array.from(io.sockets.sockets.values()).filter(s => s.data.sessionId === sid)
      .forEach(s => s.emit('quotes-sync', { topicId, quotes: ss.topicData[topicId].quotes }));
  });

  socket.on('quote-delete', ({ topicId, index }) => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    if (ss.topicData[topicId]) {
      const arr = ss.topicData[topicId].quotes;
      if (index < 0 || index >= arr.length) return;
      arr.splice(index, 1);
      const sid = ss.sessionId;
      Array.from(io.sockets.sockets.values()).filter(s => s.data.sessionId === sid)
        .forEach(s => s.emit('quotes-sync', { topicId, quotes: ss.topicData[topicId].quotes }));
    }
  });

  // MODERATOR: sticky
  socket.on('sticky-add', ({ text, color }) => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    ss.stickyNotes.push({ text, color });
    const sid = ss.sessionId;
    Array.from(io.sockets.sockets.values()).filter(s => s.data.sessionId === sid)
      .forEach(s => s.emit('stickies-sync', ss.stickyNotes));
  });

  socket.on('sticky-delete', ({ index }) => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    if (typeof index !== 'number' || index < 0 || index >= ss.stickyNotes.length) return;
    ss.stickyNotes.splice(index, 1);
    const sid = ss.sessionId;
    Array.from(io.sockets.sockets.values()).filter(s => s.data.sessionId === sid)
      .forEach(s => s.emit('stickies-sync', ss.stickyNotes));
  });

  // MODERATOR: timer
  socket.on('timer-command', ({ action }) => {
    if (!socket.data.isModerator) return;
    const ss = getSess();
    if (action === 'start' || action === 'resume') ss.timer.running = true;
    else if (action === 'pause') ss.timer.running = false;
    else if (action === 'reset') { ss.timer.running = false; ss.timer.seconds = 0; }
    const sid = ss.sessionId;
    Array.from(io.sockets.sockets.values()).filter(s => s.data.sessionId === sid)
      .forEach(s => s.emit('timer-sync', { running: ss.timer.running, seconds: ss.timer.seconds }));
  });

  // MODERATOR: reset session
  socket.on('reset-session', () => {
    if (!socket.data.isModerator) return;
    const sid = socket.data.sessionId || 'default';
    sessions.set(sid, createSession(sid));
    currentSession = null;
    const ss = sessions.get(sid);
    Array.from(io.sockets.sockets.values()).filter(s => s.data.sessionId === sid)
      .forEach(s => s.emit('session-reset'));
  });

  // DISCONNECT
  socket.on('disconnect', () => {
    const ss = getSess();
    console.log(`[断开] ${socket.id} (${socket.data.name || '未知'}) → 会话:${ss.sessionId}`);
    if (socket.data.name && !socket.data.isModerator && !socket.data.isAudience) {
      if (ss.participants[socket.id]) {
        ss.participants[socket.id].online = false;
      }
      const sid = ss.sessionId;
      Array.from(io.sockets.sockets.values()).filter(s => s.data.sessionId === sid)
        .forEach(s => s.emit('participant-update', Object.values(ss.participants).map(p => ({
          name: p.name, online: p.online, groupType: p.groupType, sessionId: sid
        }))));
    }
  });
});

// Health
app.get('/health', (req, res) => {
  const sessionId = req.query.session || 'default';
  const ss = getOrCreateSession(sessionId);
  res.json({
    status: 'ok',
    sessionId: ss.sessionId,
    pin: ss.sessionPin,
    group: ss.groupType,
    participants: Object.values(ss.participants).filter(p => p.online).length,
    activityRevealed: ss.activityRevealed
  });
});

// List all active sessions
app.get('/api/sessions', (req, res) => {
  const list = [];
  sessions.forEach((ss, id) => {
    list.push({
      sessionId: id,
      pin: ss.sessionPin,
      groupType: ss.groupType,
      participantCount: Object.values(ss.participants).filter(p => p.online).length,
      createdAt: ss.createdAt
    });
  });
  res.json(list);
});

// Report — updated for new activity types and page-level responses
app.get('/api/report', (req, res) => {
  const sessionId = req.query.session || 'default';
  const ss = getOrCreateSession(sessionId);

  const lines = [];
  const now = new Date().toLocaleString('zh-CN');
  const participants = Object.values(ss.participants).map(p => p.name);
  const filteredAgenda = getFilteredAgenda(ss.groupType);

  lines.push('# Focus Group Session Report');
  lines.push('');
  lines.push(`**日期**: ${now}`);
  lines.push(`**会话**: ${ss.sessionId}`);
  lines.push(`**组别**: ${ss.groupType === 'tcm' ? 'Group A' : ss.groupType === 'nontcm' ? 'Group B' : 'Not set'}`);
  lines.push(`**参与者**: ${participants.join('、')}`);
  lines.push(`**会话 PIN**: ${ss.sessionPin}`);
  lines.push('');

  filteredAgenda.forEach((item, idx) => {
    const data = ss.topicData[item.id];
    if (!data) return;

    // Check all pages for responses
    const pages = getTopicPages(item.id);
    if (!pages) return;

    let hasContent = false;
    pages.forEach(page => {
      const pageResponses = data.activityResponses[page.id];
      if (pageResponses && Object.keys(pageResponses).length > 0) hasContent = true;
    });
    if ((data.comments && data.comments.length > 0) ||
        (data.moderatorNotes) ||
        (data.quotes && data.quotes.length > 0)) hasContent = true;
    if (!hasContent) return;

    lines.push(`## ${idx + 1}. ${item.title}`);
    lines.push(`*模块: ${item.module} | 预计时长: ${item.duration}分钟*`);
    lines.push('');

    // Report each page with activity
    pages.forEach(page => {
      const pageResponses = data.activityResponses[page.id];
      const activity = page.activity;
      if (!pageResponses || Object.keys(pageResponses).length === 0 || !activity) return;

      lines.push(`### ${page.pageCode}: ${page.pageTitle}`);
      lines.push(`**活动: ${activity.name}** (${activity.type})`);
      lines.push('');

      const responses = Object.entries(pageResponses);

      switch (activity.type) {
        case 'coordinate-placement':
          lines.push('**各玩家定位:**');
          responses.forEach(([name, resp]) => {
            const positions = resp.positions || {};
            const posStr = Object.entries(positions).map(([item, pos]) => {
              const x = (pos && typeof pos.x === 'number') ? pos.x.toFixed(2) : '?';
              const y = (pos && typeof pos.y === 'number') ? pos.y.toFixed(2) : '?';
              return `${item}(${x}, ${y})`;
            }).join(', ');
            lines.push(`- **${name}**: ${posStr}`);
          });
          lines.push('');
          break;

        case 'multi-select':
          // Count
          {
            const voteCount = {};
            activity.items.forEach(it => voteCount[it] = 0);
            responses.forEach(([, resp]) => {
              (resp.selected || []).forEach(it => {
                if (voteCount[it] !== undefined) voteCount[it]++;
                else voteCount[it] = 1;
              });
            });
            lines.push('**选择统计:**');
            Object.entries(voteCount).sort((a, b) => b[1] - a[1]).forEach(([item, count]) => {
              lines.push(`- ${item}: ${count}票 (${Math.round(count / responses.length * 100)}%)`);
            });
            lines.push('');
            lines.push('**各玩家选择:**');
            responses.forEach(([name, resp]) => {
              const selStr = (resp.selected || []).join(', ');
              const otherStr = resp.otherText ? ` (${resp.otherText})` : '';
              lines.push(`- **${name}**: ${selStr}${otherStr}`);
            });
            lines.push('');
          }
          break;

        case 'vote':
          {
            const voteCount = {};
            activity.options.forEach(opt => voteCount[opt] = 0);
            responses.forEach(([, resp]) => {
              const sel = resp.selected || resp.choice;
              if (Array.isArray(sel)) sel.forEach(o => { if (voteCount[o] !== undefined) voteCount[o]++; });
              else if (sel && voteCount[sel] !== undefined) voteCount[sel]++;
            });
            lines.push('**投票统计:**');
            Object.entries(voteCount).sort((a, b) => b[1] - a[1]).forEach(([opt, count]) => {
              lines.push(`- ${opt}: ${count}票 (${Math.round(count / responses.length * 100)}%)`);
            });
            lines.push('');
          }
          break;

        case 'rating-1-5':
          {
            const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            let sum = 0, count = 0;
            responses.forEach(([name, resp]) => {
              const r = parseInt(resp.rating || resp.value);
              if (r >= 1 && r <= 5) { dist[r]++; sum += r; count++; }
            });
            lines.push(`**平均分**: ${count > 0 ? (sum / count).toFixed(1) : '-'} / 5 (${count}人)`);
            lines.push('**分布:** ' + Object.entries(dist).map(([r, c]) => `${r}分:${c}人`).join(', '));
            lines.push('');
          }
          break;

        case 'three-box':
          {
            activity.boxes.forEach(box => {
              const texts = responses.map(([name, resp]) => ({ name, text: resp[box.key] })).filter(t => t.text && t.text.trim());
              if (texts.length > 0) {
                lines.push(`**${box.label}:**`);
                texts.forEach(t => lines.push(`- ${t.name}: ${t.text}`));
                lines.push('');
              }
            });
            if (activity.hasRating) {
              const dist = {};
              const scale = activity.ratingScale || 5;
              for (let i = 1; i <= scale; i++) dist[i] = 0;
              let sum = 0, count = 0;
              responses.forEach(([, resp]) => {
                const r = parseInt(resp.rating);
                if (r >= 1 && r <= scale) { dist[r]++; sum += r; count++; }
              });
              lines.push(`**${activity.ratingLabel || '打分'}**: ${count > 0 ? (sum / count).toFixed(1) : '-'} / ${scale} (${count}人)`);
              lines.push('**分布:** ' + Object.entries(dist).map(([r, c]) => `${r}分:${c}人`).join(', '));
              lines.push('');
            }
          }
          break;

        case 'complex-eval':
          responses.forEach(([name, resp]) => {
            lines.push(`- **${name}**:`);
            activity.parts.forEach(part => {
              if (part.type === 'rating-1-5') {
                lines.push(`  - ${part.label}: ${resp[part.key] || '-'} / 5`);
              } else {
                lines.push(`  - ${part.label}: ${resp[part.key] || '-'}`);
              }
            });
            lines.push('');
          });
          break;

        case 'categorize-2zone':
          responses.forEach(([name, resp]) => {
            lines.push(`- **${name}**:`);
            activity.categories.forEach(cat => {
              const items = resp[cat.key] || [];
              let val = Array.isArray(items) ? items.join(', ') : items;
              if (val === '其他' && resp[cat.key + '_otherText']) {
                val += ` ("${resp[cat.key + '_otherText']}")`;
              }
              lines.push(`  - ${cat.label}: ${val}`);
            });
          });
          lines.push('');
          break;

        case 'text-list':
          responses.forEach(([name, resp]) => {
            const parts = [];
            if (activity.fields) {
              activity.fields.forEach(f => { if (resp[f.key]) parts.push(`${f.label}: ${resp[f.key]}`); });
            }
            lines.push(`- **${name}**: ${parts.join(' | ')}`);
          });
          lines.push('');
          break;

        case 'text-input':
          responses.forEach(([name, resp]) => {
            const parts = [];
            if (resp.text) parts.push(resp.text);
            if (resp.rating) parts.push(`打分: ${resp.rating}`);
            lines.push(`- **${name}**: ${parts.join(' | ')}`);
          });
          lines.push('');
          break;

        default:
          responses.forEach(([name, resp]) => {
            lines.push(`- **${name}**: ${JSON.stringify(resp)}`);
          });
          lines.push('');
      }
    });

    if (data.comments && data.comments.length > 0) {
      lines.push('### 参与者留言');
      data.comments.forEach(c => { lines.push(''); lines.push(`> **${c.participantName}**: ${c.text}`); });
      lines.push('');
    }

    if (data.moderatorNotes) {
      lines.push('### 主持人笔记');
      lines.push(data.moderatorNotes);
      lines.push('');
    }

    if (data.quotes && data.quotes.length > 0) {
      lines.push('### 关键原话');
      data.quotes.forEach(q => { lines.push(''); lines.push(`> "${q}"`); });
      lines.push('');
    }

    lines.push('---');
    lines.push('');
  });

  if (ss.stickyNotes.length > 0) {
    lines.push('## 便签记录');
    ss.stickyNotes.forEach(n => { lines.push(`- ${n.text}`); });
    lines.push('');
  }

  if (ss.hostNotes && typeof ss.hostNotes === 'object' && Object.keys(ss.hostNotes).length > 0) {
    lines.push('## 主持人记录');
    lines.push('');
    Object.keys(ss.hostNotes).forEach(topicId => {
      const noteText = ss.hostNotes[topicId];
      if (!noteText || !noteText.trim()) return;
      // Look up topic title
      const topic = filteredAgenda.find(t => t.id === topicId);
      const label = topic ? topic.title : topicId;
      lines.push(`### ${label}`);
      lines.push('');
      lines.push(noteText);
      lines.push('');
    });
  }

  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  res.send(lines.join('\n'));
});

// ===== CSV/Excel REPORT =====
function csvEscape(val) {
  if (val === null || val === undefined) return '';
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

app.get('/api/report-csv', (req, res) => {
  const sessionId = req.query.session || 'default';
  const ss = getOrCreateSession(sessionId);

  const rows = [];
  const now = new Date().toLocaleString('zh-CN');
  const participants = Object.values(ss.participants).map(p => p.name);
  const filteredAgenda = getFilteredAgenda(ss.groupType);

  // Header rows
  rows.push(['Focus Group Session Report']);
  rows.push(['日期', now]);
  rows.push(['会话', ss.sessionId]);
  rows.push(['组别', ss.groupType === 'tcm' ? 'Group A' : ss.groupType === 'nontcm' ? 'Group B' : 'Not set']);
  rows.push(['参与者', participants.join('、')]);
  rows.push([]); // empty row

  // Column header
  rows.push(['话题序号', '话题名称', '模块', '页码', '页面标题', '活动类型', '活动名称', '玩家', '响应内容', '备注']);

  filteredAgenda.forEach((item, idx) => {
    const data = ss.topicData[item.id];
    if (!data) return;

    const pages = getTopicPages(item.id);
    if (!pages) return;

    let hasContent = false;
    pages.forEach(page => {
      const pageResponses = data.activityResponses[page.id];
      if (pageResponses && Object.keys(pageResponses).length > 0) hasContent = true;
    });
    if ((data.comments && data.comments.length > 0) ||
        (data.moderatorNotes) ||
        (data.quotes && data.quotes.length > 0)) hasContent = true;
    if (!hasContent) return;

    pages.forEach(page => {
      const pageResponses = data.activityResponses[page.id];
      const activity = page.activity;

      if (pageResponses && Object.keys(pageResponses).length > 0 && activity) {
        const responses = Object.entries(pageResponses);

        switch (activity.type) {
          case 'coordinate-placement':
            responses.forEach(([name, resp]) => {
              const positions = resp.positions || {};
              const posStr = Object.entries(positions).map(([item, pos]) => {
                const x = (pos && typeof pos.x === 'number') ? pos.x.toFixed(2) : '?';
                const y = (pos && typeof pos.y === 'number') ? pos.y.toFixed(2) : '?';
                return `${item}(${x}, ${y})`;
              }).join('; ');
              rows.push([idx + 1, item.title, item.module, page.pageCode, page.pageTitle, activity.type, activity.name, name, posStr, '']);
            });
            break;

          case 'multi-select': {
            // Summary row
            const voteCount = {};
            activity.items.forEach(it => voteCount[it] = 0);
            responses.forEach(([, resp]) => {
              (resp.selected || []).forEach(it => {
                if (voteCount[it] !== undefined) voteCount[it]++;
                else voteCount[it] = 1;
              });
            });
            const summary = Object.entries(voteCount).sort((a, b) => b[1] - a[1]).map(([item, count]) => `${item}:${count}票(${Math.round(count / responses.length * 100)}%)`).join('; ');
            rows.push([idx + 1, item.title, item.module, page.pageCode, page.pageTitle, activity.type, activity.name, '统计', summary, '']);
            // Individual
            responses.forEach(([name, resp]) => {
              const selStr = (resp.selected || []).join(', ');
              const otherStr = resp.otherText ? ` (${resp.otherText})` : '';
              rows.push([idx + 1, item.title, item.module, page.pageCode, page.pageTitle, activity.type, activity.name, name, selStr + otherStr, '']);
            });
            break;
          }

          case 'vote': {
            const voteCount = {};
            activity.options.forEach(opt => voteCount[opt] = 0);
            responses.forEach(([, resp]) => {
              const sel = resp.selected || resp.choice;
              if (Array.isArray(sel)) sel.forEach(o => { if (voteCount[o] !== undefined) voteCount[o]++; });
              else if (sel && voteCount[sel] !== undefined) voteCount[sel]++;
            });
            const summary = Object.entries(voteCount).sort((a, b) => b[1] - a[1]).map(([opt, count]) => `${opt}:${count}票`).join('; ');
            rows.push([idx + 1, item.title, item.module, page.pageCode, page.pageTitle, activity.type, activity.name, '统计', summary, '']);
            break;
          }

          case 'rating-1-5': {
            const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            let sum = 0, count = 0;
            responses.forEach(([name, resp]) => {
              const r = parseInt(resp.rating || resp.value);
              if (r >= 1 && r <= 5) { dist[r]++; sum += r; count++; }
            });
            const avg = count > 0 ? (sum / count).toFixed(1) : '-';
            const distStr = Object.entries(dist).map(([r, c]) => `${r}分:${c}人`).join(', ');
            rows.push([idx + 1, item.title, item.module, page.pageCode, page.pageTitle, activity.type, activity.name, '统计', `平均:${avg}/5 (${count}人)`, distStr]);
            responses.forEach(([name, resp]) => {
              const r = resp.rating || resp.value || '-';
              rows.push([idx + 1, item.title, item.module, page.pageCode, page.pageTitle, activity.type, activity.name, name, `${r}分`, '']);
            });
            break;
          }

          case 'three-box':
            activity.boxes.forEach(box => {
              responses.forEach(([name, resp]) => {
                const text = resp[box.key];
                if (text && text.trim()) {
                  rows.push([idx + 1, item.title, item.module, page.pageCode, page.pageTitle, activity.type, activity.name, name, text, box.label]);
                }
              });
            });
            if (activity.hasRating) {
              const dist = {};
              const scale = activity.ratingScale || 5;
              for (let i = 1; i <= scale; i++) dist[i] = 0;
              let sum = 0, count = 0;
              responses.forEach(([, resp]) => {
                const r = parseInt(resp.rating);
                if (r >= 1 && r <= scale) { dist[r]++; sum += r; count++; }
              });
              const avg = count > 0 ? (sum / count).toFixed(1) : '-';
              rows.push([idx + 1, item.title, item.module, page.pageCode, page.pageTitle, activity.type, activity.name, '打分统计', `平均:${avg}/${scale} (${count}人)`, Object.entries(dist).map(([r, c]) => `${r}分:${c}人`).join(', ')]);
            }
            break;

          case 'complex-eval':
            responses.forEach(([name, resp]) => {
              const parts = activity.parts.map(part => {
                if (part.type === 'rating-1-5') {
                  return `${part.label}: ${resp[part.key] || '-'}/5`;
                } else {
                  return `${part.label}: ${resp[part.key] || '-'}`;
                }
              });
              rows.push([idx + 1, item.title, item.module, page.pageCode, page.pageTitle, activity.type, activity.name, name, parts.join(' | '), '']);
            });
            break;

          case 'categorize-2zone':
            responses.forEach(([name, resp]) => {
              const parts = activity.categories.map(cat => {
                const items = resp[cat.key] || [];
                let val = Array.isArray(items) ? items.join(', ') : items;
                if (val === '其他' && resp[cat.key + '_otherText']) {
                  val += ` ("${resp[cat.key + '_otherText']}")`;
                }
                return `${cat.label}: ${val}`;
              });
              rows.push([idx + 1, item.title, item.module, page.pageCode, page.pageTitle, activity.type, activity.name, name, parts.join(' | '), '']);
            });
            break;

          case 'text-list':
            responses.forEach(([name, resp]) => {
              const parts = [];
              if (activity.fields) {
                activity.fields.forEach(f => { if (resp[f.key]) parts.push(`${f.label}: ${resp[f.key]}`); });
              }
              rows.push([idx + 1, item.title, item.module, page.pageCode, page.pageTitle, activity.type, activity.name, name, parts.join(' | '), '']);
            });
            break;

          case 'text-input':
            responses.forEach(([name, resp]) => {
              const parts = [];
              if (resp.text) parts.push(resp.text);
              if (resp.rating) parts.push(`打分: ${resp.rating}`);
              rows.push([idx + 1, item.title, item.module, page.pageCode, page.pageTitle, activity.type, activity.name, name, parts.join(' | '), '']);
            });
            break;

          default:
            responses.forEach(([name, resp]) => {
              rows.push([idx + 1, item.title, item.module, page.pageCode, page.pageTitle, activity.type, activity.name, name, JSON.stringify(resp), '']);
            });
        }
      }
    });

    // Comments
    if (data.comments && data.comments.length > 0) {
      data.comments.forEach(c => {
        rows.push([idx + 1, item.title, item.module, '', '', '', '', c.participantName, c.text, '参与者留言']);
      });
    }

    // Moderator notes
    if (data.moderatorNotes) {
      rows.push([idx + 1, item.title, item.module, '', '', '', '', '', data.moderatorNotes, '主持人笔记']);
    }

    // Quotes
    if (data.quotes && data.quotes.length > 0) {
      data.quotes.forEach(q => {
        rows.push([idx + 1, item.title, item.module, '', '', '', '', '', q, '关键原话']);
      });
    }
  });

  // Sticky notes
  if (ss.stickyNotes.length > 0) {
    rows.push([]);
    rows.push(['便签记录']);
    ss.stickyNotes.forEach(n => {
      rows.push(['', '', '', '', '', '', '', '', n.text, '']);
    });
  }

  // Host notes (per-page)
  if (ss.hostNotes && typeof ss.hostNotes === 'object' && Object.keys(ss.hostNotes).length > 0) {
    rows.push([]);
    rows.push(['主持人记录']);
    rows.push(['话题', '记录内容']);
    Object.keys(ss.hostNotes).forEach(topicId => {
      const noteText = ss.hostNotes[topicId];
      if (!noteText || !noteText.trim()) return;
      const topic = filteredAgenda.find(t => t.id === topicId);
      const label = topic ? topic.title : topicId;
      const lines = noteText.split('\n');
      lines.forEach((line, li) => {
        rows.push([li === 0 ? label : '', line]);
      });
    });
  }

  // Build CSV with UTF-8 BOM written at byte level for guaranteed Excel/WPS compatibility
  const csvText = rows.map(row => row.map(csvEscape).join(',')).join('\r\n');
  const bom = Buffer.from([0xEF, 0xBB, 0xBF]);  // UTF-8 BOM as raw bytes
  const csvBuffer = Buffer.concat([bom, Buffer.from(csvText, 'utf-8')]);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="FGD_report_${sessionId}.csv"`);
  res.send(csvBuffer);
});

// ===== API: Version check for cache-busting =====
const BUILD_VERSION = '260801-2125';
app.get('/api/version', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.json({ version: BUILD_VERSION, time: Date.now() });
});

// DEBUG: inspect agenda-pages data
app.get('/api/debug/pages', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  const result = {};
  Object.keys(AGENDA_PAGES).forEach(key => {
    const pages = AGENDA_PAGES[key];
    if (Array.isArray(pages) && pages.length > 0) {
      result[key] = pages.map(p => ({
        id: p.id,
        pageCode: p.pageCode,
        pageTitle: p.pageTitle,
        imageUrls: p.imageUrls || []
      }));
    }
  });
  res.json(result);
});

// ===== START =====
const PORT = process.env.PORT || 3456;
const HOST = process.env.HOST || '0.0.0.0';
server.listen(PORT, HOST, () => {
  console.log(`\n🎮 Collaborative Whiteboard started (v3 - ${BUILD_VERSION})`);
  console.log(`   端口: ${PORT}`);
  console.log(`   模式: 多会话 + 发布活动机制 + 独立玩家操作 + 实时汇总`);
  console.log(`\n   主持人: 输入会话名称 + PIN 进入`);
  console.log(`   参与者: 输入会话名称即可加入`);
  console.log(`   投屏:  输入会话名称 + PIN 进入\n`);
  console.log(`   健康检查: GET /health?session=<会话名>\n`);
});
