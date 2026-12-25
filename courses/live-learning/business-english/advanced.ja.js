/* English for Japanese Speakers track: Advanced lessons (level 'adv'): code review comments,
 * saying no clearly, dates / time zones / big numbers.
 * Uses window.BEN from core.js. Every class and id starts with ben- (CSS: advanced.css).
 * Every step paints its full end state. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, K = window.BEN;
  if (!K) throw new Error('business-english: core.js must load first');
  var S = [];

  /* ======================= 7. Code review comments ======================= */
  var DIFF = [
    'def cart_total(items):',
    '    d = 0.1',
    '    total = 0',
    '    for i in range(len(items) - 1):',
    '        total += items[i].price',
    '    return total * (1 - d)'
  ];
  /* [label, blocking, comment, diff line (-1 = none), tone] */
  var CM = [
    ['issue (blocking)', true, 'This loop skips the last item. Could we use <code>for item in items:</code> instead?', 3, 'red'],
    ['nit', false, 'Maybe <code>discount</code> instead of <code>d</code>? Not blocking.', 1, 'gray'],
    ['question', false, 'Is the 10% rate fixed, or should it come from the config?', 1, 'blue'],
    ['praise', false, 'Nice test for the empty cart case!', -1, 'green']
  ];
  var BLOCKING = CM.filter(function (c) { return c[1]; }).length;
  if (CM.length !== 4 || BLOCKING !== 1) throw new Error('be-review: comment data');
  /* the bug, checked: three items priced 100, 200, 300 -> the loop only adds 300 of 600 */
  var PRICES = [100, 200, 300], BUGGY = PRICES.slice(0, PRICES.length - 1).reduce(function (s, p) { return s + p; }, 0);
  if (BUGGY !== 300) throw new Error('be-review: bug example drifted');
  var rvCode = [
    '# 良いレビューコメント',
    'ラベル：issue / suggestion / nit / question / praise',
    '何が＋なぜ：This loop skips the last item.',
    '提案は質問の形で：Could we use …?',
    '“Why did you do this?” は責めているように聞こえる',
    '→ “What was the reason for …?”',
    '',
    '# ブロッキングかどうか',
    'issue → マージ前に必ず修正',
    'nit → 小さく、任意',
    '',
    '# 略語',
    'LGTM = looks good to me · PTAL = please take a look',
    'WIP = work in progress · IMO = in my opinion',
    '',
    '# まとめ',
    '- 人ではなくコードについてコメントする'
  ];
  var CM_IDS = CM.map(function (c, k) { return 'ben-a1-c' + k; });
  var RV_ALL = ['ben-a1-df', 'ben-a1-au', 'ben-a1-rv', 'ben-a1-hs', 'ben-a1-vd', 'ben-a1-ab', 'ben-a1-moral'].concat(CM_IDS);
  var rvP = K.painter(RV_ALL);
  var BASE = 'ben-a1-df ben-a1-au ben-a1-rv';
  var rvLine = function (a, n) { DIFF.forEach(function (l, k) { a.rm('ben-a1-l' + k, 'ben-on'); if (k === n) a.add('ben-a1-l' + k, 'ben-on'); }); };
  S.push({
    level: 'adv', id: 'be-review', title: 'やさしく明確なコードレビューコメント', pillar: 'コードレビュー', file: 'code-review.md',
    tag: 'レビューコメントには<b>ラベル</b>、<b>何がなぜ問題か</b>、そして<b>提案</b>が必要です。コードについて尋ね、人を責めないようにします。',
    code: rvCode.join('\n'),
    html: I('ben-a1-df', 20, 14, '<span class="ben-lb">cart.py · pull request #57</span>' + DIFF.map(function (l, k) {
      return '<div class="ben-a1-ln" id="ben-a1-l' + k + '"><i>' + (k + 1) + '</i><code>' + l.replace(/ /g, '&nbsp;') + '</code></div>';
    }).join(''), { w: 400, cls: 'card gray hidden' }) +
      K.fig('ben-a1-au', 80, 230, 'マイク', '作成者', 'blue') +
      K.fig('ben-a1-rv', 300, 230, 'ユキ', 'レビュアー · あなた', 'green') +
      I('ben-a1-hs', 440, 14, '<span class="ben-lb">最初の下書き</span><div class="ben-note ben-no">Wrong. Why did you do this?</div>' +
        '<div class="ben-small">なぜこうしたのですか？（日本語では中立的な質問ですが、英語の文章では責める表現になります）</div>', { w: 340, cls: 'card red hidden' }) +
      CM.map(function (c, k) {
        return I(CM_IDS[k], 440, 14 + k * 84, '<span class="ben-lb">' + c[0] + '</span><div class="ben-note">' + c[2] + '</div>', { w: 340, cls: 'card ' + c[4] + ' hidden' });
      }).join('') +
      I('ben-a1-vd', 20, 330, '<span class="ben-lb">判定</span><div class="ben-note"><b>Request changes</b>：ブロッキング 1 · nit 1 · 質問 1 · 称賛 1</div>', { w: 400, cls: 'card amber hidden' }) +
      I('ben-a1-ab', 440, 14, '<span class="ben-lb">レビューでよく見る略語</span>' +
        '<div class="ben-row"><i>LGTM</i><span>looks good to me<span class="ben-ja">問題なし・承認</span></span></div>' +
        '<div class="ben-row"><i>PTAL</i><span>please take a look<span class="ben-ja">確認をお願いします</span></span></div>' +
        '<div class="ben-row"><i>WIP</i><span>work in progress<span class="ben-ja">作業中</span></span></div>' +
        '<div class="ben-row"><i>nit</i><span>a small, optional point<span class="ben-ja">細かい指摘（任意）</span></span></div>' +
        '<div class="ben-row"><i>IMO</i><span>in my opinion<span class="ben-ja">私の意見では</span></span></div>', { w: 340, cls: 'card purple hidden' }) +
      K.moral('ben-a1-moral', '人ではなくコードについてコメントしましょう'),
    steps: [
      { line: [0], say: 'ユキはマイクのプルリクエストをレビューします。バグ、分かりにくい名前、ハードコードされた率の3つを見つけました。',
        run: function (a) { rvP(a, BASE); rvLine(a, -1); K.mood(a, 'ben-a1-au', ''); }, wait: 3400 },
      { line: [4], say: '最初の下書きは「なぜこうしたのですか」の直訳です。英語の文章では<b>“Why did you do this?”</b>は責めているように読まれます。',
        run: function (a) { rvP(a, BASE + ' ben-a1-hs'); rvLine(a, 3); K.mood(a, 'ben-a1-au', 'sad'); }, wait: 3800 },
      { line: [1, 2, 3, 8], say: '書き直します：<b>ラベル</b>、<b>何が問題か</b>（100、200、300 ならループは 600 のうち 300 しか足しません）、そして<b>質問の形の提案</b>です。',
        run: function (a) { rvP(a, BASE + ' ben-a1-c0'); rvLine(a, 3); K.mood(a, 'ben-a1-au', ''); a.flash('ben-a1-c0'); }, wait: 4000 },
      { line: [9], say: '<b>nit</b> は小さく任意の指摘です。そう明記すれば、マイクはバグのように扱いません。',
        run: function (a) { rvP(a, BASE + ' ben-a1-c0 ben-a1-c1'); rvLine(a, 1); }, wait: 3400 },
      { line: [5], say: '確信がないときは<b>本当の質問</b>をします。10% 固定には理由があるのかもしれません。',
        run: function (a) { rvP(a, BASE + ' ben-a1-c0 ben-a1-c1 ben-a1-c2'); rvLine(a, 1); }, wait: 3400 },
      { line: [1], say: '良い仕事には<b>称賛</b>を添えます。英語のレビューでは普通のことで、雰囲気を和らげます。',
        run: function (a) { rvP(a, BASE + ' ' + CM_IDS.join(' ')); rvLine(a, -1); K.mood(a, 'ben-a1-au', 'hap'); }, wait: 3400 },
      { line: [7, 8, 9], say: 'ブロッキングの指摘が1つあれば<b>Request changes</b>です。nit と質問はマージを止めません。',
        run: function (a) { rvP(a, BASE + ' ' + CM_IDS.join(' ') + ' ben-a1-vd'); rvLine(a, 3); K.mood(a, 'ben-a1-au', 'hap'); }, wait: 3600 },
      { line: [11, 12, 13], say: 'レビューやチャットで見る略語：<b>LGTM</b>、<b>PTAL</b>、<b>WIP</b>、<b>nit</b>、<b>IMO</b>。',
        run: function (a) { rvP(a, BASE + ' ben-a1-vd ben-a1-ab'); rvLine(a, -1); K.mood(a, 'ben-a1-au', 'hap'); }, wait: 3600 },
      { line: [15, 16], say: '明確なラベルと質問で、レビューは速く、やさしくなります。',
        run: function (a) { rvP(a, BASE + ' ' + CM_IDS.join(' ') + ' ben-a1-moral'); rvLine(a, -1); K.mood(a, 'ben-a1-au', 'hap'); }, wait: 3200 }
    ]
  });

  /* ======================= 8. Saying no clearly ======================= */
  var CAP = 40, USED = 38, DARK = 8, EXPORT = 8;
  if (USED + DARK !== 46 || !(USED + DARK > CAP) || USED - EXPORT + DARK !== 38) throw new Error('be-no: capacity data');
  var noCode = [
    '# 日本語のやわらかい「ノー」',
    'ちょっと難しいかもしれません',
    '→ “hard, but possible”（難しいが可能）と受け取られがち',
    '検討します → “probably yes”（たぶんイエス）と受け取られがち',
    '',
    '# 明確で、やさしいノー',
    'ノー：I’m afraid we can’t … in March.',
    '理由：The release is already full.',
    '選択肢：April, or swap a feature.',
    '質問：Which do you prefer?',
    '',
    '# まとめ',
    '- ノー＋理由＋選択肢で信頼が生まれる'
  ];
  var NO_ALL = ['ben-a2-cl', 'ben-a2-yu', 'ben-a2-bc', 'ben-a2-by', 'ben-a2-cp', 'ben-a2-th', 'ben-a2-tr', 'ben-a2-sx', 'ben-a2-moral'];
  var noP = K.painter(NO_ALL);
  var BASE2 = 'ben-a2-cl ben-a2-yu ben-a2-cp';
  /* capacity: points used, tone */
  var noCap = function (a, pts, t) {
    a.css('ben-a2-cp-f', 'width', Math.min(100, 100 * pts / CAP) + '%'); K.tone(a, 'ben-a2-cp', t);
    a.text('ben-a2-cv', pts + ' / ' + CAP + ' ポイント');
  };
  var noSx = function (a, n) { for (var k = 0; k < 4; k++) { a.rm('ben-a2-s' + k, 'ben-on'); if (k < n) a.add('ben-a2-s' + k, 'ben-on'); } };
  var NO_MSG = [
    'I’m afraid we can’t add dark mode to the March release.',
    'I’m afraid we can’t add dark mode to the March release. It is already full: 38 of 40 points.',
    'I’m afraid we can’t add dark mode to the March release. It is already full: 38 of 40 points. We can ship it in April, or move the export feature to April to make room. Which do you prefer?'
  ];
  S.push({
    level: 'adv', id: 'be-no', title: 'はっきり、やさしく「ノー」と言う', pillar: '交渉', file: 'saying-no.md',
    tag: '日本語のやわらかいノーは、しばしば<b>イエス</b>と受け取られます。英語のやさしいノーには4つの部分があります：<b>ノー、理由、選択肢、質問</b>。',
    code: noCode.join('\n'),
    html: K.fig('ben-a2-cl', 60, 168, 'ダナ', '顧客 · 米国', 'purple') +
      K.fig('ben-a2-yu', 690, 168, 'ユキ', 'あなた · 東京', 'green') +
      K.bub('ben-a2-bc', 30, 20, 400, 'bl', 'purple') +
      K.bub('ben-a2-by', 340, 14, 440, 'br', 'green') +
      I('ben-a2-cp', 200, 176, '<span class="ben-lb">3月リリースの容量</span>' + K.bar('ben-a2-cp') + '<div class="ben-a2-cv" id="ben-a2-cv"></div>', { w: 400, cls: 'card gray hidden' }) +
      I('ben-a2-th', 20, 278, '<span class="ben-lb">ダナにはこう聞こえる</span><div class="ben-note">“Difficult, but possible. They will try!”</div>', { w: 370, cls: 'card purple hidden' }) +
      I('ben-a2-tr', 410, 278, '<span class="ben-lb">3月1日 · リリース日</span><div class="ben-note">ダークモードはありません。ダナはそれを前提に発表を計画していました。</div>' +
        '<div class="ben-small">信頼</div>' + K.bar('ben-a2-tr'), { w: 370, cls: 'card red hidden' }) +
      I('ben-a2-sx', 20, 278, '<span class="ben-lb">明確で、やさしいノー</span><div class="ben-a2-sr">' +
        ['1 · ノー', '2 · 理由', '3 · 選択肢', '4 · 質問'].map(function (s, k) { return '<span class="ben-a2-s" id="ben-a2-s' + k + '">' + s + '</span>'; }).join('') + '</div>',
        { w: 760, cls: 'card green hidden' }) +
      K.moral('ben-a2-moral', 'あいまいな「たぶん」より、ノー＋理由＋選択肢のほうが信頼されます'),
    steps: [
      { line: [0], say: '顧客のダナが機能をもう1つ求めています。3月リリースにはすでに<b>40ポイント中38ポイント</b>が計画されています。',
        run: function (a) { noP(a, BASE2 + ' ben-a2-bc'); noCap(a, USED, 'blue'); noSx(a, 0); K.mood(a, 'ben-a2-cl', ''); a.text('ben-a2-bc', 'Can you add dark mode to the March release?'); }, wait: 3600 },
      { line: [0], say: 'ダークモードは約<b>8ポイント</b>。38 + 8 = 46 で、チームがこなせる量を超えます。',
        run: function (a) { noP(a, BASE2 + ' ben-a2-bc'); noCap(a, USED + DARK, 'red'); noSx(a, 0); a.text('ben-a2-bc', 'Can you add dark mode to the March release?'); a.flash('ben-a2-cp'); }, wait: 3600 },
      { line: [1], say: 'ユキは日本式に答えます：“That might be <b>a little difficult</b>…”。日本語なら、これは丁寧な断りです。',
        run: function (a) { noP(a, BASE2 + ' ben-a2-by'); noCap(a, USED + DARK, 'red'); noSx(a, 0); a.text('ben-a2-by', 'Hmm… that might be a little difficult.'); }, wait: 3600 },
      { line: [2, 3], say: 'ダナには<b>“hard, but possible”</b>（難しいが可能）と聞こえます。チームが頑張ってくれると思います。',
        run: function (a) { noP(a, BASE2 + ' ben-a2-by ben-a2-th'); noCap(a, USED + DARK, 'red'); noSx(a, 0); K.mood(a, 'ben-a2-cl', 'hap'); a.text('ben-a2-by', 'Hmm… that might be a little difficult.'); }, wait: 3600 },
      { line: [2], say: '3月1日、ダークモードはありません。あいまいな答えは、はっきりしたノー以上に<b>信頼</b>を傷つけました。',
        run: function (a) { noP(a, BASE2 + ' ben-a2-th ben-a2-tr'); noCap(a, USED + DARK, 'red'); noSx(a, 0); K.mood(a, 'ben-a2-cl', 'sad'); a.css('ben-a2-tr-f', 'width', '30%'); }, wait: 3800 },
      { line: [5, 6], say: 'やり直しです。第1部：<b>はっきりしたノー</b>。“I’m afraid” で丁寧になり、それでもノーのままです。',
        run: function (a) { noP(a, BASE2 + ' ben-a2-by ben-a2-sx'); noCap(a, USED + DARK, 'red'); noSx(a, 1); K.mood(a, 'ben-a2-cl', ''); a.text('ben-a2-by', NO_MSG[0]); }, wait: 3800 },
      { line: [7], say: '第2部：事実に基づく短い<b>理由</b>。ノーが個人的な拒絶に感じられません。',
        run: function (a) { noP(a, BASE2 + ' ben-a2-by ben-a2-sx'); noCap(a, USED, 'blue'); noSx(a, 2); K.mood(a, 'ben-a2-cl', ''); a.text('ben-a2-by', NO_MSG[1]); }, wait: 3800 },
      { line: [8, 9], say: '第3部と第4部：<b>選択肢</b>と<b>質問</b>。8ポイントのエクスポート機能と入れ替えれば、3月は 40 中 38 のままです。',
        run: function (a) { noP(a, BASE2 + ' ben-a2-by ben-a2-sx'); noCap(a, USED - EXPORT + DARK, 'green'); noSx(a, 4); K.mood(a, 'ben-a2-cl', 'hap'); a.text('ben-a2-by', NO_MSG[2]); }, wait: 4200 },
      { line: [11, 12], say: 'これでダナは計画を立てられます。英語では、選択肢つきのはっきりしたノーこそ丁寧な選択です。',
        run: function (a) { noP(a, BASE2 + ' ben-a2-by ben-a2-sx ben-a2-moral'); noCap(a, USED - EXPORT + DARK, 'green'); noSx(a, 4); K.mood(a, 'ben-a2-cl', 'hap'); a.text('ben-a2-by', NO_MSG[2]); }, wait: 3400 }
    ]
  });

  /* ======================= 9. Dates, time zones and big numbers ======================= */
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  /* the call: Tuesday 12 January 2027, 10:00 in Tokyo (JST = UTC+9, no daylight saving) */
  var CALL_UTC = Date.UTC(2027, 0, 12, 10 - 9, 0);
  /* [city, zone label, offset hours in January] */
  var ZONES = [['東京', 'JST · UTC+9', 9], ['ロンドン', 'GMT · UTC+0', 0], ['ニューヨーク', 'EST · UTC−5', -5]];
  var local = function (off) {
    var d = new Date(CALL_UTC + off * 3600000), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return { t: p(d.getUTCHours()) + ':' + p(d.getUTCMinutes()), d: DAYS[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] };
  };
  var ZT = ZONES.map(function (z) { return local(z[2]); });
  if (ZT[0].t !== '10:00' || ZT[0].d !== 'Tue 12 Jan' || ZT[1].t !== '01:00' || ZT[2].t !== '20:00' || ZT[2].d !== 'Mon 11 Jan') throw new Error('be-clarify: time zone data drifted');
  /* big numbers: [Japanese, value, English] */
  var NUM = [['1万', 1e4, '10 thousand'], ['10万', 1e5, '100 thousand'], ['100万', 1e6, '1 million'], ['1億', 1e8, '100 million']];
  if (NUM.some(function (n, k) { return n[1] !== [10000, 100000, 1000000, 100000000][k]; })) throw new Error('be-clarify: number table');
  var PRICE = 3500 * 1e4;
  if (PRICE !== 35000000) throw new Error('be-clarify: price drifted');
  var group = function (n, size) { var s = String(n), out = []; while (s.length > size) { out.unshift(s.slice(-size)); s = s.slice(0, -size); } out.unshift(s); return out; };
  var G4 = group(PRICE, 4), G3 = group(PRICE, 3);
  if (G4.join('|') !== '3500|0000' || G3.join('|') !== '35|000|000') throw new Error('be-clarify: grouping');
  var clCode = [
    '# 日付：03/04/2027 は2通りに読める',
    '米国：月が先 → March 4',
    '英国・欧州：日が先 → 3 April',
    '安全：4 March 2027 または 2027-03-04',
    '',
    '# 時刻：必ずタイムゾーンを書く',
    '10:00 JST = 01:00 UTC',
    '= ニューヨークでは前日の 20:00（冬）',
    '',
    '# 大きな数：万は4桁区切り',
    '3,500万円 = 35,000,000 = 35 million yen',
    '1億 = 100 million',
    '',
    '# 復唱して確認',
    'Just to confirm: … is that right?',
    '# まとめ',
    '- 月の名前、タイムゾーン、単位を書く'
  ];
  var CL_ALL = ['ben-a3-dt', 'ben-a3-us', 'ben-a3-uk', 'ben-a3-sf', 'ben-a3-z0', 'ben-a3-z1', 'ben-a3-z2', 'ben-a3-gp', 'ben-a3-nt', 'ben-a3-ck', 'ben-a3-moral'];
  var clP = K.painter(CL_ALL);
  var DATES = 'ben-a3-dt ben-a3-us ben-a3-uk';
  var CLOCKS = 'ben-a3-z0 ben-a3-z1 ben-a3-z2';
  var clZones = function (a, on) { ZONES.forEach(function (z, k) { K.tone(a, 'ben-a3-z' + k, on && k === 2 ? 'red' : on ? 'blue' : 'gray'); a.text('ben-a3-zt' + k, on ? ZT[k].t : '10:00?'); a.text('ben-a3-zd' + k, on ? ZT[k].d : ''); }); };
  var clGroups = function (a, n) { a.rm('ben-a3-gp', 'ben-g1 ben-g2'); if (n) a.add('ben-a3-gp', 'ben-g' + n); };
  S.push({
    level: 'adv', id: 'be-clarify', title: '日付・タイムゾーン・大きな数', pillar: '明確さ', file: 'dates-numbers.md',
    tag: '小さなことが大きなミスを生みます：<b>03/04</b> は2通りの日付、<b>10:00</b> にはタイムゾーンが必要、<b>万</b> は thousand に対応しません。',
    code: clCode.join('\n'),
    html: I('ben-a3-dt', 290, 14, '<div class="ben-a3-big">03/04/2027</div>', { w: 220, cls: 'card amber hidden' }) +
      I('ben-a3-us', 20, 100, '<span class="ben-lb">米国 · 月が先</span><div class="ben-en">March 4, 2027</div><span class="ben-ja">3月4日</span>', { w: 240, cls: 'card red hidden' }) +
      I('ben-a3-uk', 280, 100, '<span class="ben-lb">英国・欧州 · 日が先</span><div class="ben-en">3 April 2027</div><span class="ben-ja">4月3日</span>', { w: 240, cls: 'card red hidden' }) +
      I('ben-a3-sf', 540, 100, '<span class="ben-lb">安全</span><div class="ben-en">4 March 2027</div><div class="ben-en">2027-03-04</div><span class="ben-ja">月は単語で、またはISO 8601</span>', { w: 240, cls: 'card green hidden' }) +
      ZONES.map(function (z, k) {
        return I('ben-a3-z' + k, 20 + k * 260, 236, '<span class="ben-lb">' + z[0] + ' · ' + z[1] + '</span><div class="ben-a3-big" id="ben-a3-zt' + k + '"></div><div class="ben-a3-zd" id="ben-a3-zd' + k + '"></div>',
          { w: 240, cls: 'card gray hidden' });
      }).join('') +
      I('ben-a3-gp', 20, 14, '<span class="ben-lb">3,500万円 · 同じ数を2通りに区切る</span>' +
        '<div class="ben-a3-gr ben-a3-g4"><i>日本語 · 4桁</i>' + G4.map(function (g) { return '<span>' + g + '</span>'; }).join('') + '<b>3,500万</b></div>' +
        '<div class="ben-a3-gr ben-a3-g3"><i>英語 · 3桁</i>' + G3.map(function (g) { return '<span>' + g + '</span>'; }).join('') + '<b>35 million</b></div>', { w: 760, cls: 'card purple hidden' }) +
      I('ben-a3-nt', 20, 196, '<span class="ben-lb">この4つを覚える</span>' + NUM.map(function (n) {
        return '<div class="ben-a3-nr"><span>' + n[0] + '</span><code>' + n[1].toLocaleString('en-US') + '</code><b>' + n[2] + '</b></div>';
      }).join(''), { w: 420, cls: 'card blue hidden' }) +
      I('ben-a3-ck', 20, 236, '<span class="ben-lb">復唱して確認</span><div class="ben-en">“Just to confirm: 35 million yen, by 4 March, and the call is at 10:00 JST. Is that right?”</div>', { w: 760, cls: 'card green hidden' }) +
      K.moral('ben-a3-moral', '月の名前、タイムゾーン、単位を書きましょう'),
    steps: [
      { line: [0], say: '取引先からのメール：“Please send the files by <b>03/04/2027</b>.” これは何日でしょう？',
        run: function (a) { clP(a, 'ben-a3-dt'); }, wait: 3200 },
      { line: [1, 2], say: '米国では<b>3月4日</b>。英国や欧州の多くでは<b>4月3日</b>。まる1か月違います。',
        run: function (a) { clP(a, DATES); a.flash('ben-a3-us ben-a3-uk'); }, wait: 3800 },
      { line: [3], say: '月を単語で書くか、ISO 形式 <b>2027-03-04</b> を使います。誰も読み間違えません。',
        run: function (a) { clP(a, DATES + ' ben-a3-sf'); }, wait: 3400 },
      { line: [5], say: '“Let’s talk at <b>10:00</b> on Tuesday 12 January.” 誰の 10:00 でしょう？チームは3つの都市にいます。',
        run: function (a) { clP(a, DATES + ' ben-a3-sf ' + CLOCKS); clZones(a, false); }, wait: 3600 },
      { line: [6, 7], say: '東京の 10:00 はロンドンの 01:00、ニューヨークでは<b>前日の 20:00</b>です。必ずタイムゾーンを書きます：<b>10:00 JST (01:00 UTC)</b>。',
        run: function (a) { clP(a, DATES + ' ben-a3-sf ' + CLOCKS); clZones(a, true); a.flash('ben-a3-z2'); }, wait: 4200 },
      { line: [9, 10], say: '数：日本語は<b>4桁</b>ごと（万、億）、英語は<b>3桁</b>ごと（thousand、million）に区切ります。3,500万は<b>35 million</b>です。',
        run: function (a) { clP(a, 'ben-a3-gp'); clGroups(a, 2); }, wait: 4200 },
      { line: [11], say: '4つの基準を覚えて換算します：1万 = 10 thousand、100万 = 1 million、1億 = 100 million。',
        run: function (a) { clP(a, 'ben-a3-gp ben-a3-nt'); clGroups(a, 2); }, wait: 3800 },
      { line: [13, 14], say: '最後に<b>復唱して確認</b>：要点を質問の形で繰り返します。失礼ではなく、普通でプロらしい行動です。',
        run: function (a) { clP(a, 'ben-a3-gp ben-a3-ck'); clGroups(a, 2); }, wait: 3800 },
      { line: [15, 16], say: '月、タイムゾーン、単位：3つの小さな習慣が高くつくミスを防ぎます。',
        run: function (a) { clP(a, 'ben-a3-gp ben-a3-ck ben-a3-moral'); clGroups(a, 2); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'be-review': {
      facts: [['プルリクエスト（PR）', '変更のマージ依頼。GitLab ではマージリクエスト（MR）と呼びます'], ['ブロッキング', '変更をマージする前に必ず直すべきもの'],
        ['Conventional Comments', 'よく使われるラベルの付け方：praise、nitpick、suggestion、issue、question …'], ['LGTM', '“Looks good to me”：承認']],
      pitfalls: ['文脈なしの “Why did you do this?”。', 'nit が10個あるのに、ブロッキングの指摘がはっきりしない。', 'どこにでも “you” を使う：“this misses…” ではなく “you forgot…”。'],
      uses: ['海外チームとの GitHub や GitLab でのレビュー。', '自分の PR へのコメントに返信する：“Good catch, fixed in a1b2c3.”'],
      interview: [{ q: 'コードレビューで厳しい指摘をするには？', a: 'ラベルを付け、具体例で何がなぜ問題かを説明し、修正案を質問の形で示し、ブロッキングの指摘と nit を分けます。' }]
    },
    'be-no': {
      facts: [['I’m afraid …', '悪い知らせを丁寧に切り出す言葉。内容ははっきり伝わります'], ['トレードオフ', '一つを選ぶと、別の何かをあきらめること'],
        ['スコープ', 'リリースやプロジェクトに含まれる範囲'], ['対案', 'ただのノーの代わりに出す別の提案']],
      pitfalls: ['答えがノーなのに “We will consider it” と言う。', 'はっきりしたイエス・ノーなしの “It’s difficult”。', '理由も選択肢もないノー。'],
      uses: ['顧客からのスコープ変更。', 'スプリントが満杯のときの他チームからの依頼。'],
      interview: [{ q: '期限までに提供できない機能を顧客に求められました。何と言いますか？', a: 'はっきりしたノー、事実に基づく短い理由、2つの選択肢（後の日程か入れ替え）、そしてどちらがよいか尋ねます。' }]
    },
    'be-clarify': {
      facts: [['ISO 8601', '国際的な日付形式：2027-03-04（年-月-日）'], ['JST', '日本標準時、UTC+9、夏時間なし'],
        ['UTC', '協定世界時：タイムゾーンの基準'], ['万 / 億', '10,000 / 100,000,000 = 1万 / 1億']],
      pitfalls: ['国際チームに 03/04 と書く。', '多くの国は夏に時計を変えるが、日本は変えないことを忘れる。',
        '3,500万円を “3,500 man yen” や “35 thousand” と言う。'],
      uses: ['タイムゾーンをまたぐ会議の招待。', '海外顧客向けの円建て見積もり・予算・契約。'],
      interview: [{ q: '東京、ロンドン、ニューヨークをつなぐ会議を設定するには？', a: '時間を決め、UTC と各地の現地時刻で書き、月を単語にした日付を書いて、カレンダー招待を送ります。' }]
    }
  });
})();
