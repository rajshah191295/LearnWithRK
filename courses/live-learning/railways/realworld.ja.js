/* Transportation & Railways track: Real world lessons (level 'pro'): a morning disruption in the control centre,
 * a Japan-market client case on the future of a rural line, and a client project adding bank-card tap for visitors.
 * Stage is 800 x 450 px. NOTES panel; steps find their note lines by fixed keys (notes().at), so the Japanese
 * copy stays aligned. Every step paints its full end state (kit().paint), so a deep link matches playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; Japan facts are general, as of 2026.
 * CSS: realworld.css (shared classes in core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var bn = function (n) { return '¥' + n + 'bn'; };
  var pct = function (a, b) { return Math.round(100 * a / b); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="trailways-li">' + h + '</div>'; };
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
  /* one lesson's stage kit: every id is trailways-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'trailways-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral trailways-moral hidden' }); },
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
  var S = [];

  var STN = ['中央', '北', '緑', '丘', '桜', '星野の森'];
  var SX = [70, 202, 334, 466, 598, 730];

  /* ======================= 1. A morning disruption ======================= */
  var N1 = notes('rw-incident', [
    ['h', '# 07:42 信号故障、緑–丘間（星野線）'],
    ['fail', '信号はフェイルセーフ：区間内のすべての信号が赤になります'],
    ['protect', '07:43 付近の列車を止め、全運転士に知らせ、復旧班を送る'],
    ['info', '07:45 アプリ、案内表示、放送で最初のお知らせ'],
    ['turn', '07:55 折り返し運転：中央–緑と丘–星野の森'],
    ['alt', '08:00 振替輸送：朝日線が当社の乗車券を受け付け'],
    ['b1', ''],
    ['h2', '# 平常に戻る'],
    ['fix', '08:50 損傷したケーブルを発見し交換。09:10 直通運転を再開'],
    ['recover', '09:40 ダイヤが計画どおりに戻る。遅延証明書をオンラインで発行'],
    ['b2', ''],
    ['h3', '# 振り返り'],
    ['review', '良かった点：最初のお知らせは 3 分。不足：25 分間、再開見込みなし'],
    ['act', '対策：丘駅に予備ケーブル、10 分以内に見込み、訓練を年2回']
  ]);
  var I_FLOW = [12000, 13000, 8000];                 /* trips that needed the Midori–Oka section, per 30 minutes from 07:42 */
  var I_T = ['07:42', '07:45', '07:55', '08:00', '09:10', '09:40'];
  var I_SHUT = [[0, 2, 12], [3, 5, 14]];             /* short-turn shuttles: from station, to station, round-trip minutes */
  var I_HW = 6;
  if (sum(I_FLOW) !== 33000 || Math.ceil(I_SHUT[0][2] / I_HW) !== 2 || Math.ceil(I_SHUT[1][2] / I_HW) !== 3) throw new Error('rw-incident: data drifted');
  var ki = kit('inc');
  var iStations = SX.map(function (x, k) {
    return ki.box('s' + k, x - 9, 81, '', { w: 18, h: 18, cls: 'trailways-dot blue' }) +
      ki.box('l' + k, x - 60, 106, STN[k], { w: 120, cls: 'trailways-stn' });
  }).join('');
  var I_MAP = 'track s0 s1 s2 s3 s4 s5 l0 l1 l2 l3 l4 l5';
  var I_TL = I_T.map(function (t, k) { return 't' + k; }).join(' ');
  var iTime = function (a, upto) { I_T.forEach(function (t, k) { ki.tone(a, 't' + k, k <= upto ? 'amber' : 'gray'); }); ki.mark(a, I_TL, upto >= 0 ? 't' + upto : '', 'trailways-on'); };
  S.push({
    level: 'pro', id: 'rw-incident', title: '朝の輸送障害：指令所の内側', pillar: '輸送障害', file: 'incident.md',
    tag: '07:42 に信号が故障します。指令所は<b>防護</b>し、<b>案内</b>し、<b>路線の一部</b>を動かし続け、その後で<b>学ぶ</b>必要があります。',
    code: N1.code,
    html: svg(ki.wire('track', 'M 70 90 L 730 90', { cls: 'trailways-track', marker: 'none' }) +
        ki.wire('gapw', 'M 334 90 L 466 90', { cls: 'trailways-wred trailways-thick', marker: 'none' }) +
        ki.wire('sh0', 'M 70 90 L 334 90', { cls: 'trailways-wgreen trailways-thick', marker: 'none' }) +
        ki.wire('sh1', 'M 466 90 L 730 90', { cls: 'trailways-wgreen trailways-thick', marker: 'none' }) +
        ki.wire('alt', 'M 334 112 C 334 150 466 150 466 112', { cls: 'trailways-wamber trailways-dash' })) +
      iStations +
      ki.box('x', 389, 79, '✕', { w: 22, h: 22, cls: 'trailways-x' }) +
      ki.box('altl', 280, 146, '朝日線が乗車券を受け付け', { w: 240, cls: 'trailways-tag amber' }) +
      I_T.map(function (t, k) { return ki.box('t' + k, 40 + k * 122, 368, t, { w: 100, cls: 'trailways-time gray' }); }).join('') +
      ki.box('c1', 40, 186, hd('フェイルセーフ') + li('ケーブルが切れると区間に列車がいるように見え、信号は<b>赤</b>になります。危険側には決して倒れません。'), { w: 360, cls: 'card red trailways-card' }) +
      ki.box('c2', 420, 186, hd('まず防護') + li('区間の近くの列車を止める。') + li('全運転士に知らせ、復旧班を送る。'), { w: 340, cls: 'card red trailways-card' }) +
      ki.box('c3', 40, 186, hd('最初のお知らせ、07:45') + li('「信号故障のため、緑駅と丘駅の間で運転を見合わせています。次のお知らせは8時までに行います。」'), { w: 400, cls: 'card blue trailways-card' }) +
      ki.box('c4', 40, 186, hd('折り返し運転') + '<div class="field"><i>中央–緑：間隔 ' + I_HW + ' 分</i><b>' + Math.ceil(I_SHUT[0][2] / I_HW) + ' 本</b></div><div class="field"><i>丘–星野の森：間隔 ' + I_HW + ' 分</i><b>' + Math.ceil(I_SHUT[1][2] / I_HW) + ' 本</b></div>' + li('ほかの列車は側線で待機します。'), { w: 400, cls: 'card green trailways-card' }) +
      ki.box('c5', 460, 186, hd('影響を受けた乗車') + I_FLOW.map(function (v, k) { return '<div class="field"><i>時間帯 ' + (k + 1) + ' （30 分）</i><b>' + num(v) + '</b></div>'; }).join('') + '<div class="field"><i>合計</i><b>' + num(sum(I_FLOW)) + '</b></div>', { w: 300, cls: 'card amber trailways-card' }) +
      ki.box('c6', 40, 186, hd('復旧') + li('列車と乗務員の位置がずれている：一部の列車を運休して計画を戻します。') + li('学校や勤務先向けの遅延証明書をオンラインで発行します。'), { w: 440, cls: 'card green trailways-card' }) +
      ki.box('c7', 40, 186, hd('良かった点') + li('最初のお知らせまで <b>3 分</b>。') + li('07:55 までに両側で折り返し運転。'), { w: 340, cls: 'card green trailways-card' }) +
      ki.box('c8', 400, 186, hd('改善点') + li('<b>25 分</b>間、再開見込みなし。') + li('対策：丘駅に予備ケーブル、10 分以内に見込み、訓練を年2回。'), { w: 360, cls: 'card amber trailways-card' }) +
      ki.moral('防護し、案内し、走れるところを走らせ、そして学ぶ'),
    steps: [
      { line: N1.at('h', 'fail'), say: '<b>07:42</b>、緑駅と丘駅の間で信号ケーブルが故障します。信号は<b>フェイルセーフ</b>なので、区間に列車がいるように見え、すべての信号が赤になります。', run: function (a) {
        ki.paint(a, I_MAP + ' x ' + I_TL + ' c1'); ki.wires(a, 'track gapw'); iTime(a, 0); a.flash(ki.id('x'));
      }, wait: 4200 },
      { line: N1.at('protect'), say: '指令員はまず<b>防護</b>します。区間の近くの列車を止め、全運転士に状況を伝え、復旧班を送ります。', run: function (a) {
        ki.paint(a, I_MAP + ' x ' + I_TL + ' c1 c2'); ki.wires(a, 'track gapw'); iTime(a, 0);
      }, wait: 4000 },
      { line: N1.at('info'), say: '<b>07:45</b>までに最初のお知らせがアプリ、駅の案内表示、放送に出ます。<b>次のお知らせ</b>の時刻も添えます。', run: function (a) {
        ki.paint(a, I_MAP + ' x ' + I_TL + ' c3'); ki.wires(a, 'track gapw'); iTime(a, 1);
      }, wait: 4000 },
      { line: N1.at('turn'), say: '<b>07:55</b>、故障区間の両側で2つの<b>折り返し</b>運転を始めます。残りの列車は側線で待機します。', run: function (a) {
        ki.paint(a, I_MAP + ' x ' + I_TL + ' c4'); ki.wires(a, 'track gapw sh0 sh1'); iTime(a, 2);
      }, wait: 4200 },
      { line: N1.at('alt'), say: '<b>08:00</b>から、隣の朝日線が星野鉄道の乗車券を受け付けます。鉄道会社どうしで取り決めた別経路、<b>振替輸送</b>です。', run: function (a) {
        ki.paint(a, I_MAP + ' x altl ' + I_TL + ' c4 c5'); ki.wires(a, 'track gapw sh0 sh1 alt'); iTime(a, 3);
      }, wait: 4400 },
      { line: N1.at('h2', 'fix'), say: '復旧班が損傷したケーブルを見つけて交換します。試験の後、<b>09:10 に直通運転を再開</b>します。合計で ' + num(sum(I_FLOW)) + ' 回の乗車がこの区間を必要としていました。', run: function (a) {
        ki.paint(a, I_MAP + ' ' + I_TL + ' c5'); ki.wires(a, 'track'); iTime(a, 4);
      }, wait: 4200 },
      { line: N1.at('recover'), say: '列車と乗務員がいまは違う場所にいるので、一部の列車を運休して計画を戻します。<b>09:40</b>にはダイヤが平常に戻ります。', run: function (a) {
        ki.paint(a, I_MAP + ' ' + I_TL + ' c6'); ki.wires(a, 'track'); iTime(a, 5);
      }, wait: 4200 },
      { line: N1.at('h3', 'review', 'act'), say: '<b>振り返り</b>は犯人ではなく原因を探します。最初のお知らせは速かったものの、乗客は再開見込みを 25 分待ちました。', run: function (a) {
        ki.paint(a, I_MAP + ' ' + I_TL + ' c7 c8'); ki.wires(a, 'track'); iTime(a, 5);
      }, wait: 4400 },
      { line: N1.at('protect', 'info', 'turn'), say: '輸送障害の対応はいつも同じ順番です。<b>防護</b>、<b>案内</b>、走れるところを走らせ、復旧し、そして<b>学ぶ</b>。', run: function (a) {
        ki.paint(a, I_MAP + ' ' + I_TL + ' moral'); ki.wires(a, 'track sh0 sh1'); iTime(a, 5);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. The future of a local line ======================= */
  var N2 = notes('rw-local', [
    ['h', '# 顧客：みかん県 · みかん線（30 km、8 駅）'],
    ['riders', '1日 800 人、平均乗車距離 15 km'],
    ['dens', '輸送密度 = 800 × 15 ÷ 30 = 1 km あたり1日 400 人'],
    ['money', '収入 ¥1.2億、費用 ¥4.8億：年間の赤字 ¥3.6億'],
    ['jp', '日本：地方の人口は減少し、多くの地方路線が赤字'],
    ['b1', ''],
    ['h2', '# 選択肢（年間の公的負担、例）'],
    ['sep', '上下分離：公的機関が線路を所有。¥3.3億'],
    ['brt', '旧線路敷の BRT：¥1.2億'],
    ['bus', '一般道の路線バス：¥0.3億。ただし遅く、乗客も減る'],
    ['score', '加重スコア：コスト 40、サービス 30、強靱性 15、受容性 15'],
    ['rec', '推奨：乗客数とコストの目標を明確にした BRT の試行']
  ]);
  var L_RIDE = 800, L_TRIP = 15, L_KM = 30, L_DENS = L_RIDE * L_TRIP / L_KM;
  var L_REV = 120, L_COST = [['線路と駅', 220, 'gray'], ['列車と運行', 260, 'blue']];
  var L_CT = sum(L_COST.map(function (r) { return r[1]; })), L_LOSS = L_CT - L_REV;
  var L_SEPREV = 150, L_SEP = L_COST[0][1] + (L_COST[1][1] - L_SEPREV);
  var L_BRT = 80 + (150 - 110), L_BUS = 100 - 70;
  var L_W = [40, 30, 15, 15];
  var L_OPT = [['現状維持', [1, 3, 2, 5], L_LOSS], ['上下分離', [2, 4, 2, 5], L_SEP], ['BRT', [4, 4, 4, 3], L_BRT], ['バス', [5, 2, 3, 1], L_BUS]];
  var lScore = function (s) { return sum(s.map(function (v, k) { return v * L_W[k]; })); };
  var L_SC = L_OPT.map(function (o) { return lScore(o[1]); });
  if (L_DENS !== 400 || L_CT !== 480 || L_LOSS !== 360 || L_SEP !== 330 || L_BRT !== 120 || L_BUS !== 30 || sum(L_W) !== 100 ||
      L_SC.join() !== '235,305,385,320') throw new Error('rw-local: data drifted');
  var kl = kit('local');
  var L_SX = [60, 155, 250, 345, 440, 535, 630, 725];
  var lMap = L_SX.map(function (x, k) { return kl.box('s' + k, x - 8, 72, '', { w: 16, h: 16, cls: 'trailways-dot green' }); }).join('');
  var L_MAP = 'track ' + L_SX.map(function (x, k) { return 's' + k; }).join(' ') + ' ttl';
  var lBar = function (k, y, v, label, tone) {
    return kl.box(k + 'l', 40, y, label, { w: 170, cls: 'trailways-cap trailways-r' }) +
      kl.box(k, 220, y - 4, '¥' + v + 'm', { w: Math.max(40, Math.round(v * 1.1)), h: 26, cls: 'trailways-seg ' + tone });
  };
  var L_BARS = ['bA', 'bB', 'bC', 'bD'];
  S.push({
    level: 'pro', id: 'rw-local', title: '日本市場：地方路線の未来', pillar: '日本', file: 'local-line.md',
    tag: 'ある県が赤字の地方路線をどうするか相談してきました。<b>乗客と公的負担</b>から出発し、鉄道、<b>BRT</b>、バスを公平に比べます。',
    code: N2.code,
    html: svg(kl.wire('track', 'M 60 80 L 725 80', { cls: 'trailways-track', marker: 'none' })) +
      lMap +
      kl.box('ttl', 220, 28, 'みかん線 · ' + L_KM + ' km · 8 駅', { w: 360, cls: 'trailways-tag green' }) +
      kl.box('k1', 40, 130, hd('乗客') + '<div class="field"><i>1日の乗客</i><b>' + num(L_RIDE) + '</b></div><div class="field"><i>平均乗車距離</i><b>' + L_TRIP + ' km</b></div>', { w: 330, cls: 'card blue trailways-card' }) +
      kl.box('k2', 400, 130, hd('輸送密度') + '<div class="field"><i>' + L_RIDE + ' × ' + L_TRIP + ' ÷ ' + L_KM + '</i><b>' + L_DENS + '</b></div>' + li('路線1 km あたりの1日の乗客数：日本で路線を比べる標準的な方法です。'), { w: 360, cls: 'card purple trailways-card' }) +
      kl.box('k3', 40, 130, hd('1年間、¥百万') + '<div class="field"><i>運賃収入</i><b>' + L_REV + '</b></div>' + L_COST.map(function (r) { return '<div class="field"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join('') + '<div class="field"><i>赤字</i><b>' + L_LOSS + '</b></div>', { w: 330, cls: 'card red trailways-card' }) +
      kl.box('k4', 400, 130, hd('日本の背景') + li('JR は 1987 年に地域ごとの会社に分割されました。') + li('地方の人口は減少し、多くの地方路線が赤字です。'), { w: 360, cls: 'card gray trailways-card' }) +
      lBar('bA', 140, L_LOSS, '現状維持', 'red') + lBar('bB', 180, L_SEP, '上下分離', 'amber') + lBar('bC', 220, L_BRT, 'BRT', 'green') + lBar('bD', 260, L_BUS, 'バス', 'blue') +
      kl.box('n1', 40, 300, hd('上下分離') + li('県と町が線路を持ち、事業者が列車を走らせます。総コストはほとんど変わりませんが、誰が払うかが明確になります。'), { w: 720, cls: 'card amber trailways-card' }) +
      kl.box('n2', 40, 300, hd('線路敷の BRT') + li('レールがあった場所の専用道をバスが走ります。2011 年の震災の後、JR 東日本は被災した沿岸の2路線をこの方式で復旧しました。'), { w: 720, cls: 'card green trailways-card' }) +
      kl.box('n3', 40, 300, hd('路線バス') + li('最も安いが、渋滞で遅く、乗客が減りがち：路線が人々の意識から消えることもあります。'), { w: 720, cls: 'card blue trailways-card' }) +
      kl.box('sc', 40, 130, hd('加重スコア（コスト 40 · サービス 30 · 強靱性 15 · 受容性 15）') +
        L_OPT.map(function (o, k) { return '<div class="field"' + (k === 2 ? ' id="' + kl.id('best') + '"' : '') + '><i>' + o[0] + ' · ' + o[1].join(' / ') + '</i><b>' + L_SC[k] + '</b></div>'; }).join(''), { w: 480, cls: 'card gray trailways-card' }) +
      kl.box('rec', 540, 130, hd('推奨') + li('乗客数とコストの目標を決めて <b>BRT の試行</b>を行う。') + li('1年後に町と一緒に見直す。'), { w: 220, cls: 'card green trailways-card' }) +
      kl.moral('交通手段ではなく、運べる乗客と公的負担で選択肢を比べる'),
    steps: [
      { line: N2.at('h', 'riders'), say: '<b>みかん県</b>（架空）から地方路線について助言を求められました： ' + L_KM + ' km、8 駅、<b>' + L_RIDE + ' 人/日</b>です。', run: function (a) {
        kl.paint(a, L_MAP + ' k1'); kl.wires(a, 'track');
      }, wait: 4000 },
      { line: N2.at('dens'), say: '日本では路線を<b>輸送密度</b>で比べます：乗客数 × 距離 ÷ 路線長。ここでは1 km あたり1日<b>' + L_DENS + '</b>人で、鉄道としてはとても低い値です。', run: function (a) {
        kl.paint(a, L_MAP + ' k1 k2'); kl.wires(a, 'track');
      }, wait: 4200 },
      { line: N2.at('money'), say: '運賃収入は年間<b>¥' + L_REV + 'm</b>ですが、線路と列車に<b>¥' + L_CT + 'm</b>かかります。赤字は<b>¥' + L_LOSS + 'm</b>で、費用の大半は固定費です。', run: function (a) {
        kl.paint(a, L_MAP + ' k3 k4'); kl.wires(a, 'track');
      }, wait: 4200 },
      { line: N2.at('jp'), say: 'これは全国的な傾向です。<b>1987 年の JR 分割</b>以降も地方の人口は減り続け、多くの地方路線が赤字です。', run: function (a) {
        kl.paint(a, L_MAP + ' k3 k4'); kl.wires(a, 'track'); a.flash(kl.id('k4'));
      }, wait: 4000 },
      { line: N2.at('h2', 'sep'), say: '選択肢1：<b>上下分離</b>。公的機関が線路を持ち、事業者が列車を走らせます。公的負担は<b>¥' + L_SEP + 'm</b>で、あまり減りません。', run: function (a) {
        kl.paint(a, L_MAP + ' bAl bA bBl bB n1'); kl.wires(a, 'track');
      }, wait: 4200 },
      { line: N2.at('brt'), say: '選択肢2：<b>BRT</b>。旧線路敷の専用道をバスが走ります。本数が多く確実で、ずっと安く、年間<b>¥' + L_BRT + 'm</b>です。', run: function (a) {
        kl.paint(a, L_MAP + ' bAl bA bBl bB bCl bC n2'); kl.wires(a, 'track');
      }, wait: 4200 },
      { line: N2.at('bus'), say: '選択肢3：一般道の路線バス。わずか<b>¥' + L_BUS + 'm</b>ですが、渋滞で遅く、たいてい乗客が減ります。', run: function (a) {
        kl.paint(a, L_MAP + ' bAl bA bBl bB bCl bC bDl bD n3'); kl.wires(a, 'track');
      }, wait: 4000 },
      { line: N2.at('score', 'rec'), say: '各選択肢をコスト、サービス、災害への強靱性、地元の受容性で採点します。<b>BRT</b> が<b>' + L_SC[2] + '</b>点で首位なので、明確な目標を付けた試行を推奨します。', run: function (a) {
        kl.paint(a, L_MAP + ' sc rec'); kl.wires(a, 'track'); a.flash(kl.id('best'));
      }, wait: 4600 },
      { line: N2.at('dens', 'score'), say: '答えは「どんな犠牲を払っても鉄道」でも「廃止」でもありません。町が負担できるコストで乗客を運べる選択肢です。', run: function (a) {
        kl.paint(a, L_MAP + ' sc rec moral'); kl.wires(a, 'track');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Tap-to-ride for visitors ======================= */
  var N3 = notes('rw-tap', [
    ['h', '# 顧客：桜川鉄道、観光地の路線'],
    ['pain', '訪問客が券売機に並ぶ：ピーク時の待ち時間 15 分'],
    ['data', '訪問客の乗車は年間 300,000 回。70% が紙の乗車券を購入'],
    ['opts', '選択肢：訪問客向け IC カード、QR 乗車券、クレジットカードのタッチ決済'],
    ['arch', 'タッチ → 改札の読み取り機 → 決済基盤 → バックオフィスが1日分の運賃を計算 → 請求'],
    ['b1', ''],
    ['h2', '# 事業計画（¥百万、例）'],
    ['case', '初期費用 50。年間便益 35 − 運用費 9 = 26。回収は約2年'],
    ['pilot', '試行：3 駅、3 か月。KPI：タッチ決済の割合、待ち時間、改札の処理速度'],
    ['result', '結果：タッチ決済の割合 22%、待ち時間 15 → 6 分、タッチ決済の改札は IC より遅い'],
    ['roll', '2段階で展開。IC 専用の高速レーンを残す。係員を研修']
  ]);
  var T_CAP = [20, 30], T_RUN = 9, T_BEN = [6, 5, 60000 * 400 / 1e6];
  var T_SET = sum(T_CAP), T_NET = sum(T_BEN) - T_RUN, T_PAY = Math.round(10 * T_SET / T_NET) / 10;
  var T_Q = [15, 6], T_SPD = [45, 30], T_SHARE = 22;
  if (T_SET !== 50 || sum(T_BEN) !== 35 || T_NET !== 26 || T_PAY !== 1.9 || T_SHARE > 100) throw new Error('rw-tap: data drifted');
  var kt = kit('タッチ');
  var T_QN = 8;
  var tQueue = ''; for (var q = 0; q < T_QN; q++) tQueue += kt.box('p' + q, 150 + q * 32, 70, '🧳', { w: 30, cls: 'trailways-home' });
  var tQ = function (n) { var o = []; for (var k = 0; k < n; k++) o.push('p' + k); return o.join(' '); };
  var T_ARCH = [['cd', '💳', 'カードまたはスマホ'], ['rd', '🚧', '改札の読み取り機'], ['pp', '🌐', '決済基盤'], ['bo', '🧮', 'バックオフィス'], ['ch', '🏦', 'カードに請求']];
  var T_ARCHK = T_ARCH.map(function (n) { return n[0]; }).join(' ');
  S.push({
    level: 'pro', id: 'rw-tap', title: '顧客プロジェクト：訪問客向けタッチ決済乗車', pillar: '顧客プロジェクト', file: 'tap-to-ride.md',
    tag: 'ある地方鉄道は、訪問客が改札で<b>銀行カードをタッチ</b>して乗れるようにしたいと考えています。あなたは事業計画を作り、<b>試行</b>を行い、展開を計画します。',
    code: N3.code,
    html: svg(T_ARCH.slice(1).map(function (n, k) { return kt.wire('aw' + k, 'M ' + (162 + k * 152) + ' 84 L ' + (180 + k * 152) + ' 84', {}); }).join('')) +
      kt.box('tm', 40, 56, '<span class="trailways-ico">🎫</span><b>券売機</b>', { w: 100, h: 64, cls: 'trailways-node gray' }) +
      tQueue +
      kt.box('gt', 440, 56, '<span class="trailways-ico">🚧</span><b>改札</b>', { w: 90, h: 64, cls: 'trailways-node blue' }) +
      kt.box('k1', 560, 46, hd('困りごと') + '<div class="field"><i>ピーク時の待ち時間</i><b>' + T_Q[0] + ' 分</b></div>' + li('係員は朝の時間を運賃の説明に費やしています。'), { w: 210, cls: 'card red trailways-card' }) +
      kt.box('k2', 40, 160, hd('現状調査') + '<div class="field"><i>訪問客の年間乗車</i><b>300,000</b></div><div class="field"><i>紙の乗車券</i><b>70%</b></div>' + li('訪問客の多くは非接触の銀行カードかスマホを持っています。'), { w: 360, cls: 'card blue trailways-card' }) +
      kt.box('o1', 40, 160, hd('訪問客向け IC カード') + li('改札では速いが、買ってチャージするものが1つ増える。'), { w: 230, cls: 'card gray trailways-card' }) +
      kt.box('o2', 285, 160, hd('QR 乗車券') + li('周遊券に向くが、読み取り機とアプリが必要。'), { w: 230, cls: 'card gray trailways-card' }) +
      kt.box('o3', 530, 160, hd('銀行カードのタッチ') + li('何も買わなくてよい：訪問客がすでに持っているカードをタッチ。'), { w: 230, cls: 'card green trailways-card' }) +
      T_ARCH.map(function (n, k) { return kt.box(n[0], 30 + k * 152, 50, '<span class="trailways-ico">' + n[1] + '</span><b>' + n[2] + '</b>', { w: 132, h: 68, cls: 'trailways-node blue' }); }).join('') +
      kt.box('k3', 40, 150, hd('IC カードとの違い') + li('残高はカードにありません。読み取り機がオンラインでカードを確認し、バックオフィスが後でその日の運賃を計算します。') + li('そのため、ネットワークと基盤には高い信頼性が必要です。'), { w: 720, cls: 'card amber trailways-card' }) +
      kt.box('k4', 40, 150, hd('事業計画、¥百万') + '<div class="field"><i>初期費用：読み取り機 ' + T_CAP[0] + ' + システム ' + T_CAP[1] + '</i><b>' + T_SET + '</b></div>' +
        '<div class="field"><i>年間便益：現金取扱い ' + T_BEN[0] + ' + 係員の時間 ' + T_BEN[1] + ' + 乗車の増加 ' + T_BEN[2] + '</i><b>' + sum(T_BEN) + '</b></div>' +
        '<div class="field"><i>年間運用費（手数料、基盤）</i><b>' + T_RUN + '</b></div><div class="field"><i>年間の純額 · 回収期間</i><b>' + T_NET + ' · ' + T_PAY + ' 年</b></div>', { w: 720, cls: 'card green trailways-card' }) +
      kt.box('k5', 40, 160, hd('試行：3 駅、3 か月') + li('訪問客の乗車に占めるタッチ決済の割合') + li('ピーク時の待ち時間') + li('改札を通る1分あたりの人数') + li('タッチの失敗'), { w: 360, cls: 'card purple trailways-card' }) +
      kt.box('k6', 420, 160, hd('試行の結果') + '<div class="field"><i>タッチ決済の割合</i><b>' + T_SHARE + '%</b></div><div class="field"><i>ピーク時の待ち時間</i><b>' + T_Q[0] + ' → ' + T_Q[1] + ' 分</b></div><div class="field"><i>改札の速さ IC / タッチ</i><b>' + T_SPD[0] + ' / ' + T_SPD[1] + ' 人/分</b></div>', { w: 340, cls: 'card green trailways-card' }) +
      kt.box('k7', 40, 160, hd('展開') + li('<b>第1段階</b>：訪問客が多い上位 5 駅') + li('<b>第2段階</b>：全駅') + li('通勤客向けに <b>IC 専用の高速レーン</b>を残し、払い戻しの研修を行う。'), { w: 400, cls: 'card blue trailways-card' }) +
      kt.box('k8', 460, 160, hd('日本の背景') + li('旅行の再開後、訪日客数は過去最高を更新しました。') + li('IC カードと並んで銀行カードのタッチ決済を受け付ける日本の鉄道が増えています。'), { w: 300, cls: 'card gray trailways-card' }) +
      kt.moral('小さな試行で確かめ、データが支持するものを広げる'),
    steps: [
      { line: N3.at('h', 'pain'), say: '<b>桜川鉄道</b>（架空）は観光地を走ります。毎朝、訪問客が券売機に並び、待ち時間は最大<b>' + T_Q[0] + ' 分</b>です。', run: function (a) {
        kt.paint(a, 'tm gt k1 ' + tQ(T_QN)); kt.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('data'), say: '現状調査で事実がわかります：訪問客の乗車は年間<b>300,000</b>回、70% が紙の乗車券で、訪問客の多くは非接触の銀行カードかスマホを持っています。', run: function (a) {
        kt.paint(a, 'tm gt k1 k2 ' + tQ(T_QN)); kt.wires(a, '');
      }, wait: 4200 },
      { line: N3.at('opts'), say: '選択肢は3つ：訪問客向け IC カードを売る、QR 乗車券を発行する、すでに持っている<b>銀行カードでタッチ</b>してもらう。顧客は銀行カードのタッチを選びます。', run: function (a) {
        kt.paint(a, 'tm gt ' + tQ(T_QN) + ' o1 o2 o3'); kt.wires(a, ''); a.flash(kt.id('o3'));
      }, wait: 4200 },
      { line: N3.at('arch'), say: 'IC カードと違い、残高はカードにありません。読み取り機が<b>オンライン</b>でカードを確認し、バックオフィスがその日の乗車の運賃を計算してカードに請求します。', run: function (a) {
        kt.paint(a, T_ARCHK + ' k3'); kt.wires(a, 'aw0 aw1 aw2 aw3');
        a.send(kt.id('cd'), kt.id('pp'), 'タッチ'); a.later(800, function () { a.send(kt.id('bo'), kt.id('ch'), '¥'); });
      }, wait: 4400 },
      { line: N3.at('h2', 'case'), say: '事業計画：初期費用<b>¥' + T_SET + 'm</b>、手数料を引いた純額は年間<b>¥' + T_NET + 'm</b>。回収は約<b>' + Math.round(T_PAY) + ' 年</b>です（例の数字）。', run: function (a) {
        kt.paint(a, T_ARCHK + ' k4'); kt.wires(a, 'aw0 aw1 aw2 aw3');
      }, wait: 4400 },
      { line: N3.at('pilot'), say: '全額を使う前に、事前に合意した KPI で 3 駅・3 か月の<b>試行</b>を行います。', run: function (a) {
        kt.paint(a, 'tm gt ' + tQ(T_QN) + ' k5'); kt.wires(a, '');
      }, wait: 4000 },
      { line: N3.at('result'), say: '結果：訪問客の乗車の<b>' + T_SHARE + '%</b>がタッチ決済を使い、ピーク時の待ち時間は<b>' + T_Q[1] + ' 分</b>に減りました。ただし、タッチ決済の改札は IC 改札より1分あたりに通せる人数が少なくなります。', run: function (a) {
        kt.paint(a, 'tm gt ' + tQ(3) + ' k5 k6'); kt.wires(a, '');
      }, wait: 4400 },
      { line: N3.at('roll'), say: 'そこで展開では通勤客向けに <b>IC 専用の高速レーン</b>を残し、訪問客の多い駅から始め、払い戻しやタッチの失敗について係員を研修します。', run: function (a) {
        kt.paint(a, 'tm gt ' + tQ(3) + ' k7 k8'); kt.wires(a, '');
      }, wait: 4400 },
      { line: N3.at('case', 'pilot', 'result'), say: '良い顧客プロジェクトは、ベンダーのパンフレットではなく<b>試行のデータ</b>に裏付けられた判断で終わります。', run: function (a) {
        kt.paint(a, 'tm gt ' + tQ(3) + ' k6 moral'); kt.wires(a, '');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rw-incident': {
      facts: [
        ['フェイルセーフ', '設備は安全側に故障する：信号回路が切れると赤を示します。'],
        ['折り返し運転', '路線の動いている部分だけで列車を走らせ、不通区間の手前で折り返すこと。'],
        ['振替輸送', '運転見合わせ中に、ほかの鉄道が別の経路であなたの乗車券を受け付けること。'],
        ['遅延証明書', '学校や勤務先に遅れを証明するもの。多くの事業者がオンラインで公開しています。'],
        ['振り返り（事後レビュー）', '責任を追及しない振り返り：何が起きたか、何がうまくいったか、何を変えるか。']
      ],
      pitfalls: [
        '数分を節約するために、故障を十分に試験する前に運転を再開する。',
        '沈黙：乗客は遅れより情報がないことのほうを許しにくいものです。',
        '復旧を忘れる：列車と乗務員の位置がずれていると、故障が直った後も長く遅れが続きます。'
      ],
      uses: [
        '指令所は路線の区間ごとに輸送障害の対応手順を用意しています。',
        'お客さま対応の部門は、次のお知らせ時刻を入れたお知らせのひな形を用意します。',
        '技術部門は繰り返す故障を追跡し、弱い箇所の近くに予備品を置きます。'
      ],
      interview: [
        { q: '信号故障の後、指令所が最初に行う3つのことは何ですか？', a: '防護（列車を止めて区間の安全を確保）、運転士と乗客への案内、復旧班の派遣です。その後で折り返し運転を計画します。' },
        { q: '新しい情報がなくても次のお知らせ時刻を伝えるのはなぜですか？', a: 'いつまた確認すればよいかがわかるので、乗客は待つか別の経路を使うかを決められるからです。' }
      ]
    },
    'rw-local': {
      facts: [
        ['輸送密度', '路線1 km あたりの1日の平均乗客数。路線の比較に使います。'],
        ['上下分離', '公的機関がインフラを所有し、事業者が列車を走らせます。'],
        ['BRT', 'バス高速輸送：専用道を走るバス。ここでは旧線路敷に整備。'],
        ['JR 分割（1987 年）', '日本国有鉄道が地域ごとの JR 各社と貨物会社に分割されました。'],
        ['加重スコア', '合意した基準と重みで各選択肢を採点し、選択の根拠を透明にします。']
      ],
      pitfalls: [
        '運営上の赤字だけを比べ、転換にかかる一時的な費用を無視する。',
        'スコアを見てから重みを決める。',
        '地元の思いを無視する：路線は乗客数をはるかに超えて町にとって大切なことがあります。'
      ],
      uses: [
        '県と町は事業者と一緒に地方路線の将来を検討します。',
        'コンサルタントは選択肢ごとに乗客数、コスト、所要時間をモデル化します。',
        '観光協会は景色の良い路線で観光列車を試し、乗客を増やします。'
      ],
      interview: [
        { q: '1日 1,200 人、平均乗車距離 10 km、路線長 40 km。輸送密度は？', a: '1,200 × 10 ÷ 40 = 1 km あたり1日 300 人。' },
        { q: '上下分離でコストは下がりますか？', a: 'それだけでは下がりません。インフラのコストを公的機関に移し、補助を明確にするものです。削減には別の変更が必要です。' }
      ]
    },
    'rw-tap': {
      facts: [
        ['オープンループ決済', '交通専用のカードではなく、銀行カードやスマホで運賃を払うこと。'],
        ['クローズドループのカード', '残高を記録する IC カードのように、交通事業者が発行するカード。'],
        ['バックオフィスでの運賃計算', 'タッチは乗車後や1日の終わりに運賃が計算され、それから請求されます。'],
        ['試行', '開始前に KPI を合意した、小規模で期間を区切った試し。'],
        ['回収期間', '初期費用 ÷ 年間の純便益。']
      ],
      pitfalls: [
        '試行をせずに一度に全駅へ展開する。',
        '改札の処理速度を無視する：遅い改札は通勤のピークに新たな行列を生みます。',
        '計画に払い戻し、タッチの失敗、係員の研修を入れ忘れる。'
      ],
      uses: [
        '観光地の地方鉄道が訪問客向けに銀行カードのタッチ決済を導入します。',
        '事業者は IC カード、QR 乗車券、銀行カードのタッチを1台の改札にまとめます。',
        '経理部門はタッチ1回あたりの手数料と不正による損失を追跡します。'
      ],
      interview: [
        { q: '初期費用 ¥6,000万、年間の純便益 ¥2,000万。回収期間は？', a: '60 ÷ 20 = 3 年。' },
        { q: '銀行カードのタッチを加えた後も IC 専用レーンを残すのはなぜですか？', a: 'IC 改札はオフラインで動き、より速いので、ピーク時も通勤客の流れが止まらないからです。' }
      ]
    }
  });
})();
