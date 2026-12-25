/* Supply Chain Management track: Real world (pro) lessons: a client planning transformation, the Japan supply
 * chain market (the 2024 driver-hours problem), and an incident response to a supplier fire.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Shared look comes from core.css (scmc-) and the
 * other level files; ids and level styles start with scmr- (realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="scmc-li' + (c ? ' scmc-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var seq = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); };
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
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'scmr-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      bar: function (k, x, bottom, w, h, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, 0, o.html || '', { w: w, h: h, style: 'top:auto;bottom:' + (450 - bottom) + 'px;' + (o.style || ''), cls: 'scmc-bar ' + (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 404, '<span>' + text + '</span>', { w: 800, cls: 'moral scmc-moral hidden' }); },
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
      },
      h: function (a, k, px) { a.css(id(k), 'height', px + 'px'); }
    };
  };
  var S = [];
  /* ======================= 1. Client case: planning transformation ======================= */
  var N1 = notes('scm-case', [
    ['h', '# 顧客：Tsubameホームグッズ（架空）'],
    ['pain', '欠品と過剰在庫が同時に起きている'],
    ['diag', 'ベースライン：精度62%、OTIF 88%、在庫80日分'],
    ['root', '原因：スプレッドシートの予測、誤ったリードタイム、S&OPなし'],
    ['b1', ''],
    ['h2', '# 計画'],
    ['design', 'まずプロセスとデータ、その後に計画ツール'],
    ['road', '診断2か月 · 設計2 · 構築と試験導入3 · 展開2'],
    ['pilot', '調理器具で試験導入：74%、94%、66日'],
    ['issue', '40%の品目への修正で精度が悪化 → 理由コード'],
    ['b2', ''],
    ['h3', '# 価値'],
    ['value', '在庫14日削減 = 現金¥840M、年¥168Mの節約']
  ]);
  /* Tsubame Home Goods (fictional), ¥ million */
  var C_COGS = 21900, C_DIO0 = 80, C_DIO1 = 66, C_HP = 20;
  var C_INV0 = C_COGS * C_DIO0 / 365, C_INV1 = C_COGS * C_DIO1 / 365, C_FREE = C_INV0 - C_INV1, C_SAVE = C_FREE * C_HP / 100;
  /* KPIs: [name, baseline, target, pilot, unit, higher is better] */
  var C_K = [['予測精度', 62, 75, 74, '%', true], ['OTIF', 88, 95, 94, '%', true], ['在庫日数', 80, 60, 66, ' 日', false]];
  var C_BAD = 12, C_OVR0 = 40, C_OVR1 = 10, C_FVA = -3;
  if (C_INV0 !== 4800 || C_INV1 !== 3960 || C_FREE !== 840 || C_SAVE !== 168 || C_K[2][3] !== C_DIO1 || C_K[2][1] !== C_DIO0) throw new Error('scm-case: data drifted');
  var kc = kit('c');
  var C_BX = 190, C_SC = 3.2;
  var cRow = function (k) {
    var r = C_K[k], y = 40 + k * 64;
    return kc.box('kl' + k, 16, y + 4, '<b>' + r[0] + '</b><small>目標 ' + r[2] + r[4] + '</small>', { w: 168, cls: 'scma-lab' }) +
      kc.box('kb' + k, C_BX, y, '<span>' + r[1] + r[4] + '</span>', { w: Math.round(r[1] * C_SC), h: 30, cls: 'scmc-hbar red scmr-kb' }) +
      kc.box('kt' + k, C_BX + Math.round(r[2] * C_SC) - 1, y - 6, '', { w: 3, h: 42, cls: 'scmr-tgt' });
  };
  var cKpi = function (a, pilot) {
    C_K.forEach(function (r, k) {
      var v = pilot ? r[3] : r[1];
      a.css(kc.id('kb' + k), 'width', Math.round(v * C_SC) + 'px');
      a.text(kc.id('kb' + k), '<span>' + v + r[4] + '</span>');
      kc.tone(a, 'kb' + k, pilot ? 'green' : 'red');
    });
  };
  var C_KPI = seq('kl', 3) + ' ' + seq('kb', 3) + ' ' + seq('kt', 3) + ' kcap';
  /* roadmap: [phase, start month, months, tone] */
  var C_R = [['診断', 0, 2, 'blue'], ['設計', 2, 2, 'purple'], ['構築と試験導入', 4, 3, 'amber'], ['展開', 7, 2, 'green']];
  if (C_R[3][1] + C_R[3][2] !== 9) throw new Error('scm-case: roadmap drifted');
  var C_ROAD = seq('g', 4) + ' gcap gax';
  S.push({
    level: 'pro', id: 'scm-case', title: '顧客事例：計画業務の変革', pillar: '顧客事例', file: 'client-case.md',
    tag: '<b>ツールの前にプロセスとデータ</b>を直し、¥840 millionの現金を生んだ9か月のプロジェクトです。',
    code: N1.code,
    html:
      kc.box('cl', 16, 16, hd('Tsubameホームグッズ（架空の顧客）') + li('キッチン・生活用品3,000品目、小売とオンラインで販売') +
        li('空の棚がある一方、倉庫は売れない品でいっぱい', 'bad') + li('CFOの疑問：「なぜサービスが落ちているのに在庫が増えるのか？」'), { w: 470, cls: 'card gray scmc-card' }) +
      kc.box('kcap', 190, 14, '棒 = 現在の値 · 線 = 目標', { w: 300, cls: 'scmc-cap' }) +
      [0, 1, 2].map(cRow).join('') +
      kc.box('root', 510, 16, hd('根本原因（診断）') + li('営業担当者がそれぞれ<b>スプレッドシート</b>で予測') + li('<b>' + C_BAD + '%</b>の品目でERPのリードタイムが誤り', 'bad') +
        li('営業と工場が<b>別々に</b>計画：S&OPなし'), { w: 270, cls: 'card red scmc-card' }) +
      kc.box('des', 510, 16, hd('目指す姿') + li('<b>プロセス</b>：月次のS&OPサイクル') + li('<b>データ</b>：正しいリードタイム、入数、責任者') +
        li('<b>ツール</b>：計画システム（APS）は最後に選ぶ') + li('<b>人</b>：計画担当の役割と教育'), { w: 270, cls: 'card blue scmc-card' }) +
      C_R.map(function (r, k) {
        return kc.box('g' + k, 30 + r[1] * 50, 250 + k * 30, '<span>' + r[0] + '</span>', { w: r[2] * 50 - 4, h: 24, cls: 'scmc-span ' + r[3] });
      }).join('') +
      kc.box('gcap', 30, 222, 'ロードマップ · 1–9か月目', { w: 300, cls: 'scmc-cap' }) +
      kc.box('gax', 30, 372, '1か月目 → 9か月目', { w: 450, cls: 'scmc-ax' }) +
      kc.box('ovr', 510, 16, hd('試験導入での想定外') + fld('営業が修正した品目', C_OVR0 + '%') + fld('修正による精度の変化', C_FVA + ' ポイント') +
        li('新ルール：修正は<b>理由コード</b>付きのみ', 'ok') + fld('ルール後の修正', C_OVR1 + '%'), { w: 270, cls: 'card amber scmc-card' }) +
      kc.box('val', 510, 16, hd('価値（¥ million）') + fld('在庫 ' + C_DIO0 + ' 日', num(C_INV0)) + fld('在庫 ' + C_DIO1 + ' 日', num(C_INV1)) +
        fld('一度に浮く現金', num(C_FREE)) + fld('年間の保有コスト削減', num(C_SAVE)), { w: 270, cls: 'card green scmc-card' }) +
      kc.moral('まずプロセスとデータを直す。ツールは最後'),
    steps: [
      { line: N1.at('h', 'pain'), say: '顧客は3,000品目の生活用品を売っています。棚が<b>空</b>の一方で、倉庫は売れない品で<b>いっぱい</b>です。', run: function (a) {
        kc.paint(a, 'cl');
      }, wait: 3600 },
      { line: N1.at('diag'), say: 'まず測ります。予測精度は<b>62%</b>、OTIF 88%、在庫は80日分。線が目標です。', run: function (a) {
        kc.paint(a, C_KPI); cKpi(a, false);
      }, wait: 4000 },
      { line: N1.at('root'), say: 'インタビューとデータから3つの<b>根本原因</b>が分かりました。スプレッドシートの予測、ERPの誤ったリードタイム、S&OPがないこと。', run: function (a) {
        kc.paint(a, C_KPI + ' root'); cKpi(a, false);
      }, wait: 4000 },
      { line: N1.at('h2', 'design'), say: '設計では<b>まずプロセスとデータ</b>を直します。計画ツールは新しいプロセスを支えるため、最後に選びます。', run: function (a) {
        kc.paint(a, C_KPI + ' des'); cKpi(a, false);
      }, wait: 4000 },
      { line: N1.at('road'), say: 'ロードマップ：診断、設計、そして1カテゴリで<b>構築と試験導入</b>をしてから全体に展開します。', run: function (a) {
        kc.paint(a, C_KPI + ' des ' + C_ROAD); cKpi(a, false);
      }, wait: 3800 },
      { line: N1.at('pilot'), say: '調理器具での試験導入：精度<b>74%</b>、OTIF 94%、在庫66日分。どの目標にも近づきました。', run: function (a) {
        kc.paint(a, C_KPI + ' des ' + C_ROAD); cKpi(a, true); a.flash(kc.id('g2'));
      }, wait: 4000 },
      { line: N1.at('issue'), say: '想定外：営業が予測の<b>40%</b>を修正し、悪化させていました。理由コードのルールで修正は10%に減りました。', run: function (a) {
        kc.paint(a, C_KPI + ' ovr ' + C_ROAD); cKpi(a, true);
      }, wait: 4200 },
      { line: N1.at('h3', 'value'), say: '在庫を14日減らすと<b>¥840 million</b>が一度に浮き、保有コストを年¥168 million節約できます。', run: function (a) {
        kc.paint(a, C_KPI + ' val ' + C_ROAD); cKpi(a, true); a.flash(kc.id('val'));
      }, wait: 4000 },
      { line: N1.at('value'), say: '成功の要因：測ったベースライン、試験導入、そしてソフトだけでなく<b>人の計画の仕方</b>を変えたこと。', run: function (a) {
        kc.paint(a, C_KPI + ' val ' + C_ROAD + ' moral'); cKpi(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The Japan supply chain market ======================= */
  var N2 = notes('scm-japan', [
    ['h', '# 日本のサプライチェーン'],
    ['tps', 'トヨタ生産方式：ジャストインタイム、かんばん、自働化、改善'],
    ['psi', 'PSI（生販在）会議：日本版のS&OP'],
    ['cust', '厳しい納品時間帯、多頻度小口配送、食品の「3分の1ルール」'],
    ['b1', ''],
    ['h2', '# 2024年問題'],
    ['cap', '2024年4月から：トラック運転手の時間外労働は年960時間が上限'],
    ['relay', '中継輸送：2人の運転手が中間でトレーラーを交換'],
    ['resp', 'モーダルシフト、共同配送、標準パレット、バース予約'],
    ['law', '改正物流法：荷主も待機時間を減らす義務を負う'],
    ['b2', ''],
    ['h3', '# 災害'],
    ['bcp', '2011年：被災した1つの半導体工場が世界の自動車ラインを止めた → ティア2を調べる']
  ]);
  var J_KM = 500, J_SPD = 70, J_CAP = 960;
  var J_HALF = J_KM / 2, J_ONE = J_KM * 2 / J_SPD, J_RELAY = J_HALF * 2 / J_SPD;
  if (J_HALF !== 250 || Math.round(J_ONE * 10) !== 143 || Math.round(J_RELAY * 10) !== 71) throw new Error('scm-japan: data drifted');
  var kj = kit('j');
  var J_RX = [40, 370, 700];
  S.push({
    level: 'pro', id: 'scm-japan', title: '日本のサプライチェーン市場', pillar: '日本', file: 'japan.md',
    tag: '日本は世界に<b>ジャストインタイム</b>を広めました。今の最大の制約は<b>トラック運転手の労働時間</b>です。',
    code: N2.code,
    html:
      kj.box('tps', 16, 16, hd('トヨタ生産方式') + li('<b>ジャストインタイム</b>：必要な物を、必要な時に、必要なだけ作る') + li('<b>かんばん</b>：次の分を引き取るためのカード') +
        li('<b>自働化</b>：異常があればラインを止める') + li('<b>改善</b>：毎日の小さな改良'), { w: 370, cls: 'card blue scmc-card' }) +
      kj.box('kb0', 420, 40, '<span class="scmc-ico">⚙️</span><b>後工程</b><small>部品を使う</small>', { w: 150, h: 84, cls: 'scmc-node blue' }) +
      kj.box('kb1', 620, 40, '<span class="scmc-ico">📦</span><b>部品置き場</b><small>少ない在庫</small>', { w: 150, h: 84, cls: 'scmc-node green' }) +
      kj.box('kbc', 420, 140, '空き箱がかんばんを戻す：使った分だけをまた作る', { w: 350, cls: 'scmc-cap scmc-c' }) +
      kj.box('psi', 16, 16, hd('PSI会議（生販在会議）') + li('<b>P</b>roduction（生産）、<b>S</b>ales（販売）、<b>I</b>nventory（在庫）：月1回の調整') + li('S&OPと同じ考え方。工場と営業が一緒に運営することが多い') +
        li('4月–3月の会計年度の月ごとに計画を追う'), { w: 370, cls: 'card purple scmc-card' }) +
      kj.box('cust', 410, 16, hd('日本ならではの慣行') + li('店舗やDCの厳しい<b>納品時間帯</b>') + li('<b>小口・多頻度</b>の配送（多頻度小口）') +
        li('食品の「<b>3分の1ルール</b>」：賞味期間の最初の3分の1以内に納品'), { w: 370, cls: 'card amber scmc-card' }) +
      kj.box('cap', 16, 16, hd('2024年問題') + li('<b>2024年4月</b>から、トラック運転手の時間外労働は<b>' + J_CAP + ' 時間／年</b>が上限') +
        li('運転手が少なく高齢に：長距離輸送がルールに収まらない') + li('運送会社が値上げし、一部の荷物を断る', 'bad'), { w: 370, cls: 'card red scmc-card' }) +
      J_RX.map(function (x, k) {
        return kj.box('c' + k, x, 236, '<b>' + ['東京', '中間地点', '大阪'][k] + '</b>', { w: 80, h: 40, cls: 'scmc-node ' + (k === 1 ? 'amber' : 'blue') });
      }).join('') +
      svg(kj.wire('road', 'M 122 256 L 368 256 M 452 256 L 698 256', { marker: 'none', cls: 'scmc-wl scmc-thick' })) +
      kj.box('one', 40, 290, hd('以前：運転手1人') + li(J_KM + ' km（片道）、運転は約 ' + (Math.round(J_ONE * 10) / 10) + ' 時間') + li('外泊が必要', 'bad'), { w: 340, cls: 'card red scmc-card' }) +
      kj.box('two', 420, 290, hd('以後：中間地点で中継') + li('各運転手：往路 ' + J_HALF + ' km、トレーラー交換、復路 ' + J_HALF + ' km') +
        li('各自 約 ' + (Math.round(J_RELAY * 10) / 10) + ' 時間、日帰りできる', 'ok'), { w: 360, cls: 'card green scmc-card' }) +
      kj.box('trk0', 60, 196, '🚚', { w: 40, cls: 'scmr-truck' }) +
      kj.box('trk1', 680, 196, '🚚', { w: 40, cls: 'scmr-truck scmr-flip' }) +
      kj.box('resp', 410, 16, hd('その他の対策') + li('<b>モーダルシフト</b>：長距離を鉄道や内航船へ') + li('<b>共同配送</b>：競合同士が同じ店舗へのトラックを共有') +
        li('手積みをやめて<b>標準パレット</b>') + li('待機時間を減らす<b>バース予約</b>システム'), { w: 370, cls: 'card green scmc-card' }) +
      kj.box('law', 410, 16, hd('法律も変わった') + li('改正物流法により、運送会社だけでなく<b>荷主</b>も待機・荷役時間を減らす必要がある') +
        li('大手荷主は2026年4月から<b>物流統括管理者（CLO）</b>を選任する必要がある') + li('サプライチェーンの設計は経営課題になった'), { w: 370, cls: 'card purple scmc-card' }) +
      kj.box('bcp', 16, 16, hd('災害とBCP') + li('<b>2011年3月</b>：東日本大震災で茨城の重要な車載半導体工場が被災') +
        li('世界の自動車ラインが停止：その工場は<b>隠れたティア2</b>の供給元だった', 'bad') + li('以後：ティア2、3までのサプライヤー地図、複数拠点での生産、BCP訓練', 'ok'), { w: 370, cls: 'card amber scmc-card' }) +
      kj.moral('今の日本では、トラックの運転時間を減らすようにチェーンを設計する'),
    steps: [
      { line: N2.at('h', 'tps'), say: '<b>トヨタ生産方式</b>で、日本はリーンなサプライチェーンで有名になりました。ジャストインタイム、かんばん、自働化、改善。', run: function (a) {
        kj.paint(a, 'tps kb0 kb1 kbc'); a.send(kj.id('kb0'), kj.id('kb1'), 'かんばん');
      }, wait: 4000 },
      { line: N2.at('psi'), say: '多くの日本企業は月次の<b>PSI会議</b>（生販在）で生産、販売、在庫の計画を合わせます。名前の違うS&OPです。', run: function (a) {
        kj.paint(a, 'psi cust');
      }, wait: 4000 },
      { line: N2.at('cust'), say: '顧客は<b>厳しい納品時間帯</b>と小口・多頻度の納品を求めます。食品は賞味期間の「3分の1ルール」に従います。', run: function (a) {
        kj.paint(a, 'psi cust'); a.flash(kj.id('cust'));
      }, wait: 4000 },
      { line: N2.at('h2', 'cap'), say: '<b>2024年問題</b>：2024年4月から、トラック運転手の時間外労働は年<b>960時間</b>までになり、運転手の高齢化も進んでいます。', run: function (a) {
        kj.paint(a, 'cap resp');
      }, wait: 4200 },
      { line: N2.at('relay'), say: '東京から大阪までは約500 km。1人の運転手では外泊が必要です。<b>中継輸送</b>なら2人が中間でトレーラーを交換し、2人とも家で眠れます。', run: function (a) {
        kj.paint(a, 'cap c0 c1 c2 one two trk0 trk1'); kj.wires(a, 'road');
        a.move(kj.id('trk0'), 330, 196); a.move(kj.id('trk1'), 410, 196);
      }, wait: 4400 },
      { line: N2.at('resp'), say: '他の対策：長距離を<b>鉄道や船</b>へ移す、競合とトラックを共有する、標準パレットを使う、バースの時間を予約する。', run: function (a) {
        kj.paint(a, 'cap resp'); kj.wires(a, '');
      }, wait: 4000 },
      { line: N2.at('law'), say: '法律は今、<b>荷主</b>にも運転手の待機・荷役時間を減らすよう求めています。大手荷主は物流の責任者を選任しなければなりません。', run: function (a) {
        kj.paint(a, 'cap law'); kj.wires(a, '');
      }, wait: 4200 },
      { line: N2.at('h3', 'bcp'), say: '日本は<b>地震</b>にも備えます。2011年に被災した1つの半導体工場が世界の自動車ラインを止めたので、各社はティア2、3まで調べています。', run: function (a) {
        kj.paint(a, 'bcp law'); kj.wires(a, '');
      }, wait: 4200 },
      { line: N2.at('bcp'), say: '日本でのプロジェクトでは、納品の慣行を尊重し、<b>運転時間</b>を前提に計画し、災害に備えた設計をしましょう。', run: function (a) {
        kj.paint(a, 'bcp resp moral'); kj.wires(a, '');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Incident: a supplier fire ======================= */
  var N3 = notes('scm-incident', [
    ['h', '# インシデント：コーティングのサプライヤーで火災'],
    ['alert', '06:10 警報：工場は約10週間停止'],
    ['room', '最初の1時間で対策本部：役割、事実、次の報告時刻'],
    ['expo', '在庫は4週分。何もしなければ15,000個不足'],
    ['b1', ''],
    ['h2', '# 対応'],
    ['alt', '第2サプライヤー（昨年認定）が週1,000 → 2,000へ増産'],
    ['plan', '新計画：不足は1,000だけ、9–10週目（96%に対応）'],
    ['alloc', '不足する週：主要取引先を優先、残りは公平に分ける'],
    ['comm', '顧客には早く、日付付きで伝える。過剰な約束はしない'],
    ['b2', ''],
    ['h3', '# その後'],
    ['cost', '追加費用¥5.6Mで売上¥67.2Mを守った'],
    ['pm', '非難しないレビュー：役立ったこと、直すこと']
  ]);
  var X_WK = 10, X_DEM = 2500, X_STOCK = 10000, X_ALT = [0, 0, 1000, 1000, 2000, 2000, 2000, 2000, 2000, 2000], X_PRICE = 4800, X_PREM = 400;
  var xRun = function (alt) {
    var st = X_STOCK, rows = [];
    for (var w = 0; w < X_WK; w++) {
      var al = alt[w], need = X_DEM - al, use = Math.min(st, need);
      st -= use; rows.push({ alt: al, stock: use, short: need - use });
    }
    return rows;
  };
  var X_A = xRun([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), X_B = xRun(X_ALT);
  var xShort = function (r) { return sum(r.map(function (x) { return x.short; })); };
  var X_SA = xShort(X_A), X_SB = xShort(X_B), X_ALTSUM = sum(X_ALT);
  var X_FILL = Math.round(100 * (1 - X_SB / (X_WK * X_DEM)));
  var X_PROT = (X_SA - X_SB) * X_PRICE / 1e6, X_COST = X_ALTSUM * X_PREM / 1e6;
  var X_KEY = 1500, X_REST = X_DEM - X_KEY, X_LAST = X_ALT[9], X_RESTGOT = X_LAST - X_KEY;
  if (X_SA !== 15000 || X_SB !== 1000 || X_FILL !== 96 || X_ALTSUM !== 14000 || X_SA - X_SB !== X_ALTSUM ||
    Math.round(X_PROT * 10) !== 672 || Math.round(X_COST * 10) !== 56 || X_RESTGOT !== 500 || X_B[8].short !== 500) throw new Error('scm-incident: data drifted');
  var kx = kit('x');
  var X_X0 = 40, X_GW = 44, X_BW = 32, X_BOT = 330, X_SC = 0.07;
  var xH = function (v) { return Math.round(v * X_SC); };
  var xBars = function (p, rows) {
    return rows.map(function (r, w) {
      var x = X_X0 + w * X_GW + 4;
      return kx.bar(p + 's' + w, x, X_BOT, X_BW, xH(r.stock), { cls: 'amber' }) +
        kx.bar(p + 'g' + w, x, X_BOT - xH(r.stock), X_BW, xH(r.alt), { cls: 'green' }) +
        (r.short ? kx.bar(p + 'r' + w, x, X_BOT - xH(r.stock) - xH(r.alt), X_BW, xH(r.short), { cls: 'red scmr-short' }) : '');
    }).join('');
  };
  var xIds = function (p, rows) {
    return rows.map(function (r, w) { return p + 's' + w + ' ' + p + 'g' + w + (r.short ? ' ' + p + 'r' + w : ''); }).join(' ');
  };
  var X_CH = 'cap base dem w0 w1 lg';
  var X_SCA = xIds('a', X_A), X_SCB = xIds('b', X_B);
  S.push({
    level: 'pro', id: 'scm-incident', title: 'インシデント：サプライヤーの火災', pillar: 'インシデント', file: 'incident.md',
    tag: '唯一のサプライヤーが火災にあった時、最初の数時間で結果が決まります：<b>事実、選択肢、割当、コミュニケーション</b>。',
    code: N3.code,
    html:
      kx.box('cap', X_X0, 16, '週あたりの個数、1–10週 · 需要 ' + num(X_DEM), { w: 440, cls: 'scmc-cap' }) +
      kx.box('base', X_X0 - 4, X_BOT, '', { w: X_WK * X_GW + 4, h: 2, cls: 'scmc-tl' }) +
      kx.box('dem', X_X0 - 4, X_BOT - xH(X_DEM), '<span>需要 ' + num(X_DEM) + '</span>', { w: X_WK * X_GW + 4, h: 2, cls: 'scmc-hline blue' }) +
      kx.box('w0', X_X0, X_BOT + 6, '1週', { w: 60, cls: 'scmc-ax' }) +
      kx.box('w1', X_X0 + X_WK * X_GW - 60, X_BOT + 6, '10週', { w: 60, cls: 'scmc-ax scmc-r' }) +
      kx.box('lg', X_X0, 40, '<span class="scmi-sw amber"></span>在庫から <span class="scmi-sw green"></span>第2サプライヤー <span class="scmi-sw red"></span>不足', { w: 440, cls: 'scmc-ax' }) +
      xBars('a', X_A) + xBars('b', X_B) +
      kx.box('alert', 500, 16, hd('06:10 · 警報') + li('唯一のコーティングサプライヤーで火災', 'bad') + li('工場は約<b>10週間</b>停止') + li('Kumoの全てのフライパンにこのコーティングが必要'), { w: 280, cls: 'card red scmc-card' }) +
      kx.box('room', 500, 16, hd('対策本部、最初の1時間') + li('<b>インシデント責任者</b>が場を仕切る') + li('供給、営業、財務、広報がそれぞれ担当を持つ') +
        fld('塗装済み在庫', num(X_STOCK) + ' 個') + fld('もつ期間', (X_STOCK / X_DEM) + ' 週') + li('次の報告は10:00'), { w: 280, cls: 'card blue scmc-card' }) +
      kx.box('expo', 500, 16, hd('何もしなければ') + fld('10週での不足数', num(X_SA)) + fld('失う需要の割合', Math.round(100 * X_SA / (X_WK * X_DEM)) + '%') +
        li('5–10週目は売る物が<b>何もない</b>', 'bad'), { w: 280, cls: 'card red scmc-card' }) +
      kx.box('alt', 500, 16, hd('第2供給元') + li('昨年のリスクレビュー後に認定済み') + fld('3–4週目', num(X_ALT[2]) + ' ／週') + fld('5週目から', num(X_ALT[4]) + ' ／週') +
        li('<b>07:30</b>に発注、競合より先に', 'ok'), { w: 280, cls: 'card green scmc-card' }) +
      kx.box('plan', 500, 16, hd('新しい計画') + fld('不足数', num(X_SB)) + fld('充足する需要', X_FILL + '%') + li('在庫を8週目までもたせ、不足は9–10週目だけ', 'ok'), { w: 280, cls: 'card green scmc-card' }) +
      kx.box('alloc', 500, 16, hd('割当、9–10週目') + fld('週あたりの供給', num(X_LAST)) + fld('主要取引先（契約）', num(X_KEY) + ' / ' + num(X_KEY)) +
        fld('その他：公平な配分', num(X_RESTGOT) + ' / ' + num(X_REST)) + li('営業の責任者が合意したルールを文書化'), { w: 280, cls: 'card amber scmc-card' }) +
      kx.box('comm', 500, 16, hd('コミュニケーション') + li('顧客には<b>初日</b>に日付付きで伝える') + li('営業は割当を超えて約束しない') +
        li('過去の注文で割り当て、顧客の水増し発注を防ぐ（ブルウィップ）'), { w: 280, cls: 'card purple scmc-card' }) +
      kx.box('cost', 500, 16, hd('結果（¥ million）') + fld('守った売上', (Math.round(X_PROT * 10) / 10).toFixed(1)) + fld('追加費用（1個あたり¥' + X_PREM + ' の割増）', (Math.round(X_COST * 10) / 10).toFixed(1)) +
        li('昨年のリスク対策が元を取った', 'ok'), { w: 280, cls: 'card green scmc-card' }) +
      kx.box('pm', 500, 16, hd('非難しないレビュー') + li('役立った：第2供給元の準備、明確な役割') + li('直す：ティア2の樹脂の地図が古かった', 'bad') + li('直す：割当ルールの合意に2日かかった', 'bad') +
        li('直すことごとに責任者と期日を決める'), { w: 280, cls: 'card blue scmc-card' }) +
      kx.moral('事前に備え、最中は素早く決め、事後に学ぶ'),
    steps: [
      { line: N3.at('h', 'alert'), say: '06:10。唯一のコーティングサプライヤーで<b>火災</b>が起きました。工場は約10週間止まり、全てのフライパンにそのコーティングが必要です。', run: function (a) {
        kx.paint(a, X_CH + ' alert');
      }, wait: 3800 },
      { line: N3.at('room'), say: '1時間以内に<b>対策本部</b>が開きます。責任者は1人、役割は明確。最初の事実：塗装済み在庫は<b>4週分</b>です。', run: function (a) {
        kx.paint(a, X_CH + ' room');
      }, wait: 4000 },
      { line: N3.at('expo'), say: '何もしなければ4週目に在庫が尽き、5–10週目は何もありません。<b>15,000個不足</b>、需要の60%です。', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCA + ' expo');
      }, wait: 4200 },
      { line: N3.at('h2', 'alt'), say: '昨年のリスクレビュー後に認定した<b>第2供給元</b>に07:30に電話します。週1,000、その後2,000まで増産します。', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCA + ' alt');
      }, wait: 4200 },
      { line: N3.at('plan'), say: '在庫は8週目までもつようになりました。不足は<b>1,000個</b>だけで、9週目と10週目です。需要の96%に応えられます。', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCB + ' plan');
      }, wait: 4200 },
      { line: N3.at('alloc'), say: '不足する週には<b>割当ルール</b>：契約のある主要取引先には全量、その他は残りを公平に分けます。', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCB + ' alloc'); a.flash(kx.id('br8')); a.flash(kx.id('br9'));
      }, wait: 4200 },
      { line: N3.at('comm'), say: '顧客には<b>初日</b>に日付付きで伝えます。過去の注文で割り当てれば駆け込み発注を防げます。それはブルウィップの始まりになるからです。', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCB + ' comm');
      }, wait: 4200 },
      { line: N3.at('h3', 'cost'), say: 'この対応で、¥5.6 millionの追加費用で<b>¥67.2 million</b>の売上を守りました。昨年のリスク対策が実を結びました。', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCB + ' cost');
      }, wait: 4000 },
      { line: N3.at('pm'), say: '<b>非難しないレビュー</b>で、役立ったことと直すことを挙げ、それぞれに責任者と期日を決めます。', run: function (a) {
        kx.paint(a, X_CH + ' ' + X_SCB + ' pm moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scm-case': {
      facts: [
        ['ベースライン', '測定した出発点のKPI。これがないと後で誰も価値を証明できない。'],
        ['試験導入', '設計を試し結果を測るための、範囲を限った展開（1カテゴリや1拠点）。'],
        ['理由コード', '計画担当者が予測を修正する時に付ける短いラベル。修正の効果を測れるようにする。'],
        ['運転資本', '在庫と売掛金に寝ている現金から買掛金を引いたもの。'],
        ['チェンジマネジメント', '新しい役割、会議、ツールを人が受け入れられるよう支援すること。']
      ],
      pitfalls: [
        'プロセスとデータの問題を理解する前にツール選定から始める。',
        '試験導入なしで全カテゴリに一度に展開する。',
        'CFOが気にする現金とサービスの数字なしに、「予測精度が上がった」とだけ報告する。'
      ],
      uses: [
        '顧客向けの計画改善提案を組み立てる。',
        '在庫日数と保有コストから投資対効果を作る。',
        '修正ルールを決め、FVAで測る。'
      ],
      interview: [
        { q: '顧客が計画ツールを買いたがっています。どこから始めますか？', a: 'まずベースラインを測り、根本原因を見つけます。問題はプロセス（S&OPがない）とデータ（誤ったリードタイム）であることが多いです。その後、設計したプロセスを支えるツールを選びます。' },
        { q: '計画プロジェクトの価値をどう示しますか？', a: 'KPIの変化をお金に換えます。減った在庫日数 × 売上原価で浮く現金、それに保有コスト率を掛けると年間削減額です。サービスの改善は守った売上として加えます。' }
      ]
    },
    'scm-japan': {
      facts: [
        ['JIT / かんばん', 'かんばんで引き取られるジャストインタイム生産。トヨタ生産方式から。'],
        ['生販在 (PSI)', '生産・販売・在庫の計画：日本でよく見られるS&OPの形。'],
        ['2024年問題', '2024年4月から、トラック運転手の時間外労働は年960時間が上限。'],
        ['モーダルシフト', '貨物をトラックから鉄道や内航海運に移すこと。'],
        ['共同配送', '共同配送：複数の荷主が同じ顧客へのトラックを共有する。']
      ],
      pitfalls: [
        '日本の納品時間帯やサービス水準を無視した海外の配送モデルを真似る。',
        'トラックの輸送力がいつまでも以前の価格で使えると思い込む。',
        '自社拠点だけでBCPを立て、ティア2のサプライヤーを含めない。'
      ],
      uses: [
        '運転時間の上限に合わせて配送ネットワークを設計し直す。',
        'S&OPの規律でPSI会議を運営する。',
        '地震に備えたサプライヤー地図とBCPを作る。'
      ],
      interview: [
        { q: '日本の物流の2024年問題とは何ですか？', a: '2024年4月から、トラック運転手の時間外労働は年960時間が上限になりました。運転手の高齢化と合わせて輸送力が減り、費用が上がり、中継輸送やモーダルシフトなど新しい設計が必要になっています。' },
        { q: '2011年の地震はサプライチェーンに何を教えましたか？', a: '隠れたティア2、ティア3のサプライヤーが産業全体を止めうることです。各社はより深いティアまで調べ、第2拠点を加え、BCPを作りました。' }
      ]
    },
    'scm-incident': {
      facts: [
        ['対策本部', '明確な役割を持ち、決まったリズムで集まって対応を進める小さなチーム。'],
        ['割当', '不足する供給を顧客間で分けるルール。'],
        ['公平な配分', '過去の注文や予測で割り当て、水増し発注で得をする顧客が出ないようにすること。'],
        ['非難しないレビュー', '人ではなく、仕組みとプロセスに原因を探すレビュー。'],
        ['緊急手配（エクスペダイト）', '供給を早めるために割増料金（特急輸送、残業、価格）を払うこと。']
      ],
      pitfalls: [
        '完全な情報を待ってから代替サプライヤーに連絡する。',
        '営業担当者がそれぞれ自分の顧客に在庫を約束する。',
        '対応を遅らせた原因を直さずにインシデントを閉じる。'
      ],
      uses: [
        '混乱への対応手順（プレイブック）を運用する。',
        '不足が起きる前に割当ルールを書いておく。',
        'インシデントの教訓をリスクレビューに戻す。'
      ],
      interview: [
        { q: '主要サプライヤーが止まりました。最初の1時間で何をしますか？', a: '責任者と役割を決めて対策本部を開き、事実（在庫、未出荷の注文、復旧時間）を確かめ、代替供給元に連絡し、割当ルールを決め、顧客へいつどう伝えるかを合意します。' },
        { q: '不足時に過去の注文で割り当てるのはなぜですか？', a: '注文した分がもらえるなら、顧客は必要以上に注文します。実績で割り当てればその動機がなくなり、不足後のブルウィップを避けられます。' }
      ]
    }
  });
})();
