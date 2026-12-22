/* Negotiation track — Intermediate lessons (level 'mid'): anchors & first offers, concessions & trading,
 * creating value. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at` (it throws if a
 * looked-up line is missing, so notes and steps cannot drift apart). The same small cast runs through all
 * three lessons: You (a freelance web designer) and Leo (a manager at the fictional ShopCo).
 * Every number on stage is computed from the fixed data below, with checks that throw if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (ng2-*). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* 12450 -> "$12,450" (fixed format, no locale) */
  var usd = function (v) { var s = String(Math.abs(v)); return (v < 0 ? '−' : '') + '$' + s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="ng2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ng2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="ng2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="ng2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ng2-eye" cx="27" cy="18.5" r="1.8"/><circle class="ng2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ng2-mo ng2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ng2-mo ng2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ng2-mo ng2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'ng2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'ng2-hap ng2-sad'); if (m) a.add(id, 'ng2-' + m); };
  /* speech / thought bubble, anchored by its BOTTOM edge so longer text grows upward.
   * tail: bl / br (down-left / down-right); th = thought bubble (dashed, no tail) */
  var bub = function (id, x, bottom, w, tail, cls) {
    return I(id, x, 0, '', { w: w, cls: 'ng2-bub ng2-' + tail + ' ' + (cls || 'gray') + ' hidden', style: 'top:auto;bottom:' + bottom + 'px;' });
  };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  /* the two people, same place in every lesson */
  var cast = function (p, youRole) {
    return fig(p + '-you', 44, 300, 'あなた', youRole, 'blue hidden') +
      fig(p + '-leo', 372, 300, 'Leo', 'ShopCo · 買い手', 'purple ng2-mgr hidden') +
      bub(p + '-by', 18, 158, 222, 'bl', 'blue') +
      bub(p + '-bl', 244, 158, 222, 'br', 'purple');
  };
  /* a numbered rule row that lights up when reached */
  var rule = function (id, n, html) { return '<div class="ng2-rule" id="' + id + '"><i>' + n + '</i><span>' + html + '</span></div>'; };
  var lit = function (a, id, t) { a.add(id, 'ng2-on'); tone(a, id, t || 'green'); a.flash(id); };

  var S = [];

  /* ======================= 1. Anchors & First Offers ======================= */
  var anCode = [
    '# アンカーと最初の提示',
    'アンカー：最初にテーブルに出る数字',
    '- 交渉全体をその数字へ引き寄せる',
    '- Tversky & Kahneman（1974）：人は調整が足りない',
    '',
    '# 今回の案件',
    '- あなたは ShopCo にウェブサイト刷新の見積もりを出す',
    '- あなたの撤退ライン（留保価格）：$8,000',
    '- Leo の上限：$12,000（あなたには見えない）',
    '- ZOPA：$8,000 – $12,000',
    '',
    '# 相手が先にアンカーを置いたら',
    '- 相手の数字から交渉を始めない',
    '- 名前を付ける（指摘する）→ 脇に置く → データで再アンカー：',
    '  「同様のプロジェクトは $9,000 – $11,000 です」',
    '',
    '# 自分が先に提示するなら',
    '- 低すぎると取れたはずのお金を逃す',
    '- 極端すぎると交渉が終わることも',
    '- 意欲的かつ信頼できる数字を、理由とともに',
    '- 細かい数字は下調べの証：$12,450',
    '',
    '# 先に提示すべきか？',
    '- 情報が十分：多くの場合イエス',
    '- 情報が少ない：まず質問する',
    '',
    '# 着地点',
    '- 多くの場合、双方の最初の提示の間'
  ];
  var anAt = finder(anCode, 'anchoring');
  /* price scale: $6,000 .. $16,000 drawn from x = 50 to x = 450 */
  var AN = { lo: 6000, hi: 16000, x0: 50, x1: 450, lineY: 150,
    walk: 8000, limit: 12000, leoAnchor: 6000, pulled: 7500, mktLo: 9000, mktHi: 11000,
    timid: 9000, extreme: 20000, ambitious: 12450, counter: 9500, deal: 11000 };
  var ax = function (v) { return AN.x0 + (v - AN.lo) * (AN.x1 - AN.x0) / (AN.hi - AN.lo); };
  var AN_LEFT = AN.limit - AN.timid;                       /* money a timid offer can leave behind */
  var AN_MID = (AN.ambitious + AN.counter) / 2;            /* midpoint of the two first offers */
  if (AN_LEFT !== 3000 || AN_MID !== 10975 || ax(AN.walk) !== 130 || ax(AN.limit) !== 290 ||
      !(AN.deal >= AN.walk && AN.deal <= AN.limit) || Math.abs(AN.deal - AN_MID) > 50 ||
      !(AN.pulled < AN.walk) || !(AN.extreme > AN.hi) || !(AN.ambitious > AN.limit)) throw new Error('anchoring: data');
  /* pin rows: label top y and stem length down/up to the price line */
  var ROW = { hi: [40, 70, 'up'], lo: [92, 18, 'up'], dn: [170, 18, 'dn'], deep: [208, 56, 'dn'] };
  var pin = function (id, v, row, num, sub, cls) {
    var r = ROW[row];
    return I(id, ax(v) - 52, r[0], '<b>' + num + '</b><small>' + sub + '</small>',
      { w: 104, cls: 'ng2-pin ng2-' + r[2] + ' ' + cls + ' hidden', style: '--s:' + r[1] + 'px;' });
  };
  var band = function (id, a, b, y, h, label, cls) {
    return I(id, ax(a), y, '<span>' + label + '</span>', { w: ax(b) - ax(a), h: h, cls: 'ng2-band ' + cls + ' hidden' });
  };
  var TICKS = [6000, 8000, 10000, 12000, 14000, 16000];
  var anRow = function (k, name, num, note) {
    return '<div class="ng2-opt" id="ng2-an-o' + k + '"><b>' + name + '</b><span>' + num + '</span><i id="ng2-an-v' + k + '">?</i></div>' +
      '<div class="ng2-optn">' + note + '</div>';
  };
  S.push({
    level: 'mid', id: 'anchoring', title: 'アンカーと最初の提示', pillar: '価値の獲得', file: 'anchoring.md',
    tag: '最初の数字は交渉全体を<b>引き寄せます</b>。悪いアンカーには抵抗し、良いアンカーを置きましょう。意欲的で信頼でき、理由のある数字です。',
    code: anCode.join('\n'),
    html:
      I('ng2-an-line', AN.x0, AN.lineY - 2, '', { w: AN.x1 - AN.x0, h: 5, cls: 'ng2-line hidden' }) +
      TICKS.map(function (t, k) {
        return I('ng2-an-t' + k, ax(t) - 20, AN.lineY + 5, (t / 1000) + 'k', { w: 40, cls: 'ng2-tick hidden' });
      }).join('') +
      band('ng2-an-zopa', AN.walk, AN.limit, AN.lineY - 15, 13, 'ZOPA', 'green') +
      band('ng2-an-mkt', AN.mktLo, AN.mktHi, AN.lineY + 19, 8, '', 'amber') +
      I('ng2-an-mktl', ax(AN.mktLo), AN.lineY + 31, '市場レンジ', { w: ax(AN.mktHi) - ax(AN.mktLo), cls: 'ng2-tick ng2-amb hidden' }) +
      I('ng2-an-hook', 60, 200, '<span class="chip blue big">⚓ 最初の数字が残りを引き寄せる</span>', { w: 380, cls: 'hidden', style: 'text-align:center;' }) +
      pin('ng2-an-pw', AN.walk, 'hi', usd(AN.walk), 'あなたの撤退ライン', 'blue') +
      pin('ng2-an-pl', AN.limit, 'hi', '? ' + usd(AN.limit), 'Leo の上限 · 非公開', 'purple ng2-ghost') +
      pin('ng2-an-pa', AN.leoAnchor, 'dn', usd(AN.leoAnchor), 'Leo のアンカー', 'red') +
      pin('ng2-an-pp', AN.pulled, 'deep', usd(AN.pulled), '引きずられた対案？', 'red ng2-ghost') +
      pin('ng2-an-pt', AN.timid, 'lo', usd(AN.timid), '低すぎる提示', 'amber') +
      I('ng2-an-gap', ax(AN.timid), AN.lineY + 22, '<span>最大 ' + usd(AN_LEFT) + ' を取り逃す</span>',
        { w: ax(AN.limit) - ax(AN.timid), cls: 'ng2-gap hidden' }) +
      I('ng2-an-px', 352, ROW.lo[0], '<b>' + usd(AN.extreme) + ' →</b><small>目盛りの外</small>', { w: 100, cls: 'ng2-pin ng2-off red hidden' }) +
      pin('ng2-an-pg', AN.ambitious, 'hi', usd(AN.ambitious), 'あなたの最初の提示', 'green') +
      pin('ng2-an-pc', AN.counter, 'dn', usd(AN.counter), 'Leo の対案', 'purple') +
      pin('ng2-an-pd', AN.deal, 'deep', usd(AN.deal), '合意', 'green ng2-deal') +
      cast('ng2-an', 'デザイナー') +
      I('ng2-an-deal', 484, 46, '<div class="hd">今回の案件</div>' +
        '<div class="ng2-kv"><i>案件</i><b>ウェブサイト刷新</b></div>' +
        '<div class="ng2-kv blue"><i>あなたの撤退ライン</i><b>' + usd(AN.walk) + '</b></div>' +
        '<div class="ng2-kv purple"><i>Leo の上限</i><b>? (' + usd(AN.limit) + ')</b></div>' +
        '<div class="ng2-kv green"><i>ZOPA</i><b>' + usd(AN.walk) + ' – ' + usd(AN.limit) + '</b></div>',
        { w: 296, cls: 'card gray hidden' }) +
      I('ng2-an-resp', 484, 222, '<div class="hd">相手が先にアンカーを置いたら</div>' +
        rule('ng2-an-r0', 1, '相手の数字から交渉しない') +
        rule('ng2-an-r1', 2, '指摘して脇に置く') +
        rule('ng2-an-r2', 3, '外部データで再アンカー'),
        { w: 296, cls: 'card amber hidden' }) +
      I('ng2-an-fo', 484, 46, '<div class="hd">あなたの最初の提示</div>' +
        anRow(0, '低すぎる', usd(AN.timid), 'すぐ合意、お金を取り逃す') +
        anRow(1, '極端', usd(AN.extreme), '理由なし、信頼を失う') +
        anRow(2, '意欲的', usd(AN.ambitious), '目標より上、理由あり'),
        { w: 296, cls: 'card blue hidden' }) +
      I('ng2-an-go', 484, 232, '<div class="hd">先に提示する？</div>' +
        '<div class="ng2-kv green"><i>相場を知っている</i><b>多くの場合イエス</b></div>' +
        '<div class="ng2-kv amber"><i>情報が少ない</i><b>まず質問する</b></div>',
        { w: 296, cls: 'card gray hidden' }) +
      I('ng2-an-land', 484, 240, '<div class="ng2-calc">(' + usd(AN.ambitious) + ' + ' + usd(AN.counter) + ') ÷ 2 = <b>' + usd(AN_MID) + '</b></div>' +
        '<div class="ng2-calc">合意額 <b>' + usd(AN.deal) + '</b> · ZOPA の範囲内</div>',
        { w: 296, cls: 'card green hidden' }) +
      moral('ng2-an-moral', '理由を添えて意欲的で信頼できるアンカーを置き、相手のアンカーから交渉しない'),
    steps: [
      { line: anAt('アンカー：最初に', '- 交渉全体を', '- Tversky'), say: '<b>アンカー</b>とは、最初にテーブルに出る数字です。誰もがそこから調整しますが、たいてい<b>調整が足りません</b>。', run: function (a) {
        a.show('ng2-an-line ng2-an-t0 ng2-an-t1 ng2-an-t2 ng2-an-t3 ng2-an-t4 ng2-an-t5 ng2-an-hook'); a.flash('ng2-an-hook');
      }, wait: 3000 },
      { line: anAt('# 今回の案件', '- あなたは ShopCo に', '- あなたの撤退ライン', '- Leo の上限', '- ZOPA'), say: 'Leo にウェブサイト刷新の見積もりを出します。あなたの撤退ラインは <b>' + usd(AN.walk) + '</b>、Leo の隠れた上限は ' + usd(AN.limit) + '。この間が <b>ZOPA</b>（合意可能領域）です。', run: function (a) {
        a.hide('ng2-an-hook'); a.show('ng2-an-you ng2-an-leo ng2-an-pw ng2-an-pl ng2-an-zopa ng2-an-deal'); a.flash('ng2-an-zopa');
      }, wait: 3600 },
      { line: anAt('# 相手が先にアンカーを置いたら'), say: 'Leo が先に、とても低い数字を出します：<b>' + usd(AN.leoAnchor) + '</b>。そこから交渉すると、あなたの対案は引きずり下ろされ、自分の撤退ラインを下回ることさえあります。', run: function (a) {
        talk(a, 'ng2-an-bl', '“予算は ' + usd(AN.leoAnchor) + '.”');
        a.later(600, function () { a.show('ng2-an-pa'); a.flash('ng2-an-pa'); });
        a.later(1200, function () {
          a.show('ng2-an-pp'); mood(a, 'ng2-an-you', 'sad');
          talk(a, 'ng2-an-by', 'もしかして ' + usd(AN.pulled) + '…?');
          a.add('ng2-an-by', 'ng2-th');
        });
      }, wait: 4000 },
      { line: anAt('- 相手の数字から', '- 名前を付ける', '同様のプロジェクト'), say: '代わりに、アンカーを<b>指摘</b>して脇に置き、相場などの外部データで<b>再アンカー</b>します。', run: function (a) {
        a.hide('ng2-an-pp'); a.rm('ng2-an-by', 'ng2-th'); mood(a, 'ng2-an-you', null);
        talk(a, 'ng2-an-by', '“相場よりずっと低いですね。同様のプロジェクトは ' + usd(AN.mktLo) + '–' + usd(AN.mktHi) + '.”');
        a.show('ng2-an-mkt ng2-an-mktl ng2-an-resp'); lit(a, 'ng2-an-r0', 'amber'); lit(a, 'ng2-an-r1', 'amber'); lit(a, 'ng2-an-r2', 'amber');
        a.later(800, function () { talk(a, 'ng2-an-bl', '“うーん、なるほど。詳しく聞かせてください。”'); });
      }, wait: 4000 },
      { line: anAt('# 自分が先に提示するなら', '- 低すぎる'), say: '巻き戻して、今度は<b>あなた</b>が先に提示します。控えめな ' + usd(AN.timid) + ' はすぐに受け入れられますが、最大 <b>' + usd(AN_LEFT) + '</b> を取り逃します。', run: function (a) {
        a.hide('ng2-an-pa ng2-an-mkt ng2-an-mktl ng2-an-deal ng2-an-resp ng2-an-bl'); a.show('ng2-an-fo ng2-an-pt ng2-an-gap');
        talk(a, 'ng2-an-by', '“お引き受けできる金額は ' + usd(AN.timid) + '.”');
        a.later(600, function () { talk(a, 'ng2-an-bl', '“決まりです！” <small>（もっと払ってもよかった）</small>'); mood(a, 'ng2-an-leo', 'hap'); });
        a.set('ng2-an-v0', '✗'); tone(a, 'ng2-an-o0', 'amber'); a.flash('ng2-an-pt');
      }, wait: 3800 },
      { line: anAt('- 極端すぎる'), say: '極端すぎると逆効果です：理由のない <b>' + usd(AN.extreme) + '</b> は真剣に見えません。Leo はそのまま去ってしまうかもしれません。', run: function (a) {
        a.hide('ng2-an-pt ng2-an-gap'); a.show('ng2-an-px'); a.flash('ng2-an-px');
        talk(a, 'ng2-an-by', '“金額は ' + usd(AN.extreme) + '.”');
        a.later(600, function () { talk(a, 'ng2-an-bl', '“では、ほかに頼みます。”'); mood(a, 'ng2-an-leo', 'sad'); });
        a.set('ng2-an-v1', '✗'); tone(a, 'ng2-an-o1', 'red');
      }, wait: 3600 },
      { line: anAt('- 意欲的かつ信頼できる', '- 細かい数字'), say: 'より良いのは、理由を添えた<b>意欲的かつ信頼できる</b>数字です。細かい ' + usd(AN.ambitious) + ' という数字は計算した証拠になり、相手の対案も小さくなりがちです。', run: function (a) {
        a.hide('ng2-an-px ng2-an-pl'); a.show('ng2-an-pg'); a.flash('ng2-an-pg'); mood(a, 'ng2-an-leo', null);
        talk(a, 'ng2-an-by', '“' + usd(AN.ambitious) + '：デザイン 3 回、モバイル対応、6 か月のサポート込みです。”');
        a.later(600, function () { talk(a, 'ng2-an-bl', '“思ったより高いですね…話し合いましょう。”'); });
        a.set('ng2-an-v2', '✓'); tone(a, 'ng2-an-o2', 'green');
      }, wait: 4000 },
      { line: anAt('# 先に提示すべきか？', '- 情報が十分', '- 情報が少ない'), say: '<b>相場を知っている</b>なら先に提示しましょう。情報が少ないなら、まず質問して相手に手の内を見せてもらいます。', run: function (a) {
        a.show('ng2-an-go'); a.flash('ng2-an-go');
      }, wait: 3200 },
      { line: anAt('# 着地点', '- 多くの場合'), say: 'Leo の対案は ' + usd(AN.counter) + '。取引は双方の最初の提示の間に着地することが多く、ここでは <b>' + usd(AN.deal) + '</b>。中間点に近く、ZOPA の範囲内です。', run: function (a) {
        talk(a, 'ng2-an-bl', '“こちらの提示は ' + usd(AN.counter) + '.”');
        a.show('ng2-an-pc'); a.flash('ng2-an-pc');
        a.later(800, function () {
          a.hide('ng2-an-go'); a.show('ng2-an-pd ng2-an-land'); a.flash('ng2-an-pd');
          talk(a, 'ng2-an-by', '“では、この金額で合意しましょう： ' + usd(AN.deal) + '.”');
          mood(a, 'ng2-an-you', 'hap'); mood(a, 'ng2-an-leo', 'hap');
        });
      }, wait: 4000 },
      { say: '<b>意欲的かつ信頼できる</b>アンカーを理由とともに置き、相手の数字から交渉しないこと。', run: function (a) {
        a.hide('ng2-an-by ng2-an-bl'); a.show('ng2-an-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Concessions & Trading ======================= */
  var cnCode = [
    '# 譲歩と取引',
    '譲歩：合意に近づくために何かを手放すこと',
    '- 始める前に計画しておく',
    '- 最初の提示 $12,450 · 目標 $11,500 · 撤退ライン $8,000',
    '',
    '# 譲歩のパターンはメッセージになる',
    '✗ 大きくなる譲歩幅：−200, −500, −900',
    '  「まだまだ余裕がある」',
    '✓ 小さくなる譲歩幅：−500, −250, −100',
    '  「もう限界に近い」',
    '',
    '# タダでは譲らない',
    '- 取引：「そちらが…なら、こちらは…」',
    '- ラベル付けして、価値が見えるようにする',
    '',
    '# 落とし穴',
    '- 差額の折半を反射的に行う',
    '- 沈黙を埋めるためだけに譲歩する',
    '- ニブル：「あ、それともう 1 つ…」',
    '  無償ではなく取引で応じる',
    '',
    '# パッケージ全体を書き留める'
  ];
  var cnAt = finder(cnCode, 'concessions');
  var CN = { open: 12450, target: 11500, walk: 8000, grow: [200, 500, 900], shrink: [500, 250, 100], leoOffer: 10000, counter: 11200 };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var CN_ROOM = CN.open - CN.target;
  var CN_GROW_END = CN.open - sum(CN.grow);
  var CN_SHRINK_END = CN.open - sum(CN.shrink);
  var CN_SPLIT = (CN_SHRINK_END + CN.leoOffer) / 2;
  if (CN_ROOM !== 950 || CN_GROW_END !== 10850 || CN_SHRINK_END !== 11600 || CN_SPLIT !== 10800 ||
      !(CN_GROW_END < CN.target) || !(CN_SHRINK_END >= CN.target) || !(CN_SPLIT < CN.target) ||
      !(CN.counter > CN_SPLIT && CN.counter < CN_SHRINK_END)) throw new Error('concessions: data');
  /* bar charts: bar height = amount * 0.12 px (900 -> 108 px), baseline y = 196 */
  var BASE = 196, PX = 0.12;
  var bars = function (p, xs, x0, cls) {
    return xs.map(function (v, k) {
      var h = Math.round(v * PX);
      return I(p + k, x0 + k * 58, BASE - h, '<span>−' + v + '</span>', { w: 42, h: h, cls: 'ng2-bar ' + cls + ' hidden' });
    }).join('');
  };
  if (Math.round(900 * PX) !== 108) throw new Error('concessions: bar scale');
  S.push({
    level: 'mid', id: 'concessions', title: '譲歩と取引', pillar: '価値の獲得', file: 'concessions.md',
    tag: '譲るときは<b>小さくなる</b>幅で、しかも取引としてだけ：「そちらが…なら、こちらは…」。',
    code: cnCode.join('\n'),
    html:
      I('ng2-cn-ga', 20, 44, '<b>✗ 大きくなる</b><small>' + usd(CN.open) + ' → ' + usd(CN_GROW_END) + '</small>', { w: 200, cls: 'ng2-chart red hidden' }) +
      I('ng2-cn-gb', 240, 44, '<b>✓ 小さくなる</b><small>' + usd(CN.open) + ' → ' + usd(CN_SHRINK_END) + '</small>', { w: 200, cls: 'ng2-chart green hidden' }) +
      I('ng2-cn-axa', 20, BASE, '', { w: 200, h: 2, cls: 'ng2-axis hidden' }) +
      I('ng2-cn-axb', 240, BASE, '', { w: 200, h: 2, cls: 'ng2-axis hidden' }) +
      bars('ng2-cn-a', CN.grow, 40, 'red') +
      bars('ng2-cn-b', CN.shrink, 260, 'green') +
      I('ng2-cn-ma', 20, 208, '<span class="chip red">「まだまだ余裕がある」</span>', { w: 200, cls: 'hidden', style: 'text-align:center;' }) +
      I('ng2-cn-mb', 240, 208, '<span class="chip green">「もう限界に近い」</span>', { w: 200, cls: 'hidden', style: 'text-align:center;' }) +
      I('ng2-cn-pkg', 40, 56, '<div class="hd">合意したパッケージ</div>' +
        '<div class="ng2-kv green"><i>価格</i><b>' + usd(CN.counter) + '</b></div>' +
        '<div class="ng2-kv blue"><i>納期</i><b>4 週間（当初 6 週間）</b></div>' +
        '<div class="ng2-kv blue"><i>支払い</i><b>50% 前払い</b></div>' +
        '<div class="ng2-kv purple"><i>追加</i><b>ロゴ + ポートフォリオ掲載</b></div>',
        { w: 400, cls: 'card green hidden' }) +
      cast('ng2-cn', 'デザイナー') +
      I('ng2-cn-plan', 484, 46, '<div class="hd">あなたの計画</div><div class="ng2-cells">' +
        '<div class="ng2-cell"><i>最初の提示</i><b>' + usd(CN.open) + '</b></div>' +
        '<div class="ng2-cell green"><i>目標</i><b>' + usd(CN.target) + '</b></div>' +
        '<div class="ng2-cell red"><i>撤退ライン</i><b>' + usd(CN.walk) + '</b></div>' +
        '<div class="ng2-cell blue" id="ng2-cn-now"><i>現在</i><b id="ng2-cn-nowv">' + usd(CN.open) + '</b></div></div>',
        { w: 296, cls: 'card blue hidden' }) +
      I('ng2-cn-rules', 484, 150, '<div class="hd">ルール</div>' +
        rule('ng2-cn-r0', 1, '小さくなる譲歩幅') +
        rule('ng2-cn-r1', 2, '「そちらが…なら、こちらは…」') +
        rule('ng2-cn-r2', 3, '譲歩にラベルを付ける') +
        rule('ng2-cn-r3', 4, '反射的に折半しない') +
        rule('ng2-cn-r4', 5, '沈黙を活かす') +
        rule('ng2-cn-r5', 6, 'ニブルには取引で'),
        { w: 296, cls: 'card gray hidden' }) +
      moral('ng2-cn-moral', '譲歩はゆっくり、小さくなる幅で、取引としてだけ'),
    steps: [
      { line: cnAt('譲歩：', '- 始める前に計画', '- 最初の提示'), say: '<b>譲歩</b>とは、合意に近づくために手放すものです。始める前に計画しましょう。ここでは目標まで <b>' + usd(CN_ROOM) + '</b> の余地があります。', run: function (a) {
        a.show('ng2-cn-you ng2-cn-leo ng2-cn-plan'); a.flash('ng2-cn-plan');
      }, wait: 3400 },
      { line: cnAt('✗ 大きくなる譲歩幅', '「まだまだ余裕がある」'), say: '譲歩幅がどんどん大きくなると、Leo には<b>まだまだ余裕がある</b>と伝わります。Leo は押し続け、あなたは最終的に ' + usd(CN_GROW_END) + 'で終わり、目標を下回ります。', run: function (a) {
        a.show('ng2-cn-ga ng2-cn-axa');
        CN.grow.forEach(function (v, k) { a.later(300 * k, function () { a.show('ng2-cn-a' + k); a.flash('ng2-cn-a' + k); }); });
        a.later(1000, function () {
          a.show('ng2-cn-ma'); a.set('ng2-cn-nowv', usd(CN_GROW_END)); tone(a, 'ng2-cn-now', 'red');
          talk(a, 'ng2-cn-bl', '“その調子、あと少しですよ…”'); mood(a, 'ng2-cn-leo', 'hap'); mood(a, 'ng2-cn-you', 'sad');
        });
      }, wait: 4000 },
      { line: cnAt('✓ 小さくなる譲歩幅', '「もう限界に近い」'), say: '小さくなる譲歩幅は「<b>もう限界に近い</b>」と伝えます。同じ圧力でも、あなたは ' + usd(CN_SHRINK_END) + 'で止まり、目標を上回ります。', run: function (a) {
        a.show('ng2-cn-gb ng2-cn-axb ng2-cn-rules');
        CN.shrink.forEach(function (v, k) { a.later(300 * k, function () { a.show('ng2-cn-b' + k); a.flash('ng2-cn-b' + k); }); });
        a.later(1000, function () {
          a.show('ng2-cn-mb'); a.set('ng2-cn-nowv', usd(CN_SHRINK_END)); tone(a, 'ng2-cn-now', 'green');
          talk(a, 'ng2-cn-bl', '“どうやらここまでのようですね。”'); mood(a, 'ng2-cn-leo', null); mood(a, 'ng2-cn-you', null);
          lit(a, 'ng2-cn-r0');
        });
      }, wait: 4000 },
      { line: cnAt('# タダでは譲らない', '- 取引：'), say: 'Leo が納期の短縮を求めます。ただ承諾するのではなく、<b>取引</b>しましょう。「4 週間で納品するなら、50% 前払いしていただけますか？」', run: function (a) {
        talk(a, 'ng2-cn-bl', '“6 週間ではなく 4 週間で納品できますか？”');
        a.later(700, function () { talk(a, 'ng2-cn-by', '“4 週間で納品する<b>なら</b>、<b>その代わり</b> 50% 前払いしていただけますか？”'); lit(a, 'ng2-cn-r1'); });
      }, wait: 3800 },
      { line: cnAt('- ラベル付け'), say: '自分にとってのコストを<b>言葉にして</b>、価値が見えるようにします。人は受け取ったと感じたものを返そうとするものです。', run: function (a) {
        talk(a, 'ng2-cn-by', '“4 週間はかなり厳しいです。御社のために別の案件を動かすことになります。”');
        a.later(600, function () { talk(a, 'ng2-cn-bl', '“ありがとうございます。50% 前払いで大丈夫です。”'); mood(a, 'ng2-cn-leo', 'hap'); lit(a, 'ng2-cn-r2'); });
      }, wait: 3800 },
      { line: cnAt('- 差額の折半'), say: 'Leo は ' + usd(CN.leoOffer) + ' を提示し、「間を取りましょう」と言います： ' + usd(CN_SPLIT) + '。これは目標を下回るので、代わりに<b>取引で切り返し</b>ます。', run: function (a) {
        mood(a, 'ng2-cn-leo', null);
        talk(a, 'ng2-cn-bl', '“こちらは ' + usd(CN.leoOffer) + '。間を取って ' + usd(CN_SPLIT) + '.”');
        a.later(700, function () {
          talk(a, 'ng2-cn-by', '“こちらの提示は ' + usd(CN.counter) + ' で、今週ご契約いただけるなら。”');
          a.set('ng2-cn-nowv', usd(CN.counter)); lit(a, 'ng2-cn-r3');
        });
      }, wait: 4000 },
      { line: cnAt('- 沈黙を埋めるためだけに譲歩'), say: 'そして…沈黙。値引きで埋めたくなりますが、<b>やめましょう</b>。落ち着いて待ち、Leo に考えさせます。', run: function (a) {
        talk(a, 'ng2-cn-bl', '…');
        talk(a, 'ng2-cn-by', '<i class="ng2-btag">心の声</i>✗ “じゃあ、 ' + usd(CN.counter - 500) + '?” 待つ。');
        a.add('ng2-cn-by', 'ng2-th');
        a.later(900, function () { talk(a, 'ng2-cn-bl', '“…わかりました。 ' + usd(CN.counter) + '、今週中に契約します。”'); lit(a, 'ng2-cn-r4'); });
      }, wait: 4000 },
      { line: cnAt('- ニブル', '取引で応じる'), say: '合意の後には<b>ニブル</b>（ちょっとした追加要求）が来ます。無償で応じず、小さな取引で応えましょう。', run: function (a) {
        a.rm('ng2-cn-by', 'ng2-th');
        talk(a, 'ng2-cn-bl', '“あ、それとロゴも追加してもらえますか？”');
        a.later(700, function () { talk(a, 'ng2-cn-by', '“喜んで。サイトをポートフォリオに載せてもよければ。”'); lit(a, 'ng2-cn-r5'); });
      }, wait: 3800 },
      { line: cnAt('# パッケージ全体'), say: '<b>パッケージ全体</b>を書き留めます：価格、納期、支払い、追加項目。どの譲歩も何かと引き換えでした。', run: function (a) {
        a.hide('ng2-cn-ga ng2-cn-gb ng2-cn-axa ng2-cn-axb ng2-cn-ma ng2-cn-mb ng2-cn-a0 ng2-cn-a1 ng2-cn-a2 ng2-cn-b0 ng2-cn-b1 ng2-cn-b2');
        a.show('ng2-cn-pkg'); a.flash('ng2-cn-pkg');
        talk(a, 'ng2-cn-bl', '“決まりです。”'); talk(a, 'ng2-cn-by', '“決まりですね。書面でお送りします。”');
        mood(a, 'ng2-cn-you', 'hap'); mood(a, 'ng2-cn-leo', 'hap');
      }, wait: 3600 },
      { say: '譲歩は<b>ゆっくり</b>、小さくなる幅で、<b>取引</b>としてだけ行いましょう。', run: function (a) {
        a.hide('ng2-cn-by ng2-cn-bl'); a.show('ng2-cn-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Creating Value ======================= */
  var cvCode = [
    '# 価値の創造',
    '俗説：「パイは決まっている。あなたの得は私の損」',
    '（Bazerman & Neale はこれを「固定パイの神話」と呼ぶ）',
    '',
    '# 論点を増やす',
    '- 価格、公開日、前払い、ポートフォリオ掲載',
    '- 論点が多いほど取引の余地が広がる',
    '',
    '# 優先事項を探る（「なぜ？」と聞く）',
    '- Leo：ホリデーセール前に公開したい',
    '- あなた：キャッシュフロー（前払い）',
    '',
    '# 2 つの合意案を比べる',
    '- すべての論点で中間を取る',
    '- 取引：相手がより重視するものを譲り、自分がより重視するものを得る',
    '- 両立する論点：相手の負担はゼロ、自分には得',
    '',
    '# パッケージ提案（MESO）',
    '- 2–3 個のパッケージを提示（どれも自分には同等）',
    '- 相手の選択で優先事項が分かる',
    '',
    '# それから公平に分ける',
    '- 公正な基準を使い、BATNA と照らし合わせる'
  ];
  var cvAt = finder(cvCode, 'creating-value');
  /* issues: option labels, your points and Leo's points for each option (points out of 100) */
  var CV = [
    { k: 'price', name: 'price', o: ['$10k', '$11k', '$12k'], you: [0, 20, 40], leo: [40, 20, 0] },
    { k: 'date', name: '公開', o: ['10 週', '8 週', '6 週'], you: [10, 5, 0], leo: [0, 25, 50] },
    { k: 'pay', name: '前払い', o: ['0%', '25%', '50%'], you: [0, 15, 30], leo: [10, 5, 0] },
    { k: 'port', name: 'ポートフォリオ', o: ['なし', 'あり'], you: [0, 10], leo: [0, 0] }
  ];
  var score = function (pick) {
    var y = 0, l = 0;
    CV.forEach(function (iss, k) { y += iss.you[pick[k]]; l += iss.leo[pick[k]]; });
    return [y, l];
  };
  var MIDDLE = [1, 1, 1, 0], HALF = [1, 2, 2, 0], TRADE = [1, 2, 2, 1];
  var MESO = [[1, 2, 2, 1], [2, 1, 1, 0], [1, 0, 2, 0]];
  var sMid = score(MIDDLE), sHalf = score(HALF), sTrade = score(TRADE);
  var sMeso = MESO.map(score);
  var CREATED = (sTrade[0] + sTrade[1]) - (sMid[0] + sMid[1]);
  if (sMid[0] !== 40 || sMid[1] !== 50 || sHalf[0] !== 50 || sHalf[1] !== 70 || sTrade[0] !== 60 || sTrade[1] !== 70 || CREATED !== 40 ||
      sMeso.some(function (s) { return s[0] !== 60; }) || sMeso[0][1] !== 70 || sMeso[1][1] !== 30 || sMeso[2][1] !== 20)
    throw new Error('creating-value: data');
  var BARW = 1.7; /* px per point (100 -> 170 px) */
  var cvRow = function (iss, k) {
    return I('ng2-cv-i' + k, 20, 46 + k * 42, '<b>' + iss.name + '</b>' + iss.o.map(function (o, j) {
      return '<span class="ng2-ch" id="ng2-cv-c' + k + j + '">' + o + '</span>';
    }).join('') + '<em class="ng2-star hidden" id="ng2-cv-s' + k + '"></em><i class="ng2-pts" id="ng2-cv-p' + k + '"></i>', { w: 440, cls: 'ng2-iss hidden' });
  };
  var pick = function (a, sel) {
    CV.forEach(function (iss, k) {
      iss.o.forEach(function (o, j) { a.rm('ng2-cv-c' + k + j, 'ng2-sel'); });
      if (sel[k] === undefined) { a.text('ng2-cv-p' + k, ''); return; }
      a.add('ng2-cv-c' + k + sel[k], 'ng2-sel');
      a.text('ng2-cv-p' + k, '<span class="ng2-py">+' + iss.you[sel[k]] + '</span><span class="ng2-pl">+' + iss.leo[sel[k]] + '</span>');
    });
    /* only issues that are on the table count; with all issues present it must match score() */
    var y = 0, l = 0;
    CV.forEach(function (iss, k) { if (sel[k] !== undefined) { y += iss.you[sel[k]]; l += iss.leo[sel[k]]; } });
    if (sel.length === CV.length) { var s = score(sel); if (s[0] !== y || s[1] !== l) throw new Error('creating-value: score'); }
    a.css('ng2-cv-gy', 'width', Math.round(y * BARW) + 'px'); a.set('ng2-cv-ny', String(y));
    a.css('ng2-cv-gl', 'width', Math.round(l * BARW) + 'px'); a.set('ng2-cv-nl', String(l));
    a.set('ng2-cv-nt', String(y + l));
  };
  var star = function (a, k, txt, t) { a.text('ng2-cv-s' + k, txt); tone(a, 'ng2-cv-s' + k, t); a.show('ng2-cv-s' + k); a.flash('ng2-cv-s' + k); };
  S.push({
    level: 'mid', id: 'creating-value', title: '価値の創造', pillar: '価値の創造', file: 'creating-value.md',
    tag: '優先順位の違いはチャンスです。<b>自分にとってあまり重要でない</b>ものを、<b>より重要な</b>ものと交換すれば、双方が得をします。',
    code: cvCode.join('\n'),
    html:
      CV.map(cvRow).join('') +
      I('ng2-cv-sl', 364, 26, '<span class="ng2-py">あなた</span><span class="ng2-pl">Leo</span>', { w: 96, cls: 'ng2-pts ng2-ptsh hidden' }) +
      I('ng2-cv-pie', 120, 210, '<span class="chip red big">「あなたの得は私の損」？</span>', { w: 240, cls: 'hidden', style: 'text-align:center;' }) +
      cast('ng2-cv', 'デザイナー') +
      I('ng2-cv-sc', 484, 46, '<div class="hd">ポイント（各 100 点満点）</div>' +
        '<div class="ng2-sbar blue"><b>あなた</b><span><i id="ng2-cv-gy"></i></span><em id="ng2-cv-ny">0</em></div>' +
        '<div class="ng2-sbar purple"><b>Leo</b><span><i id="ng2-cv-gl"></i></span><em id="ng2-cv-nl">0</em></div>' +
        '<div class="ng2-kv"><i>価値の合計</i><b id="ng2-cv-nt">0</b></div>',
        { w: 296, cls: 'card gray hidden' }) +
      I('ng2-cv-cmp', 484, 186, '<div class="ng2-cmp"><span></span><b>あなた</b><b>Leo</b><b>合計</b></div>' +
        '<div class="ng2-cmp amber"><span>すべて中間</span><em>' + sMid[0] + '</em><em>' + sMid[1] + '</em><em>' + (sMid[0] + sMid[1]) + '</em></div>' +
        '<div class="ng2-cmp green"><span>交換あり</span><em>' + sTrade[0] + '</em><em>' + sTrade[1] + '</em><em>' + (sTrade[0] + sTrade[1]) + '</em></div>' +
        '<div class="ng2-calc">創出された価値：<b>+' + CREATED + '</b></div>',
        { w: 296, cls: 'card green hidden' }) +
      I('ng2-cv-meso', 484, 186, '<div class="hd">3 つのパッケージ · あなたにはどれも ' + sMeso[0][0] + ' 点</div>' + MESO.map(function (m, j) {
        return '<div class="ng2-pk" id="ng2-cv-m' + j + '"><b>' + 'ABC'.charAt(j) + '</b><span>' +
          CV.map(function (iss, k) { return iss.o[m[k]]; }).join(' · ') + '</span></div>';
      }).join(''), { w: 296, cls: 'card blue hidden' }) +
      moral('ng2-cv-moral', '優先順位の違いで取引し、パイを大きくしてから公平に分ける'),
    steps: [
      { line: cvAt('俗説：', '（Bazerman'), say: '多くの人は<b>パイは決まっている</b>と思い込んでいます。あなたが得た分だけ私が損をする、と。論点が価格だけなら、本当にそう感じられます。', run: function (a) {
        a.show('ng2-cv-you ng2-cv-leo ng2-cv-i0 ng2-cv-sl ng2-cv-pie ng2-cv-sc'); pick(a, [1]);
        talk(a, 'ng2-cv-bl', '“あなたが 1 ドル得れば、私が 1 ドル損をする。”');
      }, wait: 3400 },
      { line: cvAt('# 論点を増やす', '- 価格、公開日', '- 論点が多い'), say: 'テーブルに<b>論点</b>を増やします：公開日、前払い、ポートフォリオ掲載。これで取引の余地が生まれます。', run: function (a) {
        a.hide('ng2-cv-pie ng2-cv-bl'); a.show('ng2-cv-i1 ng2-cv-i2 ng2-cv-i3'); pick(a, [1]);
        a.flash('ng2-cv-i1 ng2-cv-i2 ng2-cv-i3');
      }, wait: 3200 },
      { line: cvAt('# 優先事項を探る', '- Leo：ホリデーセール前'), say: '<b>なぜ</b>かを聞きましょう。Leo の大きなニーズは、ホリデーセール前の公開です。6 週間での公開は Leo にとって大きな価値があります。', run: function (a) {
        talk(a, 'ng2-cv-by', '“今回いちばん大事なことは何ですか？”');
        a.later(700, function () { talk(a, 'ng2-cv-bl', '“ホリデーセール前に公開することです。”'); star(a, 1, '★ Leo', 'purple'); });
      }, wait: 3600 },
      { line: cvAt('- あなた：キャッシュフロー'), say: 'あなたの大きなニーズは<b>キャッシュフロー</b>です。前払いはあなたにとって価値が大きく、Leo にとっての負担は小さいものです。', run: function (a) {
        talk(a, 'ng2-cv-bl', '“あなたのほうは？”');
        a.later(700, function () { talk(a, 'ng2-cv-by', '“キャッシュフローです。前払いだととても助かります。”'); star(a, 2, '★ あなた', 'blue'); });
      }, wait: 3400 },
      { line: cvAt('- すべての論点で中間'), say: 'すべてで<b>中間</b>を取るのは公平に感じます：あなたは ' + sMid[0] + ' 点、Leo は ' + sMid[1] + '。合計 ' + (sMid[0] + sMid[1]) + '.', run: function (a) {
        a.hide('ng2-cv-by ng2-cv-bl'); pick(a, MIDDLE);
      }, wait: 3400 },
      { line: cvAt('- 取引：相手'), say: 'では<b>取引</b>します。Leo は 6 週間での公開を、あなたは 50% 前払いを得ます。あなたの点数は ' + sHalf[0] + '、Leo は ' + sHalf[1] + 'に上がり、双方とも得をします。', run: function (a) {
        pick(a, HALF); mood(a, 'ng2-cv-you', 'hap'); mood(a, 'ng2-cv-leo', 'hap');
        talk(a, 'ng2-cv-by', '“半額を前払いしていただけるなら、6 週間でどうでしょう？”');
        a.later(600, function () { talk(a, 'ng2-cv-bl', '“ええ、そのほうがずっといいです。”'); });
      }, wait: 3800 },
      { line: cvAt('- 両立する論点'), say: 'ポートフォリオ掲載は Leo にとって負担が<b>ゼロ</b>で、あなたには得です。タダで +' + (sTrade[0] - sHalf[0]) + '。これで ' + sTrade[0] + ' と ' + sTrade[1] + '.', run: function (a) {
        pick(a, TRADE);
        talk(a, 'ng2-cv-by', '“サイトをポートフォリオに載せてもいいですか？”');
        a.later(600, function () { talk(a, 'ng2-cv-bl', '“ええ、問題ありません。”'); });
      }, wait: 3600 },
      { line: cvAt('# パッケージ提案', '- 2–3 個のパッケージ', '- 相手の選択'), say: 'コツ：自分にとってどれも同等な<b>パッケージを 2–3 個</b>同時に提示します。Leo は A を選び、その選択から Leo が何を重視しているかが分かります。', run: function (a) {
        a.show('ng2-cv-meso');
        talk(a, 'ng2-cv-by', '“3 つの案があります。どれがいちばん合いますか？”');
        a.later(800, function () { talk(a, 'ng2-cv-bl', '“A ですね、間違いなく。”'); tone(a, 'ng2-cv-m0', 'green'); a.add('ng2-cv-m0', 'ng2-on'); a.flash('ng2-cv-m0'); });
      }, wait: 3800 },
      { line: cvAt('# それから公平に分ける', '- 公正な基準'), say: '取引によって、価値の合計は ' + (sMid[0] + sMid[1]) + ' → ' + (sTrade[0] + sTrade[1]) + ' (<b>+' + CREATED + '</b>) に増えました。それでも、公正な基準と BATNA を使って公平に分ける必要があります。', run: function (a) {
        a.hide('ng2-cv-meso ng2-cv-by ng2-cv-bl'); a.show('ng2-cv-cmp'); a.flash('ng2-cv-cmp');
      }, wait: 3800 },
      { say: '<b>優先順位の違い</b>で取引し、パイを大きくしてから公平に分けましょう。', run: function (a) {
        a.show('ng2-cv-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'anchoring': {
      facts: [
        ['アンカリング', '人は出発点から調整して数値を判断し、たいてい調整が足りない（Tversky & Kahneman, 1974）'],
        ['最初の提示', '多くの研究で、十分な情報を持っている場合、最初に提示した側のほうが良い結果を得ている（Galinsky & Mussweiler, 2001）'],
        ['細かい数字', '$12,450 は $12,000 より小さな対案を引き出しやすい。下調べの証に見えるため（Mason ら, 2013）'],
        ['信頼できる範囲', 'アンカーは根拠を示せるときに効く。説明できる範囲を超えると信頼を損なう'],
        ['再アンカー', '相手が先に提示したら、話を客観的なデータに移す：相場、見積もり、ベンチマーク']
      ],
      pitfalls: [
        '相場をまったく知らないまま最初の提示をすること。',
        '自分の分析ではなく、相手の極端な数字を基準に対案を出すこと。',
        '理由のない極端な最初の提示。交渉が終わったり、関係を損なったりすることがあります。',
        'アンカーは自分にも効くことを忘れること。相手の数字を聞く前に撤退ラインを決めておきましょう。'
      ],
      uses: [
        'フリーランスやサプライヤーとしてプロジェクトや価格を見積もるとき。',
        '給与交渉：市場データに基づいて調べた範囲を示す。',
        '購入：競合の見積もりなどの理由を添えて、低めだが信頼できる提示から始める。',
        '社内の予算や見積もり：最初の見積もりがそのまま定着しやすい。'
      ],
      interview: [
        { q: '相手が極端な数字から切り出してきました。どうしますか？', a: 'その数字を基準に対案を出してはいけません。簡単に受け止めたうえで、データが示す水準からかけ離れていると伝え、根拠のある自分の数字や外部のベンチマークで再アンカーします。' },
        { q: '常に自分から最初に提示すべきですか？', a: 'いいえ。相場をよく知っているなら先に提示しましょう。その場合、信頼できて意欲的なアンカーが役立ちます。情報が少ないなら、低すぎたり高すぎたりするアンカーを置かないよう、まず質問します。' }
      ]
    },
    'concessions': {
      facts: [
        ['譲歩のパターン', '小さくなる譲歩幅は限界が近いことを示し、大きくなる幅や同じ幅はまだ余地があることを示す'],
        ['条件付きの取引', '「そちらが…なら、こちらは…」：どの譲歩も何かと引き換えにする'],
        ['ラベリング', '譲歩にかかるコストを言葉にすると価値が見え、相手もお返しをしようとしやすい'],
        ['差額の折半', '双方の立場がどちらも妥当なときだけ公平。そうでなければ、より極端な側が得をする'],
        ['ニブル', '合意後のちょっとした追加要求。小さな取引か、はっきりした価格で応じる']
      ],
      pitfalls: [
        '好かれたい、沈黙を破りたいというだけで譲歩すること。',
        '最初に一番大きな譲歩をすること。',
        'パッケージ全体を見失い、論点ごとにばらばらに譲歩すること。',
        '目標を下回る「折半」を受け入れること。'
      ],
      uses: [
        '顧客やサプライヤーとの価格交渉。',
        'プロジェクトの範囲と期限：時間を範囲やリソースと交換する。',
        '内定条件：入社日やリモート日数を給与や役職と交換する。',
        '社内の依頼：「これを引き受けるなら、どのタスクを後回しにできますか？」'
      ],
      interview: [
        { q: '顧客が 10% の値引きを求めてきました。どう応じますか？', a: 'タダで譲ってはいけません。見返りに何を提供できるか（長期契約、早期支払い、範囲の縮小）を尋ね、「そちらが…なら、こちらは…」の形で伝えます。譲歩するなら、前回より小さくします。' },
        { q: '譲歩幅を小さくしていくことが大切なのはなぜですか？', a: '一回ごとの譲歩幅はシグナルになるからです。幅が小さくなると限界が近いことが伝わり、相手は早めに押すのをやめます。' }
      ]
    },
    'creating-value': {
      facts: [
        ['統合型交渉', '決まった量を分けるだけでなく、双方がより良くなる合意を探すこと'],
        ['固定パイの神話', '相手の利害は自分と正反対だという、よくあるが多くの場合誤った思い込み（Bazerman & Neale）'],
        ['ログローリング', '双方で重視度が異なる論点で取引し、それぞれがより重要なものを得ること'],
        ['両立する論点', '双方が同じものを望んでいる論点。簡単に得られるのに見落とされやすい価値'],
        ['MESO', '複数の同等な同時提案（multiple equivalent simultaneous offers）：自分にとって同等な複数のパッケージで、相手の優先事項を明らかにする']
      ],
      pitfalls: [
        '論点を 1 つずつ交渉すること。取引できるものが残りません。',
        '習慣的に、すべての論点で中間を取ること。',
        '理由を尋ねないこと。優先事項が見えないままになります。',
        '価値を生み出しておいて、すべて相手に渡してしまうこと。自分の正当な取り分は確保する必要があります。'
      ],
      uses: [
        '顧客との取引：価格、時期、支払い条件、範囲、サポート。',
        '内定条件：給与、入社日、リモートワーク、研修予算。',
        'チーム計画：チーム間で期限、範囲、人員を交換する。',
        'サプライヤー契約：数量、契約期間、納品、価格。'
      ],
      interview: [
        { q: '取引できる価値はどうやって見つけますか？', a: '複数の論点をテーブルに出し、それぞれがなぜ重要かを尋ねます。そして、相手のほうが重視する論点（それは譲る）と、自分のほうが重視する論点（それは求める）を探します。' },
        { q: 'MESO とは何で、なぜ使うのですか？', a: '自分にとって同じくらい良い 2〜3 個のパッケージです。相手の選択から、相手にとってどの論点が最も重要かが分かります。また、押し付けられるより自分で選ぶほうが相手の納得感も高まります。' }
      ]
    }
  });
})();
