/* IT Services & System Integration track: Advanced lessons (level 'adv'):
 * multi-layer subcontracting, offshore delivery, why projects go red (EVM, change control), and modernisation, DX and AI.
 * Uses the window.ITSV toolkit from core.js. Every step paints its full end state.
 * Laws are described only at the level of their main idea; check the current text before relying on them.
 * People, companies and figures are fictional examples. CSS: advanced.css (every class and id starts with itsv-). */
(function () {
  'use strict';
  var K = window.ITSV;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. Multi-layer subcontracting ======================= */
  var N1 = K.notes('its-multilayer', [
    ['h', '# 多重下請けの構造'],
    ['s1', '発注者 → 元請け'],
    ['s2', '→ 1次請け（1st tier）→ 2次請け → 3次請け'],
    ['', ''],
    ['h2', '# 階層ができる理由'],
    ['y1', '元請けはPMと上流工程を担う'],
    ['y2', '協力会社はピーク対応とスキル補完'],
    ['', ''],
    ['h3', '# 各階層のコスト'],
    ['c1', 'どの階層もマージンを取る'],
    ['c2', '実際に作業するエンジニアに届くお金が減る'],
    ['', ''],
    ['h4', '# 失われるもの'],
    ['l1', '引き継ぐたびに要件がぼやける'],
    ['l2', '品質に一貫して責任を持つ人がいない'],
    ['', ''],
    ['h5', '# 法律上の線引き'],
    ['g1', '他社の要員に直接指示する = 偽装請負'],
    ['g2', '派遣労働者の再派遣（二重派遣）は禁止'],
    ['g3', '下請法は中小の委託先を守る:'],
    ['g4', '期日どおりの支払い、不当な減額の禁止。2026年から強化'],
    ['', ''],
    ['h6', '# 動向'],
    ['t1', '階層を減らし、直接契約、役割を明確に']
  ]);
  /* monthly price per engineer paid at each level (¥) */
  var M1 = [['発注者', 'Midori Bank', 1200000, 'blue'], ['元請け', 'Sakura Systems', 1000000, 'green'], ['1次請け', 'Kaede Soft', 850000, 'purple'],
    ['2次請け', 'Ume Tech', 720000, 'amber'], ['3次請け', 'エンジニアの所属会社', 0, 'gray']];
  /* price paid INTO each layer: client pays prime 1.2M, prime pays 1st tier 1.0M, … */
  var M1_IN = [0, 1200000, 1000000, 850000, 720000];
  var M1_SHARE = Math.round(100 * M1_IN[4] / M1_IN[1]);
  var M1_KEEP = [1, 2, 3].map(function (k) { return M1_IN[k] - M1_IN[k + 1]; });
  K.check(M1_SHARE === 60 && K.sum(M1_KEEP) === 480000 && M1.length === 5, 'its-multilayer');
  var M1_X = function (k) { return 20 + k * 20; }, M1_Y = function (k) { return 30 + k * 72; };
  var M1_N = K.ids('itsv-v1-n', 5), M1_B = K.ids('itsv-v1-b', 4), M1_W = K.ids('itsv-v1-w', 4);
  var M1_PX = 180 / 1200000;
  var M1_ALL = M1_N.concat(M1_B, ['itsv-v1-share', 'itsv-v1-x', 'itsv-v1-side', 'itsv-v1-moral']);
  var m1Bars = function (a, n) {
    var on = [];
    for (var k = 1; k <= 4; k++) {
      K.width(a, 'itsv-v1-b' + (k - 1), M1_IN[k] * M1_PX);
      a.text('itsv-v1-b' + (k - 1), '<span>' + yen(M1_IN[k]) + '</span>');
      if (k <= n) on.push('itsv-v1-b' + (k - 1));
    }
    return on;
  };
  var m1Hot = function (a, hot) { K.mark(a, M1_N, hot.map(function (k) { return 'itsv-v1-n' + k; }), 'itsv-on'); };
  var st1 = K.stepper({ all: M1_ALL, wires: M1_W, side: 'itsv-v1-side' });
  S.push({
    level: 'adv', id: 'its-multilayer', title: '多重下請け構造', pillar: '業界構造', file: 'layers.md',
    tag: '日本の大規模プロジェクトでは、仕事が下請けの複数の<b>階層</b>に流れます。階層ごとに人手は増えますが、マージンが引かれ、責任があいまいになります。',
    code: N1.code,
    html: svg(K.range(4).map(function (k) { return wire('itsv-v1-w' + k, 'M ' + (M1_X(k) + 30) + ' ' + (M1_Y(k) + 50) + ' L ' + (M1_X(k + 1) + 30) + ' ' + (M1_Y(k + 1) - 2), {}); }).join('')) +
      M1.map(function (m, k) { return I('itsv-v1-n' + k, M1_X(k), M1_Y(k), '<b>' + m[0] + '</b><small>' + m[1] + '</small>', { w: 160, h: 50, cls: 'itsv-node ' + m[3] + ' hidden' }); }).join('') +
      K.range(4).map(function (k) { return I('itsv-v1-b' + k, 280, M1_Y(k + 1) + 8, '', { w: 100, h: 34, cls: 'itsv-bar ' + M1[k + 1][3] + ' hidden' }); }).join('') +
      I('itsv-v1-share', 240, 26, fm('発注者の{0}のうち、作業する会社に届くのは<b>{1}%</b>', yen(M1_IN[1]), M1_SHARE), { w: 230, cls: 'itsv-tag red hidden' }) +
      I('itsv-v1-x', 240, 26, '', { w: 230, cls: 'itsv-tag red hidden' }) +
      I('itsv-v1-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-v1-moral', 0, 404, 800, '階層ごとにマージンと引き継ぎが増える：チェーンは短く'),
    steps: [
      st1({ line: N1.at('h', 's1', 's2'), say: '大規模システムは<b>複数の会社の連なり</b>で作られることがよくあります。発注者が元請けSIerと契約し、元請けが1次・2次・3次の協力会社に再委託します。',
        on: M1_N, w: M1_W, run: function (a) { m1Hot(a, []); },
        side: ['階層', '元請け（motouke）：発注者に直接対応する会社。', '下請け（shitauke）：その下の協力会社。小規模な会社が多い。'] }),
      st1({ line: N1.at('h2', 'y1', 'y2'), say: '元請けは<b>プロジェクト管理と上流工程</b>を担い、協力会社は忙しい製造・テスト工程にエンジニアを出します。',
        on: M1_N, w: M1_W, run: function (a) { m1Hot(a, [1]); a.send('itsv-v1-n1', 'itsv-v1-n2', '製造'); },
        side: ['階層ができる理由', '需要は製造とテストでピークになり、それだけの人数を遊ばせておける会社はありません。', '協力会社は専門スキルや地方のエンジニアを提供します。'] }),
      st1({ line: N1.at('h3', 'c1'), say: fm('発注者は元請けにエンジニア人月あたり<b>{0}</b>を支払います。各階層はマージンを取ってから次に支払います。', yen(M1_IN[1])),
        on: M1_N, w: M1_W, run: function (a) { m1Hot(a, [0, 1]); a.show(m1Bars(a, 2)); },
        side: ['チェーンを下るお金', fm('元請け → 1次請け：{0}。', yen(M1_IN[2])), '元請けの取り分はPM、契約リスク、営業の費用です。'] }),
      st1({ line: N1.at('c2'), say: fm('3次請けになると、エンジニアを雇う会社が受け取るのは<b>{0}</b>。発注者が払う額の{1}%です。', yen(M1_IN[4]), M1_SHARE),
        on: M1_N.concat(['itsv-v1-share']), w: M1_W, run: function (a) { m1Hot(a, [4]); a.show(m1Bars(a, 4)); },
        side: ['結果', fm('三つの階層が取るマージン：人月あたり{0}。', yen(K.sum(M1_KEEP))), '下位の階層ほどマージンが薄く、給料が低く、教育も手薄です。'] }),
      st1({ line: N1.at('h4', 'l1', 'l2'), say: '引き継ぐたびに<b>要件がぼやけ</b>、不具合が出ると、各階層が上や下の階層のせいにします。',
        on: M1_N, w: M1_W, run: function (a) { m1Hot(a, [0, 4]); a.text('itsv-v1-x', ''); K.range(4).forEach(function (k) { a.later(k * 350, function () { a.send('itsv-v1-n' + k, 'itsv-v1-n' + (k + 1), ['仕様', '仕様？', '仕様？？', '???'][k]); }); }); },
        side: ['失われるもの', '質問は三つの階層を上り、回答は下りてきます。質問のたびに数日かかります。', '品質責任が分散し、発注者には元請けしか見えません。'] }),
      st1({ line: N1.at('h5', 'g1', 'g2'), say: '階層があると法律の線を越えやすくなります。上位の会社が下位の会社のエンジニアに<b>指示する</b>と偽装請負であり、派遣労働者の再派遣は禁止です。',
        on: M1_N.concat(['itsv-v1-x']), w: M1_W, run: function (a) { m1Hot(a, [1, 4]); a.text('itsv-v1-x', '<b>偽装請負</b> · 元請けが3次請けのエンジニアに指示'); a.send('itsv-v1-n1', 'itsv-v1-n4', '正しいやり方', 'bad'); },
        side: ['法律上の線引き', '指示は必ず各社のリーダーを通します。', '二重派遣：派遣労働者をさらに別の会社へ送ること。'] }),
      st1({ line: N1.at('g3', 'g4'), say: '<b>下請法</b>は、中小の委託先を支払遅延や不当な減額から守ります。改正により2026年から強化されました。',
        on: M1_N, w: M1_W, run: function (a) { m1Hot(a, [2, 3, 4]); },
        side: ['下請法', '納品を受けてから決められた期間内に支払う。', '合意した価格の後からの減額や購入の強制は禁止。', '詳細を頼る前に、最新の法令とガイドラインを確認してください。'] }),
      st1({ line: N1.at('h6', 't1'), say: '動向は<b>階層を減らす</b>方向です。専門会社との直接契約、役割の明確化、発注者自身のチームづくりが進んでいます。',
        on: [M1_N[0], M1_N[1], M1_N[2], 'itsv-v1-moral'], w: [M1_W[0], M1_W[1]], run: function (a) { m1Hot(a, [0, 1, 2]); },
        side: ['階層を減らす', '回答が速くなり、品質の責任者が明確に。', '価格のより多くが、実際に作業する人に届く。'] })
    ]
  });

  /* ======================= 2. Offshore and nearshore ======================= */
  var N2 = K.notes('its-offshore', [
    ['h', '# オフショア：作業の一部を海外で'],
    ['o1', '日本チーム（オンショア）+ ブリッジSE + オフショアチーム'],
    ['o2', '主な委託先：ベトナム、インド、中国、フィリピン'],
    ['', ''],
    ['h2', '# 単価差は大きく見える'],
    ['r1', '人月単価：オンショア ¥1,000,000 対 オフショア ¥400,000'],
    ['', ''],
    ['h3', '# 隠れたコスト'],
    ['x1', '仕様や質問を橋渡しするブリッジSE'],
    ['x2', 'ドキュメントの翻訳'],
    ['x3', '誤解による手戻り'],
    ['x4', '出張と調整'],
    ['', ''],
    ['h4', '# オフショアに向く作業'],
    ['s1', '✓ 詳細設計済み → 製造 → 単体テスト'],
    ['s2', '✗ 要件定義、不明確・変化の速い作業'],
    ['', ''],
    ['h5', '# 東京（UTC+9）との時差'],
    ['z1', 'ハノイ −2時間 · マニラ −1時間 · ベンガルール −3.5時間'],
    ['', ''],
    ['h6', '# ニアショア'],
    ['n1', '国内の地方都市：同じ言語で低コスト']
  ]);
  /* build + unit test work package: 40 person-months */
  var O2 = { pm: 40, on: 1000000, off: 400000 };
  var O2_ON = O2.pm * O2.on, O2_OFF = O2.pm * O2.off;
  /* hidden costs (¥): bridge SE 4 pm × ¥800,000; translation; rework 15% × 40 pm × offshore rate; travel */
  var O2_H = [['ブリッジSE', 4 * 800000, 'purple'], ['翻訳', 1600000, 'amber'], ['手戻り', 0.15 * O2.pm * O2.off, 'red'], ['出張', 800000, 'gray']];
  var O2_TOTAL = O2_OFF + K.sum(O2_H.map(function (h) { return h[1]; }));
  var O2_NAIVE = Math.round(100 * (O2_ON - O2_OFF) / O2_ON), O2_REAL = Math.round(100 * (O2_ON - O2_TOTAL) / O2_ON);
  K.check(O2_ON === 40000000 && O2_OFF === 16000000 && O2_H[2][1] === 2400000 && O2_TOTAL === 24000000 && O2_NAIVE === 60 && O2_REAL === 40, 'its-offshore');
  var O2_PX = 420 / O2_ON;
  var O2_SEG = ['itsv-v2-sb'].concat(K.ids('itsv-v2-h', 4));
  var O2_TZ = [['東京', 'UTC+9', 0], ['マニラ', 'UTC+8', -1], ['ハノイ', 'UTC+7', -2], ['ベンガルール', 'UTC+5:30', -3.5]];
  var O2_Z = K.ids('itsv-v2-z', 4);
  var O2_FL = ['itsv-v2-f0', 'itsv-v2-f1', 'itsv-v2-f2'];
  var O2_FW = ['itsv-v2-w0', 'itsv-v2-w1'];
  var O2_ALL = O2_SEG.concat(O2_Z, O2_FL, ['itsv-v2-lg', 'itsv-v2-on', 'itsv-v2-ol', 'itsv-v2-sl', 'itsv-v2-sv', 'itsv-v2-fit', 'itsv-v2-side', 'itsv-v2-moral']);
  /* lay out the offshore stack with the first n hidden costs; returns ids to show */
  var o2Stack = function (a, n) {
    var x = 20;
    K.width(a, 'itsv-v2-sb', O2_OFF * O2_PX); x += O2_OFF * O2_PX;
    a.text('itsv-v2-sb', '<span>' + yen(O2_OFF) + '</span>');
    var on = ['itsv-v2-sb'];
    O2_H.forEach(function (h, k) {
      a.css('itsv-v2-h' + k, 'left', Math.round(x) + 'px');
      K.width(a, 'itsv-v2-h' + k, h[1] * O2_PX);
      if (k < n) { x += h[1] * O2_PX; on.push('itsv-v2-h' + k); }
    });
    var tot = O2_OFF + K.sum(O2_H.slice(0, n).map(function (h) { return h[1]; }));
    a.text('itsv-v2-sv', fm('オフショア合計 {0} · 削減 <b>{1}%</b>', yen(tot), Math.round(100 * (O2_ON - tot) / O2_ON)));
    return on.concat(['itsv-v2-on', 'itsv-v2-ol', 'itsv-v2-sl', 'itsv-v2-sv'], n ? ['itsv-v2-lg'] : []);
  };
  var o2Flow = function (a, near) {
    a.text('itsv-v2-f1', near ? '<b>同じ言語</b><small>ブリッジSE不要</small>' : '<b>ブリッジSE</b><small>仕様・質問・レビュー</small>');
    a.text('itsv-v2-f2', near ? '<b>ニアショアチーム</b><small>国内の地方都市</small>' : '<b>オフショアチーム</b><small>製造・単体テスト</small>');
  };
  var st2 = K.stepper({ all: O2_ALL, wires: O2_FW, side: 'itsv-v2-side' });
  S.push({
    level: 'adv', id: 'its-offshore', title: 'オフショアとニアショア', pillar: 'デリバリーモデル', file: 'offshore.md',
    tag: 'オフショアは月額がはるかに安いものの、<b>ブリッジSE・翻訳・手戻り</b>がその差の多くを食いつぶします。',
    code: N2.code,
    html: svg(wire('itsv-v2-w0', 'M 160 100 L 186 100', {}) + wire('itsv-v2-w1', 'M 316 100 L 342 100', {})) +
      I('itsv-v2-f0', 20, 60, '<b>日本チーム</b><small>要件定義・基本設計</small>', { w: 140, h: 80, cls: 'itsv-node blue hidden' }) +
      I('itsv-v2-f1', 190, 60, '<b>ブリッジSE</b><small>仕様・質問・レビュー</small>', { w: 124, h: 80, cls: 'itsv-node purple hidden' }) +
      I('itsv-v2-f2', 346, 60, '<b>オフショアチーム</b><small>製造・単体テスト</small>', { w: 124, h: 80, cls: 'itsv-node green hidden' }) +
      I('itsv-v2-ol', 20, 66, fm('オンショア：{0}人月 × {1}', O2.pm, yen(O2.on)), { w: 440, cls: 'itsv-cap hidden' }) +
      I('itsv-v2-on', 20, 92, '<span>' + yen(O2_ON) + '</span>', { w: O2_ON * O2_PX, h: 44, cls: 'itsv-bar blue hidden' }) +
      I('itsv-v2-sl', 20, 166, fm('オフショア：{0}人月 × {1} + 隠れたコスト', O2.pm, yen(O2.off)), { w: 440, cls: 'itsv-cap hidden' }) +
      I('itsv-v2-sb', 20, 192, '', { w: 100, h: 44, cls: 'itsv-seg itsv-seg-l green hidden' }) +
      O2_H.map(function (h, k) { return I('itsv-v2-h' + k, 20, 192, '', { w: 40, h: 44, cls: 'itsv-seg itsv-v2-hc ' + h[2] + ' hidden' }); }).join('') +
      I('itsv-v2-lg', 20, 300, O2_H.map(function (h) { return '<span class="chip ' + h[2] + '">' + h[0] + '</span>'; }).join(' '), { w: 450, cls: 'itsv-v2-leg hidden' }) +
      I('itsv-v2-sv', 20, 256, '', { w: 440, cls: 'itsv-tag green hidden' }) +
      O2_TZ.map(function (z, k) { return I('itsv-v2-z' + k, 20 + k * 112, 60, '<b>' + z[0] + '</b><small>' + z[1] + '</small><i>' + (z[2] ? fm('{0} h', z[2]) : '基準') + '</i>', { w: 104, h: 96, cls: 'itsv-node ' + ['blue', 'amber', 'green', 'purple'][k] + ' hidden' }); }).join('') +
      I('itsv-v2-fit', 20, 180, '', { w: 450, cls: 'card gray itsv-side hidden' }) +
      I('itsv-v2-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-v2-moral', 0, 404, 800, 'オフショアが得になるのは、仕様が明確でブリッジが強いとき'),
    steps: [
      st2({ line: N2.at('h', 'o1', 'o2'), say: '<b>オフショア</b>開発では、海外のチームがシステムの一部を作り、<b>ブリッジSE</b>が日本チームとつなぎます。',
        on: O2_FL, w: O2_FW, run: function (a) { o2Flow(a, 0); },
        side: ['三つの役割', '日本チーム：発注者と話し、上流のドキュメントを書く。', 'ブリッジSE：バイリンガルで、仕様と質問を双方向に伝える。', 'オフショアチーム：製造と単体テストを行う。'] }),
      st2({ line: N2.at('h2', 'r1'), say: fm('Sakuraには製造・単体テストが{0}人月あります。オンショアなら<b>{1}</b>、オフショアなら人月{2}で、わずか{3}です。', O2.pm, yen(O2_ON), yen(O2.off), yen(O2_OFF)),
        run: function (a) { a.show(o2Stack(a, 0)); },
        side: ['単価差', fm('表面上の削減率は{0}%です。', O2_NAIVE), 'しかし、オフショアチームはオンショアチームと同じインプットでは作業できません。'] }),
      st2({ line: N2.at('h3', 'x1'), say: fm('プロジェクト全体に<b>ブリッジSE</b>を追加：{0}。', yen(O2_H[0][1])),
        run: function (a) { a.show(o2Stack(a, 1)); },
        side: ['ブリッジSE', '¥800,000で4人月：仕様、Q&A、毎日の会議、レビュー。', 'オフショアプロジェクトで最も重要な人。'] }),
      st2({ line: N2.at('x2', 'x3'), say: fm('設計書の<b>翻訳</b>と、誤解による15%の<b>手戻り</b>を加えると、削減額は急速に縮みます。'),
        run: function (a) { a.show(o2Stack(a, 3)); },
        side: ['翻訳と手戻り', fm('翻訳：{0}。', yen(O2_H[1][1])), fm('手戻り：{0}人月の15% × {1} = {2}。', O2.pm, yen(O2.off), yen(O2_H[2][1]))] }),
      st2({ line: N2.at('x4'), say: fm('出張費を含めるとオフショア合計は<b>{0}</b>。実際の削減率は{2}%ではなく{1}%です。', yen(O2_TOTAL), O2_REAL, O2_NAIVE),
        run: function (a) { a.show(o2Stack(a, 4)); a.flash('itsv-v2-sv'); },
        side: ['それでも価値がある、ただし…', fm('{1}のうち{0}を削減。', yen(O2_ON - O2_TOTAL), yen(O2_ON)), '手戻りが30%を超えたりブリッジが弱かったりすると、削減分は消えます。'] }),
      st2({ line: N2.at('h4', 's1', 's2'), say: 'オフショアは<b>仕様が明確な</b>作業に最適です。詳細設計が終わってから製造・単体テスト。要件定義は発注者の近くで行います。',
        on: 'itsv-v2-fit', w: [], run: function (a) { a.text('itsv-v2-fit', hd('オフショアに出す作業') + li('✓ 承認済みの詳細設計に基づく製造・単体テスト', 'itsv-yes') + li('✓ テストケースが明確なテスト実行、保守チケット', 'itsv-yes') + li('✗ 要件定義、発注者の判断が毎日必要な作業', 'itsv-no')); },
        side: ['適合', 'インプットが明確で、成果を測れる。', 'スコープが安定している：変更のたびに言語と時差を越える。'] }),
      st2({ line: N2.at('h5', 'z1'), say: 'アジアの委託先とは時差が小さく、<b>ハノイは東京の2時間</b>遅れ、ベンガルールは3.5時間遅れなので、一日の大半が重なります。',
        on: O2_Z,
        side: ['重なる時間', '短い毎日の会議を共通の時間帯に入れられます。', '日本の夕方に送った質問に、翌朝回答がもらえます。'] }),
      st2({ line: N2.at('h6', 'n1'), say: '<b>ニアショア</b>は、国内の地方都市など同じ国の安い地域のことです。言語の壁はありませんが、削減額は小さめです。',
        on: O2_FL.concat(['itsv-v2-moral']), w: O2_FW, run: function (a) { o2Flow(a, 1); },
        side: ['ニアショア', '東京より単価が低く、言語と時間帯は同じ。', '多くの会社は組み合わせます：設計とテストはニアショア、製造はオフショア。'] })
    ]
  });

  /* ======================= 3. Why projects go red ======================= */
  var N3 = K.notes('its-project-risk', [
    ['h', '# 炎上（enjou）· プロジェクトが「燃えている」'],
    ['h1', '赤字プロジェクト：損失を出すプロジェクト'],
    ['', ''],
    ['h2', '# よくある原因'],
    ['c1', 'あいまいな要件、スコープクリープ、楽観的な見積り'],
    ['c2', '弱いチームや下請け、遅いテスト'],
    ['', ''],
    ['h3', '# アーンドバリュー（EVM）'],
    ['e1', 'PV 計画価値 · EV アーンドバリュー · AC 実コスト'],
    ['e2', 'CPI = EV ÷ AC（コスト）· SPI = EV ÷ PV（スケジュール）'],
    ['e3', '完成時予測 EAC = 予算 ÷ CPI'],
    ['', ''],
    ['h4', '# 変更管理'],
    ['k1', '要求 → 影響 → 発注者の承認 → 新しい計画と価格'],
    ['', ''],
    ['h5', '# 早期警告'],
    ['w1', 'CPIまたはSPIが0.9未満 · 未回答の質問が増加'],
    ['w2', '終盤でテストの不具合が増加 · 主要メンバーの離脱']
  ]);
  /* Fixed-price project: budget (BAC) ¥40M over 10 months, price ¥46M. Status at month 5 (¥M). */
  var R3 = { bac: 40, price: 46, pv: 20, ev: 16, ac: 22, crs: 14, crPm: 0.5, cr: 7 };
  var R3_CPI = Math.round(100 * R3.ev / R3.ac) / 100, R3_SPI = Math.round(100 * R3.ev / R3.pv) / 100;
  var R3_EAC = Math.round(R3.bac / (R3.ev / R3.ac));
  var R3_LOSS = R3.price - R3_EAC, R3_AFTER = R3.price + R3.cr - R3_EAC;
  K.check(R3_CPI === 0.73 && R3_SPI === 0.8 && R3_EAC === 55 && R3_LOSS === -9 && R3.crs * R3.crPm === R3.cr && R3_AFTER === -2, 'its-project-risk');
  var R3_Y0 = 330, R3_PX = 4.6;
  var R3_B = ['itsv-v3-pv', 'itsv-v3-ev', 'itsv-v3-ac'], R3_F = ['itsv-v3-eac', 'itsv-v3-pr'];
  var R3_L = K.ids('itsv-v3-l', 5), R3_CA = K.ids('itsv-v3-c', 5), R3_CR = K.ids('itsv-v3-k', 4), R3_CW = K.ids('itsv-v3-w', 3);
  var R3_ALL = R3_B.concat(R3_F, R3_L, R3_CA, R3_CR, ['itsv-v3-idx', 'itsv-v3-ax', 'itsv-v3-res', 'itsv-v3-side', 'itsv-v3-moral']);
  var R3_CAUSES = [['あいまいな要件', 'red'], ['スコープクリープ', 'red'], ['楽観的な見積り', 'amber'], ['弱い下請け', 'amber'], ['遅いテスト', 'purple']];
  var r3Bars = function (a, n, price) {
    var vals = [R3.pv, R3.ev, R3.ac, R3_EAC, price];
    var ids = R3_B.concat(R3_F);
    ids.forEach(function (id, k) { K.vbar(a, id, R3_Y0, vals[k], R3_PX); a.text(id, '<span>' + yen(vals[k] * 1e6) + '</span>'); });
    var on = ['itsv-v3-ax'];
    for (var k = 0; k < n; k++) { on.push(ids[k]); on.push(R3_L[k]); }
    return on;
  };
  var st3 = K.stepper({ all: R3_ALL, wires: R3_CW, side: 'itsv-v3-side' });
  S.push({
    level: 'adv', id: 'its-project-risk', title: 'SIプロジェクトが赤字になる理由', pillar: 'リスク', file: 'risk.md',
    tag: '固定価格のプロジェクトは静かに赤字になります。<b>アーンドバリュー</b>で早く気づき、<b>変更管理</b>で追加作業の対価を確保します。',
    code: N3.code,
    html: svg(K.range(3).map(function (k) { return wire('itsv-v3-w' + k, 'M ' + (124 + k * 112) + ' 300 L ' + (134 + k * 112) + ' 300', {}); }).join('')) +
      R3_CAUSES.map(function (c, k) { return I('itsv-v3-c' + k, 20 + (k % 2) * 224, 60 + Math.floor(k / 2) * 62, c[0], { w: 214, h: 50, cls: 'itsv-node ' + c[1] + ' hidden' }); }).join('') +
      I('itsv-v3-ax', 20, R3_Y0, '', { w: 450, h: 2, cls: 'itsv-v3-axis hidden' }) +
      ['計画価値（PV）', '出来高（EV）', '実コスト（AC）', '予測（EAC）', '価格'].map(function (t, k) {
        return I('itsv-v3-l' + k, 24 + k * 90, R3_Y0 + 6, t, { w: 84, cls: 'itsv-small itsv-c hidden' });
      }).join('') +
      I('itsv-v3-pv', 36, 200, '', { w: 60, h: 20, cls: 'itsv-vbar blue hidden' }) +
      I('itsv-v3-ev', 126, 200, '', { w: 60, h: 20, cls: 'itsv-vbar green hidden' }) +
      I('itsv-v3-ac', 216, 200, '', { w: 60, h: 20, cls: 'itsv-vbar red hidden' }) +
      I('itsv-v3-eac', 306, 200, '', { w: 60, h: 20, cls: 'itsv-vbar amber hidden' }) +
      I('itsv-v3-pr', 396, 200, '', { w: 60, h: 20, cls: 'itsv-vbar purple hidden' }) +
      I('itsv-v3-idx', 20, 24, '', { w: 450, cls: 'itsv-tag red hidden' }) +
      ['要求', '影響', '発注者の承認', '新しい計画と価格'].map(function (t, k) {
        return I('itsv-v3-k' + k, 20 + k * 112, 272, '<b>' + t + '</b>', { w: 106, h: 56, cls: 'itsv-node ' + ['gray', 'amber', 'blue', 'green'][k] + ' hidden' });
      }).join('') +
      I('itsv-v3-res', 20, 350, '', { w: 450, cls: 'itsv-tag amber hidden' }) +
      I('itsv-v3-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-v3-moral', 0, 404, 800, 'アーンドバリューを毎月測り、無償の追加作業を黙って行わない'),
    steps: [
      st3({ line: N3.at('h', 'h1'), say: '日本のSI業界では、失敗しているプロジェクトを<b>炎上</b>と呼び、損失を出すものを<b>赤字プロジェクト</b>と呼びます。',
        on: R3_CA.slice(0, 2),
        side: ['赤字プロジェクト', '超過は固定価格（請負）のベンダーに直接響きます。', '多くは小さく始まります：あいまいな要件、「ちょっとした」追加依頼。'] }),
      st3({ line: N3.at('h2', 'c1', 'c2'), say: fm('よくある原因が積み重なります：あいまいな要件、<b>スコープクリープ</b>（小さな依頼{0}件 × {1}人月 = 無償の{2}人月）、楽観的な見積り。', R3.crs, R3.crPm, R3.cr),
        on: R3_CA, run: function (a) { R3_CA.forEach(function (id, k) { a.later(k * 200, function () { a.flash(id); }); }); },
        side: ['原因', '「ちょっとした頼み」は無害に見えても、合わせるとひと月分の作業になります。', 'テストが遅いと、直す時間がなくなるまで問題が隠れます。'] }),
      st3({ line: N3.at('h3', 'e1'), say: fm('<b>アーンドバリュー</b>を使います。10か月中の5か月目、計画では¥{0}M分の作業が終わっているはずでした。これが計画価値（PV）です。', R3.pv),
        run: function (a) { a.show(r3Bars(a, 1, R3.price)); },
        side: ['計画価値（PV）', fm('予算¥{0}Mを10か月に配分。', R3.bac), 'PV = 今までに終わっているべき作業の価値。'] }),
      st3({ line: N3.at('e1'), say: fm('実際に終わった作業は40%だけ：<b>EV = ¥{0}M</b>。しかしチームは<b>¥{1}M</b>を使っています（AC）。', R3.ev, R3.ac),
        run: function (a) { a.show(r3Bars(a, 3, R3.price)); a.flash('itsv-v3-ac'); },
        side: ['アーンドバリューと実コスト', 'EV = 予算 × 完了率（感覚ではなく測定で）。', 'AC = これまでに実際に使ったお金。'] }),
      st3({ line: N3.at('e2'), say: fm('<b>CPI</b> = {0} ÷ {1} = {2}：使ったお金の73%分しか作業が進んでいません。<b>SPI</b> = {0} ÷ {3} = {4}：スケジュールが遅れています。', R3.ev, R3.ac, R3_CPI, R3.pv, R3_SPI),
        on: 'itsv-v3-idx', run: function (a) { a.text('itsv-v3-idx', fm('CPI {0} · SPI {1}', R3_CPI, R3_SPI)); a.show(r3Bars(a, 3, R3.price)); },
        side: ['二つの指標', '1.0未満 = コスト超過または遅延。', '0.9未満はエスカレーションの一般的な目安です。'] }),
      st3({ line: N3.at('e3'), say: fm('このままだと予測は{0} ÷ {1} ≈ <b>¥{2}M</b>で、価格¥{3}Mに対して¥{4}Mの損失です。', R3.bac, R3_CPI, R3_EAC, R3.price, -R3_LOSS),
        on: 'itsv-v3-idx', run: function (a) { a.text('itsv-v3-idx', fm('予測損失 ¥{0}M', -R3_LOSS)); a.show(r3Bars(a, 5, R3.price)); a.flash('itsv-v3-eac'); },
        side: ['完成時総コスト見積り', 'EAC = BAC ÷ CPI は、今の効率が続くと仮定します。', '早めに報告を：わかっている損失ならまだ管理できます。'] }),
      st3({ line: N3.at('h4', 'k1'), say: fm('<b>変更管理</b>：追加の依頼ごとに影響を見積もり、発注者が判断します。追加スコープ{0}人月を請求すれば、損失は¥{1}Mに減ります。', R3.cr, -R3_AFTER),
        on: R3_CR.concat(['itsv-v3-res']), w: R3_CW, run: function (a) { a.text('itsv-v3-res', fm('価格 {0} + 変更 {1} − 予測 {2} = <b>{3}</b>', '¥' + R3.price + 'M', '¥' + R3.cr + 'M', '¥' + R3_EAC + 'M', '−¥' + (-R3_AFTER) + 'M')); K.range(3).forEach(function (k) { a.later(k * 300, function () { a.send('itsv-v3-k' + k, 'itsv-v3-k' + (k + 1), '▪'); }); }); },
        side: ['変更管理', '最初の依頼が来る前に、契約で手順を合意しておきます。', '請負ではベンダーは不具合に対して契約不適合責任も負うため、品質をスピードと引き換えにできません。'] }),
      st3({ line: N3.at('h5', 'w1', 'w2'), say: '<b>早期警告</b>を毎月確認します：0.9未満の指標、増え続ける未回答の質問、テスト終盤での不具合増加、主要メンバーの離脱。',
        on: R3_CA.concat(['itsv-v3-idx', 'itsv-v3-moral']), run: function (a) { a.text('itsv-v3-idx', fm('CPIまたはSPI < {0} でエスカレーション', 0.9)); },
        side: ['早期警告', '一週間以上たった発注者への未回答の質問。', '総合テストでも週あたりの不具合件数がまだ増えている。', '残業がひと月以上増え続けている。'] })
    ]
  });

  /* ======================= 4. Modernisation, DX and AI ======================= */
  var N4 = K.notes('its-modernisation-dx', [
    ['h', '# レガシーシステム'],
    ['l1', '数十年前のもの。メインフレームやCOBOLが多い'],
    ['l2', '理解している人が少ない（ブラックボックス）'],
    ['l3', '経済産業省の2018年DXレポートが「2025年の崖」を警告'],
    ['', ''],
    ['h2', '# 運用（Run）と変革（Change）'],
    ['r1', 'IT予算の大半は古いシステムの維持に使われる'],
    ['', ''],
    ['h3', '# モダナイゼーションの選択肢'],
    ['o1', 'リホスト · そのまま新しいハードやクラウドへ移す'],
    ['o2', 'リプラットフォーム · 新基盤に合わせて小さく変更'],
    ['o3', 'リファクタ · コードを再構成'],
    ['o4', 'リビルド · 作り直す'],
    ['o5', 'リプレース · パッケージやSaaSを導入'],
    ['', ''],
    ['h4', '# DXがSIerのモデルを変える'],
    ['d1', '内製化（naiseika）：発注者が自社チームを作る'],
    ['d2', 'クラウドとマネージドサービス：月額料金'],
    ['', ''],
    ['h5', '# AIと人月モデル'],
    ['a1', 'AIアシスタントが製造とテストの工数を削減'],
    ['a2', '工数ベースの売上も一緒に減る'],
    ['a3', '→ 時間ではなく成果と価値に値付けする']
  ]);
  /* Hikari Insurance (fictional): IT budget split, % */
  var X4_RUN = 75;
  /* options: [name, cost, risk, benefit] scored 1–5 for one core system (illustrative) */
  var X4 = [['リホスト', 1, 1, 1, 'gray'], ['リプラットフォーム', 2, 2, 2, 'blue'], ['リファクタ', 3, 3, 3, 'purple'], ['リビルド', 5, 5, 5, 'red'], ['リプレース（SaaS）', 3, 3, 4, 'green']];
  /* AI effect on one feature: effort 10 → 7 person-months at ¥1,000,000 */
  var X4_AI = { before: 10, after: 7, rate: 1000000 };
  var X4_DROP = Math.round(100 * (X4_AI.before - X4_AI.after) / X4_AI.before);
  K.check(X4.length === 5 && X4_DROP === 30 && X4_RUN + (100 - X4_RUN) === 100, 'its-modernisation-dx');
  var X4_L = K.ids('itsv-v4-l', 5), X4_C = K.ids('itsv-v4-c', 5), X4_R = K.ids('itsv-v4-r', 5), X4_B = K.ids('itsv-v4-b', 5);
  var X4_ALL = X4_L.concat(X4_C, X4_R, X4_B, ['itsv-v4-leg', 'itsv-v4-mf', 'itsv-v4-run', 'itsv-v4-chg', 'itsv-v4-bl', 'itsv-v4-ai0', 'itsv-v4-ai1', 'itsv-v4-al', 'itsv-v4-side', 'itsv-v4-moral']);
  var X4_PX = 44;
  var x4Opts = function (a, n, hot) {
    var on = ['itsv-v4-leg'];
    X4.forEach(function (o, k) {
      K.width(a, 'itsv-v4-c' + k, o[1] * X4_PX); K.width(a, 'itsv-v4-r' + k, o[2] * X4_PX); K.width(a, 'itsv-v4-b' + k, o[3] * X4_PX);
      if (k < n) on = on.concat(['itsv-v4-l' + k, 'itsv-v4-c' + k, 'itsv-v4-r' + k, 'itsv-v4-b' + k]);
    });
    K.mark(a, X4_L, hot.map(function (k) { return 'itsv-v4-l' + k; }), 'itsv-v4-hot');
    return on;
  };
  var st4 = K.stepper({ all: X4_ALL, side: 'itsv-v4-side' });
  S.push({
    level: 'adv', id: 'its-modernisation-dx', title: 'ITサービスのモダナイゼーション・DX・AI', pillar: 'デジタルとAI', file: 'modernisation.md',
    tag: '古い基幹システムは<b>モダナイズ</b>が必要で、発注者は内製を望み、AIは人月で売っている工数を減らします。',
    code: N4.code,
    html:
      I('itsv-v4-mf', 20, 50, hd('基幹システム（1989年）') + li('メインフレーム · COBOL · 400万行') + li('専門家は残り3人、全員が定年間近') + li('ドキュメントは古いまま：ブラックボックス'), { w: 450, cls: 'card red hidden' }) +
      I('itsv-v4-bl', 20, 60, 'Hikari Insurance · IT予算', { w: 450, cls: 'itsv-cap hidden' }) +
      I('itsv-v4-run', 20, 90, fm('<span>運用（現状維持）</span><b>{0}%</b>', X4_RUN), { w: Math.round(4.4 * X4_RUN), h: 70, cls: 'itsv-seg itsv-seg-l gray hidden' }) +
      I('itsv-v4-chg', 20 + Math.round(4.4 * X4_RUN), 90, fm('<span>変革</span><b>{0}%</b>', 100 - X4_RUN), { w: Math.round(4.4 * (100 - X4_RUN)), h: 70, cls: 'itsv-seg itsv-seg-r green hidden' }) +
      I('itsv-v4-leg', 150, 28, '<i class="itsv-v4-k red"></i>コスト <i class="itsv-v4-k amber"></i>リスク <i class="itsv-v4-k green"></i>効果', { w: 320, cls: 'itsv-small hidden' }) +
      X4.map(function (o, k) {
        var y = 56 + k * 66;
        return I('itsv-v4-l' + k, 10, y, o[0], { w: 130, h: 56, cls: 'itsv-blab hidden' }) +
          I('itsv-v4-c' + k, 150, y, '', { w: 20, h: 16, cls: 'itsv-bar red hidden' }) +
          I('itsv-v4-r' + k, 150, y + 19, '', { w: 20, h: 16, cls: 'itsv-bar amber hidden' }) +
          I('itsv-v4-b' + k, 150, y + 38, '', { w: 20, h: 16, cls: 'itsv-bar green hidden' });
      }).join('') +
      I('itsv-v4-al', 20, 60, 'ある機能を人月で値付け', { w: 450, cls: 'itsv-cap hidden' }) +
      I('itsv-v4-ai0', 20, 100, fm('<span>AI導入前 · {0}人月</span><b>{1}</b>', X4_AI.before, yen(X4_AI.before * X4_AI.rate)), { w: 400, h: 60, cls: 'itsv-seg itsv-v4-round blue hidden' }) +
      I('itsv-v4-ai1', 20, 180, fm('<span>AI活用 · {0}人月</span><b>{1}</b>', X4_AI.after, yen(X4_AI.after * X4_AI.rate)), { w: 280, h: 60, cls: 'itsv-seg itsv-v4-round amber hidden' }) +
      I('itsv-v4-side', 490, 56, '', { w: 290, cls: 'card gray itsv-side hidden' }) +
      K.moral('itsv-v4-moral', 0, 404, 800, '時間ではなく成果を売る：発注者とビジネスモデルをモダナイズ'),
    steps: [
      st4({ line: N4.at('h', 'l1', 'l2'), say: '多くの日本企業は今も数十年前に作った基幹システムを動かしています。定年間近の少数の専門家しか分からない<b>メインフレームとCOBOL</b>です。',
        on: 'itsv-v4-mf',
        side: ['レガシーシステム', '動いてはいるが、変更のたびに時間がかかり危険。', '作った人が去ると知識も去る。'] }),
      st4({ line: N4.at('l3'), say: '2018年、経済産業省のDXレポートは<b>「2025年の崖」</b>を警告しました。2025年以降、古いシステムを刷新しなければ大きな損失が出て競争に遅れるというものです。',
        on: 'itsv-v4-mf',
        side: ['2025年の崖', 'METI = 経済産業省。', 'レポートを機に、経営陣は古いITをIT部門の問題ではなく経営リスクとして扱うようになりました。'] }),
      st4({ line: N4.at('h2', 'r1'), say: fm('Hikari Insuranceでは、IT予算の<b>{0}%</b>が既存システムの維持だけに使われ、新しいアイデアにはほとんど残りません。', X4_RUN),
        on: 'itsv-v4-bl itsv-v4-run itsv-v4-chg',
        side: ['運用と変革', '運用：オペレーション、ライセンス、修正。', '変革：新商品、データ、顧客向けアプリ。', 'モダナイズで運用コストが下がり、変革に回すお金が生まれる。'] }),
      st4({ line: N4.at('h3', 'o1', 'o2'), say: '<b>リホスト</b>や<b>リプラットフォーム</b>：システムをそのまま、または小さな変更で移します。安く安全ですが、ブラックボックスは残ります。',
        run: function (a) { a.show(x4Opts(a, 2, [0, 1])); },
        side: ['リフト＆シフト', '古いハードから素早く脱出。', 'COBOLと古い設計はそのまま。'] }),
      st4({ line: N4.at('o3', 'o4'), say: '<b>リファクタ</b>はコードを再構成し、<b>リビルド</b>は作り直します。効果は大きいものの、リビルドはコストとリスクが最も高くなります。',
        run: function (a) { a.show(x4Opts(a, 4, [2, 3])); },
        side: ['より深い変更', '旧システムが実際に何をしているか誰も説明できないと、リビルドは失敗します。', '多くはシステムを分割し、少しずつモダナイズします。'] }),
      st4({ line: N4.at('o5'), say: '標準業務（会計、人事）はパッケージやSaaSに<b>リプレース</b>し、独自コードは業務が他社と違う部分だけに残します。',
        run: function (a) { a.show(x4Opts(a, 5, [4])); },
        side: ['リプレース', 'パッケージに業務を合わせる（Fit to Standard）。逆ではありません。', 'スコアは例示です。実際の値はシステムによります。'] }),
      st4({ line: N4.at('h4', 'd1', 'd2'), say: 'DXで発注者が買うものが変わります。<b>社内チーム</b>を作り（内製化）、大型契約の代わりにコーチングやクラウドのマネージドサービスを買う企業もあります。',
        run: function (a) { a.show(x4Opts(a, 5, [])); },
        side: ['SIerの新しい役割', '共同開発：ベンダーと発注者のエンジニアがひとつのチームに。', '発注者自身のチームの育成とコーチング。', '月額料金でのクラウド運用。'] }),
      st4({ line: N4.at('h5', 'a1', 'a2'), say: fm('AIコーディングアシスタントで工数が減ります。{0}人月かかった機能が{1}人月に。人月での値付けのままだと、同じ価値なのに売上が<b>{2}%</b>減ります。', X4_AI.before, X4_AI.after, X4_DROP),
        on: 'itsv-v4-al itsv-v4-ai0 itsv-v4-ai1',
        side: ['AIと工数', 'コード、テスト、ドキュメントが速くなる。', '発注者には良いが、時間を売るビジネスには痛手。'] }),
      st4({ line: N4.at('a3'), say: 'そこでSIerは<b>成果・価値ベースの価格</b>へ移りつつあります。機能ごと、成果ごと、サービス月ごとの固定価格で、AIは提供の中で活用します。',
        on: 'itsv-v4-al itsv-v4-ai0 itsv-v4-ai1 itsv-v4-moral',
        side: ['新しい値付け', '機能やリリースごとの固定価格。', 'マネージドサービスのサブスクリプション。', '成果配分：発注者が得た利益から支払う。'] })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'its-multilayer': {
      facts: [
        ['元請け · 下請け', '発注者に向き合う元請け · その下の下請け'],
        ['多重下請け構造', 'ひとつのプロジェクトに下請けの階層がいくつも連なる構造'],
        ['偽装請負', '請負や準委任の契約で、他社の要員に指示すること'],
        ['二重派遣', '派遣労働者をさらに別の会社へ送ること。禁止'],
        ['下請法', '中小の下請けを支払遅延や不当な減額などから守る法律。2025年改正、2026年施行']
      ],
      pitfalls: [
        '質問が出ないから、下位の階層は仕様を理解したと思い込む。',
        '上位の管理者が下位のエンジニアに毎日の作業を指示する。',
        '最後の階層の価格を絞り、経験の浅いエンジニアしか残らなくなる。'
      ],
      uses: [
        '下請けの階層を最大ひとつにした協力会社モデルを設計する。',
        '回答できる人に直接届く質問管理表を用意する。',
        '協力会社への支払条件が下請法に沿っているか確認する。'
      ],
      interview: [
        { q: '多重下請けはなぜ品質を下げるのですか？', a: '引き継ぎのたびに要件がぼやけ、質問に数日かかり、品質の責任が複数の会社に分散するからです。' },
        { q: '上位の会社が下位のエンジニアを直接管理すると、どんな法的リスクがありますか？', a: '偽装請負です。労働者への指示は、正式な派遣契約のもとでしか認められません。' }
      ]
    },
    'its-offshore': {
      facts: [
        ['オフショア', '海外のチームによる開発。通常は単価が低い'],
        ['ニアショア', '同じ国の地方都市など、近くの安い地域からの開発'],
        ['ブリッジSE', 'チーム間で仕様・質問・レビューを橋渡しするバイリンガルのエンジニア'],
        ['ブレンド単価', 'オンショアとオフショアを混ぜたチームの平均単価'],
        ['時差', '東京 UTC+9、マニラ UTC+8、ハノイ UTC+7、ベンガルール UTC+5:30']
      ],
      pitfalls: [
        '月額単価だけを比べ、ブリッジ・翻訳・手戻りを無視する。',
        '不明確・変化の速い作業をオフショアに出す。',
        'ブリッジSEひとりに頼りきり、単一障害点になる。'
      ],
      uses: [
        '仕様が明確なシステムの製造・単体テストをオフショアで。',
        'オフショアでのテスト実行と保守チケット対応。',
        '設計支援のための国内地方都市のニアショア拠点。'
      ],
      interview: [
        { q: 'オフショア単価は60%安いのに、実際の削減額がずっと小さくなりがちなのはなぜですか？', a: 'ブリッジSE、翻訳、誤解による手戻り、出張がコストを増やすからです。レッスンでは削減率が60%から40%に下がりました。' },
        { q: 'どの工程をオンショアに残しますか？', a: '要件定義と基本設計、そして発注者の判断が毎日必要な作業です。明確で安定した作業をオフショアに出します。' }
      ]
    },
    'its-project-risk': {
      facts: [
        ['PV · EV · AC', '計画価値 · アーンドバリュー（完了作業の予算コスト）· 実コスト'],
        ['CPI · SPI', 'コスト効率指数 EV ÷ AC · スケジュール効率指数 EV ÷ PV。1.0未満 = コスト超過または遅延'],
        ['EAC', '完成時総コスト見積り。簡単な式は BAC ÷ CPI'],
        ['変更管理', '変更管理：要求、影響分析、承認、再計画と再見積り'],
        ['炎上 · 赤字プロジェクト', '「燃えている」プロジェクト · 損失を出すプロジェクト']
      ],
      pitfalls: [
        '終わった作業ではなく、使った工数で進捗を測る。',
        '予測損失をプロジェクトの最後まで隠す。',
        '変更要求なしに「関係のため」追加依頼をこなす。'
      ],
      uses: [
        'ステアリングコミッティへの毎月のEVM報告。',
        '契約締結時に合意した変更要求の条項と書式。',
        'エスカレーションのルール：CPIまたはSPIが0.9未満でリカバリーレビュー。'
      ],
      interview: [
        { q: 'EVは¥16M、ACは¥22M、PVは¥20M。ステアリングコミッティに何と伝えますか？', a: 'CPI 0.73、SPI 0.8：コスト超過で遅延しています。この効率のままでは¥40Mの予算が約¥55Mになるため、今すぐリカバリー計画が必要です。' },
        { q: '固定価格のプロジェクトでスコープクリープをどう防ぎますか？', a: '文書化したベースライン、契約に盛り込んだ変更管理の手順、作業開始前のすべての依頼に対する影響見積りです。' }
      ]
    },
    'its-modernisation-dx': {
      facts: [
        ['2025年の崖', '経済産業省の2018年DXレポートが警告した「2025年の崖」'],
        ['リホスト · リプラットフォーム', 'システムをそのまま、または小さな変更で新しい基盤やクラウドへ移す'],
        ['リファクタ · リビルド · リプレース', 'コードを再構成 · 作り直す · パッケージやSaaSを導入'],
        ['内製化', 'システム開発を社内に取り込むこと'],
        ['成果報酬型の価格', '工数ではなく成果・機能・サービスレベルで値付けすること']
      ],
      pitfalls: [
        '旧システムの動きを誰も知らないままの一括リビルド。',
        'SaaSパッケージをカスタマイズしすぎて、旧システムと同じくらい変更しにくくする。',
        'AIで工数を減らしながら、人月で売り続ける。'
      ],
      uses: [
        'モダナイゼーションのロードマップ：基幹を分割し、少しずつ移行する。',
        '発注者のチームを育てる共同開発契約。',
        'AI活用の開発を含めたリリース単位の固定料金。'
      ],
      interview: [
        { q: '安定したCOBOLのバッチシステムなら、どのモダナイゼーション方法を選びますか？', a: 'まずリホストやリプラットフォームでコストとリスクを下げ、よく変わる部分をリファクタすることが多いです。システムによります。' },
        { q: 'AIはなぜ人月ビジネスモデルの脅威なのですか？', a: '同じ作業に必要な人月が減れば、発注者が得る価値は同じでも工数ベースの売上は減ります。価格を成果ベースに移す必要があります。' }
      ]
    }
  });
})();
