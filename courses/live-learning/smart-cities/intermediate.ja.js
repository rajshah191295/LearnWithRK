/* Smart Cities track: Intermediate lessons (level 'mid').
 * The urban data platform (sample architecture), interoperability and data spaces, a smart waste use case with
 * route numbers, and measuring outcomes with a control area.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state (paint/wires/mark), so a deep link or a jump lands on the same picture.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, cities, companies and figures are fictional examples; prices are example prices.
 * CSS: intermediate.css (ids smc2-); the shared kit (smc-) is in core.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="smc-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral smc-moral hidden' }); };
  var side = function (id) { return I(id, 508, 16, '', { w: 274, cls: 'card gray smc-side hidden' }); };
  var box = function (id, x, y, w, h, html, t) { return I(id, x, y, html, { w: w, h: h, cls: 'smc-box ' + (t || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'smc-tag ' + (t || 'gray') + ' hidden' }); };
  var bt = function (b, s) { return '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('smart-cities ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var sideSet = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(function (l) { return li(l); }).join('')); };

  var S = [];

  /* ======================= 5. The urban data platform ======================= */
  /* Aokawa (fictional): devices, a message every 15 minutes, bytes per message, share offline on a day */
  var DP = { dev: 1200, perDay: 96, bytes: 200, offPct: 4 };
  var DP_MSG = DP.dev * DP.perDay, DP_MB = DP_MSG * DP.bytes / 1e6, DP_GB = DP_MB * 365 / 1000, DP_OFF = DP.dev * DP.offPct / 100;
  if (DP_MSG !== 115200 || DP_MB !== 23.04 || DP_GB.toFixed(1) !== '8.4' || DP_OFF !== 48) throw new Error('sc-data-platform: data');
  var dp = notes('sc-data-platform', [
    ['h1', '# 都市データ基盤（都市OS）'],
    ['l1', '機器：河川水位、ごみ箱、街路灯、バスGPS、大気'],
    ['l2', '通信：LPWA、モバイル、光回線、ゲートウェイ経由'],
    ['l3', 'データハブ：取り込み → 保存 → カタログ → API'],
    ['l4', 'サービス：アプリ、ダッシュボード、オープンデータ、他システム'],
    ['b1', ''],
    ['h2', '# 青川市（架空）・規模の見積もり'],
    ['s1', f('機器{0}台 × 1日{1}件 = {2}件', num(DP.dev), DP.perDay, num(DP_MSG))],
    ['s2', f('× {0}バイト ≈ 1日{1} MB、年{2} GB', DP.bytes, DP_MB.toFixed(0), DP_GB.toFixed(1))],
    ['b2', ''],
    ['h3', '# ハブの中身'],
    ['i1', '時系列データ＋資産台帳（何が、どこに、誰の管理か）'],
    ['i2', 'カタログ：公開／共有／限定'],
    ['i3', 'キー、利用上限、ログ付きのAPI'],
    ['b3', ''],
    ['h4', '# 運用する'],
    ['o1', f('機器の状態：本日{0}%がオフライン = {1}台', DP.offPct, DP_OFF)],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', 'ハブは一度作り、新しいサービスはそれを再利用する']
  ]);
  var DP_DEV = [['河川水位', 'blue'], ['ごみ箱', 'green'], ['街路灯', 'amber'], ['バスGPS', 'purple'], ['大気質', 'gray']];
  var DP_NET = [['LPWA', '小容量、電池'], ['モバイル', 'GPS、映像'], ['光回線', '固定拠点']];
  var DP_HUB = [['取り込み', '確認、変換'], ['保存', '時系列、資産'], ['カタログとアクセス', '誰が何を見られるか'], ['API', 'キー、上限、ログ']];
  var DP_SVC = [['住民アプリ', 'blue'], ['運用ダッシュボード', 'amber'], ['オープンデータ', 'green'], ['他のシステム', 'purple']];
  var DP_D = ids('smc2-dp-d', 5), DP_N = ids('smc2-dp-n', 3), DP_H = ids('smc2-dp-h', 4), DP_S = ids('smc2-dp-s', 4);
  var DP_W1 = ids('smc2-dp-wa', 5), DP_W2 = ids('smc2-dp-wb', 3), DP_W3 = ids('smc2-dp-wc', 4), DP_WH = ids('smc2-dp-wh', 3);
  var DP_WALL = DP_W1.concat(DP_W2, DP_W3, DP_WH);
  var DP_ALL = DP_D.concat(DP_N, DP_H, DP_S, ['smc2-dp-hub', 'smc2-dp-k', 'smc2-dp-tiers', 'smc2-dp-off', 'smc2-dp-side', 'smc2-dp-moral']);
  var DP_DY = function (k) { return 52 + k * 62; }, DP_NY = function (k) { return 80 + k * 96; }, DP_HY = function (k) { return 54 + k * 74; };
  var dpWires = '';
  DP_D.forEach(function (id, k) { var y = DP_DY(k) + 22, ny = DP_NY(k < 2 ? 0 : k < 4 ? (k === 3 ? 1 : 0) : 2) + 25; dpWires += wire('smc2-dp-wa' + k, 'M 112 ' + y + ' L 140 ' + ny, { cls: 'smc-thin' }); });
  DP_N.forEach(function (id, k) { dpWires += wire('smc2-dp-wb' + k, 'M 226 ' + (DP_NY(k) + 25) + ' L 252 ' + (DP_HY(0) + 26), { cls: 'smc-thin' }); });
  DP_H.slice(0, 3).forEach(function (id, k) { dpWires += wire('smc2-dp-wh' + k, 'M 320 ' + (DP_HY(k) + 52) + ' L 320 ' + (DP_HY(k + 1) - 2), {}); });
  DP_S.forEach(function (id, k) { dpWires += wire('smc2-dp-wc' + k, 'M 388 ' + (DP_HY(3) + 26) + ' L 408 ' + (DP_HY(k) + 26), { cls: 'smc-thin smc-blue' }); });
  var DP_BASE = DP_D.concat(DP_N).join(' ');
  S.push({
    level: 'mid', id: 'sc-data-platform', title: '都市データ基盤', pillar: 'システム', file: 'data-platform.md',
    tag: 'センサーは通信網で1つの<b>データハブ</b>にデータを送り、各サービスは自前の配線ではなく<b>API</b>で読み出します。',
    code: dp.code,
    html: svg(dpWires) +
      DP_DEV.map(function (r, k) { return box('smc2-dp-d' + k, 10, DP_DY(k), 102, 44, '<b>' + r[0] + '</b>', r[1]); }).join('') +
      DP_NET.map(function (r, k) { return box('smc2-dp-n' + k, 140, DP_NY(k), 86, 50, bt(r[0], r[1]), 'blue'); }).join('') +
      I('smc2-dp-hub', 244, 26, '<span class="region-l">データハブ</span>', { w: 152, h: 330, cls: 'region hidden' }) +
      DP_HUB.map(function (r, k) { return box('smc2-dp-h' + k, 254, DP_HY(k), 132, 52, bt(r[0], r[1]), 'green'); }).join('') +
      DP_SVC.map(function (r, k) { return box('smc2-dp-s' + k, 408, DP_HY(k), 88, 52, '<b>' + r[0] + '</b>', r[1]); }).join('') +
      tag('smc2-dp-k', 10, 364, 486, f('1日{0}件・約{1} MB/日', num(DP_MSG), DP_MB.toFixed(0)), 'green') +
      tag('smc2-dp-tiers', 10, 364, 486, '公開：誰でも・共有：契約したパートナー・限定：指定の職員', 'purple') +
      tag('smc2-dp-off', 10, 364, 486, f('本日{1}台中{0}台が無応答：修理チケットを発行', DP_OFF, num(DP.dev)), 'red') +
      side('smc2-dp-side') +
      moral('smc2-dp-moral', 'ハブは一度作り、新しいサービスはそれを再利用する'),
    steps: [
      { line: dp.at('h1', 'l1'), say: '一番下は<b>機器</b>です。河川水位計、ごみ箱の充填センサー、街路灯の制御器、バスGPS、大気センサー。', run: function (a) {
        sideSet(a, 'smc2-dp-side', '機器', ['それぞれ1つのものを測り、小さなメッセージを送る。', '多くは電池で何年も動くので、送信はまれ。', 'それぞれに直す担当者が必要。']);
        paint(a, DP_ALL, DP_D.join(' ') + ' smc2-dp-side'); wires(a, DP_WALL, '');
      }, wait: 3600 },
      { line: dp.at('l2'), say: '機器は<b>通信網</b>で市に届きます。小さな電池式センサーには省電力広域（LPWA）、GPSや映像にはモバイル、固定の拠点には光回線です。', run: function (a) {
        sideSet(a, 'smc2-dp-side', 'データで通信網を選ぶ', ['<b>LPWA</b>：ごく小さなメッセージ、何年も持つ電池、安い料金。', '<b>モバイル（LTE/5G）</b>：データが多め、電源が必要。', '<b>光回線</b>：カメラ、信号機、大きな拠点。']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-side'); wires(a, DP_WALL, DP_W1.join(' '));
      }, wait: 4000 },
      { line: dp.at('l3', 'h2', 's1', 's2'), say: f('すべては1つの<b>データハブ</b>に届きます。<b>取り込み</b>が1日{0}件のメッセージを確認・変換しますが、容量は約{1} MBだけです。', num(DP_MSG), DP_MB.toFixed(0)), run: function (a) {
        sideSet(a, 'smc2-dp-side', '取り込み', ['各メッセージを確認：既知の機器か？妥当な値か？', 'ベンダーごとの形式を1つのモデルに変換。', 'センサーのデータは小さい。映像は例外。']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub smc2-dp-h0 smc2-dp-k smc2-dp-side'); wires(a, DP_WALL, DP_W1.concat(DP_W2).join(' '));
        a.send('smc2-dp-n0', 'smc2-dp-h0', '通知');
      }, wait: 4000 },
      { line: dp.at('h3', 'i1'), say: '<b>保存</b>では時系列データ（時間ごとの測定値）と<b>資産台帳</b>を持ちます。各機器が何で、どこにあり、誰の管理かです。', run: function (a) {
        sideSet(a, 'smc2-dp-side', '保存', ['時系列：値＋時刻＋機器。', '資産台帳：場所、管理者、設置日、電池。', '地図には3D都市モデル（日本のPLATEAUのオープンデータなど）が使える。']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub smc2-dp-h0 smc2-dp-h1 smc2-dp-side'); wires(a, DP_WALL, DP_W1.concat(DP_W2).join(' ') + ' smc2-dp-wh0');
      }, wait: 4000 },
      { line: dp.at('i2'), say: '<b>カタログ</b>はすべてのデータセットとアクセスレベルを一覧にします。誰でも公開、パートナーと共有、または限定です。', run: function (a) {
        sideSet(a, 'smc2-dp-side', 'カタログとアクセス', ['人はカタログを検索してデータを見つける。', '各データセットに管理者とアクセスレベルがある。', '個人データは決して「公開」にしない。']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub smc2-dp-h0 smc2-dp-h1 smc2-dp-h2 smc2-dp-tiers smc2-dp-side');
        wires(a, DP_WALL, DP_W1.concat(DP_W2).join(' ') + ' smc2-dp-wh0 smc2-dp-wh1');
      }, wait: 4000 },
      { line: dp.at('i3', 'l4'), say: 'サービスは<b>API</b>経由でのみデータを読みます。各アプリにはキー、利用上限、読んだ内容のログがあります。', run: function (a) {
        sideSet(a, 'smc2-dp-side', 'API', ['市とパートナーのための、文書化された1つの入口。', 'キーで誰が呼んでいるかがわかり、ログで何を取ったかがわかる。', '新しいアプリに機器への新しい配線は不要。']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub ' + DP_H.join(' ') + ' smc2-dp-s0 smc2-dp-s1 smc2-dp-side');
        wires(a, DP_WALL, DP_W1.concat(DP_W2, DP_WH).join(' ') + ' smc2-dp-wc0 smc2-dp-wc1');
        a.send('smc2-dp-h3', 'smc2-dp-s0', 'API');
      }, wait: 4000 },
      { line: dp.at('l4'), say: '同じAPIが誰でも使える<b>オープンデータ</b>と、道路補修や防災などの<b>市の他のシステム</b>にもデータを届けます。', run: function (a) {
        sideSet(a, 'smc2-dp-side', '1つの源、多くの用途', ['オープンデータで地元企業や学生がサービスを作れる。', '他の部署は自前のコピーを持たなくてよくなる。', 'だからハブを作る価値がある。']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub ' + DP_H.join(' ') + ' ' + DP_S.join(' ') + ' smc2-dp-side');
        wires(a, DP_WALL, DP_WALL.join(' '));
      }, wait: 3800 },
      { line: dp.at('h4', 'o1'), say: f('運用は毎日の仕事です。今日は{1}台中<b>{0}</b>台が無応答になりました。基盤が修理チケットを発行します。', DP_OFF, num(DP.dev)), run: function (a) {
        sideSet(a, 'smc2-dp-side', '運用', ['機器の状態を見る：電池、最後のメッセージ、おかしな値。', '誰も気づかない故障センサーは、ないより悪い。', '人員と予備機の予算を毎年確保する。']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub ' + DP_H.join(' ') + ' ' + DP_S.join(' ') + ' smc2-dp-off smc2-dp-side');
        wires(a, DP_WALL, DP_WALL.join(' '));
        tone(a, 'smc2-dp-d4', 'red'); a.flash('smc2-dp-d4 smc2-dp-off');
      }, wait: 4000 },
      { line: dp.at('h5', 't1'), say: 'まとめ：ハブは一度作ります。新しいサービスは同じデータ、セキュリティ、APIを再利用します。', run: function (a) {
        sideSet(a, 'smc2-dp-side', 'パターン', ['機器 → 通信網 → ハブ → サービス。', '1つのデータモデル、1つのカタログ、1つのAPIゲートウェイ。', '多くのベンダーが接続できる。']);
        paint(a, DP_ALL, DP_BASE + ' smc2-dp-hub ' + DP_H.join(' ') + ' ' + DP_S.join(' ') + ' smc2-dp-side smc2-dp-moral');
        wires(a, DP_WALL, DP_WALL.join(' '));
      }, wait: 4000 }
    ]
  });
  /* only the operations step paints the air sensor red */
  S[S.length - 1].steps.forEach(function (st, k) {
    if (k === 7) return;
    var run = st.run;
    st.run = function (a) { tone(a, 'smc2-dp-d4', 'gray'); run(a); };
  });

  /* ======================= 6. Data spaces and open APIs ======================= */
  var IO_SYS = [['街路灯', 'ベンダーA'], ['ごみ箱', 'ベンダーB'], ['バスGPS', 'バス会社'], ['河川水位', 'ベンダーC'], ['駐車場', 'ベンダーD']];
  var IO_SVC = [['住民アプリ', 'blue'], ['運用ダッシュボード', 'amber'], ['オープンデータ', 'green'], ['防災システム', 'red']];
  var p2p = function (s, v) { return s * v; }, hub = function (s, v) { return s + v; };
  if (p2p(4, 3) !== 12 || hub(4, 3) !== 7 || p2p(5, 4) !== 20 || hub(5, 4) !== 9) throw new Error('sc-interop: data');
  var io = notes('sc-interop', [
    ['h1', '# サイロ'],
    ['s1', 'ベンダーごとに独自の形式、API、アプリ'],
    ['s2', f('{0}システム × {1}サービス = 個別連携{2}本', 4, 3, p2p(4, 3))],
    ['b1', ''],
    ['h2', '# 共通データモデル＋オープンAPI'],
    ['m1', 'ものごとに1つの形（駐車区画、ごみ箱）'],
    ['m2', 'オープン標準の例：NGSI-LD（ETSI）'],
    ['m3', f('{0} + {1} = アダプター{2}個', 4, 3, hub(4, 3))],
    ['m4', f('1つずつ追加：{0}対{1}', p2p(5, 4), hub(5, 4))],
    ['b2', ''],
    ['h3', '# データスペース'],
    ['d1', '組織をまたいで共有し、所有者が管理を保つ'],
    ['d2', 'コネクター＋カタログ＋利用ポリシー'],
    ['d3', 'ポリシー：目的、誰が、期間、転売禁止'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['t1', '個別連携より標準モデルとオープンAPI']
  ]);
  var IO_SY = function (k) { return 30 + k * 66; }, IO_VY = function (k) { return 50 + k * 80; };
  var IO_S = ids('smc2-io-s', 5), IO_V = ids('smc2-io-v', 4);
  var IO_P = [], IO_H = [], ioW = '';
  range(5).forEach(function (s) {
    range(4).forEach(function (v) {
      var id = 'smc2-io-p' + s + v;
      IO_P.push(id);
      ioW += wire(id, 'M 132 ' + (IO_SY(s) + 25) + ' L 354 ' + (IO_VY(v) + 25), { cls: 'smc-thin smc-red', marker: 'none' });
    });
    IO_H.push('smc2-io-hs' + s);
    ioW += wire('smc2-io-hs' + s, 'M 132 ' + (IO_SY(s) + 25) + ' L 196 ' + 190, { cls: 'smc-thin smc-green', marker: 'none' });
  });
  range(4).forEach(function (v) { IO_H.push('smc2-io-hv' + v); ioW += wire('smc2-io-hv' + v, 'M 300 190 L 354 ' + (IO_VY(v) + 25), { cls: 'smc-thin smc-green' }); });
  ioW += wire('smc2-io-dw0', 'M 148 120 L 340 120', { cls: 'smc-blue' }) + wire('smc2-io-dw1', 'M 340 150 L 148 150', { cls: 'smc-amber dashed', marker: 'none' });
  var IO_DW = ['smc2-io-dw0', 'smc2-io-dw1'];
  var IO_WALL = IO_P.concat(IO_H, IO_DW);
  var p2pIds = function (ns, nv) { return IO_P.filter(function (id) { var s = +id.charAt(9), v = +id.charAt(10); return s < ns && v < nv; }); };
  var hubIds = function (ns, nv) { return IO_H.filter(function (id) { var k = +id.charAt(10); return id.charAt(9) === 's' ? k < ns : k < nv; }); };
  if (p2pIds(4, 3).length !== 12 || hubIds(4, 3).length !== 7 || p2pIds(5, 4).length !== 20 || hubIds(5, 4).length !== 9) throw new Error('sc-interop: wires');
  var IO_ALL = IO_S.concat(IO_V, ['smc2-io-hub', 'smc2-io-cnt', 'smc2-io-fmt', 'smc2-io-oa', 'smc2-io-ob', 'smc2-io-ca', 'smc2-io-cb', 'smc2-io-pol', 'smc2-io-cat',
    'smc2-io-side', 'smc2-io-moral']);
  var ioSet = function (ns, nv) { return IO_S.slice(0, ns).concat(IO_V.slice(0, nv)).join(' '); };
  S.push({
    level: 'mid', id: 'sc-interop', title: 'データスペースとオープンAPI', pillar: 'システム', file: 'interop.md',
    tag: '個別連携は<b>システム × サービス</b>で増え、共通データモデルとオープンAPIは<b>システム + サービス</b>で増えます。',
    code: io.code,
    html: svg(ioW) +
      IO_SYS.map(function (r, k) { return box('smc2-io-s' + k, 10, IO_SY(k), 122, 50, bt(r[0], r[1]), 'gray'); }).join('') +
      IO_SVC.map(function (r, k) { return box('smc2-io-v' + k, 356, IO_VY(k), 136, 50, '<b>' + r[0] + '</b>', r[1]); }).join('') +
      box('smc2-io-hub', 198, 150, 102, 80, bt('共通モデル＋オープンAPI', 'ものごとに1つの形'), 'green') +
      tag('smc2-io-cnt', 140, 362, 220, '', 'red') +
      I('smc2-io-fmt', 140, 250, '<div class="smc-tbl"><table><tr><th>ベンダー</th><th>「満杯」の項目</th></tr><tr><td>B</td><td>fill_pct: 82</td></tr>' +
        '<tr><td>E</td><td>level: "HIGH"</td></tr><tr><td>F</td><td>distance_mm: 140</td></tr></table></div>', { w: 210, cls: 'card gray hidden' }) +
      box('smc2-io-oa', 10, 90, 136, 90, bt('バス会社', 'リアルタイムのバス位置を保有'), 'purple') +
      box('smc2-io-ob', 342, 90, 150, 90, bt('市', '住民アプリに使いたい'), 'blue') +
      tag('smc2-io-ca', 10, 186, 136, 'コネクター', 'green') +
      tag('smc2-io-cb', 342, 186, 150, 'コネクター', 'green') +
      I('smc2-io-pol', 120, 236, hd('利用ポリシー') + '<div class="smc-li">目的：住民アプリのみ</div><div class="smc-li">転売禁止、他の用途禁止</div>' +
        '<div class="smc-li">30日間保存し、その後削除</div>', { w: 260, cls: 'card amber smc-card hidden' }) +
      tag('smc2-io-cat', 120, 30, 260, 'カタログ：何が、どんな条件であるか', 'gray') +
      side('smc2-io-side') +
      moral('smc2-io-moral', '個別連携より標準モデルとオープンAPI'),
    steps: [
      { line: io.at('h1', 's1'), say: '青川市は4社から4つのシステムを買いました。それぞれが<b>独自の形式、API、アプリ</b>を持つサイロです。', run: function (a) {
        sideSet(a, 'smc2-io-side', 'サイロ', ['各ベンダーが機器からアプリまで一式を売る。', '職員は4つのダッシュボードにログインする。', 'データを組み合わせられない。']);
        paint(a, IO_ALL, ioSet(4, 0) + ' smc2-io-side'); wires(a, IO_WALL, '');
      }, wait: 3600 },
      { line: io.at('s1'), say: '「ごみ箱が満杯」でさえ3通りの書き方があります。使う側はすべての形式を覚えなければなりません。', run: function (a) {
        sideSet(a, 'smc2-io-side', '同じ事実、3つの形', ['パーセント、単語、ミリ単位の距離。', 'それぞれに変換が必要。', '単位や意味が混ざる。']);
        paint(a, IO_ALL, ioSet(4, 0) + ' smc2-io-fmt smc2-io-side'); wires(a, IO_WALL, '');
      }, wait: 3800 },
      { line: io.at('s2'), say: f('データを必要とするサービスは3つ。各システムを各サービスにつなぐと、個別連携は<b>{0}</b>本になります。', p2p(4, 3)), run: function (a) {
        a.text('smc2-io-cnt', f('個別連携{0}本', p2p(4, 3))); tone(a, 'smc2-io-cnt', 'red');
        sideSet(a, 'smc2-io-side', 'ポイント・ツー・ポイント', ['連携ごとに作り、テストし、費用を払う。', 'どちらかが変わるたびに壊れる。', '費用はシステム × サービスで増える。']);
        paint(a, IO_ALL, ioSet(4, 3) + ' smc2-io-cnt smc2-io-side'); wires(a, IO_WALL, p2pIds(4, 3).join(' '));
      }, wait: 3800 },
      { line: io.at('h2', 'm1', 'm2'), say: '代わりに<b>ものごとに1つの形</b>を決めます。共通データモデルを1つのオープンAPIで提供します。NGSI-LDはそのためのオープン標準の1つです。', run: function (a) {
        sideSet(a, 'smc2-io-side', '共通データモデル', ['ごみ箱はどのシステムでも同じ項目を持つ。', 'オープン標準：NGSI-LD（ETSI）と共有の「スマートデータモデル」。', '日本の多くの都市OSもこの考え方に沿っている。']);
        paint(a, IO_ALL, ioSet(4, 3) + ' smc2-io-hub smc2-io-side'); wires(a, IO_WALL, '');
      }, wait: 4000 },
      { line: io.at('m3'), say: f('各システムは入口のアダプター1つ、各サービスは出口の接続1つで済みます。{1}本ではなく<b>{0}</b>個です。', hub(4, 3), p2p(4, 3)), run: function (a) {
        a.text('smc2-io-cnt', f('{1}本ではなくアダプター{0}個', hub(4, 3), p2p(4, 3))); tone(a, 'smc2-io-cnt', 'green');
        sideSet(a, 'smc2-io-side', 'ハブ・アンド・スポーク', ['費用はシステム + サービスで増える。', 'ベンダーを変えても触るのはアダプター1つ。', 'モデルとAPIをすべての調達仕様に書く。']);
        paint(a, IO_ALL, ioSet(4, 3) + ' smc2-io-hub smc2-io-cnt smc2-io-side'); wires(a, IO_WALL, hubIds(4, 3).join(' '));
      }, wait: 3800 },
      { line: io.at('m4'), say: f('システムとサービスを1つずつ追加すると、個別連携は<b>{0}</b>本に跳ね上がり、共通モデルなら<b>{1}</b>個で済みます。', p2p(5, 4), hub(5, 4)), run: function (a) {
        a.text('smc2-io-cnt', f('{1}本ではなくアダプター{0}個', hub(5, 4), p2p(5, 4))); tone(a, 'smc2-io-cnt', 'green');
        sideSet(a, 'smc2-io-side', '規模が大きいほど差が出る', [f('ポイント・ツー・ポイント：{0} × {1} = {2}', 5, 4, p2p(5, 4)), f('共通モデル：{0} + {1} = {2}', 5, 4, hub(5, 4)), '新しいシステムが増えるたびに差が広がる。']);
        paint(a, IO_ALL, ioSet(5, 4) + ' smc2-io-hub smc2-io-cnt smc2-io-side'); wires(a, IO_WALL, hubIds(5, 4).join(' '));
        a.flash('smc2-io-s4 smc2-io-v3');
      }, wait: 4000 },
      { line: io.at('h3', 'd1'), say: '他者のデータもあります。バス会社はリアルタイム位置を共有しますが、使われ方は<b>自分で管理</b>したいと考えます。', run: function (a) {
        sideSet(a, 'smc2-io-side', 'データスペース', ['データは要求が承認されるまで所有者の手元にある。', '共有は双方が合意したルールに従う。', 'データを失うことを恐れる企業に役立つ。']);
        paint(a, IO_ALL, 'smc2-io-oa smc2-io-ob smc2-io-side'); wires(a, IO_WALL, '');
      }, wait: 3800 },
      { line: io.at('d2', 'd3'), say: '双方が<b>コネクター</b>を動かします。カタログに何があるかが示され、<b>利用ポリシー</b>がデータとともに移動します。目的、期間、転売禁止です。', run: function (a) {
        sideSet(a, 'smc2-io-side', '仕組み', ['市はカタログでデータセットを見つける。', 'コネクターはポリシーの下でのみデータを交換する。', 'すべての交換が双方に記録される。']);
        paint(a, IO_ALL, 'smc2-io-oa smc2-io-ob smc2-io-ca smc2-io-cb smc2-io-pol smc2-io-cat smc2-io-side'); wires(a, IO_WALL, IO_DW.join(' '));
        a.send('smc2-io-ca', 'smc2-io-cb', 'データ＋ポリシー');
      }, wait: 4200 },
      { line: io.at('h4', 't1'), say: 'まとめ：市の中では共通モデルとオープンAPIを、外部のパートナーとはデータスペースのルールを合意しましょう。', run: function (a) {
        a.text('smc2-io-cnt', f('{1}本ではなくアダプター{0}個', hub(5, 4), p2p(5, 4))); tone(a, 'smc2-io-cnt', 'green');
        sideSet(a, 'smc2-io-side', 'すべての調達仕様に', ['市のデータモデルを使う。', '公開され文書化されたAPIを提供する。', 'データはいつでも出力できる。']);
        paint(a, IO_ALL, ioSet(5, 4) + ' smc2-io-hub smc2-io-cnt smc2-io-side smc2-io-moral'); wires(a, IO_WALL, hubIds(5, 4).join(' '));
      }, wait: 4000 }
    ]
  });

  /* ======================= 7. Smart waste: collect only what is needed ======================= */
  /* 12 public bins in a park district (1 px = 10 m), today's fill % and daily fill rate %; depot */
  var WB = [[90, 70], [200, 60], [320, 80], [430, 70], [70, 170], [180, 160], [300, 180], [420, 170], [100, 280], [220, 270], [330, 290], [440, 280]];
  var WF = [35, 82, 40, 20, 70, 90, 30, 78, 15, 55, 88, 25];
  var WR = [10, 20, 12, 5, 25, 15, 8, 10, 5, 12, 18, 6];
  var WD = [250, 350], W_FULL = 75, W_SOON = 90;
  var W_A = range(12).filter(function (k) { return WF[k] >= W_FULL; });
  var W_B = range(12).filter(function (k) { return WF[k] < W_FULL && WF[k] + WR[k] >= W_SOON; });
  var W_SEL = W_A.concat(W_B);
  /* nearest-neighbour route from the depot and back; returns [order, length in px] */
  var route = function (set) {
    var cur = WD, left = set.slice(), ord = [], d = 0;
    while (left.length) {
      var bi = 0, bd = 1e9;
      left.forEach(function (k, i) { var dd = Math.hypot(WB[k][0] - cur[0], WB[k][1] - cur[1]); if (dd < bd) { bd = dd; bi = i; } });
      d += bd; cur = WB[left[bi]]; ord.push(left[bi]); left.splice(bi, 1);
    }
    return [ord, Math.round(d + Math.hypot(cur[0] - WD[0], cur[1] - WD[1]))];
  };
  var W_RA = route(range(12)), W_RB = route(W_SEL);
  var W_KA = W_RA[1] / 100, W_KB = W_RB[1] / 100, W_CUT = Math.round(100 * (1 - W_KB / W_KA));
  var W_AVG = Math.round(sum(WF) / 12);
  if (W_A.join() !== '1,5,7,10' || W_B.join() !== '4' || W_RA[1] !== 1448 || W_RB[1] !== 1017 || W_CUT !== 30 || W_AVG !== 52) throw new Error('sc-waste-routes: data');
  var wPath = function (ord) { return 'M ' + WD[0] + ' ' + WD[1] + ord.map(function (k) { return ' L ' + WB[k][0] + ' ' + WB[k][1]; }).join('') + ' L ' + WD[0] + ' ' + WD[1]; };
  var wr = notes('sc-waste-routes', [
    ['h1', '# スマートごみ収集・公園地区（架空）'],
    ['a1', '公共のごみ箱12個、固定ルートで毎日回収'],
    ['a2', f('今日の平均充填率：{0}%', W_AVG)],
    ['b1', ''],
    ['h2', '# 充填センサー'],
    ['s1', '超音波センサーが1時間ごとに充填率を報告'],
    ['s2', f('ルール1：充填率 ≥ {0}% なら回収', W_FULL)],
    ['s3', f('ルール2：充填率＋1日の増加 ≥ {0}% なら回収', W_SOON)],
    ['b2', ''],
    ['h3', '# 今日のルート'],
    ['r1', f('固定：12個・{0} km', W_KA.toFixed(1))],
    ['r2', f('センサー方式：{0}個・{1} km（−{2}%）', W_SEL.length, W_KB.toFixed(1), W_CUT)],
    ['b3', ''],
    ['h4', '# 注意点'],
    ['w1', 'センサーは故障する：固定ルートに戻す'],
    ['w2', 'km だけでなく、あふれと苦情を測る'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '予定ではなく、満杯のものを回収する']
  ]);
  var W_DOT = ids('smc2-wr-b', 12);
  var W_ALL = W_DOT.concat(['smc2-wr-map', 'smc2-wr-dep', 'smc2-wr-ka', 'smc2-wr-kb', 'smc2-wr-fail', 'smc2-wr-side', 'smc2-wr-moral']);
  var W_WIRES = ['smc2-wr-ra', 'smc2-wr-rb'];
  /* paint every bin: mode 0 plain, 1 show fill, 2 rule 1, 3 rules 1+2 */
  var wDots = function (a, mode) {
    W_DOT.forEach(function (id, k) {
      a.text(id, mode ? WF[k] + '%' : '');
      var t = 'gray';
      if (mode === 1) t = WF[k] >= W_FULL ? 'red' : WF[k] >= 50 ? 'amber' : 'green';
      if (mode >= 2) t = W_A.indexOf(k) >= 0 ? 'red' : (mode === 3 && W_B.indexOf(k) >= 0) ? 'amber' : 'gray';
      tone(a, id, t);
      if (mode >= 2 && t === 'gray') a.add(id, 'smc-dim'); else a.rm(id, 'smc-dim');
    });
  };
  S.push({
    level: 'mid', id: 'sc-waste-routes', title: 'スマートごみ収集：満杯のものを回収', pillar: '活用例', file: 'waste-routes.md',
    tag: '充填センサーで、毎日の固定巡回が、必要なごみ箱から<b>毎朝作るルート</b>に変わります。',
    code: wr.code,
    html: svg(wire('smc2-wr-ra', wPath(W_RA[0]), { cls: 'smc-thin dashed', marker: 'none' }) + wire('smc2-wr-rb', wPath(W_RB[0]), { cls: 'smc-green', marker: 'none' })) +
      I('smc2-wr-map', 30, 26, '<span class="region-l">公園地区</span>', { w: 460, h: 300, cls: 'region hidden' }) +
      WB.map(function (p, k) { return I('smc2-wr-b' + k, p[0] - 19, p[1] - 19, '', { w: 38, h: 38, cls: 'smc-dot gray hidden' }); }).join('') +
      I('smc2-wr-dep', WD[0] - 50, WD[1] - 16, '車庫', { w: 100, h: 32, cls: 'smc-box purple hidden' }) +
      tag('smc2-wr-ka', 10, 336, 170, f('固定：12個・{0} km', W_KA.toFixed(1)), 'gray') +
      tag('smc2-wr-kb', 320, 336, 176, f('今日：{0}個・{1} km', W_SEL.length, W_KB.toFixed(1)), 'green') +
      I('smc2-wr-fail', 300, 24, 'センサーが無応答？回収対象として扱う。', { w: 196, h: 44, cls: 'smc-alert hidden' }) +
      side('smc2-wr-side') +
      moral('smc2-wr-moral', '予定ではなく、満杯のものを回収する'),
    steps: [
      { line: wr.at('h1', 'a1'), say: '公園地区には<b>公共のごみ箱が12個</b>あります。トラックが毎日固定の巡回で全部を空にします。', run: function (a) {
        wDots(a, 0);
        sideSet(a, 'smc2-wr-side', '固定の巡回', ['毎日同じルート、同じ時間。', '計画は簡単だが、中身は見えない。', 'イベントの日は混む箱がどのみちあふれる。']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-side'); wires(a, W_WIRES, '');
      }, wait: 3600 },
      { line: wr.at('r1'), say: f('固定の巡回は12個すべてを回り、1日<b>{0} km</b>です。', W_KA.toFixed(1)), run: function (a) {
        wDots(a, 0);
        sideSet(a, 'smc2-wr-side', '巡回の費用', ['運転手の時間、燃料、車両の摩耗、排出。', '費用の大半は距離と停車回数で決まる。']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-ka smc2-wr-side'); wires(a, W_WIRES, 'smc2-wr-ra');
      }, wait: 3600 },
      { line: wr.at('h2', 's1', 'a2'), say: f('充填センサーで中身が見えます。今日の平均充填率はわずか<b>{0}%</b>です。', W_AVG), run: function (a) {
        wDots(a, 1);
        sideSet(a, 'smc2-wr-side', '充填センサー', ['ふたの超音波センサーがごみまでの距離を測る。', 'LPWAで1時間ごとに充填率を報告。', '電池は何年も持つ。']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-ka smc2-wr-side'); wires(a, W_WIRES, 'smc2-wr-ra');
      }, wait: 3800 },
      { line: wr.at('s2'), say: f('ルール1：<b>{0}%</b>以上の箱を回収します。今日は{1}個です。', W_FULL, W_A.length), run: function (a) {
        wDots(a, 2);
        sideSet(a, 'smc2-wr-side', 'ルール1：いま満杯', [f('充填率 ≥ {0}% → 今日のリストへ。', W_FULL), '簡単だが、今夜あふれる箱を見逃す。']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-side'); wires(a, W_WIRES, '');
      }, wait: 3600 },
      { line: wr.at('s3'), say: f('ルール2は先を読みます。充填率に普段の1日の増加分を足します。{0}%の箱は1日に{1}%増えるので、リストに加わります。', WF[W_B[0]], WR[W_B[0]]), run: function (a) {
        wDots(a, 3);
        sideSet(a, 'smc2-wr-side', 'ルール2：まもなく満杯', [f('{0}% + {1}% = {2}% ≥ {3}%', WF[W_B[0]], WR[W_B[0]], WF[W_B[0]] + WR[W_B[0]], W_SOON), '1日の増加率は過去の測定値から。', '簡単な予測。イベントや天気も加えられる。']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-side'); wires(a, W_WIRES, '');
        a.flash('smc2-wr-b' + W_B[0]);
      }, wait: 4000 },
      { line: wr.at('h3', 'r2'), say: f('ルートは毎朝、その{0}個を通るように作り直されます。{2} kmではなく<b>{1} km</b>、約{3}%短くなります。', W_SEL.length, W_KB.toFixed(1), W_KA.toFixed(1), W_CUT), run: function (a) {
        wDots(a, 3);
        sideSet(a, 'smc2-wr-side', '今日のルート', ['車庫から出発し、いちばん近い箱を順に回る。', '停車回数の削減は距離の削減と同じくらい大切。', '運転手はタブレットでリストを受け取る。']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-ka smc2-wr-kb smc2-wr-side'); wires(a, W_WIRES, 'smc2-wr-rb');
      }, wait: 4000 },
      { line: wr.at('r1', 'r2'), say: '距離だけがすべてではありません。トラックはやはり地区内を走ります。停車が減れば運転手の時間も節約できます。', run: function (a) {
        wDots(a, 3);
        sideSet(a, 'smc2-wr-side', '正直な数字', [f('回る箱：12 → {0}', W_SEL.length), f('距離：−{0}%', W_CUT), '浮いた時間は混む地区に回すか、台数を減らすのに使える。']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-ka smc2-wr-kb smc2-wr-side'); wires(a, W_WIRES, 'smc2-wr-ra smc2-wr-rb');
      }, wait: 3800 },
      { line: wr.at('h4', 'w1', 'w2'), say: 'センサーが無応答なら、その箱は<b>回収対象</b>として扱います。そしてkmだけでなく、あふれと苦情を追います。', run: function (a) {
        wDots(a, 3);
        sideSet(a, 'smc2-wr-side', '安全側に倒す', ['データがないことを「空」とみなしてはいけない。', '毎週、一部の箱を目で確認する。', '成果KPI：あふれ、苦情、トン当たり費用。']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-fail smc2-wr-kb smc2-wr-side'); wires(a, W_WIRES, 'smc2-wr-rb');
      }, wait: 4000 },
      { line: wr.at('h5', 't1'), say: 'まとめ：予定ではなく満杯のものを回収し、安全な代替手段を残しておきましょう。', run: function (a) {
        wDots(a, 3);
        sideSet(a, 'smc2-wr-side', 'パターン', ['測る → 簡単なルールで決める → ルートを計画する。', '同じパターンは融雪剤の箱、駐車場、道路清掃にも合う。']);
        paint(a, W_ALL, W_DOT.join(' ') + ' smc2-wr-map smc2-wr-dep smc2-wr-ka smc2-wr-kb smc2-wr-side smc2-wr-moral'); wires(a, W_WIRES, 'smc2-wr-rb');
      }, wait: 4000 }
    ]
  });

  /* ======================= 8. Measuring outcomes ======================= */
  /* injury crashes near schools, 12 months before and after: pilot district, comparison district */
  var MO = { pB: 48, pA: 36, cB: 50, cA: 45 };
  var MO_NAIVE = Math.round(100 * (MO.pA - MO.pB) / MO.pB), MO_CTRL = Math.round(100 * (MO.cA - MO.cB) / MO.cB), MO_NET = MO_NAIVE - MO_CTRL;
  var MO_EXP = MO.pB * MO.cA / MO.cB, MO_SAVED = MO_EXP - MO.pA;
  if (MO_NAIVE !== -25 || MO_CTRL !== -10 || MO_NET !== -15 || MO_EXP.toFixed(1) !== '43.2' || MO_SAVED.toFixed(1) !== '7.2') throw new Error('sc-outcomes: data');
  var mo = notes('sc-outcomes', [
    ['h1', '# アウトプット → アウトカム → インパクト'],
    ['o1', 'アウトプット：スマート横断歩道40か所を設置'],
    ['o2', 'アウトカム：学校周辺で運転手が減速する'],
    ['o3', 'インパクト：けがをする子どもが減る'],
    ['b1', ''],
    ['h2', '# ベースライン付きのKPI'],
    ['k1', '学校周辺の人身事故、12か月あたり'],
    ['k2', f('実証地区：{0} → {1}（{2}%）', MO.pB, MO.pA, MO_NAIVE)],
    ['b2', ''],
    ['h3', '# 似た地区と比べる'],
    ['c1', f('比較地区：{0} → {1}（{2}%）', MO.cB, MO.cA, MO_CTRL)],
    ['c2', f('効果 ≈ {0}% −（{1}%）= {2}ポイント', MO_NAIVE, MO_CTRL, MO_NET)],
    ['c3', f('実証なしの期待値：{0}・実際{1}', MO_EXP.toFixed(1), MO.pA)],
    ['b3', ''],
    ['h4', '# 報告'],
    ['r1', '先行KPI（速度）＋遅行KPI（事故）'],
    ['r2', '方法、データ、成果あたり費用を公開'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', 'ベースラインと比較対象に対して成果を数える']
  ]);
  var MO_PX = 4, MO_BASE = 330;
  var MO_BARS = [['smc2-mo-pb', MO.pB, 60, 'gray', '実証・前'], ['smc2-mo-pa', MO.pA, 140, 'green', '実証・後'],
    ['smc2-mo-cb', MO.cB, 270, 'gray', '比較・前'], ['smc2-mo-ca', MO.cA, 350, 'blue', '比較・後']];
  var MO_L = ids('smc2-mo-l', 3);
  var MO_B = MO_BARS.map(function (r) { return r[0]; }), MO_BL = MO_BARS.map(function (r) { return r[0] + 'l'; });
  var MO_ALL = MO_L.concat(MO_B, MO_BL, ['smc2-mo-axis', 'smc2-mo-exp', 'smc2-mo-naive', 'smc2-mo-net', 'smc2-mo-noise', 'smc2-mo-side', 'smc2-mo-moral']);
  var moBar = function (r) {
    return I(r[0], r[2], MO_BASE - r[1] * MO_PX, '<span>' + r[1] + '</span>', { w: 70, h: r[1] * MO_PX, cls: 'smc-bar smc-vbar ' + r[3] + ' hidden' }) +
      I(r[0] + 'l', r[2] - 15, MO_BASE + 6, r[4], { w: 100, cls: 'smc-cap smc-c hidden' });
  };
  var MO_P = 'smc2-mo-axis smc2-mo-pb smc2-mo-pbl smc2-mo-pa smc2-mo-pal', MO_C = ' smc2-mo-cb smc2-mo-cbl smc2-mo-ca smc2-mo-cal';
  S.push({
    level: 'mid', id: 'sc-outcomes', title: '成果を測る', pillar: 'KPI', file: 'outcomes.md',
    tag: '設置数ではなく<b>成果</b>を数え、<b>ベースライン</b>と、何もしなかった似た地区と比べます。',
    code: mo.code,
    html:
      box('smc2-mo-l0', 20, 30, 150, 70, bt('アウトプット', 'スマート横断歩道40か所を設置'), 'gray') +
      box('smc2-mo-l1', 180, 30, 150, 70, bt('アウトカム', '学校周辺で運転手が減速'), 'amber') +
      box('smc2-mo-l2', 340, 30, 150, 70, bt('インパクト', 'けがをする子どもが減る'), 'green') +
      I('smc2-mo-axis', 40, MO_BASE, '', { w: 410, h: 2, cls: 'smc-axis hidden' }) +
      MO_BARS.map(moBar).join('') +
      I('smc2-mo-exp', 140, Math.round(MO_BASE - MO_EXP * MO_PX), f('期待値{0}', MO_EXP.toFixed(1)), { w: 70, cls: 'smc-exp hidden' }) +
      tag('smc2-mo-naive', 20, 112, 220, f('主張：事故{0}%', MO_NAIVE), 'amber') +
      tag('smc2-mo-net', 250, 112, 240, f('効果 ≈ {0}ポイント・約{1}件の事故', MO_NET, MO_SAVED.toFixed(0)), 'green') +
      I('smc2-mo-noise', 20, 112, '事故はまれでばらつく：2〜3年と、速度などの先行KPIを使う。', { w: 470, h: 44, cls: 'smc-alert hidden' }) +
      side('smc2-mo-side') +
      moral('smc2-mo-moral', 'ベースラインと比較対象に対して成果を数える'),
    steps: [
      { line: mo.at('h1', 'o1'), say: '青川市は学校周辺に<b>スマート横断歩道40か所</b>を設置しました。これは<b>アウトプット</b>、つまりやったことであって、変わったことではありません。', run: function (a) {
        sideSet(a, 'smc2-mo-side', 'アウトプット', ['数えやすく、報道発表に載せやすい。', '暮らしが良くなったかは何もわからない。']);
        paint(a, MO_ALL, 'smc2-mo-l0 smc2-mo-side');
      }, wait: 3600 },
      { line: mo.at('o2', 'o3'), say: '<b>アウトカム</b>は行動の変化、つまり運転手の減速です。<b>インパクト</b>は住民が気にかけること、つまりけがをする子どもが減ることです。', run: function (a) {
        sideSet(a, 'smc2-mo-side', '結果の連鎖', ['アウトプット → アウトカム → インパクト。', '各つながりは検証すべき主張。', 'KPIはアウトカムとインパクトの段階で選ぶ。']);
        paint(a, MO_ALL, MO_L.join(' ') + ' smc2-mo-side');
      }, wait: 3800 },
      { line: mo.at('h2', 'k1', 'k2'), say: f('KPI：学校周辺の人身事故。前の12か月は<b>{0}</b>件、後の12か月は<b>{1}</b>件です。', MO.pB, MO.pA), run: function (a) {
        sideSet(a, 'smc2-mo-side', 'まずベースライン', ['始める前に、後と同じ方法で測る。', '同じ月、同じ定義で。', 'ベースラインなしに結果なし。']);
        paint(a, MO_ALL, MO_L.join(' ') + ' ' + MO_P + ' smc2-mo-side');
      }, wait: 3800 },
      { line: mo.at('k2'), say: f('報道発表は事故が<b>{0}%</b>減ったと言います。でも、そのすべてが横断歩道のおかげでしょうか？', Math.abs(MO_NAIVE)), run: function (a) {
        sideSet(a, 'smc2-mo-side', '前後比較だけでは足りない', ['新しい法律、天気、燃料価格、交通量の減少で、どこでも事故は減りうる。', '前後比較は事業とそれ以外のすべてを混ぜてしまう。']);
        paint(a, MO_ALL, MO_P + ' smc2-mo-naive smc2-mo-side');
      }, wait: 3800 },
      { line: mo.at('h3', 'c1'), say: f('横断歩道のない似た地区でも改善していました。{0} → {1}、<b>{2}%</b>です。', MO.cB, MO.cA, MO_CTRL), run: function (a) {
        sideSet(a, 'smc2-mo-side', '比較地区', ['規模、道路、交通量が似ていて、事業がない。', 'どのみち起きていたことを示す。', '結果を見る前に選ぶ。']);
        paint(a, MO_ALL, MO_P + MO_C + ' smc2-mo-naive smc2-mo-side');
      }, wait: 3800 },
      { line: mo.at('c2', 'c3'), say: f('実証がなければ事故は約{0}件と期待されます。効果は約<b>{1}ポイント</b>、およそ{2}件の事故を防いだことになります。', MO_EXP.toFixed(1), MO_NET, MO_SAVED.toFixed(0)), run: function (a) {
        sideSet(a, 'smc2-mo-side', '差の差分析', [f('{0}% −（{1}%）= {2}ポイント', MO_NAIVE, MO_CTRL, MO_NET), f('期待値：{0} × {1} ÷ {2} = {3}', MO.pB, MO.cA, MO.cB, MO_EXP.toFixed(1)), '主張より小さいが、ずっと信頼できる。']);
        paint(a, MO_ALL, MO_P + MO_C + ' smc2-mo-exp smc2-mo-naive smc2-mo-net smc2-mo-side');
      }, wait: 4200 },
      { line: mo.at('r1'), say: '事故はまれなので、1年では数字がばらつきます。学校周辺の平均速度のような、先に動く<b>先行KPI</b>を加えましょう。', run: function (a) {
        sideSet(a, 'smc2-mo-side', '先行と遅行', ['<b>先行</b>：速度、ヒヤリハット。数週間で動く。', '<b>遅行</b>：事故、けが。何年もかかる。', '両方を使い、確からしさも伝える。']);
        paint(a, MO_ALL, MO_P + MO_C + ' smc2-mo-exp smc2-mo-noise smc2-mo-side');
      }, wait: 4000 },
      { line: mo.at('h4', 'r2'), say: '方法、データ、比較地区、<b>成果あたり費用</b>を公開して報告します。日本政府はこれを証拠に基づく政策立案（EBPM）と呼んでいます。', run: function (a) {
        sideSet(a, 'smc2-mo-side', '報告', ['KPI、方法、元の数字を公開する。', '成果あたり費用で議会が事業を比べられる。', '短いアンケートで住民の声も加える。']);
        paint(a, MO_ALL, MO_L.join(' ') + ' ' + MO_P + MO_C + ' smc2-mo-side');
      }, wait: 4000 },
      { line: mo.at('h5', 't1'), say: 'まとめ：成果を数え、ベースラインを決め、何もしなかった地区と比べましょう。', run: function (a) {
        sideSet(a, 'smc2-mo-side', 'チェックリスト', ['開始前に成果KPIを定義。', 'ベースラインと比較地区。', '先行・遅行KPIを公開。']);
        paint(a, MO_ALL, MO_P + MO_C + ' smc2-mo-exp smc2-mo-net smc2-mo-side smc2-mo-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sc-data-platform': {
      facts: [['都市データ基盤（都市OS）', '都市のデータを集め、保存し、APIで提供する共有のハブ'], ['LPWA', '小さくまれなセンサーのメッセージ向けの省電力広域ネットワーク'],
        ['資産台帳', 'すべての機器の一覧：種類、場所、管理者、設置日、電池'], ['データカタログ', '管理者とアクセスレベル付きで検索できるデータセットの一覧']],
      pitfalls: ['部署ごとに自前の基盤を買うこと。', '資産台帳がなく、どのセンサーが壊れているか誰も知らないこと。', '個人を識別できるデータを公開すること。'],
      uses: ['バスの位置、河川水位、ごみ箱の充填率を複数のアプリが1つのAPIで読む。', '地元企業や学生がサービスを作るオープンデータポータル。'],
      interview: [{ q: '都市データ基盤を1分で説明してください。', a: '機器はLPWA、モバイル、光回線でゲートウェイに送ります。ハブは取り込んで検証し、時系列データと資産台帳を保存し、アクセスレベル付きでデータセットをカタログに載せ、キーとログ付きのAPIゲートウェイで、アプリ、ダッシュボード、オープンデータ、市の他のシステムに提供します。' }]
    },
    'sc-interop': {
      facts: [['相互運用性', '異なる供給者のシステムがデータを交換し、理解できること'], ['共通データモデル', 'ものごとの種類ごとに合意した形'],
        ['NGSI-LD', 'ETSIによるオープンなAPIと情報モデルの標準。多くの都市基盤が採用'], ['データスペース', '所有者が利用ルールを決めて、組織をまたいでデータを共有する仕組み']],
      pitfalls: ['ベンダー独自の形式を「とりあえず」受け入れること。', '公開文書のない「オープンAPI」。', '文書化した利用ポリシーなしにパートナーのデータを共有すること。'],
      uses: ['市のデータモデルとオープンAPIを求める調達仕様の条項。', 'バス会社が利用ポリシーの下、市のアプリ用にだけリアルタイム位置を共有する。'],
      interview: [{ q: 'なぜ個別の連携は手に負えなくなるのですか？', a: 'システム × サービスで増えるからです。5システムと4サービスで20本の連携が必要で、それぞれを作って保守します。1つのAPIを持つ共通モデルならアダプター約9個で済み、ベンダーを変えても触るのは1つだけです。' }]
    },
    'sc-waste-routes': {
      facts: [['充填センサー', 'ごみまでの距離を測り、充填率を推定する'], ['しきい値ルール', '充填率が決めた水準以上なら回収する'],
        ['先読みルール', '充填率に普段の1日の増加分を足して水準を超えるなら回収する'], ['動的ルーティング', '訪問が必要な箱から毎日ルートを作ること']],
      pitfalls: ['無応答のセンサーを空の箱として扱うこと。', '削減したkmだけ報告し、あふれと苦情を報告しないこと。', '充填の速さを変えるイベントや天気を無視すること。'],
      uses: ['公園、駅、観光地の公共のごみ箱。', '融雪剤の箱、資源回収拠点、道路清掃にも同じパターン。'],
      interview: [{ q: 'ベンダーが回収距離を60%減らせると約束しています。何を確認しますか？', a: '基準となるルート、実際に何個の箱を飛ばしたか、前後のあふれと苦情の率、センサーが故障したときどうなるか、そして浮いた時間が費用削減になったのか、別の仕事に移っただけなのか、です。' }]
    },
    'sc-outcomes': {
      facts: [['アウトプット／アウトカム／インパクト', 'やったこと／行動の変化／住民が気にかけること'], ['ベースライン', '事業の前に、同じ方法で測ったKPI'],
        ['比較地区', '事業のない似た地区。どのみち起きていたことを示す'], ['EBPM', '証拠に基づく政策立案。日本政府が推進している']],
      pitfalls: ['設置した機器の数を成功として報告すること。', '比較なしの前後の数字。', '結果を見てから比較地区を選ぶこと。'],
      uses: ['成果あたり費用を示した議会への実証報告。', '支出だけでなく結果を示す交付金の報告。'],
      interview: [{ q: '実証地区で事故が25%減りました。事業は成功ですか？', a: 'かもしれません。似た地区と比べ、そこで10%減っていれば効果は約15ポイントです。期間が十分長いか、KPIが事前に定義されていたかを確認し、速度のような先行指標も見ます。' }]
    }
  });
})();
