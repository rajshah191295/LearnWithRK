/* Supply Chain Management track: Advanced (adv) lessons: supply risk and resilience (TTR vs TTS), Incoterms,
 * customs and trade compliance, and digital and AI use cases with guardrails.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Shared look comes from core.css (scmc-);
 * ids and level styles start with scma- (advanced.css). */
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
    var id = function (k) { return 'scma-' + key + '-' + k; };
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
  /* ======================= 1. Supply risk and resilience ======================= */
  var N1 = notes('scm-risk', [
    ['h', '# 供給リスク'],
    ['types', '供給、需要、物流、災害と政治、サイバー'],
    ['map', 'ティア2まで調べる：隠れた単一障害点'],
    ['b1', ''],
    ['h2', '# 部品ごとに2つの時計'],
    ['ttr', '復旧時間（TTR）：止まった供給元が戻るまでの週数'],
    ['tts', '存続時間（TTS）：それなしで販売を続けられる週数'],
    ['gap', 'TTR > TTS = 無防備：コーティングは10週対4週 → ¥1,200Mが危険'],
    ['b2', ''],
    ['h3', '# ギャップを埋める'],
    ['opt', '第2供給元、バッファ在庫、代替設計、契約'],
    ['fix', 'コーティングの第2供給元（TTR 4）＋在庫2週分追加（TTS 6）'],
    ['jit', 'レジリエンスへの投資は TTR > TTS の所だけ']
  ]);
  /* parts: [name, suppliers, TTR weeks, TTS weeks] */
  var R_P = [['鋼板ディスク', 2, 3, 5], ['ノンスティック塗料', 1, 10, 4], ['取っ手', 2, 2, 3], ['段ボール箱', 3, 1, 2]];
  var R_WK = 200, R_TTR2 = 4, R_TTS2 = 6, R_QUAL = 30, R_STOCKWK = 8;
  var R_GAP = R_P.map(function (p) { return Math.max(0, p[2] - p[3]); });
  var R_RISK = R_GAP[1] * R_WK, R_EXTRA = (R_TTS2 - R_P[1][3]) * R_STOCKWK;
  if (R_GAP.join() !== '0,6,0,0' || R_RISK !== 1200 || R_EXTRA !== 16 || R_TTS2 < R_TTR2) throw new Error('scm-risk: data drifted');
  var kr = kit('r');
  var R_X = 180, R_SC = 31, R_Y0 = 60, R_RH = 74;
  var rY = function (k) { return R_Y0 + k * R_RH; };
  var R_LAB = seq('l', 4);
  var R_TTR = seq('r', 4), R_TTS = seq('s', 4);
  /* coating row: before (10 / 4 weeks) or after the fix (4 / 6 weeks) */
  var rCoat = function (a, fixed) {
    var r = fixed ? R_TTR2 : R_P[1][2], s = fixed ? R_TTS2 : R_P[1][3];
    kr.tone(a, 'r1', fixed ? 'amber' : 'red');
    a.css(kr.id('r1'), 'width', (r * R_SC) + 'px'); a.css(kr.id('s1'), 'width', (s * R_SC) + 'px');
    a.text(kr.id('r1'), '<span>' + r + ' 週</span>'); a.text(kr.id('s1'), '<span>' + s + ' 週</span>');
  };
  S.push({
    level: 'adv', id: 'scm-risk', title: '供給リスクとレジリエンス', pillar: 'リスク', file: 'risk.md',
    tag: '部品ごとに<b>復旧時間</b>と<b>存続時間</b>を比べます。復旧の方が長い所は無防備です。',
    code: N1.code,
    html:
      kr.box('cap', 20, 20, '週 · 赤 = 復旧時間 · 緑 = 存続時間', { w: 470, cls: 'scmc-cap' }) +
      kr.box('axis', R_X, R_Y0 - 6, '', { w: 2, h: 4 * R_RH - 8, cls: 'scmc-tl' }) +
      R_P.map(function (p, k) {
        return kr.box('l' + k, 16, rY(k) + 6, '<b>' + p[0] + '</b><small>' + p[1] + (p[1] === 1 ? ' 社' : ' 社') + '</small>', { w: 156, cls: 'scma-lab' + (p[1] === 1 ? ' scma-one' : '') }) +
          kr.box('r' + k, R_X + 2, rY(k), '<span>' + p[2] + ' 週</span>', { w: p[2] * R_SC, h: 24, cls: 'scmc-hbar red scma-hb' }) +
          kr.box('s' + k, R_X + 2, rY(k) + 28, '<span>' + p[3] + ' 週</span>', { w: p[3] * R_SC, h: 24, cls: 'scmc-hbar green scma-hb' });
      }).join('') +
      kr.box('gapb', R_X + 2 + R_P[1][3] * R_SC, rY(1) + 28, '<span>無防備 ' + R_GAP[1] + ' 週</span>', { w: R_GAP[1] * R_SC, h: 24, cls: 'scmc-span red scma-gap' }) +
      kr.box('types', 510, 16, hd('リスクの出どころ') + li('<b>供給</b>：サプライヤーの停止や倒産') + li('<b>需要</b>：急な増加や急減') +
        li('<b>物流</b>：港、船、トラック') + li('<b>災害と政治</b>：地震、洪水、関税、制裁') + li('<b>サイバー</b>：ランサムウェアで工場やシステムが停止'), { w: 270, cls: 'card gray scmc-card' }) +
      kr.box('tier', 510, 16, hd('ティア2まで調べる') + li('Kumoはコーティングを<b>1社</b>から購入') + li('その会社は樹脂を<b>1工場</b>から購入', 'bad') +
        li('「別々の」鋼材サプライヤー2社が<b>同じ</b>製鉄所を利用', 'bad') + li('ティア1の一覧では共有のティア2供給元が見えない'), { w: 270, cls: 'card amber scmc-card' }) +
      kr.box('def', 510, 16, hd('2つの時計') + li('<b>TTR</b>：止まった供給元が完全に戻るまでの週数') + li('<b>TTS</b>：在庫と他の供給元で販売を続けられる週数') +
        li('TTSがTTRより短い = <b>無防備</b>'), { w: 270, cls: 'card blue scmc-card' }) +
      kr.box('gapc', 510, 16, hd('無防備な期間：コーティング') + fld('TTR − TTS', R_P[1][2] + ' − ' + R_P[1][3] + ' = ' + R_GAP[1] + ' 週') + fld('コーティングを使う売上', '¥' + R_WK + 'M／週') +
        fld('危険にさらされる売上', '¥' + num(R_RISK) + 'M') + li('全てのフライパンに必要で、第2供給元がない', 'bad'), { w: 270, cls: 'card red scmc-card' }) +
      kr.box('opt', 510, 16, hd('ギャップを埋める方法') + li('<b>第2供給元</b>：別のサプライヤーを認定（TTRを短縮）') + li('<b>バッファ在庫</b>：その部品を多めに持つ（TTSを延長）') +
        li('<b>代替設計</b>：代わりの材料を承認') + li('<b>契約</b>：生産枠の確保、サプライヤー自身のBCP') + li('<b>監視</b>：ニュースとサプライヤーの経営状態アラート'), { w: 270, cls: 'card purple scmc-card' }) +
      kr.box('fixc', 510, 16, hd('対策') + fld('第2供給元を認定', '¥' + R_QUAL + 'M（1回）') + fld('コーティング在庫を2週分追加', '¥' + R_EXTRA + 'M分の在庫') +
        fld('新しいTTR / TTS', R_TTR2 + ' / ' + R_TTS2 + ' 週') + li('ギャップ解消：¥' + (R_QUAL + R_EXTRA) + 'Mで守る売上 ¥' + num(R_RISK) + 'M', 'ok'), { w: 270, cls: 'card green scmc-card' }) +
      kr.box('jit', 510, 16, hd('リーンとレジリエンス') + li('全てをリーン（ジャストインタイム）にすると現金は浮くが余裕がない') + li('全てをジャストインケースにすると現金を抱えすぎる') +
        li('バッファを持つのは<b>TTR > TTS</b>の部品だけ', 'ok'), { w: 270, cls: 'card blue scmc-card' }) +
      kr.moral('復旧が存続より長い所を見つけ、そこだけ手を打つ'),
    steps: [
      { line: N1.at('h', 'types'), say: 'サプライチェーンが止まる理由はさまざまです。サプライヤーの停止、需要の急増、港の閉鎖、地震、<b>サイバー攻撃</b>。', run: function (a) {
        kr.paint(a, R_LAB + ' types');
      }, wait: 3600 },
      { line: N1.at('map'), say: 'Kumoは直接の取引先4社を把握しています。しかし<b>ティア2</b>には驚きが潜みます。樹脂工場は1つ、2社の裏には同じ製鉄所。', run: function (a) {
        kr.paint(a, R_LAB + ' tier');
      }, wait: 4000 },
      { line: N1.at('h2', 'ttr'), say: '部品ごとに問います。この供給元が止まったら、戻るまで何週かかるか。それが<b>復旧時間</b>（TTR）です。', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' def'); rCoat(a, false);
      }, wait: 4000 },
      { line: N1.at('tts'), say: '次に、在庫と他の供給元でどれだけ販売を続けられるか。それが<b>存続時間</b>（TTS）です。', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' ' + R_TTS + ' def'); rCoat(a, false);
      }, wait: 4000 },
      { line: N1.at('gap'), say: 'コーティングの復旧には<b>10週</b>かかりますが、持ちこたえられるのは4週だけ。無防備な6週間で<b>¥1,200 million</b>の売上が危険にさらされます。', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' ' + R_TTS + ' gapb gapc'); rCoat(a, false);
        a.flash(kr.id('gapb'));
      }, wait: 4200 },
      { line: N1.at('h3', 'opt'), say: '打てる手は多くありません。<b>復旧を短くする</b>（第2供給元）か、<b>存続を長くする</b>（バッファ在庫、代替品）かです。', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' ' + R_TTS + ' gapb opt'); rCoat(a, false);
      }, wait: 4000 },
      { line: N1.at('fix'), say: 'Kumoはコーティングの第2サプライヤーを認定し（TTR 4）、在庫を2週分増やします（TTS 6）。ギャップは<b>解消</b>します。', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' ' + R_TTS + ' fixc'); rCoat(a, true);
      }, wait: 4200 },
      { line: N1.at('jit'), say: '鋼材、取っ手、段ボールは元から安全でした。レジリエンスへの投資は<b>TTRがTTSを上回る所だけ</b>なので、チェーンの大半はリーンのままです。', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' ' + R_TTS + ' jit'); rCoat(a, true);
      }, wait: 4000 },
      { line: N1.at('jit'), say: '¥46 millionで¥1,200 millionを守れます。リスク対策は火事の<b>前</b>が一番安く、最中ではありません。', run: function (a) {
        kr.paint(a, 'cap axis ' + R_LAB + ' ' + R_TTR + ' ' + R_TTS + ' fixc moral'); rCoat(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Incoterms, customs and compliance ======================= */
  var N2 = notes('scm-trade', [
    ['h', '# 国境を越えてモノを運ぶ'],
    ['lane', '売り手 → 輸出通関 → 港 → 船 → 港 → 輸入通関 → 買い手'],
    ['what', 'インコタームズ2020（ICC）：費用、リスク、通関の担当を決める11の規則'],
    ['b1', ''],
    ['h2', '# リスクが移る場所'],
    ['exw', 'EXW：売り手の戸口で。それ以外は全て買い手'],
    ['fca', 'FCA：買い手の運送人に引き渡した時点。輸出通関済み'],
    ['fob', 'FOB：積み地の港で本船に積んだ時点（海上のみ）'],
    ['cif', 'CIF：運賃と保険は売り手負担だが、リスクは船積み時に移る'],
    ['dap', 'DAP：買い手の場所で。輸入関税は買い手'],
    ['ddp', 'DDP：輸入関税も含め全て売り手負担'],
    ['b2', ''],
    ['h3', '# 通関とコンプライアンス'],
    ['duty', 'HSコードが関税率を決める。日本はCIF価格で課税価格を算出'],
    ['comp', '輸出管理、制裁、強制労働、原産地規則']
  ]);
  var T_NODE = [['🏭', '売り手の拠点'], ['🛃', '輸出通関'], ['⚓', '積み地の港'], ['🚢', '海上輸送'], ['⚓', '揚げ地の港'], ['🛃', '輸入通関'], ['🏬', '買い手の拠点']];
  var T_NX = function (k) { return 12 + k * 112; };
  /* rules: [name, risk-transfer x, cost-end x (seller pays to here), note] */
  var T_R = [['EXW', 112, 112], ['FCA', 236, 236], ['FOB', 348, 348], ['CIF', 348, 572], ['DAP', 790, 790, '輸入関税：買い手'], ['DDP', 790, 790, '輸入関税：売り手']];
  var T_GOODS = 10000, T_FRT = 450, T_INS = 50, T_RATE = 4;
  var T_CIFV = T_GOODS + T_FRT + T_INS, T_DUTY = T_CIFV * T_RATE / 100;
  if (T_CIFV !== 10500 || T_DUTY !== 420 || T_R.length !== 6) throw new Error('scm-trade: data drifted');
  var kt = kit('t');
  var T_Y0 = 132, T_RH = 38, T_BX = 70;
  var tRow = function (r) {
    var x = T_R[r][1], c = T_R[r][2], y = T_Y0 + r * T_RH;
    return kt.box('n' + r, 12, y + 2, T_R[r][0], { w: 52, cls: 'scmc-tag blue' }) +
      kt.box('c' + r, T_BX, y + 25, '', { w: Math.max(6, c - T_BX), h: 7, cls: 'scma-cost' }) +
      kt.box('k' + r, T_BX, y + 3, x - T_BX > 70 ? '<span>売り手</span>' : '', { w: Math.max(6, x - T_BX), h: 20, cls: 'scmc-span blue scma-risk' }) +
      kt.box('b' + r, x, y + 3, x < 780 ? '<span>買い手</span>' : '', { w: Math.max(0, 790 - x), h: 20, cls: 'scmc-span amber scma-risk' }) +
      kt.box('m' + r, x - 9, y + 2, '', { w: 18, h: 22, cls: 'scma-pin' }) +
      (T_R[r][3] ? kt.box('d' + r, 560, y + 1, T_R[r][3], { w: 170, cls: 'scmc-tag ' + (r === 4 ? 'amber' : 'blue') + ' scma-duty' }) : '');
  };
  var tIds = function (n) { var r = []; for (var k = 0; k < n; k++) { r.push('n' + k, 'c' + k, 'k' + k, 'b' + k, 'm' + k); if (T_R[k][3]) r.push('d' + k); } return r.join(' '); };
  var T_LANE = seq('p', 7);
  S.push({
    level: 'adv', id: 'scm-trade', title: 'インコタームズ、通関、貿易コンプライアンス', pillar: 'ルール', file: 'trade.md',
    tag: 'インコタームズの規則は、輸送の各段階で<b>誰が払うか</b>、<b>誰がリスクを負うか</b>、<b>誰が通関するか</b>を決めます。',
    code: N2.code,
    html:
      T_NODE.map(function (n, k) { return kt.box('p' + k, T_NX(k), 30, '<span class="scmc-ico">' + n[0] + '</span><b>' + n[1] + '</b>', { w: 102, h: 74, cls: 'scmc-node gray' }); }).join('') +
      [0, 1, 2, 3, 4, 5].map(tRow).join('') +
      kt.box('lg', 70, 108, '<span class="scma-key scma-risk"></span>リスク：売り手 → 買い手 · <span class="scma-key scma-cost"></span>売り手が払う費用', { w: 720, cls: 'scmc-ax' }) +
      kt.box('inc', 70, 140, hd('インコタームズ2020') + '<div class="scma-cols">' + li('<b>ICC</b>（国際商業会議所）が発行') + li('<b>11の規則</b>。それぞれ3文字のコードと指定場所') +
        li('各費用の負担者、<b>リスク</b>が移る場所、通関の担当を決める') + li('所有権の移転や支払い方法は決め<b>ない</b>') + '</div>', { w: 660, cls: 'card blue scmc-card' }) +
      kt.box('cifn', 420, 296, 'CIF：揚げ地の港まで売り手が払うが、リスクは船積み時に移転済み', { w: 370, cls: 'scmc-tag red' }) +
      kt.box('duty', 40, 140, hd('コーティング1回分の輸入関税（¥ thousand）') + fld('商品価格', num(T_GOODS)) + fld('運賃＋保険', num(T_FRT) + ' + ' + num(T_INS)) +
        fld('課税価格（CIFベース）', num(T_CIFV)) + fld('税率 ' + T_RATE + '%（例示の税率）', num(T_DUTY)), { w: 350, cls: 'card amber scmc-card' }) +
      kt.box('hs', 410, 140, hd('HSコードが税率を決める') + li('<b>HS</b>（統一システム）：世界共通の6桁の品目コード。各国が桁を追加') +
        li('コードの誤り = 関税の誤り、罰金、遅延') + li('関税は<b>陸揚げ原価</b>の一部'), { w: 350, cls: 'card gray scmc-card' }) +
      kt.box('comp', 410, 140, hd('コンプライアンス確認') + li('<b>輸出管理</b>：許可が必要な貨物や技術がある') + li('<b>制裁</b>：全ての顧客と取引先を照合') +
        li('<b>強制労働</b>：それで作られた品を締め出す市場がある') + li('<b>原産地規則</b>：満たせばEPAで関税が<b>0</b>になることも', 'ok'), { w: 350, cls: 'card purple scmc-card' }) +
      kt.moral('規則と場所を合意し、陸揚げ原価で比べる'),
    steps: [
      { line: N2.at('h', 'lane'), say: 'Kumoは海外のサプライヤーからコーティングを買います。貨物は<b>7つの段階</b>を通り、どこでも費用とリスクがかかります。', run: function (a) {
        kt.paint(a, T_LANE); a.send(kt.id('p0'), kt.id('p6'), '塗料');
      }, wait: 3600 },
      { line: N2.at('what'), say: '<b>インコタームズ</b>はICCが定める標準の貿易条件です。現行のインコタームズ2020には<b>11の規則</b>があります。', run: function (a) {
        kt.paint(a, T_LANE + ' inc');
      }, wait: 4000 },
      { line: N2.at('h2', 'exw'), say: '<b>EXW</b>（工場渡し）ではリスクは売り手の戸口で移ります。輸出通関まで、ほぼ全てを買い手が手配します。', run: function (a) {
        kt.paint(a, T_LANE + ' lg ' + tIds(1)); a.flash(kt.id('m0'));
      }, wait: 4000 },
      { line: N2.at('fca', 'fob'), say: '<b>FCA</b>：買い手の運送人に渡した時点でリスクが移ります。<b>FOB</b>：本船に積んだ時点です（海上のみ）。', run: function (a) {
        kt.paint(a, T_LANE + ' lg ' + tIds(3));
      }, wait: 4000 },
      { line: N2.at('cif'), say: 'よくある落とし穴：<b>CIF</b>では売り手が遠くの港まで運賃と保険を払いますが、<b>リスクは船積み時</b>に移ります。', run: function (a) {
        kt.paint(a, T_LANE + ' lg ' + tIds(4) + ' cifn'); a.flash(kt.id('m3'));
      }, wait: 4400 },
      { line: N2.at('dap', 'ddp'), say: '<b>DAP</b>：売り手が買い手の場所まで届け、輸入関税は買い手が払います。<b>DDP</b>：それも売り手が払います。', run: function (a) {
        kt.paint(a, T_LANE + ' lg ' + tIds(6));
      }, wait: 4000 },
      { line: N2.at('h3', 'duty'), say: '輸入時は<b>HSコード</b>が税率を決めます。日本は<b>CIF価格</b>で課税します：10,500 × 4% = ¥420 thousand。', run: function (a) {
        kt.paint(a, T_LANE + ' duty hs');
      }, wait: 4400 },
      { line: N2.at('comp'), say: '貿易には<b>コンプライアンス</b>も必要です。輸出許可、制裁の照合、強制労働の規制。<b>原産地規則</b>を満たせばEPAで関税がなくなります。', run: function (a) {
        kt.paint(a, T_LANE + ' duty comp');
      }, wait: 4400 },
      { line: N2.at('comp'), say: 'どの規則で契約するかで<b>陸揚げ原価</b>と、コンテナを失った時に誰が損をするかが変わります。意図して選びましょう。', run: function (a) {
        kt.paint(a, T_LANE + ' lg ' + tIds(6) + ' moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Digital and AI use cases ======================= */
  var N3 = notes('scm-ai', [
    ['h', '# AIが役立つ場面'],
    ['map', '計画、調達、生産、配送、返品：それぞれに1つの活用例'],
    ['b1', ''],
    ['h2', '# 機械学習による予測'],
    ['ml', '要因を加える：価格、販促、天気、祝日'],
    ['res', 'WMAPE 10% → 8%、バイアス −5% → −1%'],
    ['ss', '誤差が減る → 安全在庫が減る：¥300M → ¥240M'],
    ['b2', ''],
    ['h3', '# 予測の先へ'],
    ['ct', 'コントロールタワー：予測ETAが遅れるコンテナを知らせる'],
    ['twin', 'デジタルツイン：港の閉鎖を起きる前に試す'],
    ['gen', '生成AI：例外を要約し、メッセージを下書き'],
    ['b3', ''],
    ['h4', '# ガードレール'],
    ['guard', '人が承認、要因を説明、ドリフトを監視、データを整える']
  ]);
  var A_STAT = 10, A_ML = 8, A_B0 = -5, A_B1 = -1, A_SS = 59, A_SSV = 300;
  var A_K = A_ML / A_STAT, A_SS2 = Math.round(A_SS * A_K), A_SSV2 = Math.round(A_SSV * A_K);
  var A_EXC = 300, A_TOP = 40, A_LATE = 6, A_OTIF = [96, 88, 94];
  if (A_SS2 !== 47 || A_SSV2 !== 240 || A_SSV - A_SSV2 !== 60) throw new Error('scm-ai: data drifted');
  var ka = kit('a');
  var A_P = [['計画', 'ML予測', 'blue'], ['調達', 'サプライヤーのリスク警告', 'amber'], ['生産', '予知保全', 'purple'], ['配送', 'ETA予測', 'green'], ['返品', '返品の仕分け', 'red']];
  var A_TOPS = seq('t', 5), A_USES = seq('u', 5);
  var A_BOT = 380, A_SC = 18;
  S.push({
    level: 'adv', id: 'scm-ai', title: 'デジタルとAIの活用例', pillar: 'AI', file: 'ai.md',
    tag: 'サプライチェーンでAIが成果を出すのは、プロセスの中の<b>1つの判断</b>を良くし、KPIで証明できる時です。',
    code: N3.code,
    html:
      A_P.map(function (p, k) {
        return ka.box('t' + k, 16 + k * 155, 16, '<b>' + p[0] + '</b>', { w: 146, h: 44, cls: 'scmc-node ' + p[2] }) +
          ka.box('u' + k, 16 + k * 155, 68, p[1], { w: 146, cls: 'scmc-chip ' + p[2] });
      }).join('') +
      ka.box('cap', 30, 150, '予測誤差（WMAPE）とバイアス、フライパン', { w: 340, cls: 'scmc-cap' }) +
      ka.box('base', 30, A_BOT, '', { w: 340, h: 2, cls: 'scmc-tl' }) +
      ka.bar('e0', 60, A_BOT, 70, A_STAT * A_SC, { cls: 'amber', html: '<span class="scma-bv">' + A_STAT + '%</span>' }) +
      ka.bar('e1', 150, A_BOT, 70, A_ML * A_SC, { cls: 'green', html: '<span class="scma-bv">' + A_ML + '%</span>' }) +
      ka.box('el0', 40, A_BOT + 4, '統計予測', { w: 110, cls: 'scmc-ax scmc-c' }) +
      ka.box('el1', 130, A_BOT + 4, 'ML＋要因', { w: 110, cls: 'scmc-ax scmc-c' }) +
      ka.box('bias', 250, 200, hd('バイアス') + fld('導入前', A_B0 + '%') + fld('導入後', A_B1 + '%'), { w: 130, cls: 'card blue scmc-card' }) +
      ka.box('drv', 400, 150, hd('モデルが学ぶもの') + li('価格と販促') + li('天気と祝日') + li('新店オープン、Webの来訪数') + li('店舗・週ごとの過去の売上'), { w: 380, cls: 'card purple scmc-card' }) +
      ka.box('ssc', 400, 150, hd('誤差から現金へ') + fld('1品目あたりの安全在庫', A_SS + ' → ' + A_SS2) + fld('安全在庫の金額', '¥' + A_SSV + 'M → ¥' + A_SSV2 + 'M') +
        li('安全在庫は誤差に比例： ' + A_ML + ' ÷ ' + A_STAT + ' = ' + Math.round(A_K * 100) + '%（導入前比）') + li('<b>¥' + (A_SSV - A_SSV2) + 'M</b>の現金が浮く', 'ok'), { w: 380, cls: 'card green scmc-card' }) +
      ka.box('ct', 30, 150, hd('コントロールタワー') + li('コーティングのサプライヤーからのコンテナ：<b>' + A_LATE + ' 日遅れ</b>', 'bad') +
        li('顧客の注文3件が危険、金額順に表示') + li('船が遅れる<b>前</b>に計画担当者が気づく'), { w: 360, cls: 'card amber scmc-card' }) +
      ka.box('twin', 410, 150, hd('デジタルツイン：もしもの検証') + fld('港が2週間閉鎖', 'OTIF ' + A_OTIF[0] + '% → ' + A_OTIF[1] + '%') + fld('迂回計画あり', 'OTIF ' + A_OTIF[2] + '%') +
        li('ネットワークのモデルで計画を安全に試す'), { w: 370, cls: 'card blue scmc-card' }) +
      ka.box('gen', 30, 150, hd('生成AIアシスタント') + li(A_EXC + ' 件の例外（今週）→ 売上上位<b>' + A_TOP + '</b>件を要約') +
        li('事実と日付を入れたサプライヤー宛メールを下書き') + li('計画担当者が確認して送る。<b>自動では送らない</b>', 'ok'), { w: 360, cls: 'card purple scmc-card' }) +
      ka.box('guard', 410, 150, hd('ガードレール') + li('注文とお金は<b>人が最終確認</b>') + li('各予測の要因を<b>説明</b>する') +
        li('<b>ドリフトを監視</b>：週ごとの精度、下がったら再学習') + li('まず<b>データ品質</b>：誤ったリードタイムはどんなモデルにも勝つ'), { w: 370, cls: 'card red scmc-card' }) +
      ka.moral('AIの活用例ごとに1つの判断と1つのKPIを結びつける'),
    steps: [
      { line: N3.at('h', 'map'), say: 'SCORの各プロセスに実績のある活用例があります。予測、サプライヤー警告、<b>予知保全</b>、到着予測、返品。', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES); ka.mark(a, A_TOPS, A_TOPS, 'scmc-on');
      }, wait: 3800 },
      { line: N3.at('h2', 'ml'), say: 'まずは予測から。<b>機械学習</b>のモデルは、価格、販促、天気が売上をどう動かすかを学びます。', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' cap base e0 el0 drv'); ka.mark(a, A_TOPS, 't0', 'scmc-on');
      }, wait: 3800 },
      { line: N3.at('res'), say: '試験導入で誤差は<b>10%から8%</b>へ、バイアスは−5%から−1%へ下がりました。モデルは学習に使っていない月で検証します。', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' cap base e0 e1 el0 el1 bias drv'); ka.mark(a, A_TOPS, 't0', 'scmc-on'); a.flash(ka.id('e1'));
      }, wait: 4000 },
      { line: N3.at('ss'), say: 'なぜ重要か：安全在庫は誤差に比例します。誤差が20%減れば、バッファもおよそ20%減り、<b>¥60 million</b>が浮きます。', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' cap base e0 e1 el0 el1 bias ssc'); ka.mark(a, A_TOPS, 't0', 'scmc-on');
      }, wait: 4200 },
      { line: N3.at('h3', 'ct'), say: '<b>コントロールタワー</b>は船の位置と港の混雑から到着時刻を予測し、6日遅れるコンテナを知らせます。', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' ct'); ka.mark(a, A_TOPS, 't3', 'scmc-on');
      }, wait: 4000 },
      { line: N3.at('twin'), say: '<b>デジタルツイン</b>はネットワークのモデルです。モデル上で港を2週間閉じると、OTIFは88%に落ち、迂回計画なら94%を保ちます。', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' ct twin'); ka.mark(a, A_TOPS, 't0 t3', 'scmc-on');
      }, wait: 4200 },
      { line: N3.at('gen'), say: '<b>生成AI</b>は計画担当者の「読む」仕事を助けます。300件の例外を要約し、メッセージを下書きします。人が確認して送ります。', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' gen twin'); ka.mark(a, A_TOPS, A_TOPS, 'scmc-on');
      }, wait: 4000 },
      { line: N3.at('h4', 'guard'), say: 'ガードレール：注文とお金は<b>人が承認</b>し、予測は説明でき、精度のドリフトを監視し、データを最優先にします。', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' gen guard'); ka.mark(a, A_TOPS, '', 'scmc-on');
      }, wait: 4200 },
      { line: N3.at('guard'), say: '判断を選び、KPIを選び、ベースラインと比べて試験導入します。それから<b>拡大</b>します。', run: function (a) {
        ka.paint(a, A_TOPS + ' ' + A_USES + ' cap base e0 e1 el0 el1 bias ssc moral'); ka.mark(a, A_TOPS, 't0', 'scmc-on');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scm-risk': {
      facts: [
        ['TTR', '復旧時間：止まった拠点やサプライヤーが元の生産量に戻るまでの期間。'],
        ['TTS', '存続時間：その供給元なしで、在庫や代替手段により需要に応えられる期間。'],
        ['単一ソース', 'ある部品の認定サプライヤーが1社だけの状態。選択の結果のことも、他にない場合もある。'],
        ['ティアnのマッピング', 'サプライヤーのサプライヤーを調べ、隠れた共有の供給元を見つけること。'],
        ['BCP', '事業継続計画：混乱の中でも重要な業務を続ける方法。']
      ],
      pitfalls: [
        'ティア1だけを調べ、共有のティア2工場を見落とす。',
        '無防備な少数の部品ではなく、全部品にバッファ在庫を積む。',
        '第2供給元を書類上だけ認定し、発注しないので、いざという時に増産できない。'
      ],
      uses: [
        '危険にさらされる売上で部品を順位づけする年次のリスクレビュー。',
        'CFOに複数購買の投資判断を説明する。',
        '台風シーズンなど予想されるリスクの前に、戦略在庫を持つ部品を選ぶ。'
      ],
      interview: [
        { q: 'サプライチェーンで最もリスクの高い部品をどう見つけますか？', a: '部品ごとに復旧時間と存続時間を見積もります。復旧が存続より長い所では、その差に部品に依存する売上を掛けます。その数字で順位をつけます。' },
        { q: '複数購買は常に良いですか？', a: 'いいえ。費用がかかり、数量が分かれて価格交渉力が弱まることもあり、準備を保つには実際の発注が必要です。無防備さに見合う所で使います。' }
      ]
    },
    'scm-trade': {
      facts: [
        ['インコタームズ2020', 'ICCの現行の11の貿易条件：EXW、FCA、CPT、CIP、DAP、DPU、DDP、FAS、FOB、CFR、CIF。'],
        ['FOB / CIF', '海上・内陸水路用の規則。どちらも積み地の港で本船に積んだ時点でリスクが移る。'],
        ['HSコード', '統一システム：世界の税関が使う共通の6桁の品目分類。'],
        ['陸揚げ原価', '商品価格に運賃、保険、関税、手数料、荷役を加えた、自社拠点に届くまでの費用。'],
        ['EPA', '経済連携協定：原産地規則を満たす品の関税を下げられる。']
      ],
      pitfalls: [
        'CIFなら売り手が最後までリスクを負うと考える。リスクは船積み時に移る。',
        '内陸のデポで引き渡すコンテナ貨物にFOBを使う。FCAの方が合う。',
        'コードだけを書き、指定場所を正確に書かない。'
      ],
      uses: [
        '単価ではなく陸揚げ原価で2社のサプライヤーを比べる。',
        '新しい供給契約で誰が貨物に保険をかけるかを決める。',
        '低い関税を受けるための原産地規則の書類がそろっているか確認する。'
      ],
      interview: [
        { q: 'CIFでは、船が海上にある間のリスクは誰が負いますか？', a: '買い手です。売り手は仕向け港までの運賃と最低限の保険を払いますが、リスクは積み地の港で本船に積んだ時点で移ります。' },
        { q: 'インコタームズが扱わないことは何ですか？', a: '所有権がいつ移るか、支払いの方法と時期、契約違反時の扱いは決めていません。それらは売買契約で決めます。' }
      ]
    },
    'scm-ai': {
      facts: [
        ['ML予測', '価格、販促、天気などの要因が需要をどう変えるかを学ぶモデル。'],
        ['コントロールタワー', '注文、在庫、出荷を共有して見渡し、警告と遅延予測を出す仕組み。'],
        ['デジタルツイン', '計画や混乱を安全に試すための、サプライネットワークのモデル。'],
        ['モデルのドリフト', '世界が学習データから離れていくにつれ、精度が落ちること。'],
        ['ヒューマン・イン・ザ・ループ', 'お金や顧客に影響する行動を、人が確認して承認すること。']
      ],
      pitfalls: [
        '改善すべき判断とKPIを決める前にAIツールを買う。',
        '汚れたデータで学習する：誤ったリードタイムや、需要が低く見える欠品。',
        'モデルに人の確認なしで発注やメッセージ送信をさせる。'
      ],
      uses: [
        '1カテゴリで機械学習予測を試験導入し、現行の予測と比べる。',
        '出荷が遅れる前に計画担当者へ知らせる到着予測。',
        '計画担当者向けに例外リストを要約する生成AIアシスタント。'
      ],
      interview: [
        { q: 'AI予測に価値があるとどう証明しますか？', a: '同じ品目で現行の予測と並行して動かし、学習に使っていない月で誤差とバイアスを測り、改善を安全在庫とサービスに換算します。' },
        { q: '計画アシスタントにどんなガードレールを付けますか？', a: '注文とメッセージは人が承認し、出力は使ったデータを示し、精度のドリフトを監視し、アクセス権は読み取るシステムと同じルールにします。' }
      ]
    }
  });
})();
