/* Learning How to Learn track — Foundations lessons (level 'core'): how memory fades (Ebbinghaus),
 * active recall and spaced repetition. Stage is 800 x 450 px; the right-hand panel is a NOTES panel
 * (lang: 'notes'). Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * Steps build on each other and set their end state directly (a.later runs at once while fast-forwarding),
 * so a deep link lands on the same picture as live playback. All learners are fictional.
 * CSS: core.css (every class and id prefixed ll21-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="ll21-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ll21-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="ll21-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ll21-eye" cx="27" cy="18.5" r="1.8"/><circle class="ll21-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ll21-mo ll21-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ll21-mo ll21-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ll21-mo ll21-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'll21-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'll21-hap ll21-sad'); if (m) a.add(id, 'll21-' + m); };
  /* replace a card's content and show it */
  var card = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  /* Simple illustrative memory model: after review i, retention R = exp(-(t - review time) / S[i]).
   * Returns [[t, R], ...] with a jump back to R = 1 at every review. */
  var decay = function (revs, S, tEnd, n) {
    var pts = [];
    revs.forEach(function (t0, i) {
      var t1 = i + 1 < revs.length ? revs[i + 1] : tEnd;
      for (var j = 0; j <= n; j++) { var t = t0 + (t1 - t0) * j / n; pts.push([t, Math.exp(-(t - t0) / S[i])]); }
    });
    return pts;
  };
  var pathOf = function (pts, fx, fy) {
    return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + fx(p[0]).toFixed(1) + ' ' + fy(p[1]).toFixed(1); }).join(' ');
  };
  /* retention just before each later review must be the same (the "catch it before it fades" point) */
  var preReview = function (revs, S) {
    return revs.slice(1).map(function (t, i) { return Math.exp(-(t - revs[i]) / S[i]); });
  };

  var S = [];

  /* ======================= 1. How Memory Fades (Ebbinghaus) ======================= */
  var fcCode = [
    '# How Memory Fades',
    'Hermann Ebbinghaus, 1885: tested his own memory',
    '- Learned lists of nonsense syllables (DAX, BOK…)',
    '- Measured how much was left over time',
    '',
    '# The forgetting curve',
    '- Steepest drop in the first hours',
    '- About 58% left after 20 min, 44% after 1 hour',
    '- About 34% after 1 day',
    '- Then it flattens: about 21% after a month',
    '- He measured “savings”: time saved relearning',
    '  (the memory is weaker, not gone)',
    '',
    '# What changes the slope',
    '- Meaning: linked ideas fade slower than nonsense',
    '- Sleep helps new memories settle',
    '- Each review makes the next drop gentler',
    '',
    '# So what?',
    '- Forgetting is normal, not a personal failing',
    '- Plan reviews before you forget, not after',
    '- A little forgetting makes the review stronger'
  ];
  var fcAt = finder(fcCode, 'forgetting-curve');
  /* Ebbinghaus (1885) savings, rounded: [time label, % kept] */
  var EB = [['start', 100], ['20 min', 58], ['1 hour', 44], ['9 hours', 36], ['1 day', 34], ['2 days', 28], ['6 days', 25], ['31 days', 21]];
  (function () {
    for (var k = 1; k < EB.length; k++) if (!(EB[k][1] < EB[k - 1][1])) throw new Error('forgetting-curve: data');
    if (EB[1][1] !== 58 || EB[2][1] !== 44 || EB[4][1] !== 34 || EB[7][1] !== 21) throw new Error('forgetting-curve: data');
  })();
  var FX = function (k) { return 70 + k * 58; }, FY = function (p) { return 330 - p * 2.6; };
  /* "meaningful material": an illustrative curve that loses half as much */
  var MEAN = EB.map(function (e) { return 100 - (100 - e[1]) / 2; });
  if (MEAN[7] !== 60.5) throw new Error('forgetting-curve: meaning data');
  var seg = function (k) { return 'M ' + FX(k - 1) + ' ' + FY(EB[k - 1][1]) + ' L ' + FX(k) + ' ' + FY(EB[k][1]); };
  /* mini chart: reviews on days 1, 3, 7 (illustrative model) */
  var MREV = [0, 1, 3, 7], MS = [1.2, 2.4, 4.8, 9.6];
  var MPRE = preReview(MREV, MS);
  if (MPRE.some(function (r) { return Math.abs(r - MPRE[0]) > 1e-9; }) || Math.abs(MPRE[0] - 0.4346) > 0.001) throw new Error('forgetting-curve: review model');
  var mx = function (t) { return 10 + t / 14 * 232; }, my = function (r) { return 80 - r * 66; };
  var MINI = '<svg class="ll21-mini" viewBox="0 0 250 90" aria-hidden="true">' +
    '<path class="ll21-mx" d="M 10 12 L 10 80 L 244 80"/>' +
    '<path class="ll21-m0" d="' + pathOf(decay([0], [MS[0]], 14, 40), mx, my) + '"/>' +
    '<path class="ll21-m1" d="' + pathOf(decay(MREV, MS, 14, 16), mx, my) + '"/>' +
    MREV.slice(1).map(function (t) { return '<circle class="ll21-mr" cx="' + mx(t).toFixed(1) + '" cy="' + my(1) + '" r="3.5"/>'; }).join('') +
    '</svg>';
  var FC_STEEP = [1, 2], FC_DAY = [3, 4], FC_TAIL = [5, 6, 7];
  var fcPts = function (a, ks) {
    ks.forEach(function (k, i) {
      a.later(i * 320, function () { a.draw('ll21-fc-s' + k); a.show('ll21-fc-d' + k + ' ll21-fc-v' + k + ' ll21-fc-x' + k); });
    });
  };
  var aiko = function (a, txt, t, m) { a.text('ll21-fc-tag', txt); tone(a, 'll21-fc-tag', t); mood(a, 'll21-fc-aiko', m); };
  S.push({
    level: 'core', id: 'forgetting-curve', title: 'How Memory Fades (Ebbinghaus)', pillar: 'Memory', file: 'forgetting-curve.md',
    tag: 'We forget <b>fast at first</b>, then slowly. Knowing the curve tells you <b>when</b> to review.',
    code: fcCode.join('\n'),
    html: svg(
      wire('ll21-fc-ax', 'M 60 60 L 60 330 L 492 330', { cls: 'll21-axis', marker: 'none' }) +
      wire('ll21-fc-g50', 'M 60 200 L 492 200', { cls: 'll21-grid', marker: 'none' }) +
      wire('ll21-fc-mean', 'M ' + MEAN.map(function (p, k) { return FX(k) + ' ' + FY(p).toFixed(1); }).join(' L '), { cls: 'll21-cv green dashed', marker: 'none' }) +
      EB.slice(1).map(function (e, i) { return wire('ll21-fc-s' + (i + 1), seg(i + 1), { cls: 'll21-cv purple', marker: 'none' }); }).join('')) +
      I('ll21-fc-yt', 8, 36, '% kept', { cls: 'll21-ax hidden' }) +
      [[100, 'y0'], [50, 'y1'], [0, 'y2']].map(function (y) {
        return I('ll21-fc-' + y[1], 10, FY(y[0]) - 8, y[0] + '%', { w: 42, cls: 'll21-yl hidden' });
      }).join('') +
      EB.map(function (e, k) {
        return I('ll21-fc-d' + k, FX(k) - 7, FY(e[1]) - 7, '', { w: 14, h: 14, cls: 'll21-dot purple hidden' }) +
          I('ll21-fc-v' + k, FX(k) + 4, FY(e[1]) - 26, e[1] + '%', { w: 46, cls: 'll21-val purple hidden' }) +
          I('ll21-fc-x' + k, FX(k) - 32, 338, e[0], { w: 64, cls: 'll21-xl hidden' });
      }).join('') +
      I('ll21-fc-xt', 150, 362, 'time since learning · not to scale', { w: 280, cls: 'll21-xl ll21-xt hidden' }) +
      I('ll21-fc-z0', 150, 96, 'steep drop', { cls: 'll21-zone red hidden' }) +
      I('ll21-fc-z1', 330, 236, 'slow fade', { cls: 'll21-zone green hidden' }) +
      I('ll21-fc-mn', 300, 116, 'meaningful material (illustrative)', { cls: 'll21-zone green hidden' }) +
      I('ll21-fc-side', 510, 56, '', { w: 270, cls: 'card gray hidden' }) +
      fig('ll21-fc-aiko', 520, 296, 'Aiko', 'learner', 'blue') +
      I('ll21-fc-tag', 600, 318, '', { w: 180, cls: 'll21-tag blue hidden' }) +
      moral('ll21-fc-moral', 'Forgetting is normal: review before it fades'),
    steps: [
      { line: fcAt('Hermann Ebbinghaus', '- Learned lists', '- Measured how'), say: 'In 1885 <b>Hermann Ebbinghaus</b> tested his own memory. He learned lists of nonsense syllables, then measured how much was left.', run: function (a) {
        card(a, 'll21-fc-side', '<div class="hd">Ebbinghaus, 1885</div>' +
          '<div class="ll21-p">He used syllables with <b>no meaning</b>, so old knowledge could not help him.</div>' +
          '<div class="row"><span class="chip purple">DAX</span><span class="chip purple">BOK</span><span class="chip purple">YAT</span><span class="chip purple">ZUG</span></div>' +
          '<div class="ll21-p">Then he checked after 20 minutes, an hour, a day… up to a month.</div>');
        tone(a, 'll21-fc-side', 'purple');
      }, wait: 3800 },
      { line: fcAt('# The forgetting curve'), say: 'Plot what is kept against time. Right after learning, you have <b>100%</b>. Aiko has just learned 20 new words.', run: function (a) {
        a.draw('ll21-fc-ax ll21-fc-g50');
        a.show('ll21-fc-yt ll21-fc-y0 ll21-fc-y1 ll21-fc-y2 ll21-fc-xt ll21-fc-d0 ll21-fc-v0 ll21-fc-x0 ll21-fc-aiko ll21-fc-tag');
        aiko(a, 'just learned: 100%', 'blue', 'hap');
        card(a, 'll21-fc-side', '<div class="hd">The forgetting curve</div>' +
          '<div class="ll21-p">Each point: how much is still there after some time, with <b>no review</b> in between.</div>');
        tone(a, 'll21-fc-side', 'purple');
      }, wait: 3400 },
      { line: fcAt('- Steepest drop', '- About 58%'), say: 'The drop is <b>steepest at the start</b>: about 58% left after 20 minutes, 44% after one hour.', run: function (a) {
        fcPts(a, FC_STEEP);
        aiko(a, 'after 1 hour: ' + EB[2][1] + '%', 'amber', null);
        card(a, 'll21-fc-side', '<div class="hd">The first hour</div>' +
          '<div class="ll21-p">More than <b>half</b> is lost in the first hour. New memories are fragile.</div>');
        tone(a, 'll21-fc-side', 'amber');
      }, wait: 3600 },
      { line: fcAt('- About 34%'), say: 'By the <b>next day</b>, only about a third is left: ' + EB[4][1] + '%.', run: function (a) {
        fcPts(a, FC_DAY);
        aiko(a, 'next day: ' + EB[4][1] + '%', 'red', 'sad');
        card(a, 'll21-fc-side', '<div class="hd">One day later</div>' +
          '<div class="ll21-p">About <b>two thirds</b> gone after a single day without review.</div>');
        tone(a, 'll21-fc-side', 'red');
      }, wait: 3400 },
      { line: fcAt('- Then it flattens'), say: 'Then the curve <b>flattens</b>. What survives the first days fades slowly: about 21% after a month.', run: function (a) {
        fcPts(a, FC_TAIL);
        a.show('ll21-fc-z0 ll21-fc-z1');
        aiko(a, 'after a month: ' + EB[7][1] + '%', 'gray', 'sad');
        card(a, 'll21-fc-side', '<div class="hd">Two phases</div>' +
          '<div class="ll21-li red"><i>1</i>a steep drop in hours</div>' +
          '<div class="ll21-li green"><i>2</i>a slow fade over weeks</div>');
        tone(a, 'll21-fc-side', 'gray');
      }, wait: 3600 },
      { line: fcAt('- He measured “savings”', '  (the memory is weaker'), say: 'Ebbinghaus measured <b>savings</b>: how much faster relearning was. The memory was weaker, <b>not gone</b>.', run: function (a) {
        a.hide('ll21-fc-z0 ll21-fc-z1');
        card(a, 'll21-fc-side', '<div class="hd">What “34%” means</div>' +
          '<div class="ll21-p">One day later, relearning a list took about <b>a third less time</b> than learning it the first time.</div>' +
          '<div class="ll21-p">So a review is <b>quicker</b> than starting again.</div>');
        tone(a, 'll21-fc-side', 'blue');
        aiko(a, 'relearning is faster', 'blue', null);
      }, wait: 4000 },
      { line: fcAt('# What changes the slope', '- Meaning', '- Sleep'), say: 'Real material is not nonsense. <b>Meaning</b> and links to what you know make the curve gentler, and <b>sleep</b> helps memories settle.', run: function (a) {
        a.draw('ll21-fc-mean'); a.show('ll21-fc-mn');
        card(a, 'll21-fc-side', '<div class="hd">Gentler curve</div>' +
          '<div class="ll21-li green"><i>✓</i>link it to what you know</div>' +
          '<div class="ll21-li green"><i>✓</i>understand, don’t just repeat</div>' +
          '<div class="ll21-li green"><i>✓</i>sleep after studying</div>' +
          '<div class="ll21-cap">The dashed curve is illustrative, not measured.</div>');
        tone(a, 'll21-fc-side', 'green');
      }, wait: 3800 },
      { line: fcAt('- Each review makes'), say: 'The best lever: <b>review</b>. Each review resets the curve, and the next drop is <b>gentler</b>.', run: function (a) {
        card(a, 'll21-fc-side', '<div class="hd">Reviews on days 1, 3, 7</div>' + MINI +
          '<div class="ll21-cap"><b class="ll21-k green">green</b>: with reviews · <b class="ll21-k gray">gray</b>: no review<br>(illustrative model)</div>');
        tone(a, 'll21-fc-side', 'green');
        aiko(a, 'review → slower fade', 'green', 'hap');
      }, wait: 3800 },
      { line: fcAt('# So what?', '- Forgetting is normal', '- Plan reviews', '- A little forgetting'), say: 'Forgetting is <b>normal</b>. Plan your reviews before you forget, and the effort of remembering makes them stronger.', run: function (a) {
        a.hide('ll21-fc-side');
        a.show('ll21-fc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Active Recall ======================= */
  /* Roediger & Karpicke (2006), experiment 1: % of idea units recalled. [delay, reread, recall] */
  var RK = [['5 min', 81, 75], ['2 days', 54, 68], ['1 week', 42, 56]];
  if (!(RK[0][1] > RK[0][2] && RK[1][2] > RK[1][1] && RK[2][2] - RK[2][1] === 14)) throw new Error('active-recall: data');
  var rkLine = function (r) {
    return '- After ' + r[0] + ': ' + (r[1] > r[2] ? 'rereading' : 'recall') + ' did better (' + Math.max(r[1], r[2]) + '% vs ' + Math.min(r[1], r[2]) + '%)';
  };
  var arCode = [
    '# Active Recall',
    'Pull knowledge OUT of memory, not just in',
    '- Rereading and highlighting feel productive',
    '- But recognising is not the same as recalling',
    '  (the “fluency illusion”)',
    '',
    '# The testing effect',
    '- Roediger & Karpicke (2006): students read a text,',
    '  then reread it, or wrote down all they recalled',
    rkLine(RK[0]),
    rkLine(RK[1]),
    rkLine(RK[2]),
    '',
    '# How to do it',
    '- Close the book; write or say what you remember',
    '- Flashcards: question front, answer back',
    '- Answer first, then check: no peeking',
    '- Turn headings into questions',
    '- Use practice tests and past papers',
    '',
    '# Make it work',
    '- Effortful feels harder, but it sticks better',
    '- Check right away and fix mistakes',
    '- Keep missed cards until you get them right',
    '- Explain it out loud, as if teaching someone'
  ];
  var arAt = finder(arCode, 'active-recall');
  var BAR = 1.5; /* px per % */
  /* what Mia got down from memory: [text, ok] */
  var MIA = [['Ebbinghaus, 1885, nonsense syllables', 1], ['steepest drop in the first hours', 1], ['about a third left after a day', 1], ['what “savings” means?', 0]];
  var CONF = { ben: 90, mia: 55 };
  var meter = function (id) { return '<div class="ll21-mt"><span>how sure</span><div class="ll21-meter"><i id="' + id + '" style="width:0"></i></div><b id="' + id + 'v"></b></div>'; };
  var setMeter = function (a, id, v) { a.css(id, 'width', v + '%'); a.text(id + 'v', v + '%'); };
  var TXT = [[30, 50], [10, 70], [45, 35]]; /* faux text lines: [highlight start %, highlight width %] */
  var arBars = function (a, gs) {
    gs.forEach(function (g, i) {
      a.later(i * 350, function () {
        a.css('ll21-ar-b' + g + '0', 'height', RK[g][1] * BAR + 'px'); a.css('ll21-ar-b' + g + '1', 'height', RK[g][2] * BAR + 'px');
        a.show('ll21-ar-v' + g + '0 ll21-ar-v' + g + '1');
      });
    });
  };
  S.push({
    level: 'core', id: 'active-recall', title: 'Active Recall', pillar: 'Study skills', file: 'active-recall.md',
    tag: 'Don’t just reread: <b>close the book</b> and pull it out of memory. Testing yourself is how you learn.',
    code: arCode.join('\n'),
    html:
      I('ll21-ar-ch', 124, 12, 'same chapter: “How memory fades” · read once', { cls: 'll21-tag gray hidden' }) +
      fig('ll21-ar-ben', 36, 62, 'Ben', 'rereads', 'blue') +
      fig('ll21-ar-mia', 36, 228, 'Mia', 'recalls', 'green') +
      I('ll21-ar-bc', 124, 46, '<div class="hd">Ben · reread + highlight <em class="ll21-cnt" id="ll21-ar-rc">×1</em></div>' +
        TXT.map(function (t) { return '<div class="ll21-line"><i style="left:' + t[0] + '%;width:' + t[1] + '%"></i></div>'; }).join('') +
        meter('ll21-ar-cb'), { w: 340, cls: 'card blue hidden' }) +
      I('ll21-ar-il', 150, 178, 'recognising it ≠ recalling it', { w: 290, cls: 'll21-tag red hidden' }) +
      I('ll21-ar-mc', 124, 214, '<div class="hd">Mia · book closed, writes it down</div>' +
        MIA.map(function (m, k) {
          return '<div class="ll21-li ' + (m[1] ? 'green' : 'amber') + ' hidden" id="ll21-ar-m' + k + '"><i>' + (m[1] ? '✓' : '?') + '</i>' + m[0] + '</div>';
        }).join('') + meter('ll21-ar-cm'), { w: 340, cls: 'card green hidden' }) +
      I('ll21-ar-res', 490, 52, '<div class="hd">recall of the text (%)</div><div class="ll21-bars">' +
        RK.map(function (r, g) {
          return '<div class="ll21-grp"><div class="ll21-pair">' +
            [1, 2].map(function (c) {
              return '<div class="ll21-bc"><em class="hidden" id="ll21-ar-v' + g + (c - 1) + '">' + r[c] + '</em>' +
                '<span class="ll21-bar ' + (c === 1 ? 'blue' : 'green') + '" id="ll21-ar-b' + g + (c - 1) + '" style="height:0"></span></div>';
            }).join('') + '</div></div>';
        }).join('') + '</div><div class="ll21-glab">' + RK.map(function (r) { return '<small>' + r[0] + '</small>'; }).join('') + '</div>' +
        '<div class="ll21-leg"><span class="blue"><i></i>reread</span><span class="green"><i></i>recall</span></div>' +
        '<div class="ll21-cap">Roediger &amp; Karpicke, 2006</div>', { w: 290, cls: 'card gray hidden' }) +
      I('ll21-ar-win', 560, 350, '1 week: recall +' + (RK[2][2] - RK[2][1]) + ' points', { w: 200, cls: 'll21-tag green hidden' }) +
      /* view B */
      I('ll21-ar-fc', 50, 64, '<div class="ll21-fq"><small>front · question</small><b>Why is the forgetting curve steepest at the start?</b></div>' +
        '<div class="ll21-fa"><small>back · answer</small><b>New memories are fragile: most is lost in the first hours.</b></div>', { w: 400, h: 190, cls: 'll21-fc purple hidden' }) +
      I('ll21-ar-ft', 50, 276, 'answer first, on paper or out loud → then flip', { w: 400, cls: 'll21-tag purple hidden' }) +
      I('ll21-ar-side', 490, 52, '', { w: 290, cls: 'card gray hidden' }) +
      moral('ll21-ar-moral', 'Don’t just put it in: pull it out'),
    steps: [
      { line: arAt('# Active Recall', 'Pull knowledge OUT'), say: 'Ben and Mia read the same chapter once. Now each has 10 minutes to study it. They choose <b>different methods</b>.', run: function (a) {
        a.show('ll21-ar-ch ll21-ar-ben ll21-ar-mia');
      }, wait: 3200 },
      { line: arAt('- Rereading and highlighting'), say: 'Ben <b>rereads</b> and highlights. It feels smooth and easy, so he feels <b>sure</b> he knows it.', run: function (a) {
        a.show('ll21-ar-bc'); a.add('ll21-ar-bc', 'll21-hlon'); a.text('ll21-ar-rc', '×3');
        setMeter(a, 'll21-ar-cb', CONF.ben); mood(a, 'll21-ar-ben', 'hap');
      }, wait: 3400 },
      { line: arAt('- Close the book'), say: 'Mia <b>closes the book</b> and writes down everything she remembers. It is harder, and she feels less sure.', run: function (a) {
        a.show('ll21-ar-mc');
        MIA.forEach(function (m, k) { a.later(k * 300, function () { a.show('ll21-ar-m' + k); }); });
        setMeter(a, 'll21-ar-cm', CONF.mia);
      }, wait: 3800 },
      { line: arAt('- But recognising', '  (the “fluency'), say: 'Rereading feels fluent because the text looks <b>familiar</b>. But recognising is not recalling. Mia’s gap shows her what to check.', run: function (a) {
        a.show('ll21-ar-il'); a.flash('ll21-ar-il');
        a.add('ll21-ar-m3', 'glow');
      }, wait: 3800 },
      { line: arAt('# The testing effect', '- Roediger', '  then reread', '- After 5 min'), say: 'A classic study did exactly this. Tested <b>after 5 minutes</b>, the rereaders did a little better: ' + RK[0][1] + '% vs ' + RK[0][2] + '%.', run: function (a) {
        a.rm('ll21-ar-m3', 'glow');
        a.show('ll21-ar-res'); arBars(a, [0]);
      }, wait: 3800 },
      { line: arAt('- After 2 days', '- After 1 week'), say: 'But after <b>2 days</b> and <b>1 week</b>, recall won clearly: ' + RK[2][2] + '% vs ' + RK[2][1] + '% after a week. This is the <b>testing effect</b>.', run: function (a) {
        arBars(a, [1, 2]); a.show('ll21-ar-win');
        mood(a, 'll21-ar-ben', 'sad'); mood(a, 'll21-ar-mia', 'hap');
      }, wait: 4200 },
      { line: arAt('- Flashcards', '- Answer first'), say: '<b>Flashcards</b> make recall easy to practise. Read the question, <b>answer first</b>, then flip and check.', run: function (a) {
        a.hide('ll21-ar-ch ll21-ar-ben ll21-ar-mia ll21-ar-bc ll21-ar-mc ll21-ar-il ll21-ar-res ll21-ar-win');
        a.show('ll21-ar-fc ll21-ar-ft');
        a.later(1600, function () { a.add('ll21-ar-fc', 'll21-back'); a.flash('ll21-ar-fc'); });
        card(a, 'll21-ar-side', '<div class="hd">Ways to recall</div>' +
          '<div class="ll21-li green"><i>1</i>close the book, write it down</div>' +
          '<div class="ll21-li green"><i>2</i>flashcards: answer, then check</div>' +
          '<div class="ll21-li green"><i>3</i>practice tests, past papers</div>');
        tone(a, 'll21-ar-side', 'green');
      }, wait: 3800 },
      { line: arAt('- Turn headings', '- Use practice tests'), say: 'No cards? Turn every <b>heading into a question</b> and answer it before you read on.', run: function (a) {
        card(a, 'll21-ar-side', '<div class="hd">Headings → questions</div>' +
          '<div class="ll21-hq"><s>The forgetting curve</s><b>What does the forgetting curve show?</b></div>' +
          '<div class="ll21-hq"><s>Savings</s><b>Why is relearning faster?</b></div>' +
          '<div class="ll21-hq"><s>Sleep and memory</s><b>How does sleep help memory?</b></div>');
        tone(a, 'll21-ar-side', 'blue');
      }, wait: 3800 },
      { line: arAt('# Make it work', '- Effortful', '- Check right away', '- Keep missed', '- Explain it'), say: 'Recall feels harder, and that is the point. Check at once, fix mistakes, keep missed cards, and <b>explain it out loud</b>.', run: function (a) {
        card(a, 'll21-ar-side', '<div class="hd">Make it work</div>' +
          '<div class="ll21-li amber"><i>!</i>hard = working, not failing</div>' +
          '<div class="ll21-li blue"><i>✓</i>check at once, fix mistakes</div>' +
          '<div class="ll21-li blue"><i>↺</i>missed cards stay in the pile</div>' +
          '<div class="ll21-li purple"><i>◎</i>explain it as if teaching</div>');
        tone(a, 'll21-ar-side', 'purple');
        a.show('ll21-ar-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Spaced Repetition ======================= */
  var REV = [1, 3, 7, 14, 30];             /* review days after first learning (day 0) */
  var SREV = [0].concat(REV), SS = [1.5, 3, 6, 10.5, 24, 48]; /* illustrative stability (days) after each session */
  var CRAM_S = 2, END = 32;
  var SPRE = preReview(SREV, SS);
  var REVIEW_AT = SPRE[0];
  if (SPRE.some(function (r) { return Math.abs(r - REVIEW_AT) > 1e-9; }) || Math.abs(REVIEW_AT - Math.exp(-2 / 3)) > 1e-9 ||
    Math.exp(-END / CRAM_S) > 0.01 || Math.exp(-(END - 30) / SS[5]) < 0.9) throw new Error('spaced-repetition: model');
  /* rough guide (Cepeda et al., 2008): gap ≈ 10–20% of how long you need it */
  var GOAL = 90, GAP = [Math.round(GOAL * 0.1), Math.round(GOAL * 0.2)];
  if (GAP[0] !== 9 || GAP[1] !== 18) throw new Error('spaced-repetition: guide');
  var srCode = [
    '# Spaced Repetition',
    'Review just before you would forget',
    '',
    '# Cramming vs spacing',
    '- Cramming: all reviews in one sitting',
    '- Spacing: the same reviews spread over days',
    '- Same time spent; spaced memories last far longer',
    '',
    '# Expanding gaps',
    '- Review after ' + REV.join(', ') + ' days',
    '- Each good review: the next gap gets longer',
    '- Forgot it? Restart that card with a short gap',
    '- Gap ≈ 10–20% of how long you need it',
    '  (rough guide, Cepeda et al., 2008)',
    '',
    '# The Leitner box',
    '- 5 boxes: box 1 daily … box 5 monthly',
    '- Correct → the card moves up one box',
    '- Wrong → back to box 1',
    '',
    '# SRS apps do the scheduling',
    '- They show only the cards due today',
    '- Rate each answer honestly: again / hard / good',
    '',
    '# Tips',
    '- A little every day beats a weekly marathon',
    '- Keep the daily review count manageable',
    '- One fact per card; make your own cards'
  ];
  var srAt = finder(srCode, 'spaced-repetition');
  var SX = function (t) { return 120 + 340 * Math.sqrt(t / END); }, SY = function (r) { return 330 - 180 * r; };
  var RY = SY(REVIEW_AT).toFixed(1);
  /* Leitner boxes: [label, interval]; cards: [kanji, reading, box, slot] */
  var BOX = [['box 1', 'every day'], ['box 2', '3 days'], ['box 3', '1 week'], ['box 4', '2 weeks'], ['box 5', '1 month']];
  var KC = [['山', 'yama', 2, 0], ['森', 'mori', 1, 0], ['駅', 'eki', 1, 1], ['働', 'hataraku', 0, 0], ['曜', 'yō', 3, 0], ['川', 'kawa', 4, 0]];
  var BX = function (b) { return 30 + b * 88; };
  var KX = function (b) { return BX(b) + 8; }, KY = function (s) { return 158 + s * 64; };
  var UP = 1, DOWN = 4; /* card indexes: 森 answered right, 曜 answered wrong */
  if (BOX.length !== 5 || KC[UP][2] !== 1 || KC[DOWN][2] !== 3) throw new Error('spaced-repetition: box data');
  var VIEW_A = 'll21-sr-rl0 ll21-sr-rl1 ll21-sr-cram ll21-sr-yl0 ll21-sr-yl1 ll21-sr-xt ' +
    SREV.map(function (t, k) { return 'll21-sr-d' + k + ' ll21-sr-x' + k; }).join(' ') + ' ' + REV.map(function (t, k) { return 'll21-sr-g' + k; }).join(' ') + ' ll21-sr-rv';
  var VIEW_B = 'll21-sr-lt ll21-sr-res ' + BOX.map(function (b, k) { return 'll21-sr-b' + k; }).join(' ') + ' ' + KC.map(function (c, k) { return 'll21-sr-k' + k; }).join(' ');
  S.push({
    level: 'core', id: 'spaced-repetition', title: 'Spaced Repetition', pillar: 'Review', file: 'spaced-repetition.md',
    tag: 'Same study time, spread out: review just <b>before you forget</b>, with gaps that <b>grow</b>.',
    code: srCode.join('\n'),
    html: svg(
      wire('ll21-sr-ax', 'M 110 146 L 110 330 L 468 330', { cls: 'll21-axis', marker: 'none' }) +
      wire('ll21-sr-line', 'M 110 ' + RY + ' L 468 ' + RY, { cls: 'll21-cv amber dashed', marker: 'none' }) +
      wire('ll21-sr-c0', pathOf(decay([0], [CRAM_S], END, 60), SX, SY), { cls: 'll21-cv red', marker: 'none' }) +
      wire('ll21-sr-c1', pathOf(decay(SREV, SS, END, 18), SX, SY), { cls: 'll21-cv green', marker: 'none' })) +
      I('ll21-sr-rl0', 14, 48, 'cram', { w: 84, cls: 'll21-rowl red hidden' }) +
      I('ll21-sr-rl1', 14, 94, 'spaced', { w: 84, cls: 'll21-rowl green hidden' }) +
      I('ll21-sr-cram', 112, 44, '6 sessions on day 0', { cls: 'll21-tag red hidden' }) +
      SREV.map(function (t, k) {
        return I('ll21-sr-d' + k, SX(t) - 8, 96, '', { w: 16, h: 16, cls: 'll21-dot green hidden' }) +
          I('ll21-sr-x' + k, SX(t) - 22, 338, 'day ' + t, { w: 44, cls: 'll21-xl hidden' });
      }).join('') +
      REV.map(function (t, k) {
        return I('ll21-sr-g' + k, (SX(SREV[k]) + SX(t)) / 2 - 22, 118, '+' + (t - SREV[k]) + ' d', { w: 44, cls: 'll21-gap hidden' });
      }).join('') +
      I('ll21-sr-yl0', 52, SY(1) - 8, '100%', { w: 50, cls: 'll21-yl hidden' }) +
      I('ll21-sr-yl1', 52, SY(0) - 8, '0%', { w: 50, cls: 'll21-yl hidden' }) +
      I('ll21-sr-xt', 150, 362, 'remembered over time · illustrative model', { w: 300, cls: 'll21-xl ll21-xt hidden' }) +
      I('ll21-sr-rv', 360, Math.round(SY(REVIEW_AT)) + 5, 'review point', { w: 96, cls: 'll21-zone amber hidden' }) +
      /* view B: Leitner box */
      I('ll21-sr-lt', 30, 50, 'Aiko’s Leitner box · kanji cards', { cls: 'll21-tag purple hidden' }) +
      BOX.map(function (b, k) {
        return I('ll21-sr-b' + k, BX(k), 96, '<b>' + b[0] + '</b><small>' + b[1] + '</small>', { w: 80, h: 236, cls: 'll21-box ' + ['red', 'amber', 'blue', 'purple', 'green'][k] + ' hidden' });
      }).join('') +
      KC.map(function (c, k) {
        return I('ll21-sr-k' + k, KX(c[2]), KY(c[3]), '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 64, h: 54, cls: 'll21-kc gray hidden' });
      }).join('') +
      I('ll21-sr-res', 30, 344, '', { w: 432, cls: 'll21-tag gray hidden' }) +
      I('ll21-sr-side', 490, 52, '', { w: 290, cls: 'card gray hidden' }) +
      fig('ll21-sr-aiko', 506, 300, 'Aiko', 'JLPT N3 kanji', 'blue') +
      I('ll21-sr-tag', 584, 318, '', { w: 196, cls: 'll21-tag blue hidden' }) +
      moral('ll21-sr-moral', 'Review a little, often, just before you forget'),
    steps: [
      { line: srAt('# Spaced Repetition', 'Review just before'), say: 'Aiko must learn <b>50 kanji</b> for the JLPT. She has time for <b>6 short study sessions</b>. When should they happen?', run: function (a) {
        a.show('ll21-sr-aiko ll21-sr-tag ll21-sr-rl0 ll21-sr-rl1 ll21-sr-yl0 ll21-sr-yl1 ll21-sr-xt');
        a.draw('ll21-sr-ax');
        a.text('ll21-sr-tag', '50 kanji · 6 sessions');
        card(a, 'll21-sr-side', '<div class="hd">Two plans, same effort</div>' +
          '<div class="ll21-li red"><i>A</i>cram: all 6 sessions in one day</div>' +
          '<div class="ll21-li green"><i>B</i>space: 6 sessions over a month</div>');
      }, wait: 3400 },
      { line: srAt('- Cramming'), say: '<b>Cramming</b>: all six sessions on one day. It feels great that night, but the memory falls fast.', run: function (a) {
        a.show('ll21-sr-cram'); a.draw('ll21-sr-c0'); a.show('ll21-sr-x0');
        card(a, 'll21-sr-side', '<div class="hd">Plan A · cram</div>' +
          '<div class="ll21-p">Strong for a day. One curve, one steep drop: by next week <b>most is gone</b>.</div>');
        tone(a, 'll21-sr-side', 'red'); mood(a, 'll21-sr-aiko', 'sad');
      }, wait: 3600 },
      { line: srAt('- Spacing', '- Same time spent'), say: '<b>Spacing</b>: the same six sessions spread out. Each review lifts the curve back up, and it falls <b>more slowly</b> each time.', run: function (a) {
        SREV.forEach(function (t, k) { a.later(k * 220, function () { a.show('ll21-sr-d' + k + ' ll21-sr-x' + k); }); });
        a.draw('ll21-sr-c1');
        card(a, 'll21-sr-side', '<div class="hd">Plan B · space</div>' +
          '<div class="ll21-p">Same total time. On the last day the spaced plan is <b>still strong</b>; the crammed one is mostly forgotten.</div>');
        tone(a, 'll21-sr-side', 'green'); mood(a, 'll21-sr-aiko', 'hap');
      }, wait: 3800 },
      { line: srAt('# Expanding gaps', '- Review after', '- Each good review'), say: 'The gaps <b>grow</b>: 1, 2, 4, 7, then 16 days. Each review catches the memory at about the same point, <b>just before</b> it fades.', run: function (a) {
        REV.forEach(function (t, k) { a.later(k * 220, function () { a.show('ll21-sr-g' + k); }); });
        a.draw('ll21-sr-line'); a.show('ll21-sr-rv');
        card(a, 'll21-sr-side', '<div class="hd">Expanding gaps</div>' +
          '<div class="ll21-p">Each successful review makes the memory last longer, so the <b>next review can wait longer</b>.</div>' +
          '<div class="ll21-cap">Some forgetting before a review is useful: the effort strengthens memory.</div>');
        tone(a, 'll21-sr-side', 'amber');
      }, wait: 4000 },
      { line: srAt('- Gap ≈', '  (rough guide'), say: 'How big should gaps get? A rough guide: about <b>10–20%</b> of how long you need to remember it.', run: function (a) {
        card(a, 'll21-sr-side', '<div class="hd">Rough guide</div>' +
          '<div class="ll21-p">Exam in <b>' + GOAL + ' days</b> → by then, gaps of about <b>' + GAP[0] + '–' + GAP[1] + ' days</b>.</div>' +
          '<div class="ll21-p">Need it for years? Keep reviewing, with gaps of months.</div>' +
          '<div class="ll21-cap">Cepeda et al., 2008</div>');
        tone(a, 'll21-sr-side', 'blue');
        a.text('ll21-sr-tag', 'exam in ' + GOAL + ' days');
      }, wait: 3800 },
      { line: srAt('# The Leitner box', '- 5 boxes'), say: 'A simple way to run this on paper: the <b>Leitner box</b>. Five boxes, each reviewed less often than the one before.', run: function (a) {
        a.hide(VIEW_A); a.rm('ll21-sr-ax ll21-sr-line ll21-sr-c0 ll21-sr-c1', 'drawn');
        a.show('ll21-sr-lt');
        BOX.forEach(function (b, k) { a.later(k * 180, function () { a.show('ll21-sr-b' + k); }); });
        KC.forEach(function (c, k) { a.later(900 + k * 120, function () { a.show('ll21-sr-k' + k); }); });
        card(a, 'll21-sr-side', '<div class="hd">How it works</div>' +
          '<div class="ll21-p">New cards start in box 1. You only study a box on its day.</div>');
        tone(a, 'll21-sr-side', 'purple'); a.text('ll21-sr-tag', 'today: boxes 1, 2 and 4');
      }, wait: 3800 },
      { line: srAt('- Correct →'), say: 'Aiko sees <b>森</b> and answers “mori”. Correct, so the card moves <b>up</b> to box 3: next review in a week.', run: function (a) {
        a.move('ll21-sr-k' + UP, KX(2), KY(1)); tone(a, 'll21-sr-k' + UP, 'green');
        a.show('ll21-sr-res'); a.text('ll21-sr-res', '森 mori ✓ correct → up to box 3 · next review in 1 week'); tone(a, 'll21-sr-res', 'green');
        card(a, 'll21-sr-side', '<div class="hd">Correct</div><div class="ll21-p">Move the card <b>up one box</b>. It now waits longer.</div>');
        tone(a, 'll21-sr-side', 'green'); mood(a, 'll21-sr-aiko', 'hap');
      }, wait: 3600 },
      { line: srAt('- Wrong →', '- Forgot it?'), say: 'Then <b>曜</b>: she can’t recall it. Wrong, so it goes <b>back to box 1</b>, to be seen again tomorrow.', run: function (a) {
        a.move('ll21-sr-k' + DOWN, KX(0), KY(1)); tone(a, 'll21-sr-k' + DOWN, 'red'); a.flash('ll21-sr-k' + DOWN, 'shake');
        a.text('ll21-sr-res', '曜 yō ✗ forgotten → back to box 1 · see it again tomorrow'); tone(a, 'll21-sr-res', 'red');
        card(a, 'll21-sr-side', '<div class="hd">Wrong</div><div class="ll21-p">Back to <b>box 1</b>. Hard cards get seen often; easy ones rarely. No guilt: that is the system working.</div>');
        tone(a, 'll21-sr-side', 'red'); mood(a, 'll21-sr-aiko', null);
      }, wait: 3800 },
      { line: srAt('# SRS apps', '- They show only', '- Rate each answer'), say: 'Flashcard apps with <b>spaced repetition (SRS)</b> do the scheduling for you. Just rate each answer <b>honestly</b>.', run: function (a) {
        card(a, 'll21-sr-side', '<div class="hd">SRS app · today</div>' +
          '<div class="ll21-p">It shows only the cards <b>due today</b>.</div>' +
          '<div class="ll21-p">How well did you recall it?</div>' +
          '<div class="row"><span class="chip red">again</span><span class="chip amber">hard</span><span class="chip green">good</span><span class="chip blue">easy</span></div>' +
          '<div class="ll21-cap">“good” → longer gap · “again” → back to a short gap</div>');
        tone(a, 'll21-sr-side', 'blue'); a.text('ll21-sr-tag', 'due today: 20 cards');
      }, wait: 3800 },
      { line: srAt('# Tips', '- A little every', '- Keep the daily', '- One fact'), say: 'A little <b>every day</b> beats a weekly marathon. Keep the daily load small, one fact per card, and review just before you forget.', run: function (a) {
        a.hide('ll21-sr-res');
        card(a, 'll21-sr-side', '<div class="hd">Tips</div>' +
          '<div class="ll21-li green"><i>1</i>a little every day</div>' +
          '<div class="ll21-li green"><i>2</i>limit new cards per day</div>' +
          '<div class="ll21-li green"><i>3</i>one fact per card</div>' +
          '<div class="ll21-li green"><i>4</i>make your own cards</div>');
        tone(a, 'll21-sr-side', 'green'); mood(a, 'll21-sr-aiko', 'hap');
        a.show('ll21-sr-moral');
      }, wait: 3800 }
    ]
  });
  if (VIEW_B.split(' ').length !== 2 + BOX.length + KC.length) throw new Error('spaced-repetition: view ids');

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'forgetting-curve': {
      facts: [
        ['Forgetting curve', 'how much of something learned is kept over time without review: a steep early drop, then a slow fade'],
        ['Ebbinghaus (1885)', '<i>Über das Gedächtnis</i> (Memory): the first careful experiments on learning and forgetting, done on himself'],
        ['Savings', 'how much less time it takes to relearn something: a sign the memory is weaker, not gone'],
        ['Replication', 'Murre &amp; Dros (2015) repeated the experiment and found a very similar curve'],
        ['Sleep', 'sleep helps consolidate new memories; studying then sleeping often beats studying then staying up'],
        ['Desirable difficulty', 'Robert Bjork’s idea: retrieving something that has partly faded strengthens it more than an easy review']
      ],
      pitfalls: [
        'Reading the exact percentages as universal: they were for nonsense syllables; meaningful material fades more slowly.',
        'Thinking forgetting means you are “bad at remembering”: everyone’s memory works this way.',
        'Reviewing only once, right before a test.',
        'Studying late and cutting sleep to “save time”.'
      ],
      uses: [
        'Schedule a short review the same day or the next day after a class.',
        'Plan vocabulary reviews (e.g. JLPT words) on days 1, 3 and 7.',
        'After a training course at work, write a summary from memory the next morning.',
        'Explain to a team why one onboarding session is not enough.'
      ],
      interview: [
        { q: 'What does the forgetting curve tell you about how to study?', a: 'Most forgetting happens soon after learning, then it slows. So review early (within a day), then at growing intervals, and make the material meaningful to slow the fade.' },
        { q: 'If we forget so fast, why is review worth it?', a: 'Because the memory is weaker, not gone: relearning is faster (Ebbinghaus’s savings), and each review makes the next decline gentler.' }
      ]
    },
    'active-recall': {
      facts: [
        ['Active recall', 'retrieving information from memory (answering, writing, explaining) instead of re-reading it'],
        ['Testing effect', 'practising retrieval improves long-term memory more than restudying the same material'],
        ['Roediger &amp; Karpicke (2006)', 'restudy won at 5 minutes, but recall practice won after 2 days and 1 week'],
        ['Fluency illusion', 'familiar text feels easy to read, which we mistake for knowing it'],
        ['Dunlosky et al. (2013)', 'a big review rated practice testing and spaced practice “high utility”; highlighting and rereading “low utility”'],
        ['Feedback', 'checking answers right after recall fixes errors before they stick']
      ],
      pitfalls: [
        'Peeking at the answer before really trying.',
        'Flashcards that only test recognition (multiple choice) instead of recall.',
        'Dropping a card after one correct answer.',
        'Judging learning by how easy studying feels.'
      ],
      uses: [
        'Close the book after each section and write three key points.',
        'Turn headings and slide titles into questions.',
        'Do past papers under exam conditions, then review mistakes.',
        'After a meeting or training session, write down what you remember before checking notes.'
      ],
      interview: [
        { q: 'Why is rereading less effective than self-testing?', a: 'Rereading builds familiarity, which feels like knowing. Self-testing practises the actual skill you need (retrieving), strengthens the memory and shows you the gaps.' },
        { q: 'How would you add active recall to a busy study day?', a: 'Replace part of rereading with retrieval: after each section, close the notes and write or say the key points, then check. Use flashcards in short breaks.' }
      ]
    },
    'spaced-repetition': {
      facts: [
        ['Spacing effect', 'reviews spread over time give longer-lasting memory than the same reviews massed together'],
        ['Cepeda et al. (2006)', 'a review of hundreds of studies confirmed the spacing effect across many materials'],
        ['Optimal gap', 'Cepeda et al. (2008): the best gap grows with how long you must remember; roughly 10–20% of it, less for very long goals'],
        ['Leitner system', 'Sebastian Leitner’s 1970s box method: correct cards move up to less frequent boxes, wrong ones go back to box 1'],
        ['SRS', 'spaced repetition software schedules each card from your ratings (SuperMemo’s SM-2 algorithm, late 1980s, inspired many apps)'],
        ['Retrieval + spacing', 'spaced repetition works best when each review is active recall, not rereading']
      ],
      pitfalls: [
        'Adding too many new cards a day, then facing a huge review pile.',
        'Skipping days, then trying to catch up in one marathon.',
        'Rating answers “good” when you were not sure.',
        'Cards with several facts, or copied cards you do not understand.'
      ],
      uses: [
        'JLPT vocabulary and kanji with an SRS app, 15 minutes a day.',
        'Exam preparation: plan topic reviews at growing gaps up to the exam.',
        'Work knowledge: commands, product facts, customer names.',
        'A team quiz on key procedures a day, a week and a month after training.'
      ],
      interview: [
        { q: 'You have 6 hours to study for an exam in 3 weeks. How do you use them?', a: 'Not in one block. Split them into short sessions: learn early, review after a day, a few days, a week, and again before the exam, using self-testing each time.' },
        { q: 'How does a Leitner box decide what to review?', a: 'Each box has a schedule (daily, every 3 days, weekly…). Correct cards move up a box and are seen less often; wrong ones go back to box 1. Effort goes where you need it.' }
      ]
    }
  });
})();
