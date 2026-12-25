/* Small & Local Models track: Real world lessons (level 'pro'). Uses the stage kit window.TLM from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (k.paint shows exactly the listed items), so jumping lands on the
 * same picture as playback. Every class and id starts with tlocalmodel- (CSS: realworld.css).
 * All companies, people, devices, prices and scores are fictional examples; a check throws if the numbers drift. */
(function () {
  'use strict';
  var TLM = window.TLM, S = [];

  /* ======================= 1. Local first, cloud when unsure ======================= */
  var HR = { vol: 100000, price: 6, fixed: 150, bar: 95, allCloudAcc: 96.8 };
  /* threshold, requests sent to the cloud per month, overall accuracy % on 2,000 labelled mails */
  var HR_G = [[0.60, 8000, 91.0], [0.75, 18000, 95.2], [0.90, 41000, 96.4]];
  var hrCost = function (n) { return HR.fixed + n / 1000 * HR.price; };
  var HR_ALL = HR.vol / 1000 * HR.price;
  var HR_OK = HR_G.filter(function (g) { return g[2] >= HR.bar; });
  var HR_BEST = HR_OK.reduce(function (b, g) { return hrCost(g[1]) < hrCost(b[1]) ? g : b; });
  if (HR_ALL !== 600 || HR_BEST[0] !== 0.75 || hrCost(HR_BEST[1]) !== 258 || hrCost(8000) !== 198 || hrCost(41000) !== 396 ||
    Math.round(100 * (1 - hrCost(HR_BEST[1]) / HR_ALL)) !== 57) throw new Error('hybrid-router: data drifted');
  var HR_CW = [80, 84, 84, 92, 82];
  var hr = TLM.kit('tlocalmodel-hr-', 'mail loc gate ok mask cloud head r0 r1 r2 n mtxt drift moral', 'w1 w2 w3 w4 w5');
  var HR_FLOW = 'mail loc gate ok mask cloud';
  var hrTable = function (a, pick) {
    HR_G.forEach(function (g, i) {
      var r = 'r' + i, pass = g[2] >= HR.bar;
      hr.cv(a, r + 'a', g[2].toFixed(1) + '%', pass ? 'good' : 'bad');
      hr.text(a, r + 'c', pick ? '$' + hrCost(g[1]) : '');
      hr.text(a, r + 'v', pick ? '<span class="tlocalmodel-tag">' + (!pass ? '基準未満' : g === HR_BEST ? '採用' : '割高') + '</span>' : '');
      hr.tone(a, r, pick ? (!pass ? 'red' : g === HR_BEST ? 'green' : 'amber') : 'gray');
    });
  };

  S.push({
    level: 'pro', id: 'hybrid-router', title: 'まずローカル、迷ったらクラウド', pillar: 'アーキテクチャ', file: 'router.py',
    tag: 'ローカルモデルには<b>自信</b>のあるものに答えさせ、自信のないケースだけを、個人情報を<b>マスク</b>してクラウドモデルに送ります。',
    code: [
      'THRESH = 0.75',
      'def handle(mail):',
      '    draft, conf = local_model(mail)  # on-prem',
      '    if conf >= THRESH:',
      '        return draft                 # 82% local',
      '    masked, keys = mask(mail)        # names, ids',
      '    reply = cloud_model(masked)      # 18% cloud',
      '    return unmask(reply, keys)',
      '',
      '# test: 2,000 labelled mails, bar 95%',
      'GRID = {0.60: (8_000, 0.910),',
      '        0.75: (18_000, 0.952),',
      '        0.90: (41_000, 0.964)}',
      'def monthly(n): return 150 + n / 1000 * 6',
      'ok = [t for t, (n, acc) in GRID.items()',
      '      if acc >= 0.95]',
      'best = min(ok, key=lambda t: monthly(GRID[t][0]))',
      'print(best, monthly(GRID[best][0]))  # 0.75 258.0',
      'print(100_000 / 1000 * 6)            # all cloud 600.0',
      '',
      'if weekly_escalation_rate() > 0.25:  # was 18%',
      '    alert("check new mail types")'
    ].join('\n'),
    html: LL.svg(
      hr.W('w1', 'M 166 50 L 206 50', { cls: 'tlocalmodel-wgreen', marker: 'm-arrow' }) +
      hr.W('w2', 'M 376 50 L 416 50', { cls: 'tlocalmodel-wgreen', marker: 'm-arrow' }) +
      hr.W('w3', 'M 586 50 L 626 50', { cls: 'tlocalmodel-wgreen', marker: 'm-arrow' }) +
      hr.W('w4', 'M 501 82 L 501 112', { cls: 'tlocalmodel-wred', marker: 'm-arrow' }) +
      hr.W('w5', 'M 586 140 L 626 140', { cls: 'tlocalmodel-wred', marker: 'm-arrow' })) +
      hr.card('mail', 16, 18, 150, '保険金請求メール', '月 100,000通', 'blue', 64) +
      hr.card('loc', 206, 18, 170, 'ローカル 8B モデル', '下書き + 確信度', 'green', 64) +
      hr.card('gate', 416, 18, 170, '確信度 ≥ 0.75？', 'はい → 下書きを送る', 'amber', 64) +
      hr.card('ok', 626, 18, 158, '返信の下書き', 'スタッフが確認', 'green', 64) +
      hr.card('mask', 416, 112, 170, '個人情報をマスク', '氏名、証券番号、電話', 'red', 56) +
      hr.card('cloud', 626, 112, 158, 'クラウドモデル', '自信のないものだけ', 'purple', 56) +
      hr.row('head', 16, 192, 470, 28, [[HR_CW[0], 'しきい値', 'r'], [HR_CW[1], 'クラウドへ', 'r'], [HR_CW[2], '正確さ', 'r'], [HR_CW[3], '月額', 'r'], [HR_CW[4], '', 'ctr']], 'tlocalmodel-head') +
      HR_G.map(function (g, i) {
        return hr.row('r' + i, 16, 222 + i * 40, 470, 34, [[HR_CW[0], g[0].toFixed(2), 'r'], [HR_CW[1], (g[1] / 1000) + '%', 'r'],
          [HR_CW[2], '', 'r', 'a'], [HR_CW[3], '', 'r', 'c'], [HR_CW[4], '', 'ctr', 'v']]);
      }).join('') +
      hr.note('n', 506, 192, 278) +
      hr.I('mtxt', 16, 192, '<div class="hd">外に出る前に</div><div class="tlocalmodel-mono">山田 太郎 様、証券番号 HK-48213、電話 090-1234-5678</div>' +
        '<div class="tlocalmodel-mono tlocalmodel-masked">[NAME] 様、証券番号 [POLICY]、電話 [PHONE]</div>', { w: 470, h: 110, cls: 'card red hidden' }) +
      hr.I('drift', 16, 192, '<div class="hd">週ごとのエスカレーション率</div><div class="tlocalmodel-bars" id="tlocalmodel-hr-bars"></div>', { w: 470, h: 150, cls: 'card amber hidden' }) +
      hr.moral('moral', 392, '自信があればローカルで答え、残りは個人情報をマスクしてエスカレーションし、その率を見守る'),
    steps: [
      { line: [1, 2], say: 'Hoshi 保険（架空）は、日本語の<b>保険金請求メールに月 100,000通</b>回答しています。個人情報は社内にとどめるべきなので、オンプレミスの <b>8B モデル</b>がすべての返信を下書きします。', run: function (a) {
        hr.paint(a, 'mail loc ok', 'w1');
      }, wait: 3600 },
      { line: [2], say: 'ローカルモデルは下書きのほかに<b>確信度</b>のスコアを返します。たとえば選んだカテゴリに付けた確率や、小さなチェック用モデルのスコアです。', run: function (a) {
        hr.paint(a, 'mail loc gate ok n', 'w1 w2 w3');
        hr.say(a, 'n', 'green', '確信度は<b>キャリブレーション</b>されている必要があります。テストセットで 0.9 と評価されたケースは、約 90% の割合で正しいはずです。');
      }, wait: 3600 },
      { line: [3, 4, 5, 6, 7], say: 'しきい値未満なら、そのケースはより強いクラウドモデルへ<b>エスカレーション</b>されます。しきい値以上なら、ローカルの下書きがそのままスタッフに届きます。', run: function (a) {
        hr.paint(a, HR_FLOW + ' n', 'w1 w2 w3 w4 w5');
        hr.say(a, 'n', 'amber', 'クラウドの料金を払い、建物の外に出るのは自信のない分だけ。それもマスクした後です。');
        a.send(hr.id('gate'), hr.id('mask'), '自信なし', 'bad');
      }, wait: 3600 },
      { line: [9, 10, 11, 12], say: 'しきい値はどれに？各設定に<b>ラベル付きメール 2,000通</b>を通します。しきい値が高いほどクラウドに送る量が増え、正確さも上がります。', run: function (a) {
        hr.paint(a, HR_FLOW + ' head r0 r1 r2 n', 'w1 w2 w3 w4 w5'); hrTable(a, false);
        hr.say(a, 'n', 'blue', '基準：<b>95%</b>。すべてクラウドならスコアは ' + HR.allCloudAcc + '% なので、ハイブリッドはそれに近づけば十分です。');
      }, wait: 3800 },
      { line: [13, 14, 15, 16, 17], say: '0.60 は最も安いものの基準未満。0.90 は合格しますが 41% を外に出します。<b>0.75</b> が合格する中で最も安い設定で、月 <b>$258</b> です。', run: function (a) {
        hr.paint(a, HR_FLOW + ' head r0 r1 r2 n', 'w1 w2 w3 w4 w5'); hrTable(a, true);
        hr.say(a, 'n', 'green', '固定費 $150 + 18,000 ÷ 1,000 × $6 = <b>$258</b>。すべてクラウド：100,000 ÷ 1,000 × $6 = <b>$' + HR_ALL + '</b>。<b>57%</b> の節約。');
      }, wait: 4000 },
      { line: [5, 7], say: 'メールが外に出る前に、氏名、証券番号、電話番号を<b>プレースホルダー</b>に置き換えます。ローカル側が対応表を持ち、返信で元に戻します。', run: function (a) {
        hr.paint(a, HR_FLOW + ' mtxt n', 'w1 w2 w3 w4 w5');
        hr.say(a, 'n', 'red', 'マスキングは露出を減らしますが、匿名化ではありません。クラウドの契約、データの保存地域、ログも確認し、法務チームと一緒に日本の個人情報のルールに従いましょう。');
      }, wait: 4000 },
      { line: [18], say: '結果：82% のメールは一度も外に出ず、正確さは基準を満たし、請求は <b>$600 から $258</b> に下がります。', run: function (a) {
        hr.paint(a, HR_FLOW + ' head r0 r1 r2 n', 'w1 w2 w3 w4 w5'); hrTable(a, true);
        hr.say(a, 'n', 'green', 'ローカル：<b>82,000</b>通・クラウド：マスク済み <b>18,000</b>通・正確さ <b>95.2%</b>。');
      }, wait: 3600 },
      { line: [20, 21], say: '次に<b>エスカレーション率</b>を見守ります。新製品の発売で 18% から 31% に跳ね上がりました。ローカルモデルが見たことのないメールだったのです。例示を増やすかファインチューニングする時です。', run: function (a) {
        hr.paint(a, HR_FLOW + ' drift n', 'w1 w2 w3 w4 w5');
        a.text('tlocalmodel-hr-bars', [18, 17, 19, 18, 31, 29].map(function (v, i) {
          return '<i class="' + (v > 25 ? 'hi' : '') + '" style="height:' + (v * 2.4) + 'px"><b>' + v + '%</b></i>';
        }).join(''));
        hr.say(a, 'n', 'amber', '<b>25%</b> を超えたら警報。率の上昇はコストの上昇であり、ローカルモデルが手に負えなくなってきたサインです。');
      }, wait: 4000 },
      { line: [0, 3], say: 'ハイブリッドなら、ローカルのプライバシーと節約の大半を得つつ、難しいケースの安全網も持てます。', run: function (a) {
        hr.paint(a, HR_FLOW + ' head r0 r1 r2 moral', 'w1 w2 w3 w4 w5'); hrTable(a, true);
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Incident: a model update goes wrong ======================= */
  var ER = { devices: 300, dots: 20, v1: { bench: 78, addr: 94 }, v2: { bench: 84, addr: 81 }, fix1: 6, fix2: 19, maxFix: 8 };
  var ER_PER = ER.devices / ER.dots;
  if (ER_PER !== 15 || ER.devices * 0.05 !== 15 || ER.devices * 0.25 !== 75 || ER.v2.addr >= ER.v1.addr || ER.fix2 <= ER.maxFix) throw new Error('edge-rollout: data drifted');
  var erNames = ['e0', 'e1', 'e2', 'e3', 'dh', 'lg', 'm0', 'm1', 'm2', 'n', 'gates', 'moral'];
  for (var d = 0; d < ER.dots; d++) erNames.push('d' + d);
  var er = TLM.kit('tlocalmodel-er-', erNames.join(' '));
  var ER_DOTS = (function () { var s = []; for (var i = 0; i < ER.dots; i++) s.push('d' + i); return s.join(' '); })();
  var ER_EV = [['月 09:00', 'v2 を 300 台すべてに配布'], ['月 11:00', '修正が増加'], ['月 13:30', 'v1 にロールバック'], ['水', '非難しない振り返り']];
  /* dots: n2 devices-groups on v2, bad = v2 is failing */
  var erDots = function (a, n2, bad) {
    for (var i = 0; i < ER.dots; i++) er.tone(a, 'd' + i, i < n2 ? (bad ? 'red' : 'purple') : 'blue');
  };
  var erM = function (a, ver, fix) {
    var m = ver === 2 ? ER.v2 : ER.v1;
    er.mset(a, 'm0', m.bench / 100, m.bench + '%', ver === 2 ? 'purple' : 'blue');
    er.mset(a, 'm1', m.addr / 100, m.addr + '%', m.addr < 90 ? 'red' : 'green');
    er.mset(a, 'm2', fix / 25, fix + ' / 100', fix > ER.maxFix ? 'red' : 'green');
  };
  var erEv = function (a, k) {
    for (var i = 0; i < 4; i++) {
      if (i < k) a.rm(er.id('e' + i), 'dim'); else a.add(er.id('e' + i), 'dim');
    }
  };
  var ER_ALL = 'e0 e1 e2 e3 dh lg m0 m1 m2 ' + ER_DOTS;

  S.push({
    level: 'pro', id: 'edge-rollout', title: 'インシデント：モデル更新の失敗', pillar: '運用', file: 'rollout.py',
    tag: '<b>一般的なベンチマーク</b>で勝つ新モデルでも、<b>あなたの</b>タスクでは失敗することがあります。自社のテストセットで関門を設け、段階的に展開し、古いモデルをすぐ戻せるようにしておきましょう。',
    code: [
      'DEVICES = 300               # offline handhelds',
      'v1 = {"bench": 0.78, "address": 0.94}',
      'v2 = {"bench": 0.84, "address": 0.81}',
      '# Mon 09:00 push v2 to 300 devices',
      '# 11:00 corrections 6 -> 19 per 100',
      '# 13:30 rollback: v1 kept on device',
      '',
      'def gate(model):            # 1,000 real notes',
      '    return model["address"] >= 0.94',
      '',
      'STAGES = [0.05, 0.25, 1.00] # 15, 75, 300',
      'MAX_FIX = 8                 # per 100 reports',
      'def rollout(model):',
      '    if not gate(model): return "blocked"',
      '    for share in STAGES:',
      '        deploy(model, int(DEVICES * share))',
      '        wait_days(2)',
      '        if fixes_per_100() > MAX_FIX:',
      '            rollback(); return "stopped"',
      '    return "done"',
      'print(gate(v2))             # False: never ships'
    ].join('\n'),
    html:
      ER_EV.map(function (e, i) {
        return er.I('e' + i, 16 + i * 194, 14, '<b>' + e[0] + '</b><span>' + e[1] + '</span>', { w: 186, h: 46, cls: 'tlocalmodel-ev hidden' });
      }).join('') +
      er.I('dh', 16, 74, 'ハンディ端末 300 台・1点 = 15 台', { cls: 'tlocalmodel-hdr hidden' }) +
      (function () {
        var h = '';
        for (var i = 0; i < ER.dots; i++) h += er.I('d' + i, 24 + (i % 5) * 44, 104 + Math.floor(i / 5) * 40, '', { w: 28, h: 28, cls: 'tlocalmodel-dot tlocalmodel-erdot blue hidden' });
        return h;
      })() +
      er.I('lg', 16, 266, '<span class="tlocalmodel-erk blue"></span>v1 <span class="tlocalmodel-erk purple"></span>v2 <span class="tlocalmodel-erk red"></span>v2 失敗中', { w: 230, cls: 'tlocalmodel-sub hidden' }) +
      er.meter('m0', 260, 78, 524, '一般ベンチマーク', { lw: 150, vw: 70 }) +
      er.meter('m1', 260, 120, 524, '日本語住所の正確さ', { lw: 150, vw: 70 }) +
      er.meter('m2', 260, 162, 524, '作業員による修正', { lw: 150, vw: 70 }) +
      er.note('n', 260, 206, 524) +
      er.I('gates', 260, 206, '<div class="hd">新しいリリースルール</div><ol class="tlocalmodel-ol"><li><b>関門：</b>実際の匿名化メモ 1,000件で ≥ 94%</li>' +
        '<li><b>段階：</b>5% → 25% → 100%、各2日</li><li><b>自動停止：</b>100件あたり修正 8 件超</li><li><b>保持：</b>直前の正常なモデルを全端末に</li></ol>', { w: 524, h: 150, cls: 'card green hidden' }) +
      er.moral('moral', 392, '自分のタスクでテストし、段階的に展開し、戻る道を開けておく'),
    steps: [
      { line: [0, 1], say: 'Tsubame 物流（架空）には<b>倉庫用ハンディ端末が 300 台</b>あります。各端末の 3B モデルが、話した日本語のメモをオフラインでピッキング報告に変えます。住所の正確さは <b>94%</b>。', run: function (a) {
        er.paint(a, ER_ALL); erEv(a, 0); erDots(a, 0); erM(a, 1, ER.fix1);
      }, wait: 3800 },
      { line: [2, 3], say: 'バージョン2は一般ベンチマークで <b>84 対 78</b>。喜んだチームは月曜の朝、<b>300 台すべて</b>に配布します。', run: function (a) {
        er.paint(a, ER_ALL + ' n'); erEv(a, 1); erDots(a, ER.dots, false); erM(a, 2, ER.fix1);
        er.say(a, 'n', 'purple', '一度に全端末、カナリアなし。そのベンチマークは大半が英語と一般知識です。');
      }, wait: 3600 },
      { line: [4], say: '11:00 には、作業員が修正する報告がずっと増えています：<b>100件あたり 6 → 19 件</b>。端末が送るのは件数だけで音声メモは送らないので、件数が警報になります。', run: function (a) {
        er.paint(a, ER_ALL + ' n'); erEv(a, 2); erDots(a, ER.dots, true); erM(a, 2, ER.fix2);
        er.say(a, 'n', 'red', 'プライバシーに配慮したテレメトリ：端末とモデルのバージョンごとに、スタッフが出力を修正した頻度。');
      }, wait: 3800 },
      { line: [2], say: '匿名化したメモ 200件をすばやく確認すると原因が分かりました。v2 は 3-12-5 のような<b>日本の番地</b>をうまく読めません。住所の正確さは <b>81%</b> です。', run: function (a) {
        er.paint(a, ER_ALL + ' n'); erEv(a, 2); erDots(a, ER.dots, true); erM(a, 2, ER.fix2);
        er.say(a, 'n', 'red', '94% → <b>81%</b>。これらの端末が絶対に正しくやるべき唯一の仕事で。');
      }, wait: 3800 },
      { line: [5], say: '13:30 に<b>ロールバック</b>します。v1 はまだ全端末に保存されていたので、夜にしか同期しない端末でも、設定フラグ1つで元に戻ります。', run: function (a) {
        er.paint(a, ER_ALL + ' n'); erEv(a, 3); erDots(a, 0); erM(a, 1, ER.fix1);
        er.say(a, 'n', 'green', '3B int4 のファイル2つ（各約 1.8 GB）は楽に収まります。直前の正常なモデルを残していたからこそ、ロールバックが数分で済みました。');
      }, wait: 3800 },
      { line: [1, 2], say: '<b>非難しない振り返り</b>で3つの原因が見つかります。テストセットに日本語の住所がほとんどなかった、一般的なスコアを証明とみなした、リリースを一度に全端末へ出した。', run: function (a) {
        er.paint(a, ER_ALL + ' n'); erEv(a, 4); erDots(a, 0); erM(a, 1, ER.fix1);
        er.say(a, 'n', 'amber', '誰がボタンを押したかではなく、<b>プロセス</b>の何が失敗したかを問いましょう。');
      }, wait: 3800 },
      { line: [7, 8, 20], say: '新ルール1：<b>関門</b>。どのモデルも、リリース前に実際の匿名化メモ 1,000件で 94% に届かなければなりません。v2 は不合格なので、出荷されることはなかったはずです。', run: function (a) {
        er.paint(a, ER_ALL + ' gates'); erEv(a, 4); erDots(a, 0); erM(a, 1, ER.fix1);
      }, wait: 3800 },
      { line: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19], say: 'ルール2：<b>段階</b>。端末の 5%（15 台）で2日、次に 25%、そして全台。修正が 100件あたり 8 を超えたら自動で止めます。', run: function (a) {
        er.paint(a, ER_ALL + ' gates'); erEv(a, 4); erDots(a, 1, false); erM(a, 1, ER.fix1);
        a.flash(er.id('d0'));
      }, wait: 4000 },
      { line: [13, 20], say: 'モデルの更新はソフトウェアのリリースです。関門を設け、段階を踏み、戻る道を残しましょう。', run: function (a) {
        er.paint(a, ER_ALL + ' moral'); erEv(a, 4); erDots(a, 0); erM(a, 1, ER.fix1);
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Client project: sizing an on-prem assistant ======================= */
  var OP = { staff: 400, active: 0.30, perHour: 6, busy: 15, slots: 8, kvSlot: 0.5, bar: 85, scoreA: 88, scoreB: 93, priceA: 9000, priceB: 22000 };
  var OP_RATE = OP.staff * OP.active * OP.perHour / 3600;
  var OP_CONC = OP_RATE * OP.busy, OP_KV = OP.slots * OP.kvSlot;
  var OP_A = { w: 8, kv: OP_KV, rt: 2, gpu: 24 }, OP_B = { w: 16, kv: 8, rt: 2, gpu: 48 };
  var opUsed = function (o) { return o.w + o.kv + o.rt; };
  if (!TLM.near(OP_RATE, 0.2) || !TLM.near(OP_CONC, 3) || OP_KV !== 4 || opUsed(OP_A) !== 14 || opUsed(OP_B) !== 26 ||
    opUsed(OP_B) <= 24 || 2 * OP.priceA !== 18000 || 2 * OP.priceB !== 44000) throw new Error('onprem-sizing: data drifted');
  var op = TLM.kit('tlocalmodel-op-', 'c0 c1 c2 ha sa la hb sb lb e0 e1 n moral');
  var OPP = 'tlocalmodel-op-';
  var opStacks = function (a) {
    TLM.stackSet(a, OPP, 'sa', 430, OP_A.gpu, [[OP_A.w, 'blue'], [OP_A.kv, 'purple'], [OP_A.rt, 'gray']]);
    TLM.stackSet(a, OPP, 'sb', 430, OP_B.gpu, [[OP_B.w, 'blue'], [OP_B.kv, 'purple'], [OP_B.rt, 'gray']]);
  };
  var opEval = function (a, on) {
    op.mset(a, 'e0', on ? OP.scoreA / 100 : 0, on ? OP.scoreA + '%' : '–', 'green');
    op.mset(a, 'e1', on ? OP.scoreB / 100 : 0, on ? OP.scoreB + '%' : '–', 'blue');
  };
  var OP_CALC = 'c0 c1 c2';

  S.push({
    level: 'pro', id: 'onprem-sizing', title: '顧客案件：オンプレミスのサイジング', pillar: 'コンサルティング', file: 'sizing.py',
    tag: '顧客の従業員数を<b>毎秒リクエスト数</b>に、次に<b>並列スロット</b>と GPU メモリに直し、顧客のテストに合格する最小の案を選びます。',
    code: [
      'STAFF, ACTIVE, PER_HOUR = 400, 0.30, 6',
      'rate = STAFF * ACTIVE * PER_HOUR / 3600',
      '# 0.2 requests per second at the peak hour',
      'busy = 15                 # s per answer (RAG)',
      'print(rate * busy)        # 3 at once (Little)',
      'SLOTS = 8                 # x2 headroom, round up',
      'kv = SLOTS * 0.5          # GiB at 4k context',
      '',
      'A = dict(w=8, kv=kv, rt=2, gpu=24)  # 8B 8-bit',
      'B = dict(w=16, kv=8, rt=2, gpu=48)  # 32B 4-bit',
      'for o in (A, B):',
      '    used = o["w"] + o["kv"] + o["rt"]',
      '    print(used, used <= o["gpu"])  # 14, 26',
      '',
      'BAR = 0.85                # 300 real JA questions',
      'score = {"A": 0.88, "B": 0.93}',
      'print([k for k in score if score[k] >= BAR])',
      '# both pass: choose A, two servers'
    ].join('\n'),
    html:
      op.card('c0', 16, 16, 310, 'ピーク負荷', '400 人 × 利用 30% × 1時間 6 問 = <b>0.2 req/s</b>', 'blue', 72) +
      op.card('c1', 16, 98, 310, '並列リクエスト', '0.2 req/s × 1件 15 s = <b>同時 3 件</b> → <b>8 スロット</b>を計画', 'purple', 72) +
      op.card('c2', 16, 180, 310, 'KV キャッシュ', '8 スロット × 0.5 GiB（4k コンテキスト）= <b>4 GiB</b>', 'amber', 72) +
      op.I('ha', 350, 16, '案 A・8B の 8 ビット・24 GiB GPU', { cls: 'tlocalmodel-hdr hidden' }) +
      TLM.stackHtml(OPP, 'sa', 350, 40, 430, 32, 3) +
      op.I('la', 350, 76, '重み 8 + KV 4 + ランタイム 2 = <b>14 GiB</b> ✓', { w: 430, cls: 'tlocalmodel-sub hidden' }) +
      op.I('hb', 350, 104, '案 B・32B の 4 ビット・48 GiB GPU', { cls: 'tlocalmodel-hdr hidden' }) +
      TLM.stackHtml(OPP, 'sb', 350, 128, 430, 32, 3) +
      op.I('lb', 350, 164, '重み 16 + KV 8 + ランタイム 2 = <b>26 GiB</b>（24 超）', { w: 430, cls: 'tlocalmodel-sub hidden' }) +
      op.meter('e0', 350, 196, 430, '案 A のスコア', { lw: 130, vw: 50 }) +
      op.meter('e1', 350, 234, 430, '案 B のスコア', { lw: 130, vw: 50 }) +
      op.note('n', 16, 280, 768) +
      op.moral('moral', 392, '実際の使われ方から見積もり、顧客自身の質問でテストし、合格する最小の構成を買う'),
    steps: [
      { line: [0], say: '従業員 400 人の製造業、Kawase 精機（架空）は、設計文書を対象にしたアシスタントを求めています。図面は<b>社外に出せない</b>ので、オンプレミスで動かす必要があります。', run: function (a) {
        op.paint(a, 'n');
        op.say(a, 'n', 'blue', '要件：日本語の文書、出典付きの回答、従業員約 400 人、<b>クラウドなし</b>。あなたの仕事は、サイジングと価格を入れた提案です。');
      }, wait: 3800 },
      { line: [0, 1, 2], say: 'モデルではなく<b>負荷</b>から始めます。最も忙しい時間に従業員の約 30% が使い、それぞれ 6 回質問すると、1時間に 720 件、つまり<b>毎秒 0.2 リクエスト</b>です。', run: function (a) {
        op.paint(a, 'c0 n');
        op.say(a, 'n', 'blue', '400 × 0.30 × 6 = 1時間 720 件 ÷ 3,600 = <b>' + OP_RATE.toFixed(1) + ' req/s</b>。実際の数字があれば顧客に聞きましょう。');
      }, wait: 3800 },
      { line: [3, 4, 5], say: '回答1件でサーバーは約 15 s 使われます。リトルの法則：処理中のリクエスト = 率 × 時間 = <b>3</b>。バースト用に倍にして <b>8 スロット</b>を計画します。', run: function (a) {
        op.paint(a, 'c0 c1 n');
        op.say(a, 'n', 'purple', '<b>L = λ × W</b> = 0.2 × 15 = ' + OP_CONC + ' が平均です。ピークは均一ではないので、平均より多めに見積もります。');
      }, wait: 3800 },
      { line: [6], say: 'スロットごとに専用の KV キャッシュが必要です。このモデルでは 4k コンテキストで 0.5 GiB なので、8 つで <b>4 GiB</b>。', run: function (a) {
        op.paint(a, OP_CALC + ' n');
        op.say(a, 'n', 'amber', '検索で取ってきた文章でプロンプトは長くなります。約 3,000 トークンのコンテキストと 400 トークンの回答なら 4k に収まります。');
      }, wait: 3400 },
      { line: [8, 10, 11, 12], say: '<b>案 A：</b>8B モデルの 8 ビット。重み 8 GiB + キャッシュ 4 GiB + ランタイム 2 GiB = <b>14 GiB</b>：24 GiB の GPU 1枚で余裕があります。', run: function (a) {
        op.paint(a, OP_CALC + ' ha sa la n'); opStacks(a);
        op.say(a, 'n', 'green', '10 GiB 空いているので、後からコンテキストを伸ばしたりスロットを増やしたりできます。');
      }, wait: 3800 },
      { line: [9, 10, 11, 12], say: '<b>案 B：</b>32B モデルの 4 ビット。層が2倍なのでキャッシュも2倍、<b>26 GiB</b>。48 GiB の GPU が必要で、費用は2倍以上です。', run: function (a) {
        op.paint(a, OP_CALC + ' ha sa la hb sb lb n'); opStacks(a);
        op.say(a, 'n', 'purple', '16 + 8 + 2 = <b>26 GiB</b> &gt; 24 なので、GPU を1段上げます。サーバー1台の価格例：A $9,000・B $22,000。');
      }, wait: 3800 },
      { line: [14, 15, 16], say: '次は決め手のテスト：顧客のエンジニアが書いた日本語の<b>実際の質問 300 件</b>を、顧客の文書に照らして採点します。基準は <b>85%</b>。', run: function (a) {
        op.paint(a, OP_CALC + ' ha sa la hb sb lb e0 e1 n'); opStacks(a); opEval(a, true);
        op.say(a, 'n', 'green', 'A: <b>' + OP.scoreA + '%</b> · B: <b>' + OP.scoreB + '%</b>。どちらも合格。B のほうが良いものの、基準を決めたのは顧客で、A はそれを満たしています。');
      }, wait: 4000 },
      { line: [17], say: '提案：<b>案 A のサーバー2台</b>（稼働1台、待機1台）で $18,000、B なら $44,000。基準が上がったときだけ、後で B にアップグレードします。', run: function (a) {
        op.paint(a, OP_CALC + ' ha sa la hb sb lb e0 e1 n'); opStacks(a); opEval(a, true);
        op.say(a, 'n', 'blue', '含めるもの：サイジングの計算、テスト結果、顧客が再実行できる受け入れテスト、そしてサーバーのパッチ適用と監視の担当者。');
      }, wait: 4000 },
      { line: [1, 4, 16], say: '負荷 → スロット → メモリ → テスト → 価格。どの段階も、顧客が確かめられる数字です。', run: function (a) {
        op.paint(a, OP_CALC + ' ha sa la hb sb lb e0 e1 moral'); opStacks(a); opEval(a, true);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hybrid-router': {
      facts: [
        ['エスカレーション', 'ローカルモデルが自信を持てないリクエストを、より強いモデルや人に回すこと。'],
        ['キャリブレーション', '確信度のスコアが現実と一致していること：0.8 と評価されたケースの約 80% が正しい。'],
        ['マスキング', 'データが外に出る前に個人情報をプレースホルダーに置き換え、後で元に戻すこと。'],
        ['エスカレーション率', 'クラウドに送るトラフィックの割合。コストを左右し、ドリフトの早期警報にもなります。']
      ],
      pitfalls: [
        'テストセットでキャリブレーションを確かめずに、モデルの生の確率を確信度として使う。',
        'マスキングを完全な匿名化とみなす：自由記述からでも個人を特定できます。',
        'しきい値を一度決めたきりで、エスカレーション率を二度と見ない。'
      ],
      uses: [
        '個人情報の大半を社内に置く必要がある保険会社、銀行、病院。',
        'よくある質問はローカルで答え、まれな質問をエスカレーションするヘルプデスク。',
        '端末上で小さなモデルを動かし、必要なときだけクラウドを呼ぶスマートフォンアプリ。'
      ],
      interview: [
        { q: 'エスカレーションのしきい値はどう選びますか？', a: 'ラベル付きテストセットを複数のしきい値で流し、正確さとエスカレーションの割合を記録して、品質基準を満たす中で最も安いしきい値を選びます。トラフィックが変わったら確認し直します。' },
        { q: 'エスカレーション率の上昇から何が分かりますか？', a: 'ローカルモデルが自信を持てないケースが増えています。多くは新しい話題や製品です。コストが上がるので、例示の追加、再学習、しきい値の調整を検討するサインです。' }
      ]
    },
    'edge-rollout': {
      facts: [
        ['リリースの関門', 'どの端末に届けるよりも前に、モデルが自社データで合格しなければならないテスト。'],
        ['段階的ロールアウト', 'まず端末の一部にリリースし、指標が健全なときだけ範囲を広げること。'],
        ['ロールバック', '直前の正常なバージョンに戻すこと。オフライン端末では、ローカルに保存しておきます。'],
        ['プライバシーに配慮したテレメトリ', 'ユーザーの内容ではなく、件数や率（100件あたりの修正数など）。']
      ],
      pitfalls: [
        '一般的なベンチマークを、狭いタスクや別の言語での証明として信じる。',
        '更新時に古いモデルファイルを置き換えてしまい、ロールバックに再ダウンロードが必要になる。',
        'デバッグのためにユーザーの生の内容を集め、ローカル化の根拠だったプライバシーの約束を破る。'
      ],
      uses: [
        '倉庫のハンディ端末、キオスク、車、スマートフォンのモデルを更新する。',
        'すぐには手が届かない端末にモデルを配布するすべてのチーム。',
        'インシデントの後にリリースルールを書く。'
      ],
      interview: [
        { q: '新しいモデルは公開ベンチマークで優れています。全員に配布しないのはなぜですか？', a: '公開ベンチマークは、自社のタスク、言語、データをカバーしていないことがあります。自社のテストセットで関門を設け、自動停止付きで段階的に展開し、ロールバック用に古いモデルを残します。' },
        { q: 'オンデバイスモデルは何を送り返すべきですか？', a: 'ユーザーの内容なしで健全性を判断するのに必要なものだけ：バージョン、エラーと修正の件数、レイテンシ、クラッシュ率。それ以上は同意と明確な理由が必要です。' }
      ]
    },
    'onprem-sizing': {
      facts: [
        ['リトルの法則', '平均処理中リクエスト数 = 到着率 × 1件あたりの平均時間（L = λW）。'],
        ['スロット', 'サーバーが並列に処理するリクエスト数。それぞれに専用の KV キャッシュが必要です。'],
        ['余裕（ヘッドルーム）', 'バースト、成長、障害に備えた、平均を上回る追加の容量。'],
        ['受け入れテスト', 'システムを受け入れるかどうかを決める、顧客と合意したテストセット。']
      ],
      pitfalls: [
        '顧客の負荷と品質基準ではなく、お気に入りのモデルから始める。',
        '平均で見積もり、月曜朝のピークで失敗する。',
        '提案から運用を外す：パッチ適用、監視、モデルの更新には時間がかかります。'
      ],
      uses: [
        '製造、金融、医療、行政向けのオンプレミスアシスタントの提案。',
        '冗長化のため、大きな GPU 1枚か小さめのサーバー2台かを選ぶ。',
        'ハードウェアの予算を、顧客が確かめられる数字で説明する。'
      ],
      interview: [
        { q: '社内アシスタントに必要な GPU の数はどう見積もりますか？', a: 'ピーク時のリクエスト率と1件あたりの時間を見積もり、リトルの法則で並列リクエスト数を出し、余裕を加えます。そしてモデルの案ごとに重み、スロットあたりの KV キャッシュ、ランタイムを足し、GPU メモリと品質テストに照らして確認します。' },
        { q: 'どちらの案も顧客のテストに合格しました。どちらを提案しますか？', a: '合意した基準を満たす小さく安いほうを、大きいほうをアップグレードの道として、冗長化と運用計画も添えて提案します。' }
      ]
    }
  });
})();
