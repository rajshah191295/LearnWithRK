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
    level: 'core', id: 'ewr-reader-first', title: 'Write for a Busy Reader', pillar: 'Reader', file: 'busy-reader.md',
    tag: 'Readers skim. Put the <b>bottom line up front</b>: the ask or the conclusion in the first sentence, then the reason, then details.',
    notes: [
      '# Who reads your writing?',
      'A reviewer, a lead, a teammate in another time zone',
      'They are busy and read on a phone between meetings',
      'Many decide from the first line or two',
      '',
      '# Story order hides the point',
      'First I did A, then B, then C… and the ask comes last',
      '',
      '# Bottom line up front (BLUF)',
      '1. The ask or the conclusion',
      '2. Why it matters, with a number',
      '3. Details, evidence, links',
      '',
      '# Check before you send',
      '- Can the reader act after one sentence?',
      '- Is the deadline in the first line?',
      '- Is the story still there for those who want it?'
    ],
    ids: 'ewr-c1-bw ewr-c1-cut ewr-c1-miss ewr-c1-bluf ewr-c1-aw ewr-c1-m ewr-c1-st ewr-c1-moral',
    html:
      EWR.win('ewr-c1-bw', 20, 16, 370, 250, 'Before · story order',
        EWR.lines('ewr-c1-b', RB.slice(0, 2)) + '<div class="ewr-cut hidden" id="ewr-c1-cut"><span>Many readers stop here</span></div>' +
        RB.slice(2).map(function (t, k) { return '<div class="ewr-ln" id="ewr-c1-b' + (k + 2) + '">' + t + '</div>'; }).join('')) +
      EWR.tag('ewr-c1-miss', 210, 236, 'The ask is sentence 5', 'red', 170) +
      EWR.tag('ewr-c1-bluf', 300, 120, '<b>BLUF</b> · bottom line up front', 'purple', 200) +
      EWR.win('ewr-c1-aw', 410, 16, 370, 250, 'After · bottom line first', EWR.lines('ewr-c1-a', RA), 'green') +
      EWR.card('ewr-c1-m', 20, 278, 370, '',
        EWR.meter('ewr-c1-mw', 'Words · before', RB_W, 'red') + EWR.meter('ewr-c1-mv', 'Words · after', RA_W, 'green') +
        '<div class="ewr-small" id="ewr-c1-mk">Sentences before the ask: <b>' + RB_ASK + '</b> → <b>' + RA_ASK + '</b></div>', 'gray') +
      EWR.card('ewr-c1-st', 410, 278, 370, 'The shape',
        '<div class="ewr-flow"><span class="ewr-pc purple" id="ewr-c1-s0">1 · Ask</span><em>→</em><span class="ewr-pc blue" id="ewr-c1-s1">2 · Why</span><em>→</em><span class="ewr-pc gray" id="ewr-c1-s2">3 · Details</span></div>', 'purple') +
      EWR.moral('ewr-c1-moral', 'Lead with what the reader must know or do'),
    steps: [
      { line: [0, 1, 2], say: 'A developer reports to a lead. The message tells the story <b>in the order it happened</b>.', only: 'ewr-c1-bw', wait: 3400 },
      { line: [3], say: 'A busy reader reads the first line or two and decides. <b>Everything below may never be read.</b>', on: 'ewr-c1-cut', cls: { 'ewr-c1-b0': 'ewr-hl', 'ewr-c1-b1': 'ewr-hl', 'ewr-c1-b2': 'ewr-dim', 'ewr-c1-b3': 'ewr-dim', 'ewr-c1-b4': 'ewr-dim' } },
      { line: [5, 6], say: 'The one thing Kenta must do, approve a rollback, is the <b>last sentence</b>. It is below the line.', on: 'ewr-c1-miss', cls: { 'ewr-c1-b0': '', 'ewr-c1-b1': '', 'ewr-c1-b4': 'ewr-bad' }, flash: 'ewr-c1-miss' },
      { line: [8], say: 'The fix has a name: <b>bottom line up front</b>. Start with the ask or the conclusion.', on: 'ewr-c1-bluf', flash: 'ewr-c1-bluf' },
      { line: [9], say: 'The rewrite opens with the ask and the deadline: <b>approve a rollback today</b>.', off: 'ewr-c1-bluf', on: 'ewr-c1-aw', cls: { 'ewr-c1-a0': 'ewr-ok', 'ewr-c1-a1': 'ewr-dim', 'ewr-c1-a2': 'ewr-dim' } },
      { line: [10, 11], say: 'Then <b>why</b>, with a number (2.4% of payments fail), then the details and a ticket link.', cls: { 'ewr-c1-a1': 'ewr-hl', 'ewr-c1-a2': '' } },
      { line: [10], say: 'Same story, shorter: <b>' + RB_W + ' words → ' + RA_W + '</b>, and the ask moved from sentence 5 to sentence 1.', on: 'ewr-c1-m', cls: { 'ewr-c1-a1': '' },
        css: { 'ewr-c1-mw-f': { width: EWR.pct(RB_W, RMAX) }, 'ewr-c1-mv-f': { width: EWR.pct(RA_W, RMAX) } } },
      { line: [9, 10, 11], say: 'Use the same shape for email, chat, PRs and tickets: <b>Ask → Why → Details</b>.', on: 'ewr-c1-st', flash: 'ewr-c1-st' },
      { line: [14, 15, 16], say: 'Before you send, ask: <b>can the reader act after one sentence?</b>', on: 'ewr-c1-moral' }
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
    level: 'core', id: 'ewr-plain-words', title: 'Plain Words and Short Sentences', pillar: 'Clarity', file: 'plain-words.md',
    tag: 'Swap <b>wordy phrases</b> for plain words, keep <b>one idea per sentence</b>, and say <b>who did what</b> (active voice).',
    notes: [
      '# Plain words win',
      'Readers in a second language read every word',
      'Short common words are faster for everyone',
      '',
      '# Swap the wordy phrase',
      'in order to → to',
      'at this point in time → now',
      'make a decision on → decide on',
      'due to the fact that → because',
      'is able to → can',
      '',
      '# One idea per sentence',
      'Aim for about 15–20 words; split at “and”',
      '',
      '# Active voice: who did what',
      'Passive: The file was changed (by whom?)',
      'Active: Ana changed the file in PR #482',
      'Passive is fine when the actor does not matter',
      '',
      '# Takeaway',
      'Cut words that do no work; name the actor'
    ],
    ids: 'ewr-c2-w ewr-c2-cnt ewr-c2-sw ewr-c2-split ewr-c2-pv ewr-c2-moral',
    html:
      EWR.win('ewr-c2-w', 20, 16, 760, 136, 'message.txt', '<div class="ewr-ln ewr-big" id="ewr-c2-s">' + pwSent(0, -1) + '</div>', 'blue') +
      EWR.card('ewr-c2-cnt', 20, 166, 240, 'Word count',
        '<div class="ewr-num" id="ewr-c2-n">' + PW_B + '</div>' + EWR.meter('ewr-c2-mb', 'At the start', PW_B, 'blue'), 'blue') +
      EWR.card('ewr-c2-sw', 276, 166, 504, 'Swaps',
        PW.map(function (p, k) { return '<div class="ewr-sw" id="ewr-c2-r' + k + '"><span class="ewr-x0">' + p[0] + '</span><em>→</em><b>' + p[1] + '</b><small>−' + PW_SAVE[k] + '</small></div>'; }).join(''), 'gray') +
      EWR.win('ewr-c2-split', 20, 166, 760, 110, 'One idea per sentence', '<div class="ewr-ln ewr-big ewr-ok">' + PW_AFTER + '</div>', 'green') +
      EWR.card('ewr-c2-pv', 20, 288, 760, 'Who did what?',
        '<div class="ewr-ln ewr-bad" id="ewr-c2-p0"><span class="ewr-lbl">passive</span> ' + PV[0] + '</div>' +
        '<div class="ewr-ln ewr-ok" id="ewr-c2-p1"><span class="ewr-lbl">active</span> ' + PV[1] + '</div>', 'purple') +
      EWR.moral('ewr-c2-moral', 'Cut words that do no work, and name the actor'),
    steps: [
      { line: [0, 1, 2], say: 'One long sentence about a cache decision. It is <b>' + PW_B + ' words</b> and full of padding.', only: 'ewr-c2-w ewr-c2-cnt', css: { 'ewr-c2-mb-f': { width: '100%' } } },
      { line: [4, 5], say: '<b>“In order to”</b> means “to”. Two extra words that do no work.', on: 'ewr-c2-sw', text: { 'ewr-c2-s': pwSent(0, 0), 'ewr-c2-n': pwCount(1) }, cls: { 'ewr-c2-r0': 'ewr-on' },
        css: { 'ewr-c2-mb-f': { width: EWR.pct(pwCount(1), PW_B) } } },
      { line: [6], say: '<b>“At this point in time”</b> is just “now”.', text: { 'ewr-c2-s': pwSent(1, 1), 'ewr-c2-n': pwCount(2) }, cls: { 'ewr-c2-r1': 'ewr-on' },
        css: { 'ewr-c2-mb-f': { width: EWR.pct(pwCount(2), PW_B) } } },
      { line: [7], say: 'A noun hiding a verb: <b>“make a decision on”</b> → “decide on”.', text: { 'ewr-c2-s': pwSent(2, 2), 'ewr-c2-n': pwCount(3) }, cls: { 'ewr-c2-r2': 'ewr-on' },
        css: { 'ewr-c2-mb-f': { width: EWR.pct(pwCount(3), PW_B) } } },
      { line: [8, 9], say: '<b>“Due to the fact that”</b> → “because”, and <b>“is able to”</b> → “can”. Saved: ' + PW_TOTAL + ' words.',
        text: { 'ewr-c2-s': pwSent(5, -1), 'ewr-c2-n': pwCount(5) }, cls: { 'ewr-c2-r3': 'ewr-on', 'ewr-c2-r4': 'ewr-on' },
        css: { 'ewr-c2-mb-f': { width: EWR.pct(pwCount(5), PW_B) } } },
      { line: [11, 12], say: 'Still two ideas in one sentence. <b>Split at “and”</b>: one idea per sentence.', off: 'ewr-c2-cnt ewr-c2-sw', on: 'ewr-c2-split', text: { 'ewr-c2-s': pwSent(5, -1) }, flash: 'ewr-c2-split' },
      { line: [11], say: 'From <b>' + PW_B + ' words in one sentence</b> to <b>' + PW_A + ' words in two</b>. Same meaning.', cls: { 'ewr-c2-s': 'ewr-dim' } },
      { line: [14, 15, 16], say: 'Passive voice hides the actor. <b>Active voice</b> says who did what, and where.', on: 'ewr-c2-pv', flash: 'ewr-c2-pv' },
      { line: [17, 19, 20], say: 'Passive is fine when the actor does not matter. Otherwise: <b>cut padding, name the actor</b>.', on: 'ewr-c2-moral' }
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
    level: 'core', id: 'ewr-commit-messages', title: 'Commit Messages That Explain', pillar: 'Commits', file: 'commit-message.md',
    tag: 'A short <b>imperative subject</b> (about 50 characters), a blank line, then a <b>body that explains why</b>.',
    notes: [
      '# Why commit messages matter',
      'git log and git blame are read for years',
      '“fix” and “wip” tell the future reader nothing',
      '',
      '# The subject line',
      'About 50 characters (a common convention)',
      'Imperative mood: “Add”, “Fix”, “Remove”',
      'Test: “If applied, this commit will …”',
      'No period at the end',
      '',
      '# Blank line, then the body',
      'Wrap at about 72 characters',
      'Explain WHY and the effect, not every line changed',
      'Link the ticket: Fixes: TCK-3107',
      '',
      '# Optional prefix (Conventional Commits)',
      'fix: / feat: / docs: / refactor:',
      'Follow your team’s rule; be consistent'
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
      EWR.tag('ewr-c3-rule', 20, 230, 'Subject ≈ 50 chars · body wrapped at ≈ 72', 'amber', 360) +
      EWR.card('ewr-c3-imp', 20, 272, 360, 'Imperative test',
        '<div class="ewr-small">If applied, this commit will …</div><div class="ewr-ln ewr-bad" id="ewr-c3-i0">✗ <i>Fixed</i> the bug…</div><div class="ewr-ln ewr-ok" id="ewr-c3-i1">✓ <i>Escape</i> special characters…</div>', 'purple') +
      EWR.card('ewr-c3-body', 400, 282, 380, 'The body answers',
        '<div class="ewr-flow"><span class="ewr-pc red">What broke</span><em>→</em><span class="ewr-pc amber">Why</span><em>→</em><span class="ewr-pc green">The fix</span></div>', 'green') +
      EWR.tag('ewr-c3-cc', 20, 230, 'Optional: <b>fix:</b> Escape special characters…', 'gray', 360) +
      EWR.moral('ewr-c3-moral', 'Subject says what; body says why'),
    steps: [
      { line: [0, 1, 2], say: 'A real-looking history: <b>“fix”, “wip”, “Updated stuff”</b>. In a year, nobody will know what changed or why.', only: 'ewr-c3-log', cls: { 'ewr-c3-l0': 'ewr-bad', 'ewr-c3-l1': 'ewr-bad', 'ewr-c3-l2': 'ewr-bad' } },
      { line: [4, 5], say: 'The last one says more, but the subject is <b>' + CM_BLEN + ' characters</b>. Tools cut it off around 50–72.', on: 'ewr-c3-ed', cls: { 'ewr-c3-l3': 'ewr-hl', 'ewr-c3-subj': 'ewr-bad', 'ewr-c3-ru': 'ewr-over' }, css: { 'ewr-c3-ru': { '--v': '100%' } } },
      { line: [5], say: 'Keep the <b>subject near 50 characters</b>: the core change only. Details go to the body.', on: 'ewr-c3-rule', flash: 'ewr-c3-rule' },
      { line: [6, 7], say: 'Write it in the <b>imperative mood</b>, like a command: the subject completes “If applied, this commit will …”.', on: 'ewr-c3-imp' },
      { line: [6, 8], say: 'New subject: <b>' + CM_SLEN + ' characters</b>, starts with a verb, no period.',
        text: { 'ewr-c3-subj': CM_SUBJ, 'ewr-c3-rl': CM_SLEN + ' / ' + CM_LIM }, cls: { 'ewr-c3-subj': 'ewr-ok', 'ewr-c3-ru': 'ewr-fit' }, css: { 'ewr-c3-ru': { '--v': EWR.pct(CM_SLEN, CM_LIM) } }, flash: 'ewr-c3-subj' },
      { line: [10, 11, 12], say: 'A <b>blank line</b>, then a body wrapped at about 72 characters that explains <b>why</b> it broke.',
        on: 'ewr-c3-b0 ewr-c3-b1 ewr-c3-b2 ewr-c3-b3', off: 'ewr-c3-rule', text: { 'ewr-c3-subj': CM_SUBJ, 'ewr-c3-rl': CM_SLEN + ' / ' + CM_LIM } },
      { line: [12], say: 'The body answers three questions: <b>what broke, why, and what the fix does</b>. Not a list of every edited line.', on: 'ewr-c3-body' },
      { line: [13], say: 'End with the <b>ticket link</b>, so the next reader can find the discussion.', on: 'ewr-c3-b4 ewr-c3-b5', cls: { 'ewr-c3-b5': 'ewr-hl' } },
      { line: [15, 16, 17], say: 'Some teams add a prefix such as <b>fix:</b> or <b>feat:</b> (Conventional Commits). Follow your team’s rule.', on: 'ewr-c3-cc', text: { 'ewr-c3-l3': '<span class="ewr-sha">d02a9f4</span> ' + CM_SUBJ }, cls: { 'ewr-c3-l3': 'ewr-ok', 'ewr-c3-b5': '' } },
      { line: [7, 12], say: 'Two jobs: the <b>subject says what</b> the commit does, the <b>body says why</b>.', on: 'ewr-c3-moral' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ewr-reader-first': {
      facts: [
        ['BLUF', 'Bottom line up front: the ask or conclusion comes first, the story after'],
        ['Inverted pyramid', 'The news-writing habit of putting the most important facts first'],
        ['TL;DR', '“Too long; didn’t read”: a one-line summary at the top of a long text'],
        ['Ask', 'What you need the reader to do, with a deadline']
      ],
      pitfalls: [
        'Opening with a greeting and history (“Yesterday I started…”) and asking at the end.',
        'Burying the deadline in the last line or in an attachment.',
        'Two asks in one message: the reader answers one and forgets the other.'
      ],
      uses: [
        'Chat messages to a lead: ask first, context after.',
        'Status emails: “Done / At risk / Need decision” as the first line.',
        'The summary paragraph of a PR, ticket or design doc.'
      ],
      interview: [
        { q: 'How do you write a message a busy manager will act on?', a: 'Put the ask and deadline in the first sentence, then one line of why with a number, then details or a link for those who want them.' },
        { q: 'Does BLUF mean dropping the context?', a: 'No. The context stays, but below the conclusion, so readers can stop once they have what they need.' }
      ]
    },
    'ewr-plain-words': {
      facts: [
        ['Wordy phrase', 'Several words doing the job of one: “in order to” → “to”'],
        ['Nominalisation', 'A verb turned into a noun: “make a decision” instead of “decide”'],
        ['Active voice', 'Subject does the action: “Ana changed the file”'],
        ['Passive voice', 'Action happens to the subject: “The file was changed”']
      ],
      pitfalls: [
        'Thinking long words sound more professional: they slow readers down.',
        'Long sentences joined with “and”, “so” and “which”.',
        'Passive voice in incident reports, which hides who needs to act next.'
      ],
      uses: [
        'Docs read by global teams, where many readers use English as a second language.',
        'Error messages and UI text, where every word costs space.',
        'Release notes and customer emails.'
      ],
      interview: [
        { q: 'When is passive voice the right choice?', a: 'When the actor is unknown or does not matter: “The data is encrypted at rest.” When someone must act or be credited, use active voice.' },
        { q: 'How do you shorten a long technical sentence?', a: 'Remove padding phrases, turn hidden nouns back into verbs, and split it at each “and” so each sentence holds one idea.' }
      ]
    },
    'ewr-commit-messages': {
      facts: [
        ['Subject line', 'The first line; shown by git log --oneline, many web UIs and email patches'],
        ['50 / 72', 'Common convention: subject about 50 characters, body wrapped at about 72'],
        ['Imperative mood', '“Add retry limit”, not “Added” or “Adds”; git’s own messages use this style'],
        ['Conventional Commits', 'An optional spec: type(scope): subject, e.g. fix(login): …']
      ],
      pitfalls: [
        'Describing the code (“change if statement”) instead of the effect (“Reject expired tokens”).',
        'Mixing unrelated changes in one commit, so no single subject fits.',
        'Putting the ticket number only, with no words: the link may die, the message stays.'
      ],
      uses: [
        'git blame while debugging: the message explains why a line exists.',
        'Generated changelogs and release notes built from commit subjects.',
        'Code review: small commits with clear messages are faster to review.'
      ],
      interview: [
        { q: 'What makes a good commit message?', a: 'A short imperative subject that says what the commit does, a blank line, and a body that explains why and any side effects, with a ticket link.' },
        { q: 'Why imperative mood?', a: 'It reads as an instruction the commit carries out (“If applied, this commit will…”), and it matches git’s own generated messages such as “Merge branch”.' }
      ]
    }
  });
})();
