/* Emotional Intelligence track — Intermediate lessons (level 'mid'): empathy, social skills & rapport,
 * stress & coping. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at` (it throws if a
 * looked-up line is missing, so notes and steps cannot drift apart). People are simple schematic SVG
 * figures; moods change the mouth. Every step sets its end state directly (a.later runs immediately
 * while fast-forwarding), so a deep link lands on the same picture as live playback.
 * Numbers on stage come from fixed data below, with checks that throw if they drift.
 * CSS: intermediate.css (eq2-*). */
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
  var FIG = '<svg class="eq2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="eq2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="eq2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="eq2-eye" cx="27" cy="18.5" r="1.8"/><circle class="eq2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="eq2-mo eq2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="eq2-mo eq2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="eq2-mo eq2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'eq2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'eq2-hap eq2-sad'); if (m) a.add(id, 'eq2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); th = thought bubble */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'eq2-bub eq2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  var tagSet = function (a, id, txt, t) { a.show(id); a.set(id, txt); tone(a, id, t); };
  var BTH = function (t) { return '<i class="eq2-btag">' + t + '</i>'; };

  var S = [];

  /* ======================= 1. Empathy ======================= */
  var emCode = [
    '# 共感',
    '相手が何を感じているか、その理由も理解する',
    '（Goleman：EQ の中核となる要素）',
    '',
    '# 3 つの種類（Goleman & Ekman）',
    '- 認知的共感：「あなたの見方はわかる」',
    '- 情動的共感：「一緒に感じている」',
    '- 思いやりの共感：「力になりたい」',
    '',
    '# 視点取得（perspective-taking）',
    '- 相手には何が見えているか（自分に見えていないもの）？',
    '- 相手はどう感じていそうか？',
    '- 相手が今必要としているものは？',
    '',
    '# 心を閉ざす返答',
    '✗「少なくとも、レポート 1 本だけだよね。」',
    '✗「こうすればいいんだよ…」',
    '',
    '# 心をつなぐ返答',
    '✓「それは本当にストレスだよね。」',
    '✓「今、何があればいちばん助かる？」',
    '',
    '# 自分のケアも忘れずに',
    '- 感情をすべて抱え込むと消耗する',
    '- 思いやりつつ、少し距離を保つ',
    '- 共感は同意と同じではない'
  ];
  var emAt = finder(emCode, 'empathy');
  var KINDS = [['認知的共感', 'あなたの見方はわかる', 'blue'], ['情動的共感', '一緒に感じている', 'purple'], ['思いやりの共感', '力になりたい', 'green']];
  var VIEW = [['見えているもの', '5 時締め切りのレポート、寝不足'], ['感じていること', '疲れ、不安、少し恥ずかしい'], ['必要なもの', '説教ではなく、少しの手助け']];
  var RESP = [
    ['✗', '少なくとも、レポート 1 本だけだよね。', '気持ちを軽く扱う', 'red'],
    ['✗', 'こうすればいいんだよ…', 'すぐアドバイスに飛ぶ', 'red'],
    ['✓', 'それは本当にストレスだよね。', '気持ちを言葉にする', 'green'],
    ['✓', '今、何があればいちばん助かる？', '助けを申し出る', 'green']
  ];
  /* your energy when you soak up every feeling vs. care with a little distance (percent) */
  var EN_FULL = 100, EN_SOAK = 30, EN_CARE = 70;
  if (KINDS.length !== 3 || VIEW.length !== 3 || RESP.length !== 4 || EN_SOAK >= EN_CARE || EN_CARE > EN_FULL) throw new Error('empathy: data');
  var kindOn = function (a, ks) { [0, 1, 2].forEach(function (k) { a.rm('eq2-em-k' + k, 'eq2-on'); }); ks.forEach(function (k) { a.add('eq2-em-k' + k, 'eq2-on'); }); };
  var emEnergy = function (a, v, txt, t) { a.css('eq2-em-fill', 'width', v + '%'); a.set('eq2-em-ev', v + '% · ' + txt); tone(a, 'eq2-em-en', t); };
  S.push({
    level: 'mid', id: 'empathy', title: '共感', pillar: '共感', file: 'empathy.md',
    tag: '相手が何を感じているか、そして<b>なぜ</b>かを理解します。認知的・情動的・思いやりの共感と、視点取得を学びます。',
    code: emCode.join('\n'),
    html:
      fig('eq2-em-you', 70, 236, 'あなた', 'チームリーダー', 'blue hidden') +
      fig('eq2-em-lena', 330, 236, 'Lena', 'チームメイト', 'purple hidden') +
      I('eq2-em-tag', 307, 208, '', { w: 110, cls: 'eq2-tag gray hidden' }) +
      bub('eq2-em-thy', 20, 60, 230, 'th', 'blue') +
      bub('eq2-em-thl', 200, 46, 262, 'th', 'purple') +
      bub('eq2-em-bl', 190, 104, 252, 'br', 'purple') +
      bub('eq2-em-by', 20, 172, 236, 'bl', 'blue') +
      I('eq2-em-kinds', 480, 46, '<div class="hd">共感の 3 つの種類</div>' + KINDS.map(function (k, i) {
        return '<div class="eq2-row eq2-wide ' + k[2] + '" id="eq2-em-k' + i + '"><b>' + k[0] + '</b><span>“' + k[1] + '”</span></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('eq2-em-view', 480, 196, '<div class="hd">彼女の視点</div>' + VIEW.map(function (v, i) {
        return '<div class="eq2-row eq2-narrow purple hidden" id="eq2-em-v' + i + '"><b>' + v[0] + '</b><span>' + v[1] + '</span></div>';
      }).join(''), { w: 300, cls: 'card purple hidden' }) +
      I('eq2-em-resp', 480, 196, '<div class="hd">あなたの返答</div>' + RESP.map(function (r, i) {
        return '<div class="eq2-say ' + r[3] + ' hidden" id="eq2-em-r' + i + '"><i>' + r[0] + '</i><span>' + r[2] + '</span></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('eq2-em-en', 20, 348, '<div class="eq2-enl">あなたのエネルギー <b id="eq2-em-ev">' + EN_FULL + '%</b></div>' +
        '<div class="eq2-bar"><span id="eq2-em-fill" style="width:' + EN_FULL + '%"></span></div>', { w: 236, cls: 'eq2-en green hidden' }) +
      I('eq2-em-agree', 276, 352, '<span class="chip amber">共感 ≠ 同意</span>', { w: 190, cls: 'hidden' }) +
      moral('eq2-em-moral', 'まず理解し、それから何が助けになるかを尋ねる'),
    steps: [
      { line: emAt('相手が何を感じているか', '（Goleman'), say: 'Lena が遅れて、黙って入ってきます。最初に浮かぶのは<b>決めつけ</b>です。共感は、彼女が何を感じているか、そして<b>なぜ</b>かを考えることから始まります。', run: function (a) {
        a.show('eq2-em-you eq2-em-lena'); mood(a, 'eq2-em-lena', 'sad');
        tagSet(a, 'eq2-em-tag', 'また遅刻', 'amber');
        a.later(500, function () { talk(a, 'eq2-em-thy', BTH('最初の考え') + 'また遅刻か。だらしないな。'); });
      }, wait: 3200 },
      { line: emAt('# 3 つの種類', '- 認知的', '- 情動的', '- 思いやり'), say: '共感には<b>3 つの種類</b>があります。彼女の見方を理解すること、一緒に感じること、そして力になりたいと思うことです。', run: function (a) {
        a.show('eq2-em-kinds');
        KINDS.forEach(function (k, i) { a.later(i * 300, function () { a.flash('eq2-em-k' + i); }); });
      }, wait: 3200 },
      { line: emAt('# 視点取得（perspective-taking）', '- 相手には何が見えて', '- 相手はどう感じて', '- 相手が今必要'), say: '<b>視点取得</b>：彼女には何が見え、何を感じ、何が必要でしょうか。彼女の昨夜は、内側から見るとまったく違って見えます。', run: function (a) {
        a.hide('eq2-em-thy'); a.show('eq2-em-view');
        talk(a, 'eq2-em-thl', BTH('Lena の心の中') + '息子が一晩中具合が悪くて。レポートは 5 時締め切り。評価が下がっちゃう。');
        VIEW.forEach(function (v, i) { a.later(400 + i * 350, function () { a.show('eq2-em-v' + i); a.flash('eq2-em-v' + i); }); });
      }, wait: 4000 },
      { line: emAt('# 心を閉ざす返答', '✗「少なくとも'), say: '「少なくとも…」は励まそうとしていますが、気持ちを<b>小さく扱って</b>しまいます。彼女は軽んじられたと感じます。', run: function (a) {
        a.hide('eq2-em-thl eq2-em-view'); a.show('eq2-em-resp eq2-em-r0');
        talk(a, 'eq2-em-by', '「少なくとも、レポート 1 本だけだよね。」'); a.flash('eq2-em-r0');
        a.later(600, function () { tagSet(a, 'eq2-em-tag', '軽く扱われた', 'red'); });
      }, wait: 3200 },
      { line: emAt('✗「こうすれば'), say: 'いきなり<b>アドバイス</b>に飛ぶと、相手の気持ちを置き去りにします。説教のように感じられることもあります。', run: function (a) {
        a.show('eq2-em-r1'); a.flash('eq2-em-r1');
        talk(a, 'eq2-em-by', '「こうすればいいんだよ。もっとちゃんと計画して。」');
        a.later(600, function () { tagSet(a, 'eq2-em-tag', '説教された', 'red'); });
      }, wait: 3200 },
      { line: emAt('# 心をつなぐ返答', '✓「それは'), say: '気持ちを言葉にすると、温かさのある<b>認知的</b>共感が伝わります。彼女は聞いてもらえたと感じます。', run: function (a) {
        a.show('eq2-em-r2'); a.flash('eq2-em-r2'); kindOn(a, [0, 1]);
        talk(a, 'eq2-em-by', '「それは本当にストレスだよね。」');
        a.later(600, function () { mood(a, 'eq2-em-lena', null); tagSet(a, 'eq2-em-tag', '聴いてもらえた', 'blue'); talk(a, 'eq2-em-bl', '「そうなの。ほとんど眠れなくて。」'); });
      }, wait: 3400 },
      { line: emAt('✓「今、何があれば'), say: '次は<b>思いやりの</b>共感です。何が助けになるかを尋ねます。何が必要かは、彼女自身がいちばんよく知っています。', run: function (a) {
        a.show('eq2-em-r3'); a.flash('eq2-em-r3'); kindOn(a, [2]);
        talk(a, 'eq2-em-by', '「今、何があればいちばん助かる？」');
        a.later(700, function () { mood(a, 'eq2-em-lena', 'hap'); mood(a, 'eq2-em-you', 'hap'); tagSet(a, 'eq2-em-tag', '助けてもらえた', 'green'); talk(a, 'eq2-em-bl', '「スライドをお願いできる？ 数字は私がやるから。」'); });
      }, wait: 3600 },
      { line: emAt('# 自分のケア', '- 感情をすべて抱え込む', '- 思いやりつつ'), say: 'あらゆる感情を吸い込むと<b>消耗</b>します。思いやりつつ少し距離を保てば、助け続けることができます。', run: function (a) {
        a.hide('eq2-em-by eq2-em-bl'); kindOn(a, []); a.show('eq2-em-en');
        emEnergy(a, EN_SOAK, 'すべて吸い込む', 'red'); mood(a, 'eq2-em-you', 'sad');
        a.later(1400, function () { emEnergy(a, EN_CARE, '思いやり、安定', 'green'); mood(a, 'eq2-em-you', null); });
      }, wait: 3800 },
      { line: emAt('- 共感は同意と同じではない'), say: '共感は<b>同意ではありません</b>。彼女を理解しつつ、締め切りは守ることができます。まず理解し、それから助けましょう。', run: function (a) {
        a.show('eq2-em-agree eq2-em-moral'); a.flash('eq2-em-agree');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Social Skills & Rapport ======================= */
  var ssCode = [
    '# ソーシャルスキルとラポール',
    'ラポール = 互いの信頼と安心感',
    '（小さな瞬間の積み重ねで、時間をかけて築く）',
    '',
    '# 良いスタートを切る',
    '- 名前で呼びかけ、笑顔で歓迎する',
    '',
    '# 会話を続ける',
    '- オープンな質問をする（何を・どのように）',
    '- 自分が話すより多く聴く',
    '- 共通点を見つける',
    '',
    '# 小さなサインが大切',
    '- 温かい口調、うなずき、アイコンタクト（文化に合わせて）',
    '- 相手のエネルギーに合わせる。まねはしない',
    '',
    '# つながりへの「ビッド」（Gottman）',
    '- ビッド：注意を向けてほしいという小さな働きかけ',
    '- 向き合う：短くてもいいので応える',
    '- 背を向ける：無視する',
    '- 反発する：きつく返す、からかう',
    '',
    '# 修復：うまくいかなかったとき',
    '- 気づいて、さらりと認める',
    '  「ごめん、気が散ってた。もう一回見せて？」',
    '',
    '# 本心から関わる',
    '- スキルは役立つが、関心は本物でなければならない'
  ];
  var ssAt = finder(ssCode, 'social-skills');
  /* rapport meter: start value, then one change per moment (fixed data, checked below) */
  var RAP0 = 20;
  var RAP = [
    ['名前で呼び、歓迎した', 10],
    ['オープンな質問をした', 15],
    ['聴いて、共通点を見つけた', 10],
    ['温かい口調、うなずき', 5],
    ['彼女のビッドに背を向けた', -15],
    ['修復した', 15]
  ];
  var RAPV = [RAP0];
  RAP.forEach(function (r, k) { RAPV.push(RAPV[k] + r[1]); });
  if (RAPV.join(',') !== '20,30,45,55,60,45,60') throw new Error('social-skills: data');
  var RLEV = function (v) { return v < 30 ? ['初対面', 'gray'] : v < 50 ? ['打ち解けてきた', 'amber'] : ['気楽で信頼し合う', 'green']; };
  var BIDS = [['向き合う', '「いいね、見せて！」', 'green'], ['背を向ける', '（スマホを見たまま）「うん。」', 'amber'], ['反発する', '「今は無理、忙しいから。」', 'red']];
  if (BIDS.length !== 3) throw new Error('social-skills: bids');
  var rap = function (a, k) {
    var v = RAPV[k], lv = RLEV(v);
    a.css('eq2-ss-fill', 'width', v + '%'); a.set('eq2-ss-v', v + ' / 100'); a.text('eq2-ss-lv', lv[0]); tone(a, 'eq2-ss-meter', lv[1]);
    if (k === 0) { a.text('eq2-ss-last', '出会ったばかり'); tone(a, 'eq2-ss-last', 'gray'); return; }
    var d = RAP[k - 1][1];
    a.set('eq2-ss-last', RAP[k - 1][0] + ' <b>' + (d > 0 ? '+' : '') + d + '</b>'); tone(a, 'eq2-ss-last', d > 0 ? 'green' : 'red');
  };
  S.push({
    level: 'mid', id: 'social-skills', title: 'ソーシャルスキルとラポール', pillar: '関係', file: 'rapport.md',
    tag: 'ラポールは<b>小さな瞬間</b>の積み重ねで築かれます。オープンな質問、本当に聴くこと、そして相手の「ビッド」に向き合うことです。',
    code: ssCode.join('\n'),
    html:
      fig('eq2-ss-you', 70, 236, 'あなた', 'データチーム', 'blue hidden') +
      fig('eq2-ss-maya', 330, 236, 'Maya', '新しいデザイナー', 'green hidden') +
      I('eq2-ss-ph', 128, 268, '📱', { w: 24, cls: 'eq2-phone hidden' }) +
      bub('eq2-ss-bm', 190, 104, 252, 'br', 'green') +
      bub('eq2-ss-by', 20, 172, 236, 'bl', 'blue') +
      I('eq2-ss-qx', 20, 46, '<div class="eq2-say red"><i>✗</i><span>「デザインは好き？」→「うん。」</span></div>', { w: 300, cls: 'hidden' }) +
      I('eq2-ss-sig', 20, 60, '<div class="row"><span class="chip blue">🙂 温かい口調</span><span class="chip blue">うなずき</span>' +
        '<span class="chip blue">アイコンタクト（状況に合わせて）</span></div><div class="row"><span class="chip purple">エネルギーを合わせる、まねはしない</span></div>',
        { w: 440, cls: 'hidden' }) +
      I('eq2-ss-meter', 480, 46, '<div class="hd">ラポール</div>' +
        '<div class="eq2-bar big"><span id="eq2-ss-fill" style="width:' + RAP0 + '%"></span></div>' +
        '<div class="eq2-scl"><b id="eq2-ss-lv">初対面</b><span id="eq2-ss-v">' + RAP0 + ' / 100</span></div>' +
        '<div class="eq2-last gray" id="eq2-ss-last">出会ったばかり</div>', { w: 300, cls: 'card gray hidden' }) +
      I('eq2-ss-bids', 480, 196, '<div class="hd">「私のスケッチを見て！」· 3 つの返し方</div>' + BIDS.map(function (b, i) {
        return '<div class="eq2-row eq2-mid ' + b[2] + '" id="eq2-ss-b' + i + '"><b>' + b[0] + '</b><span>' + b[1] + '</span></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      moral('eq2-ss-moral', 'ラポールは小さな瞬間の積み重ね。人に向き合おう'),
    steps: [
      { line: ssAt('ラポール = 互いの', '（小さな瞬間'), say: '<b>ラポール</b>とは、互いの信頼と安心感のことです。Maya は新しく入ったばかりで、今はまだ他人同士です。', run: function (a) {
        a.show('eq2-ss-you eq2-ss-maya eq2-ss-meter'); rap(a, 0);
      }, wait: 2800 },
      { line: ssAt('# 良いスタートを切る', '- 名前で呼びかけ'), say: '良いスタートを切りましょう。<b>名前</b>で呼びかけ、笑顔で、歓迎されていると感じてもらいます。', run: function (a) {
        talk(a, 'eq2-ss-by', '「こんにちは、Maya！ データチームの Alex です。ようこそ！」');
        a.later(600, function () { mood(a, 'eq2-ss-you', 'hap'); mood(a, 'eq2-ss-maya', 'hap'); talk(a, 'eq2-ss-bm', '「ありがとう、Alex！」'); rap(a, 1); });
      }, wait: 3000 },
      { line: ssAt('- オープンな質問'), say: 'クローズドな質問だと「うん」で終わります。<b>オープンな</b>質問（何を・どのように）なら、彼女の話を引き出せます。', run: function (a) {
        a.hide('eq2-ss-bm'); a.show('eq2-ss-qx'); a.flash('eq2-ss-qx');
        talk(a, 'eq2-ss-by', '「デザインを始めたきっかけは何？」');
        a.later(700, function () { talk(a, 'eq2-ss-bm', '「子どもの頃は地図を描くのが大好きで、それからアプリに…」'); rap(a, 2); });
      }, wait: 3400 },
      { line: ssAt('- 自分が話すより多く', '- 共通点を見つける'), say: '話すよりも多く<b>聴き</b>、<b>共通点</b>を見つけます。', run: function (a) {
        a.hide('eq2-ss-qx');
        talk(a, 'eq2-ss-bm', '「…それと、週末は川沿いを走ってるの。」');
        a.later(700, function () { talk(a, 'eq2-ss-by', '「僕も！ どのコースを走ってる？」'); rap(a, 3); });
      }, wait: 3400 },
      { line: ssAt('# 小さなサイン', '- 温かい口調', '- 相手のエネルギーに合わせる'), say: '小さなサインが大切です。温かい口調、うなずき、文化に合ったアイコンタクト。エネルギーは<b>合わせ</b>ますが、動きをまねはしません。', run: function (a) {
        a.hide('eq2-ss-bm eq2-ss-by'); a.show('eq2-ss-sig'); a.flash('eq2-ss-sig'); rap(a, 4);
      }, wait: 3400 },
      { line: ssAt('- ビッド：', '- 背を向ける'), say: 'その後、Maya が<b>ビッド</b>をします。注意を向けてほしいという小さな働きかけです。あなたはスマホから目を離しません。', run: function (a) {
        a.hide('eq2-ss-sig'); a.show('eq2-ss-ph');
        talk(a, 'eq2-ss-bm', '「見て、アプリの最初のスケッチ！」');
        a.later(700, function () { talk(a, 'eq2-ss-by', '「うん。」'); mood(a, 'eq2-ss-maya', 'sad'); mood(a, 'eq2-ss-you', null); rap(a, 5); });
      }, wait: 3400 },
      { line: ssAt('# つながりへの「ビッド」', '- 向き合う', '- 背を向ける', '- 反発する'), say: 'John Gottman の研究によると、人はビッドに対して<b>向き合う</b>、背を向ける、反発する、のいずれかで応えます。向き合うことが信頼を築きます。', run: function (a) {
        a.show('eq2-ss-bids');
        BIDS.forEach(function (b, i) { a.later(i * 350, function () { a.flash('eq2-ss-b' + i); }); });
      }, wait: 3600 },
      { line: ssAt('# 修復', '- 気づいて', '「ごめん、'), say: '失敗は起こるものです。すばやく、さらりと<b>修復</b>しましょう。気づいて、認めて、向き合います。', run: function (a) {
        a.hide('eq2-ss-ph'); a.add('eq2-ss-b0', 'eq2-on');
        talk(a, 'eq2-ss-by', '「ごめん、気が散ってた。もう一回見せて？」');
        a.later(700, function () { mood(a, 'eq2-ss-maya', 'hap'); mood(a, 'eq2-ss-you', 'hap'); talk(a, 'eq2-ss-bm', '「もちろん！ これがホーム画面だよ。」'); rap(a, 6); });
      }, wait: 3600 },
      { line: ssAt('# 本心から関わる', '- スキルは役立つ'), say: 'これらのスキルは、<b>本物の</b>関心があってこそ効果を発揮します。ラポールは小さな瞬間の積み重ねです。人に向き合いましょう。', run: function (a) {
        a.show('eq2-ss-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Stress & Coping ======================= */
  var scCode = [
    '# ストレスとコーピング',
    'ストレス：要求が自分のリソースより大きく感じられる状態',
    '（適度なプレッシャーは役立つが、過剰だと害になる）',
    '',
    '# ストレス曲線（Yerkes–Dodson）',
    '- 少なすぎる：退屈、無気力',
    '- ちょうどよい：集中、活力がある',
    '- 多すぎる：不安、ミス、疲労',
    '',
    '# 自分のサインに早く気づく',
    '- 体：肩のこわばり、睡眠不足',
    '- 心：考えが止まらない、怒りっぽい',
    '- 行動：休憩を抜く、きつく当たる',
    '',
    '# コーピングの選択肢（Lazarus & Folkman）',
    '- 問題焦点型：状況を変える',
    '  （計画する、優先順位をつける、助けを求める）',
    '- 情動焦点型：感じ方を変える',
    '  （呼吸する、体を動かす、話す、捉え直す）',
    '- 回避：スクロール、感覚を麻痺させる',
    '  （一時的に楽になるが、問題は残る）',
    '',
    '# コントロールできるかで選ぶ',
    '- 変えられる？ → 問題焦点型',
    '- 変えられない？ → 情動焦点型',
    '',
    '# 助けを求めるタイミング',
    '- ストレスが何週間も続く、または睡眠や健康を損なっている',
    '- 上司、医師、カウンセラーに相談する',
    '（一般的な教育情報であり、医学的助言ではありません）'
  ];
  var scAt = finder(scCode, 'stress-coping');
  /* inverted-U: performance = 100 - 4 * (pressure - 5)^2, pressure 0..10 */
  var perf = function (p) { return 100 - 4 * (p - 5) * (p - 5); };
  var PX = function (p) { return 60 + p * 36; }, PY = function (v) { return 330 - v * 2.4; };
  var curve = [];
  for (var p = 0; p <= 10; p += 0.25) curve.push((curve.length ? 'L ' : 'M ') + PX(p).toFixed(1) + ' ' + PY(perf(p)).toFixed(1));
  /* Mei's states: pressure on the curve, demands and resources (0..10) */
  var ST = {
    calm: { p: 4, d: 6, r: 7, lab: '対処できる', t: 'blue' },
    low: { p: 1, d: 2, r: 8, lab: '退屈', t: 'gray' },
    mid: { p: 5, d: 6, r: 7, lab: '集中', t: 'green' },
    high: { p: 9, d: 9, r: 4, lab: '圧倒されている', t: 'red' },
    coped: { p: 6, d: 7, r: 7, lab: '対処できている', t: 'green' }
  };
  if (perf(ST.low.p) !== 36 || perf(ST.mid.p) !== 100 || perf(ST.high.p) !== 36 || perf(ST.coped.p) !== 96) throw new Error('stress-coping: data');
  var ZONES = [[1, '少なすぎる', 'gray'], [5, 'ちょうどよい', 'green'], [9, '多すぎる', 'red']];
  var SIGNS = [['体', '肩のこわばり、睡眠不足'], ['心', '考えが止まらない、怒りっぽい'], ['行動', '休憩を抜く、きつく当たる']];
  var COPE = [['問題焦点型', '計画 · 優先順位づけ · 助けを求める', 'green'], ['情動焦点型', '呼吸 · 散歩 · 話す · 捉え直す', 'blue'], ['回避', '延々とスクロール：一時しのぎ', 'red']];
  var CTRL = [['締め切りが前倒し', '変えられる', '計画し直し、助けを求める', 'green'], ['チーム再編のうわさ', '変えられない', '散歩する、話して整理する', 'blue']];
  if (SIGNS.length !== 3 || COPE.length !== 3 || CTRL.length !== 2) throw new Error('stress-coping: lists');
  var scSet = function (a, k, showDot) {
    var s = ST[k];
    a.css('eq2-sc-dfill', 'width', s.d * 10 + '%'); a.css('eq2-sc-rfill', 'width', s.r * 10 + '%');
    a.set('eq2-sc-dv', s.d + ' / 10'); a.set('eq2-sc-rv', s.r + ' / 10');
    a.text('eq2-sc-st', s.lab); tone(a, 'eq2-sc-st', s.t);
    if (!showDot) return;
    var x = PX(s.p), y = PY(perf(s.p));
    a.show('eq2-sc-dot eq2-sc-dl'); a.move('eq2-sc-dot', x - 10, y - 10); a.move('eq2-sc-dl', x - 90, y - 44);
    a.set('eq2-sc-dl', s.lab + ' · パフォーマンス ' + perf(s.p)); tone(a, 'eq2-sc-dot eq2-sc-dl', s.t);
  };
  var bars = function (id, lab, cls) {
    return '<div class="eq2-dr"><span>' + lab + '</span><div class="eq2-bar ' + cls + '"><span id="' + id + 'fill"></span></div><b id="' + id + 'v">–</b></div>';
  };
  S.push({
    level: 'mid', id: 'stress-coping', title: 'ストレスとコーピング', pillar: 'ストレス', file: 'stress-coping.md',
    tag: '<b>ストレス曲線</b>、自分の早期警告サイン、そしてコントロールできるかどうかで<b>問題焦点型</b>か<b>情動焦点型</b>のコーピングを選ぶ方法を学びます。',
    code: scCode.join('\n'),
    html: svg(
      wire('eq2-sc-ax', 'M 50 330 L 450 330', { cls: 'eq2-axis' }) +
      wire('eq2-sc-ay', 'M 50 330 L 50 70', { cls: 'eq2-axis' }) +
      wire('eq2-sc-cv', curve.join(' '), { cls: 'eq2-curve', marker: 'none' })) +
      I('eq2-sc-yl', 58, 62, '↑ パフォーマンス', { cls: 'eq2-axl hidden' }) +
      I('eq2-sc-xl', 60, 364, 'プレッシャー →', { w: 390, cls: 'eq2-axl hidden', style: 'text-align:right;' }) +
      ZONES.map(function (z, i) {
        return I('eq2-sc-z' + i, PX(z[0]) - 50, 338, z[1], { w: 100, cls: 'eq2-zl ' + z[2] + ' hidden' });
      }).join('') +
      fig('eq2-sc-mei', 376, 52, 'Mei', 'アナリスト', 'purple hidden') +
      I('eq2-sc-dot', PX(4) - 10, PY(perf(4)) - 10, '', { w: 20, h: 20, cls: 'eq2-dot gray hidden' }) +
      I('eq2-sc-dl', PX(4) - 90, PY(perf(4)) - 44, '', { w: 180, cls: 'eq2-tag gray hidden' }) +
      I('eq2-sc-dr', 480, 46, '<div class="hd">要求 vs リソース</div>' + bars('eq2-sc-d', '要求', 'red') + bars('eq2-sc-r', 'リソース', 'green') +
        '<div class="eq2-scl"><span>Mei の状態</span><b id="eq2-sc-st" class="blue">–</b></div>', { w: 300, cls: 'card gray hidden' }) +
      I('eq2-sc-signs', 480, 192, '<div class="hd">Mei の早期サイン</div>' + SIGNS.map(function (s, i) {
        return '<div class="eq2-row amber hidden" id="eq2-sc-s' + i + '"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>';
      }).join(''), { w: 300, cls: 'card amber hidden' }) +
      I('eq2-sc-cope', 480, 192, '<div class="hd">コーピングの選択肢</div>' + COPE.map(function (c, i) {
        return '<div class="eq2-row eq2-col ' + c[2] + ' hidden" id="eq2-sc-c' + i + '"><b>' + c[0] + '</b><span>' + c[1] + '</span></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('eq2-sc-ctrl', 480, 192, '<div class="hd">変えられる？</div>' + CTRL.map(function (c, i) {
        return '<div class="eq2-row eq2-col ' + c[3] + ' hidden" id="eq2-sc-k' + i + '"><b>' + c[0] + ' · ' + c[1] + '</b><span>→ ' + c[2] + '</span></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('eq2-sc-help', 480, 192, '<div class="hd">助けを求めるタイミング</div>' +
        '<div class="eq2-row eq2-col purple"><b>何週間も続く、または睡眠に影響する</b><span>→ 上司、医師、カウンセラー</span></div>' +
        '<div class="eq2-note">一般的な教育情報であり、医学的助言ではありません。</div>', { w: 300, cls: 'card purple hidden' }) +
      moral('eq2-sc-moral', 'サインに早く気づき、変えられることは変え、変えられないことは心をケアする'),
    steps: [
      { line: scAt('ストレス：要求', '（適度なプレッシャー'), say: 'ストレスとは、<b>要求</b>が自分の<b>リソース</b>より大きく感じられる状態です。適度なプレッシャーは役立ちますが、過剰だと害になります。', run: function (a) {
        a.show('eq2-sc-mei eq2-sc-dr'); scSet(a, 'calm', false);
      }, wait: 3000 },
      { line: scAt('# ストレス曲線'), say: '<b>ストレス曲線</b>（Yerkes と Dodson に基づく）：パフォーマンスはプレッシャーとともに上がり、その後下がります。', run: function (a) {
        a.draw('eq2-sc-ax eq2-sc-ay'); a.show('eq2-sc-yl eq2-sc-xl');
        a.later(500, function () { a.draw('eq2-sc-cv'); });
        ZONES.forEach(function (z, i) { a.later(900 + i * 300, function () { a.show('eq2-sc-z' + i); }); });
      }, wait: 3400 },
      { line: scAt('- 少なすぎ'), say: 'プレッシャーが<b>少なすぎる</b>と、Mei は退屈で無気力です。パフォーマンスは低くなります。', run: function (a) {
        scSet(a, 'low', true); mood(a, 'eq2-sc-mei', null);
      }, wait: 3000 },
      { line: scAt('- ちょうどよい'), say: '<b>ちょうどよい</b>レベルでは、集中して活力があります。曲線の頂点です。', run: function (a) {
        scSet(a, 'mid', true); mood(a, 'eq2-sc-mei', 'hap');
      }, wait: 3000 },
      { line: scAt('- 多すぎ'), say: 'そこへ大きなリリースが降ってきます。プレッシャーが<b>多すぎる</b>と、不安になり、ミスが増え、疲れます。パフォーマンスは下がります。', run: function (a) {
        scSet(a, 'high', true); mood(a, 'eq2-sc-mei', 'sad'); a.flash('eq2-sc-dr', 'shake');
      }, wait: 3200 },
      { line: scAt('# 自分のサイン', '- 体', '- 心', '- 行動'), say: '体・心・行動に現れる<b>自分の</b>早期サインを知っておけば、ストレスがたまる前に気づけます。', run: function (a) {
        a.show('eq2-sc-signs');
        SIGNS.forEach(function (s, i) { a.later(i * 400, function () { a.show('eq2-sc-s' + i); a.flash('eq2-sc-s' + i); }); });
      }, wait: 3400 },
      { line: scAt('# コーピングの選択肢', '- 問題焦点型', '- 情動焦点型', '- 回避'), say: 'コーピングの選択肢（Lazarus と Folkman）：<b>状況</b>を変える、<b>感じ方</b>を変える、または回避する（一時的に楽になるが、問題は残る）。', run: function (a) {
        a.hide('eq2-sc-signs'); a.show('eq2-sc-cope');
        COPE.forEach(function (c, i) { a.later(i * 400, function () { a.show('eq2-sc-c' + i); a.flash('eq2-sc-c' + i); }); });
      }, wait: 3800 },
      { line: scAt('# コントロールできるかで選ぶ', '- 変えられる？', '- 変えられない？'), say: '<b>コントロール</b>できるかで選びます。締め切りは上司と計画し直し、再編のうわさについては散歩したり話したりして整理します。Mei は頂点の近くに戻りました。', run: function (a) {
        a.hide('eq2-sc-cope'); a.show('eq2-sc-ctrl');
        CTRL.forEach(function (c, i) { a.later(i * 500, function () { a.show('eq2-sc-k' + i); a.flash('eq2-sc-k' + i); }); });
        a.later(1200, function () { scSet(a, 'coped', true); mood(a, 'eq2-sc-mei', null); });
      }, wait: 4000 },
      { line: scAt('# 助けを求めるタイミング', '- ストレスが何週間も続く', '- 上司、医師', '（一般的な教育情報'), say: 'ストレスが<b>何週間</b>も続いたり、睡眠や健康を損なったりしている場合は、上司、医師、カウンセラーに相談しましょう。', run: function (a) {
        a.hide('eq2-sc-ctrl'); a.show('eq2-sc-help eq2-sc-moral'); a.flash('eq2-sc-help');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'empathy': {
      facts: [
        ['共感', '他者の気持ちや視点を感じ取り、理解すること。Goleman による EQ の 5 つの要素の 1 つ'],
        ['認知的共感', '相手が物事をどう見ているかを理解すること（視点取得）。同じように感じなくてもできる'],
        ['情動的共感', '相手が感じていることの一部を自分も感じること。親密さを生むが、疲れることもある'],
        ['思いやりの共感', '理解 + 感じること + 助けるための行動（Goleman と Paul Ekman による 3 分類）'],
        ['共感疲労（empathic distress）', 'Tania Singer などの研究者は、消耗する「共に感じる」ことと、より安定した「思いやる」こと（コンパッション）を区別している']
      ],
      pitfalls: [
        '「少なくとも…」という返答：励まそうとしても、気持ちを小さく扱ってしまう。',
        '相手が聞いてもらえたと感じる前に、アドバイスや自分の話に飛ぶ。',
        '相手の気持ちをわかったつもりになる：尋ねて確かめる（「…ということかな、合ってる？」）。',
        '共感を、同意や基準を下げることと混同する：理解しつつ、譲れない線は守れる。'
      ],
      uses: [
        'チームメンバーが苦しんでいるときの 1 対 1 ミーティング。',
        '顧客からの苦情：問題を解決する前に、不満を言葉にする。',
        'フィードバック：伝える前に、相手がどう受け取るかを想像する。',
        'デザインやプロダクトの仕事：ユーザーインタビューは認知的共感の応用。'
      ],
      interview: [
        { q: '同僚が「すごく遅れていて、もう無理です」と言いました。最初に何と言いますか？', a: '解決する前に気持ちを受け止めて返します。「それは手に負えない感じですよね」。それから「今、何がいちばん助けになりますか？」と尋ねます。手助けを申し出るのは、相手が聞いてもらえたと感じてからです。' },
        { q: '認知的共感と情動的共感の違いは何ですか？', a: '認知的共感は相手の見方を理解すること、情動的共感は相手の感情の一部を自分も感じることです。優れたリーダーは両方に加えてコンパッション（助けるために行動すること）も使い、自分が安定していられるだけの距離を保ちます。' }
      ]
    },
    'social-skills': {
      facts: [
        ['社会的スキル', 'Goleman による EQ の 5 つ目の要素：関係づくり、影響力、チームワーク、対立への対処'],
        ['ラポール', '人と人との間にある、互いの信頼・安心感・理解の感覚'],
        ['ビッド', 'John Gottman の用語で、注意やつながりを求める小さな働きかけ（ひと言、冗談、質問など）'],
        ['向き合う', 'Gottman の研究では、関係が続いたカップルは、互いのビッドに向き合う頻度がはるかに高かった'],
        ['オープンな質問', '「何を」「どのように」「〜について聞かせて」で始める質問。ひと言の答えではなく、話を引き出す']
      ],
      pitfalls: [
        'ラポールをテクニックとして扱う：姿勢をまねたりお世辞を言ったりすると、すぐにわざとらしく感じられる。',
        'ほとんどの時間、自分の話をする。',
        '忙しいときにビッドを見逃す：スマホを手に、目は画面に向いたまま。',
        '1 つのスタイルが誰にでも合うと思い込む：アイコンタクト、雑談、ユーモアは文化や人によって異なる。'
      ],
      uses: [
        '新しいチームメンバーのオンボーディング。',
        '顧客やパートナーとの初回ミーティング。',
        'リモートワーク：ビデオ会議ではビッドを見逃しやすい。チャットのメッセージやカメラ越しの瞬間に反応する。',
        '緊張した会議の後の関係修復。'
      ],
      interview: [
        { q: '新しいステークホルダーとすばやくラポールを築くにはどうしますか？', a: '名前で呼びかけ、相手の目標についてオープンな質問をし、話すより多く聴き、共通点を見つけ、相手が話したことにフォローアップします。本心から関わることが大切です。' },
        { q: '忙しいときに同僚にきつく当たってしまいました。どうしますか？', a: '早めに、さらりと修復します。「さっきはそっけなくてごめん。何を見せたかったの？」。それから、きちんと相手に向き合います。' }
      ]
    },
    'stress-coping': {
      facts: [
        ['ストレス評価（appraisal）', 'Lazarus & Folkman：ストレスは、要求を自分のリソースと比べてどう評価するかで決まる'],
        ['Yerkes–Dodson', '1908 年の知見で、よく逆 U 字型で描かれる。適度な覚醒はパフォーマンスを高め、高すぎる覚醒は下げる（特に難しい課題で）'],
        ['問題焦点型コーピング', '原因に働きかける：計画する、優先順位をつける、範囲を交渉する、助けを求める'],
        ['情動焦点型コーピング', '気持ちに対処する：呼吸、運動、話すこと、捉え直し'],
        ['制御', 'コントロールできる範囲に合わせて手段を選ぶ。多くの状況では両方が必要']
      ],
      pitfalls: [
        '疲れ果てるまでストレスに気づかない。',
        '回避（スクロール、感覚を麻痺させる）だけに頼る：今は楽になるが、問題は残る。',
        '本当の解決策は業務量を変えることなのに、「落ち着く」ことだけで済ませる。',
        '長く続くストレスを、1 人で耐え抜くものとして扱う。'
      ],
      uses: [
        '大きなリリースの前：上司と早めに優先順位を合意する。',
        '毎週のチェック：体・心・行動のサインはどうか？',
        'チームの振り返り：業務量を個人の失敗ではなく、チームの課題として話し合う。',
        '支援先を知っておく：上司、人事、従業員支援プログラム（EAP）、医師。'
      ],
      interview: [
        { q: 'ストレスにどう対処しているか教えてください。', a: '早期のサインに気づき、変えられることと変えられないことを分け、問題焦点型の手段（計画し直す、助けを求める）と情動焦点型の手段（運動、人と話す）を使います。長く続く場合は早めに支援を求めます。' },
        { q: 'チームメンバーが何週間もストレスを抱えているようで、よく眠れていません。どうしますか？', a: '個別に声をかけて話を聴きます。自分にできること（業務量、優先順位）を手伝い、上司、医師、カウンセラーに相談するよう勧めます。あなたはその人のセラピストではありません。' }
      ]
    }
  });
})();
