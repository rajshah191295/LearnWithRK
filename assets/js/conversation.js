/* RK Innovation · Learn With RK — conversation practice (conversation.html).
 * Scripted branching dialogues in Japanese: each line is spoken with the browser's ja-JP voice
 * (Web Speech API), the learner picks a reply (or says it, where speech input is supported), gets
 * feedback (natural / OK / too casual / rude, with why) and an end-of-scene score.
 * Nothing leaves the browser. Data: assets/data/conversations/*.js push scenes onto window.RK_CONV:
 *   { id, order, level: 'N3'|'Business', you: '<cast key>', title: {en, ja}, setting: {en, ja}, start: '<node>',
 *     nodes: { <id>: { who, ja, ro, en, choices?: [{ g, ja, ro, en, why: {en, ja}, next }], next?, end? } } }
 *   ja uses furigana braces: 漢字{かんじ}. g: good | ok | casual | rude.
 * localStorage 'rk-conv' = { p: { furi, ro, en, auto, rate }, best: { <scene>: { p: percent, at: ms } } }
 * Words this script writes are below in English and Japanese. */
(function () {
  'use strict';
  var RK = window.RK || {}, ja = RK.lang === 'ja';
  var app = document.getElementById('cv-app');
  if (!app) return;
  var KEY = 'rk-conv';
  var POINTS = { good: 2, ok: 1, casual: 1, rude: 0 };

  var W = {
    en: {
      all: '← All scenes', scenes: 'Scenes', you: 'You', yourReply: 'Your reply',
      lvN3: 'JLPT N3', lvBusiness: 'Business', turns: '{n} replies', best: 'Best {p}%', notYet: 'Not played yet',
      start: 'Start the scene', furi: 'Furigana', ro: 'Romaji', en: 'English', auto: 'Read aloud', rate: 'Speed',
      replay: 'Play again', listen: 'Listen to this reply', next: 'Continue →', retry: 'Try a different reply',
      gGood: 'Natural', gOk: 'OK, but…', gCasual: 'Too casual', gRude: 'Rude',
      mic: 'Say your reply', micStop: 'Listening… (click to stop)', heard: 'Heard: “{t}”', matched: 'Closest reply: {n}',
      noMatch: 'No reply matched closely. Try again, or pick one.', micErr: 'Speech input is not available here (microphone blocked or not supported on this page).',
      micNone: 'No speech was heard. Try again.',
      noVoice: 'Your browser cannot read text aloud, so lines are shown only as text.',
      noJaVoice: 'No Japanese voice was found on this device; the browser may read the lines with another voice. You can add a Japanese voice in your system’s speech settings.',
      keys: 'Keys: 1–4 pick a reply · R plays the last line again',
      sumT: 'Scene complete', score: '{a} of {b} points', pct: '{p}%',
      r90: 'Smooth and natural: you would do well in the real situation.',
      r70: 'Good: a few replies could be more polite or more natural.',
      r40: 'Getting there: read the notes below and try the scene again.',
      r0: 'Keep practising: the notes below show what to say instead.',
      review: 'Your replies', said: 'You said', play: 'Play this scene again', other: 'Choose another scene',
      empty: 'No scenes could be loaded.', setting: 'The situation', settingC: 'The situation:', tools: 'Display and voice', speaking: '{who}',
      firstTry: 'Only your first reply at each turn counts for the score.', points: '{n} pts', point1: '1 pt'
    },
    ja: {
      all: '← シーン一覧', scenes: 'シーン', you: 'あなた', yourReply: 'あなたの返事',
      lvN3: 'JLPT N3', lvBusiness: 'ビジネス', turns: '返事 {n} 回', best: '最高 {p}%', notYet: '未挑戦',
      start: 'シーンを始める', furi: 'ふりがな', ro: 'ローマ字', en: '英語', auto: '読み上げ', rate: '速さ',
      replay: 'もう一度聞く', listen: 'この返事を聞く', next: '次へ →', retry: '別の返事を選ぶ',
      gGood: '自然', gOk: '惜しい', gCasual: 'くだけすぎ', gRude: '失礼',
      mic: '声で答える', micStop: '聞いています…（クリックで停止）', heard: '聞き取り：「{t}」', matched: '一番近い返事：{n}',
      noMatch: '近い返事が見つかりませんでした。もう一度話すか、選んでください。', micErr: 'ここでは音声入力を使えません（マイクがブロックされているか、このページでは対応していません）。',
      micNone: '声が聞き取れませんでした。もう一度どうぞ。',
      noVoice: 'このブラウザは読み上げに対応していないため、文字だけで表示します。',
      noJaVoice: 'この端末に日本語の音声が見つかりません。別の音声で読み上げられる場合があります。システムの音声設定で日本語の音声を追加できます。',
      keys: 'キー：1〜4 で返事を選ぶ · R で最後のせりふをもう一度',
      sumT: 'シーン完了', score: '{b} 点中 {a} 点', pct: '{p}%',
      r90: '自然でスムーズです。実際の場面でもうまく話せるでしょう。',
      r70: 'よくできました。もう少し丁寧に、または自然にできる返事がいくつかあります。',
      r40: 'もう少しです。下の解説を読んで、もう一度挑戦しましょう。',
      r0: '練習を続けましょう。下の解説に、代わりに言うべきことが書いてあります。',
      review: 'あなたの返事', said: 'あなたの返事', play: 'このシーンをもう一度', other: 'ほかのシーンを選ぶ',
      empty: 'シーンを読み込めませんでした。', setting: '場面', settingC: '場面：', tools: '表示と音声', speaking: '{who}',
      firstTry: '点数になるのは、各ターンの最初の返事だけです。', points: '{n} 点', point1: '1 点'
    }
  };
  function t(k, vars) {
    var s = W[ja ? 'ja' : 'en'][k] || W.en[k] || k;
    return vars ? s.replace(/\{(\w+)\}/g, function (m, n) { return vars[n] != null ? vars[n] : m; }) : s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function L(o) { return o ? (ja && o.ja ? o.ja : o.en) : ''; }

  /* The recurring cast (scripts/jlpt-original-brief.md) and the client, all fictional. */
  var CAST = {
    rina: { ja: 'リナ', en: 'Rina', role: { en: 'Engineer, Sakura Systems', ja: 'サクラシステムズのエンジニア' }, pitch: 1.15, c: 1 },
    tanaka: { ja: '田中{たなか}さん', en: 'Tanaka-san', role: { en: 'Team lead, Sakura Systems', ja: 'サクラシステムズのチームリーダー' }, pitch: 0.85, c: 2 },
    kimura: { ja: '木村{きむら}さん', en: 'Kimura-san', role: { en: 'Designer, Sakura Systems', ja: 'サクラシステムズのデザイナー' }, pitch: 1.05, c: 3 },
    mai: { ja: 'マイ', en: 'Mai', role: { en: 'Share-house friend', ja: 'シェアハウスの友達' }, pitch: 1.25, c: 4 },
    hara: { ja: '原{はら}さん', en: 'Hara-san', role: { en: 'Share-house owner', ja: 'シェアハウスのオーナー' }, pitch: 0.9, c: 5 },
    mori: { ja: '森{もり}さん', en: 'Mori-san', role: { en: 'Client, Aoba Trading', ja: '青葉物産（取引先）' }, pitch: 0.95, c: 6 }
  };

  /* ---------- storage ---------- */
  var store = (function () {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  })();
  store.p = store.p || {};
  store.best = store.best || {};
  var P = store.p;
  if (P.furi == null) P.furi = true;
  if (P.ro == null) P.ro = false;
  if (P.en == null) P.en = true;
  if (P.auto == null) P.auto = true;
  if (!(P.rate >= 0.5 && P.rate <= 1.5)) P.rate = 0.9;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* storage off */ } }

  /* ---------- Japanese text: furigana, plain and reading forms ---------- */
  var FURI = /([0-9０-９一-龯々〆ヵヶ]+)\{([^}]+)\}/g;
  function ruby(s) {
    var out = '', at = 0, m;
    FURI.lastIndex = 0;
    while ((m = FURI.exec(s))) {
      out += esc(s.slice(at, m.index)) + '<ruby>' + esc(m[1]) + '<rp>(</rp><rt>' + esc(m[2]) + '</rt><rp>)</rp></ruby>';
      at = FURI.lastIndex;
    }
    return out + esc(s.slice(at));
  }
  function plain(s) { return String(s).replace(FURI, '$1'); }
  function reading(s) { return String(s).replace(FURI, '$2'); }
  /* what the voice reads: no stage directions in （…） */
  function spoken(s) { return plain(s).replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, ''); }

  /* ---------- speech out ---------- */
  var synth = window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null;
  var voice = null, voicesChecked = false;
  function pickVoice() {
    if (!synth) return;
    var vs = synth.getVoices() || [];
    if (!vs.length) return;
    voicesChecked = true;
    var jv = vs.filter(function (v) { return /^ja([-_]|$)/i.test(v.lang); });
    voice = jv.filter(function (v) { return v.localService; })[0] || jv[0] || null;
    var note = document.getElementById('cv-voice-note');
    if (note) note.hidden = !!voice;
  }
  if (synth) {
    pickVoice();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice);
    else synth.onvoiceschanged = pickVoice;
  }
  function speak(text, who) {
    if (!synth) return;
    try {
      synth.cancel();
      var u = new SpeechSynthesisUtterance(spoken(text));
      u.lang = 'ja-JP';
      if (voice) u.voice = voice;
      u.rate = P.rate;
      u.pitch = (CAST[who] && CAST[who].pitch) || 1;
      synth.speak(u);
    } catch (e) { /* speech not available */ }
  }
  function stopSpeech() { if (synth) try { synth.cancel(); } catch (e) { /* ignore */ } }

  /* ---------- speech in (optional) ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var rec = null;
  function normJa(s) {
    return String(s || '').normalize('NFKC').toLowerCase()
      .replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); })
      .replace(/[\s、。，．,.!！?？「」『』（）()…・〜~ー-]/g, '');
  }
  function grams(s) {
    var g = {};
    for (var i = 0; i < s.length - 1; i++) { var k = s.substr(i, 2); g[k] = (g[k] || 0) + 1; }
    return g;
  }
  function dice(a, b) {
    if (!a || !b) return 0;
    if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
    var ga = grams(a), gb = grams(b), n = 0, na = a.length - 1, nb = b.length - 1;
    for (var k in ga) if (gb[k]) n += Math.min(ga[k], gb[k]);
    return 2 * n / (na + nb);
  }
  /* loose match of what was heard against each reply: surface form or reading, whichever is closer */
  function bestMatch(alts, choices) {
    var best = { i: -1, s: 0, heard: alts[0] || '' };
    alts.forEach(function (h) {
      var nh = normJa(h);
      choices.forEach(function (c, i) {
        var s = Math.max(dice(nh, normJa(plain(c.ja))), dice(nh, normJa(reading(c.ja))));
        if (s > best.s) best = { i: i, s: s, heard: h };
      });
    });
    return best;
  }

  /* ---------- scenes ---------- */
  var SCENES = (window.RK_CONV || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  var byId = {};
  SCENES.forEach(function (s) { byId[s.id] = s; });

  function who(k) { return CAST[k] || { ja: k, en: k, role: { en: '', ja: '' }, c: 0 }; }
  function lvLabel(s) { return s.level === 'N3' ? t('lvN3') : t('lvBusiness'); }
  function decisionsIn(s) { return Object.keys(s.nodes).filter(function (k) { return s.nodes[k].choices; }).length; }
  function gradeLabel(g) { return t({ good: 'gGood', ok: 'gOk', casual: 'gCasual', rude: 'gRude' }[g] || 'gOk'); }

  function prefsClass() {
    app.classList.toggle('cv-no-furi', !P.furi);
    app.classList.toggle('cv-no-ro', !P.ro);
    app.classList.toggle('cv-no-en', !P.en);
  }

  /* ---------- list view ---------- */
  function scenesHeading(show) { var sec = document.getElementById('cv-sec'); if (sec) sec.hidden = !show; }

  function listView() {
    stopSpeech();
    state = null;
    scenesHeading(true);
    if (!SCENES.length) { app.innerHTML = '<p class="ft-empty">' + esc(t('empty')) + '</p>'; return; }
    var h = '<ul class="cv-list" role="list">';
    SCENES.forEach(function (s) {
      var b = store.best[s.id];
      h += '<li><a class="rk-card cv-scene" href="#' + esc(s.id) + '">' +
        '<span class="cv-lv cv-lv-' + (s.level === 'N3' ? 'n3' : 'biz') + '">' + esc(lvLabel(s)) + '</span>' +
        '<b class="cv-scene-t">' + esc(L(s.title)) + '</b>' +
        '<span class="cv-scene-d">' + esc(L(s.setting)) + '</span>' +
        '<small class="cv-scene-m">' + esc(t('turns', { n: decisionsIn(s) })) + ' · ' +
        (b ? '<span class="cv-best">' + esc(t('best', { p: b.p })) + '</span>' : esc(t('notYet'))) + '</small></a></li>';
    });
    app.innerHTML = h + '</ul>';
  }

  /* ---------- player ---------- */
  var state = null;   /* { s, node, log: [], decisions: [], tried: {}, last: {text, who}, phase } */

  function toolbar() {
    function chip(k, on) {
      return '<button type="button" class="ft-chip cv-tog" data-pref="' + k + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(t(k)) + '</button>';
    }
    var h = '<div class="cv-tools" role="group" aria-label="' + esc(t('tools')) + '">' +
      chip('furi', P.furi) + chip('ro', P.ro) + chip('en', P.en);
    if (synth) {
      h += chip('auto', P.auto) +
        '<label class="cv-rate"><span>' + esc(t('rate')) + '</span> <input type="range" id="cv-rate" min="0.5" max="1.3" step="0.1" value="' + P.rate + '"> <output id="cv-rate-v" for="cv-rate">' + P.rate.toFixed(1) + '×</output></label>';
    }
    return h + '</div>';
  }

  function startScene(s) {
    stopSpeech();
    state = { s: s, log: [], decisions: [], tried: {}, last: null, phase: 'line' };
    scenesHeading(false);
    var h = '<div class="cv-player">' +
      '<p class="cv-back"><a href="#">' + esc(t('all')) + '</a></p>' +
      '<header class="cv-head"><span class="cv-lv cv-lv-' + (s.level === 'N3' ? 'n3' : 'biz') + '">' + esc(lvLabel(s)) + '</span>' +
      '<h2 id="cv-title" tabindex="-1">' + esc(L(s.title)) + '</h2>' +
      '<p class="cv-setting"><b>' + esc(t('settingC')) + '</b> ' + esc(L(s.setting)) + '</p></header>' +
      toolbar() +
      (synth ? '<p class="cv-note" id="cv-voice-note"' + (voice || !voicesChecked ? ' hidden' : '') + '>' + esc(t('noJaVoice')) + '</p>'
             : '<p class="cv-note">' + esc(t('noVoice')) + '</p>') +
      '<ol class="cv-log" id="cv-log" aria-live="polite" aria-relevant="additions"></ol>' +
      '<div class="cv-act" id="cv-act"></div>' +
      '<p class="cv-keys ft-muted">' + esc(t('keys')) + ' · ' + esc(t('firstTry')) + '</p>' +
      '</div>';
    app.innerHTML = h;
    prefsClass();
    var title = document.getElementById('cv-title');
    if (title) title.focus();
    showNode(s.start);
  }

  function lineHtml(text, ro, en, k, mine) {
    var c = who(k);
    return '<li class="cv-line' + (mine ? ' cv-mine' : '') + '">' +
      '<span class="cv-av cv-c' + c.c + '" aria-hidden="true">' + esc(plain(c.ja).charAt(0)) + '</span>' +
      '<div class="cv-bub">' +
      '<span class="cv-who">' + (mine ? esc(t('you')) + ' · ' : '') + '<span lang="ja">' + ruby(c.ja) + '</span>' +
      (ja ? '' : ' <small>' + esc(c.en) + '</small>') + '</span>' +
      '<p class="cv-ja" lang="ja">' + ruby(text) + '</p>' +
      '<p class="cv-ro" lang="ja-Latn">' + esc(ro) + '</p>' +
      '<p class="cv-en" lang="en">' + esc(en) + '</p>' +
      (synth ? '<button type="button" class="cv-say" data-say="' + esc(text) + '" data-who="' + esc(k) + '" aria-label="' + esc(t('replay')) + '" title="' + esc(t('replay')) + '">' + SPK + '</button>' : '') +
      '</div></li>';
  }
  var SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>';
  var MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11h-2z"/></svg>';

  function addLine(html) {
    var log = document.getElementById('cv-log');
    if (!log) return null;
    log.insertAdjacentHTML('beforeend', html);
    var li = log.lastElementChild;
    if (li && li.scrollIntoView) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return li;
  }

  function showNode(id) {
    var s = state.s, n = s.nodes[id];
    if (!n) return finish();
    state.node = id;
    addLine(lineHtml(n.ja, n.ro, n.en, n.who, false));
    state.last = { text: n.ja, who: n.who };
    if (P.auto) speak(n.ja, n.who);
    if (n.choices) renderChoices(n);
    else if (n.end) finish(n);
    else renderNext(n.next);
  }

  function renderNext(next) {
    var act = document.getElementById('cv-act');
    act.innerHTML = '<div class="ft-btns"><button type="button" class="rk-btn-p" id="cv-next">' + esc(t('next')) + '</button></div>';
    state.phase = 'next';
    var b = document.getElementById('cv-next');
    b.onclick = function () { showNode(next); };
    b.focus({ preventScroll: true });
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }

  function renderChoices(n) {
    var act = document.getElementById('cv-act');
    if (!state.order || state.order.node !== state.node) {
      state.order = { node: state.node, idx: shuffle(n.choices.map(function (c, i) { return i; })) };
    }
    var idx = state.order.idx;
    var h = '<h3 class="cv-act-h">' + esc(t('yourReply')) + '</h3><ol class="cv-choices" role="list">';
    idx.forEach(function (ci, k) {
      var c = n.choices[ci];
      h += '<li class="cv-ch-row"><button type="button" class="cv-ch" data-c="' + ci + '">' +
        '<span class="cv-num" aria-hidden="true">' + (k + 1) + '</span><span class="cv-ch-body">' +
        '<span class="cv-ja" lang="ja">' + ruby(c.ja) + '</span>' +
        '<span class="cv-ro" lang="ja-Latn">' + esc(c.ro) + '</span>' +
        '<span class="cv-en" lang="en">' + esc(c.en) + '</span></span></button>' +
        (synth ? '<button type="button" class="cv-say cv-say-ch" data-say="' + esc(c.ja) + '" data-who="' + esc(state.s.you) + '" aria-label="' + esc(t('listen') + ' ' + (k + 1)) + '" title="' + esc(t('listen')) + '">' + SPK + '</button>' : '') +
        '</li>';
    });
    h += '</ol>';
    if (SR) {
      h += '<div class="cv-mic-row"><button type="button" class="rk-btn-g cv-mic" id="cv-mic" aria-pressed="false">' + MIC + '<span>' + esc(t('mic')) + '</span></button>' +
        '<span class="cv-mic-st" id="cv-mic-st" role="status"></span></div>';
    }
    act.innerHTML = h;
    state.phase = 'choose';
    var first = act.querySelector('.cv-ch');
    if (first) first.focus({ preventScroll: true });
  }

  function choose(ci) {
    if (!state || state.phase !== 'choose') return;
    stopMic();
    var n = state.s.nodes[state.node], c = n.choices[ci];
    if (!c) return;
    var turnKey = state.node + '#' + state.log.length;
    if (!state.tried[turnKey]) {
      state.tried[turnKey] = true;
      state.decisions.push({ node: state.node, c: ci });
    }
    var li = addLine(lineHtml(c.ja, c.ro, c.en, state.s.you, true));
    if (li) li.classList.add('cv-g-' + c.g);
    state.last = { text: c.ja, who: state.s.you };
    if (P.auto) speak(c.ja, state.s.you);
    var act = document.getElementById('cv-act');
    act.innerHTML = '<div class="cv-fb cv-fb-' + c.g + '" role="status">' +
      '<span class="cv-grade cv-grade-' + c.g + '">' + esc(gradeLabel(c.g)) + '</span>' +
      '<p>' + esc(L(c.why)) + '</p></div>' +
      '<div class="ft-btns"><button type="button" class="rk-btn-p" id="cv-go">' + esc(t('next')) + '</button>' +
      (c.g !== 'good' ? '<button type="button" class="rk-btn-g" id="cv-retry">' + esc(t('retry')) + '</button>' : '') + '</div>';
    state.phase = 'feedback';
    var go = document.getElementById('cv-go');
    go.onclick = function () { state.log.push(state.node); state.order = null; showNode(c.next); };
    var rt = document.getElementById('cv-retry');
    if (rt) rt.onclick = function () {
      if (li && li.parentNode) li.parentNode.removeChild(li);
      stopSpeech();
      renderChoices(n);
    };
    go.focus({ preventScroll: true });
  }

  function finish(endNode) {
    var s = state.s;
    var got = 0, max = 0;
    state.decisions.forEach(function (d) {
      var c = s.nodes[d.node].choices[d.c];
      got += POINTS[c.g] || 0;
      max += 2;
    });
    var p = max ? Math.round(100 * got / max) : 0;
    var prev = store.best[s.id];
    if (!prev || p >= prev.p) store.best[s.id] = { p: p, at: Date.now() };
    save();
    if (RK.log) RK.log('q');
    var msg = p >= 90 ? 'r90' : p >= 70 ? 'r70' : p >= 40 ? 'r40' : 'r0';
    var h = '<section class="rk-card cv-sum" aria-labelledby="cv-sum-h">' +
      '<h3 id="cv-sum-h" tabindex="-1">' + esc(t('sumT')) + '</h3>' +
      '<div class="cv-score"><b>' + esc(t('pct', { p: p })) + '</b><span>' + esc(t('score', { a: got, b: max })) + '</span></div>' +
      '<div class="ft-bar" aria-hidden="true"><i style="width:' + p + '%"></i></div>' +
      '<p class="cv-msg">' + esc(t(msg)) + '</p>' +
      '<h4>' + esc(t('review')) + '</h4><ol class="cv-rev">';
    state.decisions.forEach(function (d) {
      var nd = s.nodes[d.node], c = nd.choices[d.c], pts = POINTS[c.g] || 0;
      h += '<li class="cv-rev-i"><p class="cv-rev-q"><span lang="ja">' + ruby(who(nd.who).ja) + '</span>：<span lang="ja">' + ruby(nd.ja) + '</span></p>' +
        '<p class="cv-rev-a"><span class="cv-grade cv-grade-' + c.g + '">' + esc(gradeLabel(c.g)) + '</span> ' +
        '<small>' + esc(pts === 1 ? t('point1') : t('points', { n: pts })) + '</small> ' +
        '<span lang="ja">' + ruby(c.ja) + '</span></p>' +
        '<p class="cv-en cv-rev-en" lang="en">' + esc(c.en) + '</p>' +
        '<p class="cv-rev-why">' + esc(L(c.why)) + '</p>';
      if (c.g !== 'good') {
        var g = nd.choices.filter(function (x) { return x.g === 'good'; })[0];
        if (g) h += '<p class="cv-rev-better"><span class="cv-grade cv-grade-good">' + esc(gradeLabel('good')) + '</span> <span lang="ja">' + ruby(g.ja) + '</span></p>';
      }
      h += '</li>';
    });
    h += '</ol><div class="ft-btns"><button type="button" class="rk-btn-p" id="cv-again">' + esc(t('play')) + '</button>' +
      '<a class="rk-btn-g" href="#">' + esc(t('other')) + '</a></div></section>';
    var act = document.getElementById('cv-act');
    act.innerHTML = h;
    state.phase = 'done';
    document.getElementById('cv-again').onclick = function () { startScene(s); };
    var sh = document.getElementById('cv-sum-h');
    if (sh) sh.focus({ preventScroll: false });
  }

  /* ---------- microphone ---------- */
  function stopMic() {
    if (rec) { try { rec.abort(); } catch (e) { /* ignore */ } rec = null; }
    var b = document.getElementById('cv-mic');
    if (b) { b.setAttribute('aria-pressed', 'false'); b.lastChild.textContent = t('mic'); }
  }
  function micStatus(s) { var el = document.getElementById('cv-mic-st'); if (el) el.textContent = s; }
  function startMic() {
    if (!SR || !state || state.phase !== 'choose') return;
    if (rec) { stopMic(); return; }
    stopSpeech();
    var n = state.s.nodes[state.node];
    var r;
    try { r = new SR(); } catch (e) { micStatus(t('micErr')); return; }
    rec = r;
    r.lang = 'ja-JP';
    r.interimResults = false;
    r.maxAlternatives = 3;
    var b = document.getElementById('cv-mic');
    b.setAttribute('aria-pressed', 'true');
    b.lastChild.textContent = t('micStop');
    micStatus('');
    var got = false;
    r.onresult = function (e) {
      got = true;
      var res = e.results[0], alts = [];
      for (var i = 0; i < res.length; i++) alts.push(res[i].transcript);
      var m = bestMatch(alts, n.choices);
      var shown = state.order.idx.indexOf(m.i) + 1;
      if (m.i >= 0 && m.s >= 0.45) {
        micStatus(t('heard', { t: m.heard }) + ' · ' + t('matched', { n: shown }));
        var ci = m.i;
        setTimeout(function () { choose(ci); var st = document.getElementById('cv-act'); if (st) st.insertAdjacentHTML('afterbegin', '<p class="cv-heard">' + esc(t('heard', { t: m.heard })) + '</p>'); }, 350);
      } else {
        micStatus(t('heard', { t: m.heard }) + ' · ' + t('noMatch'));
      }
    };
    r.onerror = function (e) {
      micStatus(e && (e.error === 'no-speech') ? t('micNone') : t('micErr'));
    };
    r.onend = function () {
      if (rec === r) rec = null;
      var bb = document.getElementById('cv-mic');
      if (bb) { bb.setAttribute('aria-pressed', 'false'); bb.lastChild.textContent = t('mic'); }
      if (!got && !document.getElementById('cv-mic-st').textContent) micStatus(t('micNone'));
    };
    try { r.start(); } catch (e) { rec = null; micStatus(t('micErr')); }
  }

  /* ---------- events ---------- */
  app.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('button') : null;
    if (!el || !app.contains(el)) return;
    if (el.classList.contains('cv-say')) { speak(el.getAttribute('data-say'), el.getAttribute('data-who')); return; }
    if (el.classList.contains('cv-ch')) { choose(+el.getAttribute('data-c')); return; }
    if (el.id === 'cv-mic') { startMic(); return; }
    var pref = el.getAttribute('data-pref');
    if (pref) {
      P[pref] = !P[pref];
      el.setAttribute('aria-pressed', P[pref] ? 'true' : 'false');
      if (pref === 'auto' && !P.auto) stopSpeech();
      prefsClass();
      save();
    }
  });
  app.addEventListener('input', function (e) {
    if (e.target.id !== 'cv-rate') return;
    P.rate = Math.round(parseFloat(e.target.value) * 10) / 10;
    var o = document.getElementById('cv-rate-v');
    if (o) o.textContent = P.rate.toFixed(1) + '×';
    save();
  });
  app.addEventListener('change', function (e) {
    if (e.target.id === 'cv-rate' && state && state.last) speak(state.last.text, state.last.who);
  });
  document.addEventListener('keydown', function (e) {
    if (!state || e.ctrlKey || e.metaKey || e.altKey) return;
    var tg = e.target, tn = tg && tg.tagName;
    if (tn === 'INPUT' || tn === 'TEXTAREA' || tn === 'SELECT' || (tg && tg.isContentEditable)) return;
    if (state.phase === 'choose' && /^[1-4]$/.test(e.key)) {
      var ci = state.order && state.order.idx[+e.key - 1];
      if (ci != null) { e.preventDefault(); choose(ci); }
    } else if ((e.key === 'r' || e.key === 'R') && state.last) {
      e.preventDefault();
      speak(state.last.text, state.last.who);
    }
  });

  function route() {
    var id = decodeURIComponent((location.hash || '').slice(1));
    if (id && byId[id]) startScene(byId[id]);
    else {
      listView();
      /* back from a scene: put the focus at the top of the list */
      var h = document.getElementById('cv-scenes-h');
      if (h && route.ran) h.focus();
    }
    route.ran = true;
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('pagehide', stopSpeech);
  route();
})();
