/* Food & Beverage track: Intermediate lessons (level 'mid'): menu engineering, the order-to-kitchen-to-HQ
 * systems (the sample architecture), and actual vs theoretical food cost.
 * Reuses the stage kit window.TFOODBEV from core.js. Stage is 800 x 450 px. Notes panel: steps find their
 * lines by key with at(). Every step paints its full end state with st.paint(). Every number on stage comes
 * from the fixed data below, with checks that throw if it drifts. Every class and id starts with tfoodbevera-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFOODBEV;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 1. Menu engineering ======================= */
  (function () {
    var st = K.stage('tfoodbevera-m1-');
    var I = st.I;
    var nt = K.notes('menu-engineering', [
      ['h1', '# メニューエンジニアリング: どの料理が居場所を稼いでいるか'],
      ['cm', '貢献利益（CM）= 価格 − 1皿の食材費'],
      ['mix', 'メニューミックス% = その料理の皿数 ÷ 全皿数'],
      ['avg', 'CMが高い: 1皿あたりの平均CMより上'],
      ['pop', '人気: ミックス%が均等シェア（1 ÷ 品数）の70%以上'],
      ['', ''],
      ['h2', '# 4つのグループ'],
      ['star', '- スター: 人気、CM高い → 残す、品質を守る'],
      ['plow', '- プラウホース: 人気、CM低い → 原価を見直す、付け合わせを小さく'],
      ['puzzle', '- パズル: CM高い、売れない → 良い位置へ、名前を変える'],
      ['dog', '- ドッグ: CM低い、売れない → 入れ替えるか外す'],
      ['', ''],
      ['take', '→ 原価率だけでなく、稼いだ円と売れた皿数で料理を判断する']
    ]);
    var at = nt.at;
    /* one month at Izakaya Tsubame: [dish, price, food cost per plate, plates sold] */
    var D = [['唐揚げ', 680, 190, 900], ['枝豆', 380, 80, 700], ['刺身盛り合わせ', 1480, 620, 360],
      ['焼き鳥セット', 980, 330, 650], ['ポテトサラダ', 480, 150, 250], ['ほっけ焼き', 880, 300, 180],
      ['和牛たたき', 1680, 800, 120], ['豆腐サラダ', 580, 170, 190]];
    var N = D.length;
    var CM = D.map(function (d) { return d[1] - d[2]; });
    var TOT = sum(D.map(function (d) { return d[3]; }));
    var MIX = D.map(function (d) { return d[3] / TOT; });
    var TH = 0.7 / N;
    var CMT = sum(D.map(function (d, k) { return CM[k] * d[3]; }));
    var AVG = CMT / TOT;
    var GRP = D.map(function (d, k) { var p = MIX[k] >= TH, h = CM[k] > AVG; return p ? (h ? 'star' : 'plow') : (h ? 'puzzle' : 'dog'); });
    if (TOT !== 3350 || CMT !== 1753500 || Math.round(AVG) !== 523 || GRP.join(' ') !== 'plow plow star star dog puzzle puzzle dog' ||
      Math.round(TH * 10000) !== 875) throw new Error('menu-engineering: data');
    var TONE = { star: 'green', plow: 'amber', puzzle: 'blue', dog: 'red' };
    /* chart area */
    var L = 420, R = 770, T = 90, B = 300;
    var xp = function (m) { return Math.round(L + m / 0.30 * (R - L)); };
    var yp = function (c) { return Math.round(B - (c - 200) / 750 * (B - T)); };
    var TX = xp(TH), AY = yp(AVG);
    var table = function (showCM, hi) {
      var head = ['#', '料理', '価格', '原価', '皿数'].concat(showCM ? ['CM'] : []);
      var rows = D.map(function (d, k) {
        var r = [String(k + 1), d[0], yen(d[1]), yen(d[2]), String(d[3])];
        if (showCM) r.push('<b>' + yen(CM[k]) + '</b>');
        return r;
      });
      return hd('つばめのメニュー · ひと月') + K.table(head, rows, hi);
    };
    var dots = range(N).map(function (k) { return 'd' + k; }).join(' ');
    var CHART = 'ax ay cap ' + dots;
    var Q = 'q0 q1 q2 q3';
    var tone = function (a, groups) {
      range(N).forEach(function (k) { st.tone(a, 'd' + k, groups && groups.indexOf(GRP[k]) >= 0 ? TONE[GRP[k]] : 'gray'); });
    };
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var tbl = function (a, cm, hi) { st.text(a, 'tbl', table(cm, hi)); };
    S.push({
      level: 'mid', id: 'menu-engineering', title: 'メニューエンジニアリング', pillar: 'プロセス', file: 'menu-engineering.md',
      tag: 'すべての料理を<b>売れた皿数</b>と<b>1皿で稼ぐ円</b>でプロットすると、メニューは自然に4つのグループに分かれます。',
      code: nt.code,
      html:
        I('tbl', 20, 48, '', { w: 372, cls: 'card gray tfoodbevera-card' }) +
        I('cap', L, 40, '↑ 1皿のCM · → メニューミックス%', { w: 350, cls: 'tfoodbevera-cap' }) +
        I('ax', L, B, '', { w: R - L, h: 2, cls: 'tfoodbevera-axis' }) +
        I('ay', L, T, '', { w: 2, h: B - T, cls: 'tfoodbevera-tick' }) +
        I('hl', L, AY, '', { w: R - L, h: 2, cls: 'tfoodbevera-hline' }) +
        I('hlt', R - 150, AY - 22, '平均CM ' + yen(Math.round(AVG)), { w: 150, cls: 'tfoodbevera-cap tfoodbevera-r' }) +
        I('vl', TX, T, '', { w: 2, h: B - T, cls: 'tfoodbevera-vline' }) +
        I('vlt', TX + 6, B - 22, 'しきい値 ' + pct(TH, 2), { w: 130, cls: 'tfoodbevera-cap' }) +
        D.map(function (d, k) { return I('d' + k, xp(MIX[k]) - 12, yp(CM[k]) - 12, String(k + 1), { w: 24, h: 24, cls: 'tfoodbevera-dot' }); }).join('') +
        I('q0', TX + 6, 62, 'スター', { w: 120, cls: 'tfoodbevera-tag green' }) +
        I('q1', TX + 6, 308, 'プラウホース', { w: 120, cls: 'tfoodbevera-tag amber' }) +
        I('q2', L - 4, 62, 'パズル', { w: TX - L, cls: 'tfoodbevera-tag blue' }) +
        I('q3', L - 4, 308, 'ドッグ', { w: TX - L, cls: 'tfoodbevera-tag red' }) +
        I('note', 20, 342, '', { w: 760, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>原価率だけでなく、稼いだ円と売れた皿数で料理を判断する</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1'), say: 'つばめは8品を売っています。メニューのスペースは限られているので、どの料理も<b>居場所を稼ぐ</b>必要があります。まずPOSの販売データから。', run: function (a) {
          tbl(a, false, -1);
          note(a, '1皿の価格と食材費はレシピカードから、売れた皿数はPOSから。');
          st.paint(a, 'tbl note');
        }, wait: 3800 },
        { line: at('cm'), say: '各料理の<b>貢献利益</b>（CM）= 価格 − 食材費。和牛たたきは1皿 ' + yen(CM[6]) + ' 残り、枝豆はわずか ' + yen(CM[1]) + '.', run: function (a) {
          tbl(a, true, -1);
          note(a, 'CMは、1皿が人件費、家賃、利益に向けて加える円。');
          st.paint(a, 'tbl note');
        }, wait: 3800 },
        { line: at('mix'), say: '料理ごとに点になります: 横が<b>メニューミックス%</b>、縦がCM。唐揚げは ' + pct(MIX[0], 1) + ' （全 ' + TOT + ' 皿中）です。', run: function (a) {
          tbl(a, true, -1); tone(a, null);
          note(a, '点の中の数字は表の行番号です。');
          st.paint(a, 'tbl ' + CHART + ' note');
        }, wait: 3800 },
        { line: at('avg'), say: '1皿あたりの<b>平均CM</b>は ' + yen(Math.round(AVG)) + ' （CMの合計 ÷ 全皿数）。線より上の点は平均より稼いでいます。', run: function (a) {
          tbl(a, true, -1); tone(a, null);
          note(a, 'CM合計 ' + yen(CMT) + ' ÷ ' + TOT + ' 皿。唐揚げは ' + yen(CM[0]) + 'で、線のすぐ下にあります。');
          st.paint(a, 'tbl ' + CHART + ' hl hlt note');
        }, wait: 4000 },
        { line: at('pop'), say: 'メニューが ' + N + ' 品なら均等シェアは ' + pct(1 / N, 1) + '。その70%以上で<b>人気</b>とみなします: ' + pct(TH, 2) + ' （皿数比）。', run: function (a) {
          tbl(a, true, -1); tone(a, null);
          note(a, '70%ルールはメニューエンジニアリングでよく使われる慣習で、メニューが単純に真ん中で分かれないようにする。');
          st.paint(a, 'tbl ' + CHART + ' hl hlt vl vlt note');
        }, wait: 4000 },
        { line: at('h2', 'star'), say: '<b>スター</b>は人気があり、よく稼ぎます: 刺身盛り合わせと焼き鳥セット。残して、品質を落とさないこと。', run: function (a) {
          tbl(a, true, 2); tone(a, ['star']);
          note(a, 'スターにはメニューの一番良い位置と、それをすすめるスタッフがふさわしい。');
          st.paint(a, 'tbl ' + CHART + ' hl hlt vl vlt q0 note');
        }, wait: 4000 },
        { line: at('plow'), say: '<b>プラウホース</b>はよく売れるが1皿の稼ぎは小さい: 唐揚げと枝豆。付け合わせを少し小さくする、¥20の値上げなど、小さな変更が効きます。', run: function (a) {
          tbl(a, true, 0); tone(a, ['star', 'plow']);
          note(a, '唐揚げは ' + D[0][3] + ' 皿売れる: 1皿あたりCMが¥30増えると、増える利益は ' + yen(30 * D[0][3]) + ' （月額）。');
          st.paint(a, 'tbl ' + CHART + ' hl hlt vl vlt q0 q1 note');
        }, wait: 4200 },
        { line: at('puzzle'), say: '<b>パズル</b>はよく稼ぐが注文が少ない: ほっけ焼きと和牛たたき。良い位置、写真、スタッフのひと言を与えます。', run: function (a) {
          tbl(a, true, 6); tone(a, ['star', 'plow', 'puzzle']);
          note(a, '和牛たたきの原価率は ' + pct(D[6][2] / D[6][1]) + 'でメニューで「最悪」なのに、CMは最も高い: ' + yen(CM[6]) + '.');
          st.paint(a, 'tbl ' + CHART + ' hl hlt vl vlt q0 q1 q2 note');
        }, wait: 4200 },
        { line: at('dog'), say: '<b>ドッグ</b>は売れず、稼ぎも小さい: ポテトサラダと豆腐サラダ。入れ替えるか、お客様が本当に期待している場合だけ1品残します。', run: function (a) {
          tbl(a, true, 4); tone(a, ['star', 'plow', 'puzzle', 'dog']);
          note(a, '誰も注文しなくても、どの料理も仕込みの時間、在庫、冷蔵庫のスペースを使う。');
          st.paint(a, 'tbl ' + CHART + ' hl hlt vl vlt ' + Q + ' note');
        }, wait: 4000 },
        { line: at('take'), say: '原価率が一番高い料理を外していたら、パズルを消していたことになります。料理は<b>円と皿数</b>で判断し、季節ごとにやり直しましょう。', run: function (a) {
          tbl(a, true, -1); tone(a, ['star', 'plow', 'puzzle', 'dog']);
          note(a, '枝豆は原価率が最も低い（' + pct(D[1][2] / D[1][1]) + '）のにCMも最も低い: 原価率だけを見ると判断を誤る。');
          st.paint(a, 'tbl ' + CHART + ' hl hlt vl vlt ' + Q + ' note moral');
        }, wait: 4000 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'menu-engineering': {
        facts: [['貢献利益（CM）', 'メニュー価格 − 1皿の食材費: 人件費や家賃の前に1皿が加える円。'],
          ['メニューミックス%', 'その料理の皿数 ÷ 同じグループ・同じ期間に売れた全皿数。'],
          ['70%ルール', 'ミックス%が均等シェア（1 ÷ 品数）の70%以上なら人気とみなす。'],
          ['スター、プラウホース、パズル、ドッグ', '古典的なメニューエンジニアリング表の4つのグループ。'],
          ['レシピカード', '1皿の標準の材料、分量、原価。CMのもとになる。']],
        pitfalls: ['原価率は高いが、実は1皿で最も多くの円を稼ぐ料理を外す。',
          '飲み物、メイン、デザートを1つの表に混ぜる: 互いに競合する料理どうしで比べる。',
          '仕入価格が動いた後も、1年前のレシピ原価を使う。'],
        uses: ['チェーンや単独店の季節ごとのメニュー見直し。', 'タブレットメニューでどの料理に写真と一番上の位置を与えるか決める。',
          'メニューを刷り直す前に、プラウホースで値上げを試す。'],
        interview: [{ q: '10品のメニューで、ある料理が1,000皿中50皿売れ、CMは平均より上です。どのグループで、どうしますか？',
          a: '均等シェア10%、しきい値7%。50 ÷ 1,000 = 5%なので人気ではない。CMが高く人気が低い = パズル: 良い位置に移し、写真やスタッフのひと言を加え、もう一度測る。' }]
      }
    });
  })();

  /* ======================= 2. From order to kitchen to HQ (sample architecture) ======================= */
  (function () {
    var st = K.stage('tfoodbevera-m2-');
    var I = st.I;
    var nt = K.notes('order-to-kitchen', [
      ['h1', '# 注文から料理、データまで（参考アーキテクチャ）'],
      ['qr', 'お客様がテーブルのQRコードやタブレットで注文（セルフオーダー）'],
      ['pos', 'POS: すべての注文、テーブル、会計の記録'],
      ['kds', 'KDS: 厨房の画面が各品目を担当の持ち場に送る'],
      ['time', '提供時間: 注文送信 → 料理完成 · 目標15分'],
      ['pay', '会計: 現金、カード、QRコード、交通系ICカード'],
      ['app', 'デリバリーアプリはタブレットかAPI連携で注文を送る'],
      ['hq', '毎晩: 売上、品目、時間を本部へ'],
      ['inv', '在庫と発注: 売上 × レシピ → 何を買うか'],
      ['bi', 'BIダッシュボード: 店舗ごとの売上、FLコスト、提供時間'],
      ['', ''],
      ['take', '→ POSが中心: そこで品目データが間違うと、どのレポートも間違う']
    ]);
    var at = nt.at;
    /* nodes: [key, title, sub, col, row, tone] */
    var C0 = 16, CW = 160, CG = 196, R0 = 48, RH = 64, RG = 92;
    var NODES = [['n0', 'テーブルQR · タブレット', 'お客様が注文', 0, 0, 'blue'], ['n1', 'デリバリーアプリ', 'APIで注文', 0, 1, 'purple'],
      ['n3', 'KDS', '焼き場 · フライヤー · ドリンク', 2, 0, 'amber'], ['n4', '会計', 'カード · QR · IC', 2, 1, 'green'],
      ['n5', '本部データ基盤', '全店舗、毎晩', 1, 2, 'gray'], ['n6', '在庫と発注', '在庫 · 発注書', 0, 2, 'red'],
      ['n7', 'BIダッシュボード', '売上 · FL · 提供時間', 2, 2, 'blue']];
    var cx = function (c) { return C0 + c * CG; }, ry = function (r) { return R0 + r * RG; };
    var midY = function (r) { return ry(r) + RH / 2; };
    /* ticket times of six dinner orders, minutes */
    var TT = [9, 11, 14, 10, 16, 12], TGT = 15;
    var TAVG = sum(TT) / TT.length, OVER = TT.filter(function (t) { return t > TGT; }).length;
    /* inventory: karaage plates forecast × chicken per plate */
    var PLATES = 120, GRAM = 150, NEED = PLATES * GRAM / 1000, ONHAND = 6, PAR = 25, ORDER = PAR - ONHAND;
    if (TAVG !== 12 || OVER !== 1 || NEED !== 18 || ORDER !== 19) throw new Error('order-to-kitchen: data');
    var WIRES = {
      w0: 'M ' + (cx(0) + CW + 2) + ' ' + midY(0) + ' L ' + (cx(1) - 2) + ' ' + midY(0),
      w1: 'M ' + (cx(0) + CW + 2) + ' ' + midY(1) + ' L ' + (cx(1) - 2) + ' ' + midY(1),
      w2: 'M ' + (cx(1) + CW + 2) + ' ' + midY(0) + ' L ' + (cx(2) - 2) + ' ' + midY(0),
      w3: 'M ' + (cx(1) + CW + 2) + ' ' + midY(1) + ' L ' + (cx(2) - 2) + ' ' + midY(1),
      w4: 'M ' + (cx(1) + CW / 2) + ' ' + (ry(1) + RH + 2) + ' L ' + (cx(1) + CW / 2) + ' ' + (ry(2) - 2),
      w5: 'M ' + (cx(1) - 2) + ' ' + midY(2) + ' L ' + (cx(0) + CW + 2) + ' ' + midY(2),
      w6: 'M ' + (cx(1) + CW + 2) + ' ' + midY(2) + ' L ' + (cx(2) - 2) + ' ' + midY(2)
    };
    var chips = TT.map(function (t) { return '<span class="chip' + (t > TGT ? ' tfoodbevera-late' : '') + '">' + t + '</span>'; }).join(' ');
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var on = function (a, keys) { st.mark(a, 'n0 n1 n2 n3 n4 n5 n6 n7', keys, 'tfoodbevera-on'); };
    var pk = function (a, from, to, label, d) { a.later(d || 0, function () { a.send(st.id(from), st.id(to), label); }); };
    var A1 = 'n0 n2 w0', A2 = A1 + ' n3 w2', A3 = A2 + ' tt', A4 = A3 + ' n4 w3', A5 = A4 + ' n1 w1', A6 = A5 + ' n5 w4',
      A7 = A6 + ' n6 w5 iv', A8 = A7 + ' n7 w6';
    S.push({
      level: 'mid', id: 'order-to-kitchen', title: '注文から厨房、本部まで', pillar: 'システム', file: 'order-to-kitchen.md',
      tag: '1つの注文は料理になるまでに<b>5つのシステム</b>を通り、そのすべての中心にPOSがあります。',
      code: nt.code,
      html:
        LL.svg(Object.keys(WIRES).map(function (k) { return st.W(k, WIRES[k], {}); }).join('')) +
        NODES.map(function (n) { return I(n[0], cx(n[3]), ry(n[4]), K.node(n[1], n[2]), { w: CW, h: RH, cls: 'tfoodbevera-node ' + n[5] }); }).join('') +
        I('n2', cx(1), ry(0), K.node('POS', '注文 · テーブル · 品目 · 会計'), { w: CW, h: RG + RH, cls: 'tfoodbevera-node purple' }) +
        I('tt', 584, 48, hd('提供時間') + '<div class="tfoodbevera-chips">' + chips + '</div>' +
          li('平均 <b>' + TAVG.toFixed(1) + ' 分</b> · ' + OVER + ' 件遅延'), { w: 200, cls: 'card amber tfoodbevera-card' }) +
        I('iv', 584, 166, hd('明日: 鶏肉') + li(PLATES + ' × ' + GRAM + ' g = <b>' + NEED + ' kg</b> 必要') +
          li('基準在庫 ' + PAR + ' − ' + ONHAND + ' （手持ち）→ <b>' + ORDER + ' kg</b>'), { w: 200, cls: 'card red tfoodbevera-card' }) +
        I('note', 16, 330, '', { w: 768, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>POSが中心: そこで品目データが間違うと、どのレポートも間違う</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'qr'), say: 'お客様がテーブルの<b>QRコード</b>を読み取り、自分のスマホで唐揚げ2つとビールを注文します。スタッフを待つ必要はありません。', run: function (a) {
          note(a, 'セルフオーダーは品目、時刻、テーブルを正確に記録する。紙の伝票ではできなかったこと。');
          st.paint(a, 'n0 note'); on(a, 'n0');
        }, wait: 3600 },
        { line: at('pos'), say: '注文は<b>POS</b>（販売時点情報管理）に入ります。メニュー、価格、開いているすべてのテーブル、すべての会計を持っています。', run: function (a) {
          note(a, '品目コード、価格、税率はPOSのメニューマスタで設定する。他のすべてのシステムがそれを信頼する。');
          st.paint(a, A1 + ' note'); on(a, 'n2');
          pk(a, 'n0', 'n2', '注文');
        }, wait: 3800 },
        { line: at('kds'), say: 'POSは注文を<b>KDS</b>（キッチンディスプレイシステム）向けに分けます: 唐揚げはフライヤーの画面へ、ビールはドリンク場へ。', run: function (a) {
          note(a, '各持ち場は自分の品目だけを、順番どおりにタイマー付きで見る。紙の伝票をなくすこともない。');
          st.paint(a, A2 + ' note'); on(a, 'n3');
          pk(a, 'n2', 'n3', '唐揚げ ×2');
        }, wait: 3800 },
        { line: at('time'), say: 'KDSは<b>提供時間</b>を記録します: 注文送信から料理完成まで。今夜の平均は ' + TAVG.toFixed(1) + ' 分、 ' + TGT + ' 分を超えた注文: ' + OVER + '.', run: function (a) {
          note(a, '遅い注文は待っているお客様。店長は平均だけでなく、遅い注文を見る。');
          st.paint(a, A3 + ' note'); on(a, 'n3');
        }, wait: 4000 },
        { line: at('pay'), say: '最後は<b>会計</b>: 現金、カード、QRコード、交通系ICカード。POSがテーブルを締め、税と支払方法を記録します。', run: function (a) {
          note(a, 'キャッシュレスは方法ごとに手数料が違う。だから支払方法の構成比がコストに効く。');
          st.paint(a, A4 + ' note'); on(a, 'n4');
          pk(a, 'n2', 'n4', '¥');
        }, wait: 3800 },
        { line: at('app'), say: '<b>デリバリーアプリ</b>はもう一つの入口です。理想はPOSへの直接のAPI連携。そうでなければスタッフがタブレットから注文を打ち直します。', run: function (a) {
          note(a, '打ち直しはミスを生み、忙しいカウンターの画面が1枚増える。連携すればデリバリーもKDSに載る。');
          st.paint(a, A5 + ' note'); on(a, 'n1');
          pk(a, 'n1', 'n2', '注文');
        }, wait: 4000 },
        { line: at('hq'), say: '毎晩、POSは売上、品目、時間を<b>本部データ基盤</b>に送り、本部は翌朝にはすべての店舗を見られます。', run: function (a) {
          note(a, '今は多くのPOSがクラウドサービスなので、日中もデータを送る。');
          st.paint(a, A6 + ' note'); on(a, 'n5');
          pk(a, 'n2', 'n5', '売上');
        }, wait: 3800 },
        { line: at('inv'), say: '<b>在庫と発注</b>はレシピを使って売上を食材に変えます: 明日は鶏肉が ' + NEED + ' kg必要なので、発注は ' + ORDER + ' kgです。', run: function (a) {
          note(a, '<b>基準在庫（パー）</b>: 納品後に持っておく在庫量。発注量 = 基準在庫 − 手持ち。');
          st.paint(a, A7 + ' note'); on(a, 'n6');
          pk(a, 'n5', 'n6', '品目');
        }, wait: 4000 },
        { line: at('bi'), say: '<b>BIダッシュボード</b>はすべての店舗の売上、FLコスト、提供時間を示し、エリアマネージャーはどこへ先に行くべきか分かります。', run: function (a) {
          note(a, '店舗が見ているのと同じ数字を一段上から: 店舗を比べ、外れ値を見つける。');
          st.paint(a, A8 + ' note'); on(a, 'n7');
          pk(a, 'n5', 'n7', 'KPIs');
        }, wait: 3800 },
        { line: at('take'), say: 'すべては<b>POS</b>を通ります。そこで品目の設定が間違うと、厨房も在庫もレポートもすべて間違います。', run: function (a) {
          note(a, '新メニューの導入はデータの仕事でもある: 品目コード、価格、税、レシピ、KDSの振り分け。');
          st.paint(a, A8 + ' note moral'); on(a, 'n2');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'order-to-kitchen': {
        facts: [['POS（POSレジ）', '注文、テーブル、品目、税、会計を記録する。店舗データの中心。'],
          ['KDS（キッチンディスプレイシステム）', '各持ち場に品目を順番どおり、タイマー付きで表示する厨房の画面。'],
          ['セルフオーダー', 'お客様がテーブルのタブレットや、QRコードで自分のスマホから注文する。'],
          ['提供時間', '注文送信から料理完成までの時間。店長は平均だけでなく遅い注文を見る。'],
          ['基準在庫（パー）', '毎回の納品後に到達させる在庫量。発注量 = 基準在庫 − 手持ち。']],
        pitfalls: ['レシピを登録せずに新しい料理をPOSに載せ、在庫と原価のレポートが狂う。',
          'デリバリー注文を手で打ち込む: ミスが出て、提供時間も残らない。',
          'グラフはたくさんあるが、それを見て動く担当者がいないダッシュボード。'],
        uses: ['チェーンのPOS、KDS、セルフオーダーの組み合わせを選ぶ。', '店舗から本部への毎晩のデータ連携を設計する。',
          '店舗・曜日ごとに主要食材の基準在庫を決める。'],
        interview: [{ q: 'あるチェーンで、新メニュー導入以来すべての店舗の原価レポートが間違っているそうです。最初にどこを見ますか？',
          a: 'POSのメニューマスタとレシピの紐づけ: レシピがない、または間違ったレシピの新しい品目コードは理論原価を狂わせる。次に在庫の単位（kgかパックか）を確認する。' }]
      }
    });
  })();

  /* ======================= 3. Actual vs theoretical food cost ======================= */
  (function () {
    var st = K.stage('tfoodbevera-m3-');
    var I = st.I;
    var nt = K.notes('food-cost-gap', [
      ['h1', '# 実際原価と理論原価'],
      ['used', '使用高 = 期首在庫 + 仕入 − 期末在庫'],
      ['act', '実際原価率 = 使用高 ÷ 料理売上'],
      ['theo', '理論原価 = Σ（売れた皿数 × レシピ原価）÷ 料理売上'],
      ['gap', '差 = 実際 − 理論 · 目標は1〜2ポイント以内'],
      ['', ''],
      ['h2', '# 差はどこに隠れているか'],
      ['waste', '- ロス: 傷んだ在庫、焦がした料理、戻ってきた料理'],
      ['portion', '- レシピカードより多い盛り付け'],
      ['other', '- 記録されないまかない、在庫数や単価の誤り'],
      ['', ''],
      ['fix', '→ 主要品目を毎日数え、盛り付けを量り、ロスをすべて記録する'],
      ['take', '→ 差は、支払ったのにどのお客様も払わなかった食材']
    ]);
    var at = nt.at;
    var SALES = 5000000, OPEN = 400000, BUY = 1620000, CLOSE = 370000, THEO = 1500000;
    var USED = OPEN + BUY - CLOSE, ACT = USED / SALES, TH = THEO / SALES, GAP = USED - THEO;
    /* gap: [label, yen, tone] */
    var G = [['ロス', 60000, 'red'], ['盛りすぎ', 55000, 'amber'], ['まかない', 20000, 'purple'], ['数え間違い', 15000, 'gray']];
    if (USED !== 1650000 || Math.round(ACT * 1000) !== 330 || Math.round(TH * 1000) !== 300 || GAP !== 150000 ||
      sum(G.map(function (g) { return g[1]; })) !== GAP) throw new Error('food-cost-gap: data');
    var BX = 210, PXP = 16; /* 1 point = 16 px */
    var bw = function (p) { return Math.round(p * 100 * PXP); };
    var GX = 40, GS = 0.0048; /* ¥1 = 0.0048 px */
    var segs = (function () {
      var x = GX;
      return G.map(function (g, k) { var w = Math.round(g[1] * GS), h = I('g' + k, x, 252, '<b>' + yen(g[1]) + '</b><small>' + g[0] + '</small>', { w: w, h: 50, cls: 'tfoodbevera-seg ' + g[2] }); x += w; return h; }).join('');
    })();
    var TILES = 't0 o0 t1 o1 t2 o2 t3';
    var note = function (a, html) { st.text(a, 'note', li(html)); };
    var B1 = TILES + ' la ba', B2 = B1 + ' lt bt', B3 = B2 + ' gt';
    S.push({
      level: 'mid', id: 'food-cost-gap', title: '実際原価と理論原価', pillar: 'データ', file: 'food-cost-gap.md',
      tag: '食材費が本来<b>いくらであるべきだったか</b>と、<b>実際にいくらだったか</b>の差に、利益が漏れています。',
      code: nt.code,
      html:
        I('t0', 24, 48, K.tile('期首在庫', yen(OPEN)), { w: 150, cls: 'tfoodbevera-tile gray' }) +
        I('o0', 178, 66, '+', { w: 24, cls: 'tfoodbevera-op' }) +
        I('t1', 206, 48, K.tile('仕入', yen(BUY)), { w: 160, cls: 'tfoodbevera-tile blue' }) +
        I('o1', 370, 66, '−', { w: 24, cls: 'tfoodbevera-op' }) +
        I('t2', 398, 48, K.tile('期末在庫', yen(CLOSE)), { w: 150, cls: 'tfoodbevera-tile gray' }) +
        I('o2', 552, 66, '=', { w: 24, cls: 'tfoodbevera-op' }) +
        I('t3', 580, 48, K.tile('使用高', yen(USED), 'ひと月'), { w: 196, cls: 'tfoodbevera-tile red' }) +
        I('la', 24, 140, '実際 <b>' + pct(ACT, 1) + '</b>', { w: 180, h: 30, cls: 'tfoodbevera-blab' }) +
        I('ba', BX, 140, '', { w: bw(ACT), h: 30, cls: 'tfoodbevera-bar red' }) +
        I('lt', 24, 180, '理論 <b>' + pct(TH, 1) + '</b>', { w: 180, h: 30, cls: 'tfoodbevera-blab' }) +
        I('bt', BX, 180, '', { w: bw(TH), h: 30, cls: 'tfoodbevera-bar green' }) +
        I('gt', 566, 214, '差 ' + ((ACT - TH) * 100).toFixed(1) + ' ポイント = ' + yen(GAP), { w: 210, cls: 'tfoodbevera-tag red' }) +
        segs +
        I('note', 24, 318, '', { w: 752, cls: 'card gray tfoodbevera-card' }) +
        I('moral', 0, 398, '<span>差は、支払ったのにどのお客様も払わなかった食材</span>', { w: 800, cls: 'moral tfoodbevera-moral' }),
      steps: [
        { line: at('h1', 'used'), say: 'つばめは今月、実際にどれだけ食材を使ったのでしょう？ 在庫の棚卸しから始めます: <b>期首在庫</b>に、仕入れたものすべてを足します。', run: function (a) {
          note(a, '在庫は月末の夜に、仕入価格の円で数える。');
          st.paint(a, 't0 o0 t1 note');
        }, wait: 3600 },
        { line: at('used'), say: 'まだ棚に残る<b>期末在庫</b>を引くと、 ' + yen(USED) + ' 分の食材が使われました。', run: function (a) {
          note(a, '仕入だけでは誤解を招く: 30日に届いた大口の納品は、今月使った食材ではない。');
          st.paint(a, TILES + ' note');
        }, wait: 3600 },
        { line: at('act'), say: '料理の売上は ' + yen(SALES) + 'なので、<b>実際原価率</b>は ' + pct(ACT, 1) + '.', run: function (a) {
          note(a, 'この ' + pct(ACT, 1) + ' は良いのか？ まだ分からない: 本来いくらであるべきだったかを知る必要がある。');
          st.paint(a, B1 + ' note');
        }, wait: 3600 },
        { line: at('theo'), say: 'POSは売れた皿をすべて知っていて、レシピカードは1皿の原価を知っています。合わせると<b>理論原価</b>: ' + yen(THEO) + '、つまり' + pct(TH, 1) + '.', run: function (a) {
          note(a, '理論原価 = すべての皿がレシピカードどおりで、何も失われなかった場合の食材費。');
          st.paint(a, B2 + ' note');
        }, wait: 4000 },
        { line: at('gap'), say: '<b>差</b>は ' + ((ACT - TH) * 100).toFixed(1) + ' ポイント、今月の金額で ' + yen(GAP) + ' 。多くの経営者は1〜2ポイント以内を目指します。', run: function (a) {
          note(a, 'この店では月 ' + yen(GAP) + ' は年 ' + yen(GAP * 12) + ' : 正社員の調理師1人分を超える。');
          st.paint(a, B3 + ' note');
          a.flash(st.id('gt'));
        }, wait: 4000 },
        { line: at('h2', 'waste'), say: 'どこへ消えたのか？ 一番大きいのは<b>ロス</b>: 傷んだ在庫、焦がした料理、戻ってきた皿。', run: function (a) {
          note(a, 'ゴミ箱の横のタブレットでロスを記録: 品目、量、理由。記録がなければロスは見えない。');
          st.paint(a, B3 + ' g0 note');
        }, wait: 3800 },
        { line: at('portion'), say: '次は<b>盛り付け</b>: 忙しい夜、唐揚げが4個でなく5個で出ていました。', run: function (a) {
          note(a, '多くの皿に1個多いと、すぐに積み上がる。持ち場のはかりと盛り付け写真が役立つ。');
          st.paint(a, B3 + ' g0 g1 note');
        }, wait: 3800 },
        { line: at('other'), say: '残りは: 誰も記録しなかった<b>まかない</b>と、在庫数や単価の誤り。', run: function (a) {
          note(a, 'まかないは問題ない。記録すれば数字が正直になる。数え間違いは毎月の差を跳ねさせる。');
          st.paint(a, B3 + ' g0 g1 g2 g3 note');
        }, wait: 3800 },
        { line: at('fix'), say: '対策はシンプルな習慣です: <b>上位20品目</b>を毎日数え、盛り付けを量り、ロスをすべて記録する。', run: function (a) {
          note(a, '原価の大半は少数の品目（肉、魚、油）にある。それは頻繁に、残りは月に一度数える。');
          st.paint(a, B3 + ' g0 g1 g2 g3 note');
        }, wait: 3800 },
        { line: at('take'), say: '実際 − 理論は、<b>支払った</b>のにどのお客様も払わなかった食材です。原価率だけでなく、差を見ましょう。', run: function (a) {
          note(a, '原価率の上昇は、仕入価格（レシピ原価を直す）か、差の拡大（厨房を直す）のどちらか。');
          st.paint(a, B3 + ' g0 g1 g2 g3 note moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'food-cost-gap': {
        facts: [['使用高', '期首在庫 + 仕入 − 期末在庫（円）。'],
          ['実際原価率', '期間の使用高 ÷ 料理売上。'],
          ['理論原価', 'Σ 売れた皿数 × レシピ原価。本来かかるはずだった食材費。'],
          ['差異（ギャップ）', '実際 − 理論（ポイントまたは円）。ロス、盛り付け、誤りで失ったお金。'],
          ['廃棄記録', '捨てたすべての品目を、量と理由とともに記録したもの。']],
        pitfalls: ['仕入を原価として使い、納品日によって%が跳ねる。',
          '古い価格のレシピカードで、理論原価が狂う。',
          '毎月違う単位で在庫を数える（ある月はkg、次の月はパック）。'],
        uses: ['店舗ごとの月次の原価レビュー。', '差の大半を生んでいる持ち場や品目を見つける。',
          '店長の目標に差の目標値を入れる。'],
        interview: [{ q: '料理売上¥4M、期首在庫¥300k、仕入¥1.35M、期末在庫¥250k、理論原価¥1.28M。実際原価率、理論原価率、差はいくつですか？',
          a: '使用高 = ¥1.4M → 実際35%。理論 = ¥1.28M → 32%。差 = 3ポイント = ¥120,000。まずロスと盛り付けを見る。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
