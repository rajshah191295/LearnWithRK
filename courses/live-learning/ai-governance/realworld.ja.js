/* AI Governance track — Real world lessons (level 'pro'): writing a company AI policy, assessing an AI vendor,
 * getting ready for an audit. General education, not legal advice.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css + shared pieces in advanced.css (every class and id prefixed agv-b-). */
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
        if (hit < 0) throw new Error('ai-governance realworld: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var FIG = '<svg class="agv-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="agv-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="agv-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="agv-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="agv-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="agv-b-mo agv-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="agv-b-mo agv-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="agv-b-mo agv-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'agv-b-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'agv-b-hap agv-b-sad'); if (m) a.add(id, 'agv-b-' + m); };
  var li = function (text, kind) { return '<div class="agv-b-li' + (kind ? ' agv-b-' + kind : '') + '">' + text + '</div>'; };
  var pct = function (n, d) { return Math.round(100 * n / d); };
  var meter = function (v, t) { return '<div class="agv-b-meter ' + (t || 'green') + '"><i style="width:' + v + '%"></i></div>'; };
  var kv = function (k, v, t) { return '<div class="agv-b-kv ' + (t || '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; };
  var NOTICE = '一般的な教育目的の情報であり、法的助言ではありません';

  var S = [];

  /* ======================= 1. Case: writing a company AI policy ======================= */
  var yCode = [
    '# Kumo Logistics · AI ポリシー v1（草案）',
    NOTICE,
    '',
    '# 1 · 目的と適用範囲',
    '- 全従業員・契約者・AI ツール',
    '# 2 · 原則',
    '- 指名された責任者がすべての AI 利用を担う',
    '- 公平・透明・安全・プライバシー保護',
    '# 3 · 緑 / 黄 / 赤の利用',
    '- 緑：承認済みツール、個人データなし',
    '- 黄：個人データ、顧客対応、新しいツール',
    '- 赤：クライアントの機密を公開ツールに入れる',
    '- 赤：AI だけで人に関する判断を下す',
    '# 4 · 役割',
    '- AI 利用ごとに責任者、そして AI 委員会',
    '# 5 · プロセス',
    '- 登録：最初に AI 台帳へ記入する',
    '- リスク区分でレビューの深さを決める',
    '# 6 · インシデントと例外',
    '- 報告：AI インシデントは 1 営業日以内',
    '- 例外：書面・承認・日付つき',
    '# 7 · 研修と見直し',
    '- 全員に年 1 回の短い研修',
    '- ポリシーを毎年見直す',
    '',
    '# 書き方：1 ページ、平易な言葉、具体例'
  ];
  var yAt = finder(yCode);
  var Y_SECT = ['1 · 目的と適用範囲', '2 · 原則', '3 · 緑 / 黄 / 赤', '4 · 役割', '5 · プロセス', '6 · インシデントと例外', '7 · 研修と見直し'];
  var Y_SURVEY = { staff: 50, use: 32, unsure: 20, near: 3 };
  var Y_USE = pct(Y_SURVEY.use, Y_SURVEY.staff), Y_UNSURE = pct(Y_SURVEY.unsure, Y_SURVEY.staff);
  if (Y_USE !== 64 || Y_UNSURE !== 40) throw new Error('gv-policy: survey data');
  /* example uses from the survey: [text, column 0 green / 1 amber / 2 red] */
  var Y_UC = [
    ['承認済みアシスタントで社内メールを下書きする', 0],
    ['公開されている市場レポートを要約する', 0],
    ['スライドのタイトル案を出す', 0],
    ['顧客の苦情を要約する', 1],
    ['新しい AI 配送ルート計画ツールを試す', 1],
    ['顧客に回答するチャットボット', 1],
    ['クライアントの契約書を公開チャットボットに貼り付ける', 2],
    ['AI だけで応募者を不採用にする', 2]
  ];
  var Y_COLS = [['緑', 'そのまま使ってよい', 'green'], ['黄', '先に相談', 'amber'], ['赤', '禁止', 'red']];
  var Y_CNT = [0, 1, 2].map(function (c) { return Y_UC.filter(function (u) { return u[1] === c; }).length; });
  if (Y_CNT.join() !== '3,3,2') throw new Error('gv-policy: use-case data');
  var Y_COLX = [300, 460, 620];
  var yUcPos = (function () {
    var seen = [0, 0, 0];
    return Y_UC.map(function (u) { var r = seen[u[1]]++; return { x: Y_COLX[u[1]] + 4, y: 112 + r * 76 }; });
  })();
  var Y_ROLES = [['Yui', '責任者（業務）', 'green'], ['Mei', 'ポリシー', 'purple'], ['Ravi', '法務', 'blue'], ['Sam', 'セキュリティ', 'amber']];
  var Y_FLOW = [['考え方', 'AI を使いたい人がいる', 'gray', 300, 70], ['登録', 'AI 台帳への記入', 'blue', 465, 70], ['区分', '低 / 中 / 高', 'amber', 630, 70],
    ['見直し', '深さは区分で決まる', 'purple', 630, 170], ['承認', '責任者 + 条件', 'green', 465, 170], ['監視', '問題、変更、年次チェック', 'blue', 300, 170]];
  var Y_PLAN = [['第 1 週', '1 ページの草案'], ['第 2 週', '各チームの意見'], ['第 3 週', '経営陣が承認'], ['第 4 週', '公開 + 研修']];
  var Y_ALL = ['agv-b-y-hd', 'agv-b-y-doc', 'agv-b-y-card', 'agv-b-y-mei', 'agv-b-y-bub', 'agv-b-y-inbox', 'agv-b-y-tier', 'agv-b-y-moral']
    .concat(ids('agv-b-y-ch', 3), ids('agv-b-y-cb', 3), ids('agv-b-y-u', Y_UC.length), ids('agv-b-y-r', 4), ids('agv-b-y-f', 6), ids('agv-b-y-p', 4));
  var Y_FW = ['agv-b-y-w0', 'agv-b-y-w1', 'agv-b-y-w2', 'agv-b-y-w3', 'agv-b-y-w4'];
  var yHd = function (a, t) { a.text('agv-b-y-hd', t); };
  var yDoc = function (a, k) {
    range(Y_SECT.length).forEach(function (j) {
      a.rm('agv-b-y-d' + j, 'agv-b-on agv-b-off');
      if (k < 0 || j > k) a.add('agv-b-y-d' + j, 'agv-b-off');
      else if (j === k) a.add('agv-b-y-d' + j, 'agv-b-on');
    });
  };
  var yFlow = function (a, on) { if (on) a.draw(Y_FW.join(' ')); else a.rm(Y_FW.join(' '), 'drawn'); };
  var yCard = function (a, html, t) { a.text('agv-b-y-card', html); tone(a, 'agv-b-y-card', t); };
  S.push({
    level: 'pro', id: 'gv-policy', title: 'ケース：会社の AI ポリシーを書く', pillar: 'ポリシー', file: 'ai-policy.md',
    tag: 'Kumo Logistics は、AI をめぐる混乱を<b>1 ページのポリシー</b>にまとめます。適用範囲、原則、緑/黄/赤の利用、役割、プロセスです。',
    code: yCode.join('\n'),
    html: svg(
      wire('agv-b-y-w0', 'M 440 102 L 461 102', {}) + wire('agv-b-y-w1', 'M 605 102 L 626 102', {}) +
      wire('agv-b-y-w2', 'M 700 134 L 700 166', {}) + wire('agv-b-y-w3', 'M 630 202 L 609 202', {}) + wire('agv-b-y-w4', 'M 465 202 L 444 202', {})) +
      I('agv-b-y-hd', 40, 10, '', { w: 600, cls: 'agv-b-strip purple hidden' }) +
      I('agv-b-y-doc', 30, 66, '<div class="agv-b-doch">Kumo Logistics · AI ポリシー<small>v1 · 草案 · 1 ページ</small></div>' +
        Y_SECT.map(function (t, k) { return '<div id="agv-b-y-d' + k + '" class="agv-b-drow agv-b-off">' + t + '</div>'; }).join(''), { w: 250, cls: 'agv-b-doc hidden' }) +
      I('agv-b-y-card', 300, 66, '', { w: 470, cls: 'card gray hidden' }) +
      fig('agv-b-y-mei', 330, 290, 'Mei', 'ポリシー担当', 'purple') +
      I('agv-b-y-bub', 420, 262, '「誰もが守れる<b>1 ページ</b>を書きましょう。」', { w: 330, cls: 'agv-b-bub agv-b-bl purple hidden' }) +
      Y_COLS.map(function (c, k) {
        return I('agv-b-y-ch' + k, Y_COLX[k], 66, c[0] + '<small>' + c[1] + ' · ' + Y_CNT[k] + ' 件</small>', { w: 150, cls: 'agv-b-colh ' + c[2] + ' hidden' }) +
          I('agv-b-y-cb' + k, Y_COLX[k], 106, '', { w: 150, h: 236, cls: 'agv-b-col ' + c[2] + ' hidden' });
      }).join('') +
      Y_UC.map(function (u, k) {
        return I('agv-b-y-u' + k, yUcPos[k].x, yUcPos[k].y, u[0], { w: 142, cls: 'agv-b-tag agv-b-sq agv-b-uc ' + Y_COLS[u[1]][2] + ' hidden' });
      }).join('') +
      I('agv-b-y-inbox', 300, 350, Y_UC.length + ' 件の利用例（従業員アンケートより）', { w: 470, cls: 'agv-b-inbox hidden' }) +
      Y_ROLES.map(function (r, k) { return fig('agv-b-y-r' + k, 330 + k * 112, 84, r[0], r[1], r[2]); }).join('') +
      Y_FLOW.map(function (f, k) { return I('agv-b-y-f' + k, f[3], f[4], '<b>' + f[0] + '</b><small>' + f[1] + '</small>', { w: 140, h: 64, cls: 'agv-b-box ' + f[2] + ' hidden' }); }).join('') +
      I('agv-b-y-tier', 300, 262, '<div class="hd">リスク区分 → レビューの深さ</div>' + li('<b>低</b>：責任者が短いフォームで自己チェック') +
        li('<b>中</b>：AI 委員会のレビュー') + li('<b>高</b>：委員会 + 法務 + 影響評価'), { w: 470, cls: 'card amber hidden' }) +
      Y_PLAN.map(function (p, k) { return I('agv-b-y-p' + k, 300 + k * 120, 70, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 110, h: 70, cls: 'agv-b-box ' + ['gray', 'amber', 'purple', 'green'][k] + ' hidden' }); }).join('') +
      moral('agv-b-y-moral', 'よい AI ポリシーは短く、具体的で、実際に使われる：具体例、責任者、プロセス'),
    steps: [
      { line: yAt('# Kumo Logistics', NOTICE), say: 'Kumo Logistics（架空）には AI ポリシーがありません。従業員アンケートでは、<b>' + Y_USE + '%</b> がすでに仕事で AI ツールを使い、<b>' + Y_UNSURE + '%</b> が何が許されているのかわからないと答えました。', run: function (a) {
        yHd(a, 'Kumo に AI ポリシーが必要な理由');
        yDoc(a, -1); yFlow(a, false); mood(a, 'agv-b-y-mei', null);
        a.move('agv-b-y-card', 300, 66);
        yCard(a, '<div class="hd">従業員アンケート <small>' + Y_SURVEY.staff + ' 人</small></div>' +
          kv('仕事で AI ツールを使っている', Y_SURVEY.use + ' / ' + Y_SURVEY.staff + ' = ' + Y_USE + '%', 'blue') + meter(Y_USE, 'blue') +
          kv('何が許されているかわからない', Y_SURVEY.unsure + ' / ' + Y_SURVEY.staff + ' = ' + Y_UNSURE + '%', 'amber') + meter(Y_UNSURE, 'amber') +
          kv('今四半期のヒヤリハット（公開ツールにクライアントのデータ）', Y_SURVEY.near, 'red'), 'gray');
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card agv-b-y-mei agv-b-y-bub');
      }, wait: 4400 },
      { line: yAt('# 1 · 目的', '- 全従業員'), say: '第 1 節は<b>適用範囲</b>：誰が対象で、どのツールが対象か。普段のソフトウェアに隠れた AI 機能も含みます。', run: function (a) {
        yHd(a, '第 1 節 · 目的と適用範囲');
        yDoc(a, 0); yFlow(a, false);
        a.move('agv-b-y-card', 300, 66);
        yCard(a, '<div class="hd">目的と適用範囲</div>' + li('<b>なぜ</b>：AI を安全かつ上手に使い、顧客と Kumo を守る') +
          li('<b>誰が</b>：全従業員、契約者、派遣・臨時の従業員') + li('<b>何を</b>：チャットアシスタント、他のソフトウェアの AI 機能、自社のモデル') +
          li('<b>どこで</b>：あらゆる業務タスクや業務データ、どの端末でも'), 'blue');
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card');
      }, wait: 4000 },
      { line: yAt('# 2 · 原則', '- 指名された責任者', '- 公平・透明'), say: '第 2 節は<b>原則</b>：数は少なく、具体的に。最も重要なのは、すべての AI 利用に指名された責任者が説明責任を負うことです。', run: function (a) {
        yHd(a, '第 2 節 · 原則');
        yDoc(a, 1); yFlow(a, false);
        a.move('agv-b-y-card', 300, 66);
        yCard(a, '<div class="hd">原則 <small>それぞれに「つまり…」を添える</small></div>' +
          li('<b>説明責任</b>：指名された責任者が、すべての AI 利用とその出力を担う') + li('<b>公平</b>：AI が人に影響するときは、不公平な結果がないかテストする') +
          li('<b>透明</b>：顧客が AI とやりとりしているときは伝える') + li('<b>安全とプライバシー</b>：業務データには承認済みツールだけを使う') +
          li('<b>確認</b>：重要な出力は使う前に人が確認する'), 'purple');
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card');
      }, wait: 4200 },
      { line: yAt('# 3 · 緑', '- 緑：', '- 黄：', '- 赤：クライアント', '- 赤：AI だけで'), say: '第 3 節は従業員がいちばんよく読む部分です。<b>緑・黄・赤</b>の利用を実例で示します。内訳は ' + Y_CNT[0] + ' 件が緑、 ' + Y_CNT[1] + ' 件が黄、 ' + Y_CNT[2] + ' 件が赤です。', run: function (a) {
        yHd(a, '第 3 節 · 緑 / 黄 / 赤と実例');
        yDoc(a, 2); yFlow(a, false);
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-inbox ' + ids('agv-b-y-ch', 3).join(' ') + ' ' + ids('agv-b-y-cb', 3).join(' '));
        Y_UC.forEach(function (u, k) { a.later(250 + k * 280, function () { a.spawn('agv-b-y-u' + k, 'agv-b-y-inbox'); }); });
      }, wait: 4800 },
      { line: yAt('# 4 · 役割', '- AI 利用ごとに責任者'), say: '第 4 節は<b>役割</b>：AI 利用ごとの責任者（ここでは業務担当の Yui）と、レビューと例外を扱う小さな AI 委員会です。', run: function (a) {
        yHd(a, '第 4 節 · 役割');
        yDoc(a, 3); yFlow(a, false);
        yCard(a, '<div class="hd">誰が決めるか</div>' + li('<b>責任者</b>：AI 利用ごとに指名された 1 人。その利用に責任を持つ') +
          li('<b>AI 委員会</b>：ポリシー、法務、セキュリティ。毎月開催') + li('委員会は黄の利用をレビューし、例外を判断する'), 'green');
        a.move('agv-b-y-card', 300, 214);
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card ' + ids('agv-b-y-r', 4).join(' '));
      }, wait: 4200 },
      { line: yAt('# 5 · プロセス', '- 登録', '- リスク区分'), say: '第 5 節は<b>プロセス</b>：まず利用を AI 台帳に登録します。その<b>リスク区分</b>で、レビューの深さが決まります。', run: function (a) {
        yHd(a, '第 5 節 · アイデアから承認済みの利用まで');
        yDoc(a, 4); yFlow(a, true);
        a.move('agv-b-y-card', 300, 66);
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-tier ' + ids('agv-b-y-f', 6).join(' '));
      }, wait: 4400 },
      { line: yAt('# 6 · インシデント', '- 報告', '- 例外：'), say: '第 6 節：何が<b>AI インシデント</b>にあたるか、1 営業日以内に報告すること（Kumo 独自のルール）、そして<b>例外</b>の申請方法です。', run: function (a) {
        yHd(a, '第 6 節 · インシデントと例外');
        yDoc(a, 5); yFlow(a, false);
        a.move('agv-b-y-card', 300, 66);
        yCard(a, '<div class="hd">インシデント</div>' + li('誤った、または有害な AI の出力が顧客に届いた') + li('業務データが未承認のツールに入力された') +
          li('AI 委員会へ<b>1 営業日以内に報告</b>。報告した人を責めない') +
          '<div class="hd" style="margin-top:10px">例外</div>' + li('書面で：何を、なぜ、リスク、責任者、<b>終了日</b>。委員会が承認する'), 'red');
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card');
      }, wait: 4400 },
      { line: yAt('# 7 · 研修', '- 全員に年 1 回', '- ポリシーを', '# 書き方'), say: '第 7 節：短い<b>研修</b>と年 1 回の<b>見直し</b>。そのあと、実際に使うチームの意見を取り入れながら 4 週間で公開します。', run: function (a) {
        yHd(a, '第 7 節 · 研修、見直し、そして公開');
        yDoc(a, 6); yFlow(a, false);
        a.move('agv-b-y-card', 300, 166);
        yCard(a, '<div class="hd">使えるものにする</div>' + li('1 ページ、平易な言葉、 ' + Y_UC.length + ' 件の実例') + li('AI 台帳の登録フォームへのリンク') +
          li('全員に年 1 回、30 分の研修') + li('12 か月ごとに見直す。法律やツールが変われば、それより早く'), 'green');
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card ' + ids('agv-b-y-p', 4).join(' '));
      }, wait: 4400 },
      { say: '短い 7 つの節、実例、指名された責任者、誰もが従えるプロセス。棚にしまわれるのではなく、<b>実際に使われる</b>ポリシーです。', run: function (a) {
        yHd(a, 'Kumo の AI ポリシー v1 · 承認待ち');
        yDoc(a, Y_SECT.length); yFlow(a, false); mood(a, 'agv-b-y-mei', 'hap');
        a.move('agv-b-y-card', 300, 66);
        yCard(a, '<div class="hd">前と後</div>' + li('変更前： ' + Y_UNSURE + '% が何が許されているかわからない', 'no') + li('変更後：1 ページに ' + Y_UC.length + ' 件の例', 'ok') +
          li('すべての AI 利用に責任者と台帳の記入がある', 'ok') + li('法的助言ではない：最終文面は法務がレビューする', 'part'), 'purple');
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card agv-b-y-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Case: assessing an AI vendor ======================= */
  var vCode = [
    '# ケース：Sakura Travel がボットのベンダーを選ぶ',
    NOTICE,
    '（デューデリジェンス。価格交渉ではない）',
    '',
    '# 問うべき質問',
    '- データ利用：自社データで学習するか？',
    '- セキュリティ：認証、アクセス、ログ',
    '- 所在地：データはどこで保存・利用されるか？',
    '- 透明性：モデルカード、テスト結果',
    '- インシデント：どれだけ早く知らせてくれるか？',
    '- 解約：データを返してもらい、その後削除できるか？',
    '',
    '# 採点。ただしゲートを先に',
    '- 加重スコア：全基準で計算',
    '- 必須条件の不合格 = 不採用（スコアに関係なく）',
    '',
    '# 契約に書き込む',
    '- 同意なしに自社データで学習しない',
    '- インシデント通知の期限',
    '- 監査またはエビデンス提出の権利',
    '- 削除と返却（解約時）',
    '- モデル変更前の通知'
  ];
  var vAt = finder(vCode);
  /* criteria: [label, weight, must-have minimum score (0 = none)]; scores are 0–5 */
  var V_CRIT = [['データ利用', 25, 3], ['セキュリティ', 20, 3], ['所在地', 15, 0], ['透明性', 15, 0], ['インシデント', 10, 0], ['解約', 10, 0], ['コスト', 5, 0]];
  var V_VEND = [
    { n: 'ChatNova', t: 'blue', pitch: '洗練されたデモ、すぐに導入可能、大規模モデル', s: [1, 5, 5, 5, 5, 5, 5],
      ans: ['チャットは標準で自社モデルの改善に使われる。オプトアウトは最上位プランのみ', '独立機関によるセキュリティ認証、SSO、アクセスログ', '日本国内で保存・処理',
        '完全なモデルカード、テスト結果、既知の限界', '24 時間以内に顧客へ通知', '30 日以内にエクスポート + 削除証明', '最安値'] },
    { n: 'HelpLoop', t: 'purple', pitch: '小規模ベンダー、プライバシー重視を打ち出す', s: [5, 4, 4, 3, 3, 4, 2],
      ans: ['顧客データで学習することは一切ない（標準契約に明記）', '独立機関によるセキュリティ認証、アクセスログ。SSO は今後対応', '日本リージョン。海外のサポート担当者がチケットを見る場合がある',
        '簡単なファクトシート。詳細なテストレポートは要請に応じて', '「不当な遅滞なく」。具体的な期限はない', 'エクスポート、60 日以内に削除', '最高値'] }
  ];
  var vTotal = function (v) { return V_CRIT.reduce(function (s, c, k) { return s + c[1] * v.s[k]; }, 0) / 5; };
  var vFails = function (v) { return V_CRIT.filter(function (c, k) { return c[2] && v.s[k] < c[2]; }).length; };
  var V_TOT = V_VEND.map(vTotal), V_FAIL = V_VEND.map(vFails);
  if (V_CRIT.reduce(function (s, c) { return s + c[1]; }, 0) !== 100 || V_TOT[0] !== 80 || V_TOT[1] !== 78 || V_FAIL[0] !== 1 || V_FAIL[1] !== 0) throw new Error('gv-vendor: score data');
  var scTone = function (s) { return s >= 4 ? 'green' : s >= 3 ? 'amber' : 'red'; };
  var vCard = function (v, n) {
    return '<div class="hd">' + v.n + '</div>' + range(n).map(function (k) {
      return '<div class="agv-b-li agv-b-ans"><span><b>' + V_CRIT[k][0] + '</b> · ' + v.ans[k] + '</span><i class="agv-b-sc ' + scTone(v.s[k]) + '">' + v.s[k] + '/5</i></div>';
    }).join('');
  };
  var vTable = '<div class="hd">加重スコア <small>スコア 0–5 × 重み、合計 100 点満点</small></div><table class="agv-b-tbl"><tr><th>基準</th><th class="agv-b-n">重み</th><th class="agv-b-n">必須条件</th>' +
    V_VEND.map(function (v, j) { return '<th class="agv-b-n agv-b-colx' + (j === 0 ? ' agv-b-cn' : '') + '">' + v.n + '</th>'; }).join('') + '</tr>' +
    V_CRIT.map(function (c, k) {
      return '<tr><td>' + c[0] + '</td><td class="agv-b-n">' + c[1] + '</td><td class="agv-b-n">' + (c[2] ? '<span class="agv-b-must">≥ ' + c[2] + '</span>' : '—') + '</td>' +
        V_VEND.map(function (v, j) { return '<td class="agv-b-n agv-b-colx' + (j === 0 ? ' agv-b-cn' : '') + (c[2] && v.s[k] < c[2] ? ' agv-b-bad' : '') + '">' + v.s[k] + '</td>'; }).join('') + '</tr>';
    }).join('') +
    '<tr class="agv-b-tot"><td>合計</td><td class="agv-b-n">100</td><td></td>' + V_VEND.map(function (v, j) { return '<td class="agv-b-n agv-b-colx' + (j === 0 ? ' agv-b-cn' : '') + '">' + V_TOT[j] + '</td>'; }).join('') + '</tr></table>';
  var V_ALL = ['agv-b-v-hd', 'agv-b-v-c0', 'agv-b-v-c1', 'agv-b-v-nao', 'agv-b-v-pri', 'agv-b-v-q', 'agv-b-v-tbl', 'agv-b-v-stamp', 'agv-b-v-verd', 'agv-b-v-ctr', 'agv-b-v-moral'];
  var vHd = function (a, t) { a.text('agv-b-v-hd', t); };
  var vShow = function (a, n) { V_VEND.forEach(function (v, j) { a.text('agv-b-v-c' + j, n ? vCard(v, n) : '<div class="hd">' + v.n + '</div><div class="agv-b-p">' + v.pitch + '</div>'); }); };
  var vGate = function (a, on) { if (on) a.add('agv-b-v-tbl', 'agv-b-gate'); else a.rm('agv-b-v-tbl', 'agv-b-gate'); };
  var vVerd = function (a, k) {
    a.text('agv-b-v-verd', k ? '<b>HelpLoop</b> を条件つきで選定：詳細なテストレポート + 24 時間以内のインシデント通知を契約に明記'
      : '最高スコア：<b>ChatNova ' + V_TOT[0] + '</b>、HelpLoop は ' + V_TOT[1] + ' ですが、まずゲートを確認');
    tone(a, 'agv-b-v-verd', k ? 'green' : 'amber');
  };
  S.push({
    level: 'pro', id: 'gv-vendor', title: 'ケース：AI ベンダーを評価する', pillar: 'ベンダー', file: 'vendor-review.md',
    tag: 'Sakura Travel が 2 社のサポートボットのベンダーを比較します。適切な質問をし、<b>採点</b>し、<b>必須条件</b>をスコアより優先させます。',
    code: vCode.join('\n'),
    html: I('agv-b-v-hd', 40, 10, '', { w: 600, cls: 'agv-b-strip blue hidden' }) +
      I('agv-b-v-c0', 30, 66, '', { w: 360, cls: 'card blue hidden' }) +
      I('agv-b-v-c1', 410, 66, '', { w: 360, cls: 'card purple hidden' }) +
      fig('agv-b-v-nao', 250, 250, 'Nao', 'カスタマーサービス責任者', 'green') +
      fig('agv-b-v-pri', 486, 250, 'Priya', 'プライバシーとセキュリティ', 'amber') +
      I('agv-b-v-q', 160, 180, V_CRIT.length + ' 基準 · 必須条件 2 つ · 両社に同じ質問', { w: 480, cls: 'agv-b-tag gray hidden' }) +
      I('agv-b-v-tbl', 110, 58, vTable, { w: 580, cls: 'card gray hidden' }) +
      I('agv-b-v-stamp', 470, 196, '必須条件 不合格', { w: 160, cls: 'agv-b-stamp hidden' }) +
      I('agv-b-v-verd', 70, 350, '', { w: 660, cls: 'agv-b-tag agv-b-sq amber hidden' }) +
      I('agv-b-v-ctr', 110, 66, '<div class="hd">HelpLoop との契約条項</div>' +
        li('書面による同意なしに Sakura Travel のデータで学習しない', 'ok') + li('インシデントは 24 時間以内に報告', 'ok') +
        li('エビデンスの権利：テストレポート、監査サマリーを要請に応じて提出', 'ok') + li('解約時：データを返却し、その後削除し、証明を出す', 'ok') +
        li('品質に影響するモデル変更の前に通知', 'ok') + '<div class="agv-b-note">最終的な文言は法務と調達部門が責任を持ちます。</div>', { w: 480, cls: 'card green hidden' }) +
      moral('agv-b-v-moral', 'スコアは比較のため、ゲートは守るため：必須条件の不合格は高スコアに勝る'),
    steps: [
      { line: vAt('# ケース：Sakura', NOTICE, '（デューデリジェンス'), say: 'Sakura Travel（架空）はサポートボットを導入したいと考えています。Nao は早く欲しい、Priya は安全を確かめなければなりません。ベンダーは 2 社、両社に<b>同じ質問</b>をします。', run: function (a) {
        vHd(a, 'ベンダー 2 社、チェックリストは 1 つ');
        vShow(a, 0); vGate(a, false);
        a.move('agv-b-v-c0', 30, 66); a.move('agv-b-v-c1', 410, 66);
        a.move('agv-b-v-pri', 486, 250); mood(a, 'agv-b-v-pri', null);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-c0 agv-b-v-c1 agv-b-v-nao agv-b-v-pri agv-b-v-q');
      }, wait: 4000 },
      { line: vAt('# 問うべき質問', '- データ利用'), say: '最初で最も重要な問い：<b>自社のデータはどうなるのか？</b> ChatNova は標準で顧客のチャットを学習に使います。HelpLoop は一切使いません。', run: function (a) {
        vHd(a, 'データ利用 · 顧客のチャットで学習するか？');
        vShow(a, 1); vGate(a, false);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-c0 agv-b-v-c1');
      }, wait: 4200 },
      { line: vAt('- セキュリティ', '- 所在地'), say: '<b>セキュリティ</b>と<b>所在地</b>：両社とも独立機関のセキュリティ認証を持っています。データはどこに保存され、誰がどこから見られるのでしょうか？', run: function (a) {
        vHd(a, 'セキュリティと所在地');
        vShow(a, 3); vGate(a, false);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-c0 agv-b-v-c1');
      }, wait: 4200 },
      { line: vAt('- 透明性'), say: '<b>透明性</b>：モデルカードと、自社と似たタスクでのテスト結果を求めます。HelpLoop には今のところ簡単なファクトシートしかありません。', run: function (a) {
        vHd(a, '透明性 · モデルの振る舞いを示せるか？');
        vShow(a, 4); vGate(a, false);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-c0 agv-b-v-c1');
      }, wait: 4000 },
      { line: vAt('- インシデント', '- 解約'), say: '<b>インシデント</b>と<b>解約</b>：どれだけ早く知らせてくれるか。データを持って離れられるか、そして削除の証明はもらえるか？', run: function (a) {
        vHd(a, 'インシデントと解約');
        vShow(a, 6); vGate(a, false);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-c0 agv-b-v-c1');
      }, wait: 4200 },
      { line: vAt('# 採点。ただしゲート', '- 加重スコア'), say: '100 点満点の加重スコア：<b>ChatNova ' + V_TOT[0] + '</b>、HelpLoop ' + V_TOT[1] + '。点数だけなら ChatNova の勝ち…', run: function (a) {
        vHd(a, '回答を採点する');
        vGate(a, false); vVerd(a, 0);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-tbl agv-b-v-verd');
      }, wait: 4400 },
      { line: vAt('- 必須条件の不合格'), say: '…しかし、データ利用は<b>必須条件</b>（3 以上）です。ChatNova は 1 点なので、合計点に関係なく脱落です。HelpLoop が条件つきで進みます。', run: function (a) {
        vHd(a, 'ゲートが先：必須条件はスコアより優先');
        vVerd(a, 0);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-tbl agv-b-v-verd');
        a.later(500, function () { vGate(a, true); a.show('agv-b-v-stamp'); vVerd(a, 1); });
      }, wait: 4600 },
      { line: vAt('# 契約に書き込む', '- 同意なしに', '- インシデント通知', '- 監査または', '- 削除', '- モデル変更前'), say: '営業トークでの約束だけでは不十分です。重要な回答は<b>契約に</b>書き込み、HelpLoop の足りない点もそこで埋めます。', run: function (a) {
        vHd(a, '契約に書き込む');
        vGate(a, true); mood(a, 'agv-b-v-pri', 'hap');
        a.move('agv-b-v-pri', 650, 250);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-ctr agv-b-v-pri');
      }, wait: 4400 },
      { say: 'スコアは比較のため、<b>ゲートは守るため</b>：必須条件を 1 つでも満たさなければ、高スコアより優先されます。', run: function (a) {
        vHd(a, '決定：HelpLoop、契約条件つき');
        vGate(a, true); vVerd(a, 1); mood(a, 'agv-b-v-pri', 'hap');
        a.move('agv-b-v-pri', 650, 250);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-ctr agv-b-v-pri agv-b-v-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Case: getting ready for an audit ======================= */
  var aCode = [
    '# ケース：Hoshi Insurance が監査に備える',
    NOTICE,
    '（エビデンスの準備。バイアス監査ではない）',
    '',
    '# 1 · 監査を知る',
    '- 誰が、何に照らして、どの範囲を、いつ監査するか',
    '# 2 · エビデンスを集める',
    '- ポリシー、AI 台帳、リスク登録簿',
    '- 影響評価、モデルカード',
    '- テスト結果、モニタリングログ',
    '- 研修記録、インシデントログ',
    '# 3 · 追跡：1 つのシステムを端から端まで',
    '- どのつながりにも記録がある',
    '# 4 · ギャップ分析',
    '- 各管理策：エビデンスあり/一部/なし',
    '# 5 · 是正計画',
    '- 責任者と期日をギャップごとに決める',
    '- プロセスを直す（書類だけでなく）',
    '# 6 · 監査当日',
    '- 窓口は 1 人。聞かれたことに答える',
    '- 本物の記録を見せる。日付をさかのぼらない',
    '# 7 · 監査の後',
    '- 指摘事項 → 是正処置 → フォローアップ'
  ];
  var aAt = finder(aCode);
  var A_BIND = [['AI ポリシー', 'purple'], ['AI 台帳', 'blue'], ['リスク登録簿', 'amber'], ['影響評価', 'red'], ['モデルカード', 'blue'], ['テスト結果', 'green'], ['モニタリングログ', 'amber'], ['研修 + インシデント', 'purple']];
  /* controls: [name, status before, status after fix plan] · E evidenced, P partial, M missing */
  var A_CTL = [
    ['AI ポリシーの承認', 'E', 'E'], ['AI 台帳が最新', 'E', 'E'], ['リスク登録簿', 'E', 'E'], ['影響評価', 'P', 'E'],
    ['モデルカード', 'P', 'E'], ['リリース前テスト', 'E', 'E'], ['変更承認', 'E', 'E'], ['モニタリングのレビュー', 'M', 'E'],
    ['サプライヤーのレビュー', 'P', 'P'], ['インシデントログ', 'E', 'E'], ['従業員研修', 'E', 'E'], ['マネジメントレビュー', 'M', 'E']
  ];
  var A_ST = { E: ['証跡あり', 'green'], P: ['一部', 'amber'], M: ['なし', 'red'] };
  var aCount = function (col) { var c = { E: 0, P: 0, M: 0 }; A_CTL.forEach(function (r) { c[r[col]]++; }); return c; };
  var aReady = function (c) { return Math.round(100 * (c.E + 0.5 * c.P) / A_CTL.length); };
  var A_C1 = aCount(1), A_C2 = aCount(2), A_R1 = aReady(A_C1), A_R2 = aReady(A_C2);
  if (A_C1.E !== 7 || A_C1.P !== 3 || A_C1.M !== 2 || A_R1 !== 71 || A_C2.E !== 11 || A_C2.P !== 1 || A_R2 !== 96) throw new Error('gv-audit: control data');
  var A_FIX = A_CTL.map(function (r, k) { return k; }).filter(function (k) { return A_CTL[k][1] !== 'E'; });
  var A_OWN = { 3: ['Kai', '第 2 週', 'リリースチェックリストにテンプレート + 承認ステップ'], 4: ['Rina', '第 3 週', 'モデルカードなしではリリースしない'],
    7: ['Rina', '第 1 週', 'アラートを毎週レビューし、記録する'], 8: ['Ota', '第 6 週', '調達に年次のベンダーチェックを組み込む'], 11: ['Jun', '第 4 週', '初回の四半期レビュー会議、議事録あり'] };
  if (A_FIX.length !== 5 || A_FIX.some(function (k) { return !A_OWN[k]; })) throw new Error('gv-audit: fix plan data');
  var A_TRACE = [['AI ポリシー', 'v2、承認済み', 'E'], ['台帳の記入', '責任者：Rina', 'E'], ['リスク登録簿', 'リスク 4 件、評価済み', 'E'],
    ['影響評価', '草案、未署名', 'P'], ['モデルカード', 'v4.2', 'E'], ['モニタリングログ', 'レビュー記録なし', 'M']];
  var A_TPOS = [[40, 76], [300, 76], [560, 76], [560, 196], [300, 196], [40, 196]];
  var A_TW = ['agv-b-a-w0', 'agv-b-a-w1', 'agv-b-a-w2', 'agv-b-a-w3', 'agv-b-a-w4'];
  var A_GRID = ids('agv-b-a-g', A_CTL.length).join(' ');
  var A_ALL = ['agv-b-a-hd', 'agv-b-a-scope', 'agv-b-a-cd', 'agv-b-a-kai', 'agv-b-a-ask', 'agv-b-a-ttag', 'agv-b-a-leg', 'agv-b-a-ready', 'agv-b-a-plan',
    'agv-b-a-rules', 'agv-b-a-dana', 'agv-b-a-bd', 'agv-b-a-bk', 'agv-b-a-find', 'agv-b-a-ca', 'agv-b-a-q3', 'agv-b-a-loop', 'agv-b-a-moral']
    .concat(ids('agv-b-a-b', A_BIND.length), ids('agv-b-a-t', A_TRACE.length), ids('agv-b-a-g', A_CTL.length));
  var aHd = function (a, t) { a.text('agv-b-a-hd', t); };
  var aGrid = function (a, col) {
    A_CTL.forEach(function (r, k) { var st = A_ST[r[col]]; a.text('agv-b-a-g' + k, '<small>' + st[0] + '</small>' + r[0]); tone(a, 'agv-b-a-g' + k, st[1]); });
  };
  var aTrace = function (a, on) { if (on) a.draw(A_TW.join(' ')); else a.rm(A_TW.join(' '), 'drawn'); };
  var aReadyCard = function (a, c, r) {
    a.text('agv-b-a-ready', '<div class="hd">準備度 <small>一部は半分として数える</small></div>' +
      kv('証跡あり ' + c.E + ' · 一部 ' + c.P + ' · なし ' + c.M, '(' + c.E + ' + 0.5 × ' + c.P + ') / ' + A_CTL.length + ' = ' + r + '%', r >= 90 ? 'green' : 'amber') +
      meter(r, r >= 90 ? 'green' : 'amber'));
  };
  S.push({
    level: 'pro', id: 'gv-audit', title: 'ケース：監査に備える', pillar: '保証', file: 'audit-ready.md',
    tag: 'Hoshi Insurance は AI 監査まで 8 週間です。エビデンスを集め、1 つのシステムを追跡し、<b>ギャップ</b>を埋め、監査当日を落ち着いて迎えます。',
    code: aCode.join('\n'),
    html: svg(
      wire('agv-b-a-w0', 'M 240 107 L 296 107', {}) + wire('agv-b-a-w1', 'M 500 107 L 556 107', {}) + wire('agv-b-a-w2', 'M 660 138 L 660 192', {}) +
      wire('agv-b-a-w3', 'M 560 227 L 504 227', {}) + wire('agv-b-a-w4', 'M 300 227 L 244 227', {})) +
      I('agv-b-a-hd', 40, 10, '', { w: 600, cls: 'agv-b-strip green hidden' }) +
      I('agv-b-a-scope', 40, 66, '<div class="hd">監査</div>' +
        '<div class="field"><i>誰が</i><b>外部の認証機関</b></div>' + '<div class="field"><i>基準</i><b>ISO/IEC 42001</b></div>' +
        '<div class="field"><i>範囲</i><b>保険金請求トリアージモデル · 顧客向けチャットボット</b></div>' + '<div class="field"><i>時期</i><b>今日から 8 週間後</b></div>', { w: 460, cls: 'card green hidden' }) +
      I('agv-b-a-cd', 540, 80, '<div class="agv-b-cap">残り時間</div><div class="agv-b-big">8 週</div>', { w: 150, cls: 'card amber hidden', style: 'text-align:center' }) +
      fig('agv-b-a-kai', 584, 250, 'Kai', 'AI ガバナンス責任者', 'green') +
      I('agv-b-a-ask', 40, 270, '<div class="agv-b-p">Kai の最初の質問：<b>どの規格か</b>、<b>どのシステムか</b>、<b>どの日程か</b>、そして誰がインタビューを受けるのか？</div>', { w: 460, cls: 'agv-b-tag agv-b-sq gray hidden' }) +
      A_BIND.map(function (b, k) { return I('agv-b-a-b' + k, 36 + k * 93, 80, b[0], { w: 84, h: 110, cls: 'agv-b-binder ' + b[1] + ' hidden' }); }).join('') +
      I('agv-b-a-q3', 130, 230, '<div class="agv-b-p">すべての記録について：<b>どこにあるか</b>、<b>誰が持っているか</b>、<b>最新か</b>？ 後から作った記録はエビデンスになりません。</div>', { w: 540, cls: 'agv-b-tag agv-b-sq blue hidden' }) +
      A_TRACE.map(function (t, k) { var st = A_ST[t[2]]; return I('agv-b-a-t' + k, A_TPOS[k][0], A_TPOS[k][1], '<b>' + t[0] + '</b><small>' + t[1] + '</small>', { w: 200, h: 62, cls: 'agv-b-box ' + st[1] + ' hidden' }); }).join('') +
      I('agv-b-a-ttag', 130, 300, '保険金請求トリアージモデル： ' + A_TRACE.filter(function (t) { return t[2] === 'E'; }).length + ' / ' + A_TRACE.length + ' のリンクで証跡が完全', { w: 540, cls: 'agv-b-tag amber hidden' }) +
      A_CTL.map(function (r, k) { return I('agv-b-a-g' + k, 40 + (k % 4) * 184, 66 + Math.floor(k / 4) * 62, '', { w: 172, h: 52, cls: 'agv-b-tile gray hidden' }); }).join('') +
      I('agv-b-a-leg', 40, 256, '<span class="chip green">エビデンスあり：記録があり、最新</span><span class="chip amber">一部：あるが不完全</span><span class="chip red">なし</span>', { w: 720, cls: 'agv-b-row hidden' }) +
      I('agv-b-a-ready', 130, 296, '', { w: 540, cls: 'card gray hidden' }) +
      I('agv-b-a-plan', 40, 62, '<div class="hd">是正計画 <small>責任者 · 週 · プロセスの変更</small></div><table class="agv-b-tbl"><tr><th>ギャップ</th><th>責任者</th><th>時期</th><th>プロセスの是正</th></tr>' +
        A_FIX.map(function (k) { var o = A_OWN[k]; return '<tr><td>' + A_CTL[k][0] + '</td><td>' + o[0] + '</td><td>' + o[1] + '</td><td>' + o[2] + '</td></tr>'; }).join('') + '</table>', { w: 720, cls: 'card blue hidden' }) +
      I('agv-b-a-rules', 130, 52, '<div class="hd">監査当日のルール</div>' + li('窓口は 1 人（Kai）。部屋、人、記録を手配する') + li('聞かれたことに答える。「確認して後でお答えします」で構わない') +
        li('本物の記録を見せる。監査のために記録を作成したり、日付をさかのぼったりしない'), { w: 540, cls: 'card purple hidden' }) +
      fig('agv-b-a-dana', 664, 286, 'Dana', '審査員', 'gray') +
      I('agv-b-a-bd', 410, 214, '「モデル変更がどう承認されるか見せてください。」', { w: 340, cls: 'agv-b-bub agv-b-br gray hidden' }) +
      I('agv-b-a-bk', 50, 214, '「v4.2 の変更記録です。テスト、承認者、日付があります。」', { w: 340, cls: 'agv-b-bub agv-b-bl green hidden' }) +
      I('agv-b-a-find', 30, 66, '<div class="hd">指摘事項 <small>軽微な不適合</small></div>' + li('サプライヤーのレビュー：AI ベンダー 3 社中 2 社のみ実施', 'no') +
        '<div class="agv-b-note">範囲内のそれ以外はすべてエビデンスがありました。</div>', { w: 360, cls: 'card red hidden' }) +
      I('agv-b-a-ca', 410, 66, '<div class="hd">是正処置</div>' + li('<b>原因</b>：年次ベンダーチェックのきっかけがなかった') + li('<b>是正</b>：調達カレンダーにチェックを追加') +
        li('<b>責任者</b>：Ota · 期限は監査人と合意') + li('<b>証拠</b>：フォローアップ時に 3 社目のレビューを提出'), { w: 360, cls: 'card green hidden' }) +
      I('agv-b-a-loop', 100, 300, '指摘事項 → 根本原因 → 是正処置 → エビデンス → フォローアップ', { w: 600, cls: 'agv-b-tag gray hidden' }) +
      moral('agv-b-a-moral', '監査への備えは習慣：前の週ではなく、仕事をしながらエビデンスを残す'),
    steps: [
      { line: aAt('# ケース：Hoshi', NOTICE, '（エビデンスの準備', '# 1 · 監査', '- 誰が'), say: 'Hoshi Insurance（架空）は <b>8 週間後</b>に AI 監査を受けます。最初のステップ：誰が、何に照らして、どのシステムを、いつ監査するのかを正確に把握します。', run: function (a) {
        aHd(a, '準備の前に監査を知る');
        aTrace(a, false); mood(a, 'agv-b-a-kai', null);
        a.move('agv-b-a-kai', 584, 250);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-scope agv-b-a-cd agv-b-a-kai agv-b-a-ask');
      }, wait: 4200 },
      { line: aAt('# 2 · エビデンス', '- ポリシー、AI 台帳', '- 影響評価', '- テスト結果', '- 研修記録'), say: '<b>エビデンス</b>を 1 か所に集めます：ポリシー、台帳、リスク登録簿、評価、モデルカード、テスト、ログ、研修、インシデント。', run: function (a) {
        aHd(a, 'エビデンスを 1 か所に集める');
        aTrace(a, false);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-q3');
        A_BIND.forEach(function (b, k) { a.later(200 + k * 220, function () { a.show('agv-b-a-b' + k); a.flash('agv-b-a-b' + k); }); });
      }, wait: 4200 },
      { line: aAt('# 3 · 追跡', '- どのつながりにも'), say: '監査人はよく<b>1 つのシステムを端から端まで追跡</b>します。保険金請求モデルでは、影響評価が未署名で、モニタリングログにレビューの記録がありません。', run: function (a) {
        aHd(a, '1 つのシステムを追跡：保険金請求トリアージモデル');
        aTrace(a, true);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-ttag ' + ids('agv-b-a-t', A_TRACE.length).join(' '));
      }, wait: 4400 },
      { line: aAt('# 4 · ギャップ', '- 各管理策'), say: '<b>ギャップ分析</b>：すべての管理策を、エビデンスあり・一部・なしに分類します。 ' + A_C1.E + ' 件がエビデンスあり、 ' + A_C1.P + ' 件が一部、 ' + A_C1.M + ' 件がなしです。', run: function (a) {
        aHd(a, 'ギャップ分析 · ' + A_CTL.length + ' 項目の管理策');
        aTrace(a, false); aGrid(a, 1);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-leg ' + A_GRID);
      }, wait: 4200 },
      { line: aAt('- 各管理策'), say: '経営陣に示す正直な数字を 1 つ：一部を半分として数えると、準備度は <b>' + A_R1 + '%</b> です。まだ準備はできていませんが、ギャップはもうわかっています。', run: function (a) {
        aHd(a, 'どこまで準備できているか？');
        aTrace(a, false); aGrid(a, 1); aReadyCard(a, A_C1, A_R1); tone(a, 'agv-b-a-ready', 'amber');
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-ready ' + A_GRID);
      }, wait: 4200 },
      { line: aAt('# 5 · 是正', '- 責任者', '- プロセスを直す'), say: '<b>是正計画</b>：ギャップごとに責任者と実施週を決め、<b>プロセス</b>を変えて、監査の後も記録が残り続けるようにします。', run: function (a) {
        aHd(a, '是正計画 · ' + A_FIX.length + ' 件のギャップ');
        aTrace(a, false); aGrid(a, 2); aReadyCard(a, A_C2, A_R2); tone(a, 'agv-b-a-ready', 'green');
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-plan agv-b-a-ready');
      }, wait: 4600 },
      { line: aAt('# 6 · 監査当日', '- 窓口は 1 人', '- 本物の記録'), say: '監査当日：窓口は 1 人、聞かれたことに答え、<b>本物の記録を見せる</b>。監査人が変更承認を求め、Kai はそれを示せます。', run: function (a) {
        aHd(a, '監査当日');
        aTrace(a, false); mood(a, 'agv-b-a-kai', 'hap');
        a.move('agv-b-a-kai', 120, 286);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-rules agv-b-a-kai agv-b-a-dana agv-b-a-bd agv-b-a-bk');
      }, wait: 4600 },
      { line: aAt('# 7 · 監査の後', '- 指摘事項'), say: '<b>軽微な指摘事項</b>が 1 件：サプライヤーのレビューがまだ一部でした。原因を直し、期限を合意し、フォローアップでエビデンスを提出します。', run: function (a) {
        aHd(a, '棚卸し後');
        aTrace(a, false);
        a.move('agv-b-a-kai', 584, 250);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-find agv-b-a-ca agv-b-a-loop');
      }, wait: 4400 },
      { say: '準備度が ' + A_R1 + '% → ' + A_R2 + '% に上がったのは、書類だけでなく<b>プロセス</b>を変えたからです。仕事をしながらエビデンスを残しましょう。', run: function (a) {
        aHd(a, '' + A_R1 + '% → ' + A_R2 + '% の準備度');
        aTrace(a, false); aGrid(a, 2);
        a.move('agv-b-a-kai', 584, 250);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-leg agv-b-a-moral ' + A_GRID);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gv-policy': {
      facts: [
        ['ステータス', '一般的な教育目的の情報であり、法的助言ではありません。最終的なポリシーは法務にレビューしてもらう'],
        ['ポリシー・標準・ガイドの違い', 'ポリシーは何をすべきか、誰が責任を持つかを定める。標準やガイドが詳しいやり方を示す'],
        ['信号色による利用区分', 'ほとんどの従業員が実際に読んで覚えているのは、緑 / 黄 / 赤の具体例'],
        ['説明責任', 'すべての AI 利用に指名された責任者がいる。AI 委員会（または同様の組織）がリスクの高い利用と例外をレビューする'],
        ['リンク', 'ポリシーから AI 台帳、レビュープロセス、プライバシー規則、インシデント対応プロセスを参照する']
      ],
      pitfalls: [
        '具体例も責任者もない、価値観の長いリスト。',
        'AI を全面禁止する。人はそれでも使い、何の管理もなくなる。',
        'それに従うチーム抜きでポリシーを書く。',
        'すでに購入しているソフトウェアに含まれる AI 機能を忘れる。',
        '見直し日がなく、1 年以内に古くなる。'
      ],
      uses: [
        '中堅企業の最初の 1 ページ AI ポリシー。',
        '新しい種類のツール（例えば AI エージェント）が登場したときのポリシー更新。',
        '赤のリストをツールの設定に落とし込む。例えば、業務端末で未承認の AI サイトをブロックする。'
      ],
      interview: [
        { q: '会社で最初の AI ポリシーには何を盛り込みますか？', a: '目的と適用範囲、少数の具体的な原則、緑/黄/赤の具体例、役割（責任者とレビューグループ）、プロセス（台帳、リスク区分、レビュー）、インシデントと例外、研修と見直しの日程です。これを 1 ページ程度にまとめます。' },
        { q: '実際に守ってもらうにはどうしますか？', a: '短く具体的にし、実例を示し、プロセスを簡単にし、十分に使える承認済みツールを用意し、研修を行い、リーダー自身も守ることです。' }
      ]
    },

    'gv-vendor': {
      facts: [
        ['ステータス', '一般的な教育目的の情報であり、法的助言ではありません。契約条件は法務と調達部門のレビューが必要'],
        ['デューデリジェンス', '購入前のベンダー確認：データ利用、セキュリティ、所在地、透明性、インシデント、解約'],
        ['加重スコアリング', '基準ごとに採点し、重みを掛けて合計する。比較には役立つが、それだけで決めるものではない'],
        ['必須条件（ゲート）', '合計点に関係なく、満たさなければそのベンダーを除外する基準'],
        ['契約', '営業の回答を義務に変える：データ利用、インシデント通知、エビデンスの権利、解約、変更通知']
      ],
      pitfalls: [
        '書面の回答ではなくデモで判断する。',
        '高い合計点で、必須条件の不合格を見えなくする。',
        'サポート担当者がどこからデータを見られるかを聞かない。',
        '解約を忘れる：データの取り戻し方と削除の証明。',
        'ベンダーがモデルを変えた後に再確認しない。'
      ],
      uses: [
        'サポートボット、文字起こし、ドキュメント AI のベンダー選定。',
        'AI 機能が追加されたばかりの既存 SaaS ツールのレビュー。',
        'ベンダーの回答を AI 台帳とリスク登録簿に反映する。'
      ],
      interview: [
        { q: 'AI ベンダーに最初に尋ねる質問は何ですか？', a: '自社のデータで学習しますか？ データはどう守られ、どこで保存・処理されますか？ モデルの振る舞いについてどんなエビデンスを共有できますか？ インシデントはどれだけ早く報告しますか？ 解約時にデータはどう取り戻せますか？' },
        { q: 'ベンダー A のほうがスコアは高いが、必須条件を満たしていません。どうしますか？', a: '除外するか、契約前に拘束力のある是正を求めます。必須条件は、事業として点数と引き換えにできないものを守るためのものです。' }
      ]
    },

    'gv-audit': {
      facts: [
        ['ステータス', '一般的な教育目的の情報であり、法的助言ではありません'],
        ['監査の種類', '内部監査、顧客による監査、認証審査（例えば ISO/IEC 42001 に対する）、または規制当局の検査'],
        ['エビデンス', '作業の時点で作られた記録：承認、テスト結果、ログ、議事録、研修記録'],
        ['不適合', '満たされていない要求事項。軽微なものは通常是正処置計画が必要で、重大なものは認証を妨げることがある'],
        ['是正処置', '根本原因を直し、効果のエビデンスを示し、フォローアップする']
      ],
      pitfalls: [
        '監査の直前に記録を作成したり、日付をさかのぼったりする。',
        '複数の人が同時に答え、互いに矛盾する。',
        '文書だけ直し、それを生み出すはずのプロセスを直さない。',
        '範囲が広すぎて、期限までにエビデンスを集められない。'
      ],
      uses: [
        '初めての ISO/IEC 42001 認証審査。',
        '大口顧客によるサプライヤーへの AI デューデリジェンス監査。',
        'マネジメントレビュー前の年次内部監査。'
      ],
      interview: [
        { q: 'AI 監査まで 8 週間あります。どんな計画を立てますか？', a: '規格、範囲、日程を確認し、エビデンスを 1 か所に集め、1 つのシステムを端から端まで追跡し、ギャップ分析を行い、ギャップごとに責任者と期日を決めて背後のプロセスを直し、関係者に説明し、短い模擬監査を行います。' },
        { q: '監査人から、持っていない記録を求められました。何と言いますか？', a: '正直にそう伝え、存在するものを説明し、是正すべきギャップとして記録します。監査のために記録を作成したり、日付をさかのぼったりしてはいけません。' }
      ]
    }
  });
})();
