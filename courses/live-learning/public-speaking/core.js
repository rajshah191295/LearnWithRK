/* Public Speaking track: Foundations lessons (level 'core'): why nerves happen, shaping a talk for the ear,
 * stance, gestures and eye contact. Stage is 800 x 450 px. The right panel is a NOTES panel; each step
 * highlights its note lines, looked up by a fixed key with N.at('key') (it throws if a key is missing,
 * so notes and steps cannot drift apart, and the keys survive translation).
 * Every step paints its full end state (K.paint shows exactly the listed items; a jump replays the steps),
 * so a deep link lands on the same picture as playback. Every class and id starts with pbs (CSS: core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* fmt('{0} of {1}', a, b): whole sentences stay one string, so they translate as one */
  var fmt = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return g[+i + 1]; }); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  /* kit('pbs1a-'): it() places an item (hidden at first) and remembers its id; paint(a, 'x y') shows exactly x and y */
  var kit = function (pre) {
    var ids = [];
    var P = function (s) { return s.split(' ').filter(Boolean).map(function (x) { return pre + x; }); };
    return {
      it: function (id, x, y, html, o) { o = o || {}; ids.push(pre + id); o.cls = (o.cls || '') + ' hidden'; return I(pre + id, x, y, html, o); },
      P: function (s) { return P(s).join(' '); },
      paint: function (a, shown) {
        var on = P(shown);
        var off = ids.filter(function (id) { return on.indexOf(id) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      }
    };
  };
  var moralHtml = function (text) { return '<span>' + text + '</span>'; };
  /* a small person: body, head, eyes and three mouths (ok / happy / sad) */
  var FIG = '<svg class="pbs-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pbs-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="pbs-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pbs-eye" cx="27" cy="18.5" r="1.8"/><circle class="pbs-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pbs-mo pbs-mo-ok" d="M27 26.5 L37 26.5"/><path class="pbs-mo pbs-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pbs-mo pbs-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var figHtml = function (name, role) { return FIG + '<b>' + name + '</b><small>' + role + '</small>'; };
  var mood = function (a, id, m) { a.rm(id, 'pbs-hap pbs-sad'); if (m) a.add(id, 'pbs-' + m); };

  var S = [];

  /* ======================= 1. Why Nerves Happen ======================= */
  (function () {
    var K = kit('pbs1a-'), it = K.it;
    var N = notes('stage-nerves', [
      ['h', '# Why Nerves Happen'],
      ['h1', 'Your body treats the talk like a threat'],
      ['', ''],
      ['st', '# The stress response'],
      ['st1', '- Heart rate and breathing speed up'],
      ['st2', '- Adrenaline: shaky hands, dry mouth'],
      ['st3', '- It peaks around the start, then falls'],
      ['', ''],
      ['sp', '# The spotlight effect'],
      ['sp1', '- You feel watched in every detail'],
      ['sp2', '- The room notices far less than you think'],
      ['', ''],
      ['ca', '# Calm the body'],
      ['ca1', '- Box breathing: in 4, hold 4, out 4, hold 4'],
      ['ca2', '- Slow breaths before you walk on'],
      ['', ''],
      ['re', '# Reframe it'],
      ['re1', '- Say “I’m excited”, not “calm down”'],
      ['re2', '- Same energy, pointed at the talk'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Nerves are energy: use them, don’t fight them']
    ]);
    /* Aiko's watch (fictional): minutes from the start of the talk, heart rate in bpm */
    var T = [-2, -1, 0, 1, 2, 3, 4, 5];
    var HR1 = [78, 84, 118, 112, 98, 90, 86, 84];   // first talk
    var HR2 = [76, 74, 104, 100, 92, 87, 84, 82];   // next talk, after box breathing
    var peak = function (h) { return Math.max.apply(null, h); };
    var ROOM = 10, GUESS = 8, REAL = 1, BOX = [4, 4, 4, 4], ROUNDS = 3;
    var ROUND_S = BOX.reduce(function (s, v) { return s + v; }, 0), BREATHE_S = ROUND_S * ROUNDS;
    if (peak(HR1) !== 118 || HR1.indexOf(118) !== 2 || peak(HR2) !== 104 || HR1[7] !== 84 || ROUND_S !== 16 || BREATHE_S !== 48 ||
      GUESS > ROOM || REAL >= GUESS) throw new Error('stage-nerves: data drifted');
    var px = function (t) { return 40 + (t + 2) * 64; }, py = function (h) { return Math.round(150 - (h - 60) * 1.6); };
    var path = function (h, upto) {
      return h.slice(0, upto).map(function (v, i) { return (i ? 'L' : 'M') + px(T[i]) + ' ' + py(v); }).join(' ');
    };
    var chart = '<svg class="pbs1a-svg" viewBox="0 0 500 175" aria-hidden="true">' +
      '<path class="pbs1a-ax" d="M40 20 L40 150 L490 150"/>' +
      '<path class="pbs1a-zero" d="M' + px(0) + ' 20 L' + px(0) + ' 150"/>' +
      [60, 90, 120].map(function (v) { return '<text class="pbs1a-yl" x="34" y="' + (py(v) + 4) + '">' + v + '</text>'; }).join('') +
      T.map(function (t) { return '<text class="pbs1a-xl" x="' + px(t) + '" y="166">' + t + '</text>'; }).join('') +
      '<text class="pbs1a-note" x="' + (px(0) + 6) + '" y="144">talk starts</text>' +
      '<path id="pbs1a-l0" class="pbs1a-ln pbs1a-red" pathLength="1" d="' + path(HR1, 3) + '"/>' +
      '<path id="pbs1a-l1" class="pbs1a-ln pbs1a-red" pathLength="1" d="' + path(HR1, 8) + '"/>' +
      '<path id="pbs1a-l2" class="pbs1a-ln pbs1a-green" pathLength="1" d="' + path(HR2, 8) + '"/></svg>';
    var dots = '';
    for (var d = 0; d < ROOM; d++) dots += '<i class="pbs1a-dot" id="pbs1a-d' + d + '"></i>';
    var html =
      it('spk', 60, 112, figHtml('Aiko', 'speaker'), { w: 64, cls: 'pbs-fig blue' }) +
      it('th', 140, 40, 'Everyone can see my hands shake.', { w: 170, cls: 'pbs-bub pbs-bl red' }) +
      it('hr', 20, 220, '<div class="hd">Aiko’s watch</div><div class="pbs1a-big"><b id="pbs1a-bpm">78</b> bpm</div>', { w: 150, cls: 'card gray' }) +
      it('sym', 20, 320, '<span class="chip red">fast heart</span> <span class="chip red">shaky hands</span> <span class="chip red">dry mouth</span>', { w: 210, cls: 'pbs-chips' }) +
      it('ch', 250, 16, '<div class="hd">Heart rate (bpm) · minutes from the start</div>' + chart, { w: 530, cls: 'card gray' }) +
      it('pk', 262 + px(0) + 12, 66, fmt('peak {0}', peak(HR1)), { cls: 'pbs-tag red' }) +
      it('pk2', 262 + px(2) + 20, 112, fmt('next talk: peak {0}', peak(HR2)), { cls: 'pbs-tag green' }) +
      it('aud', 250, 250, '<div class="hd">Who noticed her hands?</div><div class="pbs1a-dots">' + dots + '</div>' +
        '<div class="pbs-cap" id="pbs1a-cap"></div>', { w: 260, cls: 'card amber' }) +
      it('br', 530, 250, '<div class="hd">Box breathing</div><div class="pbs1a-breath"><i class="pbs1a-ball"></i>' +
        '<div class="pbs1a-bt">' + fmt('in {0} · hold {1} · out {2} · hold {3}', BOX[0], BOX[1], BOX[2], BOX[3]) + '</div></div>' +
        '<div class="pbs-cap">' + fmt('1 round = {0} s · {1} rounds = {2} s', ROUND_S, ROUNDS, BREATHE_S) + '</div>', { w: 250, cls: 'card blue' }) +
      it('rf', 250, 250, '<div class="hd">What she tells herself</div>' +
        '<div class="pbs-row bad"><span>✗ “Calm down”</span><b>fights the energy</b></div>' +
        '<div class="pbs-row good"><span>✓ “I’m excited”</span><b>uses the energy</b></div>', { w: 260, cls: 'card purple' }) +
      I('pbs1a-moral', 0, 398, moralHtml('Nerves are energy: use them, don’t fight them'), { w: 800, cls: 'moral hidden' });
    var dotIds = function (from, to) { var o = []; for (var k = from; k < to; k++) o.push('pbs1a-d' + k); return o.join(' '); };
    var setDots = function (a, n, cls) {
      a.rm(dotIds(0, ROOM), 'pbs1a-on pbs1a-guess');
      if (n) a.add(dotIds(0, n), cls);
    };
    var lines = function (a, l0, l1, l2) {
      a[l0 ? 'add' : 'rm']('pbs1a-l0', 'drawn'); a[l1 ? 'add' : 'rm']('pbs1a-l1', 'drawn'); a[l2 ? 'add' : 'rm']('pbs1a-l2', 'drawn');
    };
    S.push({
      level: 'core', id: 'stage-nerves', title: 'Why Nerves Happen', pillar: 'Nerves', file: 'stage-nerves.md',
      tag: 'Nerves are your body’s <b>stress response</b>: they peak at the start, the room notices less than you fear, and slow breathing helps.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Aiko gives her first talk at the Friday team meeting. While she waits her turn, her watch shows <b>78 bpm</b>.', run: function (a) {
          K.paint(a, 'spk hr ch'); a.text('pbs1a-bpm', String(HR1[0])); lines(a, 0, 0, 0); mood(a, 'pbs1a-spk', null);
        }, wait: 3400 },
        { line: N.at('st', 'st1', 'st2'), say: fmt('She walks to the front and her heart jumps to <b>{0} bpm</b>. Adrenaline brings shaky hands and a dry mouth. Her body is getting ready for a threat.', HR1[2]), run: function (a) {
          K.paint(a, 'spk hr ch sym'); a.set('pbs1a-bpm', String(HR1[2])); lines(a, 1, 0, 0); mood(a, 'pbs1a-spk', 'sad');
        }, wait: 4000 },
        { line: N.at('st3'), say: fmt('The surge <b>peaks around the start</b> and then falls by itself: {0} → {1} bpm by minute 5. The first minute is the hardest.', HR1[2], HR1[7]), run: function (a) {
          K.paint(a, 'spk hr ch sym pk'); a.set('pbs1a-bpm', String(HR1[7])); lines(a, 1, 1, 0); mood(a, 'pbs1a-spk', null);
        }, wait: 4000 },
        { line: N.at('sp', 'sp1'), say: fmt('Aiko is sure everyone sees her hands shake. She guesses <b>{0} of {1}</b> people noticed.', GUESS, ROOM), run: function (a) {
          K.paint(a, 'spk hr ch pk th aud'); lines(a, 1, 1, 0); mood(a, 'pbs1a-spk', 'sad');
          setDots(a, GUESS, 'pbs1a-guess'); a.text('pbs1a-cap', fmt('Her guess: {0} of {1}', GUESS, ROOM));
        }, wait: 3600 },
        { line: N.at('sp2'), say: fmt('The feedback form says otherwise: only <b>{0} of {1}</b> mentioned it. This is the <b>spotlight effect</b>: we overrate how much others notice.', REAL, ROOM), run: function (a) {
          K.paint(a, 'spk hr ch pk aud'); lines(a, 1, 1, 0); mood(a, 'pbs1a-spk', null);
          setDots(a, REAL, 'pbs1a-on'); a.set('pbs1a-cap', fmt('Her guess: {0} · real: <b>{1}</b> of {2}', GUESS, REAL, ROOM));
        }, wait: 4200 },
        { line: N.at('ca', 'ca1'), say: fmt('To calm the body, she learns <b>box breathing</b>: in for 4, hold for 4, out for 4, hold for 4. One round takes {0} seconds.', ROUND_S), run: function (a) {
          K.paint(a, 'spk hr ch pk aud br'); lines(a, 1, 1, 0); setDots(a, REAL, 'pbs1a-on');
          a.text('pbs1a-cap', fmt('Her guess: {0} · real: <b>{1}</b> of {2}', GUESS, REAL, ROOM));
        }, wait: 4000 },
        { line: N.at('ca2'), say: fmt('Before her next talk she breathes for {0} rounds, <b>{1} seconds</b>. Her peak is <b>{2} bpm</b> instead of {3}. The nerves are still there, just smaller.', ROUNDS, BREATHE_S, peak(HR2), peak(HR1)), run: function (a) {
          K.paint(a, 'spk hr ch pk pk2 br'); lines(a, 1, 1, 1); a.set('pbs1a-bpm', String(peak(HR2))); mood(a, 'pbs1a-spk', 'hap');
        }, wait: 4400 },
        { line: N.at('re', 're1', 're2'), say: 'A racing heart feels the same as excitement. Instead of “calm down”, she says <b>“I’m excited”</b> and points that energy at the talk.', run: function (a) {
          K.paint(a, 'spk hr ch pk pk2 br rf'); lines(a, 1, 1, 1); mood(a, 'pbs1a-spk', 'hap'); a.flash('pbs1a-rf');
        }, wait: 4000 },
        { line: N.at('tk', 'tk1'), say: 'Nerves are normal, they fade after the start, and the room sees less than you fear. <b>Use the energy</b>, don’t fight it.', run: function (a) {
          K.paint(a, 'spk hr ch pk pk2 br rf moral'); lines(a, 1, 1, 1); mood(a, 'pbs1a-spk', 'hap');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Shaping a Talk for the Ear ======================= */
  (function () {
    var K = kit('pbs1b-'), it = K.it;
    var N = notes('spoken-shape', [
      ['h', '# Shaping a Talk for the Ear'],
      ['h1', 'Listeners can’t scroll back, so guide them'],
      ['', ''],
      ['op', '# Open: a hook, then a map'],
      ['op1', '- Hook: a question, a surprising fact, a story'],
      ['op2', '- Map: “Three habits, then one thing to try”'],
      ['', ''],
      ['bd', '# Body: three signposted points'],
      ['bd1', '- Three points are easy to hold in memory'],
      ['bd2', '- Signpost every turn: “Habit two…”'],
      ['bd3', '- A one-line recap before you move on'],
      ['', ''],
      ['cl', '# Close: land it'],
      ['cl1', '- Recap the three points in one breath'],
      ['cl2', '- One next step they can take today'],
      ['cl3', '- A last line on purpose, never “that’s all”'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Hook, map, signposts, recap: say the structure out loud']
    ]);
    /* quick poll after each version: how many of the 3 habits could each of 10 colleagues name? (fictional) */
    var V1 = [1, 2, 1, 0, 2, 1, 1, 2, 1, 1], V2 = [3, 3, 2, 3, 2, 3, 3, 2, 3, 2], PTS = 3;
    var avg = function (v) { return v.reduce(function (s, x) { return s + x; }, 0) / v.length; };
    var A1 = avg(V1), A2 = avg(V2), pc = function (x) { return Math.round(x / PTS * 100); };
    if (A1 !== 1.2 || A2 !== 2.6 || pc(A1) !== 40 || pc(A2) !== 87) throw new Error('spoken-shape: data drifted');
    var SX = [60, 230, 400, 570, 740];   // stops on the road: hook, habit 1-3, close
    var html =
      it('ttl', 20, 10, 'Ren · 5 minutes at the team meeting · “Keep Your Files Safe”', { cls: 'pbs-lab' }) +
      it('road', 20, 74, '', { w: 760, h: 34, cls: 'pbs1b-road' }) +
      SX.map(function (x, k) { return it('st' + k, x - 11, 80, '', { w: 22, h: 22, cls: 'pbs1b-stop' }); }).join('') +
      it('walk', SX[0] - 9, 50, '', { w: 18, h: 18, cls: 'pbs1b-walk' }) +
      it('fog', 120, 64, 'Where is this going?', { w: 560, h: 54, cls: 'pbs1b-fog' }) +
      ['Map', 'Habit one', 'Habit two', 'Habit three', 'To sum up'].map(function (t, k) {
        return it('sg' + k, k ? SX[k] - 100 : SX[0] + 16, 40, t, { cls: 'pbs1b-sign' });
      }).join('') +
      [1, 2].map(function (k) { return it('rc' + k, (SX[k] + SX[k + 1]) / 2 - 34, 114, 'recap ✓', { w: 68, cls: 'pbs1b-rc' }); }).join('') +
      it('c0', 20, 146, '<div class="hd">Hook</div>“Hands up: who lost a file this year?”' +
        '<div class="pbs1b-map" id="pbs1b-map">Map: three habits, then one thing to try</div>', { w: 150, cls: 'card amber' }) +
      it('c1', 185, 146, '<div class="hd">Habit 1</div>Back up every day, automatically', { w: 140, cls: 'card blue' }) +
      it('c2', 340, 146, '<div class="hd">Habit 2</div>Keep versions of key files', { w: 140, cls: 'card blue' }) +
      it('c3', 495, 146, '<div class="hd">Habit 3</div>Share links, not copies', { w: 140, cls: 'card blue' }) +
      it('c4', 650, 146, '<div class="hd">Close</div>Recap the 3 habits<div class="pbs1b-map">Try today: turn on auto-backup</div>', { w: 130, cls: 'card green' }) +
      it('poll', 20, 292, '<div class="hd">Habits the room can name afterwards</div>' +
        '<div class="pbs-bar"><span>first try</span><i><em id="pbs1b-b1" class="red"></em></i><b>' + fmt('{0} of {1}', A1.toFixed(1), PTS) + '</b></div>' +
        '<div class="pbs-bar" id="pbs1b-r2"><span>with a map</span><i><em id="pbs1b-b2" class="green"></em></i><b>' + fmt('{0} of {1}', A2.toFixed(1), PTS) + '</b></div>',
        { w: 380, cls: 'card gray' }) +
      it('last', 420, 292, '<div class="hd">The last line</div>' +
        '<div class="pbs-row bad"><span>✗</span><b>“Um… so, yeah, that’s all.”</b></div>' +
        '<div class="pbs-row good"><span>✓</span><b>“Three habits, five minutes a week, no more lost files.”</b></div>', { w: 360, cls: 'card purple' }) +
      I('pbs1b-moral', 0, 398, moralHtml('Say the structure out loud: hook, map, signposts, recap'), { w: 800, cls: 'moral hidden' });
    var STOPS = 'road st0 st1 st2 st3 st4 walk';
    var walkTo = function (a, k) { a.move('pbs1b-walk', SX[k] - 9, 50); };
    var bars = function (a, n) {
      a.css('pbs1b-b1', 'width', pc(A1) + '%'); a.css('pbs1b-b2', 'width', n > 1 ? pc(A2) + '%' : '0%');
      a[n > 1 ? 'rm' : 'add']('pbs1b-r2', 'pbs-dim');
    };
    var stops = function (a, lit) { for (var k = 0; k < 5; k++) tone(a, 'pbs1b-st' + k, k < lit ? (k === 0 ? 'amber' : k === 4 ? 'green' : 'blue') : null); };
    S.push({
      level: 'core', id: 'spoken-shape', title: 'Shaping a Talk for the Ear', pillar: 'Structure', file: 'spoken-shape.md',
      tag: 'A listener can’t scroll back, so a spoken talk needs a <b>map</b>, <b>signposts</b> and <b>recaps</b> that a written page would not.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: 'Ren has <b>5 minutes</b> at the team meeting to talk about keeping files safe. Think of the talk as a road the room walks along with him.', run: function (a) {
          K.paint(a, 'ttl ' + STOPS); walkTo(a, 0); stops(a, 0); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 3600 },
        { line: N.at('h1'), say: fmt('His first try has no map and no signposts. A reader could flip back, but a listener can’t. Afterwards the room can name only <b>{0} of {1}</b> habits.', A1.toFixed(1), PTS), run: function (a) {
          K.paint(a, 'ttl fog poll ' + STOPS); walkTo(a, 2); stops(a, 0); bars(a, 1);
        }, wait: 4200 },
        { line: N.at('op', 'op1'), say: 'Second try. He opens with a <b>hook</b>: “Hands up: who lost a file this year?” Half the room raises a hand, and now they care.', run: function (a) {
          K.paint(a, 'ttl c0 ' + STOPS); walkTo(a, 0); stops(a, 1); a.add('pbs1b-map', 'pbs-dim');
        }, wait: 4000 },
        { line: N.at('op2'), say: 'Then a <b>map</b>: “three habits, then one thing to try”. The room now knows the route and how long it is.', run: function (a) {
          K.paint(a, 'ttl c0 sg0 ' + STOPS); walkTo(a, 0); stops(a, 1); a.rm('pbs1b-map', 'pbs-dim'); a.flash('pbs1b-sg0');
        }, wait: 3800 },
        { line: N.at('bd', 'bd1'), say: '<b>Three points</b>: back up daily, keep versions, share links instead of copies. Three is easy to hold in memory.', run: function (a) {
          K.paint(a, 'ttl c0 c1 c2 c3 sg0 ' + STOPS); walkTo(a, 1); stops(a, 4); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 3800 },
        { line: N.at('bd2'), say: 'At every turn he puts up a <b>signpost</b> in words: “Habit two…”. The listener always knows where they are on the road.', run: function (a) {
          K.paint(a, 'ttl c0 c1 c2 c3 sg0 sg1 sg2 sg3 ' + STOPS); walkTo(a, 2); stops(a, 4); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 3800 },
        { line: N.at('bd3'), say: 'Before each turn, a <b>one-line recap</b>: “So: back up daily. Now, versions.” Spoken talks need more repetition than written ones.', run: function (a) {
          K.paint(a, 'ttl c0 c1 c2 c3 sg0 sg1 sg2 sg3 rc1 rc2 ' + STOPS); walkTo(a, 3); stops(a, 4); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 4000 },
        { line: N.at('cl', 'cl1', 'cl2'), say: 'The <b>close</b> recaps all three habits in one breath and gives <b>one next step</b> they can take today: turn on auto-backup.', run: function (a) {
          K.paint(a, 'ttl c0 c1 c2 c3 c4 sg0 sg1 sg2 sg3 sg4 rc1 rc2 ' + STOPS); walkTo(a, 4); stops(a, 5); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 4000 },
        { line: N.at('cl3'), say: fmt('He ends on a planned line, not “that’s all”. The poll after this version: <b>{0} of {1}</b> habits remembered, up from {2}.', A2.toFixed(1), PTS, A1.toFixed(1)), run: function (a) {
          K.paint(a, 'ttl c0 c1 c2 c3 c4 sg0 sg1 sg2 sg3 sg4 rc1 rc2 poll last ' + STOPS); walkTo(a, 4); stops(a, 5); bars(a, 2); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 4400 },
        { line: N.at('tk', 'tk1'), say: 'Same content, better shape. On a stage, <b>say the structure out loud</b>: hook, map, signposts, recap.', run: function (a) {
          K.paint(a, 'ttl c0 c1 c2 c3 c4 sg0 sg1 sg2 sg3 sg4 rc1 rc2 poll last moral ' + STOPS); walkTo(a, 4); stops(a, 5); bars(a, 2); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Stance, Gestures and Eye Contact ======================= */
  (function () {
    var K = kit('pbs1c-'), it = K.it;
    var N = notes('body-eyes', [
      ['h', '# Stance, Gestures and Eye Contact'],
      ['h1', 'People read your body before your words'],
      ['', ''],
      ['st', '# Stance'],
      ['st1', '- Swaying and pacing pull the eye away'],
      ['st2', '- Feet hip-width apart, weight even'],
      ['', ''],
      ['ge', '# Gestures'],
      ['ge1', '- Hands visible, between waist and shoulders'],
      ['ge2', '- Gestures match the words: “three” = three fingers'],
      ['ge3', '- Rest your hands at your sides in between'],
      ['', ''],
      ['ey', '# Eye contact'],
      ['ey1', '- One thought, one person, then move on'],
      ['ey2', '- Cover every part of the room'],
      ['ey3', '- Glance at the slide, then turn back to people'],
      ['', ''],
      ['tk', '# Takeaway'],
      ['tk1', '- Stand still, gesture with meaning, talk to people']
    ]);
    /* the room: 4 zones x 4 seats; Hana's four thoughts go to one seat in each zone */
    var ZONES = 4, PER = 4, SEATS = ZONES * PER;
    var LOOKS = [1, 6, 13, 10];
    var zoneOf = function (s) { return Math.floor(s / PER); };
    var covered = LOOKS.map(zoneOf).filter(function (z, i, a) { return a.indexOf(z) === i; }).length;
    if (SEATS !== 16 || covered !== ZONES) throw new Error('body-eyes: data drifted');
    /* seat position inside the room svg (480 x 250): zones front-left, front-right, back-left, back-right */
    var seat = function (s) {
      var z = zoneOf(s), k = s % PER;
      return { x: (z % 2 ? 290 : 70) + (k % 2) * 60 + (k > 1 ? 30 : 0), y: (z > 1 ? 180 : 100) + (k > 1 ? 34 : 0) };
    };
    var EYE = { x: 240, y: 26 };
    var room = '<svg class="pbs1c-room" viewBox="0 0 480 250" aria-hidden="true">' +
      '<rect class="pbs1c-stage" x="170" y="6" width="140" height="34" rx="8"/>' +
      '<rect class="pbs1c-zone" x="44" y="80" width="172" height="80" rx="10"/><rect class="pbs1c-zone" x="264" y="80" width="172" height="80" rx="10"/>' +
      '<rect class="pbs1c-zone" x="44" y="168" width="172" height="76" rx="10"/><rect class="pbs1c-zone" x="264" y="168" width="172" height="76" rx="10"/>';
    for (var s = 0; s < SEATS; s++) {
      var p = seat(s);
      room += '<path id="pbs1c-bm' + s + '" class="pbs1c-beam" d="M' + EYE.x + ' ' + EYE.y + ' L' + p.x + ' ' + p.y + '"/>';
    }
    for (s = 0; s < SEATS; s++) { var q = seat(s); room += '<circle id="pbs1c-s' + s + '" class="pbs1c-seat" cx="' + q.x + '" cy="' + q.y + '" r="11"/>'; }
    room += '<circle class="pbs1c-me" cx="' + EYE.x + '" cy="' + EYE.y + '" r="9"/></svg>';
    /* Hana, large: arm poses are separate groups; the figure's class picks one */
    var BIG = '<svg class="pbs1c-big" viewBox="0 0 160 250" aria-hidden="true">' +
      '<rect id="pbs1c-box" class="pbs1c-box" x="22" y="92" width="116" height="68" rx="10"/>' +
      '<path class="pbs1c-leg" d="M68 168 L62 236 M92 168 L98 236"/>' +
      '<path class="pbs1c-feet" d="M50 238 L66 238 M94 238 L110 238"/>' +
      '<path class="pbs1c-body" d="M52 168 L52 96 Q52 78 80 78 Q108 78 108 96 L108 168 Z"/>' +
      '<g class="pbs1c-p pbs1c-p-back"><path d="M54 98 L46 130 L64 150 M106 98 L114 130 L96 150"/></g>' +
      '<g class="pbs1c-p pbs1c-p-down"><path d="M54 98 L44 140 L42 172 M106 98 L116 140 L118 172"/><circle cx="42" cy="176" r="5"/><circle cx="118" cy="176" r="5"/></g>' +
      '<g class="pbs1c-p pbs1c-p-open"><path d="M54 98 L42 132 L26 120 M106 98 L118 132 L134 120"/><circle cx="24" cy="118" r="6"/><circle cx="136" cy="118" r="6"/></g>' +
      '<g class="pbs1c-p pbs1c-p-three"><path d="M54 98 L44 140 L42 172 M106 98 L122 112 L128 92"/><circle cx="42" cy="176" r="5"/>' +
      '<path class="pbs1c-fing" d="M124 88 L120 74 M128 86 L128 71 M132 88 L136 74"/></g>' +
      '<circle class="pbs1c-head" cx="80" cy="48" r="26"/>' +
      '<g class="pbs1c-face"><circle cx="71" cy="45" r="2.6"/><circle cx="89" cy="45" r="2.6"/><path d="M70 58 Q80 65 90 58"/></g></svg>';
    var POSES = 'pbs1c-back pbs1c-down pbs1c-open pbs1c-three';
    var html =
      it('spk', 40, 26, BIG, { w: 160, cls: 'pbs1c-fig' }) +
      it('st', 20, 290, '', { w: 220, cls: 'pbs-tag gray pbs1c-st' }) +
      it('g3', 210, 70, '“three steps”', { cls: 'pbs-tag purple' }) +
      it('sld', 210, 150, 'slide', { w: 70, h: 50, cls: 'pbs1c-slide' }) +
      it('room', 300, 20, '<div class="hd">The room · 4 zones</div>' + room, { w: 480, cls: 'card gray' }) +
      it('zc', 300, 330, '', { w: 480, cls: 'pbs-box blue' }) +
      I('pbs1c-moral', 0, 398, moralHtml('Stand still, gesture with meaning, talk to people'), { w: 800, cls: 'moral hidden' });
    var allBeams = function () { var o = []; for (var k = 0; k < SEATS; k++) o.push('pbs1c-bm' + k); return o.join(' '); };
    var allSeats = function () { var o = []; for (var k = 0; k < SEATS; k++) o.push('pbs1c-s' + k); return o.join(' '); };
    var pose = function (a, p) { a.rm('pbs1c-spk', POSES); a.add('pbs1c-spk', 'pbs1c-' + p); };
    var status = function (a, text, t) { a.text('pbs1c-st', text); tone(a, 'pbs1c-st', t); };
    var look = function (a, n, beam) {
      a.rm(allBeams(), 'pbs1c-on'); a.rm(allSeats(), 'pbs1c-seen pbs1c-now');
      LOOKS.slice(0, n).forEach(function (s) { a.add('pbs1c-s' + s, 'pbs1c-seen'); });
      if (n && beam) { a.add('pbs1c-bm' + LOOKS[n - 1], 'pbs1c-on'); a.add('pbs1c-s' + LOOKS[n - 1], 'pbs1c-now'); }
      var z = LOOKS.slice(0, n).map(zoneOf).filter(function (v, i, arr) { return arr.indexOf(v) === i; }).length;
      a.text('pbs1c-zc', fmt('Zones covered: <b>{0} / {1}</b> · thoughts: {2}', z, ZONES, n));
    };
    S.push({
      level: 'core', id: 'body-eyes', title: 'Stance, Gestures and Eye Contact', pillar: 'Body', file: 'body-eyes.md',
      tag: 'A <b>still stance</b>, <b>gestures that match the words</b> and <b>one thought per person</b> make you look as confident as you sound.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Hana presents to 16 people. Before they hear a word, they <b>see</b> how she stands and where she looks.', run: function (a) {
          K.paint(a, 'spk room zc'); pose(a, 'down'); a.rm('pbs1c-spk', 'pbs1c-sway pbs1c-away'); a.rm('pbs1c-box', 'pbs1c-on'); look(a, 0, false);
        }, wait: 3400 },
        { line: N.at('st', 'st1'), say: 'Nerves make her <b>sway</b> from foot to foot. The room starts watching the movement instead of listening.', run: function (a) {
          K.paint(a, 'spk room zc st'); pose(a, 'down'); a.add('pbs1c-spk', 'pbs1c-sway'); a.rm('pbs1c-spk', 'pbs1c-away');
          status(a, '✗ swaying, pacing', 'red'); look(a, 0, false);
        }, wait: 3600 },
        { line: N.at('st2'), say: 'She <b>plants her feet</b> hip-width apart with her weight even. When she moves, it is on purpose, to a new spot for a new point.', run: function (a) {
          K.paint(a, 'spk room zc st'); pose(a, 'down'); a.rm('pbs1c-spk', 'pbs1c-sway pbs1c-away'); a.add('pbs1c-spk', 'pbs1c-plant');
          status(a, '✓ planted, weight even', 'green'); look(a, 0, false);
        }, wait: 3800 },
        { line: N.at('ge', 'ge1'), say: 'Hands hidden behind the back look closed. She brings them <b>into view</b>, open, inside the box between waist and shoulders.', run: function (a) {
          K.paint(a, 'spk room zc st'); pose(a, 'open'); a.add('pbs1c-box', 'pbs1c-on'); a.add('pbs1c-spk', 'pbs1c-plant');
          status(a, '✓ hands open, in the box', 'green'); look(a, 0, false);
        }, wait: 4000 },
        { line: N.at('ge2'), say: 'Gestures <b>match the words</b>. When she says “three steps”, she shows three fingers. The gesture repeats the message.', run: function (a) {
          K.paint(a, 'spk room zc st g3'); pose(a, 'three'); a.add('pbs1c-box', 'pbs1c-on'); a.add('pbs1c-spk', 'pbs1c-plant');
          status(a, '✓ gesture = words', 'green'); look(a, 0, false);
        }, wait: 3800 },
        { line: N.at('ge3'), say: 'Between gestures her hands <b>rest at her sides</b>. It feels odd to the speaker, but it looks calm to the room.', run: function (a) {
          K.paint(a, 'spk room zc st'); pose(a, 'down'); a.rm('pbs1c-box', 'pbs1c-on'); a.add('pbs1c-spk', 'pbs1c-plant');
          status(a, '✓ rest at the sides', 'green'); look(a, 0, false);
        }, wait: 3600 },
        { line: N.at('ey', 'ey1'), say: 'Eye contact: she gives <b>one whole thought to one person</b>, about one sentence, then moves on. No fast scanning.', run: function (a) {
          K.paint(a, 'spk room zc st'); pose(a, 'open'); a.add('pbs1c-spk', 'pbs1c-plant');
          status(a, '✓ one thought, one person', 'green'); look(a, 1, true);
        }, wait: 3800 },
        { line: N.at('ey2'), say: fmt('Her next thoughts go to the other zones, the back rows too. After {0} thoughts she has covered <b>all {1} zones</b> of the room.', LOOKS.length, ZONES), run: function (a) {
          K.paint(a, 'spk room zc st'); pose(a, 'open'); a.add('pbs1c-spk', 'pbs1c-plant'); status(a, '✓ every zone', 'green');
          if (a.instant) { look(a, LOOKS.length, true); return; }
          LOOKS.forEach(function (x, k) { a.later(700 * k, function () { look(a, k + 1, true); }); });
        }, wait: 4400 },
        { line: N.at('ey3'), say: 'Reading the slide behind her, she talks to the wall and the room drifts. She <b>glances</b> at the slide, then turns back before she speaks.', run: function (a) {
          K.paint(a, 'spk room zc st sld'); pose(a, 'down'); a.add('pbs1c-spk', 'pbs1c-plant pbs1c-away');
          status(a, '✗ talking to the screen', 'red'); look(a, 0, false);
        }, wait: 4000 },
        { line: N.at('tk', 'tk1'), say: 'Stand still, gesture with meaning, and talk to <b>people</b>, one at a time, all over the room.', run: function (a) {
          K.paint(a, 'spk room zc st moral'); pose(a, 'open'); a.rm('pbs1c-spk', 'pbs1c-away'); a.add('pbs1c-spk', 'pbs1c-plant');
          a.add('pbs1c-box', 'pbs1c-on'); status(a, '✓ still · open · every zone', 'green'); look(a, LOOKS.length, true);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'stage-nerves': {
      facts: [
        ['Stress response', 'The “fight or flight” reaction: adrenaline raises heart rate and breathing to prepare for action'],
        ['Spotlight effect', 'The well-studied tendency to overestimate how much other people notice our looks and mistakes'],
        ['Box breathing', 'Equal counts in, hold, out, hold (often 4 each); a simple way to slow your breathing down'],
        ['Reappraisal', 'Calling the feeling “excitement” instead of trying to suppress it; studies suggest it can help performance'],
        ['Peak at the start', 'For most speakers anxiety is highest just before and in the first minute, then drops']
      ],
      pitfalls: [
        'Waiting to feel calm before you agree to speak: confidence comes after practice, not before.',
        'Telling the audience “I’m so nervous”: it moves their attention to your nerves.',
        'Drinking a lot of coffee just before a talk: more stimulant on top of adrenaline.',
        'Memorising the opening badly, so the hardest minute is also the least prepared one.'
      ],
      uses: [
        'Before an interview, a client demo or a team update: two or three rounds of slow breathing in the corridor.',
        'Rehearsing the first 30 seconds until they are automatic, so the adrenaline peak meets a plan.',
        'Asking a friend in the room what they actually noticed, to correct the spotlight effect with facts.'
      ],
      interview: [
        { q: 'How do you deal with nerves when you present?', a: 'I expect them and prepare for the first minute: I know my opening by heart, I do a few slow breaths before I start, and I remind myself the energy helps me sound engaged.' },
        { q: 'You notice your hands shaking during a talk. What do you do?', a: 'Keep going. Rest my hands on the lectern or at my sides, slow my breathing, and talk to one friendly face for a sentence. Most people will not notice.' }
      ]
    },
    'spoken-shape': {
      facts: [
        ['Hook', 'The first 15–30 seconds that make the room want to listen: a question, a surprising fact or a short story'],
        ['Map (preview)', 'Telling the room the route: how many parts and what they will get at the end'],
        ['Signpost', 'A spoken marker of position: “First…”, “Habit two…”, “Finally…”'],
        ['Recap', 'A one-line summary before moving on and a full recap at the close'],
        ['Rule of three', 'Three points are easy to follow and remember; more need a strong reason']
      ],
      pitfalls: [
        'Starting with an apology or housekeeping (“Sorry, I’ll be quick…”) instead of the hook.',
        'Writing the talk like an essay: long sentences and no repetition work on paper, not by ear.',
        'Seven points in five minutes: nobody remembers any of them.',
        'Ending with “that’s all” or “any questions?” so the last thing the room hears is weak.'
      ],
      uses: [
        'A two-minute update in a stand-up: hook (the result), map (two items), close (the one ask).',
        'A training session: map at the start of each module, recap at the end of each one.',
        'A wedding or farewell speech: one story, three short memories, a clear toast at the end.'
      ],
      interview: [
        { q: 'How would you structure a 5-minute talk on a topic you know well?', a: 'A hook that matters to this audience, a one-line map, three signposted points with a quick recap between them, and a close with one next step and a planned last line.' },
        { q: 'Why does a spoken talk need more repetition than a written report?', a: 'Listeners cannot scroll back or skim headings. Previews, signposts and recaps do the job that headings and re-reading do on paper.' }
      ]
    },
    'body-eyes': {
      facts: [
        ['Planted stance', 'Feet about hip-width apart, weight on both feet, knees soft; move only to change point'],
        ['Gesture box', 'The area roughly between waist and shoulders where gestures look natural and are easy to see'],
        ['Illustrative gesture', 'A gesture that shows the content: a number, a size, a direction, a comparison'],
        ['One thought, one person', 'Hold eye contact with one listener for about one sentence, then move to another part of the room'],
        ['Room zones', 'Divide the room into areas (front, back, left, right) and visit each one']
      ],
      pitfalls: [
        'Hands in pockets, behind the back or gripping the clicker: they look closed and tense.',
        'Scanning the room like a lighthouse: everyone is looked at and nobody feels spoken to.',
        'Looking only at the most senior person or the friendliest face.',
        'Reading the slides with your back to the room.'
      ],
      uses: [
        'Standing presentations, conference talks, sales pitches and toasts.',
        'Video calls: the same ideas apply, with the camera lens as the “person” you look at.',
        'Job interviews: an open, still posture and steady eye contact read as confidence.'
      ],
      interview: [
        { q: 'What does good eye contact look like in a large room?', a: 'Divide the room into zones and give a full sentence to one person in each zone in turn, including the back rows, instead of scanning or looking only at the front.' },
        { q: 'A colleague paces the stage nonstop. What would you tell them?', a: 'Plant your feet and only move with a purpose, for example to a new spot when you start a new point. Movement then adds meaning instead of distracting.' }
      ]
    }
  });
})();
