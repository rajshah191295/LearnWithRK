/* Shipping & Ports track: Real-world lessons (level 'pro'): Japan's ports and market, a client project that
 * cuts truck queues at a terminal gate, and a night-shift berth incident.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared shp-) + realworld.css (shp4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="shp-li' + (c ? ' shp-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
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
    var id = function (k) { return 'shp4-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral shp-moral hidden' }); },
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

  /* ======================= 1. Japan's ports and shipping market ======================= */
  var N1 = notes('sp-japan-market', [
    ['h', '# 日本の主なコンテナ港'],
    ['five', '東京、横浜、名古屋、大阪、神戸が大半のコンテナを扱う'],
    ['strat', '2010年: 京浜と阪神が国際コンテナ戦略港湾に'],
    ['hub', '多くの地方港は釜山などアジアのハブへコンテナを運ぶ'],
    ['b1', ''],
    ['h2', '# 誰が何をするか'],
    ['mlit', '国土交通省が国の港湾政策を決める'],
    ['mgr', '港湾管理者: 多くは都道府県か市'],
    ['op', 'ターミナルオペレーターと港湾運営会社がターミナルを運営'],
    ['one', 'ONE: 日本郵船、商船三井、川崎汽船のコンテナ船事業の統合'],
    ['b2', ''],
    ['h3', '# 圧力と道具'],
    ['truck', '2024年4月から: トラック運転手の残業は年960時間が上限'],
    ['dig', 'NACCSで通関・港湾の手続き、サイバーポートで物流データ'],
    ['words', '仕事で耳にする言葉: 港湾管理者、船社、海貨業者、通関業者']
  ]);
  /* schematic map positions (not to scale) */
  var M_PORT = [['東京', 590, 186, 'blue'], ['横浜', 566, 222, 'blue'], ['名古屋', 452, 240, 'green'], ['大阪', 360, 236, 'purple'], ['神戸', 326, 258, 'purple']];
  var M_REG = [['新潟', 520, 120], ['仙台', 650, 120], ['博多', 212, 270]];
  var M_BUSAN = [130, 236];
  /* truck driver hours (example): 3 port trips a day, waiting 50 minutes each, 20 working days */
  var T_TRIPS = 3, T_WAIT = 50, T_DAYS = 20, T_CAP = 960;
  var T_MONTH = T_TRIPS * T_WAIT * T_DAYS / 60, T_OT = T_CAP / 12, T_SHARE = Math.round(100 * T_MONTH / T_OT);
  if (T_MONTH !== 50 || T_OT !== 80 || T_SHARE !== 63) throw new Error('sp-japan-market: data drifted');
  var k1 = kit('m');
  var mPorts = M_PORT.map(function (p, k) { return 'pd' + k + ' pl' + k; }).join(' ');
  var mReg = M_REG.map(function (p, k) { return 'rd' + k + ' rl' + k; }).join(' ');
  var mBase = 'coast kyu note side';
  var mSide = function (a, h, rows, tone) { k1.tone(a, 'side', tone || 'gray'); a.text(k1.id('side'), hd(h) + rows.map(function (r) { return li(r); }).join('')); };
  var ORG = [['mlit', '国土交通省', '国の港湾政策、重要港湾への予算', 'blue'], ['mgr', '港湾管理者', '多くは都道府県か市: 計画し、つくり、貸す', 'purple'],
    ['opr', 'ターミナルオペレーター · 港湾運営会社', 'クレーン、ヤード、ゲートを運営', 'green'], ['usr', '船社 · フォワーダー · トラック業者', '毎日港を使う', 'amber']];
  var orgAll = ORG.map(function (o) { return 'o' + o[0]; }).join(' ');
  var oneAll = 'nyk mol kl onebox par';
  var WORDS = [['港湾管理者', '港湾を管理する自治体など'], ['船社', '船会社'], ['海貨業者', '港での貨物の手配・取扱業者'], ['通関業者', '許可を受けた通関の代行業者'],
    ['本船', '外航の本船そのもの'], ['ドレージ', 'コンテナのトラック輸送'], ['バンニング', 'コンテナに荷を詰めること'], ['デバンニング', 'コンテナから荷を出すこと']];
  var wAll = WORDS.map(function (w, k) { return 'w' + k; }).join(' ') + ' wh';
  S.push({
    level: 'pro', id: 'sp-japan-market', title: '日本の港と海運市場', pillar: '日本', file: 'japan-market.md',
    tag: '5つの大きな港、2つの戦略港湾、地方の港湾管理者、そして<b>トラックの労働時間</b>の逼迫。',
    code: N1.code,
    html: svg(k1.wire('coast', 'M 236 286 C 300 270 380 262 470 252 C 540 244 600 222 630 168 C 650 132 668 92 690 50', { cls: 'shp-wl shp-thick', marker: 'none' }) +
        k1.wire('kyu', 'M 186 300 C 200 278 214 266 236 262', { cls: 'shp-wl shp-thick', marker: 'none' }) +
        M_REG.map(function (r, k) { return k1.wire('f' + k, 'M ' + r[1] + ' ' + r[2] + ' Q ' + Math.round((r[1] + M_BUSAN[0]) / 2) + ' ' + (Math.min(r[2], M_BUSAN[1]) - 70) + ' ' + (M_BUSAN[0] + 8) + ' ' + (M_BUSAN[1] - 6), { cls: 'shp-wa' }); }).join('') +
        k1.wire('fo', 'M ' + M_BUSAN[0] + ' ' + (M_BUSAN[1] + 14) + ' L ' + M_BUSAN[0] + ' 380', { cls: 'shp-wb shp-thick' })) +
      k1.box('note', 20, 20, '模式図 · 縮尺は不正確', { w: 240, cls: 'shp-ax' }) +
      k1.box('zk', 500, 136, '<b>京浜</b>', { w: 150, h: 112, cls: 'shp-zone blue' }) +
      k1.box('zh', 290, 178, '<b>阪神</b>', { w: 110, h: 112, cls: 'shp-zone purple' }) +
      M_PORT.map(function (p, k) {
        return k1.box('pd' + k, p[1] - 8, p[2] - 8, '', { w: 16, h: 16, cls: 'shp-dot ' + p[3] + ' shp-on' }) +
          k1.box('pl' + k, p[1] + (k === 4 ? -86 : 12), p[2] + (k === 4 ? 6 : -10), p[0], { w: 78, cls: 'shp1-port' });
      }).join('') +
      M_REG.map(function (r, k) {
        return k1.box('rd' + k, r[1] - 6, r[2] - 6, '', { w: 12, h: 12, cls: 'shp-dot gray' }) +
          k1.box('rl' + k, r[1] - 36, r[2] - 30, r[0], { w: 72, cls: 'shp1-port' });
      }).join('') +
      k1.box('busan', M_BUSAN[0] - 50, M_BUSAN[1] - 6, '<b>釜山ハブ</b>', { w: 100, h: 26, cls: 'shp-tag amber' }) +
      k1.box('deep', 50, 384, '大型船で米州、欧州へ', { w: 170, cls: 'shp-cap shp-c' }) +
      k1.box('side', 520, 296, '', { w: 260, cls: 'card gray shp-card' }) +
      /* organisation */
      ORG.map(function (o, k) { return k1.box('o' + o[0], 60 + k * 26, 40 + k * 78, '<b>' + o[1] + '</b><small>' + o[2] + '</small>', { w: 420, h: 62, cls: 'shp-node ' + o[3] }); }).join('') +
      k1.box('onote', 560, 50, hd('実際には') + li('港湾管理者は岸壁を持ち拡張を計画します。大家のような役です。') + li('京浜と阪神では、港湾運営会社が戦略港湾のコンテナターミナルを運営します。'), { w: 220, cls: 'card gray shp-card' }) +
      /* ONE */
      [['nyk', '日本郵船'], ['mol', '商船三井'], ['kl', '川崎汽船']].map(function (c, k) { return k1.box(c[0], 60 + k * 240, 50, '<b>' + c[1] + '</b><small>コンテナ事業</small>', { w: 200, h: 58, cls: 'shp-node gray' }); }).join('') +
      k1.box('onebox', 260, 170, '<b>ONE · Ocean Network Express</b><small>2018年4月からの1つのコンテナ船社</small>', { w: 280, h: 66, cls: 'shp-node purple shp-on' }) +
      k1.box('par', 60, 270, li('親会社3社はそれ以外の船（ばら積み船、自動車運搬船、LNG船）を持ち続けています。日本は今も大きな船主国です。'), { w: 680, cls: 'shp-card' }) +
      /* trucks */
      k1.box('th', 20, 30, hd('ドレージ運転手の1か月（例）') + fld('1日の港往復', T_TRIPS) + fld('1往復の待ち', T_WAIT + ' 分') + fld('勤務日数', T_DAYS) + fld('1か月の待ち', T_MONTH + ' h'), { w: 360, cls: 'card amber shp-card' }) +
      k1.box('tcap', 410, 30, hd('2024年4月からの残業上限') + fld('年間', T_CAP + ' h') + fld('月平均', T_OT + ' h') + li('ゲートで失う時間は、運転できない時間です。'), { w: 370, cls: 'card red shp-card' }) +
      k1.box('tl0', 20, 260, '残業枠', { w: 140, h: 32, cls: 'shp-blab' }) +
      k1.box('tb0', 170, 260, '<span>' + T_OT + ' h</span>', { w: T_OT * 7, h: 32, cls: 'shp-bar shp-out gray' }) +
      k1.box('tb1', 170, 260, '<span>' + T_MONTH + ' h 待ち</span>', { w: T_MONTH * 7, h: 32, cls: 'shp-bar red' }) +
      k1.box('tres', 170, 306, 'ゲートでの待ちが月の残業枠の <b>' + T_SHARE + '%</b> を使っています', { w: 560, cls: 'shp-tag red' }) +
      /* digital */
      k1.box('dn', 60, 60, '<b>NACCS</b><small>通関・港湾・貨物の手続きをオンラインで</small>', { w: 300, h: 70, cls: 'shp-node red' }) +
      k1.box('dc', 440, 60, '<b>サイバーポート</b><small>物流データを共有する国土交通省の基盤</small>', { w: 300, h: 70, cls: 'shp-node blue' }) +
      k1.box('dt', 60, 170, hd('プロジェクトにとっての意味') + li('輸入許可が電子的にターミナルへ届く: 紙を追いかけなくてよい。') + li('データ共有で、フォワーダー、船社、トラック業者の間の電話と再入力が減る。') + li('新しいシステムはこれらにつなぐもので、置き換えるものではない。'), { w: 680, cls: 'card gray shp-card' }) +
      /* words */
      k1.box('wh', 20, 26, '港のプロジェクトで耳にする日本語', { w: 760, cls: 'shp-cap' }) +
      WORDS.map(function (w, k) { return k1.box('w' + k, 20 + (k % 2) * 390, 60 + Math.floor(k / 2) * 72, '<b class="shp4-jp">' + w[0] + '</b><small>' + w[1] + '</small>', { w: 370, h: 60, cls: 'shp-node ' + ['blue', 'purple', 'green', 'red'][Math.floor(k / 2)] }); }).join('') +
      k1.moral('日本では港湾管理者、海貨業者、運転手の労働時間を知る'),
    steps: [
      { line: N1.at('h', 'five'), say: '日本のコンテナ貨物の大半は5つの港を通ります: <b>東京</b>、<b>横浜</b>、<b>名古屋</b>、<b>大阪</b>、<b>神戸</b>。', run: function (a) {
        k1.paint(a, mBase + ' ' + mPorts); k1.wires(a, 'coast kyu');
        mSide(a, '主な5港', ['東京湾: 東京、横浜', '伊勢湾: 名古屋', '大阪湾: 大阪、神戸']);
      }, wait: 4000 },
      { line: N1.at('strat'), say: '2010年、政府は<b>京浜</b>（東京湾）と<b>阪神</b>（大阪湾）を国際コンテナ戦略港湾に選び、投資を集中させました。', run: function (a) {
        k1.paint(a, mBase + ' ' + mPorts + ' zk zh'); k1.wires(a, 'coast kyu');
        mSide(a, '戦略港湾', ['京浜: 東京、横浜、川崎', '阪神: 大阪、神戸', '目標: 大型の基幹航路の寄港を保つ'], 'blue');
      }, wait: 4400 },
      { line: N1.at('hub'), say: '多くの地方港は小さな<b>フィーダー</b>船でコンテナを<b>釜山</b>などアジアのハブへ運び、そこで大きな外航船に積み替えます。', run: function (a) {
        k1.paint(a, mBase + ' ' + mPorts + ' ' + mReg + ' zk zh busan deep'); k1.wires(a, 'coast kyu f0 f1 f2 fo');
        mSide(a, 'ハブとフィーダー', ['地方港 → フィーダー → 釜山', '釜山 → 外航の基幹航路船', '政策はこの貨物を取り戻すことを目指す'], 'amber');
      }, wait: 4400 },
      { line: N1.at('h2', 'mlit', 'mgr', 'op'), say: '役割分担: <b>国土交通省</b>が政策を決め、多くは都道府県か市である<b>港湾管理者</b>が計画して貸し出し、<b>オペレーター</b>がターミナルを運営します。', run: function (a) {
        k1.paint(a, orgAll + ' onote'); k1.wires(a, '');
      }, wait: 4600 },
      { line: N1.at('one'), say: '日本の大手3社、<b>日本郵船</b>、<b>商船三井</b>、<b>川崎汽船</b>はコンテナ事業を<b>ONE</b>に統合し、ONEは2018年4月にサービスを始めました。', run: function (a) {
        k1.paint(a, oneAll); k1.wires(a, '');
        ['nyk', 'mol', 'kl'].forEach(function (c, k) { a.later(300 * k, function () { a.send(k1.id(c), k1.id('onebox'), 'コンテナ'); }); });
      }, wait: 4400 },
      { line: N1.at('h3', 'truck'), say: '2024年4月から、トラック運転手の残業は年 <b>' + T_CAP + ' 時間</b>が上限です。港のゲートでの待ちは、貴重な運転時間を削ります。', run: function (a) {
        k1.paint(a, 'th tcap tl0 tb0'); k1.wires(a, '');
      }, wait: 4400 },
      { line: N1.at('truck'), say: 'この例では運転手はゲートで月 <b>' + T_MONTH + ' 時間</b>待ちます: 平均的な1か月の残業枠の <b>' + T_SHARE + '%</b> です。', run: function (a) {
        k1.paint(a, 'th tcap tl0 tb0 tb1 tres'); k1.wires(a, '');
      }, wait: 4400 },
      { line: N1.at('dig'), say: '<b>NACCS</b>は通関・港湾の手続きをオンラインで扱い、国土交通省の<b>サイバーポート</b>は物流データを共有します。新しいシステムはこれらにつなぎます。', run: function (a) {
        k1.paint(a, 'dn dc dt'); k1.wires(a, '');
      }, wait: 4400 },
      { line: N1.at('words'), say: 'そして日本の顧客が使う言葉を覚えましょう: <b>港湾管理者</b>、<b>船社</b>、<b>海貨業者</b>、<b>通関業者</b>など。', run: function (a) {
        k1.paint(a, wAll + ' moral'); k1.wires(a, '');
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Client case: cutting truck queues ======================= */
  var N2 = notes('sp-gate-project', [
    ['h', '# 依頼内容'],
    ['ask', 'Minato Container Terminal: 毎朝トラックが何時間も並ぶ'],
    ['goal', '目標: 6か月以内に平均ターンタイム60分未満'],
    ['b1', ''],
    ['h2', '# 調査'],
    ['arr', 'ゲートのデータ: 1日600台。朝の3時間が能力超過'],
    ['queue', '待ち列 = 前の時間の待ち列 + 到着 − 能力'],
    ['why', '原因: ヤードが8時に開く、輸出カットオフ、フリータイムの終わり'],
    ['b2', ''],
    ['h3', '# 選択肢と設計'],
    ['opt', 'レーン増設、時間延長、またはトラック予約'],
    ['tas', '予約枠: 1時間に予約60 + 予約なし10'],
    ['b3', ''],
    ['h4', '# 試験導入と結果'],
    ['pilot', 'トラック会社3社で試し、その後全社へ'],
    ['res', 'ターンタイム 95 → 55分、ピークの待ち列 85 → 0台']
  ]);
  var Q_H0 = 7, Q_CAP = 70;
  var Q_BEFORE = [20, 90, 110, 95, 60, 40, 45, 50, 40, 30, 20];
  var Q_AFTER = [50, 65, 65, 65, 60, 55, 55, 55, 50, 45, 35];
  var qQueue = function (arr) { var q = 0; return arr.map(function (v) { q = Math.max(0, q + v - Q_CAP); return q; }); };
  var Q_QB = qQueue(Q_BEFORE), Q_QA = qQueue(Q_AFTER);
  var Q_PEAK = Math.max.apply(null, Q_QB), Q_OVER = Q_BEFORE.filter(function (v) { return v > Q_CAP; }).length;
  var Q_TT0 = 95, Q_TT1 = 55, Q_SLOT = 60, Q_WALK = 10;
  if (sum(Q_BEFORE) !== 600 || sum(Q_AFTER) !== 600 || Q_PEAK !== 85 || Q_OVER !== 3 || Math.max.apply(null, Q_QA) !== 0 || Q_SLOT + Q_WALK !== Q_CAP) throw new Error('sp-gate-project: data drifted');
  var k2 = kit('g');
  var B_X0 = 90, B_DX = 60, B_W = 46, B_BASE = 330, B_PY = 2;
  var qBars = Q_BEFORE.map(function (v, k) { return 'b' + k; }).join(' ');
  var qAx = Q_BEFORE.map(function (v, k) { return 'x' + k; }).join(' ') + ' capl capt bt';
  var qSet = function (a, arr, mark) {
    arr.forEach(function (v, k) {
      a.css(k2.id('b' + k), 'height', (v * B_PY) + 'px'); a.css(k2.id('b' + k), 'top', (B_BASE - v * B_PY) + 'px');
      a.text(k2.id('b' + k), '<span>' + v + '</span>');
      k2.tone(a, 'b' + k, mark && v > Q_CAP ? 'red' : 'blue');
    });
  };
  var qPath = function (q) { return 'M ' + q.map(function (v, k) { return (B_X0 + k * B_DX + B_W / 2) + ' ' + (B_BASE - v * B_PY); }).join(' L '); };
  var OPT = [['ゲートレーン増設', '高い（工事）', '12か月以上', '能力は増えるがピークは残る', 'gray'], ['ゲート時間の延長', '中程度（人件費）', '1か月', 'トラックはやはり8時に来る', 'gray'], ['トラック予約', '安い（ソフトウェア）', '4か月', '到着を分散', 'green']];
  var RES = [['平均ターンタイム', Q_TT0 + ' 分', Q_TT1 + ' 分'], ['ピークの待ち列', Q_PEAK + ' 台', '0台'], ['能力超過の時間', Q_OVER, '0'], ['枠の利用率', '–', '92%'], ['無断キャンセル', '–', '6%']];
  S.push({
    level: 'pro', id: 'sp-gate-project', title: '顧客事例: ゲートのトラック待ちを減らす', pillar: '顧客プロジェクト', file: 'gate-project.md',
    tag: '朝の待ち列を直すには、ゲートを増やすより<b>トラックが来る時間を変える</b>方がよいことが多いのです。',
    code: N2.code,
    html: svg(k2.wire('cap', 'M ' + (B_X0 - 10) + ' ' + (B_BASE - Q_CAP * B_PY) + ' L ' + (B_X0 + 11 * B_DX) + ' ' + (B_BASE - Q_CAP * B_PY), { cls: 'shp-wa shp-thick', marker: 'none' }) +
        k2.wire('qb', qPath(Q_QB), { cls: 'shp-wr shp-thick', marker: 'none' })) +
      k2.box('brief', 20, 24, hd('顧客の依頼 · Minato Container Terminal（架空）') +
        fld('問題', '平日の朝、トラックが2〜3時間並ぶ') + fld('なぜ今', '運転手の残業上限。トラック業者が港の仕事を断ると言い出している') +
        fld('目標', '6か月で平均ターンタイム60分未満') + fld('スポンサー', 'ターミナルの総支配人'), { w: 520, cls: 'card blue shp-card' }) +
      k2.box('team', 570, 24, hd('チーム') + li('プロジェクトリーダー（あなた）') + li('ゲートとヤードの監督者') + li('TOSベンダー') + li('トラック会社2社'), { w: 210, cls: 'card gray shp-card' }) +
      Q_BEFORE.map(function (v, k) {
        return k2.box('b' + k, B_X0 + k * B_DX, B_BASE - v * B_PY, '<span>' + v + '</span>', { w: B_W, h: v * B_PY, cls: 'shp-bar shp4-vbar blue' }) +
          k2.box('x' + k, B_X0 + k * B_DX - 4, B_BASE + 6, (Q_H0 + k) + ':00', { w: B_W + 8, cls: 'shp-ax shp-c' });
      }).join('') +
      k2.box('bt', 20, 24, '1時間あたりの到着トラック · 平日平均', { w: 500, cls: 'shp-cap' }) +
      k2.box('capl', B_X0 + 11 * B_DX - 200, B_BASE - Q_CAP * B_PY - 26, 'ゲート能力 ' + Q_CAP + ' / h', { w: 200, cls: 'shp-cap shp-r' }) +
      k2.box('capt', 520, 24, Q_OVER + ' 時間が能力超過', { w: 260, cls: 'shp-tag red' }) +
      k2.box('qpk', 300, 24, '待ち列のピークは <b>' + Q_PEAK + ' 台</b>、時刻 ' + (Q_H0 + Q_QB.indexOf(Q_PEAK)) + ':00', { w: 300, cls: 'shp-tag red' }) +
      k2.box('qf', 610, 24, 'q = q + in − ' + Q_CAP, { w: 170, cls: 'shp-tag gray' }) +
      /* causes */
      [['ヤードは8:00に開く', '夜通し待った全員が一度に来る'], ['輸出カットオフ', '本船向けのコンテナは締切までに搬入が必要'], ['フリータイムの終わり', '輸入者が保管料を避けようと殺到']].map(function (c, k) {
        return k2.box('c' + k, 20 + k * 260, 40, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 240, h: 84, cls: 'shp-node red' });
      }).join('') +
      k2.box('cn', 20, 150, hd('聞き取りで分かったこと') + li('運転手は「念のため」早く来るので、全員の待ちが悪化する。') + li('ゲート自体は遅くない。問題は<b>到着のパターン</b>。'), { w: 760, cls: 'card gray shp-card' }) +
      /* options */
      k2.box('opt', 20, 30, hd('選択肢') + '<table class="shp-tbl"><tr><th>選択肢</th><th>費用</th><th>期間</th><th>効果</th></tr>' +
        OPT.map(function (o) { return '<tr' + (o[4] === 'green' ? ' class="shp-ok"' : '') + '><td>' + o[0] + '</td><td>' + o[1] + '</td><td>' + o[2] + '</td><td>' + o[3] + '</td></tr>'; }).join('') + '</table>', { w: 760, cls: 'card gray shp-card' }) +
      k2.box('pick', 140, 240, '推奨: <b>トラック予約</b>。安く、すぐ試せる', { w: 520, cls: 'shp-tag green' }) +
      /* slot design */
      k2.box('sl', 20, 30, 'ゲート1時間: 能力 ' + Q_CAP + ' 台', { w: 760, cls: 'shp-cap' }) +
      k2.box('sgrid', 20, 60, (function () { var s = ''; for (var k = 0; k < Q_CAP; k++) s += '<i class="' + (k < Q_SLOT ? 'shp4-bk' : 'shp4-wk') + '"></i>'; return s; })(), { w: 420, cls: 'shp4-grid' }) +
      k2.box('srule', 470, 60, hd('ルール') + li('<b>' + Q_SLOT + '</b> 枠は事前予約、<b>' + Q_WALK + '</b> 枠は予約なし用') + li('30分の時間帯内に到着') + li('無断キャンセルを繰り返すと予約できなくなる') + li('予約は港湾コミュニティシステムから'), { w: 310, cls: 'card green shp-card' }) +
      k2.box('sleg', 20, 250, '<span class="chip green">予約</span> <span class="chip amber">予約なし</span>', { w: 420, cls: 'shp-cap' }) +
      /* results */
      k2.box('pres', 20, 30, hd('3か月後の試験導入の結果') + '<table class="shp-tbl"><tr><th>KPI</th><th class="shp-n">前</th><th class="shp-n">後</th></tr>' +
        RES.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="shp-n">' + r[1] + '</td><td class="shp-n">' + r[2] + '</td></tr>'; }).join('') + '</table>', { w: 470, cls: 'card green shp-card' }) +
      k2.box('plearn', 520, 30, hd('教訓') + li('初日からトラック業者を巻き込む') + li('試験グループから始める') + li('KPIを毎週公開する'), { w: 260, cls: 'card gray shp-card' }) +
      k2.moral('能力を買う前に到着のパターンを直す'),
    steps: [
      { line: N2.at('h', 'ask', 'goal'), say: '顧客は<b>Minato Container Terminal</b>です。毎朝トラックが何時間も並び、新しい労働時間の上限で、トラック業者は我慢の限界に来ています。', run: function (a) {
        k2.paint(a, 'brief team'); k2.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('h2', 'arr'), say: '調査はデータから始まります。ゲートカメラの記録では1日 ' + sum(Q_BEFORE) + ' 台。そして朝の <b>' + Q_OVER + ' 時間</b>がゲート能力の1時間 ' + Q_CAP + ' 台を超えています。', run: function (a) {
        k2.paint(a, qBars + ' ' + qAx); k2.wires(a, 'cap'); qSet(a, Q_BEFORE, true);
      }, wait: 4400 },
      { line: N2.at('queue'), say: '待ち列は毎時、到着 − 能力 だけ増えます。ピークは <b>' + Q_PEAK + ' 台</b>で、解消は午後までかかります。', run: function (a) {
        k2.paint(a, qBars + ' x0 x1 x2 x3 x4 x5 x6 x7 x8 x9 x10 capl qpk qf'); k2.wires(a, 'cap qb'); qSet(a, Q_BEFORE, false);
      }, wait: 4400 },
      { line: N2.at('why'), say: '聞き取りでピークの理由が分かります。ヤードは8時に開き、本船には<b>カットオフ</b>があり、輸入者は<b>フリータイム</b>が切れる前に殺到します。', run: function (a) {
        k2.paint(a, 'c0 c1 c2 cn'); k2.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('h3', 'opt'), say: '選択肢は3つ。レーン増設は遅く高い。時間延長では8:00の殺到は動きません。<b>トラック予約</b>は安く、すぐ試せます。', run: function (a) {
        k2.paint(a, 'opt pick'); k2.wires(a, '');
      }, wait: 4600 },
      { line: N2.at('tas'), say: '設計: 毎時 <b>' + Q_SLOT + ' の予約枠</b>と <b>' + Q_WALK + ' の予約なし枠</b>を設け、到着が能力を大きく超えないようにします。', run: function (a) {
        k2.paint(a, 'sl sgrid srule sleg'); k2.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('h4', 'pilot'), say: 'まずトラック会社3社で試験導入し、その後全社へ。同じ ' + sum(Q_AFTER) + ' 台が<b>1日に分散</b>し、どの時間帯も能力を超えません。', run: function (a) {
        k2.paint(a, qBars + ' ' + qAx); k2.wires(a, 'cap');
        qSet(a, Q_BEFORE, true); a.later(600, function () { qSet(a, Q_AFTER, true); });
        a.text(k2.id('capt'), '能力超過 0 時間'); k2.tone(a, 'capt', 'green');
      }, wait: 4600 },
      { line: N2.at('res'), say: '結果: ターンタイムは <b>' + Q_TT0 + ' 分から ' + Q_TT1 + ' 分</b>に短縮し、60分の目標をクリアしました。朝の待ち列は消えました。', run: function (a) {
        k2.paint(a, 'pres plearn'); k2.wires(a, '');
      }, wait: 4400 },
      { line: N2.at('res'), say: 'どの港のプロジェクトにも通じる教訓: まず測り、本当の原因を見つけ、建てる前に<b>安い解決策を試す</b>。', run: function (a) {
        k2.paint(a, 'pres plearn moral'); k2.wires(a, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Incident: a late ship and a broken crane ======================= */
  var N3 = notes('sp-berth-incident', [
    ['h', '# 火曜 02:00、Minato Container Terminal'],
    ['late', 'A船（Kumo Line、2,400回）は06:00着に。16時間の遅れ'],
    ['win', 'B船（Nami Line、1,800回）が08:00のバース枠を確保'],
    ['crane', 'クレーンQC3が停止: 唯一空いているバースで4基中3基'],
    ['b1', ''],
    ['h2', '# 選択肢'],
    ['o1', '1 Bを先に3基で。Aは待つ'],
    ['o2', '2 Aを先に。Bは枠を失う'],
    ['o3', '3 Bを先に、14:00までにQC3を修理し、その後4基で'],
    ['b2', ''],
    ['h3', '# 決めて伝える'],
    ['pick', '3を選ぶ: 待ちが最少、枠は維持、修理費は見合う'],
    ['tell', '両船社、トラック業者、ヤードチームに今すぐ伝える'],
    ['b3', ''],
    ['h4', '# インシデントの後'],
    ['pm', 'ブレームレスなレビュー: 予備部品、クレーン監視、早めの警報']
  ]);
  var Z_RATE = 30, Z_A = 2400, Z_B = 1800, Z_AT = 6, Z_BT = 8, Z_FIX = 14, Z_REPAIR = 2.4, Z_HOUR = 1.0;
  var zDur = function (moves, cranes) { return moves / (cranes * Z_RATE); };
  /* each plan: [[ship, arrive, start, end]] and repair cost (¥ million) */
  var Z_B3a = (Z_FIX - Z_BT) * 3 * Z_RATE, Z_B3end = Z_FIX + zDur(Z_B - Z_B3a, 4);
  var Z_PLAN = [
    { b: [Z_BT, Z_BT, Z_BT + zDur(Z_B, 3)], a: [Z_AT, Z_BT + zDur(Z_B, 3), Z_BT + zDur(Z_B, 3) + zDur(Z_A, 3)], fix: 0 },
    { a: [Z_AT, Z_AT, Z_AT + zDur(Z_A, 3)], b: [Z_BT, Z_AT + zDur(Z_A, 3), Z_AT + zDur(Z_A, 3) + zDur(Z_B, 3)], fix: 0 },
    { b: [Z_BT, Z_BT, Z_B3end], a: [Z_AT, Z_B3end, Z_B3end + zDur(Z_A, 4)], fix: Z_REPAIR }
  ];
  var r1 = function (n) { return Math.round(n * 10) / 10; };
  Z_PLAN.forEach(function (p) { p.wait = r1((p.a[1] - p.a[0]) + (p.b[1] - p.b[0])); p.cost = r1(p.wait * Z_HOUR + p.fix); p.done = r1(Math.max(p.a[2], p.b[2])); });
  if (Z_PLAN[0].wait !== 22 || Z_PLAN[1].wait !== 24.7 || Z_PLAN[2].wait !== 18.5 || Z_PLAN[2].cost !== 20.9 || Z_PLAN[2].done !== 44.5 || Z_PLAN[0].done !== 54.7) throw new Error('sp-berth-incident: data drifted');
  var k3 = kit('z');
  var G_X0 = 130, G_PX = 620 / 60;
  var gx = function (h) { return Math.round(G_X0 + h * G_PX); };
  var G_TICK = [[0, '火 00'], [12, '火 12'], [24, '水 00'], [36, '水 12'], [48, '木 00'], [60, '木 12']];
  var gAll = 'ga gb gtl ' + G_TICK.map(function (t, k) { return 'gt' + k; }).join(' ');
  var hh = function (h) { var d = ['火', '水', '木'][Math.floor(h / 24)], m = Math.round((h % 24) * 60); return d + ' ' + (Math.floor(m / 60) < 10 ? '0' : '') + Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + (m % 60); };
  var gSeg = function (a, k, s, e, y) { a.move(k3.id(k), gx(s), y); a.css(k3.id(k), 'width', Math.max(2, gx(e) - gx(s)) + 'px'); };
  var gPlan = function (a, n) {
    var p = Z_PLAN[n];
    gSeg(a, 'aw', p.a[0], p.a[1], 90); gSeg(a, 'ak', p.a[1], p.a[2], 90);
    gSeg(a, 'bw', p.b[0], Math.max(p.b[1], p.b[0] + 0.01), 170); gSeg(a, 'bk', p.b[1], p.b[2], 170);
    a.text(k3.id('ak'), '<span>' + r1(p.a[2] - p.a[1]) + ' h</span>'); a.text(k3.id('bk'), '<span>' + r1(p.b[2] - p.b[1]) + ' h</span>');
    a.text(k3.id('gsum'), '案 ' + (n + 1) + ': 船の待ち合計 <b>' + p.wait + ' h</b> · バース解放 ' + hh(p.done) + (p.fix ? ' · 修理 ¥' + p.fix + 'M' : ''));
    return 'aw ak bw bk gsum';
  };
  var COMMS = [['kumo', 'Kumo Line', 'A船の着岸は ' + hh(Z_PLAN[2].a[1]) + '頃。お詫びと新計画'], ['nami', 'Nami Line', '枠は維持。QC3の復旧 ' + hh(Z_FIX)], ['truck', 'トラック会社', 'A船の輸出カットオフを変更。予約枠を再開'], ['yard', 'ヤードと作業班', '夜勤の作業班を移動。修理班をQC3へ']];
  var cAll = 'duty ' + COMMS.map(function (c) { return c[0]; }).join(' ');
  S.push({
    level: 'pro', id: 'sp-berth-incident', title: 'インシデント: 遅れた船と壊れたクレーン', pillar: '運用', file: 'berth-incident.md',
    tag: '02:00、2隻が1つのバースを求め、クレーンが1基壊れています。<b>数字で考え</b>、決めて、全員に伝えます。',
    code: N3.code,
    html:
      k3.box('sit', 20, 24, hd('火曜 02:00 · 当直責任者の画面') + li('<b>A船</b>（Kumo Line、 ' + num(Z_A) + ' 回）: 悪天候で遅れ、<b>06:00</b>着の見込み', 'bad') +
        li('<b>B船</b>（Nami Line、 ' + num(Z_B) + ' 回）: <b>08:00</b>のバース枠を確保') + li('バース2は木曜まで使用中。空いているのはバース1だけ'), { w: 470, cls: 'card amber shp-card' }) +
      [0, 1, 2, 3].map(function (k) { return k3.box('q' + k, 520 + k * 66, 40, '<b>QC' + (k + 1) + '</b><small>' + (k === 2 ? '停止' : '稼働可') + '</small>', { w: 58, h: 70, cls: 'shp-node ' + (k === 2 ? 'red' : 'green') }); }).join('') +
      k3.box('qn', 520, 124, li('01:40にQC3のギアボックスで警報。技術者と部品で<b>14:00</b>までに直せ、費用は約 <b>¥' + Z_REPAIR + 'M</b>（残業代と急送費）です。'), { w: 260, cls: 'shp-card' }) +
      k3.box('fact', 20, 196, hd('数字で考える · ' + Z_RATE + ' 回 / クレーン時間') +
        fld('B船、クレーン3基', num(Z_B) + ' ÷ 90 = ' + r1(zDur(Z_B, 3)) + ' h') + fld('A船、クレーン3基', num(Z_A) + ' ÷ 90 = ' + r1(zDur(Z_A, 3)) + ' h') +
        fld('A船、クレーン4基', num(Z_A) + ' ÷ 120 = ' + r1(zDur(Z_A, 4)) + ' h'), { w: 760, cls: 'card gray shp-card shp4-fact' }) +
      /* gantt */
      k3.box('gtl', 20, 30, 'バース1の計画 · 斜線 = 沖待ちの時間', { w: 760, cls: 'shp-cap' }) +
      k3.box('ga', 20, 90, 'A船', { w: 100, h: 50, cls: 'shp-blab' }) +
      k3.box('gb', 20, 170, 'B船', { w: 100, h: 50, cls: 'shp-blab' }) +
      G_TICK.map(function (t, k) { return k3.box('gt' + k, gx(t[0]) - 30, 236, t[1], { w: 60, cls: 'shp-ax shp-c' }); }).join('') +
      k3.box('aw', gx(6), 90, '', { w: 20, h: 50, cls: 'shp4-wait' }) +
      k3.box('ak', gx(6), 90, '', { w: 20, h: 50, cls: 'shp-seg blue' }) +
      k3.box('bw', gx(8), 170, '', { w: 20, h: 50, cls: 'shp4-wait' }) +
      k3.box('bk', gx(8), 170, '', { w: 20, h: 50, cls: 'shp-seg purple' }) +
      k3.box('fixm', gx(Z_FIX) - 50, 64, 'QC3復旧', { w: 100, cls: 'shp-tag green' }) +
      k3.box('gsum', 60, 280, '', { w: 680, cls: 'shp-tag amber' }) +
      /* compare */
      k3.box('cmp', 20, 30, hd('一覧で比較（待ちコストの例: 1隻1時間 ¥' + Z_HOUR + 'M）') + '<table class="shp-tbl"><tr><th>案</th><th class="shp-n">船の待ち</th><th class="shp-n">コスト</th><th>Bの枠</th><th class="shp-n">バース解放</th></tr>' +
        Z_PLAN.map(function (p, k) {
          return '<tr' + (k === 2 ? ' class="shp-ok"' : '') + '><td>' + (k + 1) + ' · ' + ['Bが先、3基', 'Aが先、3基', 'Bが先 + 修理'][k] + '</td><td class="shp-n">' + p.wait + ' h</td><td class="shp-n">¥' + p.cost + 'M</td><td>' + (k === 1 ? '失う' : '維持') + '</td><td class="shp-n">' + hh(p.done) + '</td></tr>';
        }).join('') + '</table>', { w: 760, cls: 'card gray shp-card' }) +
      k3.box('cmpn', 60, 230, li('案3は修理に ¥' + Z_REPAIR + 'M かかりますが、待ちを最も減らし、バースを次の船のために ' + r1(Z_PLAN[0].done - Z_PLAN[2].done) + ' 時間早く空けます。'), { w: 680, cls: 'shp-card' }) +
      /* comms */
      k3.box('duty', 300, 40, '<b>当直責任者</b><small>02:30に決定</small>', { w: 200, h: 62, cls: 'shp-node amber shp-on' }) +
      COMMS.map(function (c, k) { return k3.box(c[0], 20 + k * 194, 180, '<b>' + c[1] + '</b><small>' + c[2] + '</small>', { w: 180, h: 96, cls: 'shp-node ' + ['blue', 'purple', 'green', 'gray'][k] }); }).join('') +
      k3.box('cnote', 60, 300, '全員に同じ事実を、30分以内に、次の連絡時刻つきで', { w: 680, cls: 'shp-tag blue' }) +
      /* postmortem */
      k3.box('pm', 20, 24, hd('1週間後のブレームレスなレビュー') + li('なぜQC3は止まった？ ギアボックスの軸受が摩耗していた。') + li('なぜ気づかなかった？ 振動データは記録されていたが、誰も見ていなかった。') + li('なぜ修理が遅い？ 現場に予備のギアボックスがなかった。'), { w: 400, cls: 'card gray shp-card' }) +
      k3.box('pma', 440, 24, hd('対策（担当 · 期限）') + li('予備のギアボックスを1台持つ · 保全 · 月末', 'ok') + li('クレーンの振動で警報 · IT · 6週間', 'ok') + li('バース競合のインシデント対応手順 · 運用 · 4週間', 'ok'), { w: 340, cls: 'card green shp-card' }) +
      k3.moral('数字で考え、守れる約束は守り、早く全員に伝える'),
    steps: [
      { line: N3.at('h', 'late', 'win'), say: '火曜 02:00。<b>A船</b>は16時間遅れで06:00着の見込みです。<b>B船</b>の約束したバース枠の2時間前です。空いているバースは1つだけです。', run: function (a) {
        k3.paint(a, 'sit'); k3.mark(a, 'q0 q1 q2 q3', '', 'shp-on');
      }, wait: 4400 },
      { line: N3.at('crane'), say: 'さらに悪いことに、クレーン<b>QC3</b>が停止しています。バースで動くクレーンは4基ではなく3基。費用をかければ14:00までに修理できます。', run: function (a) {
        k3.paint(a, 'sit q0 q1 q2 q3 qn'); k3.mark(a, 'q0 q1 q2 q3', 'q2', 'shp-on');
      }, wait: 4200 },
      { line: N3.at('crane'), say: 'まず数字です。クレーン1時間 ' + Z_RATE + ' 回なら、B船は3基で <b>' + r1(zDur(Z_B, 3)) + ' h</b>。A船は3基で ' + r1(zDur(Z_A, 3)) + ' h、4基なら ' + r1(zDur(Z_A, 4)) + ' h です。', run: function (a) {
        k3.paint(a, 'sit q0 q1 q2 q3 qn fact'); k3.mark(a, 'q0 q1 q2 q3', 'q2', 'shp-on');
      }, wait: 4600 },
      { line: N3.at('h2', 'o1'), say: '<b>案1</b>: 約束どおりBを先に3基で。A船は沖で <b>' + Z_PLAN[0].wait + ' 時間</b>待ちます。', run: function (a) {
        k3.paint(a, gAll + ' ' + gPlan(a, 0));
      }, wait: 4400 },
      { line: N3.at('o2'), say: '<b>案2</b>: 先に着くAを先に。Bは枠を失い <b>' + Z_PLAN[1].wait + ' 時間</b>待ちます。', run: function (a) {
        k3.paint(a, gAll + ' ' + gPlan(a, 1));
      }, wait: 4400 },
      { line: N3.at('o3'), say: '<b>案3</b>: Bを先に、14:00までにQC3を修理し、その後4基で。待ちは <b>' + Z_PLAN[2].wait + ' 時間</b>に減り、バースが空くのは ' + hh(Z_PLAN[2].done) + '.', run: function (a) {
        k3.paint(a, gAll + ' fixm ' + gPlan(a, 2));
      }, wait: 4600 },
      { line: N3.at('h3', 'pick'), say: '並べると案3の勝ちです。待ちが最少、Bの枠は維持、修理を含めても総コストは <b>¥' + Z_PLAN[2].cost + 'M</b> で最も低くなります。', run: function (a) {
        k3.paint(a, 'cmp cmpn');
      }, wait: 4600 },
      { line: N3.at('tell'), say: 'それから<b>全員に一斉に伝えます</b>。両方の船社、輸出カットオフが変わるトラック会社、ヤードと作業班です。', run: function (a) {
        k3.paint(a, cAll + ' cnote');
        COMMS.forEach(function (c, k) { a.later(250 * k, function () { a.send(k3.id('duty'), k3.id(c[0]), '連絡'); }); });
      }, wait: 4600 },
      { line: N3.at('h4', 'pm'), say: '1週間後、<b>ブレームレスなレビュー</b>で「誰が」ではなく「なぜ」を問います。摩耗した軸受、誰も見ていない振動データ、予備部品なし。対策ごとに担当者と期限を決めます。', run: function (a) {
        k3.paint(a, 'pm pma moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sp-japan-market': {
      facts: [
        ['主なコンテナ港', '東京、横浜、名古屋、大阪、神戸。コンテナでは東京が最大。'],
        ['国際コンテナ戦略港湾', '京浜（東京、横浜、川崎）と阪神（大阪、神戸）。2010年に選定。'],
        ['港湾管理者', '多くは都道府県か市。港湾施設を計画し、整備し、貸し出す。'],
        ['ONE（Ocean Network Express）', '日本郵船、商船三井、川崎汽船が作ったコンテナ船社。2018年4月にサービス開始。'],
        ['2024年問題', '2024年4月から、トラック運転手の残業は年960時間が上限。'],
        ['NACCS', '日本の通関・港湾・貨物手続きのオンラインシステム。']
      ],
      pitfalls: [
        '国の港湾当局1つが日本の全港を運営していると思う: 管理の多くは地方自治体が担う。',
        'ターミナルだけでプロジェクトを計画する: うまくいくかは海貨業者とトラック業者が左右することが多い。',
        '運転手の労働時間を無視する: ゲートでの待ちを増やす設計は反発を受ける。'
      ],
      uses: [
        '日本の港のプロジェクトの最初に関係者を整理する。',
        '日本の地方の貨物がなぜ釜山経由になるのか、海外の顧客に説明する。',
        '打ち合わせで顧客の言葉を使う。'
      ],
      interview: [
        { q: '日本のコンテナターミナルのゲート手順を変えるプロジェクトで、最初に誰に会う？', a: 'ターミナルオペレーター。変更が施設やルールに関わるなら港湾管理者。そして結果と付き合う海貨業者とトラック会社です。' },
        { q: '2024年の運転手の労働時間上限は、なぜ港にとって重要なの？', a: 'ゲートでの待ち時間は限られた運転時間を食うので、港の長い待ち列があるとトラック会社は港の仕事を嫌がるか、値上げします。' }
      ]
    },
    'sp-gate-project': {
      facts: [
        ['トラック予約システム', 'トラック業者がターミナルに行く時間枠を予約し、ターミナルは枠ごとの予約数に上限を設ける。'],
        ['ターンタイム', 'トラック1台のゲートインからゲートアウトまで。ゲートのプロジェクトの主なKPI。'],
        ['カットオフ', '予定の本船に間に合うよう、輸出コンテナが搬入できる最終時刻。'],
        ['予約なし枠', '予約のないトラックのために空けておくゲート能力。'],
        ['試験導入（パイロット）', '本格展開の前に、少数の利用者で変更を確かめる限定的な試行。']
      ],
      pitfalls: [
        'ピーク自体を動かせるのに、ピークに合わせて能力を買う。',
        'トラック業者を設計に入れずに予約を始める: 全枠を予約するか、システムを無視される。',
        '無断キャンセルのルールを決めず、予約枠が空いたまま予約なしのトラックが待つ。'
      ],
      uses: [
        'ターミナルの顧客向けに調査報告を書く。',
        '費用、期間、効果を1つの表で比べる。',
        'プロジェクトがうまくいったと示すKPIを決める。'
      ],
      interview: [
        { q: '3時間の到着が90、110、95台、能力は70台です。0から始めて、各時間の後の待ち列は？', a: '20、次に 20 + 110 − 70 = 60、次に 60 + 95 − 70 = 85台。' },
        { q: 'レーンを増設する前に、なぜトラック予約を試すの？', a: '安くて早いからです。待ち列が到着の集中から来ているなら、到着を分散すれば新しい工事なしで消えます。' }
      ]
    },
    'sp-berth-incident': {
      facts: [
        ['バース枠', '船社の船のために合意したバースの時間枠。ターミナル契約の一部。'],
        ['クレーン時間', 'クレーン1基が1時間働くこと。生産性はクレーン1時間あたりの荷役回数で表すことが多い。'],
        ['当直責任者', 'シフト中の運用上の判断をする人。'],
        ['ブレームレスなレビュー', '原因を人ではなく、システムとプロセスに探すインシデント後のレビュー。'],
        ['カット・アンド・ラン', 'スケジュールを守るため、予定の荷役を終える前に船が出港すること。']
      ],
      pitfalls: [
        '待ち時間とコストを計算せず、声の大きい人で決める。',
        '1社の船社にだけ伝え、計画を変える必要があるトラック業者やヤードを忘れる。',
        '対策に担当者と期限をつけずにインシデントを閉じる。'
      ],
      uses: [
        '忙しいターミナルでの夜勤の判断。',
        '過去の事例で新人プランナーを育てる。',
        '顧客の船社向けにインシデント報告を書く。'
      ],
      interview: [
        { q: 'クレーン3基、クレーン1時間30回のとき、荷役1,800回の船は何時間かかる？', a: '1,800 ÷ 90 = 20時間。4基なら15時間。' },
        { q: '船社へのインシデント連絡に入れるべきことは？', a: '何が起きたか、新しい時刻、ターミナルの対応、船社が決めるべきこと、次の連絡時刻です。' }
      ]
    }
  });
})();
