/* Industrial IoT & Smart Factory track: Real-world lessons (level 'pro'): a client project from pilot to five
 * plants, a data incident (OEE above 100%), and how smart factory projects run in Japan.
 * Uses window.SMF from core.js. Classes and ids start with smf13- … smf15- (CSS: realworld.css).
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * People, companies and figures are fictional examples (Kitaura Kogyo and Minato Systems are not real companies). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var SMF = window.SMF;
  var tone = SMF.tone, moral = SMF.moral, node = SMF.node, num = SMF.num, pct = SMF.pct, mil = SMF.mil, near = SMF.near;
  var S = [];

  /* ======================= 13. Client Case: From Pilot to Five Plants ======================= */
  var pcL = [
    '# 顧客事例：パイロットから5工場へ',
    '北浦工業：5工場、20本のプレスライン、「スマートファクトリー」を望む社長',
    'システムインテグレーター：港システムズ',
    '',
    '# 1. 問題を1つ選ぶ',
    '- 現場での聞き取り：プレスラインのチョコ停が最大の損失',
    '- 目標：プレスライン1のOEEを6か月で72%から78%に',
    '',
    '# 2. 小さなパイロット（3か月、¥12M）',
    '- プレス2台、エッジゲートウェイ1台、ラインにOEE画面',
    '- 毎朝10分、前日の上位3つの停止を話し合う',
    '',
    '# 3. 正直に測る',
    '- ベースライン72%は紙の記録ではなく信号から',
    '- 1か月目：74% · 2か月目：76% · 3か月目：77%',
    '',
    '# 4. 価値をつける',
    '- 1ラインのOEE 1ポイント = 年¥1.5M（経理と合意）',
    '- パイロットライン：+5ポイント = 年¥7.5M',
    '',
    '# 5. テンプレートで広げる',
    '- すべてのラインで同じタグ名、状態ルール、画面',
    '- 20ライン × ¥4M = ¥80M',
    '- 期待効果：20ライン × 5ポイント × ¥1.5M = 年¥150M',
    '- 回収期間：¥80M ÷ ¥150M × 12 = 6.4か月',
    '',
    '# うまくいった理由',
    '- 目標を持ったのはITチームではなくライン長',
    '- 停止を直したのは改善。ソフトは見せただけ',
    '',
    '# 多くのパイロットが止まる理由',
    '- ベースラインなし、担当者なし、誰もまねできない一品物'
  ];
  var pcAt = SMF.finder(pcL, 'smf-pilot-case');
  var BASE = 72, MONTHS = [74, 76, 77], TARGET = 78, VPT = 1500000, PILOT = 12000000, PLANTS = [6, 4, 4, 3, 3], PER_LINE = 4000000;
  var GAINPT = MONTHS[2] - BASE, LINES = PLANTS.reduce(function (s, n) { return s + n; }, 0);
  var PGAIN = GAINPT * VPT, ROLL = LINES * PER_LINE, EXP = LINES * GAINPT * VPT, PAYB = ROLL / EXP * 12;
  if (GAINPT !== 5 || LINES !== 20 || PGAIN !== 7500000 || ROLL !== 80000000 || EXP !== 150000000 || !near(PAYB, 6.4))
    throw new Error('smf-pilot-case: data drifted');
  var PH = ['1 · 問題', '2 · パイロット', '3 · 測定', '4 · 価値', '5 · 展開'];
  var OEEV = [BASE].concat(MONTHS), OEEL = ['基準', 'M1', 'M2', 'M3'];
  var oh = function (v) { return ((v - 60) / 20 * 100).toFixed(0) + 'px'; };
  var plantHtml = '', li = 0;
  PLANTS.forEach(function (n, p) {
    var d = ''; for (var k = 0; k < n; k++) { d += '<i id="smf13-l' + li + '"></i>'; li++; }
    plantHtml += '<div class="smf13-pl"><small>工場 ' + (p + 1) + '</small><span>' + d + '</span></div>';
  });
  var ALL_LINES = []; for (var q = 0; q < LINES; q++) ALL_LINES.push('smf13-l' + q);
  var cf = function (k, label, val) { return '<div class="field hidden" id="smf13-f' + k + '"><i>' + label + '</i><b>' + val + '</b></div>'; };
  var phase = function (a, n) { for (var k = 0; k < PH.length; k++) tone(a, 'smf13-p' + k, k < n ? 'green' : 'gray'); };
  S.push({
    level: 'pro', id: 'smf-pilot-case', title: '顧客事例：パイロットから5工場へ', pillar: '顧客プロジェクト', file: 'pilot-case.md',
    tag: '<b>1つの損失</b>から始め、正直な数字で証明し、円で価値をつけ、<b>テンプレート</b>で広げます。',
    code: pcL.join('\n'),
    html:
      PH.map(function (p, k) { return node('smf13-p' + k, 20 + k * 152, 10, p, '', 140, 'gray'); }).join('') +
      I('smf13-oee', 20, 64, '<div class="hd">プレスライン1 · OEE</div><div class="smf13-ch">' +
        '<b class="smf13-tg hidden" id="smf13-tg" style="bottom:' + oh(TARGET) + '"><em>目標 ' + TARGET + '%</em></b>' +
        OEEV.map(function (v, k) {
          return '<div class="smf13-col"><span class="smf13-bv" id="smf13-v' + k + '"></span><i class="smf13-b" id="smf13-b' + k + '"></i><small>' + OEEL[k] + '</small></div>';
        }).join('') + '</div><div class="smf-cap">軸は60%から</div>', { w: 280, cls: 'card blue hidden' }) +
      I('smf13-case', 320, 64, '<div class="hd">ビジネスケース（例の数字）</div><div class="smf13-grid">' +
        cf(0, 'パイロット費用', mil(PILOT)) + cf(1, '1ポイントの価値', mil(VPT) + '/年') + cf(2, 'パイロットの効果', mil(PGAIN) + '/年') +
        cf(3, '展開、20ライン', mil(ROLL)) + cf(4, '期待効果', mil(EXP) + '/年') + cf(5, '回収期間', PAYB.toFixed(1) + 'か月') + '</div>',
        { w: 460, cls: 'card amber hidden' }) +
      I('smf13-work', 320, 212, '<div class="hd">うまくいった理由</div><div class="smf-chips"><span class="chip green">ライン長が目標を持った</span>' +
        '<span class="chip green">改善で停止を直した</span></div>', { w: 460, cls: 'card green hidden' }) +
      I('smf13-stall', 320, 212, '<div class="hd">多くのパイロットが止まる理由</div><div class="smf-chips"><span class="chip red">ベースラインなし</span>' +
        '<span class="chip red">担当者なし</span><span class="chip red">一品物の構築</span></div>', { w: 460, cls: 'card red hidden' }) +
      I('smf13-plants', 20, 294, '<div class="hd">北浦工業 · プレスライン20本</div><div class="smf13-pls">' + plantHtml + '</div>', { w: 760, cls: 'card gray hidden' }) +
      moral('smf13-moral', '1つの損失、正直な数字、まねできるテンプレート'),
    steps: [
      { line: pcAt('# 顧客事例：パイロットから5工場へ', '北浦工業：5工場、20本のプレスライン、「スマートファクトリー」を望む社長', 'システムインテグレーター：港システムズ'),
        say: '北浦工業には5つの工場と20本のプレスラインがあります。社長は「<b>スマートファクトリー</b>」を望んでいます。インテグレーターの港システムズが仕事を受けます。',
        run: function (a) { a.show('smf13-p0 smf13-p1 smf13-p2 smf13-p3 smf13-p4 smf13-plants'); }, wait: 3800 },
      { line: pcAt('# 1. 問題を1つ選ぶ', '- 現場での聞き取り：プレスラインのチョコ停が最大の損失', '- 目標：プレスライン1のOEEを6か月で72%から78%に'),
        say: '港システムズは技術から始めません。現場での聞き取りで最大の損失、<b>チョコ停</b>を見つけます。目標はOEEを72%から78%にすることです。',
        run: function (a) {
          phase(a, 1); a.show('smf13-oee smf13-tg');
          a.css('smf13-b0', 'height', oh(BASE)); a.text('smf13-v0', BASE + '%');
        }, wait: 4200 },
      { line: pcAt('# 2. 小さなパイロット（3か月、¥12M）', '- プレス2台、エッジゲートウェイ1台、ラインにOEE画面', '- 毎朝10分、前日の上位3つの停止を話し合う'),
        say: '1本のラインで<b>3か月のパイロット</b>：プレス2台、エッジゲートウェイ、OEE画面です。毎朝10分、前日の上位3つの停止を話し合います。',
        run: function (a) { phase(a, 2); a.add('smf13-l0', 'smf13-on'); a.flash('smf13-l0'); }, wait: 4200 },
      { line: pcAt('# 3. 正直に測る', '- ベースライン72%は紙の記録ではなく信号から', '- 1か月目：74% · 2か月目：76% · 3か月目：77%'),
        say: 'ベースラインは紙の記録ではなく<b>信号</b>から取ったので、効果は本物です。74%、76%、そして<b>77%</b>と目標に近づきました。',
        run: function (a) {
          phase(a, 3);
          MONTHS.forEach(function (v, k) { a.later(400 * k, function () { a.css('smf13-b' + (k + 1), 'height', oh(v)); a.text('smf13-v' + (k + 1), v + '%'); }); });
        }, wait: 4200 },
      { line: pcAt('# 4. 価値をつける', '- 1ラインのOEE 1ポイント = 年¥1.5M（経理と合意）', '- パイロットライン：+5ポイント = 年¥7.5M'),
        say: '経理は、1ラインのOEE 1ポイントを<b>年¥1.5M</b>と合意します。パイロットの+5ポイントは年¥7.5Mで、パイロット費用は¥12Mです。',
        run: function (a) { phase(a, 4); a.show('smf13-case smf13-f0 smf13-f1 smf13-f2'); }, wait: 4200 },
      { line: pcAt('# 5. テンプレートで広げる', '- すべてのラインで同じタグ名、状態ルール、画面', '- 20ライン × ¥4M = ¥80M'),
        say: '広げるために、港システムズは<b>テンプレート</b>を作ります。どこでも同じタグ名、状態ルール、画面です。費用は1ライン¥4Mに下がります。',
        run: function (a) {
          phase(a, 5); a.show('smf13-f3');
          ALL_LINES.forEach(function (id, k) { a.later(60 * k, function () { a.add(id, 'smf13-on'); }); });
        }, wait: 4200 },
      { line: pcAt('- 期待効果：20ライン × 5ポイント × ¥1.5M = 年¥150M', '- 回収期間：¥80M ÷ ¥150M × 12 = 6.4か月'),
        say: '全ラインが5ポイント上がれば、¥80Mで<b>年¥150M</b>です。回収は約<b>6.4か月</b>で、承認は簡単です。',
        run: function (a) { a.show('smf13-f4 smf13-f5'); a.flash('smf13-f5'); }, wait: 4000 },
      { line: pcAt('# うまくいった理由', '- 目標を持ったのはITチームではなくライン長', '- 停止を直したのは改善。ソフトは見せただけ'),
        say: 'うまくいった理由：<b>ライン長</b>が目標を持ち、停止は改善で直しました。ソフトは停止を見えるようにしただけです。',
        run: function (a) { a.show('smf13-work'); }, wait: 4000 },
      { line: pcAt('# 多くのパイロットが止まる理由', '- ベースラインなし、担当者なし、誰もまねできない一品物'),
        say: '多くのパイロットは<b>止まります</b>。効果を証明するベースラインがなく、ラインに担当者がおらず、次の工場にまねできない一品物だからです。',
        run: function (a) { a.hide('smf13-work'); a.show('smf13-stall'); }, wait: 4000 },
      { line: pcAt('# 1. 問題を1つ選ぶ'),
        say: 'プラットフォームではなく<b>結果</b>を売ります。1つの損失、正直な数字、円での価値、そしてまねできるテンプレートです。',
        run: function (a) { a.show('smf13-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 14. Incident: OEE Says 104% ======================= */
  var inL = [
    '# インシデント：OEEが104%',
    '月曜08:10：工場長から電話。プレス5のOEEが104%',
    '',
    '# 初動対応',
    '- OEEが100%を超えることはありえない：奇跡ではなくデータの問題',
    '- レポートを凍結し、利用者に数値が誤りだと伝える',
    '',
    '# 変更を探す',
    '- 土曜：外部業者がプレス5のPLCプログラムを更新した',
    '- カウントの回路がクランプ時と取り出し時の2回動くようになった',
    '- 1ストロークが2回数えられる：部品数も不良数も2倍',
    '',
    '# 要素に語らせる',
    '- 時間稼働率66.7% · 性能稼働率160% · 良品率97.5%',
    '- 100%を超える性能稼働率がカウンタをまっすぐ指す',
    '',
    '# 修正と補正',
    '- 回路を戻し、土曜以降の数量を半分にして補正済みと記録する',
    '- 本当のシフト：生産480個、不良12個 → OEE 52%',
    '',
    '# 再発を防ぐ',
    '- OEEのどれかの要素が100%を超えたら警報',
    '- PLCの変更は変更管理を通し、IIoTチームに伝える',
    '- タグ契約：各タグの意味と、変更してよい人',
    '',
    '# 責めない振り返り',
    '- 誰がしたかではなく、何がそれを許したかを問う'
  ];
  var inAt = SMF.finder(inL, 'smf-data-incident');
  var IPLAN = 450, IRUN = 300, ICYC = 0.5, ICNT = 480, IREJ = 12;
  var f3 = function (cnt, rej) { var av = IRUN / IPLAN, pf = ICYC * cnt / IRUN, ql = (cnt - rej) / cnt; return [av, pf, ql, av * pf * ql]; };
  var REALF = f3(ICNT, IREJ), BADF = f3(2 * ICNT, 2 * IREJ);
  if (pct(REALF[0]) !== '66.7%' || !near(REALF[1], 0.8) || !near(REALF[2], 0.975) || !near(REALF[3], 0.52) ||
      !near(BADF[1], 1.6) || !near(BADF[3], 1.04)) throw new Error('smf-data-incident: data drifted');
  var TLN = [['土 14:00', 'PLC変更'], ['月 08:10', '電話'], ['08:30', 'レポート凍結'], ['10:00', '根本原因'], ['12:00', '修正']];
  var ticks = function (id, n) { var t = ''; for (var k = 0; k < n; k++) t += '<i class="' + (k % 2 ? 'smf14-x' : '') + '"></i>'; return '<span class="smf14-tk" id="' + id + '">' + t + '</span>'; };
  var setF = function (a, f) {
    ['a', 'p', 'q'].forEach(function (n, k) {
      a.css('smf14-' + n + '-f', 'width', Math.min(100, f[k] * 100).toFixed(1) + '%'); a.text('smf14-' + n + '-v', pct(f[k], f[k] > 1 ? 0 : 1));
      a.rm('smf14-' + n + '-f', 'red'); if (f[k] > 1) a.add('smf14-' + n + '-f', 'red');
    });
  };
  S.push({
    level: 'pro', id: 'smf-data-incident', title: 'インシデント：OEEが104%', pillar: 'インシデント', file: 'data-incident.md',
    tag: 'ありえない数値は<b>データインシデント</b>です。凍結し、変更を探し、データを直し、ガードレールを加えます。',
    code: inL.join('\n'),
    html:
      TLN.map(function (t, k) { return node('smf14-t' + k, 20 + k * 152, 10, t[0], t[1], 140, 'gray'); }).join('') +
      I('smf14-dash', 20, 76, '<div class="hd">プレス5 · OEE、月曜のレポート</div><div class="smf-big" id="smf14-n" style="--c:var(--red)">104%</div>' +
        SMF.bar('smf14-a', '時間稼働率', 'blue', 96) + SMF.bar('smf14-p', '性能稼働率', 'purple', 96) + SMF.bar('smf14-q', '良品率', 'green', 96),
        { w: 360, cls: 'card red hidden' }) +
      I('smf14-frz', 250, 90, '凍結', { cls: 'smf14-stamp hidden' }) +
      I('smf14-rung', 400, 76, '<div class="hd">プレス5のカウントロジック</div>' +
        '<div class="smf14-row"><small>ストローク</small>' + ticks('smf14-st', 16) + '</div>' +
        '<div class="smf14-row"><small>カウント</small>' + ticks('smf14-ct', 16) + '</div>' +
        '<div class="smf-txt" id="smf14-why">以前：取り出し時だけ数える</div>', { w: 380, cls: 'card gray hidden' }) +
      I('smf14-guard', 20, 248, '<div class="hd">ガードレール</div>' +
        '<div class="field hidden" id="smf14-g0"><i>OEE要素が100%超で警報</i></div>' +
        '<div class="field hidden" id="smf14-g1"><i>PLC変更管理がIIoTチームに通知</i></div>' +
        '<div class="field hidden" id="smf14-g2"><i>タグ契約：意味と担当者</i></div>', { w: 470, cls: 'card green hidden' }) +
      I('smf14-bl', 510, 248, '<div class="hd">責めない振り返り</div><div class="smf-txt"><b>誰が</b>したかではなく、<b>何が</b>それを許したかを問います。業者は当時のプロセスに従っていました。</div>',
        { w: 270, cls: 'card purple hidden' }) +
      moral('smf14-moral', 'ありえない数値はインシデント：凍結、追跡、修正、防止'),
    steps: [
      { line: inAt('# インシデント：OEEが104%', '月曜08:10：工場長から電話。プレス5のOEEが104%'),
        say: '月曜08:10。工場長がうれしそうに電話してきます。土曜のシフトでプレス5の<b>OEEが104%</b>です。',
        run: function (a) { a.show('smf14-t1 smf14-dash'); tone(a, 'smf14-t1', 'red'); }, wait: 3600 },
      { line: inAt('# 初動対応', '- OEEが100%を超えることはありえない：奇跡ではなくデータの問題', '- レポートを凍結し、利用者に数値が誤りだと伝える'),
        say: 'OEEは100%を超えられないので、これは<b>データインシデント</b>です。まずレポートを凍結し、利用者に数値が誤りだと伝えます。',
        run: function (a) { a.show('smf14-t2 smf14-frz'); tone(a, 'smf14-t2', 'amber'); }, wait: 4000 },
      { line: inAt('# 変更を探す', '- 土曜：外部業者がプレス5のPLCプログラムを更新した', '- カウントの回路がクランプ時と取り出し時の2回動くようになった'),
        say: '何が変わったのか？<b>土曜</b>に外部業者がPLCプログラムを更新しました。カウントの回路がクランプ時と取り出し時の2回動くようになりました。',
        run: function (a) { a.show('smf14-t0 smf14-rung'); tone(a, 'smf14-t0', 'red'); a.text('smf14-why', '土曜以降：クランプ時と取り出し時に数える'); }, wait: 4200 },
      { line: inAt('- 1ストロークが2回数えられる：部品数も不良数も2倍'),
        say: 'そのため1ストロークが<b>2回</b>数えられます。部品カウンタも不良カウンタも2倍になりました。',
        run: function (a) { a.add('smf14-ct', 'smf14-dbl'); a.flash('smf14-ct'); }, wait: 3800 },
      { line: inAt('# 要素に語らせる', '- 時間稼働率66.7% · 性能稼働率160% · 良品率97.5%', '- 100%を超える性能稼働率がカウンタをまっすぐ指す'),
        say: '3つの要素が正体を明かします。時間稼働率と良品率は普通ですが、<b>性能稼働率160%</b>はプレスが作れる以上の部品を意味します。',
        run: function (a) { setF(a, BADF); a.show('smf14-t3'); tone(a, 'smf14-t3', 'green'); a.flash('smf14-p'); }, wait: 4400 },
      { line: inAt('# 修正と補正', '- 回路を戻し、土曜以降の数量を半分にして補正済みと記録する', '- 本当のシフト：生産480個、不良12個 → OEE 52%'),
        say: '回路を戻し、土曜以降の数量を半分にして<b>補正済みと記録</b>します。本当のシフトは480個、OEE <b>52%</b>、悪い1日でした。',
        run: function (a) {
          setF(a, REALF); a.set('smf14-n', pct(REALF[3], 0)); a.hide('smf14-frz'); a.rm('smf14-ct', 'smf14-dbl');
          a.text('smf14-why', '修正済み：取り出し時だけ数える'); a.show('smf14-t4'); tone(a, 'smf14-t4', 'green'); tone(a, 'smf14-dash', 'blue');
        }, wait: 4400 },
      { line: inAt('# 再発を防ぐ', '- OEEのどれかの要素が100%を超えたら警報'),
        say: '次は再発防止です。<b>ガードレール</b>が、OEEのどれかの要素が100%を超えたら、管理者が見る前に警報を出します。',
        run: function (a) { a.show('smf14-guard smf14-g0'); }, wait: 3800 },
      { line: inAt('- PLCの変更は変更管理を通し、IIoTチームに伝える', '- タグ契約：各タグの意味と、変更してよい人'),
        say: 'PLCの変更はIIoTチームにも伝える<b>変更管理</b>を通し、タグ契約で各タグの意味と担当者を決めます。',
        run: function (a) { a.show('smf14-g1 smf14-g2'); }, wait: 4200 },
      { line: inAt('# 責めない振り返り', '- 誰がしたかではなく、何がそれを許したかを問う'),
        say: '振り返りは<b>責めない</b>形で行います。業者は当時のプロセスに従っていました。穴があったのはプロセスなので、プロセスを直します。',
        run: function (a) { a.show('smf14-bl'); }, wait: 4000 },
      { line: inAt('- OEEが100%を超えることはありえない：奇跡ではなくデータの問題'),
        say: '数値がよすぎるときは、障害と同じように扱います：<b>凍結、追跡、修正、防止</b>。',
        run: function (a) { a.show('smf14-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 15. The Japan Market ======================= */
  var jpL = [
    '# 日本市場：ものづくりとIIoT',
    '日本でスマートファクトリーのプロジェクトが実際にどう進むか',
    '',
    '# 生かせる強み',
    '- ものづくり：よいものを作る誇り',
    '- 改善と現場：毎日改善し、仕事が行われる場所で決める',
    '- 国内に強いオートメーションメーカーと装置メーカー',
    '',
    '# 圧力',
    '- 働き手が減る：ベテランが退職し、若手の採用は難しい',
    '- 北浦のプレス工場：熟練の段取り担当22人中9人が60歳以上',
    '- 技能伝承：ベテランのノウハウをデータとして残す',
    '- 仕入先の多くはIT担当がごく少ない中小企業',
    '',
    '# プロジェクトの買われ方',
    '- SIerや装置メーカーを通すことが多い',
    '- まず根回し：関係者一人ひとりと話す',
    '- 次に稟議：提案書が上へ回りながら承認印を集める',
    '- まずPoCが求められる。展開に進まないPoCの繰り返しに注意',
    '',
    '# 現場でうまくいくこと',
    '- ライン長が挙げた問題から始める',
    '- ラインに置く、作業者も使えるシンプルな日本語の画面',
    '',
    '# よく聞く言葉',
    '- 見える化 mieruka · チョコ停 choko-tei · 段取り替え dandori-gae · 稼働率 kadō-ritsu'
  ];
  var jpAt = SMF.finder(jpL, 'smf-japan-market');
  var SETTERS = 22, OVER60 = 9;
  if (pct(OVER60 / SETTERS, 0) !== '41%') throw new Error('smf-japan-market: data drifted');
  var it = function (id, title, sub) { return '<div class="smf15-it hidden" id="' + id + '"><b>' + title + '</b><span>' + sub + '</span></div>'; };
  var RINGI = [['課長', '課の責任者'], ['部長', '部の責任者'], ['工場長', '工場の責任者'], ['役員', '経営層']];
  var WORDS = [['見える化', 'mieruka', '問題を見えるようにする'], ['チョコ停', 'choko-tei', '短い停止'],
    ['段取り替え', 'dandori-gae', '品種の切り替え'], ['稼働率', 'kadō-ritsu', '機械が動いている割合']];
  S.push({
    level: 'pro', id: 'smf-japan-market', title: '日本市場：ものづくりとIIoT', pillar: '日本市場', file: 'japan-market.md',
    tag: '<b>改善と現場</b>を土台にし、人手不足に応え、<b>根回しと稟議</b>で合意を勝ち取ります。',
    code: jpL.join('\n'),
    html:
      I('smf15-str', 20, 10, '<div class="hd">強み</div>' + it('smf15-s0', 'ものづくり', 'よいものを作る誇り') +
        it('smf15-s1', '改善と現場', '毎日、仕事の場所で改善') + it('smf15-s2', '国内のメーカー', 'オートメーションメーカーと装置メーカー'),
        { w: 240, cls: 'card green hidden' }) +
      I('smf15-pr', 280, 10, '<div class="hd">圧力</div>' + SMF.bar('smf15-b', '60+', 'red', 30) +
        '<div class="smf-cap" id="smf15-bc">熟練の段取り担当22人中9人が60歳以上</div>' +
        it('smf15-p0', '技能伝承', 'ノウハウをデータに残す') + it('smf15-p1', '小さな仕入先', 'IT担当がごく少ない'),
        { w: 240, cls: 'card red hidden' }) +
      I('smf15-buy', 540, 10, '<div class="hd">プロジェクトの買われ方</div>' +
        '<div class="smf15-via">SIerや装置メーカー経由</div>' +
        '<div class="smf15-nm hidden" id="smf15-nm">まず根回し：一人ずつ</div>' +
        RINGI.map(function (r, k) { return '<div class="smf15-rg hidden" id="smf15-r' + k + '"><span>' + r[0] + ' · ' + r[1] + '</span><b id="smf15-k' + k + '">承認</b></div>'; }).join('') +
        '<div class="smf-chips hidden" id="smf15-poc" style="margin-top:6px"><span class="chip amber">まずPoC、次に展開</span></div>',
        { w: 240, cls: 'card blue hidden' }) +
      I('smf15-gb', 20, 266, '<div class="hd">現場でうまくいくこと</div>' + it('smf15-g0', 'ライン長が問題を挙げる', '本社でもベンダーでもなく') +
        it('smf15-g1', 'シンプルな日本語の画面', 'ラインに置き、作業者も使う'), { w: 370, cls: 'card purple hidden' }) +
      I('smf15-wd', 410, 266, '<div class="hd">よく聞く言葉</div>' + WORDS.map(function (w, k) {
        return '<div class="smf15-w hidden" id="smf15-w' + k + '"><b>' + w[0] + '</b><i>' + w[1] + '</i><span>' + w[2] + '</span></div>';
      }).join(''), { w: 370, cls: 'card amber hidden' }) +
      moral('smf15-moral', 'まず現場をつかみ、それから稟議'),
    steps: [
      { line: jpAt('# 日本市場：ものづくりとIIoT', '# 生かせる強み', '- ものづくり：よいものを作る誇り'),
        say: '日本の工場は強い土台から始まります。<b>ものづくり</b>、よいものを作ることへの深い誇りです。',
        run: function (a) { a.show('smf15-str smf15-s0'); }, wait: 3600 },
      { line: jpAt('- 改善と現場：毎日改善し、仕事が行われる場所で決める', '- 国内に強いオートメーションメーカーと装置メーカー'),
        say: '<b>改善</b>（毎日の改善）と<b>現場</b>（実際に仕事が行われる場所）は習慣になっており、多くのオートメーションメーカーが日本企業です。',
        run: function (a) { a.show('smf15-s1'); a.later(300, function () { a.show('smf15-s2'); }); }, wait: 4000 },
      { line: jpAt('# 圧力', '- 働き手が減る：ベテランが退職し、若手の採用は難しい', '- 北浦のプレス工場：熟練の段取り担当22人中9人が60歳以上'),
        say: '圧力は<b>人</b>です。ベテランが退職し、採用は難しくなっています。北浦のプレス工場では、熟練の段取り担当22人中9人が60歳以上です。',
        run: function (a) { a.show('smf15-pr'); a.css('smf15-b-f', 'width', pct(OVER60 / SETTERS)); a.text('smf15-b-v', pct(OVER60 / SETTERS, 0)); }, wait: 4200 },
      { line: jpAt('- 技能伝承：ベテランのノウハウをデータとして残す', '- 仕入先の多くはIT担当がごく少ない中小企業'),
        say: 'そのためIIoTはよく<b>技能伝承</b>として売られます。ベテランの機械への勘をデータに変えるのです。また仕入先の多くは小さく、IT担当はごく少数です。',
        run: function (a) { a.show('smf15-p0'); a.later(300, function () { a.show('smf15-p1'); }); }, wait: 4200 },
      { line: jpAt('# プロジェクトの買われ方', '- SIerや装置メーカーを通すことが多い'),
        say: 'プロジェクトは普通、社内で作るのではなく、<b>システムインテグレーター</b>（SIer）や装置メーカーを通して買われます。',
        run: function (a) { a.show('smf15-buy'); }, wait: 3600 },
      { line: jpAt('- まず根回し：関係者一人ひとりと話す'),
        say: '会議の前に<b>根回し</b>があります。関係者一人ひとりと話し、誰も驚かないようにします。',
        run: function (a) { a.show('smf15-nm'); a.flash('smf15-nm'); }, wait: 3800 },
      { line: jpAt('- 次に稟議：提案書が上へ回りながら承認印を集める'),
        say: '次に<b>稟議</b>です。書面の提案が階層を上がり、各レベルで承認印を集めます。',
        run: function (a) {
          RINGI.forEach(function (r, k) { a.later(400 * k, function () { a.show('smf15-r' + k); a.add('smf15-k' + k, 'smf15-ok'); }); });
        }, wait: 4400 },
      { line: jpAt('- まずPoCが求められる。展開に進まないPoCの繰り返しに注意'),
        say: 'まず<b>PoC</b>（概念実証）が求められます。どの結果で展開に進むかを先に合意しないと、PoCの繰り返しになります。',
        run: function (a) { a.show('smf15-poc'); }, wait: 4000 },
      { line: jpAt('# 現場でうまくいくこと', '- ライン長が挙げた問題から始める', '- ラインに置く、作業者も使えるシンプルな日本語の画面'),
        say: '現場では、<b>ライン長</b>が挙げた問題から始め、管理者だけでなく作業者のためにシンプルな日本語の画面をラインに置きます。',
        run: function (a) { a.show('smf15-gb smf15-g0 smf15-g1'); }, wait: 4200 },
      { line: jpAt('# よく聞く言葉', '- 見える化 mieruka · チョコ停 choko-tei · 段取り替え dandori-gae · 稼働率 kadō-ritsu'),
        say: 'よく聞く言葉を覚えましょう：<b>見える化</b>（問題を見えるようにする）、チョコ停（短い停止）、段取り替え（品種の切り替え）、稼働率です。',
        run: function (a) {
          a.show('smf15-wd');
          [0, 1, 2, 3].forEach(function (k) { a.later(250 * k, function () { a.show('smf15-w' + k); }); });
          a.later(1100, function () { a.show('smf15-moral'); });
        }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'smf-pilot-case': {
      facts: [
        ['パイロット（PoC）', '測れる結果を証明しなければならない、期間を区切った小さな試行'],
        ['ベースライン', '変更前に測った値。これがなければ効果を証明できない'],
        ['OEE 1ポイントの価値', 'OEE 1ポイント分の追加の良品生産。経理と金額化する'],
        ['テンプレート', '次のラインで再利用するタグ名、状態ルール、画面、設定手順'],
        ['回収期間', '初期費用 ÷ 年間効果 × 12、単位は月']
      ],
      pitfalls: [
        '減らすべき損失を決める前に、プラットフォームの選定から始める。',
        'ベースラインを紙の記録で、結果を信号で測る：効果を比べられない。',
        'ラインごとに個別対応し、展開がパイロットと同じくらい高くつく。'
      ],
      uses: [
        'ベースライン、目標、1ポイントの価値、回収期間を入れた1ページのビジネスケースを書く。',
        'パイロットを始める前に展開の基準を合意する。',
        'パイロットの後ではなく、パイロット中に展開用テンプレートを作る。'
      ],
      interview: [
        { q: 'パイロットは目標78%に対して77%でした。展開しますか？', a: 'おそらくはい。5ポイントの効果は信号で測った本物で、展開費用よりずっと価値があります。差を説明し、効果を生んだ毎日の停止の振り返りを続けます。' },
        { q: '展開をパイロットより安くするには？', a: '標準化します。すべてのラインで同じタグ命名、状態ルール、画面、ハードウェアを使い、工場のチームが設定の大半をできるようチェックリストを用意します。' }
      ]
    },
    'smf-data-incident': {
      facts: [
        ['データインシデント', '誤ったデータが利用者に届くこと。障害と同じく、封じ込め、原因特定、修正、防止で対応する'],
        ['ガードレール', '100%を超える要素など、ありえない値を止めるかフラグを立てる自動チェック'],
        ['変更管理', '変更の前にレビュー、承認、告知を行うプロセス'],
        ['タグ契約', '各タグの意味、単位、変更してよい人についての取り決め'],
        ['責めない振り返り', '責める人ではなく、仕組みの穴を探すインシデント後の振り返り']
      ],
      pitfalls: [
        'すでに数値を使った人に知らせず、こっそり数値を直す。',
        '補正した印をつけずに、保存データを上書きする。',
        '業者を責め、次から誰も問題を報告しなくなる。'
      ],
      uses: [
        'データパイプラインのすべてのKPIとカウンタに範囲チェックを入れる。',
        'PLCの変更プロセスにIIoTチームを加える。',
        '時系列、原因、対策を入れた短いインシデント報告を書く。'
      ],
      interview: [
        { q: 'ダッシュボードにありえない数値が出ています。まず何をしますか？', a: '封じ込めます。レポートに注記するか凍結し、利用者に伝えます。次に、ソース、パイプライン、計算の最近の変更を探し、数値を構成する要素を使って絞り込みます。' },
        { q: 'PLCの変更が分析を壊さないようにするには？', a: 'PLCの変更プロセスにIIoTチームを入れ、意味と担当者を書いたタグ契約を持ち、ありえない値や急な跳ね上がりにフラグを立てる自動チェックを加えます。' }
      ]
    },
    'smf-japan-market': {
      facts: [
        ['ものづくり', 'ものを作る技と誇り。日本の製造業でよく語られるテーマ'],
        ['現場', '工場の床など、実際に仕事が行われる場所'],
        ['根回し', '正式な決定の前に、関係者一人ひとりと合意をつくること'],
        ['稟議', '階層を上がりながら承認を集める書面の提案'],
        ['技能伝承（ぎのうでんしょう）', '経験のある働き手から次の世代へ技能を受け渡すこと']
      ],
      pitfalls: [
        '根回しなしで会議に大きなアイデアを出す：驚きを避けるために反対される。',
        '英語だけの、または複雑な画面で、作業者が開かない。',
        '展開のルールを決めないまま、PoCを繰り返す。'
      ],
      uses: [
        'IIoTの提案を技能伝承と省人化として打ち出す。',
        '関係を握っていることが多い、顧客のSIerと組む。',
        'まず現場で結果を見せ、それから稟議書に書く。'
      ],
      interview: [
        { q: '日本のメーカーでスマートファクトリーの予算をどう通しますか？', a: 'スポンサーを見つけ、工場長、IT、品質、経理と根回しし、成功基準を合意した小さなPoCを行い、測った結果と回収期間で稟議を書きます。' },
        { q: '日本の多くの工場が技能伝承を重視するのはなぜですか？', a: '熟練者が退職し、採用も難しいからです。彼らの設定、点検、判断をデータと標準作業として残せば、彼らが去っても品質を保てます。' }
      ]
    }
  });
})();
