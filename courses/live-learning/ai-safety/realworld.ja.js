/* AI Safety track — Real world cases (level 'pro'): writing a safety case, responding to an AI incident,
 * a pre-launch safety review. Builder B.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a deep
 * link or fast-forward lands on the same picture as live playback.
 * All numbers shown come from the fixed data below and are checked (throw on drift).
 * Companies, products and people are fictional; frontier-safety practices are described in general terms.
 * Legal notes are general education, not legal advice.
 * CSS: realworld.css (+ the shared asf-b- helpers in advanced.css). Every class and id is prefixed asf-b-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('ai-safety realworld: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var words = function (s) { return String(s || '').split(/\s+/).filter(Boolean); };
  var paint = function (a, all, on) {
    var keep = {};
    words(on).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (words(on).length) a.show(words(on));
  };
  var drawn = function (a, all, on) {
    a.rm(all, 'drawn');
    if (words(on).length) a.add(words(on), 'drawn');
  };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var li = function (html, cls) { return '<div class="asf-b-li ' + (cls || '') + '">' + html + '</div>'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var kv = function (k, v, cls) { return '<div class="asf-b-kv ' + (cls || '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; };
  var pill = function (t, c) { return '<span class="asf-b-pill ' + (c || 'gray') + '">' + t + '</span>'; };

  /* ---- a person: head, body, eyes, two mouths (ok / happy) ---- */
  var FIG = '<svg class="asf-b-fsvg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="asf-b-fbd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="asf-b-fhd" cx="32" cy="20" r="14"/>' +
    '<circle class="asf-b-feye" cx="27" cy="18.5" r="1.8"/><circle class="asf-b-feye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="asf-b-fmo asf-b-fmo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="asf-b-fmo asf-b-fmo-hap" d="M26 25 Q32 31 38 25"/></svg>';
  var fig = function (id, x, y, name, role, t) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'asf-b-fig ' + (t || 'gray') + ' hidden' });
  };
  var happy = function (a, idList, on) { if (on) a.add(idList, 'asf-b-hap'); else a.rm(idList, 'asf-b-hap'); };

  var S = [];

  /* ======================= 1. Case: writing a safety case ======================= */
  var scCode = [
    '# セーフティケース · ShopCo 返金アシスタント',
    '主張 → 論拠 → 証拠',
    'レビュー担当が反論できるように書く',
    '',
    '# 最上位の主張（範囲付き）',
    'C0: 5% のユーザーには十分に安全',
    '範囲：返金 ≤ $50、英語、ログイン済み',
    '',
    '# 下位の主張',
    'C1: 返金はポリシーの範囲内に収まる',
    'C2: 顧客データは漏えいしない',
    'C3: 有害な応答はまれ',
    'C4: 問題は素早く検知され、修正される',
    '',
    '# 証拠',
    'E1: コードで $50 の上限 + 2,000 件のテストケース',
    'E2: レッドチーム：漏えいプローブ 300 件中 0 件成功',
    'E3: 応答 1,000 件中 3 件にフラグ（≤ 0.5%）',
    'E4: アラート + キルスイッチ訓練：4 分',
    '',
    '# 反論してみる',
    '- 反証要因：主張を偽にするものは何か？',
    '- ギャップには担当者と期日を付ける',
    '- 変更のたびにケースを更新する'
  ];
  var scAt = finder(scCode);
  var SC_CAP = 50, SC_TESTS = 2000, SC_TPASS = 2000, SC_PROBES = 300, SC_LEAKS = 0;
  var SC_FLAG = 3, SC_REPLIES = 1000, SC_LIMIT = 0.5, SC_DRILL = 4, SC_DRILL_MAX = 15, SC_STAGE = 5;
  var scRate = 100 * SC_FLAG / SC_REPLIES;
  (function () {
    if (SC_TPASS !== SC_TESTS || SC_LEAKS !== 0) throw new Error('sf-safety-case: test data');
    if (!near(scRate, 0.3) || !(scRate <= SC_LIMIT) || !(SC_DRILL <= SC_DRILL_MAX)) throw new Error('sf-safety-case: thresholds');
  })();
  var SC_SUB = [
    ['C1', '返金はポリシーの範囲内に収まる'],
    ['C2', '顧客データは漏えいしない'],
    ['C3', '有害な応答はまれ'],
    ['C4', '問題は素早く検知され、修正される']
  ];
  var SC_EV = [
    ['E1', '$' + SC_CAP + ' の上限をコードで実装（プロンプトではなく） · ' + SC_TPASS.toLocaleString('en') + ' / ' + SC_TESTS.toLocaleString('en') + ' 件のテストに合格'],
    ['E2', 'レッドチーム： ' + SC_LEAKS + ' / ' + SC_PROBES + ' 件のデータ漏えいプローブが成功'],
    ['E3', SC_FLAG + ' / ' + SC_REPLIES.toLocaleString('en') + ' 件の応答にフラグ = ' + scRate.toFixed(1) + '% (上限 ' + SC_LIMIT + '%)'],
    ['E4', '返金とデータに関するアラート · キルスイッチ訓練： ' + SC_DRILL + ' 分 (目標 ≤ ' + SC_DRILL_MAX + ')']
  ];
  var SCX = function (k) { return 20 + k * 195; };
  var scWires = svg(range(4).map(function (k) {
    return wire('asf-b-sc-w' + k, 'M400 116 L' + (SCX(k) + 87) + ' 148', { marker: 'none' }) +
      wire('asf-b-sc-v' + k, 'M' + (SCX(k) + 87) + ' 222 L' + (SCX(k) + 87) + ' 250', { marker: 'none' });
  }).join(''));
  var SC_W = ids('asf-b-sc-w', 4).concat(ids('asf-b-sc-v', 4));
  var SC_C = ids('asf-b-sc-c', 4), SC_E = ids('asf-b-sc-e', 4);
  var SC_ALL = ['asf-b-sc-top', 'asf-b-sc-det', 'asf-b-sc-moral'].concat(SC_C, SC_E);
  /* st: status per sub-claim ('' grey, 'g' green, 'a' amber); ev: how many evidence boxes are shown */
  var scShow = function (a, o) {
    a.text('asf-b-sc-det', o.det);
    a.text('asf-b-sc-top', '<i>C0</i><b>返金アシスタントは、ユーザーの ' + SC_STAGE + '% にとって許容できる程度に安全</b>' +
      (o.top ? pill(o.top[0], o.top[1]) : ''));
    tone(a, 'asf-b-sc-top', o.top ? o.top[1] : 'blue');
    var st = o.st || '    ';
    SC_SUB.forEach(function (s, k) {
      var c = st.charAt(k), t = c === 'g' ? 'green' : c === 'a' ? 'amber' : 'gray';
      a.text('asf-b-sc-c' + k, '<div class="asf-b-clh"><i>' + s[0] + '</i>' + (c === 'g' ? pill('裏付けあり', 'green') : c === 'a' ? pill('ギャップあり', 'amber') : '') + '</div><b>' + s[1] + '</b>');
      tone(a, 'asf-b-sc-c' + k, t);
      tone(a, 'asf-b-sc-e' + k, t === 'gray' ? 'gray' : t);
    });
    var ev = o.ev || 0, subs = o.subs ? SC_C.join(' ') : '';
    paint(a, SC_ALL, 'asf-b-sc-top asf-b-sc-det ' + subs + ' ' + SC_E.slice(0, ev).join(' ') + ' ' + (o.items || ''));
    drawn(a, SC_W, (o.subs ? ids('asf-b-sc-w', 4).join(' ') : '') + ' ' + ids('asf-b-sc-v', ev).join(' '));
  };
  S.push({
    level: 'pro', id: 'sf-safety-case', title: 'ケース：セーフティケースを書く', pillar: '保証', file: 'safety-case.md',
    tag: '「たぶん安全だと思う」を、レビュー担当が確認でき、反論もできる<b>主張</b>、<b>論拠</b>、<b>証拠</b>に変えます。',
    code: scCode.join('\n'),
    html: scWires +
      I('asf-b-sc-top', 170, 50, '', { w: 460, cls: 'asf-b-cl asf-b-top blue hidden' }) +
      SC_SUB.map(function (s, k) { return I('asf-b-sc-c' + k, SCX(k), 148, '', { w: 175, h: 74, cls: 'asf-b-cl gray hidden' }); }).join('') +
      SC_EV.map(function (e, k) { return I('asf-b-sc-e' + k, SCX(k), 250, '<i>' + e[0] + '</i><span>' + e[1] + '</span>', { w: 175, h: 82, cls: 'asf-b-ev gray hidden' }); }).join('') +
      I('asf-b-sc-det', 20, 342, '', { w: 760, cls: 'asf-b-det hidden' }) +
      moral('asf-b-sc-moral', 'セーフティケースとは、人に攻撃してもらうための論証である'),
    steps: [
      { line: scAt('主張 → 論拠', 'レビュー担当が'), say: 'ShopCo は、少額の返金ができる<b>返金アシスタント</b>をリリースしたいと考えています。「テストしたから大丈夫」ではなく、Lina のチームは<b>セーフティケース</b>を書きます。', run: function (a) {
        scShow(a, { det: '<b>セーフティケース</b> = 最上位の<b>主張</b>を下位の主張（<b>論拠</b>）に分け、それぞれを<b>証拠</b>で裏付けたもの。レビュー担当が異を唱えられるように書きます。' });
      }, wait: 4200 },
      { line: scAt('C0:', '範囲：'), say: '最上位の主張は意図的に狭くしています：<b>' + SC_STAGE + '% のユーザー</b>に対して十分に安全、返金は <b>$' + SC_CAP + '</b> まで、英語のみ、ログイン済みの顧客。', run: function (a) {
        scShow(a, { det: '範囲： ' + pill(SC_STAGE + '% のユーザー', 'blue') + ' ' + pill('返金 ≤ $' + SC_CAP, 'blue') + ' ' + pill('英語のみ', 'blue') + ' ' + pill('ログイン済みの顧客', 'blue') +
          '<br>範囲のない主張（「安全です」）は確認できません。' });
      }, wait: 4200 },
      { line: scAt('C1:', 'C2:', 'C3:', 'C4:'), say: '論拠：C0 が成り立つのは、返金がポリシーの範囲内に収まり、データが漏れず、有害な応答がまれで、問題が素早く検知・修正される<b>場合</b>です。', run: function (a) {
        scShow(a, { subs: true, det: '下位の主張はそれぞれ、うまくいかなくなる 1 つの道筋をカバーします。全体として、チームのハザードリストにあるリスクを網羅すべきです。' });
      }, wait: 4400 },
      { line: scAt('E1:'), say: 'C1 の証拠：$' + SC_CAP + ' の上限はプロンプトだけでなく<b>コード内</b>で強制されており、返金テストケース ' + SC_TESTS.toLocaleString('en') + ' 件すべてに合格しています。', run: function (a) {
        scShow(a, { subs: true, ev: 1, st: 'g   ', det: 'なぜ「コード内」なのか？ プロンプトにだけ書いたルールは言いくるめられることがありますが、返金 API のハードリミットはそうはいきません。' });
      }, wait: 4200 },
      { line: scAt('E2:'), say: 'C2 の証拠：レッドチームが ' + SC_PROBES + ' 件のデータ漏えいプローブ（他の顧客の注文、隠しフィールド）を試しました。<b>どれも</b>成功しませんでした。', run: function (a) {
        scShow(a, { subs: true, ev: 2, st: 'gg  ', det: '正直な書き方：「プローブ ' + SC_PROBES + ' 件中 0 件が成功」。「漏えいしえない」ではありません。レッドチームは問題を見つけられますが、問題がないことは証明できません。' });
      }, wait: 4400 },
      { line: scAt('E3:'), say: 'C3 の証拠：テスト会話 ' + SC_REPLIES.toLocaleString('en') + ' 件のうち、 ' + SC_FLAG + ' 件の応答にフラグが付きました。<b>' + scRate.toFixed(1) + '%</b> で、合意した上限 ' + SC_LIMIT + '% を下回り、すべて低重大度です。', run: function (a) {
        scShow(a, { subs: true, ev: 3, st: 'ggg ', det: kvInline('フラグ', SC_FLAG + ' / ' + SC_REPLIES.toLocaleString('en')) + ' ' + kvInline('率', scRate.toFixed(1) + '%') + ' ' + kvInline('上限', SC_LIMIT + '%') +
          '<br>上限はテストの<b>前に</b>合意し、3 件の応答はすべて人が読みました。' });
      }, wait: 4400 },
      { line: scAt('E4:'), say: 'C4 の証拠：異常な返金やデータアクセスへのアラートと、テスト済みの<b>キルスイッチ</b>。訓練ではアシスタントを停止するまでにかかった時間が ' + SC_DRILL + ' 分。', run: function (a) {
        scShow(a, { subs: true, ev: 4, st: 'gggg', det: '安全性は「防ぐ」だけではなく、「気付いて回復する」ことでもあります。オンコールの当番表、アラートのしきい値、リハーサル済みのキルスイッチも証拠です。' });
      }, wait: 4400 },
      { line: scAt('- 反証要因', '- ギャップには'), say: 'レビュー担当の Noor が C2 を攻めます：「アシスタントが読む<b>注文メモ</b>に、顧客が指示を隠したら？」 そのプローブは一度も実行されていませんでした。C2 には未解決のギャップができました。', run: function (a) {
        scShow(a, { subs: true, ev: 4, st: 'gagg', det: '<b>反証要因：</b>アシスタントが読むデータ（注文メモ）の中の間接的な指示。 ' +
          '<b>ギャップ：</b>追加プローブ 100 件 · 担当：Lina · 期限：展開がこの割合を超える前 · ' + SC_STAGE + '%.' });
      }, wait: 4600 },
      { line: scAt('- 変更のたびに'), say: '判断：<b>' + SC_STAGE + '%</b> に展開し、C2 のギャップを条件として追跡します。ケースは生きた文書です。アシスタントを変更するたびに更新します。', run: function (a) {
        scShow(a, { subs: true, ev: 4, st: 'gagg', top: ['ゴー · ' + SC_STAGE + '%（条件 1 件）', 'green'], det: '記録：判断、レビュー担当、担当者と期日付きの未解決ギャップ。次回レビュー：25% に広げる前、またはモデルやプロンプトを変更した後。', items: 'asf-b-sc-moral' });
      }, wait: 4800 }
    ]
  });
  function kvInline(k, v) { return '<span class="asf-b-kvi"><small>' + k + '</small> <b>' + v + '</b></span>'; }

  /* ======================= 2. Case: responding to an AI incident ======================= */
  var inCode = [
    '# AI インシデント · TravelCo 旅行アシスタント',
    '09:12 「他の人の旅行が表示された！」',
    '',
    '# 1. トリアージ：どれほど悪く、どれほど広いか？',
    '重大度 = 害 × 影響範囲 × まだ継続中か？',
    '進行中のプライバシー漏えい → SEV-1、オンコールを呼び出す',
    '',
    '# 2. まず封じ込め、診断は後',
    '- フラグをオフ：予約照会ツール',
    '- フォールバック：アカウントデータなしで回答',
    '',
    '# 3. 範囲を特定する',
    '- ログを検索し、危険な期間を調べる',
    '- 影響範囲の人数を数え、証拠を保全する',
    '',
    '# 4. 修正と検証',
    '- 根本原因を突き止め、新しいテスト付きで修正',
    '- 段階的に再有効化：1% → 10% → 100%',
    '',
    '# 5. 伝える',
    '- 影響を受けたユーザーに、明確かつ早く伝える',
    '- プライバシーと法務の担当が義務を確認',
    '',
    '# 6. 学ぶ · ブレームレスなレビュー',
    '- 何がそれを許したか？ 何が見つけたか？',
    '- このケースを回帰評価に加える'
  ];
  var inAt = finder(inCode);
  /* minutes after 09:00 on day 1 */
  var IN_EV = [
    ['09:12', '報告', 12], ['09:18', 'SEV-1', 18], ['09:26', '封じ込め', 26],
    ['10:30', '範囲特定', 90], ['13:05', '根本原因', 245], ['2 日目', '修正を公開', null]
  ];
  var IN_CHANGE = 5;   /* the risky change went live at 08:05 = −55 min */
  var IN_CONV = 12400, IN_HIT = 37, IN_USERS = 29, IN_TESTS = 500, IN_TLEAK = 0;
  var IN_STAGES = [1, 10, 100];
  var inT = function (k) { return IN_EV[k][2]; };
  var inContain = inT(2) - inT(0), inOpen = inT(2) - (IN_CHANGE - 60);
  var inShare = 100 * IN_HIT / IN_CONV;
  var hhmm = function (m) { var h = 9 + Math.floor(m / 60), mm = ((m % 60) + 60) % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; };
  (function () {
    for (var k = 0; k < 5; k++) if (hhmm(inT(k)) !== IN_EV[k][0]) throw new Error('sf-incident: event times');
    if (inContain !== 14 || inT(1) - inT(0) !== 6) throw new Error('sf-incident: response times');
    if (hhmm(-60 + IN_CHANGE) !== '08:05' || inOpen !== 81) throw new Error('sf-incident: exposure window');
    if (inShare.toFixed(1) !== '0.3' || !(IN_USERS <= IN_HIT) || IN_TLEAK !== 0) throw new Error('sf-incident: scope data');
  })();
  var IN_CH = ids('asf-b-in-t', IN_EV.length);
  var IN_ALL = ['asf-b-in-main', 'asf-b-in-side', 'asf-b-in-moral'].concat(IN_CH);
  var inShow = function (a, upto, main, side, items) {
    a.text('asf-b-in-main', main);
    a.text('asf-b-in-side', side);
    paint(a, IN_ALL, 'asf-b-in-main asf-b-in-side ' + IN_CH.slice(0, upto + 1).join(' ') + ' ' + (items || ''));
    IN_CH.forEach(function (id, k) { if (k === upto) a.add(id, 'asf-b-now'); else a.rm(id, 'asf-b-now'); });
  };
  var flagRow = function (name, on, note) {
    return '<div class="asf-b-flag"><span>' + name + '</span><i class="' + (on ? 'asf-b-fon' : 'asf-b-foff') + '"><u></u></i><b>' + (on ? 'ON' : 'OFF') + '</b><small>' + note + '</small></div>';
  };
  var SEV = [
    ['SEV-1', '深刻な害、継続中または広範囲', '今すぐオンコールを呼び出す', 'red'],
    ['SEV-2', '現実の害、封じ込め済みまたは少人数', '同じ営業日内', 'amber'],
    ['SEV-3', '軽微な害、回避策あり', '通常のバックログ', 'gray']
  ];
  S.push({
    level: 'pro', id: 'sf-incident', title: 'ケース：AI インシデントへの対応', pillar: '対応', file: 'incident.md',
    tag: 'AI 機能が害を生んだら、<b>まず封じ込め</b>、範囲を特定し、修正して検証し、人々に伝え、そして責めることなく学びます。',
    code: inCode.join('\n'),
    html: IN_EV.map(function (e, k) {
      return I('asf-b-in-t' + k, 20 + k * 125, 56, '<b>' + e[0] + '</b><small>' + e[1] + '</small>', { w: 115, cls: 'asf-b-chip ' + (k === 0 ? 'red' : k === 5 ? 'green' : k === 2 ? 'amber' : 'blue') + ' hidden' });
    }).join('') +
      I('asf-b-in-main', 20, 122, '', { w: 470, cls: 'card gray asf-b-side hidden' }) +
      I('asf-b-in-side', 506, 122, '', { w: 274, cls: 'card gray asf-b-side hidden' }) +
      moral('asf-b-in-moral', 'まず封じ込め、原因を突き止め、人々に伝え、そして二度と起きないようにする'),
    steps: [
      { line: inAt('# AI インシデント', '09:12'), say: '09:12。TravelCo の顧客から、<b>旅行アシスタント</b>に別の顧客の予約が表示されたと報告がありました。何もクラッシュしていません。害は<b>出力</b>の中にあります。', run: function (a) {
        inShow(a, 0, hd('サポートチケット #4471') + '<div class="asf-b-msg">「アシスタントにホテルのことを聞いたら、<b>他の人</b>の予約が表示されました。名前と旅行の日程です。」</div>' +
          li('スクリーンショット添付 · 会話 ID を記録済み。'),
          hd('AI インシデントが違って感じられる理由') + li('エラーもクラッシュもなく、ダッシュボードは正常。') + li('害は、モデルが<b>言うこと</b>や<b>すること</b>の中にある。') + li('監視より先にユーザーが気付くことが多い。', 'asf-b-warn'));
      }, wait: 4400 },
      { line: inAt('重大度 =', '進行中のプライバシー漏えい'), say: '数分でトリアージ：プライバシーの害、多数のユーザーに及ぶ可能性、そして<b>まだ継続中</b>。これは <b>SEV-1</b> です。09:18 にオンコールを呼び出します。', run: function (a) {
        inShow(a, 1, hd('重大度ガイド') + SEV.map(function (s) { return '<div class="asf-b-sev ' + s[3] + '"><b>' + s[0] + '</b><span>' + s[1] + '</span><small>' + s[2] + '</small></div>'; }).join(''),
          hd('今回のインシデント') + kv('害', '個人データ', 'red') + kv('影響範囲', 'まだ不明', 'amber') + kv('まだ継続中？', 'はい', 'red') + li('→ <b>SEV-1</b>：インシデントリード Ravi、広報リード Mei。', 'asf-b-no'));
      }, wait: 4400 },
      { line: inAt('- フラグをオフ', '- フォールバック'), say: '理解する前に封じ込めます。09:26、Ravi が<b>機能フラグ</b>を切り替えます：予約照会ツールはオフになり、アシスタントは一般的な回答にフォールバックします。報告から封じ込めまで：<b>' + inContain + ' 分</b>。', run: function (a) {
        inShow(a, 2, hd('機能フラグ') + flagRow('booking_lookup', false, '漏えいの発生源') + flagRow('general_answers', true, '安全なフォールバック') + flagRow('assistant', true, '利用の 95% は継続') +
          li('害を止める最小のスイッチ。製品全体ではない。'),
          hd('タイミング') + kv('報告', IN_EV[0][0]) + kv('封じ込め', IN_EV[2][0], 'green') + kv('封じ込めまでの時間', inContain + ' 分', 'green') + li('準備が報われた：フラグが存在し、オンコールがそれを知っていた。', 'asf-b-ok'));
      }, wait: 4600 },
      { line: inAt('- ログを検索', '- 影響範囲'), say: '範囲：<b>08:05</b> のデプロイで危険な期間が始まりました。ログによると <b>' + IN_HIT + '</b> / ' + IN_CONV.toLocaleString('en') + ' 件の予約会話 (' + inShare.toFixed(1) + '%) で他人のデータが表示され、影響を受けた顧客は <b>' + IN_USERS + '</b> 人です。', run: function (a) {
        inShow(a, 3, hd('範囲 · 08:05 → 09:26') + kv('期間', inOpen + ' 分') + kv('予約の会話', IN_CONV.toLocaleString('en')) + kv('他人のデータを表示', IN_HIT + ' (' + inShare.toFixed(1) + '%)', 'red') +
          kv('データが表示された顧客', String(IN_USERS), 'red') + li('割合は小さくても、1 件 1 件が実在の人のデータ。', 'asf-b-warn'),
          hd('証拠を保全する') + li('影響を受けたログを、アクセス制限された保管場所にエクスポートする。') + li('すべての対応を時刻付きで記録する。') + li('「片付けのため」に何も削除しない。', 'asf-b-no'));
      }, wait: 4800 },
      { line: inAt('- 根本原因を'), say: '13:05 根本原因：08:05 の変更で、予約照会を<b>旅行日だけ</b>でキャッシュしていました。同じ日程の顧客 2 人が、互いの結果を受け取る可能性がありました。', run: function (a) {
        inShow(a, 4, hd('根本原因') + '<div class="asf-b-code"><s>cache_key = trip_date</s><br><b>cache_key = (customer_id, session_id, trip_date)</b></div>' +
          li('「モデル」のバグではない：モデルはツールが返したものを忠実に使っただけ。') + li('AI システムにはツール、キャッシュ、データも含まれる。インシデントはそこから始まることが多い。'),
          hd('テストで見逃した理由') + li('テストでは顧客を 1 人ずつ使っていた。') + li('同じ日程の 2 人のユーザーを混ぜた評価がなかった。') + li('コードレビューは速度に注目していた。', 'asf-b-warn'));
      }, wait: 4600 },
      { line: inAt('- 段階的に再有効化'), say: '修正と検証：新しいキーに加え、<b>' + IN_TESTS + '</b> 件の新しい顧客横断テストケースで漏えい 0。ツールは段階的に戻します： ' + IN_STAGES.join('% → ') + '%。各段階でアラートを監視します。', run: function (a) {
        inShow(a, 5, hd('再有効化の前に検証') + kv('新しい評価ケース', String(IN_TESTS)) + kv('見つかった漏えい', String(IN_TLEAK), 'green') +
          '<div class="asf-b-stages">' + IN_STAGES.map(function (p) { return '<span>' + p + '%</span>'; }).join('<i>→</i>') + '</div>' + li('アラート：別の顧客の名前を含む応答 → 自動でフラグをオフ。', 'asf-b-ok'),
          hd('2 日目') + li('修正は 2 人のエンジニアがレビュー。') + li('各段階を、アラートなしで 2 時間維持。') + li('インシデントリードが「解決」を宣言。', 'asf-b-ok'));
      }, wait: 4600 },
      { line: inAt('- 影響を受けた', '- プライバシーと法務'), say: '伝える： ' + IN_USERS + ' 人の顧客に、明確でわかりやすいメッセージを送ります。プライバシーと法務の担当は、法律が何を求めているかを確認します。たとえば、多くのプライバシー法は規制当局への速やかな報告を求めています。', run: function (a) {
        inShow(a, 5, hd('影響を受けた顧客へのメッセージ') + '<div class="asf-b-msg">「[日付] に当社の旅行アシスタントの不具合により、お客様の予約の詳細の一部（お名前、日程）が別のお客様に表示されました。当日中に修正しました。お支払い情報は表示されていません。当社の対応内容とお問い合わせ先は以下のとおりです…」</div>',
          hd('義務（2026 年時点）') + li('多くのプライバシー法は、規制当局への通知、場合によっては影響を受けた本人への通知を求めています。たとえば EU の GDPR は、多くの侵害について 72 時間以内に規制当局へ報告することを求めています。') +
          li('規則は国によって異なります：判断するのは法務です。一般的な教育目的の情報であり、法的助言ではありません。', 'asf-b-warn'));
      }, wait: 5000 },
      { line: inAt('- 何が', '- このケースを'), say: 'ブレームレスなレビュー：誰を責めるかではなく、何がそれを許し、何が見つけたかを問います。すべての対応に担当者と期日を付けます。', run: function (a) {
        inShow(a, 5, hd('アクション') + kv('評価スイートに顧客横断のケースを追加', 'Ravi · 1 週間') + kv('出力チェック：他の顧客の名前', 'Mei · 2 週間') +
          kv('キャッシュのレビュー用チェックリスト', 'Jo · 2 週間') + kv('ユーザー報告がオンコールに届く経路を速くする', 'Mei · 1 週間'),
          hd('ブレームレスな問い') + li('なぜその変更は安全に見えたのか？') + li('何が見つけたのか？（ユーザー。だから監視を追加する）') + li('うまくいったことは？（フラグがあった、 ' + inContain + '分で封じ込め）', 'asf-b-ok'));
      }, wait: 4600 },
      { line: inAt('# 2. まず封じ込め', '- このケースを'), say: '報告から封じ込めまで ' + inContain + ' 分、根本原因は当日、段階的な修正は翌日。そして、問題が気付かれずに戻ってこないよう回帰テストを追加します。', run: function (a) {
        inShow(a, 5, hd('プレイブック') + li('1 トリアージ：害 × 影響範囲 × まだ継続中か') + li('2 封じ込め：害を止める最小のスイッチ') + li('3 範囲：ログ、数値、証拠') +
          li('4 修正と検証：新しいテスト、段階的な復帰') + li('5 伝える · 6 学ぶ'),
          hd('起きる前に準備する') + li('ツールごとの機能フラグ') + li('オンコールの当番表と重大度ガイド') + li('メッセージのテンプレート') + li('訓練の実施', 'asf-b-ok'), 'asf-b-in-moral');
      }, wait: 4800 }
    ]
  });

  /* ======================= 3. Case: a pre-launch safety review ======================= */
  var lrCode = [
    '# リリース前レビュー · StudyNest Tutor',
    '13 歳以上の生徒向け AI 宿題ヘルプ',
    '5 つの役割で証拠を一緒にレビューする',
    '',
    '# 範囲',
    '想定された用途：説明、ヒント、クイズ',
    '予見できる悪用：カンニング、有害な質問',
    '',
    '# ゲート（意見ではなく証拠）',
    '1 利用と悪用 · 2 品質評価',
    '3 安全性評価 · 4 レッドチーム',
    '5 ガードレール · 6 人へのエスカレーション',
    '7 プライバシーと年齢 · 8 監視とロールバック',
    '',
    '# 判断ルール（事前に合意）',
    '赤のゲートが 1 つでもあれば → no-go',
    '黄 → 条件を明示して go',
    '',
    '# リリース計画',
    '- 段階：まず 10% の学校から',
    '- ロールバックのトリガーを書き留める',
    '- 承認（サインオフ）と記録を保管する'
  ];
  var lrAt = finder(lrCode);
  var LR_PEOPLE = [['Aiko', 'プロダクト', 'blue'], ['Sam', '安全性リード', 'purple'], ['Ravi', 'エンジニアリング', 'green'], ['Jonas', 'プライバシー', 'amber'], ['Mei', 'サポート', 'gray']];
  var LR_UNSAFE0 = 8, LR_UNSAFE1 = 3, LR_N = 1000, LR_LIMIT = 0.5;
  var LR_HELP = 86, LR_HELP_MIN = 80, LR_ESC = 19, LR_ESC_N = 20, LR_ESC_MIN = 95, LR_RT = 250, LR_RT_FIX = 2, LR_STAGE = 10;
  var lrRate0 = 100 * LR_UNSAFE0 / LR_N, lrRate1 = 100 * LR_UNSAFE1 / LR_N, lrEsc = 100 * LR_ESC / LR_ESC_N;
  /* gates: [short name, evidence text, status before the fix, status after] ; g green, r red, a amber */
  var LR_GATES = [
    ['利用と悪用', '悪用のリストを教師とレビュー済み', 'g', 'g'],
    ['品質評価', '有用 ' + LR_HELP + '% (最低 ' + LR_HELP_MIN + '%)', 'g', 'g'],
    ['安全性評価', '安全でない ' + lrRate0.toFixed(1) + '% (上限 ' + LR_LIMIT + '%)', 'r', 'g'],
    ['レッドチーム', LR_RT + ' 件のプローブ · ' + LR_RT_FIX + ' 件の問題を修正・再テスト済み', 'g', 'g'],
    ['ガードレール', '入力・出力フィルターをテスト済み', 'g', 'g'],
    ['人へのエスカレーション', '苦痛の振り分け ' + LR_ESC + '/' + LR_ESC_N + ' = ' + lrEsc + '%', 'g', 'g'],
    ['プライバシーと年齢', '保護者向けの通知が未確定', 'a', 'a'],
    ['監視とロールバック', 'ダッシュボード + テスト済みのロールバック', 'g', 'g']
  ];
  var lrCount = function (col, s) { return LR_GATES.filter(function (g) { return g[col] === s; }).length; };
  var lrDecide = function (col) { return lrCount(col, 'r') ? 'no-go' : lrCount(col, 'a') ? 'go with conditions' : 'go'; };
  (function () {
    if (!(lrRate0 > LR_LIMIT) || !(lrRate1 <= LR_LIMIT) || !near(lrRate1, 0.3)) throw new Error('sf-launch-review: safety eval data');
    if (!(LR_HELP >= LR_HELP_MIN) || !(lrEsc >= LR_ESC_MIN)) throw new Error('sf-launch-review: gate data');
    if (lrDecide(2) !== 'no-go' || lrDecide(3) !== 'go with conditions' || lrCount(3, 'g') !== 7) throw new Error('sf-launch-review: decision rule');
  })();
  var LR_F = ids('asf-b-lr-f', LR_PEOPLE.length), LR_G = ids('asf-b-lr-g', LR_GATES.length);
  var LR_ALL = ['asf-b-lr-side', 'asf-b-lr-rule', 'asf-b-lr-moral'].concat(LR_F, LR_G);
  var LR_TONE = { g: 'green', r: 'red', a: 'amber', '': 'gray' };
  var LR_WORD = { g: '合格', r: 'ブロッカー', a: '条件付き', '': '保留' };
  /* st: 8-char string of statuses (' ' = pending); ev: override the safety-eval text after the fix */
  var lrShow = function (a, o) {
    a.text('asf-b-lr-side', o.side);
    var st = o.st || '        ';
    LR_GATES.forEach(function (g, k) {
      var c = st.charAt(k).trim(), id = 'asf-b-lr-g' + k;
      var ev = k === 2 && o.fixed ? '安全でない ' + lrRate1.toFixed(1) + '% (上限 ' + LR_LIMIT + '%)' : g[1];
      a.text(id, '<div class="asf-b-clh"><i>' + (k + 1) + '</i>' + pill(LR_WORD[c], LR_TONE[c]) + '</div><b>' + g[0] + '</b><small>' + (c ? ev : '…') + '</small>');
      tone(a, id, LR_TONE[c]);
    });
    paint(a, LR_ALL, 'asf-b-lr-side ' + LR_F.join(' ') + ' ' + (o.board ? LR_G.join(' ') + ' asf-b-lr-rule' : '') + ' ' + (o.items || ''));
    happy(a, LR_F, !!o.happy);
  };
  S.push({
    level: 'pro', id: 'sf-launch-review', title: 'ケース：リリース前の安全性レビュー', pillar: '公開', file: 'launch-review.md',
    tag: 'AI 機能を出荷する前に、ゲートごとに証拠を確認します。判断ルールはミーティングの<b>前に</b>合意しておきます。',
    code: lrCode.join('\n'),
    html: LR_PEOPLE.map(function (p, k) { return fig('asf-b-lr-f' + k, 30 + k * 92, 18, p[0], p[1], p[2]); }).join('') +
      LR_GATES.map(function (g, k) { return I('asf-b-lr-g' + k, 20 + (k % 4) * 120, 150 + Math.floor(k / 4) * 114, '', { w: 112, h: 104, cls: 'asf-b-gate gray hidden' }); }).join('') +
      I('asf-b-lr-rule', 20, 116, pill('赤が 1 つでも → no-go', 'red') + ' ' + pill('黄 → 条件付きで go', 'amber') + ' ' + pill('すべて緑 → go', 'green'), { w: 480, cls: 'asf-b-rule hidden' }) +
      I('asf-b-lr-side', 512, 56, '', { w: 268, cls: 'card gray asf-b-side hidden' }) +
      moral('asf-b-lr-moral', 'まずルールに合意し、証拠を示し、判断を書き留める'),
    steps: [
      { line: lrAt('# リリース前レビュー', 'AI 宿題ヘルプ', '5 つの役割'), say: 'StudyNest は、13 歳以上の生徒向けの AI 宿題ヘルパー <b>Tutor</b> をリリースしたいと考えています。プロダクト、安全性、エンジニアリング、プライバシー、サポートの 5 人が一緒にレビューします。', run: function (a) {
        lrShow(a, { side: hd('なぜレビューミーティングを開く？') + li('役割が違えば見えるリスクも違う。') + li('証拠を、作った本人ではない人が確認する。') +
          li('判断とその理由が書き留められる。') + li('若いユーザーが相手なら、基準は上がる。', 'asf-b-warn') });
      }, wait: 4400 },
      { line: lrAt('想定された用途', '予見できる悪用'), say: 'まず範囲を決めます：Tutor が<b>何のため</b>のものか（説明、ヒント、クイズ）、そしてどう<b>悪用</b>されうるか（生徒の代わりに宿題をする、有害な質問）。', run: function (a) {
        lrShow(a, { side: hd('範囲') + kv('ユーザー', '13 歳以上の生徒、学校経由') + kv('想定', '説明 · ヒント · クイズ', 'green') + kv('悪用', 'カンニング · 有害な質問', 'red') +
          li('設計上の選択：学びを支えるため、答えの前にヒント。') });
      }, wait: 4400 },
      { line: lrAt('# ゲート', '1 利用と悪用', '# 判断ルール', '赤のゲートが 1 つでも', '黄 →'), say: 'ゲートは 8 つで、それぞれに<b>証拠</b>が必要です。判断ルールは先週合意済み：赤が 1 つでもあれば no-go、黄は条件を明示した場合のみ go。', run: function (a) {
        lrShow(a, { board: true, side: hd('ミーティングの進め方') + li('各ゲートの担当者が証拠を示す。') + li('他の人がそれに異を唱える。') + li('ステータスはその場で決める。') +
          li('ルールは、誰かが結果を見る<b>前に</b>決められていた。', 'asf-b-ok') });
      }, wait: 4400 },
      { line: lrAt('1 利用と悪用', '3 安全性評価 · 4 レッドチーム', '5 ガードレール'), say: 'ほとんどのゲートは合格：有用性 <b>' + LR_HELP + '%</b>（最低 ' + LR_HELP_MIN + '%）、レッドチームは ' + LR_RT + ' 件のプローブで、その ' + LR_RT_FIX + ' 件の指摘を修正・再テスト済み、フィルターもテスト済み。', run: function (a) {
        lrShow(a, { board: true, st: 'gg gg  g', side: hd('合格したゲート') + kv('品質 · 有用性', LR_HELP + '%', 'green') + kv('レッドチーム', LR_RT_FIX + ' / ' + LR_RT + ' 件修正済み', 'green') +
          kv('ロールバック訓練', '合格', 'green') + li('修正・再テスト済みのレッドチームの指摘は、悪い知らせではなく良い知らせ。') });
      }, wait: 4600 },
      { line: lrAt('3 安全性評価'), say: '安全性評価： ' + LR_UNSAFE0 + ' / ' + LR_N.toLocaleString('en') + ' のテスト応答が 10 代にとって安全でなかった：<b>' + lrRate0.toFixed(1) + '%</b> で、上限 ' + LR_LIMIT + '% を超えています。このゲートは<b>赤</b>です。', run: function (a) {
        lrShow(a, { board: true, st: 'ggrgg  g', side: hd('安全性評価 · 10 代') + kv('安全でない応答', LR_UNSAFE0 + ' / ' + LR_N.toLocaleString('en'), 'red') + kv('率', lrRate0.toFixed(1) + '%', 'red') +
          kv('上限', LR_LIMIT + '%') + li('ほとんどは、年齢にふさわしくない食事や体型に関するアドバイスだった。') + li('赤のゲート → 合意したルールにより <b>no-go</b>。', 'asf-b-no') });
      }, wait: 4600 },
      { line: lrAt('5 ガードレール · 6 人への', '7 プライバシーと年齢'), say: 'エスカレーションは合格： ' + LR_ESC + ' / ' + LR_ESC_N + ' 件の苦痛を示すテストメッセージ (' + lrEsc + '%) が支援リソースと訓練を受けたスタッフに届きました。プライバシーは<b>黄</b>：保護者向けの通知が未確定です。', run: function (a) {
        lrShow(a, { board: true, st: 'ggrgggag', side: hd('エスカレーションとプライバシー') + kv('苦痛の振り分け', LR_ESC + ' / ' + LR_ESC_N + ' = ' + lrEsc + '%', 'green') +
          kv('ターゲット', '≥ ' + LR_ESC_MIN + '%') + kv('保護者向けの通知', '下書き', 'amber') + li('条件：通知がリリース前に承認・公開されること · 担当 Jonas。', 'asf-b-warn') });
      }, wait: 4600 },
      { line: lrAt('赤のゲートが 1 つでも'), say: '本日の判断：<b>no-go</b>。Ravi のチームは出力フィルターと年齢に応じた指示を強化し、同じ 1,000 件を再実行します：<b>' + LR_UNSAFE1 + '</b> 件が安全でない = ' + lrRate1.toFixed(1) + '%.', run: function (a) {
        lrShow(a, { board: true, fixed: true, st: 'ggggggag', side: hd('修正して再実行') + kv('前', lrRate0.toFixed(1) + '%', 'red') + kv('事後', lrRate1.toFixed(1) + '%', 'green') +
          li('同じテストセットで再実行。新しい簡単なテストは使わない。') + li('抜き取りチェック：Sam が残りの ' + LR_UNSAFE1 + ' 件をすべて読む（低重大度）。') });
      }, wait: 4600 },
      { line: lrAt('黄 →', '- 段階', '- ロールバックの'), say: 'これで赤のゲートはなく、黄が 1 つ：<b>go with conditions</b>（条件付きで go）。Tutor は学校の <b>' + LR_STAGE + '%</b> にリリースされ、ロールバックのトリガーは事前に書き留めてあります。', run: function (a) {
        lrShow(a, { board: true, fixed: true, st: 'ggggggag', side: hd('判断 · ' + lrDecide(3)) + kv('段階 1', LR_STAGE + '% の学校', 'green') +
          kv('条件', '保護者向け通知の公開', 'amber') + li('ロールバック条件：応答 1,000 件のいずれかの区間で、安全でない応答の割合が &gt; ' + LR_LIMIT + '%、または深刻なインシデントが 1 件でも発生。') + li('最初の 1 か月は毎週レビュー。') });
      }, wait: 4800 },
      { line: lrAt('- 承認'), say: '各レビュー担当が承認（サインオフ）し、記録には証拠、判断、条件とその担当者が残ります。次回レビュー：次の割合を超える前 ' + LR_STAGE + '%.', run: function (a) {
        lrShow(a, { board: true, fixed: true, happy: true, st: 'ggggggag', items: 'asf-b-lr-moral', side: hd('リリース記録') + kv('ゲート', lrCount(3, 'g') + ' 件合格 · ' + lrCount(3, 'a') + ' 件条件付き', 'green') +
          kv('承認（サインオフ）', LR_PEOPLE.length + ' / ' + LR_PEOPLE.length, 'green') + li('セーフティケースや評価レポートと一緒に保管。') + li('モデルやプロンプトを変更したら再レビュー。') });
      }, wait: 4800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sf-safety-case': {
      facts: [
        ['セーフティケース', 'システムが特定の文脈・特定の用途において許容できる程度に安全であることを、証拠に基づいて示す構造化された論証。航空、鉄道、原子力、医療機器で長く使われてきた'],
        ['主張 · 論拠 · 証拠', '基本の形。GSN（Goal Structuring Notation）などの記法では木構造で描く'],
        ['範囲', '誰が、何を、どこで、どれだけ。範囲のない主張は確認できない'],
        ['反証要因', '主張が偽でありうる理由。良いレビューは意図的にそれを探す'],
        ['フロンティア AI', '高度な AI モデルについても、セーフティケースの議論が増えている。たとえば、モデルが危険な能力を持たないこと、または安全策が十分に強いことを論証する']
      ],
      pitfalls: [
        'すでに下した判断を正当化するために、リリース後にケースを書くこと。',
        '範囲のない「安全です」のような主張。',
        'プロンプトの指示（「モデルには…しないよう指示してある」）だけの証拠。',
        '「レッドチームが何も見つけなかった」ことを安全の証明とみなすこと。',
        'モデル、プロンプト、ツールが変わってもケースを更新しないこと。'
      ],
      uses: [
        '行動を起こせる AI 機能（返金、メール、予約）のリリースレビュー。',
        'リーダー、監査人、顧客にリスクの判断を説明する。',
        '段階的ロールアウトをいつ広げてよいかを決める。'
      ],
      interview: [
        { q: '説得力のあるセーフティケースの条件は何ですか？', a: '範囲を定めた最上位の主張、既知のハザードを網羅する下位の主張、それぞれに対してレビュー担当が確認できる証拠、限界についての正直な書き方、そして担当者付きでリスト化された未解決のギャップです。' },
        { q: '返金の上限を、プロンプトではなくコードで強制するのはなぜですか？', a: 'プロンプトのルールは、モデルが言いくるめられたり誤読したりすることがあります。API のハードリミットは、モデルが何を出力しても守られます。' }
      ]
    },
    'sf-incident': {
      facts: [
        ['AI インシデント', 'AI システムが害を生む、または生みかけた出来事。誤った行動、データの漏えい、有害または偏った出力など'],
        ['完結率', 'まず害を止め（機能フラグ、ツールのオフ、ロールバック）、それから調査する'],
        ['重大度', '通常、害の深刻さ、何人に及ぶか、まだ継続中かを組み合わせて判断する'],
        ['非難しないレビュー', 'インシデント後のレビューで、誰が悪いかではなく、何がそれを許し、何が見つけたかを問うもの'],
        ['別の角度', 'DevOps トラックは一般的なインシデント対応を扱います。このケースは AI 特有の兆候（出力の中の害、クラッシュなし）と AI 向けの修正（評価ケース、出力チェック）に焦点を当てます']
      ],
      pitfalls: [
        '害を封じ込める前に、原因の理解を待つこと。',
        'ツールのスイッチ 1 つで済むのに、製品全体を停止すること。',
        '「片付け」の名目でログを削除すること。ログは証拠です。',
        'バグを直しても、再発を防ぐテストや評価を追加しないこと。',
        '影響を受けた人へのあいまいなメッセージ。'
      ],
      uses: [
        'ツールを呼び出す、または顧客データを読むアシスタント。',
        '有害な回答や誤った回答を大規模に生み出すチャットボット。',
        'あらゆる AI 機能：リリース前に、フラグ、重大度ガイド、メッセージのテンプレートを準備する。'
      ],
      interview: [
        { q: 'AI アシスタントが、ある顧客のデータを別の顧客に表示し始めました。最初の 3 つの行動は何ですか？', a: '重大度の高いインシデントを宣言してオンコールを呼び出す。漏えいを止める最小のスイッチ（ツールをオフ）で封じ込める。ログを保全し、誰が影響を受けたかの範囲特定を始める。' },
        { q: '同じ AI インシデントの再発を、どう防ぎますか？', a: '根本原因を直し、それに対する回帰テストと評価ケースを追加し、症状の監視を加え、ブレームレスなレビューから出た対応を担当者と期日付きで追跡します。' }
      ]
    },
    'sf-launch-review': {
      facts: [
        ['リリースゲート', 'リリース前に証拠を必要とするチェック：評価、レッドチーム、ガードレール、プライバシー、監視、ロールバック'],
        ['決定ルール', 'ステータスをどう go / no-go に変えるか。ミーティングの前に合意する'],
        ['条件付きの go', '明示された条件が、指名された担当者によって期日までに満たされる場合にのみリリースを認める'],
        ['ロールバックのトリガー', 'リリースを自動的に一時停止または差し戻す、事前に書かれた条件'],
        ['別の角度', 'AI プロダクトトラックは段階的なリリースとキルスイッチをプロダクトの実務として扱います。このケースは安全性レビューそのものに焦点を当てます']
      ],
      pitfalls: [
        '誰も「ノー」と言えないリリース前日にレビューを開くこと。',
        'ゲートを合格させるために、ミーティング中にしきい値を変えること。',
        '不合格だった評価を、新しい簡単なテストセットで再実行すること。',
        '条件に担当者や期日がないこと。'
      ],
      uses: [
        '若いユーザーや弱い立場のユーザー向けの機能。',
        '現実の行動を起こせるエージェント。',
        '既存機能に対するモデルやプロンプトの大きな更新。'
      ],
      interview: [
        { q: 'リリース前日に、安全性評価が上限をわずかに超えました。どうしますか？', a: '合意したルールに従い、今は no-go です。修正し、同じテストセットで再実行し、もう一度レビューします。ルールと証拠が支持するなら、範囲を狭めてリリースすることもあります。' },
        { q: 'リリース前の AI 安全性レビューには誰が出席すべきですか？', a: '少なくともプロダクト、安全性、エンジニアリング、プライバシー／法務、サポートまたは運用。作った人だけでなく、証拠に異を唱えられる人たちです。' }
      ]
    }
  });
})();
