/* AI Literacy for Non-engineers track — Foundations (level 'core'): what AI, machine learning and LLMs are,
 * learning from examples, predictions not facts, what AI is good and bad at.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: notes are [key, text] pairs and steps find their
 * lines by key with `at` (it throws if a key is missing), so English and Japanese stay aligned.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Classes and ids start with tailiteracy-c- (kit: tailiteracy-k-; CSS: core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (all) {
    var ALL = all.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      var off = ALL.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  var bar = function (id, label) {
    return '<div class="tailiteracy-k-brow"><span>' + label + '</span><div class="tailiteracy-k-track"><i class="tailiteracy-k-fill" id="' + id +
      '"></i></div><b id="' + id + '-v"></b></div>';
  };
  var setBar = function (a, id, pct, t) { a.css(id, 'width', pct + '%'); a.text(id + '-v', pct + '%'); tone(a, id, t || 'blue'); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var S = [];

  /* ======================= 1. AI, ML and LLMs in plain words ======================= */
  var n1 = notes('what-is-ai', [
    ['h1', '# AI, ML and LLMs in Plain Words'],
    ['p1', 'AI: computers doing tasks that need judgement'],
    ['b1', ''],
    ['h2', '# Two ways to teach a computer'],
    ['r1', '- Rules: a person writes every “if… then…”'],
    ['r2', '- Rules break on unusual cases'],
    ['r3', '- Learning: show examples, it finds the pattern'],
    ['b2', ''],
    ['h3', '# The family, from big to small'],
    ['f1', '- Machine learning: learns from examples'],
    ['f2', '- Deep learning: many layers of patterns'],
    ['f3', '- LLMs: trained on huge amounts of text'],
    ['b3', ''],
    ['h4', '# Where you meet it'],
    ['u1', '- Spam filters, photo search, map times'],
    ['u2', '- Chatbots and writing assistants'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Pattern-finding from examples, not magic']
  ]);
  /* labelled examples the learner sees: [text, happy?] */
  var W_EX = [
    ['“Arrived broken. I want a refund.”', false],
    ['“Great service, thank you!”', true],
    ['“Still waiting after two weeks.”', false],
    ['“Works perfectly, thanks.”', true]
  ];
  if (W_EX.length !== 4 || W_EX.filter(function (e) { return e[1]; }).length !== 2) throw new Error('what-is-ai: data');
  var p1 = painter('tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-dl tailiteracy-c-w-llm tailiteracy-c-w-rules tailiteracy-c-w-m1 ' +
    'tailiteracy-c-w-ex tailiteracy-c-w-m2 tailiteracy-c-w-chat tailiteracy-c-w-uses tailiteracy-c-w-moral');
  var nest = function (id, x, y, w, h, t, head, sub) {
    return I(id, x, y, '<div class="hd">' + head + '</div><div class="tailiteracy-k-sub">' + sub + '</div>',
      { w: w, h: h, cls: 'card ' + t + ' tailiteracy-c-nest tailiteracy-k-wrap hidden' });
  };
  S.push({
    level: 'core', id: 'what-is-ai', title: 'AI, ML and LLMs in Plain Words', pillar: 'Basics', file: 'what-is-ai.md',
    tag: 'AI is a family: <b>machine learning</b> learns from examples, and <b>LLMs</b> are the text-writing branch.',
    code: n1.code,
    html:
      nest('tailiteracy-c-w-ai', 20, 14, 370, 368, 'blue', 'Artificial intelligence (AI)', 'Computers doing tasks that need judgement') +
      nest('tailiteracy-c-w-ml', 38, 88, 334, 286, 'green', 'Machine learning', 'Learns the pattern from examples') +
      nest('tailiteracy-c-w-dl', 56, 162, 298, 204, 'purple', 'Deep learning', 'Many layers of pattern-finding') +
      nest('tailiteracy-c-w-llm', 74, 236, 262, 122, 'amber', 'Large language models', 'Learned from huge amounts of text; they write') +
      I('tailiteracy-c-w-rules', 410, 14, '<div class="hd">Way 1 · write rules</div>' +
        '<div class="tailiteracy-k-line">If an email says “refund” → it is a complaint</div>', { w: 370, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-w-m1', 410, 106, '<div class="tailiteracy-k-line">“Love it! No refund needed.”</div>' +
        '<div class="tailiteracy-c-res"><span class="tailiteracy-k-tag red">rule says: complaint ✗</span></div>', { w: 370, cls: 'card red hidden' }) +
      I('tailiteracy-c-w-ex', 410, 14, '<div class="hd">Way 2 · learn from examples</div>' +
        W_EX.map(function (e) {
          return '<div class="tailiteracy-k-line tailiteracy-c-tk"><span>' + e[0] + '</span><span class="tailiteracy-k-tag ' + (e[1] ? 'green' : 'red') + '">' + (e[1] ? '☺' : '☹') + '</span></div>';
        }).join(''), { w: 370, cls: 'card green tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-w-m2', 410, 200, '<div class="tailiteracy-c-tk"><span>“Love it! No refund needed.”</span><span class="tailiteracy-k-tag green">learned: happy ✓</span></div>',
        { w: 370, cls: 'card green hidden' }) +
      I('tailiteracy-c-w-chat', 410, 14, '<div class="hd">An LLM chatbot</div>' +
        '<div class="tailiteracy-k-line">You: Sum up this customer email in one line.</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-hot">Bot: The customer is happy and needs no refund.</div>', { w: 370, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-w-uses', 410, 162, '<div class="hd">You already use them</div><div class="tailiteracy-k-chips">' +
        '<span class="chip green">Spam filter</span><span class="chip green">Map arrival time</span>' +
        '<span class="chip purple">Photo search by face</span><span class="chip purple">Voice typing</span>' +
        '<span class="chip amber">Chatbots</span><span class="chip amber">Writing assistants</span></div>' +
        '<div class="tailiteracy-k-sub" style="margin-top:8px">Colour = the box it belongs to</div>', { w: 370, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-c-w-moral', 'Today’s AI is pattern-finding learned from examples: useful, not magic'),
    steps: [
      { line: n1.at('h1', 'p1'), say: '<b>AI</b> is a broad name for computers doing tasks that normally need human judgement: sorting, recognising, writing.', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai'); a.flash('tailiteracy-c-w-ai');
      }, wait: 3400 },
      { line: n1.at('h2', 'r1'), say: 'The old way is to write <b>rules</b>. A person decides: “if an email says ‘refund’, it is a complaint.”', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-rules'); a.flash('tailiteracy-c-w-rules');
      }, wait: 3400 },
      { line: n1.at('r2'), say: 'Real life breaks rules. This happy customer writes “refund”, so the rule wrongly calls it a <b>complaint</b>.', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-rules tailiteracy-c-w-m1'); a.flash('tailiteracy-c-w-m1');
      }, wait: 3600 },
      { line: n1.at('r3', 'f1'), say: '<b>Machine learning</b> is the other way: show the computer many labelled examples and let it find the pattern itself.', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-ex'); a.flash('tailiteracy-c-w-ml tailiteracy-c-w-ex');
      }, wait: 3800 },
      { line: n1.at('r3'), say: 'After thousands of happy and unhappy emails, it reads the whole message, not one word, and sorts this one as <b>happy</b>.', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-ex tailiteracy-c-w-m2'); a.flash('tailiteracy-c-w-m2');
      }, wait: 3600 },
      { line: n1.at('f2'), say: '<b>Deep learning</b> is machine learning with many layers of pattern-finding. It is what made photos, speech and text usable.', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-dl'); a.flash('tailiteracy-c-w-dl');
      }, wait: 3600 },
      { line: n1.at('f3'), say: '<b>Large language models</b> (LLMs) are deep learning trained on huge amounts of text. They continue text, so they can chat and write.', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-dl tailiteracy-c-w-llm tailiteracy-c-w-chat'); a.flash('tailiteracy-c-w-llm tailiteracy-c-w-chat');
      }, wait: 4000 },
      { line: n1.at('h4', 'u1', 'u2'), say: 'You already use the whole family: spam filters, map arrival times, photo search, voice typing and chatbots.', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-dl tailiteracy-c-w-llm tailiteracy-c-w-chat tailiteracy-c-w-uses'); a.flash('tailiteracy-c-w-uses');
      }, wait: 3800 },
      { line: n1.at('h5', 't1'), say: 'Today’s AI is mostly <b>pattern-finding learned from examples</b>. Useful, but not magic and not a mind.', run: function (a) {
        p1(a, 'tailiteracy-c-w-ai tailiteracy-c-w-ml tailiteracy-c-w-dl tailiteracy-c-w-llm tailiteracy-c-w-chat tailiteracy-c-w-uses tailiteracy-c-w-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Learning from examples ======================= */
  var n2 = notes('learning-from-examples', [
    ['h1', '# Learning from Examples'],
    ['p1', 'Task: spot urgent support tickets'],
    ['b1', ''],
    ['h2', '# 1. People label examples'],
    ['l1', '- Each old ticket gets a label: urgent or not'],
    ['b2', ''],
    ['h3', '# 2. The model finds the pattern'],
    ['m1', '- Words seen in urgent tickets: + points'],
    ['m2', '- Words seen in calm tickets: − points'],
    ['b3', ''],
    ['h4', '# 3. It scores new tickets'],
    ['s1', '- Add up the points: above 0 = urgent'],
    ['s2', '- Close to 0 = unsure: a person decides'],
    ['b4', ''],
    ['h5', '# What goes wrong'],
    ['w1', '- Wrong labels teach the wrong lesson'],
    ['w2', '- Few examples = weak pattern'],
    ['b5', ''],
    ['h6', '# Takeaway'],
    ['t1', '- It learns what the examples show, nothing more']
  ]);
  /* old tickets: [text, urgent?, words it contains] */
  var L_EX = [
    ['Site is down, nobody can log in', true, ['down']],
    ['Customers can’t pay at checkout', true, ['cant', 'pay']],
    ['Thanks for the quick help!', false, ['thanks']],
    ['Small typo on the pricing page', false, ['typo']],
    ['Payment page down since 9:00', true, ['pay', 'down']],
    ['Thanks, the invoice arrived', false, ['thanks']]
  ];
  var L_WORDS = ['down', 'cant', 'pay', 'thanks', 'typo'];
  var L_SHOW = { down: '“down”', cant: '“can’t”', pay: '“pay”', thanks: '“thanks”', typo: '“typo”' };
  /* score of a word = urgent tickets with it − calm tickets with it; flip = labels after a careless labeller */
  var lScore = function (w, flip) {
    return L_EX.reduce(function (s, e, k) {
      if (e[2].indexOf(w) < 0) return s;
      var urgent = flip && flip.indexOf(k) >= 0 ? !e[1] : e[1];
      return s + (urgent ? 1 : -1);
    }, 0);
  };
  var FLIP = [2, 5];
  var SC = L_WORDS.map(function (w) { return lScore(w); });
  var SCF = L_WORDS.map(function (w) { return lScore(w, FLIP); });
  /* new tickets: [text, words] */
  var L_NEW = [
    ['Checkout down: customers can’t pay', ['down', 'cant', 'pay']],
    ['Thanks! One small typo in the FAQ', ['thanks', 'typo']],
    ['No rush, thanks, but the export is down', ['thanks', 'down']]
  ];
  var tot = function (words, sc) { return sum(words.map(function (w) { return sc[L_WORDS.indexOf(w)]; })); };
  var TA = tot(L_NEW[0][1], SC), TB = tot(L_NEW[1][1], SC), TC = tot(L_NEW[2][1], SC), TBF = tot(L_NEW[1][1], SCF);
  if (SC.join() !== '2,1,2,-2,-1' || SCF.join() !== '2,1,2,2,-1' || TA !== 5 || TB !== -3 || TC !== 0 || TBF !== 1) throw new Error('learning-from-examples: data');
  /* test results: share sorted correctly in PaperKite's (fictional) test, by number of examples */
  var L_ACC = [['6 examples', 55], ['600 examples', 83], ['60,000 examples', 94]];
  var sgn = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v); };
  var p2 = painter('tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0 tailiteracy-c-l-n1 tailiteracy-c-l-n2 tailiteracy-c-l-acc tailiteracy-c-l-moral');
  var ticket = function (k) {
    return I('tailiteracy-c-l-n' + k, 548, 14 + k * 112, '<div class="tailiteracy-k-sub">New ticket</div><div class="tailiteracy-k-line">' + L_NEW[k][0] + '</div>' +
      '<div class="tailiteracy-c-sum" id="tailiteracy-c-l-s' + k + '"></div>', { w: 232, cls: 'card gray tailiteracy-k-wrap hidden' });
  };
  var scoreLine = function (words, sc) { return words.map(function (w) { return sgn(sc[L_WORDS.indexOf(w)]); }).join(' ') + ' = ' + sgn(tot(words, sc)); };
  var setLabels = function (a, flip) {
    L_EX.forEach(function (e, k) {
      var urgent = flip && flip.indexOf(k) >= 0 ? !e[1] : e[1];
      a.text('tailiteracy-c-l-t' + k, urgent ? 'urgent' : 'calm'); tone(a, 'tailiteracy-c-l-t' + k, urgent ? 'red' : 'green');
      a.rm('tailiteracy-c-l-t' + k, 'tailiteracy-k-off');
      a.rm('tailiteracy-c-l-x' + k, 'tailiteracy-k-bad'); if (flip && flip.indexOf(k) >= 0) a.add('tailiteracy-c-l-x' + k, 'tailiteracy-k-bad');
    });
  };
  var setScores = function (a, sc) {
    L_WORDS.forEach(function (w, k) { a.text('tailiteracy-c-l-w' + k, sgn(sc[k])); tone(a, 'tailiteracy-c-l-w' + k, sc[k] > 0 ? 'red' : 'green'); });
  };
  var VT = [['red', 'urgent'], ['green', 'calm'], ['amber', 'unsure']];
  var verdict = function (a, k, sc) {
    var v = tot(L_NEW[k][1], sc), id = 'tailiteracy-c-l-n' + k;
    var vt = v > 0 ? 0 : v < 0 ? 1 : 2;
    a.text('tailiteracy-c-l-s' + k, scoreLine(L_NEW[k][1], sc) + ' <span class="tailiteracy-k-tag ' + VT[vt][0] + '">' + VT[vt][1] + '</span>');
    tone(a, id, v > 0 ? 'red' : v < 0 ? 'green' : 'amber');
  };
  S.push({
    level: 'core', id: 'learning-from-examples', title: 'Learning from Examples', pillar: 'Basics', file: 'learning.md',
    tag: 'A model finds the pattern in <b>labelled examples</b>, so it learns exactly what those examples show.',
    code: n2.code,
    html:
      I('tailiteracy-c-l-ex', 20, 14, '<div class="hd">Old tickets, labelled by the team</div>' +
        L_EX.map(function (e, k) {
          return '<div class="tailiteracy-k-line tailiteracy-c-tk" id="tailiteracy-c-l-x' + k + '"><span>' + e[0] + '</span><span class="tailiteracy-k-tag tailiteracy-k-off" id="tailiteracy-c-l-t' + k + '"></span></div>';
        }).join(''), { w: 316, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-l-sc', 350, 14, '<div class="hd">Points it learned</div>' +
        L_WORDS.map(function (w, k) {
          return '<div class="tailiteracy-k-line tailiteracy-c-score"><span>' + L_SHOW[w] + '</span><span class="tailiteracy-k-tag" id="tailiteracy-c-l-w' + k + '"></span></div>';
        }).join(''), { w: 184, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      ticket(0) + ticket(1) + ticket(2) +
      I('tailiteracy-c-l-acc', 20, 276, '<div class="hd">More good examples, better sorting (test result)</div>' +
        L_ACC.map(function (r, k) { return bar('tailiteracy-c-l-b' + k, r[0]); }).join(''), { w: 514, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-c-l-moral', 'A model learns what its examples show, nothing more'),
    steps: [
      { line: n2.at('h1', 'p1'), say: 'PaperKite’s support team gets hundreds of tickets a day. They want a model that spots the <b>urgent</b> ones.', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex'); L_EX.forEach(function (e, k) { a.add('tailiteracy-c-l-t' + k, 'tailiteracy-k-off'); a.rm('tailiteracy-c-l-x' + k, 'tailiteracy-k-bad'); });
      }, wait: 3200 },
      { line: n2.at('h2', 'l1'), say: 'First, people <b>label</b> old tickets: urgent or calm. These labelled examples are what the model learns from.', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex'); setLabels(a);
      }, wait: 3400 },
      { line: n2.at('h3', 'm1', 'm2'), say: 'The model counts which words go with which label. “down” appears in 2 urgent tickets, so it scores <b>+2</b>. “thanks” scores <b>−2</b>.', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc'); setLabels(a); setScores(a, SC); a.flash('tailiteracy-c-l-sc');
      }, wait: 4000 },
      { line: n2.at('h4', 's1'), say: 'A new ticket arrives. Its words add up: +2 +1 +2 = <b>+5</b>, so it goes to the top of the queue as urgent.', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0'); setLabels(a); setScores(a, SC); verdict(a, 0, SC); a.flash('tailiteracy-c-l-n0');
      }, wait: 3800 },
      { line: n2.at('s1'), say: 'A friendly note about a typo scores −2 −1 = <b>−3</b>: calm, it can wait.', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0 tailiteracy-c-l-n1'); setLabels(a); setScores(a, SC); verdict(a, 0, SC); verdict(a, 1, SC); a.flash('tailiteracy-c-l-n1');
      }, wait: 3400 },
      { line: n2.at('s2'), say: 'This one mixes signals: −2 +2 = <b>0</b>. The model is unsure, so a good setup hands it to a person.', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0 tailiteracy-c-l-n1 tailiteracy-c-l-n2'); setLabels(a); setScores(a, SC);
        verdict(a, 0, SC); verdict(a, 1, SC); verdict(a, 2, SC); a.flash('tailiteracy-c-l-n2');
      }, wait: 3600 },
      { line: n2.at('h5', 'w1'), say: 'Now a careless labeller marks both “thanks” tickets as urgent. “thanks” flips to <b>+2</b>, and the typo note becomes urgent: +2 −1 = +1.', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0 tailiteracy-c-l-n1'); setLabels(a, FLIP); setScores(a, SCF);
        verdict(a, 0, SCF); verdict(a, 1, SCF); a.flash('tailiteracy-c-l-n1');
      }, wait: 4400 },
      { line: n2.at('w2'), say: 'With correct labels again, <b>more examples</b> help a lot. In PaperKite’s test: 55% right with 6 examples, 94% with 60,000.', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0 tailiteracy-c-l-n1 tailiteracy-c-l-n2 tailiteracy-c-l-acc');
        setLabels(a); setScores(a, SC); verdict(a, 0, SC); verdict(a, 1, SC); verdict(a, 2, SC);
        L_ACC.forEach(function (r, k) { setBar(a, 'tailiteracy-c-l-b' + k, r[1], k === 2 ? 'green' : 'purple'); });
      }, wait: 4000 },
      { line: n2.at('h6', 't1'), say: 'The model has no common sense of its own. It learns <b>what the examples show</b>, mistakes included.', run: function (a) {
        p2(a, 'tailiteracy-c-l-ex tailiteracy-c-l-sc tailiteracy-c-l-n0 tailiteracy-c-l-n1 tailiteracy-c-l-n2 tailiteracy-c-l-acc tailiteracy-c-l-moral');
        setLabels(a); setScores(a, SC); verdict(a, 0, SC); verdict(a, 1, SC); verdict(a, 2, SC);
        L_ACC.forEach(function (r, k) { setBar(a, 'tailiteracy-c-l-b' + k, r[1], k === 2 ? 'green' : 'purple'); });
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Predictions, not facts ======================= */
  var n3 = notes('predictions-not-facts', [
    ['h1', '# Predictions, Not Facts'],
    ['p1', 'A chatbot writes one word at a time'],
    ['b1', ''],
    ['h2', '# How it writes'],
    ['g1', '- Scores many possible next words'],
    ['g2', '- Picks a likely one, then repeats'],
    ['g3', '- Nothing is looked up by default'],
    ['b2', ''],
    ['h3', '# Why that matters'],
    ['m1', '- “Most likely” is not “true for you”'],
    ['m2', '- A calm, sure tone is not proof'],
    ['b3', ''],
    ['h4', '# Make it safer'],
    ['s1', '- Paste the real source into the chat'],
    ['s2', '- Check facts, numbers and dates'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Treat answers as predictions to check']
  ]);
  var G1 = [['Friday', 41], ['Monday', 33], ['tomorrow', 18], ['3 pm', 8]];
  var G2 = [['30 days', 38], ['14 days', 31], ['7 days', 21], ['60 days', 10]];
  var G2S = [2, 96, 1, 1]; /* after the handbook is pasted in */
  if (sum(G1.map(function (g) { return g[1]; })) !== 100 || sum(G2.map(function (g) { return g[1]; })) !== 100 || sum(G2S) !== 100 ||
      G2[0][1] <= G2[1][1] || G2S[1] !== 96) throw new Error('predictions-not-facts: data');
  var p3 = painter('tailiteracy-c-p-a tailiteracy-c-p-g1 tailiteracy-c-p-c tailiteracy-c-p-g2 tailiteracy-c-p-hb tailiteracy-c-p-moral');
  var SENT = [
    'The team meeting has moved to …',
    'The team meeting has moved to <b>Friday</b> …',
    'The team meeting has moved to <b>Friday</b> afternoon, in room 3.'
  ];
  var g1 = function (a, hi) { G1.forEach(function (g, k) { setBar(a, 'tailiteracy-c-p-x' + k, g[1], hi && k === 0 ? 'green' : 'blue'); }); };
  var g2 = function (a, after) {
    G2.forEach(function (g, k) { setBar(a, 'tailiteracy-c-p-y' + k, after ? G2S[k] : g[1], after ? (k === 1 ? 'green' : 'gray') : (k === 0 ? 'amber' : 'blue')); });
  };
  var ans = function (a, mode) {
    a.rm('tailiteracy-c-p-a1 tailiteracy-c-p-a2 tailiteracy-c-p-ts tailiteracy-c-p-tw tailiteracy-c-p-tg', 'tailiteracy-k-off');
    if (mode === 0) a.add('tailiteracy-c-p-a1 tailiteracy-c-p-a2 tailiteracy-c-p-ts tailiteracy-c-p-tw tailiteracy-c-p-tg', 'tailiteracy-k-off');
    if (mode === 1) a.add('tailiteracy-c-p-a2 tailiteracy-c-p-tw tailiteracy-c-p-tg', 'tailiteracy-k-off');
    if (mode === 2) a.add('tailiteracy-c-p-a2 tailiteracy-c-p-tg', 'tailiteracy-k-off');
    if (mode === 3) a.add('tailiteracy-c-p-a1 tailiteracy-c-p-ts tailiteracy-c-p-tw', 'tailiteracy-k-off');
    tone(a, 'tailiteracy-c-p-c', mode === 2 ? 'red' : mode === 3 ? 'green' : 'gray');
  };
  S.push({
    level: 'core', id: 'predictions-not-facts', title: 'Predictions, Not Facts', pillar: 'Basics', file: 'predictions.md',
    tag: 'A chatbot <b>predicts</b> likely words; it does not look facts up unless you give it the source.',
    code: n3.code,
    html:
      I('tailiteracy-c-p-a', 20, 14, '<div class="hd">Chatbot writing, word by word</div><div class="tailiteracy-c-sent" id="tailiteracy-c-p-s"></div>',
        { w: 470, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-p-g1', 510, 14, '<div class="hd">Its guesses for the next word</div>' + G1.map(function (g, k) { return bar('tailiteracy-c-p-x' + k, g[0]); }).join(''),
        { w: 270, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-p-c', 20, 176, '<div class="hd">Ask about your own company</div>' +
        '<div class="tailiteracy-k-line">You: How long is PaperKite’s refund window?</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-hot" id="tailiteracy-c-p-a1">Bot: PaperKite gives refunds within <b>30 days</b> of purchase.</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok" id="tailiteracy-c-p-a2">Bot: The handbook says refunds within <b>14 days</b>.</div>' +
        '<div style="margin-top:6px"><span class="tailiteracy-k-tag amber" id="tailiteracy-c-p-ts">sounds sure</span> ' +
        '<span class="tailiteracy-k-tag red" id="tailiteracy-c-p-tw">wrong for us</span>' +
        '<span class="tailiteracy-k-tag green" id="tailiteracy-c-p-tg">based on the source ✓</span></div>',
        { w: 470, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-p-g2', 510, 176, '<div class="hd">Its guesses for the answer</div>' + G2.map(function (g, k) { return bar('tailiteracy-c-p-y' + k, g[0]); }).join(''),
        { w: 270, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-c-p-hb', 20, 330, '<b>PaperKite handbook, page 4:</b> refunds within 14 days of purchase.', { w: 470, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-c-p-moral', 'Treat AI answers as predictions: check them against a real source'),
    steps: [
      { line: n3.at('h1', 'p1'), say: 'A chatbot writes its answer <b>one word at a time</b>. Each word is a guess about what usually comes next.', run: function (a) {
        p3(a, 'tailiteracy-c-p-a'); a.text('tailiteracy-c-p-s', SENT[0]);
      }, wait: 3400 },
      { line: n3.at('h2', 'g1'), say: 'For the next word it scores many options. The scores come from patterns in the text it learned from.', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1'); a.text('tailiteracy-c-p-s', SENT[0]); g1(a, false);
      }, wait: 3600 },
      { line: n3.at('g2'), say: 'It picks a likely word, <b>Friday</b> at 41%, adds it to the sentence, and guesses again.', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1'); a.set('tailiteracy-c-p-s', SENT[1]); g1(a, true);
      }, wait: 3400 },
      { line: n3.at('g3'), say: 'Word by word the answer becomes fluent text. Nothing was <b>looked up</b>: it was predicted.', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1'); a.set('tailiteracy-c-p-s', SENT[2]); g1(a, true);
      }, wait: 3400 },
      { line: n3.at('h3'), say: 'Now ask about something it never saw: PaperKite’s own refund rule. It still has guesses.', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1 tailiteracy-c-p-c tailiteracy-c-p-g2'); a.text('tailiteracy-c-p-s', SENT[2]); g1(a, true); g2(a, false); ans(a, 0);
      }, wait: 3400 },
      { line: n3.at('m1', 'm2'), say: 'The top guess, <b>30 days</b>, is a common pattern for shops in general. It writes it in a calm, sure tone.', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1 tailiteracy-c-p-c tailiteracy-c-p-g2'); a.text('tailiteracy-c-p-s', SENT[2]); g1(a, true); g2(a, false); ans(a, 1);
      }, wait: 3800 },
      { line: n3.at('m1'), say: 'The real handbook says <b>14 days</b>. The answer was fluent and confident, and still wrong for this company.', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1 tailiteracy-c-p-c tailiteracy-c-p-g2 tailiteracy-c-p-hb'); a.text('tailiteracy-c-p-s', SENT[2]); g1(a, true); g2(a, false); ans(a, 2);
        a.flash('tailiteracy-c-p-hb');
      }, wait: 3800 },
      { line: n3.at('h4', 's1', 's2'), say: 'Paste the handbook page into the chat and the guesses change: <b>14 days</b> now scores 96%. Then still check it.', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1 tailiteracy-c-p-c tailiteracy-c-p-g2 tailiteracy-c-p-hb'); a.text('tailiteracy-c-p-s', SENT[2]); g1(a, true); g2(a, true); ans(a, 3);
      }, wait: 4000 },
      { line: n3.at('h5', 't1'), say: 'Read every AI answer as a <b>prediction</b>. Facts, numbers and dates need a real source.', run: function (a) {
        p3(a, 'tailiteracy-c-p-a tailiteracy-c-p-g1 tailiteracy-c-p-c tailiteracy-c-p-g2 tailiteracy-c-p-hb tailiteracy-c-p-moral'); a.text('tailiteracy-c-p-s', SENT[2]);
        g1(a, true); g2(a, true); ans(a, 3);
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. What AI is good and bad at ======================= */
  var n4 = notes('good-and-bad-at', [
    ['h1', '# What AI Is Good and Bad At'],
    ['p1', 'Two questions sort any task'],
    ['b1', ''],
    ['h2', '# The two questions'],
    ['q1', '- How bad is a mistake?'],
    ['q2', '- Can I check the result quickly?'],
    ['b2', ''],
    ['h3', '# The four boxes'],
    ['x1', '- Cheap mistake, easy check: go ahead'],
    ['x2', '- Costly mistake, easy check: use, then check'],
    ['x3', '- Cheap mistake, hard check: ideas only'],
    ['x4', '- Costly mistake, hard check: not AI alone'],
    ['b3', ''],
    ['h4', '# In general'],
    ['g1', '- Strong: drafts, summaries, ideas, rewording'],
    ['g2', '- Weak: exact facts, recent news, people decisions'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', '- Use AI where mistakes are cheap or easy to catch']
  ]);
  /* quadrants: 0 top-left (costly, easy), 1 top-right (costly, hard), 2 bottom-left (cheap, easy), 3 bottom-right (cheap, hard) */
  var QX = [60, 312, 60, 312], QY = [16, 16, 186, 186], QW = 248, QH = 166;
  var Q = [['Use, then check', 'amber'], ['Not for AI alone', 'red'], ['Go ahead', 'green'], ['Ideas only', 'blue']];
  /* tasks: [text, quadrant] in the order they arrive */
  var TASKS = [
    ['Brainstorm names for the team party', 2],
    ['Draft a reply to a customer', 0],
    ['Summarise this week’s industry news', 3],
    ['Decide which loan applications to reject', 1],
    ['Totals for the quarterly sales report', 0]
  ];
  var QCOUNT = [0, 0, 0, 0];
  var SLOT = TASKS.map(function (t) { return QCOUNT[t[1]]++; });
  if (QCOUNT.join() !== '2,1,1,1' || TASKS.length !== 5) throw new Error('good-and-bad-at: data');
  var p4ids = 'tailiteracy-c-g-q0 tailiteracy-c-g-q1 tailiteracy-c-g-q2 tailiteracy-c-g-q3 tailiteracy-c-g-ay tailiteracy-c-g-ax tailiteracy-c-g-rule tailiteracy-c-g-moral';
  var p4 = painter(p4ids + ' ' + TASKS.map(function (t, k) { return 'tailiteracy-c-g-t' + k; }).join(' '));
  var QUADS = 'tailiteracy-c-g-q0 tailiteracy-c-g-q1 tailiteracy-c-g-q2 tailiteracy-c-g-q3 tailiteracy-c-g-ay tailiteracy-c-g-ax';
  var placeTasks = function (a, upto) {
    TASKS.forEach(function (t, k) {
      var id = 'tailiteracy-c-g-t' + k;
      if (k <= upto) { a.move(id, QX[t[1]] + 10, QY[t[1]] + 50 + SLOT[k] * 54); tone(a, id, Q[t[1]][1]); }
    });
  };
  var shown = function (upto, extra) {
    var ids = [QUADS];
    for (var k = 0; k <= upto; k++) ids.push('tailiteracy-c-g-t' + k);
    if (extra) ids.push(extra);
    return ids.join(' ');
  };
  var setQL = function (a, on) { [0, 1, 2, 3].forEach(function (k) { if (on) a.rm('tailiteracy-c-g-l' + k, 'tailiteracy-k-off'); else a.add('tailiteracy-c-g-l' + k, 'tailiteracy-k-off'); }); };
  S.push({
    level: 'core', id: 'good-and-bad-at', title: 'What AI Is Good and Bad At', pillar: 'Judgement', file: 'good-and-bad.md',
    tag: 'Sort every task by two questions: <b>how bad is a mistake</b>, and <b>can you check it quickly</b>?',
    code: n4.code,
    html:
      Q.map(function (q, k) {
        return I('tailiteracy-c-g-q' + k, QX[k], QY[k], '<div class="tailiteracy-c-ql" id="tailiteracy-c-g-l' + k + '">' + q[0] + '</div>', { w: QW, h: QH, cls: 'tailiteracy-c-q ' + q[1] + ' hidden' });
      }).join('') +
      I('tailiteracy-c-g-ay', 0, 16, '<div style="height:166px;display:flex;align-items:center">costly mistake</div><div style="height:166px;display:flex;align-items:center">cheap mistake</div>',
        { w: 54, cls: 'tailiteracy-c-ax hidden' }) +
      I('tailiteracy-c-g-ax', 60, 358, '<div style="display:flex"><div style="width:252px">easy to check</div><div style="width:248px">hard to check</div></div>',
        { w: 500, cls: 'tailiteracy-c-ax hidden' }) +
      TASKS.map(function (t, k) { return I('tailiteracy-c-g-t' + k, 566, 40, t[0], { w: 228, cls: 'tailiteracy-c-task gray hidden' }); }).join('') +
      I('tailiteracy-c-g-rule', 586, 16, '<div class="hd">In general</div>' +
        '<div class="tailiteracy-k-sub">Strong at</div><div class="tailiteracy-k-line tailiteracy-k-ok">First drafts, summaries, ideas, rewording, translation of everyday text</div>' +
        '<div class="tailiteracy-k-sub" style="margin-top:8px">Weak at</div><div class="tailiteracy-k-line tailiteracy-k-bad">Exact facts and numbers, recent news, decisions about people</div>',
        { w: 194, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-c-g-moral', 'Use AI where mistakes are cheap or easy to catch'),
    steps: [
      { line: n4.at('h1', 'p1'), say: 'AI tools are strong at some jobs and weak at others. Instead of guessing, sort each task on a simple <b>grid</b>.', run: function (a) {
        p4(a, shown(-1)); setQL(a, false);
      }, wait: 3200 },
      { line: n4.at('h2', 'q1', 'q2'), say: 'Up: <b>how bad is a mistake</b>? Across: <b>can you check the result quickly</b>? That gives four boxes.', run: function (a) {
        p4(a, shown(-1)); setQL(a, true); a.flash('tailiteracy-c-g-q0 tailiteracy-c-g-q1 tailiteracy-c-g-q2 tailiteracy-c-g-q3');
      }, wait: 3600 },
      { line: n4.at('x1'), say: 'Party names: a bad idea costs nothing and you see it at once. <b>Go ahead</b>.', run: function (a) {
        p4(a, shown(0)); setQL(a, true); placeTasks(a, 0);
      }, wait: 3200 },
      { line: n4.at('x2'), say: 'A customer reply matters more, but you read it before sending. <b>Use it, then check</b>.', run: function (a) {
        p4(a, shown(1)); setQL(a, true); placeTasks(a, 1);
      }, wait: 3400 },
      { line: n4.at('x3'), say: 'A news summary may mix up facts you cannot easily check. Fine for <b>ideas</b>, not as a source.', run: function (a) {
        p4(a, shown(2)); setQL(a, true); placeTasks(a, 2);
      }, wait: 3400 },
      { line: n4.at('x4'), say: 'Rejecting loans hurts real people, and the reasons are hard to check. <b>Not for AI alone</b>: a person decides.', run: function (a) {
        p4(a, shown(3)); setQL(a, true); placeTasks(a, 3);
      }, wait: 3800 },
      { line: n4.at('x2'), say: 'Report totals must be exact, but you can check them against the spreadsheet. <b>Use, then check</b> every number.', run: function (a) {
        p4(a, shown(4)); setQL(a, true); placeTasks(a, 4);
      }, wait: 3600 },
      { line: n4.at('h4', 'g1', 'g2'), say: 'The pattern: strong at <b>drafts, summaries and ideas</b>; weak at exact facts, recent news and decisions about people.', run: function (a) {
        p4(a, shown(4, 'tailiteracy-c-g-rule')); setQL(a, true); placeTasks(a, 4);
      }, wait: 4000 },
      { line: n4.at('h5', 't1'), say: 'Before you use AI, ask the two questions. Use it where mistakes are <b>cheap or easy to catch</b>.', run: function (a) {
        p4(a, shown(4, 'tailiteracy-c-g-rule tailiteracy-c-g-moral')); setQL(a, true); placeTasks(a, 4);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-ai': {
      facts: [
        ['Artificial intelligence (AI)', 'the broad name for computers doing tasks that normally need human judgement'],
        ['Machine learning (ML)', 'a way to build AI: the computer finds a pattern in examples instead of following hand-written rules'],
        ['Deep learning', 'machine learning with many stacked layers; it made images, speech and text usable'],
        ['Large language model (LLM)', 'a deep-learning model trained on huge amounts of text to continue text; it powers chatbots'],
        ['Generative AI', 'AI that creates new text, images, sound or video instead of only sorting or scoring']
      ],
      pitfalls: [
        'Thinking AI “understands” like a person. It finds patterns; it has no goals or life experience of its own.',
        'Calling every piece of software “AI”. Many tools just follow fixed rules, which is often fine.',
        'Assuming one AI tool can do everything because it chats well.'
      ],
      uses: [
        'Email spam filters and bank fraud alerts (machine learning).',
        'Grouping photos by face, voice typing, live captions (deep learning).',
        'Chatbots, writing and summarising assistants (LLMs).'
      ],
      interview: [
        { q: 'How would you explain machine learning to a colleague with no tech background?', a: 'Instead of writing rules, we show the computer many examples with the right answer, and it learns the pattern so it can answer new cases. Like learning to spot ripe fruit by seeing lots of fruit.' },
        { q: 'Is ChatGPT-style AI the same as “AI” in general?', a: 'No. Chatbots are one branch (large language models). AI also covers things like spam filters, route planning and image recognition.' }
      ]
    },
    'learning-from-examples': {
      facts: [
        ['Example (data point)', 'one case the model learns from, such as one old ticket'],
        ['Label', 'the right answer attached to an example (“urgent”), usually added by people'],
        ['Training', 'the step where the model adjusts itself to fit the labelled examples'],
        ['Model', 'what comes out of training: a pattern that can score new cases'],
        ['Accuracy', 'the share of test cases it gets right; always ask “tested on what?”']
      ],
      pitfalls: [
        'Believing more data always fixes things. More wrong or one-sided examples teach the wrong lesson faster.',
        'Forgetting that labels come from people, with their habits and mistakes.',
        'Testing the model on the same examples it learned from: it will look better than it is.'
      ],
      uses: [
        'Sorting support tickets, emails or invoices by type or urgency.',
        'Spotting faulty products on a factory line from photos.',
        'Predicting which customers may cancel, so staff can call them first.'
      ],
      interview: [
        { q: 'Our model makes odd mistakes. Where would you look first?', a: 'At the examples and labels it learned from: are they correct, recent, and do they include cases like the ones it gets wrong?' },
        { q: 'Why keep a person in the loop when the model is unsure?', a: 'Cases near the middle are where the pattern is weakest. A person handles those, and their decisions can become new, better examples.' }
      ]
    },
    'predictions-not-facts': {
      facts: [
        ['Next-word prediction', 'an LLM writes by choosing a likely next word (strictly, a word piece) again and again'],
        ['Likelihood', 'how often a continuation fitted similar text during training, not how true it is'],
        ['Grounding', 'giving the model a trusted source (a document, a database) to base its answer on'],
        ['Confidence tone', 'the writing style of the answer; it sounds the same whether the answer is right or wrong']
      ],
      pitfalls: [
        'Trusting an answer because it is fluent, detailed or polite.',
        'Asking about your own company’s rules without giving the model the actual document.',
        'Copying numbers, dates or names from a chatbot into reports without checking.'
      ],
      uses: [
        'Paste the policy, contract or report and ask questions about that text only.',
        'Use company tools that search your own documents and show the source next to the answer.',
        'Ask the chatbot to quote the sentence it relied on, then check that sentence.'
      ],
      interview: [
        { q: 'Why can a chatbot give a wrong answer so confidently?', a: 'It predicts likely-sounding words. The style is always fluent; it does not check facts unless the answer is tied to a real source.' },
        { q: 'How do you make answers about internal policy more reliable?', a: 'Give it the policy text (or a tool that searches it), ask it to cite the passage, and have a person check important answers.' }
      ]
    },
    'good-and-bad-at': {
      facts: [
        ['Cost of a mistake', 'what happens if the output is wrong: embarrassment, money, safety, someone’s rights'],
        ['Ease of checking', 'how quickly a person can confirm the output is right'],
        ['Human in the loop', 'a person reviews or approves before the output is used'],
        ['Decisions about people', 'hiring, lending, grades, health: high impact, so AI should support, not decide alone']
      ],
      pitfalls: [
        'Judging a tool by its best demo instead of by the cost of its worst mistake.',
        'Using AI for “quick facts” that are hard to check, like recent news or legal points.',
        'Letting a draft become the final version because it looked fine at a glance.'
      ],
      uses: [
        'A team rule: green tasks free to use, amber tasks always checked, red tasks never AI alone.',
        'First drafts of emails, meeting notes and slides that a person edits.',
        'Brainstorming options before a human decision.'
      ],
      interview: [
        { q: 'A manager asks “Can we use AI for this?” How do you answer?', a: 'Ask how bad a mistake would be and how easily we can check the output. Cheap or easy to check: yes, with review. Costly and hard to check: AI can assist, a person decides.' },
        { q: 'Name a task where AI is risky even if it is usually right.', a: 'Rejecting loan or job applications: rare mistakes hurt real people and are hard to spot.' }
      ]
    }
  });
})();
