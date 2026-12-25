/* Smart Cities track: Advanced lessons (level 'adv').
 * Regulation, risk and AI: camera privacy (Japan's APPI, edge counting, small-cell suppression), securing a large
 * device fleet (segmentation, risk scores), an AI flood warning (misses vs false alarms), and a digital twin that
 * tests a signal-timing change before it is built.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state (paint/wires), so a deep link or a jump lands on the same picture.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Laws and programmes are described as of 2026, by structure only. General education, not legal advice.
 * People, cities, companies and figures are fictional examples; prices are example prices.
 * CSS: advanced.css (ids smc3-); the shared kit (smc-) is in core.css. */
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
  var sideSet = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(function (l) { return li(l); }).join('')); };

  var S = [];

  /* ======================= 9. Cameras and personal data ======================= */
  /* people counted per zone of Aokawa Station square, 08:00-09:00; cells under PV_MIN are not published */
  var PV_N = [412, 87, 6, 155, 3, 240], PV_MIN = 10, PV_DAYS = 30;
  var PV_ZN = ['A', 'B', 'C', 'D', 'E', 'F'];
  var PV_TOT = sum(PV_N), PV_SUP = PV_N.filter(function (n) { return n < PV_MIN; }).length;
  if (PV_TOT !== 903 || PV_SUP !== 2 || PV_N.length !== PV_ZN.length) throw new Error('sc-privacy: data');
  var pv = notes('sc-privacy', [
    ['h1', '# 駅前広場の人数カウント'],
    ['q1', '必要：何人が、どこに、いつ'],
    ['q2', '不要：それが誰か'],
    ['b1', ''],
    ['h2', '# 2つの設計'],
    ['o1', f('クラウド映像：すべて送信し{0}日間保存', PV_DAYS)],
    ['o2', 'エッジカウント：ポール上で数え、映像は削除'],
    ['b2', ''],
    ['h3', '# ルール（日本、2026年時点）'],
    ['r1', '個人を識別できる画像は個人情報（個人情報保護法）'],
    ['r2', '目的を明示・掲示・カメラ一覧を公開'],
    ['r3', '新しい目的には新しい判断が必要'],
    ['b3', ''],
    ['h4', '# 人数を安全に公開する'],
    ['s1', f('{0}未満のセルは「<{0}」と表示', PV_MIN)],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '顔ではなく人数を集める']
  ]);
  var PV_R1 = ['smc3-pv-a0', 'smc3-pv-a1', 'smc3-pv-a2'], PV_R2 = ['smc3-pv-e0', 'smc3-pv-e1', 'smc3-pv-e2'];
  var PV_Z = ids('smc3-pv-z', 6);
  var PV_W = ['smc3-pv-wa0', 'smc3-pv-wa1', 'smc3-pv-we0', 'smc3-pv-we1'];
  var PV_ALL = PV_R1.concat(PV_R2, PV_Z, ['smc3-pv-c1', 'smc3-pv-c2', 'smc3-pv-ct', 'smc3-pv-sign', 'smc3-pv-sup', 'smc3-pv-creep', 'smc3-pv-tot', 'smc3-pv-side', 'smc3-pv-moral']);
  var PV_ROW1 = 'smc3-pv-c1 ' + PV_R1.join(' '), PV_ROW2 = 'smc3-pv-c2 ' + PV_R2.join(' ');
  var PV_CELLS = 'smc3-pv-ct ' + PV_Z.join(' ');
  var pvCells = function (a, safe) {
    PV_N.forEach(function (n, k) {
      var hide = safe && n < PV_MIN;
      a.text('smc3-pv-z' + k, bt(f('ゾーン{0}', PV_ZN[k]), hide ? f('<{0}', PV_MIN) : num(n)));
      tone(a, 'smc3-pv-z' + k, hide ? 'amber' : 'blue');
    });
  };
  var pvTones = function (a, r1, r2) { tone(a, PV_R1.join(' '), r1); tone(a, PV_R2.join(' '), r2); };
  S.push({
    level: 'adv', id: 'sc-privacy', title: 'カメラと個人データ', pillar: 'プライバシー', file: 'privacy.md',
    tag: 'まず問いを決めます。市に必要なのが<b>誰か</b>ではなく<b>何人か</b>なら、カメラ側で数え、顔は保存しません。',
    code: pv.code,
    html: svg(wire('smc3-pv-wa0', 'M 120 64 L 168 64', { cls: 'smc-red' }) + wire('smc3-pv-wa1', 'M 320 64 L 368 64', { cls: 'smc-red' }) +
      wire('smc3-pv-we0', 'M 120 162 L 168 162', { cls: 'smc-green' }) + wire('smc3-pv-we1', 'M 320 162 L 368 162', { cls: 'smc-green' })) +
      I('smc3-pv-c1', 20, 12, '設計1・映像をクラウドへ送る', { w: 470, cls: 'smc-cap hidden' }) +
      box('smc3-pv-a0', 20, 36, 100, 56, bt('カメラ', '映像すべて'), 'gray') +
      box('smc3-pv-a1', 170, 36, 150, 56, bt('クラウド保存', f('映像を{0}日間保存', PV_DAYS)), 'gray') +
      box('smc3-pv-a2', 370, 36, 120, 56, bt('閲覧者', '職員とベンダー'), 'gray') +
      I('smc3-pv-c2', 20, 110, '設計2・エッジで数える', { w: 470, cls: 'smc-cap hidden' }) +
      box('smc3-pv-e0', 20, 134, 100, 56, bt('カメラ', '映像はポールの中だけ'), 'gray') +
      box('smc3-pv-e1', 170, 134, 150, 56, bt('エッジAI端末', '数えて削除'), 'gray') +
      box('smc3-pv-e2', 370, 134, 120, 56, bt('基盤', '人数のみ'), 'gray') +
      I('smc3-pv-ct', 20, 204, 'ゾーン別人数、08:00〜09:00', { w: 470, cls: 'smc-cap hidden' }) +
      PV_Z.map(function (id, k) { return box(id, 20 + k * 79, 226, 72, 58, '', 'blue'); }).join('') +
      tag('smc3-pv-sign', 20, 300, 470, '広場の掲示：「混雑の安全対策のためカメラで人数を数えています。顔は保存しません。お問い合わせ：市情報政策課」', 'purple') +
      tag('smc3-pv-sup', 20, 300, 470, f('小さいセル{0}件は「<{1}」と表示し、特定の個人を見分けられないようにします。', PV_SUP, PV_MIN), 'amber') +
      I('smc3-pv-creep', 20, 300, '依頼：「この顔を映像から探して」。新しい目的 → 新たな判断、法的根拠、公表が必要', { w: 470, h: 52, cls: 'smc-alert hidden' }) +
      tag('smc3-pv-tot', 20, 360, 470, f('合計{0}人・氏名なし、顔なし、移動の追跡なし', PV_TOT), 'green') +
      side('smc3-pv-side') +
      moral('smc3-pv-moral', '顔ではなく人数を集める'),
    steps: [
      { line: pv.at('h1', 'q1', 'q2'), say: '青川市は、イベント時に駅前広場がどれほど混むかを知りたいと考えています。問いは誰かではなく、<b>何人が、どこに、いつ</b>です。', run: function (a) {
        pvTones(a, 'gray', 'gray'); pvCells(a, false);
        sideSet(a, 'smc3-pv-side', '問いから始める', ['祭りや通勤時間帯の混雑対策。', 'ゾーン別・分単位の人数が必要。', '氏名、顔、移動経路は<b>不要</b>。']);
        paint(a, PV_ALL, PV_CELLS + ' smc3-pv-side'); wires(a, PV_W, '');
      }, wait: 3800 },
      { line: pv.at('h2', 'o1'), say: f('設計1はすべての映像をクラウドに送り、{0}日間保存します。全員の顔が保存され、多くの人が見られる状態で、<b>リスクが高い</b>設計です。', PV_DAYS), run: function (a) {
        pvTones(a, 'red', 'gray'); pvCells(a, false);
        sideSet(a, 'smc3-pv-side', '設計1のリスク', ['漏えいすれば何千人もの識別可能な人が晒されます。', '職員やベンダーが映像を閲覧できます。', '通信・保存のコストも高い。']);
        paint(a, PV_ALL, PV_ROW1 + ' smc3-pv-side'); wires(a, PV_W, 'smc3-pv-wa0 smc3-pv-wa1');
        a.flash(PV_R1.join(' '));
      }, wait: 4000 },
      { line: pv.at('o2'), say: '設計2はAIを<b>ポール上で</b>動かします。各フレームの人数を数えてフレームを削除し、数値だけを送ります。', run: function (a) {
        pvTones(a, 'red', 'green'); pvCells(a, false);
        sideSet(a, 'smc3-pv-side', 'プライバシー・バイ・デザイン', ['映像は端末の外に出ません。', '基盤に届くのは人数だけ。', '守るデータが少なく、通信も安い。']);
        paint(a, PV_ALL, PV_ROW1 + ' ' + PV_ROW2 + ' smc3-pv-side'); wires(a, PV_W, PV_W.join(' '));
        a.send('smc3-pv-e1', 'smc3-pv-e2', '412');
      }, wait: 4000 },
      { line: pv.at('h3', 'r1'), say: '日本では、個人を識別できるカメラ画像は個人情報保護法上の<b>個人情報</b>です。2023年から地方公共団体も国と同じルールに従っています。', run: function (a) {
        pvTones(a, 'red', 'green'); pvCells(a, false);
        sideSet(a, 'smc3-pv-side', '個人情報保護法の基本（2026年時点）', ['個人情報の保護に関する法律。', '利用目的を特定し、その範囲で使う。', 'データを守り、見られる人を限る。', '一般的な学習用の内容で、法的助言ではありません。']);
        paint(a, PV_ALL, PV_ROW1 + ' ' + PV_ROW2 + ' smc3-pv-side'); wires(a, PV_W, PV_W.join(' '));
      }, wait: 4200 },
      { line: pv.at('r2'), say: '公開して進めます。広場に<b>掲示</b>を出し、カメラと目的の一覧を公開し、問い合わせ先を示します。', run: function (a) {
        pvTones(a, 'gray', 'green'); pvCells(a, false);
        sideSet(a, 'smc3-pv-side', '透明性', ['撮影する場所には掲示を。', 'カメラ一覧を公開：場所、目的、保存するデータ。', '住民への説明は開始前に。後からでは遅い。']);
        paint(a, PV_ALL, PV_ROW2 + ' smc3-pv-sign smc3-pv-side'); wires(a, PV_W, 'smc3-pv-we0 smc3-pv-we1');
        a.flash('smc3-pv-sign');
      }, wait: 4000 },
      { line: pv.at('o2', 'q1'), say: f('基盤が受け取るのはゾーン別の人数です。1時間・6ゾーンで合計<b>{0}</b>人、それ以外は何もありません。', PV_TOT), run: function (a) {
        pvTones(a, 'gray', 'green'); pvCells(a, false);
        sideSet(a, 'smc3-pv-side', '保存するもの', ['ゾーン、分、人数。', '画像なし、顔なし、IDなし。', '混雑アラートとイベント計画には十分。']);
        paint(a, PV_ALL, PV_ROW2 + ' ' + PV_CELLS + ' smc3-pv-tot smc3-pv-side'); wires(a, PV_W, 'smc3-pv-we0 smc3-pv-we1');
      }, wait: 3800 },
      { line: pv.at('h4', 's1'), say: f('オープンデータとして公開する前に、<b>小さいセル</b>を隠します。{0}人や{1}人のゾーンは「<{2}」と表示し、誰も特定されないようにします。', PV_N[2], PV_N[4], PV_MIN), run: function (a) {
        pvTones(a, 'gray', 'green'); pvCells(a, true);
        sideSet(a, 'smc3-pv-side', '小さいセルの秘匿', ['午前3時の「1人」は特定の人を指しうる。', f('{0}人以上のときだけ公開。', PV_MIN), '統計機関も同様のルールを使います。']);
        paint(a, PV_ALL, PV_CELLS + ' smc3-pv-sup smc3-pv-tot smc3-pv-side'); wires(a, PV_W, '');
        a.flash('smc3-pv-z2 smc3-pv-z4');
      }, wait: 4200 },
      { line: pv.at('r3'), say: '後になって、このシステムで<b>ある人の顔を探して</b>ほしいという依頼が来ます。それは新しい目的であり、独自の判断、法的根拠、公表が必要です。', run: function (a) {
        pvTones(a, 'gray', 'green'); pvCells(a, true);
        sideSet(a, 'smc3-pv-side', '目的外利用の拡大', ['ある目的で作ったシステムは、他の用途も求められる。', '設計2ではできません。探す映像がないからです。', '目的を契約とポリシーに書いておく。']);
        paint(a, PV_ALL, PV_ROW2 + ' ' + PV_CELLS + ' smc3-pv-creep smc3-pv-side'); wires(a, PV_W, 'smc3-pv-we0 smc3-pv-we1');
        a.flash('smc3-pv-creep');
      }, wait: 4200 },
      { line: pv.at('h5', 't1'), say: 'まとめ：本当に必要なものを問いましょう。市の問いの多くは人数で答えられます。そして<b>集めなかったデータは漏れません</b>。', run: function (a) {
        pvTones(a, 'gray', 'green'); pvCells(a, true);
        sideSet(a, 'smc3-pv-side', 'カメラを置く前に', ['問いは何か？人数か、個人の識別か？', 'できる限りエッジで処理する。', '目的、掲示、一覧、保存期間を文書化。']);
        paint(a, PV_ALL, PV_ROW2 + ' ' + PV_CELLS + ' smc3-pv-tot smc3-pv-side smc3-pv-moral'); wires(a, PV_W, 'smc3-pv-we0 smc3-pv-we1');
      }, wait: 4000 }
    ]
  });

  /* ======================= 10. Securing thousands of devices ======================= */
  var CY_FLEET = [['街路灯', 8000], ['ごみ箱センサー', 2400], ['カメラ', 600], ['河川センサー', 120], ['信号機', 80]];
  var CY_N = sum(CY_FLEET.map(function (r) { return r[1]; }));
  /* [risk, likelihood before, impact, likelihood after] on 1-5 scales */
  var CY_RISK = [['カメラの初期パスワード', 4, 3, 2], ['フラットなネットワークが信号機に届く', 3, 5, 1], ['未更新のゲートウェイ', 4, 4, 2], ['ベンダーのリモート接続が常時オン', 3, 4, 1]];
  var CY_B = CY_RISK.map(function (r) { return r[1] * r[2]; }), CY_A = CY_RISK.map(function (r) { return r[3] * r[2]; });
  var CY_TB = sum(CY_B), CY_TA = sum(CY_A), CY_CUT = Math.round(100 * (CY_TB - CY_TA) / CY_TB);
  if (CY_N !== 11200 || CY_TB !== 55 || CY_TA !== 23 || CY_CUT !== 58) throw new Error('sc-cyber: data');
  var cy = notes('sc-cyber', [
    ['h1', '# 青川市の機器群'],
    ['f1', f('市のネットワーク上に{0}台の機器', num(CY_N))],
    ['f2', '寿命10〜15年、屋外設置、更新が難しい'],
    ['b1', ''],
    ['h2', '# 1つの攻撃経路'],
    ['a1', 'スキャン → 初期パスワードのままのカメラ'],
    ['a2', 'フラットなネットワーク → 信号機'],
    ['b2', ''],
    ['h3', '# 対策'],
    ['c1', '分離：ゾーンに分け、間にファイアウォール'],
    ['c2', '基本：固有パスワード、パッチ、不要なサービス停止'],
    ['c3', 'ベンダー接続は依頼時のみ、記録付き'],
    ['c4', '監視：資産台帳＋異常な通信のアラート'],
    ['b3', ''],
    ['h4', '# リスク値＝発生可能性×影響度'],
    ['s1', f('合計：対策前{0} → 対策後{1}（−{2}%）', CY_TB, CY_TA, CY_CUT)],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '分離し、基本を守り、安全な機器を買う']
  ]);
  var CY_D = ids('smc3-cy-d', 5);
  var CY_W = ['smc3-cy-w0', 'smc3-cy-w1', 'smc3-cy-w2'];
  var CY_ALL = CY_D.concat(['smc3-cy-net', 'smc3-cy-flat', 'smc3-cy-za', 'smc3-cy-zb', 'smc3-cy-x', 'smc3-cy-mon', 'smc3-cy-tbl', 'smc3-cy-k0', 'smc3-cy-k1', 'smc3-cy-k2', 'smc3-cy-side', 'smc3-cy-moral']);
  var CY_FL = CY_D.join(' ');
  var cyTable = function (after) {
    var rows = CY_RISK.map(function (r, k) {
      return '<tr><td>' + r[0] + '</td><td class="n">' + f('{0} × {1} = {2}', r[1], r[2], CY_B[k]) + '</td><td class="n">' +
        (after ? f('{0} × {1} = {2}', r[3], r[2], CY_A[k]) : '–') + '</td></tr>';
    }).join('');
    return '<table><tr><th>リスク</th><th class="n">対策前</th><th class="n">対策後</th></tr>' + rows +
      '<tr class="smc-hl"><td>合計</td><td class="n">' + CY_TB + '</td><td class="n">' + (after ? CY_TA : '–') + '</td></tr></table>';
  };
  var cyTones = function (a, cam, sig) {
    tone(a, 'smc3-cy-d0 smc3-cy-d1 smc3-cy-d3', 'blue');
    tone(a, 'smc3-cy-d2', cam); tone(a, 'smc3-cy-d4', sig);
  };
  S.push({
    level: 'adv', id: 'sc-cyber', title: '数千台の都市機器を守る', pillar: 'セキュリティ', file: 'security.md',
    tag: 'フラットなネットワークでは、弱いカメラ1台から信号機に届きます。ネットワークを<b>分離</b>し、基本を徹底しましょう。',
    code: cy.code,
    html: svg(wire('smc3-cy-w0', 'M 160 45 L 255 45 L 255 120', { cls: 'smc-red' }) +
      wire('smc3-cy-w1', 'M 255 180 L 255 214 L 447 214 L 447 180', { cls: 'smc-red' }) +
      wire('smc3-cy-w2', 'M 255 180 L 255 214 L 380 214', { cls: 'smc-red', marker: 'none' })) +
      box('smc3-cy-net', 20, 20, 140, 50, bt('インターネット', '攻撃者がスキャン'), 'red') +
      CY_FLEET.map(function (r, k) { return box('smc3-cy-d' + k, 20 + k * 96, 120, 86, 60, bt(r[0], num(r[1])), 'blue'); }).join('') +
      I('smc3-cy-flat', 20, 236, 'フラットな機器ネットワーク：すべてがすべてに届く', { w: 470, cls: 'smc-band hidden' }) +
      I('smc3-cy-za', 20, 236, 'センサーゾーン', { w: 366, cls: 'smc3-zone hidden' }) +
      I('smc3-cy-zb', 400, 236, '信号ゾーン', { w: 90, cls: 'smc3-zone smc3-zsig hidden' }) +
      tag('smc3-cy-x', 290, 270, 200, '✕ ファイアウォールが経路を遮断', 'green') +
      I('smc3-cy-mon', 20, 310, 'アラート：カメラC-0412が不明な宛先にデータを送信中。切り離して確認を。', { w: 470, h: 48, cls: 'smc-alert hidden' }) +
      I('smc3-cy-tbl', 20, 20, '', { w: 470, cls: 'smc-tbl hidden' }) +
      I('smc3-cy-k0', 20, 240, '<small>対策前のリスク</small><b>' + CY_TB + '</b><i>4つの値の合計</i>', { w: 150, cls: 'smc-kpi red hidden' }) +
      I('smc3-cy-k1', 180, 240, '<small>対策後のリスク</small><b>' + CY_TA + '</b><i>対策を実施した場合</i>', { w: 150, cls: 'smc-kpi green hidden' }) +
      I('smc3-cy-k2', 340, 240, '<small>削減率</small><b>' + f('{0}%', CY_CUT) + '</b><i>ゼロではない：監視を続ける</i>', { w: 150, cls: 'smc-kpi blue hidden' }) +
      side('smc3-cy-side') +
      moral('smc3-cy-moral', '分離し、基本を守り、安全な機器を買う'),
    steps: [
      { line: cy.at('h1', 'f1'), say: f('青川市は今や<b>{0}</b>台の機器をつないでいます。街路灯、ごみ箱センサー、カメラ、河川センサー、信号機です。', num(CY_N)), run: function (a) {
        cyTones(a, 'blue', 'blue');
        sideSet(a, 'smc3-cy-side', '大規模な機器群', ['機器1台1台が小さなコンピューター。', 'どれもが侵入口になりうる。', '資産台帳ですべてを把握する。']);
        paint(a, CY_ALL, CY_FL + ' smc3-cy-side'); wires(a, CY_W, '');
      }, wait: 3800 },
      { line: cy.at('f2'), say: '都市の機器は<b>制御技術（OT）</b>です。10〜15年使われ、誰でも触れる屋外にあり、更新が難しいのです。', run: function (a) {
        cyTones(a, 'blue', 'blue');
        sideSet(a, 'smc3-cy-side', 'オフィスのITとは違う', ['寿命が長く、ソフトは古い。', '路上で物理的に触れられる。', '故障はデータだけでなく安全に影響する。']);
        paint(a, CY_ALL, CY_FL + ' smc3-cy-flat smc3-cy-side'); wires(a, CY_W, '');
      }, wait: 4000 },
      { line: cy.at('h2', 'a1'), say: '攻撃者はインターネットをスキャンし、<b>工場出荷時のパスワード</b>のままのカメラを見つけます。ログインは数秒です。', run: function (a) {
        cyTones(a, 'red', 'blue');
        sideSet(a, 'smc3-cy-side', 'ステップ1：侵入口', ['初期パスワードは説明書で公開されている。', '検索ツールが公開状態の機器を一覧にする。', '弱い機器が1台あれば十分。']);
        paint(a, CY_ALL, 'smc3-cy-net ' + CY_FL + ' smc3-cy-flat smc3-cy-side'); wires(a, CY_W, 'smc3-cy-w0');
        a.flash('smc3-cy-d2');
      }, wait: 4000 },
      { line: cy.at('a2'), say: 'ネットワークが<b>フラット</b>なので、攻撃者はカメラから信号制御機に届きます。カメラへの侵入が交通安全の問題になります。', run: function (a) {
        cyTones(a, 'red', 'red');
        sideSet(a, 'smc3-cy-side', 'ステップ2：横への移動', ['機器の種類間の通信を止めるものがない。', '最も重要な信号機がさらされる。', 'これをラテラルムーブメントと呼ぶ。']);
        paint(a, CY_ALL, 'smc3-cy-net ' + CY_FL + ' smc3-cy-flat smc3-cy-side'); wires(a, CY_W, 'smc3-cy-w0 smc3-cy-w1');
        a.flash('smc3-cy-d4');
      }, wait: 4200 },
      { line: cy.at('h3', 'c1'), say: 'ネットワークを<b>分離</b>します。信号機は専用ゾーンに置き、ファイアウォールは必要な通信だけを許可します。経路は遮断されます。', run: function (a) {
        cyTones(a, 'red', 'green');
        sideSet(a, 'smc3-cy-side', 'ネットワーク分離', ['リスクと用途で機器をまとめる。', 'ゾーン間は決めた通信だけ許可。', '侵入されても1つのゾーンで止まる。']);
        paint(a, CY_ALL, 'smc3-cy-net ' + CY_FL + ' smc3-cy-za smc3-cy-zb smc3-cy-x smc3-cy-side'); wires(a, CY_W, 'smc3-cy-w0 smc3-cy-w2');
        a.flash('smc3-cy-x');
      }, wait: 4200 },
      { line: cy.at('c2', 'c3'), say: '次に<b>基本</b>です。機器ごとの固有パスワード、パッチの計画、不要なサービスの停止、そしてベンダー接続は依頼時のみ、記録付きで。', run: function (a) {
        cyTones(a, 'blue', 'green');
        sideSet(a, 'smc3-cy-side', '多くの攻撃を防ぐ基本', ['固有の認証情報を設置時に設定。', 'ゲートウェイとカメラは計画的にパッチ。', 'ベンダーのリモート接続は作業ごとにオン。']);
        paint(a, CY_ALL, 'smc3-cy-net ' + CY_FL + ' smc3-cy-za smc3-cy-zb smc3-cy-side'); wires(a, CY_W, '');
      }, wait: 4000 },
      { line: cy.at('c4'), say: '見えないものは守れません。資産台帳があれば、機器が不明な宛先と通信したときに基盤が<b>アラート</b>を出せます。', run: function (a) {
        cyTones(a, 'amber', 'green');
        sideSet(a, 'smc3-cy-side', '監視', ['各機器の通常の通信を把握する。', '新しい通信はすべてアラート。', '誰がどれだけ早く切り離すか、手順書に書く。']);
        paint(a, CY_ALL, CY_FL + ' smc3-cy-za smc3-cy-zb smc3-cy-mon smc3-cy-side'); wires(a, CY_W, '');
        a.flash('smc3-cy-mon');
      }, wait: 4000 },
      { line: cy.at('h4'), say: f('各リスクを1〜5の尺度で<b>発生可能性×影響度</b>として採点します。対策前、4つのリスクの合計は{0}です。', CY_TB), run: function (a) {
        a.text('smc3-cy-tbl', cyTable(false));
        sideSet(a, 'smc3-cy-side', '簡単なリスク台帳', ['発生可能性：どれだけ容易か、頻繁か。', '影響度：安全、サービス、信頼への害。', '信号機は影響度が高い。']);
        paint(a, CY_ALL, 'smc3-cy-tbl smc3-cy-k0 smc3-cy-side'); wires(a, CY_W, '');
      }, wait: 4000 },
      { line: cy.at('s1'), say: f('対策が主に下げるのは<b>発生可能性</b>で、影響度は変わりません。合計リスクは{0}から{1}へ、約{2}%下がります。', CY_TB, CY_TA, CY_CUT), run: function (a) {
        a.text('smc3-cy-tbl', cyTable(true));
        sideSet(a, 'smc3-cy-side', '表の読み方', ['最も下がったのはフラットなネットワーク：15 → 5。', '影響度はほぼ変わらず、発生可能性が変わる。', '台帳は四半期ごとに見直す。']);
        paint(a, CY_ALL, 'smc3-cy-tbl smc3-cy-k0 smc3-cy-k1 smc3-cy-k2 smc3-cy-side'); wires(a, CY_W, '');
        a.flash('smc3-cy-k1');
      }, wait: 4200 },
      { line: cy.at('h5', 't1'), say: 'まとめ：ネットワークを分離し、基本を守り、セキュリティを<b>調達仕様</b>に書きます。初期パスワード禁止、サポート期間、パッチの約束です。', run: function (a) {
        a.text('smc3-cy-tbl', cyTable(true));
        sideSet(a, 'smc3-cy-side', '安全なものを買う', ['機器の寿命全体のサポートとパッチ。', '共有・初期パスワードなし。', '脆弱性を報告し修正する仕組み。']);
        paint(a, CY_ALL, 'smc3-cy-tbl smc3-cy-k0 smc3-cy-k1 smc3-cy-k2 smc3-cy-side smc3-cy-moral'); wires(a, CY_W, '');
      }, wait: 4000 }
    ]
  });
  /* step 9 names the flat-network row (15 -> 5) in its text */
  if (CY_B[1] !== 15 || CY_A[1] !== 5) throw new Error('sc-cyber: table text');

  /* ======================= 11. AI flood warning ======================= */
  /* 60 heavy-rain nights over three seasons, 12 of them the river passed the warning level.
     [hits, misses, false alarms, correct quiet] for two alert thresholds */
  var FL_T = { hi: { p: 70, c: [8, 4, 3, 45] }, lo: { p: 40, c: [11, 1, 10, 38] } };
  var FL_TONIGHT = 55, FL_NIGHTS = 60, FL_EVENTS = 12;
  var flRate = function (c) { return { rec: Math.round(100 * c[0] / (c[0] + c[1])), pre: Math.round(100 * c[0] / (c[0] + c[2])) }; };
  var FL_RH = flRate(FL_T.hi.c), FL_RL = flRate(FL_T.lo.c);
  [FL_T.hi, FL_T.lo].forEach(function (t) { if (sum(t.c) !== FL_NIGHTS || t.c[0] + t.c[1] !== FL_EVENTS) throw new Error('sc-flood-ai: counts'); });
  if (FL_RH.rec !== 67 || FL_RH.pre !== 73 || FL_RL.rec !== 92 || FL_RL.pre !== 52) throw new Error('sc-flood-ai: rates');
  var fl = notes('sc-flood-ai', [
    ['h1', '# 青川の河川警報'],
    ['p1', '住民の避難には約3時間が必要'],
    ['i1', '入力：河川水位、降雨予報、土壌の湿り具合'],
    ['i2', '出力：3時間以内に警戒水位を超える確率'],
    ['b1', ''],
    ['h2', f('# 過去の大雨{0}夜で検証（洪水{1}回）', FL_NIGHTS, FL_EVENTS)],
    ['k1', f('{0}%で警報：見逃し{1}回・空振り{2}回', FL_T.hi.p, FL_T.hi.c[1], FL_T.hi.c[2])],
    ['k2', f('{0}%で警報：見逃し{1}回・空振り{2}回', FL_T.lo.p, FL_T.lo.c[1], FL_T.lo.c[2])],
    ['b2', ''],
    ['h3', '# 誰が決めるか'],
    ['d1', 'モデルは助言し、職員が判断する'],
    ['d2', '避難指示は市長が出す'],
    ['d3', '毎シーズン再検証し、判断を記録する'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['t1', '見逃しのコストでしきい値を決める']
  ]);
  var FL_IN = ids('smc3-fl-i', 3), FL_IW = ids('smc3-fl-w', 3), FL_C = ids('smc3-fl-c', 4);
  var FL_CN = ['的中', '見逃し', '空振り', '正しく静観'], FL_CT = ['green', 'red', 'amber', 'gray'];
  var FL_GW = 470;
  var FL_ALL = FL_IN.concat(FL_C, ['smc3-fl-model', 'smc3-fl-g', 'smc3-fl-gf', 'smc3-fl-tick', 'smc3-fl-h1', 'smc3-fl-h2', 'smc3-fl-v1', 'smc3-fl-v2',
    'smc3-fl-k0', 'smc3-fl-k1', 'smc3-fl-cmp', 'smc3-fl-hum', 'smc3-fl-side', 'smc3-fl-moral']);
  var FL_GRID = FL_C.concat(['smc3-fl-h1', 'smc3-fl-h2', 'smc3-fl-v1', 'smc3-fl-v2']).join(' ');
  var FL_GAUGE = 'smc3-fl-g smc3-fl-gf smc3-fl-tick';
  var flSet = function (a, t) {   /* t: null (unknown), 'hi' or 'lo' */
    FL_C.forEach(function (id, k) { a.text(id, bt(FL_CN[k], t ? String(FL_T[t].c[k]) : '?')); tone(a, id, t ? FL_CT[k] : 'gray'); });
    var r = t === 'lo' ? FL_RL : FL_RH;
    a.text('smc3-fl-k0', '<small>捉えた洪水</small><b>' + (t ? f('{0}%', r.rec) : '?') + '</b><i>的中 ÷ 全洪水</i>');
    a.text('smc3-fl-k1', '<small>本物だった警報</small><b>' + (t ? f('{0}%', r.pre) : '?') + '</b><i>的中 ÷ 全警報</i>');
    var p = t === 'lo' ? FL_T.lo.p : FL_T.hi.p;
    a.move('smc3-fl-tick', 20 + Math.round(FL_GW * p / 100) - 50, 140);
    a.text('smc3-fl-tick', f('{0}%で警報', p));
    tone(a, 'smc3-fl-gf', FL_TONIGHT >= p ? 'red' : 'amber');
  };
  S.push({
    level: 'adv', id: 'sc-flood-ai', title: 'AI洪水警報：見逃しと空振り', pillar: 'AI', file: 'flood-ai.md',
    tag: 'モデルが出すのは答えではなく<b>確率</b>です。警報ラインをどこに置くかで、洪水の見逃しと空振りが入れ替わります。',
    code: fl.code,
    html: svg(FL_IW.map(function (id, k) { return wire(id, 'M ' + (95 + k * 160) + ' 64 L ' + (215 + k * 40) + ' 88', { cls: 'smc-blue' }); }).join('')) +
      box('smc3-fl-i0', 20, 12, 150, 52, bt('河川水位', '上流のセンサー6基'), 'blue') +
      box('smc3-fl-i1', 180, 12, 150, 52, bt('降雨予報', 'レーダー、今後3時間'), 'blue') +
      box('smc3-fl-i2', 340, 12, 150, 52, bt('土壌の湿り具合', '雨がどれだけ染み込むか'), 'blue') +
      box('smc3-fl-model', 110, 88, 290, 46, bt('予測モデル', '3時間以内に警戒水位を超える確率'), 'purple') +
      I('smc3-fl-g', 20, 164, f('今夜：{0}%', FL_TONIGHT), { w: FL_GW, h: 24, cls: 'smc3-gauge hidden' }) +
      I('smc3-fl-gf', 20, 164, '', { w: Math.round(FL_GW * FL_TONIGHT / 100), h: 24, cls: 'smc3-gfill amber hidden' }) +
      I('smc3-fl-tick', 20 + Math.round(FL_GW * FL_T.hi.p / 100) - 50, 140, '', { w: 100, cls: 'smc3-tick hidden' }) +
      I('smc3-fl-h1', 110, 200, '洪水あり', { w: 110, cls: 'smc-cap smc-c hidden' }) +
      I('smc3-fl-h2', 225, 200, '洪水なし', { w: 110, cls: 'smc-cap smc-c hidden' }) +
      I('smc3-fl-v1', 20, 240, '警報', { w: 84, cls: 'smc-cap smc-r hidden' }) +
      I('smc3-fl-v2', 20, 310, '警報なし', { w: 84, cls: 'smc-cap smc-r hidden' }) +
      FL_C.map(function (id, k) { return box(id, k < 2 ? 110 : 225, k % 2 === 0 ? 220 : 290, 110, 64, '', 'gray'); }).join('') +
      I('smc3-fl-k0', 345, 220, '', { w: 145, cls: 'smc-kpi blue hidden' }) +
      I('smc3-fl-k1', 345, 290, '', { w: 145, cls: 'smc-kpi purple hidden' }) +
      tag('smc3-fl-cmp', 20, 362, 470, f('{0}%：見逃し{1}回、空振り{2}回・{3}%：見逃し{4}回、空振り{5}回', FL_T.hi.p, FL_T.hi.c[1], FL_T.hi.c[2], FL_T.lo.p, FL_T.lo.c[1], FL_T.lo.c[2]), 'gray') +
      tag('smc3-fl-hum', 20, 362, 470, 'モデル → 当直職員が確認 → 市長が避難指示を出す', 'green') +
      side('smc3-fl-side') +
      moral('smc3-fl-moral', '見逃しのコストでしきい値を決める'),
    steps: [
      { line: fl.at('h1', 'p1'), say: '青川は大雨のあと急に水位が上がります。高齢の住民は避難に約<b>3時間</b>かかるため、警報は早く出す必要があります。', run: function (a) {
        flSet(a, null);
        sideSet(a, 'smc3-fl-side', '必要なこと', ['公式の警報は不可欠だが範囲が広い。', '市は地域に特化した、より早い合図がほしい。', '目標：3時間前の通知。']);
        paint(a, FL_ALL, 'smc3-fl-model smc3-fl-side'); wires(a, FL_IW, '');
      }, wait: 3800 },
      { line: fl.at('i1'), say: 'モデルは過去の嵐から学びます。上流の<b>河川水位</b>、<b>降雨予報</b>、そして土壌がすでにどれだけ湿っているかを読み取ります。', run: function (a) {
        flSet(a, null);
        sideSet(a, 'smc3-fl-side', '入力', ['上流の水位は向かってくる水を示す。', '降雨予報はこれから来るものを示す。', '湿った土壌は流出が多い。']);
        paint(a, FL_ALL, FL_IN.join(' ') + ' smc3-fl-model smc3-fl-side'); wires(a, FL_IW, FL_IW.join(' '));
        a.send('smc3-fl-i0', 'smc3-fl-model', 'm'); a.send('smc3-fl-i1', 'smc3-fl-model', 'mm');
      }, wait: 4000 },
      { line: fl.at('i2'), say: f('出力は<b>確率</b>です。今夜は{0}%。警報ラインが{1}%なら、警報は出ません。', FL_TONIGHT, FL_T.hi.p), run: function (a) {
        flSet(a, null);
        sideSet(a, 'smc3-fl-side', '確率であって、イエス・ノーではない', ['誰かが警報ラインを選ばなければならない。', 'その選択は技術ではなく政策の判断。']);
        paint(a, FL_ALL, FL_IN.join(' ') + ' smc3-fl-model ' + FL_GAUGE + ' smc3-fl-side'); wires(a, FL_IW, FL_IW.join(' '));
      }, wait: 4000 },
      { line: fl.at('h2'), say: f('過去の大雨{0}夜で検証します。各夜は4つの箱のどれかに入ります。<b>的中、見逃し、空振り</b>、または正しく静観です。', FL_NIGHTS), run: function (a) {
        flSet(a, null);
        sideSet(a, 'smc3-fl-side', '4つの結果', ['<b>的中</b>：警報あり、洪水も来た。', '<b>見逃し</b>：警報なし、でも来た。', '<b>空振り</b>：警報あり、洪水なし。', '<b>正しく静観</b>：どちらもなし。']);
        paint(a, FL_ALL, FL_GRID + ' smc3-fl-k0 smc3-fl-k1 smc3-fl-side'); wires(a, FL_IW, '');
      }, wait: 4200 },
      { line: fl.at('k1'), say: f('{0}%のラインでは、モデルは洪水{2}回のうち{1}回を捉えましたが、<b>{3}回見逃しました</b>。空振りは{4}回だけでした。', FL_T.hi.p, FL_T.hi.c[0], FL_EVENTS, FL_T.hi.c[1], FL_T.hi.c[2]), run: function (a) {
        flSet(a, 'hi');
        sideSet(a, 'smc3-fl-side', f('警報ライン{0}%', FL_T.hi.p), [f('捉えた洪水（再現率）：{0}%', FL_RH.rec), f('本物だった警報（適合率）：{0}%', FL_RH.pre), '見逃し1回は、住民に警報が届かなかった夜1回。']);
        paint(a, FL_ALL, FL_GAUGE + ' ' + FL_GRID + ' smc3-fl-k0 smc3-fl-k1 smc3-fl-side'); wires(a, FL_IW, '');
        a.flash('smc3-fl-c1');
      }, wait: 4200 },
      { line: fl.at('k2'), say: f('ラインを{0}%に下げると、見逃しは<b>{1}回</b>だけになりますが、空振りは{2}回に増えます。今夜の{3}%でも警報が出ます。', FL_T.lo.p, FL_T.lo.c[1], FL_T.lo.c[2], FL_TONIGHT), run: function (a) {
        flSet(a, 'lo');
        sideSet(a, 'smc3-fl-side', f('警報ライン{0}%', FL_T.lo.p), [f('捉えた洪水：{0}%', FL_RL.rec), f('本物だった警報：{0}%', FL_RL.pre), '見逃しは減り、空振りは増える。']);
        paint(a, FL_ALL, FL_GAUGE + ' ' + FL_GRID + ' smc3-fl-k0 smc3-fl-k1 smc3-fl-side'); wires(a, FL_IW, '');
        a.flash('smc3-fl-c2 smc3-fl-tick');
      }, wait: 4200 },
      { line: fl.at('k1', 'k2'), say: 'どちらのラインもただではありません。見逃しは命に関わり、空振りが多すぎると人は<b>聞かなくなります</b>。住民と防災担当と一緒に選びましょう。', run: function (a) {
        flSet(a, 'lo');
        sideSet(a, 'smc3-fl-side', 'トレードオフ', ['見逃し：住民が危険にさらされる。', '空振り：コストと信頼の低下。', '公開の場で決め、空振りの理由を住民に説明する。']);
        paint(a, FL_ALL, FL_GRID + ' smc3-fl-k0 smc3-fl-k1 smc3-fl-cmp smc3-fl-side'); wires(a, FL_IW, '');
      }, wait: 4200 },
      { line: fl.at('h3', 'd1', 'd2'), say: 'モデルは<b>助言</b>するだけです。日本では避難指示は市長が出し、国の機関の公式な警報が引き続き最優先です。', run: function (a) {
        flSet(a, 'lo');
        sideSet(a, 'smc3-fl-side', '人が判断に関わる', ['当直職員は確率と入力データを見る。', 'カメラと公式の警報を確認する。', '判断と理由を記録する。']);
        paint(a, FL_ALL, FL_IN.join(' ') + ' smc3-fl-model ' + FL_GAUGE + ' smc3-fl-hum smc3-fl-side'); wires(a, FL_IW, FL_IW.join(' '));
      }, wait: 4200 },
      { line: fl.at('d3'), say: '川は変わります。新しい堤防、壊れたセンサー、雨の多い気候。新しい夜のデータで<b>毎シーズン再検証</b>し、黙ったセンサーに注意します。', run: function (a) {
        flSet(a, 'lo');
        sideSet(a, 'smc3-fl-side', '誠実に保つ', ['ドリフト：過去が現在に似なくなる。', '入力の欠落は無視せず、信頼度を下げる。', '毎シーズンの成績を公開する。']);
        paint(a, FL_ALL, FL_IN.join(' ') + ' smc3-fl-model ' + FL_GRID + ' smc3-fl-k0 smc3-fl-k1 smc3-fl-side'); wires(a, FL_IW, FL_IW.join(' '));
      }, wait: 4000 },
      { line: fl.at('h4', 't1'), say: 'まとめ：見逃しと空振りを測り、<b>見逃しのコスト</b>でラインを決め、判断は人が行います。', run: function (a) {
        flSet(a, 'lo');
        sideSet(a, 'smc3-fl-side', '都市のどんなAIにも', ['過去の実例で検証する。', '2種類の誤りをどちらも示す。', '名前のある担当者が判断する。']);
        paint(a, FL_ALL, FL_GAUGE + ' ' + FL_GRID + ' smc3-fl-k0 smc3-fl-k1 smc3-fl-side smc3-fl-moral'); wires(a, FL_IW, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 12. Digital twin ======================= */
  /* Station Road junction, morning peak: [approach, vehicles per hour, wait now (s), wait with new timing (s)] */
  var DT = [['北', 900, 62, 40], ['南', 850, 58, 38], ['東', 300, 24, 34], ['西', 250, 20, 30]];
  var DT_VEH = sum(DT.map(function (r) { return r[1]; }));
  var DT_CUR = sum(DT.map(function (r) { return r[1] * r[2]; })) / DT_VEH, DT_NEW = sum(DT.map(function (r) { return r[1] * r[3]; })) / DT_VEH;
  var DT_HRS = (DT_CUR - DT_NEW) * DT_VEH / 3600, DT_DAYS = 245, DT_YEAR = DT_HRS * DT_DAYS;
  var DT_MEAS = 49, DT_ERR = Math.round(100 * (DT_CUR - DT_MEAS) / DT_MEAS);
  if (DT_VEH !== 2300 || DT_CUR.toFixed(1) !== '51.0' || DT_NEW.toFixed(1) !== '37.4' || DT_HRS.toFixed(1) !== '8.7' || Math.round(DT_YEAR) !== 2130 || DT_ERR !== 4)
    throw new Error('sc-digital-twin: data');
  var dt = notes('sc-digital-twin', [
    ['h1', '# デジタルツイン'],
    ['l1', '3D都市モデル：建物、道路（例：PLATEAU）'],
    ['l2', 'リアルタイムデータ：信号の時間、車両数'],
    ['l3', 'シミュレーション：何かを変えたらどうなる？'],
    ['b1', ''],
    ['h2', '# 駅前通り交差点、朝のピーク'],
    ['c1', f('キャリブレーション：モデル{0}秒、実測{1}秒（{2}%）', DT_CUR.toFixed(1), DT_MEAS, DT_ERR)],
    ['c2', '南北の青時間の新しい配分を試す'],
    ['r1', f('平均待ち時間 {0}秒 → {1}秒', DT_CUR.toFixed(1), DT_NEW.toFixed(1))],
    ['r2', f('年間 ≈ {0}台時間の削減', num(DT_YEAR))],
    ['b2', ''],
    ['h3', '# 副作用を確認'],
    ['s1', '東西の待ちは増える。歩行者の横断時間は安全なまま'],
    ['s2', '2週間の現地試行で、モデルと比べる'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['t1', 'ツインで試し、街で証明する']
  ]);
  var DT_L = ids('smc3-dt-l', 3);
  var DT_PX = 3, DT_BASE = 350;
  var DT_BC = ids('smc3-dt-bc', 4), DT_BN = ids('smc3-dt-bn', 4), DT_LB = ids('smc3-dt-lb', 4);
  var DT_ALL = DT_L.concat(DT_BC, DT_BN, DT_LB, ['smc3-dt-axis', 'smc3-dt-lg', 'smc3-dt-cal', 'smc3-dt-a0', 'smc3-dt-a1', 'smc3-dt-yr', 'smc3-dt-se', 'smc3-dt-trial', 'smc3-dt-side', 'smc3-dt-moral']);
  var dtHtml = DT.map(function (r, k) {
    var x = 40 + k * 115;
    return I('smc3-dt-bc' + k, x, DT_BASE - r[2] * DT_PX, '<span>' + r[2] + '</span>', { w: 40, h: r[2] * DT_PX, cls: 'smc-bar smc3-vbar gray hidden' }) +
      I('smc3-dt-bn' + k, x + 44, DT_BASE - r[3] * DT_PX, '<span>' + r[3] + '</span>', { w: 40, h: r[3] * DT_PX, cls: 'smc-bar smc3-vbar ' + (r[3] < r[2] ? 'green' : 'amber') + ' hidden' }) +
      I('smc3-dt-lb' + k, x - 12, DT_BASE + 6, bt(r[0], f('{0}/h', r[1])), { w: 108, cls: 'smc-cap smc-c smc3-lb hidden' });
  }).join('');
  var DT_CH = 'smc3-dt-axis ' + DT_BC.join(' ') + ' ' + DT_LB.join(' ');
  var DT_CHN = DT_CH + ' ' + DT_BN.join(' ') + ' smc3-dt-lg';
  S.push({
    level: 'adv', id: 'sc-digital-twin', title: 'デジタルツイン：作る前に変更を試す', pillar: 'デジタル', file: 'digital-twin.md',
    tag: 'デジタルツインはリアルタイムデータを取り込む都市モデルです。<b>変更を安全に試し</b>、それから街で証明します。',
    code: dt.code,
    html:
      box('smc3-dt-l0', 20, 20, 470, 50, bt('3D都市モデル', '建物、道路、地形（PLATEAUなどのオープンなモデル）'), 'purple') +
      box('smc3-dt-l1', 20, 80, 470, 50, bt('リアルタイムデータ', '信号の時間、車両数、バスの位置'), 'blue') +
      box('smc3-dt-l2', 20, 140, 470, 50, bt('シミュレーション', '何かを変えたらどうなるか？'), 'green') +
      I('smc3-dt-axis', 30, DT_BASE, '', { w: 460, h: 2, cls: 'smc-axis hidden' }) + dtHtml +
      I('smc3-dt-lg', 20, 134, '<i class="smc-sw gray"></i>現在の待ち（秒） <i class="smc-sw green"></i>新しい信号時間（秒）', { w: 470, cls: 'smc-cap hidden' }) +
      tag('smc3-dt-cal', 20, 20, 470, f('キャリブレーション：モデル{0}秒・実測{1}秒・差{2}%（目標10%未満）', DT_CUR.toFixed(1), DT_MEAS, DT_ERR), 'blue') +
      I('smc3-dt-a0', 20, 62, '<small>現在の平均待ち</small><b>' + f('{0} s', DT_CUR.toFixed(1)) + '</b><i>交通量で加重</i>', { w: 150, cls: 'smc-kpi gray hidden' }) +
      I('smc3-dt-a1', 180, 62, '<small>新しい信号時間</small><b>' + f('{0} s', DT_NEW.toFixed(1)) + '</b><i>same traffic</i>', { w: 150, cls: 'smc-kpi green hidden' }) +
      I('smc3-dt-yr', 340, 62, '<small>年間の削減</small><b>' + f('{0} h', num(DT_YEAR)) + '</b><i>' + f('{0}時間 × {1}日', DT_HRS.toFixed(1), DT_DAYS) + '</i>', { w: 150, cls: 'smc-kpi blue hidden' }) +
      I('smc3-dt-se', 20, 20, f('副作用：東西の待ちが{0}秒増えます。脇道の住民とバスが気づきます。', DT[2][3] - DT[2][2]), { w: 470, h: 46, cls: 'smc-alert hidden' }) +
      tag('smc3-dt-trial', 20, 20, 470, '現地試行：実際の交差点で2週間、同じ計測器で測定', 'purple') +
      side('smc3-dt-side') +
      moral('smc3-dt-moral', 'ツインで試し、街で証明する'),
    steps: [
      { line: dt.at('h1', 'l1', 'l2', 'l3'), say: '<b>デジタルツイン</b>は、リアルタイムデータとつながった都市のモデルです。計画担当者は実際の道路に手を付ける前に「もし〜なら？」を問うために使います。', run: function (a) {
        sideSet(a, 'smc3-dt-side', '3つの層', ['<b>モデル</b>：都市の形。', '<b>リアルタイムデータ</b>：いま起きていること。', '<b>シミュレーション</b>：次に起きること。']);
        paint(a, DT_ALL, DT_L.join(' ') + ' smc3-dt-side');
      }, wait: 3800 },
      { line: dt.at('l1'), say: '日本では、国土交通省の<b>Project PLATEAU</b>が多くの都市のオープンな3D都市モデルを公開しており、ツインの土台にできます。', run: function (a) {
        sideSet(a, 'smc3-dt-side', 'オープンな3Dモデル', ['高さと用途を持つ建物。', '計画、防災研究、アプリに無料で使える。', '市が自前のリアルタイムデータを足す。']);
        paint(a, DT_ALL, DT_L.join(' ') + ' smc3-dt-side');
        a.flash('smc3-dt-l0');
      }, wait: 4000 },
      { line: dt.at('h2'), say: '駅前通り交差点は毎朝渋滞します。南北は約1分待ち、東西はほとんど待ちません。', run: function (a) {
        sideSet(a, 'smc3-dt-side', '問い', [f('ピーク時は1時間に{0}台。', num(DT_VEH)), '新しい信号時間で改善できるか？', '本番で試すと混乱しかねない。']);
        paint(a, DT_ALL, DT_CH + ' smc3-dt-side');
      }, wait: 3800 },
      { line: dt.at('c1'), say: f('まず<b>キャリブレーション</b>です。モデルは今日を再現できなければなりません。モデルの平均待ちは{0}秒、計測器の実測は{1}秒。差{2}%なら十分です。', DT_CUR.toFixed(1), DT_MEAS, DT_ERR), run: function (a) {
        sideSet(a, 'smc3-dt-side', 'キャリブレーション', ['モデルを実測データと比べる。', '今日を再現できないなら、明日も信用しない。', '目標とする差を事前に合意する。']);
        paint(a, DT_ALL, DT_CH + ' smc3-dt-cal smc3-dt-side');
      }, wait: 4200 },
      { line: dt.at('c2'), say: 'では、ツインで変更を試します。南北に<b>青時間を多く</b>、東西を少し減らします。', run: function (a) {
        sideSet(a, 'smc3-dt-side', 'シナリオ', ['同じ交通量、新しい青時間の配分。', 'ランダムな到着で何度も実行する。', '方向別の待ち時間を比べる。']);
        paint(a, DT_ALL, DT_CHN + ' smc3-dt-side');
        a.flash(DT_BN.join(' '));
      }, wait: 4000 },
      { line: dt.at('r1'), say: f('交通量で加重すると、平均待ちは<b>{0}秒</b>から<b>{1}秒</b>に下がります。車の大半が南北から来るためです。', DT_CUR.toFixed(1), DT_NEW.toFixed(1)), run: function (a) {
        sideSet(a, 'smc3-dt-side', '加重平均', ['Σ（台数 × 待ち時間）÷ 全台数。', '交通量の多い方向ほど重く数える。', '4つの数の単純平均では誤解を招く。']);
        paint(a, DT_ALL, DT_CHN + ' smc3-dt-a0 smc3-dt-a1 smc3-dt-side');
      }, wait: 4200 },
      { line: dt.at('r2'), say: f('ピークごとに約{0}台時間、営業日{2}日で年間およそ<b>{1}時間</b>の削減です。', DT_HRS.toFixed(1), num(DT_YEAR), DT_DAYS), run: function (a) {
        sideSet(a, 'smc3-dt-side', '秒から時間へ', [f('（{0} − {1}）秒 × {2}台', DT_CUR.toFixed(1), DT_NEW.toFixed(1), num(DT_VEH)), f('= ピークあたり{0}時間', DT_HRS.toFixed(1)), 'アイドリングが減れば排気ガスも減る。']);
        paint(a, DT_ALL, DT_CHN + ' smc3-dt-a0 smc3-dt-a1 smc3-dt-yr smc3-dt-side');
        a.flash('smc3-dt-yr');
      }, wait: 4200 },
      { line: dt.at('h3', 's1'), say: f('しかし東西の待ちは<b>{0}秒増えます</b>。脇道、その道を走るバス、歩いて横断する人、すべての確認が必要です。', DT[2][3] - DT[2][2]), run: function (a) {
        sideSet(a, 'smc3-dt-side', '誰が損をするか？', ['どんな変更にも損をする人がいる。名前を挙げる。', '歩行者の横断時間は安全な最低値を保つ。', 'バス事業者と住民に話す。']);
        paint(a, DT_ALL, DT_CHN + ' smc3-dt-se smc3-dt-side');
        a.flash('smc3-dt-bn2 smc3-dt-bn3');
      }, wait: 4200 },
      { line: dt.at('s2'), say: 'ツインは道具であって証明ではありません。<b>2週間の現地試行</b>を行い、同じ計測器で測り、モデルの予測と比べます。', run: function (a) {
        sideSet(a, 'smc3-dt-side', 'ループを閉じる', ['街がツインと一致すれば、変更を続ける。', '一致しなければ理由を調べ、モデルを直す。', '試行のたびに次の予測が良くなる。']);
        paint(a, DT_ALL, DT_CHN + ' smc3-dt-trial smc3-dt-side');
      }, wait: 4000 },
      { line: dt.at('h4', 't1'), say: 'まとめ：まずキャリブレーションし、ツインで変更を試し、損をする人を挙げ、それから<b>街で証明</b>します。', run: function (a) {
        sideSet(a, 'smc3-dt-side', 'ツインのチェックリスト', ['実データでキャリブレーション済み。', '影響を受ける人数で加重した結果。', '副作用と現地試行。']);
        paint(a, DT_ALL, DT_CHN + ' smc3-dt-a0 smc3-dt-a1 smc3-dt-yr smc3-dt-side smc3-dt-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sc-privacy': {
      facts: [['個人情報保護法（APPI）', '日本の個人情報の保護に関する法律。識別可能なカメラ画像は個人情報にあたる'], ['目的の限定', '明示した目的にだけデータを使う。新しい目的には新しい判断が必要'],
        ['エッジ処理', '端末上でデータを分析し、生の画像を外に出さないこと'], ['小さいセルの秘匿', '公開前に、しきい値未満の人数を隠すこと']],
      pitfalls: ['「後で役立つかも」と生の映像を残すこと。', '特定の個人を指しうる正確な人数を公開すること。', '掲示もカメラ一覧もなく、住民がニュースで知ること。'],
      uses: ['エッジAIによる駅や祭りでの人数カウント。', '店舗や計画担当者向けの、ゾーン・時間別の人流オープンデータ。'],
      interview: [{ q: 'ある部署が公園の利用状況をカメラで測りたいと言っています。どう設計しますか？', a: '問い（何人、いつ、どこ）から始め、エッジで数えてフレームを削除し、人数だけを送ります。掲示を出してカメラ一覧と目的を公開し、オープンデータでは小さい人数を秘匿し、新しい目的には新たな判断を求めます。' }]
    },
    'sc-cyber': {
      facts: [['OT（制御技術）', '物理的なものを制御する機器：街路灯、信号機、ポンプ'], ['ネットワーク分離', 'ネットワークをゾーンに分け、許可した通信だけを通すこと'],
        ['ラテラルムーブメント', '侵入された1台の機器から他の機器へ攻撃者が移動すること'], ['リスク値', '発生可能性 × 影響度。それぞれ1〜5などの簡単な尺度で']],
      pitfalls: ['機器に工場出荷時のパスワードを残すこと。', 'すべての種類の機器が1つのフラットなネットワーク。', '常時オンで記録もないベンダーのリモート接続。'],
      uses: ['都市ネットワークで信号機、カメラ、センサーのゾーンを分ける。', '機器の調達仕様のセキュリティ条項：サポート期間、パッチ、初期パスワード禁止。'],
      interview: [{ q: '都市のIoT機器群を守るため、最初にやる3つのことは？', a: '資産台帳を作ってすべての機器を把握し、ネットワークを分離して信号機のような重要システムを隔離し、基本を固めます。固有の認証情報、パッチの計画、管理されたベンダー接続、そして異常な通信の監視です。' }]
    },
    'sc-flood-ai': {
      facts: [['再現率', '実際の事象のうちモデルが捉えた割合：的中 ÷（的中 + 見逃し）'], ['適合率', '警報のうち本物だった割合：的中 ÷（的中 + 空振り）'],
        ['しきい値', '警報を出す確率の水準'], ['ドリフト', '新しい状況で過去のデータが当てにならなくなること']],
      pitfalls: ['正解率だけを報告すること：洪水がまれなら「警報を出さない」が正確に見える。', '人の判断なしにモデルに警報を出させること。', '堤防、センサー、気候が変わった後に再検証しないこと。'],
      uses: ['河川・排水チーム向けの地域早期警戒ダッシュボード。', '土砂災害、熱中症、雪の警報でも同じトレードオフ。'],
      interview: [{ q: '洪水モデルはなぜ正解率を最大化するだけではだめなのですか？', a: '洪水はまれなので、警報を出さないモデルはほとんどの夜で正解ですが役に立ちません。見逃しと空振りを別々に見て、防災担当とそれぞれのコストを決め、合うしきい値を選びます。そのうえで人が判断し、毎シーズン再検証します。' }]
    },
    'sc-digital-twin': {
      facts: [['デジタルツイン', '実際の場所やシステムのモデルを、リアルタイムデータで最新に保つもの'], ['キャリブレーション', '実測の現実を再現できるまでモデルを調整すること'],
        ['Project PLATEAU', '国土交通省（MLIT）主導のオープンな3D都市モデル'], ['加重平均', '交通量の多いものほど重く数える平均']],
      pitfalls: ['実データで確かめていないツインを信じること。', '変更の得をする側だけを報告すること。', '支える判断のない美しい3Dモデルにお金をかけること。'],
      uses: ['信号時間、道路工事、イベント時の交通計画。', '3D都市モデルでの洪水・避難の検討。'],
      interview: [{ q: '都市のツインが判断に使えるほど良いと、どうわかりますか？', a: '今日の実測データを合意した差の範囲で再現でき、見ていない過去の変更で検証され、予測が現地試行で確かめられていることです。満たさなければ、判断に使う前にモデルを直します。' }]
    }
  });
})();
