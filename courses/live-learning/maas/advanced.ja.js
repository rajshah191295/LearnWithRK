/* Mobility & MaaS track: Advanced lessons (level 'adv'): the rules on who may carry paying passengers (with the
 * Japan changes of 2023–2024), dynamic pricing with its feedback loop and limits, and an AI use case:
 * forecasting demand to rebalance shared scooters, judged in rides and yen.
 * Stage is 800 x 450 px. NOTES panel; steps find note lines by fixed keys (notes().at). Every step paints its
 * full end state (kit().paint). All numbers come from the fixed data below, with checks that throw on drift.
 * Laws are described as of 2026, by structure only. General education, not legal advice.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared) + advanced.css; every class and id starts with tmaas-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return (n < 0 ? '−' : '') + '¥' + Math.abs(Math.round(n)).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="tmaas-li' + (c ? ' tmaas-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key (survives translation) */
  var notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': no note line ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  /* one lesson's stage kit: every id is tmaas-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'tmaas-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral tmaas-moral hidden' }); },
      paint: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        var off = all.filter(function (x) { return !keep[x]; }), sh = all.filter(function (x) { return keep[x]; });
        if (off.length) a.hide(off);
        if (sh.length) a.show(sh);
      },
      wires: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        wl.forEach(function (x) { if (keep[x]) a.draw(x); else a.rm(x, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(id(k), TONES); if (t) a.add(id(k), t); },
      mark: function (a, keys, on, c) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        ids(keys).forEach(function (x) { if (keep[x]) a.add(x, c); else a.rm(x, c); });
      }
    };
  };
  var list = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); };
  var S = [];


  /* ======================= 1. Rules of the road: regulation ======================= */
  var N1 = notes('maas-rules', [
    ['h', '# 有償の旅客輸送には許可が必要'],
    ['taxi', 'タクシー・バス事業者は許可制。運転手は第二種免許を持つ'],
    ['shiro', '日本: 許可なく自家用車で有償の旅客を運ぶのは違法（白タク）'],
    ['b1', ''],
    ['h2', '# 日本は二つの扉を開いた'],
    ['jrs', '2024年: タクシー会社が決められた地域・時間帯で自家用車と一般ドライバーを使える'],
    ['pub', '交通が不足する地域では、市町村やNPOが自家用車で有償運送できる'],
    ['b2', ''],
    ['h3', '# その他の手段'],
    ['share', 'カーシェアはレンタカー扱いで、その許可が必要'],
    ['sc', '2023年7月から: 特定小型の電動キックボード、16歳以上、免許不要、最高20 km/h、ヘルメットは努力義務'],
    ['b3', ''],
    ['h4', '# データのルール'],
    ['data', '移動・位置データは個人情報: 目的、同意、保存期間'],
    ['b4', ''],
    ['h5', '# 2026年時点。開始前に必ず最新のルールを確認']
  ]);
  /* rows: [icon, mode, status text, tone] */
  var RG = [
    ['🚕', 'タクシー', '事業許可＋第二種運転免許', 'green'],
    ['🚗', '自家用車の有償送迎', '許可なしは不可（白タク）', 'red'],
    ['🏢', '日本版ライドシェア', 'タクシー会社が一般ドライバーを運行 · 地域・時間帯限定', 'amber'],
    ['🏘️', '公共ライドシェア', '市町村・NPO · 交通が不足する地域', 'amber'],
    ['🔑', 'カーシェア', 'レンタカー許可 · 利用者は普通免許', 'blue'],
    ['🛴', '特定小型キックボード', '16歳以上 · 免許不要 · 最高20 km/h', 'purple']
  ];
  var RG_CHK = ['その手段の許可・免許', '有償の乗客をカバーする保険', '個人情報: 目的、同意、削除', 'アクセシビリティと電話サポート', '市町村・地元事業者との合意'];
  if (RG.length !== 6 || RG_CHK.length !== 5) throw new Error('maas-rules: data drifted');
  var k1 = kit('rg');
  var RG_Y = function (k) { return 22 + k * 60; };
  var RG_ROWS = list('r', 6), RG_VALS = list('v', 6);
  var rgOn = function (a, n) {
    var on = [];
    for (var k = 0; k < n; k++) on.push('r' + k + ' v' + k);
    return on.join(' ');
  };
  var rgSel = function (a, k) { k1.mark(a, RG_ROWS, k < 0 ? '' : 'r' + k, 'tmaas-on'); };
  var rgInfo = function (a, title, body, tone) { a.text(k1.id('info'), hd(title) + body); k1.tone(a, 'info', tone || 'gray'); };
  S.push({
    level: 'adv', id: 'maas-rules', title: '交通のルール: 許可、ライドシェア、キックボード', pillar: '規制', file: 'rules.md',
    tag: 'モビリティでは、<b>誰が有償で人を運べるか</b>を法律が決めます。日本ではルールが段階的に開かれてきました。',
    code: N1.code,
    html: RG.map(function (r, k) {
        return k1.box('r' + k, 16, RG_Y(k), '<span class="tmaas-ico">' + r[0] + '</span><span><b>' + r[1] + '</b></span>', { w: 196, h: 50, cls: 'tmaas-node tmaas-row ' + r[3] }) +
          k1.box('v' + k, 222, RG_Y(k), r[2], { w: 236, h: 50, cls: 'tmaas-verdict ' + r[3] });
      }).join('') +
      k1.box('info', 476, 22, '', { w: 308, cls: 'card tmaas-card gray' }) +
      k1.box('chk', 476, 22, hd('開始前の5つのチェック') + RG_CHK.map(function (c, k) { return li('☐ ' + c); }).join(''), { w: 308, cls: 'card tmaas-card green' }) +
      k1.moral('抜け道に合わせてアプリを作らず、法律に合わせてサービスを設計する', 392),
    steps: [
      { line: N1.at('h', 'taxi'), say: 'お金をもらって人を運ぶことは、どこでも<b>規制</b>されています。タクシーには事業許可が、運転手には<b>第二種免許</b>が必要です。', run: function (a) {
        k1.paint(a, rgOn(a, 1) + ' info'); rgSel(a, 0);
        rgInfo(a, 'ルールがある理由', li('安全: 訓練された運転手、点検された車両。') + li('乗客のための保険。') + li('公正な運賃と、誰にでも提供されるサービス。'), 'green');
      }, wait: 3800 },
      { line: N1.at('shiro'), say: '日本では、許可なく自家用車で有償の乗客を運ぶことは違法です。よく知られた<b>白タク</b>です。', run: function (a) {
        k1.paint(a, rgOn(a, 2) + ' info'); rgSel(a, 1);
        rgInfo(a, '海外の配車サービスが日本で違って見えた理由', li('日本のアプリは主に<b>許可を持つタクシー</b>を配車します。') + li('海外で一般的な、一般ドライバーによる配車は認められていませんでした。'), 'red');
      }, wait: 4000 },
      { line: N1.at('h2', 'jrs'), say: '<b>2024年</b>、日本はタクシーが足りない地域と時間帯に限り、タクシー会社が<b>自家用車と一般ドライバー</b>を使うことを認めました。責任はタクシー会社が負います。', run: function (a) {
        k1.paint(a, rgOn(a, 3) + ' info'); rgSel(a, 2);
        rgInfo(a, '日本版ライドシェア（2024年）', li('タクシー会社が運転手を教育し、車両を点検し、運行を管理します。') + li('不足のある地域・曜日・時間帯に限られます。'), 'amber');
      }, wait: 4200 },
      { line: N1.at('pub'), say: '<b>公共ライドシェア</b>では、バスやタクシーが不足する地域で、市町村やNPOが自家用車による有償送迎を行えます。高齢の住民向けが多くあります。', run: function (a) {
        k1.paint(a, rgOn(a, 4) + ' info'); rgSel(a, 3);
        rgInfo(a, '公共ライドシェア', li('市町村や非営利団体が運営し、営利目的ではありません。') + li('地方や観光地の空白を埋めます。'), 'amber');
      }, wait: 4000 },
      { line: N1.at('h3', 'share'), say: '<b>カーシェア</b>はレンタカー扱いです。事業者はその許可が必要で、会員は普通免許で運転します。', run: function (a) {
        k1.paint(a, rgOn(a, 5) + ' info'); rgSel(a, 4);
        rgInfo(a, 'カーシェア', li('会員は最初に一度だけ審査（免許、支払い）を受け、その後はアプリで解錠します。') + li('事業者が車両の点検と保険を維持します。'), 'blue');
      }, wait: 3800 },
      { line: N1.at('sc'), say: '<b>2023年7月</b>から、小型の電動キックボードは新しい区分になりました。<b>16歳以上</b>なら免許は不要で、最高速度は<b>20 km/h</b>、ヘルメットは努力義務です。', run: function (a) {
        k1.paint(a, rgOn(a, 6) + ' info'); rgSel(a, 5);
        rgInfo(a, '特定小型キックボード（2023年）', li('ナンバープレートと保険は引き続き必要です。') + li('シェア事業者はアプリで速度制限や駐車ルールを追加しました。'), 'purple');
      }, wait: 4200 },
      { line: N1.at('h4', 'data'), say: 'どの手段も<b>位置データ</b>を集めます。これは個人情報です。目的を示し、同意を得て、決めた時期に削除します。', run: function (a) {
        k1.paint(a, rgOn(a, 6) + ' info'); rgSel(a, -1);
        rgInfo(a, 'データのルールはすべての行に適用', li('日本: 個人情報保護法（APPI）。') + li('EUの利用者: GDPR。') + li('合意がない限り、市町村へは集計した形でのみ移動データを共有する。'), 'gray');
      }, wait: 4200 },
      { line: N1.at('h5'), say: 'ルールは変わります。実際のチームはどのルールにも<b>「時点」</b>を書き、開始前に当局や弁護士と最新の条文を確認します。', run: function (a) {
        k1.paint(a, rgOn(a, 6) + ' info'); rgSel(a, -1);
        rgInfo(a, '2026年時点', li('このレッスンは仕組みを説明するもので、法律の条文ではありません。') + li('一般的な学習用の内容で、法的助言ではありません。'), 'amber');
      }, wait: 3800 },
      { line: N1.at('h5'), say: 'これを<b>開始前チェックリスト</b>にします。許可、保険、データ、アクセシビリティ、地元との合意を、最初の1回の乗車より前に。', run: function (a) {
        k1.paint(a, rgOn(a, 6) + ' chk moral'); rgSel(a, -1);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Dynamic pricing: surge and its limits ======================= */
  var N2 = notes('maas-pricing', [
    ['h', '# サージ料金は需要と供給をつり合わせる'],
    ['ratio', '比率 = 待っている依頼 ÷ 空いているドライバー（ゾーンごと）'],
    ['rule', '倍率 = 1 + 0.5 × (比率 − 1)、1.0から上限2.0の間'],
    ['b1', ''],
    ['h2', '# 両側が反応する'],
    ['ride', '待つ、または別の手段を選ぶ利用者もいる'],
    ['drv', 'ドライバーは高い料金のほうへ移動する'],
    ['loop', '比率が下がり、倍率も下がる: フィードバックループ'],
    ['b2', ''],
    ['h3', '# 限度'],
    ['cap', '上限、緊急時はサージなし、予約前に料金を表示'],
    ['reg', '運賃が規制されている所（日本のタクシーなど）ではサージは限られる']
  ]);
  /* zones at 18:00 in the rain: [name, open requests, free drivers] */
  var DY = [['駅', 60, 20], ['オフィス街', 30, 25], ['郊外', 12, 15]];
  var DY_BASE = 2000, DY_CAP = 2.0;
  var mult = function (r) { return Math.min(DY_CAP, Math.max(1, Math.round((1 + 0.5 * (r - 1)) * 100) / 100)); };
  var DY_R = DY.map(function (z) { return Math.round(z[1] / z[2] * 100) / 100; });
  var DY_M = DY_R.map(mult);
  /* after 10 minutes: 30% of station riders wait, 5 suburb drivers move to the station */
  var DY_REQ2 = Math.round(DY[0][1] * 0.7), DY_MOVE = 5;
  var DY_R2 = [Math.round(DY_REQ2 / (DY[0][2] + DY_MOVE) * 100) / 100, DY_R[1], Math.round(DY[2][1] / (DY[2][2] - DY_MOVE) * 100) / 100];
  var DY_M2 = DY_R2.map(mult);
  if (DY_R.join() !== '3,1.2,0.8' || DY_M.join() !== '2,1.1,1' || DY_REQ2 !== 42 || DY_R2.join() !== '1.68,1.2,1.2' || DY_M2.join() !== '1.34,1.1,1.1') throw new Error('maas-pricing: data drifted');
  var k2 = kit('dy');
  var DY_X = function (k) { return 16 + k * 260; }, DY_BPX = 3;
  var DY_Z = list('z', 3), DY_Q = list('q', 3), DY_D = list('d', 3), DY_RA = list('ra', 3), DY_P = list('p', 3);
  var dyZones = function (a, req, drv, ratio, m, showR, showP) {
    DY.forEach(function (z, k) {
      a.css(k2.id('q' + k), 'width', (req[k] * DY_BPX) + 'px'); a.text(k2.id('q' + k), '<span>' + req[k] + '</span>');
      a.css(k2.id('d' + k), 'width', (drv[k] * DY_BPX) + 'px'); a.text(k2.id('d' + k), '<span>' + drv[k] + '</span>');
      a.text(k2.id('ra' + k), showR ? '比率 <b>' + ratio[k] + '</b> → ×' + m[k].toFixed(2) : '');
      a.text(k2.id('p' + k), showP ? yen(DY_BASE * m[k]) : '');
      k2.tone(a, 'p' + k, m[k] >= 1.5 ? 'red' : m[k] > 1 ? 'amber' : 'green');
    });
  };
  var DY_REQ = DY.map(function (z) { return z[1]; }), DY_DRV = DY.map(function (z) { return z[2]; });
  var DY_DRV2 = [DY_DRV[0] + DY_MOVE, DY_DRV[1], DY_DRV[2] - DY_MOVE], DY_REQS2 = [DY_REQ2, DY_REQ[1], DY_REQ[2]];
  var dyInfo = function (a, title, body, tone) { a.text(k2.id('info'), hd(title) + body); k2.tone(a, 'info', tone || 'gray'); };
  var DY_ALL = DY_Z + ' ' + DY_Q + ' ' + DY_D + ' ' + list('ql', 3) + ' ' + list('dl', 3);
  S.push({
    level: 'adv', id: 'maas-pricing', title: 'ダイナミックプライシング: サージとその限度', pillar: '料金設定', file: 'surge.md',
    tag: 'サージは<b>依頼がドライバーを上回る</b>場所で料金を上げます。両側が反応し、料金はまた下がります。',
    code: N2.code,
    html: DY.map(function (z, k) {
        var x = DY_X(k);
        return k2.box('z' + k, x, 18, '<b>' + z[0] + '</b>', { w: 248, h: 238, cls: 'tmaas-zone' }) +
          k2.box('ql' + k, x + 12, 56, '🙋 待っている依頼', { w: 220, cls: 'tmaas-ax' }) +
          k2.box('q' + k, x + 12, 74, '', { w: 10, h: 28, cls: 'tmaas-bar blue' }) +
          k2.box('dl' + k, x + 12, 114, '🚗 空きドライバー', { w: 220, cls: 'tmaas-ax' }) +
          k2.box('d' + k, x + 12, 132, '', { w: 10, h: 28, cls: 'tmaas-bar amber' }) +
          k2.box('ra' + k, x + 12, 176, '', { w: 224, cls: 'tmaas-cap' }) +
          k2.box('p' + k, x + 44, 204, '', { w: 160, cls: 'tmaas-tag' });
      }).join('') +
      k2.box('info', 16, 270, '', { w: 768, cls: 'card tmaas-card gray' }) +
      k2.moral('サージは両側へのシグナル。人が受け入れられる限度が必要'),
    steps: [
      { line: N2.at('h'), say: '18時、雨です。各ゾーンに<b>待っている依頼</b>と<b>空いているドライバー</b>があり、駅では依頼がドライバーを大きく上回っています。', run: function (a) {
        k2.paint(a, DY_ALL + ' info'); dyZones(a, DY_REQ, DY_DRV, DY_R, DY_M, false, false);
        dyInfo(a, '今日はどこも同じ運賃', li('基本運賃 ' + yen(DY_BASE) + '。駅の利用者は待ち、郊外のドライバーは手持ちぶさたです。'));
      }, wait: 3800 },
      { line: N2.at('ratio'), say: 'システムはゾーンごとに<b>比率</b>（依頼 ÷ ドライバー）を計算します。駅 ' + DY_R[0] + '、オフィス街 ' + DY_R[1] + '、郊外 ' + DY_R[2] + '.', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' info'); dyZones(a, DY_REQ, DY_DRV, DY_R, DY_M, true, false);
        dyInfo(a, '比率 = 依頼 ÷ ドライバー', li('1より上: 利用者が待つ。1より下: ドライバーが待つ。'));
      }, wait: 3800 },
      { line: N2.at('rule'), say: '簡単なルールで比率を<b>倍率</b>に変えます。1.0未満にはならず、上限は<b>' + DY_CAP.toFixed(1) + '</b>です。駅は上限に達します。', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' info'); dyZones(a, DY_REQ, DY_DRV, DY_R, DY_M, true, false);
        dyInfo(a, '倍率のルール', li('倍率 = 1 + 0.5 × (比率 − 1)、1.0から2.0の間に収める。') + li('駅: 1 + 0.5 × 2 = 2.0（上限）。'), 'amber');
      }, wait: 4000 },
      { line: N2.at('rule'), say: '料金はこうなります: <b>' + yen(DY_BASE * DY_M[0]) + '</b>（駅）、 ' + yen(DY_BASE * DY_M[1]) + ' （オフィス街）、郊外は通常の ' + yen(DY_BASE) + ' 。', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' ' + DY_P + ' info'); dyZones(a, DY_REQ, DY_DRV, DY_R, DY_M, true, true);
        dyInfo(a, '予約前に料金を表示', li('利用者は最初に総額を見て決めます。'));
      }, wait: 3800 },
      { line: N2.at('h2', 'ride'), say: '駅の利用者の一部は<b>待つ</b>か電車に切り替えます。依頼は ' + DY[0][1] + ' → <b>' + DY_REQ2 + '</b>。', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' ' + DY_P + ' info'); dyZones(a, DY_REQS2, DY_DRV, DY_R, DY_M, true, true);
        dyInfo(a, '利用者が反応', li('駅の依頼の30%が取り消し・先送りに。'), 'blue');
      }, wait: 3800 },
      { line: N2.at('drv'), say: 'ドライバーも反応します。<b>' + DY_MOVE + ' 人のドライバー</b>が静かな郊外を離れ、1回の乗車の収入が多い駅へ向かいます。', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' ' + DY_P + ' info'); dyZones(a, DY_REQS2, DY_DRV2, DY_R, DY_M, true, true);
        dyInfo(a, 'ドライバーが反応', li('誰が指示しなくても、供給が最も必要な場所へ動きます。'), 'amber');
        a.send(k2.id('d2'), k2.id('d0'), '🚗 ×' + DY_MOVE, 'amber');
      }, wait: 4000 },
      { line: N2.at('loop'), say: '駅の比率は<b>' + DY_R2[0] + '</b>に下がり、倍率は<b>×' + DY_M2[0].toFixed(2) + '</b>: ' + yen(DY_BASE * DY_M2[0]) + '。今度は郊外が少しサージします。', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' ' + DY_P + ' info'); dyZones(a, DY_REQS2, DY_DRV2, DY_R2, DY_M2, true, true);
        dyInfo(a, 'フィードバックループ', li('料金 → 行動 → 新しい比率 → 新しい料金、を1〜2分ごとに。') + li('平滑化で料金が上下に飛ぶのを防ぎます。'), 'green');
      }, wait: 4200 },
      { line: N2.at('h3', 'cap', 'reg'), say: 'サージには<b>限度</b>が必要です。上限、緊急時はサージなし、料金を先に表示。日本のタクシーのように運賃が規制されている所では、サージは限られます。', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' ' + DY_P + ' info'); dyZones(a, DY_REQS2, DY_DRV2, DY_R2, DY_M2, true, true);
        dyInfo(a, '限度', li('公平さ: 嵐や災害は値上げの機会ではない。') + li('信頼: 予想外の料金は利用者を永遠に失う。') + li('ルール: 認可運賃が料金の変動幅を制限する。'), 'red');
      }, wait: 4400 },
      { line: N2.at('loop', 'cap'), say: 'うまく使えば、サージは<b>シグナル</b>です。ドライバーを呼び込み、需要を分散させます。下手に使えば、便乗値上げの見出しになります。', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' ' + DY_P + ' moral'); dyZones(a, DY_REQS2, DY_DRV2, DY_R2, DY_M2, true, true);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. AI use case: forecast demand, rebalance scooters ======================= */
  var N3 = notes('maas-ai', [
    ['h', '# 明日の利用者がいる場所にキックボードを置く'],
    ['in', '入力: ゾーン・時間帯別の過去の乗車、天気、カレンダー、イベント'],
    ['fc', '予測: 朝7〜9時のゾーン別乗車数'],
    ['gap', 'ギャップ = 予測 − 今夜そこに駐車している台数'],
    ['plan', '計画: 余っているゾーンから不足ゾーンへバンで移動、1回15台'],
    ['b1', ''],
    ['h2', '# うまくいったか？'],
    ['err', '予測と実績を比べる: ゾーン別の誤差、MAPE'],
    ['val', '価値 = 救えた乗車 × 運賃 − バンの費用'],
    ['b2', ''],
    ['h3', '# リスク'],
    ['risk', 'イベントの日、履歴のない新ゾーン、混雑地域への偏り'],
    ['human', '人のチェックと、簡単な代替プランを残す']
  ]);
  /* zones: [name, forecast, parked tonight, actual next morning, x, y] */
  var FC = [['駅', 48, 20, 44, 40, 40], ['大学', 30, 25, 33, 270, 40], ['川沿い', 10, 30, 9, 40, 200], ['モール', 12, 25, 14, 270, 200]];
  var FC_VAN = 15, FC_FARE = 200, FC_TRIP = 1500;
  /* moves: [from, to, scooters] */
  var FC_MV = [[2, 0, 20], [3, 0, 8], [3, 1, 5]];
  var FC_AFTER = FC.map(function (z) { return z[2]; });
  FC_MV.forEach(function (m) { FC_AFTER[m[0]] -= m[2]; FC_AFTER[m[1]] += m[2]; });
  var FC_GAP = FC.map(function (z) { return z[1] - z[2]; });
  var FC_VTRIPS = Math.ceil(20 / FC_VAN) + Math.ceil(13 / FC_VAN); /* riverside 20; mall 8 + 5 in one van */
  var lost = function (park) { return sum(FC.map(function (z, k) { return Math.max(0, z[3] - park[k]); })); };
  var FC_LOST0 = lost(FC.map(function (z) { return z[2]; })), FC_LOST1 = lost(FC_AFTER);
  var FC_ERR = FC.map(function (z) { return Math.abs(z[1] - z[3]); });
  var FC_MAPE = Math.round(1000 * sum(FC.map(function (z, k) { return FC_ERR[k] / z[3]; })) / FC.length) / 10;
  var FC_GAIN = (FC_LOST0 - FC_LOST1) * FC_FARE, FC_COST = FC_VTRIPS * FC_TRIP, FC_NET = FC_GAIN - FC_COST;
  if (sum(FC.map(function (z) { return z[1]; })) !== 100 || sum(FC_AFTER) !== 100 || FC_AFTER.join() !== '48,30,10,12' || FC_GAP.join() !== '28,5,-20,-13' ||
      FC_VTRIPS !== 3 || FC_LOST0 !== 32 || FC_LOST1 !== 5 || FC_ERR.join() !== '4,3,1,2' || FC_MAPE !== 10.9 || FC_GAIN !== 5400 || FC_COST !== 4500 || FC_NET !== 900) throw new Error('maas-ai: data drifted');
  var k3 = kit('fc');
  var FC_ZB = list('z', 4);
  var fcZones = function (a, park, mode) {
    FC.forEach(function (z, k) {
      var t = '<b>' + z[0] + '</b>' + '<small>🛴 駐車: <b>' + park[k] + '</b></small>';
      if (mode === 'fc' || mode === 'gap' || mode === 'plan') t += '<small>予測: <b>' + z[1] + '</b></small>';
      if (mode === 'gap') t += '<small>' + (FC_GAP[k] > 0 ? '不足 <b>' + FC_GAP[k] + '</b>' : '余り <b>' + (-FC_GAP[k]) + '</b>') + '</small>';
      if (mode === 'act') t += '<small>予測 ' + z[1] + ' · 実績 <b>' + z[3] + '</b></small>';
      a.text(k3.id('z' + k), t);
      k3.tone(a, 'z' + k, mode === 'gap' ? (FC_GAP[k] > 0 ? 'red' : 'green') : mode === 'act' ? 'blue' : 'gray');
    });
  };
  var fcInfo = function (a, title, body, tone) { a.text(k3.id('info'), hd(title) + body); k3.tone(a, 'info', tone || 'gray'); };
  S.push({
    level: 'adv', id: 'maas-ai', title: 'AIの活用例: 需要を予測してキックボードを再配置', pillar: 'AI', file: 'forecast.md',
    tag: '需要予測に価値が生まれるのは、それに基づく車両の移動が<b>バンの費用より多くの乗車を救う</b>ときだけです。',
    code: N3.code,
    html: k3.box('map', 20, 20, '', { w: 460, h: 340, cls: 'tmaas-map' }) +
      svg(k3.wire('m0', 'M 135 200 L 135 152', { cls: 'tmaas-wg tmaas-thick' }) + k3.wire('m1', 'M 290 200 L 228 152', { cls: 'tmaas-wg tmaas-thick' }) +
        k3.wire('m2', 'M 365 200 L 365 152', { cls: 'tmaas-wg tmaas-thick' })) +
      FC.map(function (z, k) { return k3.box('z' + k, z[4], z[5], '', { w: 190, h: 110, cls: 'tmaas-zone' }); }).join('') +
      k3.box('ml0', 146, 163, '20 (×2)', { w: 76, cls: 'tmaas-tag green' }) +
      k3.box('ml1', 252, 163, '8', { w: 36, cls: 'tmaas-tag green' }) +
      k3.box('ml2', 376, 163, '5', { w: 36, cls: 'tmaas-tag green' }) +
      k3.box('feat', 500, 20, hd('モデルの入力') + '<div class="tmaas-chips"><span>📈 ゾーン・時間帯別の乗車</span><span>🌧️ 天気</span><span>📅 曜日・祝日</span><span>🎓 大学の学期</span><span>🎪 イベント</span></div>', { w: 284, cls: 'card tmaas-card purple' }) +
      k3.box('info', 500, 190, '', { w: 284, cls: 'card tmaas-card gray' }) +
      k3.moral('予測し、動き、測る: お金を生むのはモデルではなく行動'),
    steps: [
      { line: N3.at('h'), say: '今夜、100台のキックボードが4つのゾーンに止まっています。多くは昨夜の乗車が終わった<b>川沿い</b>と<b>モール</b>にあります。', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' info'); k3.wires(a, ''); fcZones(a, FC.map(function (z) { return z[2]; }), '');
        fcInfo(a, '夜のあいだ', li('利用者は次の乗車が始まる場所ではなく、自分の乗車が終わった場所に置いていきます。'));
      }, wait: 3800 },
      { line: N3.at('in'), say: 'モデルはゾーン・時間帯別の<b>過去の乗車</b>に加え、天気、カレンダー、大学の学期、イベントから学びます。', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' feat info'); k3.wires(a, ''); fcZones(a, FC.map(function (z) { return z[2]; }), '');
        fcInfo(a, '特徴量', li('良い入力の単純なモデルは、質の低いデータの複雑なモデルにしばしば勝ちます。'), 'purple');
      }, wait: 3800 },
      { line: N3.at('fc'), say: '朝の乗車を予測します: <b>' + FC[0][1] + '</b>（駅）、 ' + FC[1][1] + ' （大学）、川沿いとモールはわずかです。', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' feat info'); k3.wires(a, ''); fcZones(a, FC.map(function (z) { return z[2]; }), 'fc');
        fcInfo(a, '予測 7〜9時', FC.map(function (z) { return fld(z[0], z[1] + ' 回'); }).join(''), 'blue');
      }, wait: 3800 },
      { line: N3.at('gap'), say: '<b>ギャップ</b>が問題を示します。駅は<b>' + FC_GAP[0] + '</b>台不足、一方で川沿いは ' + (-FC_GAP[2]) + ' 台余っています。', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' info'); k3.wires(a, ''); fcZones(a, FC.map(function (z) { return z[2]; }), 'gap');
        fcInfo(a, 'ギャップ = 予測 − 駐車台数', FC.map(function (z, k) { return fld(z[0], (FC_GAP[k] > 0 ? '+' : '') + FC_GAP[k]); }).join(''), 'red');
      }, wait: 3800 },
      { line: N3.at('plan'), say: '夜間スタッフは33台を<b>' + FC_VTRIPS + ' 回のバン輸送</b>（1回最大 ' + FC_VAN + '台）で動かします。川沿いから20台、モールから13台です。', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' info ml0 ml1 ml2'); k3.wires(a, 'm0 m1 m2'); fcZones(a, FC_AFTER, 'plan');
        fcInfo(a, '再配置計画', fld('川沿い → 駅', '20（バン2回）') + fld('モール → 駅', '8') + fld('モール → 大学', '5（同じバン）') + fld('バン輸送の回数', FC_VTRIPS), 'green');
      }, wait: 4200 },
      { line: N3.at('h2', 'err'), say: '翌朝、実際の乗車は予測に近く、誤差は ' + FC_ERR.join(', ') + 'でした。平均誤差（<b>MAPE</b>）は<b>' + FC_MAPE + '%</b>です。', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' info'); k3.wires(a, ''); fcZones(a, FC_AFTER, 'act');
        fcInfo(a, '予測と実績', FC.map(function (z, k) { return fld(z[0], z[1] + ' 対 ' + z[3] + ' (誤差 ' + FC_ERR[k] + ')'); }).join('') + fld('MAPE', FC_MAPE + '%'), 'blue');
      }, wait: 4200 },
      { line: N3.at('val'), say: '移動しなければ<b>' + FC_LOST0 + ' 回の乗車</b>がキックボードを見つけられませんでした。今はわずか ' + FC_LOST1 + '回です。これで ' + yen(FC_GAIN) + 'の収入、バンの費用は ' + yen(FC_COST) + '、差し引き<b>' + yen(FC_NET) + '</b>。', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' info'); k3.wires(a, ''); fcZones(a, FC_AFTER, 'act');
        fcInfo(a, 'ある朝の価値', fld('移動前の取りこぼし', FC_LOST0) + fld('移動後の取りこぼし', FC_LOST1) + fld('増えた運賃収入', yen(FC_GAIN)) + fld('バンの費用', '−' + yen(FC_COST)) + fld('<b>差し引き</b>', '<b>' + yen(FC_NET) + '</b>'), 'green');
      }, wait: 4400 },
      { line: N3.at('h3', 'risk', 'human'), say: '利益は薄いので<b>リスク</b>が重要です。イベントの日、履歴のない新ゾーン、そしてすでに混んでいる地域だけに役立つモデル。', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' info'); k3.wires(a, ''); fcZones(a, FC_AFTER, 'act');
        fcInfo(a, 'ガードレール', li('バンが出る前に担当者が計画を確認する。') + li('代替: データがないときは先週の平均を使う。') + li('売上だけでなく、静かな地域のサービスも確認する。'), 'amber');
      }, wait: 4200 },
      { line: N3.at('val', 'human'), say: 'モビリティのAIが利益を生むのは、<b>行動</b>を変え、その結果を予測精度だけでなく乗車数と円で<b>測る</b>ときです。', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' feat moral'); k3.wires(a, ''); fcZones(a, FC_AFTER, 'act');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'maas-rules': {
      facts: [
        ['白タク（しろタク）', '許可のないタクシー。許可なく自家用車で有償の乗客を運ぶことで、日本では違法です。'],
        ['日本版ライドシェア（2024年）', 'タクシーが不足する地域と時間帯に、タクシー会社が自家用車と一般ドライバーを使え、その責任を負います。'],
        ['公共ライドシェア', 'バスやタクシーが不足する地域で、市町村や非営利団体が運営する自家用車による有償運送。'],
        ['特定小型原動機付自転車（2023年）', '16歳以上、免許不要、最高20 km/h、ヘルメットは努力義務。ナンバーと保険は必要。'],
        ['APPI', '日本の個人情報保護法。位置データや移動データも対象です。']
      ],
      pitfalls: [
        'その国で誰が有償で人を運べるかを確かめずに、海外のビジネスモデルをまねる。',
        '「時点」と当局への確認の代わりに、正確な条文をレッスンや提案書に書き込む。',
        '名前がないから位置データは匿名だと考える。自宅と職場の往復で人は特定できる。'
      ],
      uses: [
        '設計に入る前に、新しいモビリティの案に法的な障害がないか確認する。',
        '日本の配車サービスがなぜタクシー会社を通じて動くのかを、海外の顧客に説明する。',
        '提案書の規制の章と開始前チェックリストを書く。'
      ],
      interview: [
        { q: '日本の配車アプリが主にタクシーを配車してきたのはなぜですか？', a: '許可なく自家用車で有償の乗客を運ぶのは違法なので、アプリは許可を持つタクシー会社と組みました。2024年には、タクシー会社が一般ドライバーも運行できる限定的な制度が始まりました。' },
        { q: '日本の都市でシェア型の電動キックボードを始める前に、何を確認しますか？', a: '車両が特定小型の区分のルールを満たすこと、保険とナンバー、市や地権者との駐車場所の合意、アプリでの速度制限と年齢確認、そして移動記録のデータ保護です。' }
      ]
    },
    'maas-pricing': {
      facts: [
        ['サージ料金', '依頼が空いているドライバーを上回るゾーンで料金を上げること。'],
        ['倍率', '基本運賃にかける係数。通常は上限がある。'],
        ['価格弾力性', '料金が上がったとき、需要がどれだけ減るか。'],
        ['事前確定運賃', '利用者が予約する前に表示され、確定する総額。'],
        ['フィードバックループ', '料金が行動を変え、行動が比率を変え、比率が料金を変える。']
      ],
      pitfalls: [
        '緊急時や災害時にサージをかけ、人の弱みにつけこんでいるように見える。',
        '料金を頻繁に変えすぎて、利用者が迷っている間に料金がちらつく。',
        'サージはどこでも許されると考える。規制運賃はサージを制限する。'
      ],
      uses: [
        'サージのルールの上限と平滑化を決める。',
        '通常料金になるまで待つ、安い選択肢を利用者に示す。',
        '料金を変えずに、需要の高い場所をドライバーに示す（ヒートマップ）。'
      ],
      interview: [
        { q: 'サージ料金がふつう自然に下がるのはなぜですか？', a: '料金が上がると、待つ人や別の手段に切り替える人が出て、ドライバーはそのゾーンに集まります。依頼とドライバーの比率が下がり、倍率も下がります。' },
        { q: 'サージ料金にどんな限度を設けますか？', a: '倍率の上限、緊急時はサージなし、料金が飛ばないための平滑化、予約前の総額表示、そして規制運賃の順守です。' }
      ]
    },
    'maas-ai': {
      facts: [
        ['需要予測', '履歴と状況から、ゾーン・時間帯ごとの乗車数を予測すること。'],
        ['再配置（リバランス）', '余っているゾーンから不足ゾーンへ車両を動かすこと。ふつうは夜にバンで行う。'],
        ['MAPE', '平均絶対パーセント誤差: |予測 − 実績| ÷ 実績 の平均。'],
        ['取りこぼした需要', '車両がなかったために起きなかった乗車。'],
        ['代替プラン', 'モデルやデータが使えないときに使う簡単なルール（先週の平均など）。']
      ],
      pitfalls: [
        '救えた乗車と費用ではなく、精度だけでモデルを評価する。',
        '履歴には見えない一回きりのイベント（祭り、コンサート）を見落とす。',
        '稼ぎが少ないからと静かな地域から車両を引き上げさせ、サービスと市との関係を損なう。'
      ],
      uses: [
        'キックボードやシェアサイクルの夜間の再配置ルートを計画する。',
        '朝のピーク前に駅に何台置くかを決める。',
        '予測プロジェクトの事業性を顧客に示す。'
      ],
      interview: [
        { q: '再配置モデルに価値があるかを、どう測りますか？', a: '移動した場合としない場合の取りこぼしを比べ、救えた乗車を平均運賃で金額にし、バンと人の費用を引きます。それを単純な基準と比べながら数週間追います。' },
        { q: '売上だけを目標に再配置を最適化するリスクは何ですか？', a: '車両が混んでいて利益の出るゾーンに集まり、静かな地域のサービスがなくなります。市との合意を破ったり、それに頼る利用者を困らせたりしかねません。' }
      ]
    }
  });
})();
