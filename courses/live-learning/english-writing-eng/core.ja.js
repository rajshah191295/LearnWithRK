/* English Writing for Engineers track: Foundations lessons (level 'core'): writing for a busy reader,
 * plain words and short sentences, commit messages.
 * This file also holds the small scene engine used by all four level files (window.EWR):
 * a lesson lists its stage items and, per step, only what changes (on / off / text / cls / tone / pos / css).
 * The engine adds up those changes, so every step paints its FULL end state: a deep link or a jump lands
 * on the same picture as playback.
 * The right-hand panel is a NOTES panel (lang: 'notes'); `line` numbers are 0-indexed notes lines.
 * Example messages on stage are English on purpose (they are what the learner studies) and stay English
 * in the Japanese page. Every number on stage is computed from the example text, with a check that throws.
 * All people, companies and figures are fictional examples. Every class and id starts with ewr- (CSS: core.css). */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var split = function (s) { return String(s || '').split(/\s+/).filter(Boolean); };
  var each = function (o, fn) { Object.keys(o || {}).forEach(function (k) { fn(k, o[k]); }); };

  /* ---------- the engine ---------- */
  function scene(sp) {
    var ids = split(sp.ids);
    var vis = {}, text = {}, cls = {}, tone = {}, pos = {}, css = {};
    var evText = {}, evCls = {}, evTone = {}, evPos = {}, evCss = {};
    var nLines = sp.notes.length;
    var snaps = sp.steps.map(function (st) {
      if (st.only !== undefined) { vis = {}; split(st.only).forEach(function (k) { vis[k] = 1; }); }
      split(st.on).forEach(function (k) { vis[k] = 1; });
      split(st.off).forEach(function (k) { delete vis[k]; });
      each(st.text, function (k, v) { text[k] = v; evText[k] = 1; });
      each(st.cls, function (k, v) { cls[k] = v; evCls[k] = evCls[k] || {}; split(v).forEach(function (c) { evCls[k][c] = 1; }); });
      each(st.tone, function (k, v) { tone[k] = v; evTone[k] = 1; });
      each(st.pos, function (k, v) { pos[k] = v; evPos[k] = 1; });
      each(st.css, function (k, v) { css[k] = css[k] || {}; evCss[k] = evCss[k] || {}; each(v, function (p, x) { css[k][p] = x; evCss[k][p] = 1; }); });
      [].concat(st.line || []).forEach(function (l) { if (l >= nLines) throw new Error('english-writing-eng ' + sp.id + ': note line out of range'); });
      split(st.on).concat(split(st.only)).forEach(function (k) { if (ids.indexOf(k) < 0) throw new Error('english-writing-eng ' + sp.id + ': unknown id ' + k); });
      return {
        vis: Object.assign({}, vis), text: Object.assign({}, text), cls: Object.assign({}, cls), tone: Object.assign({}, tone),
        pos: Object.assign({}, pos), css: JSON.parse(JSON.stringify(css))
      };
    });
    var apply = function (a, s) {
      var off = ids.filter(function (k) { return !s.vis[k]; }), on = ids.filter(function (k) { return s.vis[k]; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
      Object.keys(evText).forEach(function (k) {
        var e = a.el(k); if (!e) return;
        if (e.getAttribute('data-b0') === null) e.setAttribute('data-b0', e.innerHTML);
        var v = s.text[k] !== undefined ? s.text[k] : e.getAttribute('data-b0');
        if (e.innerHTML !== v) a.text(k, v);
      });
      Object.keys(evTone).forEach(function (k) {
        var e = a.el(k); if (!e) return;
        if (e.getAttribute('data-t0') === null) e.setAttribute('data-t0', split(TONES).filter(function (t) { return e.classList.contains(t); })[0] || '');
        a.rm(k, TONES);
        var t = s.tone[k] !== undefined ? s.tone[k] : e.getAttribute('data-t0');
        if (t) a.add(k, t);
      });
      Object.keys(evCls).forEach(function (k) {
        a.rm(k, Object.keys(evCls[k]).join(' '));
        if (s.cls[k]) a.add(k, s.cls[k]);
      });
      Object.keys(evPos).forEach(function (k) {
        var e = a.el(k); if (!e) return;
        var p = s.pos[k] || [+e.getAttribute('data-x'), +e.getAttribute('data-y')];
        a.move(k, p[0], p[1]);
      });
      Object.keys(evCss).forEach(function (k) {
        Object.keys(evCss[k]).forEach(function (p) { a.css(k, p, s.css[k] && s.css[k][p] !== undefined ? s.css[k][p] : ''); });
      });
    };
    return {
      level: sp.level, id: sp.id, title: sp.title, pillar: sp.pillar, file: sp.file, tag: sp.tag,
      code: sp.notes.join('\n'), html: sp.html,
      steps: sp.steps.map(function (st, k) {
        return {
          line: st.line, say: st.say, wait: st.wait || 3600,
          run: function (a) {
            apply(a, snaps[k]);
            if (st.flash) a.flash(st.flash);
            if (st.send) a.send(st.send[0], st.send[1], st.send[2], st.send[3]);
          }
        };
      })
    };
  }

  /* ---------- stage pieces ---------- */
  /* a document / tool window with a title bar */
  var win = function (id, x, y, w, h, title, body, tone) {
    return I(id, x, y, '<div class="ewr-bar"><i></i><i></i><i></i><span id="' + id + '-t">' + title + '</span></div><div class="ewr-body">' + body + '</div>',
      { w: w, h: h, cls: 'ewr-win ' + (tone || 'gray') + ' hidden' });
  };
  /* lines inside a window: ids p0, p1, ... */
  var lines = function (p, arr, extra) {
    return arr.map(function (t, k) { return '<div class="ewr-ln ' + (extra || '') + '" id="' + p + k + '">' + t + '</div>'; }).join('');
  };
  var tag = function (id, x, y, html, tone, w) { return I(id, x, y, html, { w: w, cls: 'ewr-tag ' + (tone || 'gray') + ' hidden' }); };
  var card = function (id, x, y, w, head, body, tone, h) {
    return I(id, x, y, (head ? '<div class="hd">' + head + '</div>' : '') + body, { w: w, h: h, cls: 'card ' + (tone || 'gray') + ' hidden' });
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* a labelled bar; its fill width is set per step with css: { id + '-f': { width: '40%' } } */
  var meter = function (id, label, value, tone) {
    return '<div class="ewr-meter ' + (tone || 'gray') + '" id="' + id + '"><div class="ewr-mlab"><span>' + label + '</span><b id="' + id + '-v">' + value + '</b></div>' +
      '<div class="ewr-track"><div class="ewr-fill" id="' + id + '-f"></div></div></div>';
  };
  var words = function (s) { return split(String(s).replace(/<[^>]*>/g, ' ')).length; };
  var pct = function (v, max) { return Math.round(100 * v / max) + '%'; };
  var check = function (ok, id) { if (!ok) throw new Error('english-writing-eng ' + id + ': data drifted'); };

  window.EWR = { scene: scene, win: win, lines: lines, tag: tag, card: card, moral: moral, meter: meter, words: words, pct: pct, check: check };

  var S = [];

  /* ======================= 1. Write for a busy reader ======================= */
  var RB = [
    'Hi Kenta, yesterday I started looking into the checkout errors.',
    'First I checked the logs, then I talked to the payments team.',
    'After that I tried a few settings on staging.',
    'It seems the retry setting changed last week.',
    'Could you approve a rollback of the retry config today?'
  ];
  var RA = [
    'Kenta, could you approve a rollback of the checkout retry config today?',
    'Since last week’s change, 2.4% of payments fail on the first try.',
    'The rollback takes 10 minutes and I tested it on staging. Notes: TCK-2291.'
  ];
  var RB_W = words(RB.join(' ')), RA_W = words(RA.join(' '));
  var RB_ASK = RB.length - 1, RA_ASK = 0;   /* sentences before the ask */
  check(RB_W === 49 && RA_W === 37 && RB_ASK === 4, 'reader-first');
  var RMAX = 50;
  S.push(scene({
    level: 'core', id: 'ewr-reader-first', title: '忙しい読み手のために書く', pillar: '読み手', file: 'busy-reader.md',
    tag: '読み手は流し読みします。<b>結論を先に</b>: 最初の文に依頼か結論、次に理由、最後に詳細を書きます。',
    notes: [
      '# あなたの文章を読むのは誰?',
      'レビュアー、リーダー、別のタイムゾーンのチームメイト',
      '忙しく、会議の合間にスマホで読む',
      '多くの人は最初の 1〜2 行で判断する',
      '',
      '# 時系列の話は要点を隠す',
      'まず A、次に B、次に C…そして依頼は最後',
      '',
      '# 結論を先に(BLUF)',
      '1. 依頼または結論',
      '2. なぜ重要か、数字で',
      '3. 詳細、根拠、リンク',
      '',
      '# 送る前に確認',
      '- 読み手は 1 文読めば動ける?',
      '- 期限は 1 行目にある?',
      '- 経緯を知りたい人のための説明も残っている?'
    ],
    ids: 'ewr-c1-bw ewr-c1-cut ewr-c1-miss ewr-c1-bluf ewr-c1-aw ewr-c1-m ewr-c1-st ewr-c1-moral',
    html:
      EWR.win('ewr-c1-bw', 20, 16, 370, 250, '改善前 · 時系列',
        EWR.lines('ewr-c1-b', RB.slice(0, 2)) + '<div class="ewr-cut hidden" id="ewr-c1-cut"><span>多くの読み手はここで止まる</span></div>' +
        RB.slice(2).map(function (t, k) { return '<div class="ewr-ln" id="ewr-c1-b' + (k + 2) + '">' + t + '</div>'; }).join('')) +
      EWR.tag('ewr-c1-miss', 210, 236, '依頼は 5 文目', 'red', 170) +
      EWR.tag('ewr-c1-bluf', 300, 120, '<b>BLUF</b> · 結論を先に', 'purple', 200) +
      EWR.win('ewr-c1-aw', 410, 16, 370, 250, '改善後 · 結論が先', EWR.lines('ewr-c1-a', RA), 'green') +
      EWR.card('ewr-c1-m', 20, 278, 370, '',
        EWR.meter('ewr-c1-mw', '語数 · 改善前', RB_W, 'red') + EWR.meter('ewr-c1-mv', '語数 · 改善後', RA_W, 'green') +
        '<div class="ewr-small" id="ewr-c1-mk">依頼より前の文の数: <b>' + RB_ASK + '</b> → <b>' + RA_ASK + '</b></div>', 'gray') +
      EWR.card('ewr-c1-st', 410, 278, 370, '型',
        '<div class="ewr-flow"><span class="ewr-pc purple" id="ewr-c1-s0">1 · 依頼</span><em>→</em><span class="ewr-pc blue" id="ewr-c1-s1">2 · 理由</span><em>→</em><span class="ewr-pc gray" id="ewr-c1-s2">3 · 詳細</span></div>', 'purple') +
      EWR.moral('ewr-c1-moral', '読み手が知るべきこと・すべきことから始める'),
    steps: [
      { line: [0, 1, 2], say: '開発者がリーダーに報告します。メッセージは<b>起きた順番どおり</b>に話を進めています。', only: 'ewr-c1-bw', wait: 3400 },
      { line: [3], say: '忙しい読み手は最初の 1〜2 行を読んで判断します。<b>その下は読まれないかもしれません。</b>', on: 'ewr-c1-cut', cls: { 'ewr-c1-b0': 'ewr-hl', 'ewr-c1-b1': 'ewr-hl', 'ewr-c1-b2': 'ewr-dim', 'ewr-c1-b3': 'ewr-dim', 'ewr-c1-b4': 'ewr-dim' } },
      { line: [5, 6], say: 'Kenta がすべき唯一のこと、ロールバックの承認は<b>最後の文</b>にあります。線より下です。', on: 'ewr-c1-miss', cls: { 'ewr-c1-b0': '', 'ewr-c1-b1': '', 'ewr-c1-b4': 'ewr-bad' }, flash: 'ewr-c1-miss' },
      { line: [8], say: 'この直し方には名前があります: <b>結論を先に(BLUF)</b>。依頼か結論から始めます。', on: 'ewr-c1-bluf', flash: 'ewr-c1-bluf' },
      { line: [9], say: '書き直した文は依頼と期限から始まります: <b>今日ロールバックを承認してほしい</b>。', off: 'ewr-c1-bluf', on: 'ewr-c1-aw', cls: { 'ewr-c1-a0': 'ewr-ok', 'ewr-c1-a1': 'ewr-dim', 'ewr-c1-a2': 'ewr-dim' } },
      { line: [10, 11], say: '次に<b>理由</b>を数字で(決済の 2.4% が失敗)、そのあと詳細とチケットのリンクです。', cls: { 'ewr-c1-a1': 'ewr-hl', 'ewr-c1-a2': '' } },
      { line: [10], say: '同じ内容で、より短く: <b>' + RB_W + ' 語 → ' + RA_W + '語</b>。依頼は 5 文目から 1 文目に移りました。', on: 'ewr-c1-m', cls: { 'ewr-c1-a1': '' },
        css: { 'ewr-c1-mw-f': { width: EWR.pct(RB_W, RMAX) }, 'ewr-c1-mv-f': { width: EWR.pct(RA_W, RMAX) } } },
      { line: [9, 10, 11], say: 'メール、チャット、PR、チケットでも同じ型を使います: <b>依頼 → 理由 → 詳細</b>。', on: 'ewr-c1-st', flash: 'ewr-c1-st' },
      { line: [14, 15, 16], say: '送る前に自問します: <b>読み手は 1 文読めば動けるか?</b>', on: 'ewr-c1-moral' }
    ]
  }));

  /* ======================= 2. Plain words and short sentences ======================= */
  /* [wordy, plain] swaps used in the sentence; word counts are computed */
  var PW = [
    ['In order to', 'To'],
    ['at this point in time', 'now'],
    ['make a decision on', 'decide on'],
    ['due to the fact that', 'because'],
    ['is able to', 'can']
  ];
  var PW_SAVE = PW.map(function (p) { return words(p[0]) - words(p[1]); });
  var PW_BEFORE = 'In order to ship on Friday, we need to make a decision on the cache at this point in time, and we should pick Redis due to the fact that the team is able to run it.';
  var PW_AFTER = 'To ship on Friday, we need to decide on the cache now. We should pick Redis because the team can run it.';
  /* the sentence as a template: Pn = swap n (positions differ from the swap order) */
  var PW_TPL = 'P0 ship on Friday, we need to P2 the cache P1, and we should pick Redis P3 the team P4 run it.';
  var pwPlain = function () { return PW_TPL.replace(/P(\d)/g, function (m, d) { return PW[+d][0]; }); };
  var PW_B = words(PW_BEFORE), PW_A = words(PW_AFTER);
  var PW_TOTAL = PW_SAVE.reduce(function (s, v) { return s + v; }, 0);
  check(PW_B === 37 && PW_A === 22 && PW_TOTAL === 14 && PW_B - PW_TOTAL === 23, 'plain-words');
  check(pwPlain() === PW_BEFORE, 'plain-words');
  /* active vs passive */
  var PV = ['The config file was changed by someone.', 'Ana changed the config file in PR #482.'];
  /* running count shown on stage: after k swaps */
  var pwCount = function (k) { var c = PW_B; for (var j = 0; j < k; j++) c -= PW_SAVE[j]; return c; };
  /* the sentence, with swap k shown struck (state 1) or replaced (state 2) */
  var pwSent = function (done, striking) {
    var s = PW_TPL;
    return s.replace(/P(\d)/g, function (m, d) {
      d = +d;
      if (d < done) return '<b class="ewr-new">' + PW[d][1] + '</b>';
      if (d === striking) return '<span class="ewr-x">' + PW[d][0] + '</span> <b class="ewr-new">' + PW[d][1] + '</b>';
      return '<span class="ewr-wordy">' + PW[d][0] + '</span>';
    });
  };
  S.push(scene({
    level: 'core', id: 'ewr-plain-words', title: '平易な言葉と短い文', pillar: '明快さ', file: 'plain-words.md',
    tag: '<b>回りくどい言い回し</b>を平易な言葉に替え、<b>1 文に 1 つの考え</b>にし、<b>誰が何をしたか</b>を書きます(能動態)。',
    notes: [
      '# 平易な言葉が勝つ',
      '第二言語で読む人は 1 語ずつ読む',
      '短くよく使う語は誰にとっても速い',
      '',
      '# 回りくどい言い回しを替える',
      'in order to → to',
      'at this point in time → now',
      'make a decision on → decide on',
      'due to the fact that → because',
      'is able to → can',
      '',
      '# 1 文に 1 つの考え',
      '15〜20 語くらいを目安に。“and” で分ける',
      '',
      '# 能動態: 誰が何をしたか',
      '受動態: The file was changed(誰が?)',
      '能動態: Ana changed the file in PR #482',
      '行為者が重要でないなら受動態でもよい',
      '',
      '# まとめ',
      '働いていない語を削り、行為者を書く'
    ],
    ids: 'ewr-c2-w ewr-c2-cnt ewr-c2-sw ewr-c2-split ewr-c2-pv ewr-c2-moral',
    html:
      EWR.win('ewr-c2-w', 20, 16, 760, 136, 'message.txt', '<div class="ewr-ln ewr-big" id="ewr-c2-s">' + pwSent(0, -1) + '</div>', 'blue') +
      EWR.card('ewr-c2-cnt', 20, 166, 240, '語数',
        '<div class="ewr-num" id="ewr-c2-n">' + PW_B + '</div>' + EWR.meter('ewr-c2-mb', '最初の語数', PW_B, 'blue'), 'blue') +
      EWR.card('ewr-c2-sw', 276, 166, 504, '言い換え',
        PW.map(function (p, k) { return '<div class="ewr-sw" id="ewr-c2-r' + k + '"><span class="ewr-x0">' + p[0] + '</span><em>→</em><b>' + p[1] + '</b><small>−' + PW_SAVE[k] + '</small></div>'; }).join(''), 'gray') +
      EWR.win('ewr-c2-split', 20, 166, 760, 110, '1 文に 1 つの考え', '<div class="ewr-ln ewr-big ewr-ok">' + PW_AFTER + '</div>', 'green') +
      EWR.card('ewr-c2-pv', 20, 288, 760, '誰が何をした?',
        '<div class="ewr-ln ewr-bad" id="ewr-c2-p0"><span class="ewr-lbl">passive</span> ' + PV[0] + '</div>' +
        '<div class="ewr-ln ewr-ok" id="ewr-c2-p1"><span class="ewr-lbl">active</span> ' + PV[1] + '</div>', 'purple') +
      EWR.moral('ewr-c2-moral', '働いていない語を削り、行為者を書く'),
    steps: [
      { line: [0, 1, 2], say: 'キャッシュの決定についての長い 1 文です。<b>' + PW_B + ' 語</b>もあり、水増しの言葉だらけです。', only: 'ewr-c2-w ewr-c2-cnt', css: { 'ewr-c2-mb-f': { width: '100%' } } },
      { line: [4, 5], say: '<b>“In order to”</b> は “to” と同じ意味。何の働きもしない余分な 2 語です。', on: 'ewr-c2-sw', text: { 'ewr-c2-s': pwSent(0, 0), 'ewr-c2-n': pwCount(1) }, cls: { 'ewr-c2-r0': 'ewr-on' },
        css: { 'ewr-c2-mb-f': { width: EWR.pct(pwCount(1), PW_B) } } },
      { line: [6], say: '<b>“At this point in time”</b> はただの “now” です。', text: { 'ewr-c2-s': pwSent(1, 1), 'ewr-c2-n': pwCount(2) }, cls: { 'ewr-c2-r1': 'ewr-on' },
        css: { 'ewr-c2-mb-f': { width: EWR.pct(pwCount(2), PW_B) } } },
      { line: [7], say: '名詞に隠れた動詞: <b>“make a decision on”</b> → “decide on”。', text: { 'ewr-c2-s': pwSent(2, 2), 'ewr-c2-n': pwCount(3) }, cls: { 'ewr-c2-r2': 'ewr-on' },
        css: { 'ewr-c2-mb-f': { width: EWR.pct(pwCount(3), PW_B) } } },
      { line: [8, 9], say: '<b>“Due to the fact that”</b> → “because”、<b>“is able to”</b> → “can”。削った語数: ' + PW_TOTAL + ' 語。',
        text: { 'ewr-c2-s': pwSent(5, -1), 'ewr-c2-n': pwCount(5) }, cls: { 'ewr-c2-r3': 'ewr-on', 'ewr-c2-r4': 'ewr-on' },
        css: { 'ewr-c2-mb-f': { width: EWR.pct(pwCount(5), PW_B) } } },
      { line: [11, 12], say: 'まだ 1 文に 2 つの考えがあります。<b>“and” で分けて</b>、1 文に 1 つの考えにします。', off: 'ewr-c2-cnt ewr-c2-sw', on: 'ewr-c2-split', text: { 'ewr-c2-s': pwSent(5, -1) }, flash: 'ewr-c2-split' },
      { line: [11], say: '<b>' + PW_B + ' 語の 1 文</b>から<b>' + PW_A + ' 語の 2 文</b>へ。意味は同じです。', cls: { 'ewr-c2-s': 'ewr-dim' } },
      { line: [14, 15, 16], say: '受動態は行為者を隠します。<b>能動態</b>なら誰が何を、どこでしたかが分かります。', on: 'ewr-c2-pv', flash: 'ewr-c2-pv' },
      { line: [17, 19, 20], say: '行為者が重要でなければ受動態でも構いません。それ以外は<b>水増しを削り、行為者を書く</b>。', on: 'ewr-c2-moral' }
    ]
  }));

  /* ======================= 3. Commit messages that explain ======================= */
  var CM_BAD = ['fix', 'wip', 'Updated stuff', 'Fixed the bug where users could not log in when their password had special characters in it'];
  var CM_SUBJ = 'Escape special characters in login password check';
  var CM_BODY = [
    'Passwords with "&" or "%" failed the check',
    'because the value was URL-encoded twice',
    'before hashing. Decode once in the form',
    'handler and add tests for 12 special cases.',
    '',
    'Fixes: TCK-3107'
  ];
  var CM_LIM = 50, CM_WRAP = 72;
  check(CM_SUBJ.length <= CM_LIM && CM_BAD[3].length > CM_WRAP && CM_BODY.every(function (l) { return l.length <= CM_WRAP; }), 'commit-messages');
  var CM_SLEN = CM_SUBJ.length, CM_BLEN = CM_BAD[3].length;
  check(CM_SLEN === 49 && CM_BLEN === 91, 'commit-messages');
  S.push(scene({
    level: 'core', id: 'ewr-commit-messages', title: '説明するコミットメッセージ', pillar: 'コミット', file: 'commit-message.md',
    tag: '短い<b>命令形の件名</b>(50 文字程度)、空行、そして<b>理由を説明する本文</b>。',
    notes: [
      '# コミットメッセージが大事な理由',
      'git log や git blame は何年も読まれる',
      '“fix” や “wip” は未来の読み手に何も伝えない',
      '',
      '# 件名(subject)',
      '50 文字程度(よくある慣習)',
      '命令形: “Add”、“Fix”、“Remove”',
      'テスト: “If applied, this commit will …”',
      '末尾にピリオドを付けない',
      '',
      '# 空行、そして本文',
      '72 文字程度で折り返す',
      '変更した全行ではなく、理由と効果を説明する',
      'チケットをリンク: Fixes: TCK-3107',
      '',
      '# 任意のプレフィックス(Conventional Commits)',
      'fix: / feat: / docs: / refactor:',
      'チームのルールに従い、一貫させる'
    ],
    ids: 'ewr-c3-b0 ewr-c3-b1 ewr-c3-b2 ewr-c3-b3 ewr-c3-b4 ewr-c3-b5 ewr-c3-log ewr-c3-ed ewr-c3-rule ewr-c3-imp ewr-c3-body ewr-c3-cc ewr-c3-moral',
    html:
      EWR.win('ewr-c3-log', 20, 16, 360, 200, 'git log --oneline',
        CM_BAD.map(function (m, k) { return '<div class="ewr-ln ewr-mono" id="ewr-c3-l' + k + '"><span class="ewr-sha">' + ['a41f2c0', '9be07d1', '33c8e5a', 'd02a9f4'][k] + '</span> ' + m + '</div>'; }).join(''), 'gray') +
      EWR.win('ewr-c3-ed', 400, 16, 380, 250, 'COMMIT_EDITMSG',
        '<div class="ewr-ln ewr-mono" id="ewr-c3-subj">' + CM_BAD[3] + '</div>' +
        '<div class="ewr-ruler" id="ewr-c3-ru"><span id="ewr-c3-rl">' + CM_BLEN + ' / ' + CM_LIM + '</span></div>' +
        '<div class="ewr-ln ewr-mono ewr-blank" id="ewr-c3-gap">&nbsp;</div>' +
        CM_BODY.map(function (l, k) { return '<div class="ewr-ln ewr-mono ewr-tight hidden" id="ewr-c3-b' + k + '">' + (l || '&nbsp;') + '</div>'; }).join(''), 'blue') +
      EWR.tag('ewr-c3-rule', 20, 230, '件名 ≈ 50 文字 · 本文は ≈ 72 文字で折り返し', 'amber', 360) +
      EWR.card('ewr-c3-imp', 20, 272, 360, '命令形テスト',
        '<div class="ewr-small">If applied, this commit will …</div><div class="ewr-ln ewr-bad" id="ewr-c3-i0">✗ <i>Fixed</i> the bug…</div><div class="ewr-ln ewr-ok" id="ewr-c3-i1">✓ <i>Escape</i> special characters…</div>', 'purple') +
      EWR.card('ewr-c3-body', 400, 282, 380, '本文が答えること',
        '<div class="ewr-flow"><span class="ewr-pc red">何が壊れた</span><em>→</em><span class="ewr-pc amber">なぜ</span><em>→</em><span class="ewr-pc green">修正内容</span></div>', 'green') +
      EWR.tag('ewr-c3-cc', 20, 230, '任意: <b>fix:</b> Escape special characters…', 'gray', 360) +
      EWR.moral('ewr-c3-moral', '件名は「何を」、本文は「なぜ」'),
    steps: [
      { line: [0, 1, 2], say: 'よくある履歴: <b>“fix”、“wip”、“Updated stuff”</b>。1 年後には、何がなぜ変わったのか誰にも分かりません。', only: 'ewr-c3-log', cls: { 'ewr-c3-l0': 'ewr-bad', 'ewr-c3-l1': 'ewr-bad', 'ewr-c3-l2': 'ewr-bad' } },
      { line: [4, 5], say: '最後のものは情報が多いですが、件名が <b>' + CM_BLEN + ' 文字</b>もあります。ツールでは 50〜72 文字あたりで切られます。', on: 'ewr-c3-ed', cls: { 'ewr-c3-l3': 'ewr-hl', 'ewr-c3-subj': 'ewr-bad', 'ewr-c3-ru': 'ewr-over' }, css: { 'ewr-c3-ru': { '--v': '100%' } } },
      { line: [5], say: '<b>件名は 50 文字前後</b>に: 中心となる変更だけを書き、詳細は本文へ。', on: 'ewr-c3-rule', flash: 'ewr-c3-rule' },
      { line: [6, 7], say: '<b>命令形</b>で、指示のように書きます。件名は “If applied, this commit will …” の続きになるように。', on: 'ewr-c3-imp' },
      { line: [6, 8], say: '新しい件名: <b>' + CM_SLEN + ' 文字</b>。動詞で始まり、ピリオドなし。',
        text: { 'ewr-c3-subj': CM_SUBJ, 'ewr-c3-rl': CM_SLEN + ' / ' + CM_LIM }, cls: { 'ewr-c3-subj': 'ewr-ok', 'ewr-c3-ru': 'ewr-fit' }, css: { 'ewr-c3-ru': { '--v': EWR.pct(CM_SLEN, CM_LIM) } }, flash: 'ewr-c3-subj' },
      { line: [10, 11, 12], say: '<b>空行</b>のあと、72 文字程度で折り返した本文で、壊れた<b>理由</b>を説明します。',
        on: 'ewr-c3-b0 ewr-c3-b1 ewr-c3-b2 ewr-c3-b3', off: 'ewr-c3-rule', text: { 'ewr-c3-subj': CM_SUBJ, 'ewr-c3-rl': CM_SLEN + ' / ' + CM_LIM } },
      { line: [12], say: '本文は 3 つの問いに答えます: <b>何が壊れ、なぜで、修正は何をするか</b>。編集した行の一覧ではありません。', on: 'ewr-c3-body' },
      { line: [13], say: '最後に<b>チケットのリンク</b>を付け、次の読み手が議論を追えるようにします。', on: 'ewr-c3-b4 ewr-c3-b5', cls: { 'ewr-c3-b5': 'ewr-hl' } },
      { line: [15, 16, 17], say: '<b>fix:</b> や <b>feat:</b> のようなプレフィックスを付けるチームもあります(Conventional Commits)。チームのルールに従いましょう。', on: 'ewr-c3-cc', text: { 'ewr-c3-l3': '<span class="ewr-sha">d02a9f4</span> ' + CM_SUBJ }, cls: { 'ewr-c3-l3': 'ewr-ok', 'ewr-c3-b5': '' } },
      { line: [7, 12], say: '役割は 2 つ: <b>件名はコミットが何をするか</b>、<b>本文はなぜか</b>。', on: 'ewr-c3-moral' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ewr-reader-first': {
      facts: [
        ['BLUF', 'Bottom line up front: 依頼や結論を先に、経緯は後に'],
        ['逆ピラミッド', '最も重要な事実を先に置く、ニュース記事の書き方'],
        ['TL;DR', '“Too long; didn’t read”: 長い文章の冒頭に置く 1 行の要約'],
        ['依頼(Ask)', '読み手にしてほしいこと(期限付き)']
      ],
      pitfalls: [
        '挨拶と経緯(“Yesterday I started…”)から始め、最後に依頼する。',
        '期限を最後の行や添付ファイルに埋もれさせる。',
        '1 つのメッセージに依頼が 2 つ: 読み手は 1 つに答えてもう 1 つを忘れる。'
      ],
      uses: [
        'リーダーへのチャット: 依頼が先、背景は後。',
        '状況報告メール: 1 行目に “Done / At risk / Need decision”。',
        'PR、チケット、設計ドキュメントの要約段落。'
      ],
      interview: [
        { q: '忙しいマネージャーが動いてくれるメッセージの書き方は?', a: '最初の文に依頼と期限、次に数字を添えた理由を 1 行、最後に知りたい人向けの詳細やリンクを書きます。' },
        { q: 'BLUF とは背景を省くことですか?', a: 'いいえ。背景は残しますが結論の下に置きます。読み手は必要なことが分かった時点で読むのをやめられます。' }
      ]
    },
    'ewr-plain-words': {
      facts: [
        ['回りくどい言い回し', '1 語で済むことを数語で言うもの: “in order to” → “to”'],
        ['名詞化(Nominalisation)', '動詞を名詞にしたもの: “decide” の代わりに “make a decision”'],
        ['能動態', '主語が動作をする: “Ana changed the file”'],
        ['受動態', '主語が動作を受ける: “The file was changed”']
      ],
      pitfalls: [
        '長い単語のほうがプロらしいと思うこと: 読む速度が落ちるだけ。',
        '“and”、“so”、“which” でつないだ長い文。',
        '障害報告での受動態: 次に誰が動くべきかが隠れる。'
      ],
      uses: [
        'グローバルチームが読むドキュメント(多くの読み手にとって英語は第二言語)。',
        '1 語ごとにスペースを食うエラーメッセージや UI テキスト。',
        'リリースノートや顧客へのメール。'
      ],
      interview: [
        { q: '受動態が正しい選択になるのはいつ?', a: '行為者が不明か重要でないとき: “The data is encrypted at rest.” 誰かが動く必要があるときや功績を示すときは能動態にします。' },
        { q: '長い技術文を短くするには?', a: '水増しの言い回しを削り、名詞に隠れた動詞を戻し、“and” ごとに分けて 1 文 1 つの考えにします。' }
      ]
    },
    'ewr-commit-messages': {
      facts: [
        ['件名(Subject line)', '1 行目。git log --oneline、多くの Web UI、メールパッチで表示される'],
        ['50 / 72', 'よくある慣習: 件名は 50 文字程度、本文は 72 文字程度で折り返す'],
        ['命令形', '“Added” や “Adds” ではなく “Add retry limit”。git 自身のメッセージもこの形'],
        ['Conventional Commits', '任意の仕様: type(scope): subject、例 fix(login): …']
      ],
      pitfalls: [
        '効果(“Reject expired tokens”)ではなくコードを描写する(“change if statement”)。',
        '無関係な変更を 1 コミットに混ぜ、どの件名も合わなくなる。',
        'チケット番号だけで言葉がない: リンクは切れても、メッセージは残る。'
      ],
      uses: [
        'デバッグ中の git blame: その行がなぜあるのかをメッセージが説明する。',
        'コミットの件名から生成する変更履歴やリリースノート。',
        'コードレビュー: 明確なメッセージの小さなコミットはレビューが速い。'
      ],
      interview: [
        { q: '良いコミットメッセージとは?', a: 'コミットが何をするかを書いた短い命令形の件名、空行、そして理由と副作用を説明しチケットにリンクする本文です。' },
        { q: 'なぜ命令形なのですか?', a: 'コミットが実行する指示として読めるからです(“If applied, this commit will…”)。“Merge branch” のような git 自身が生成するメッセージとも揃います。' }
      ]
    }
  });
})();
