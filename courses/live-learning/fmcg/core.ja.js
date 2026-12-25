/* Consumer Goods & FMCG track: Foundations lessons (level 'core'): how a maker makes money, brands and
 * portfolios, route to market, sell-in vs sell-out. Also defines the small stage kit (window.TFMCG) that the
 * other three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires), so jumping lands on the same picture as playback. Every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tfmcg-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';

  /* ---------------- kit (shared with intermediate.js, advanced.js, realworld.js) ---------------- */
  var TONES = 'gray blue green red amber purple';
  var group = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var K = {
    TONES: TONES,
    n: function (n) { return (n < 0 ? '−' : '') + group(n); },
    yen: function (n) { return (n < 0 ? '−' : '') + '¥' + group(n); },
    /* ¥ with one decimal for millions / billions: m(2.6) -> ¥2.6M */
    m: function (n, unit) { return (n < 0 ? '−' : '') + '¥' + (Math.round(Math.abs(n) * 10) / 10).toFixed(Math.abs(n) % 1 ? 1 : 0) + (unit || 'M'); },
    pct: function (x, d) { return (x * 100).toFixed(d || 0) + '%'; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tfmcg-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    row: function (label, value, cls) { return '<div class="tfmcg-row' + (cls ? ' ' + cls : '') + '"><small>' + label + '</small><b>' + value + '</b></div>'; },
    tile: function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); },
    node: function (title, sub) { return '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''); },
    /* notes panel: pairs of [key, line]; at('key', ...) -> line indexes; throws on an unknown key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0 || !arguments[k]) throw new Error('fmcg ' + name + ': no notes line ' + arguments[k]);
            out.push(i);
          }
          return out;
        }
      };
    },
    /* a lesson stage: items and wires get the prefix; paint(a, 'k1 k2 w1') shows / draws exactly those keys */
    stage: function (pre) {
      var items = [], wires = [];
      var id = function (k) { return pre + k; };
      var list = function (ks) { return (typeof ks === 'string' ? ks.split(/\s+/) : ks).filter(Boolean); };
      var ids = function (ks) { return list(ks).map(id).join(' '); };
      return {
        id: id, ids: ids,
        I: function (k, x, y, html, o) {
          o = o || {};
          items.push(k);
          return LL.item(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
        },
        W: function (k, d, o) { wires.push(k); return LL.wire(pre + k, d, o || {}); },
        paint: function (a, on) {
          var keep = {};
          list(on).forEach(function (k) {
            if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('fmcg ' + pre + ': unknown key ' + k);
            keep[k] = 1;
          });
          var off = items.filter(function (k) { return !keep[k]; });
          var show = items.filter(function (k) { return keep[k]; });
          if (off.length) a.hide(ids(off));
          if (show.length) a.show(ids(show));
          wires.forEach(function (k) { if (keep[k]) a.draw(pre + k); else a.rm(pre + k, 'drawn'); });
        },
        text: function (a, k, html) { a.text(ids(k), html); },
        tone: function (a, ks, t) { a.rm(ids(ks), TONES); if (t) a.add(ids(ks), t); },
        /* add class c to exactly the keys in `on` among `all` */
        mark: function (a, all, on, c) {
          var keep = {};
          list(on).forEach(function (k) { keep[k] = 1; });
          list(all).forEach(function (k) { if (keep[k]) a.add(id(k), c); else a.rm(id(k), c); });
        }
      };
    }
  };
  window.TFMCG = K;

  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];

  /* ======================= 1. How an FMCG maker makes money ======================= */
  (function () {
    var st = K.stage('tfmcg-c1-');
    var I = st.I;
    var nt = K.notes('maker-pnl', [
      ['h1', '# FMCGメーカーのもうけ方'],
      ['gross', '総売上：希望出荷価格で請求'],
      ['trade', '- 販促費：取引先に払う値引きや協賛金'],
      ['net', '純売上 = 総売上 − 販促費'],
      ['', ''],
      ['h2', '# 純売上より下'],
      ['cogs', '- 売上原価：原材料、包装、工場'],
      ['gp', '粗利益 = 純売上 − 売上原価'],
      ['ap', '- 広告宣伝・販促（A&P）：買い物客を引き寄せる'],
      ['sga', '- 販売管理費：営業、物流、本社'],
      ['op', '営業利益 = 粗利益 − A&P − 販管費'],
      ['', ''],
      ['h3', '# 星野ブランズ、出荷価格 ¥1,000 あたり'],
      ['ex', '純売上 ¥800・粗利益 ¥400・利益 ¥120'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', '取引先に押し込み、買い物客を引き寄せる']
    ]);
    var at = nt.at;
    /* per ¥1,000 at list price: [label, amount (negative = cost), tone]; totals are computed */
    var WF = [['総売上', 1000, 'blue'], ['販促費', -200, 'red'], ['純売上', 0, 'blue'], ['売上原価', -400, 'gray'],
      ['粗利益', 0, 'green'], ['広告宣伝', -120, 'amber'], ['販売管理費', -160, 'amber'], ['営業利益', 0, 'purple']];
    var NET = WF[0][1] + WF[1][1];
    var GP = NET + WF[3][1];
    var OP = GP + WF[5][1] + WF[6][1];
    if (NET !== 800 || GP !== 400 || OP !== 120 || GP / NET !== 0.5 || OP / NET !== 0.15 || -WF[1][1] / WF[0][1] !== 0.2) throw new Error('maker-pnl: data');
    var SPAN = [], run = 0, VAL = [];
    WF.forEach(function (w, k) {
      if (w[1] > 0) { SPAN.push([0, w[1]]); run = w[1]; VAL.push(w[1]); }
      else if (w[1] === 0) { SPAN.push([0, run]); VAL.push(run); }
      else { SPAN.push([run + w[1], run]); run += w[1]; VAL.push(w[1]); }
    });
    if (VAL[2] !== NET || VAL[4] !== GP || VAL[7] !== OP) throw new Error('maker-pnl: waterfall');
    var BASE = 330, SC = 0.25, X0 = 22, DX = 70, CW = 52;
    var cols = range(8).map(function (k) { return 'col' + k + ' val' + k + ' xl' + k; });
    var upto = function (n) { return cols.slice(0, n + 1).join(' ') + ' axis cap side'; };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'core', id: 'maker-pnl', title: 'FMCGメーカーのもうけ方', pillar: 'ビジネス', file: 'maker-pnl.md',
      tag: 'メーカーは出荷価格で請求し、1円も稼ぐ前にその<b>5分の1</b>を取引先に戻します。',
      code: nt.code,
      html:
        I('axis', X0 - 8, BASE, '', { w: 7 * DX + CW + 16, h: 2, cls: 'tfmcg-axis' }) +
        WF.map(function (w, k) {
          var lo = SPAN[k][0], hi = SPAN[k][1], x = X0 + k * DX;
          return I('col' + k, x, Math.round(BASE - hi * SC), '', { w: CW, h: Math.max(4, Math.round((hi - lo) * SC)), cls: 'tfmcg-col ' + w[2] }) +
            I('val' + k, x - 9, Math.round(BASE - hi * SC) - 19, yen(VAL[k]), { w: CW + 18, cls: 'tfmcg-val' }) +
            I('xl' + k, x - 8, BASE + 7, w[0], { w: CW + 16, cls: 'tfmcg-xl' });
        }).join('') +
        I('cap', 22, 26, '星野ブランズ：出荷価格で ¥1,000 分のスナック', { w: 560, cls: 'tfmcg-cap' }) +
        I('side', 598, 50, '', { w: 190, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>取引先に押し込み、買い物客を棚に引き寄せる</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'gross'), say: '星野ブランズ（架空のスナック・飲料メーカー）は出荷価格で <b>' + yen(WF[0][1]) + '</b>分の商品を請求します。これが<b>総売上</b>です。', run: function (a) {
          side(a, '総売上', ['出荷価格 × 出荷ケース数。', '顧客は買い物客ではなく<b>取引先</b>（卸と小売）。']);
          st.paint(a, upto(0));
        }, wait: 3600 },
        { line: at('trade'), say: 'すぐに <b>' + yen(-WF[1][1]) + '</b>が<b>販促費</b>として戻ります。値引き、リベート、陳列や導入の協賛金です。', run: function (a) {
          side(a, '販促費', ['商品そのものの次に大きなコストになることが多い。', pct(-WF[1][1] / WF[0][1]) + ' が総売上に占める割合（この例）。']);
          st.paint(a, upto(1));
          a.flash(st.id('col1'));
        }, wait: 3800 },
        { line: at('net'), say: '残りが<b>純売上</b>： ' + yen(NET) + '。決算書のトップラインはこの数字です。', run: function (a) {
          side(a, '純売上', ['純収益とも呼ぶ。', 'グロス・トゥ・ネット：出荷価格と実際の稼ぎの差。']);
          st.paint(a, upto(2));
        }, wait: 3600 },
        { line: at('h2', 'cogs'), say: 'スナックを作るコストは <b>' + yen(-WF[3][1]) + '</b>：原材料、包装、工場の人件費とエネルギーです。', run: function (a) {
          side(a, '売上原価', ['原油、穀物、為替で上下する。', 'メーカーが小売に値上げを頼む理由の一つ。']);
          st.paint(a, upto(3));
        }, wait: 3600 },
        { line: at('gp'), say: '<b>粗利益</b>は ' + yen(GP) + '、つまり ' + pct(GP / NET) + ' が純売上に対する割合です。ブランド品のメーカーは1円あたりで小売よりずっと多く稼ぎます。', run: function (a) {
          side(a, '粗利益', ['ブランド品には価格プレミアムがある。', 'そのプレミアムでブランド自体を支える。']);
          st.paint(a, upto(4));
          a.flash(st.id('col4'));
        }, wait: 3800 },
        { line: at('ap'), say: '<b>広告宣伝・販促</b>（A&amp;P）に ' + yen(-WF[5][1]) + '：テレビ、デジタル広告、サンプリング。買い物客が名指しで選ぶブランドを育てます。', run: function (a) {
          side(a, 'A&amp;P', ['取引先ではなく<b>買い物客</b>に使うお金。', '長く削るとブランドは弱る。']);
          st.paint(a, upto(5));
        }, wait: 3800 },
        { line: at('sga'), say: '<b>販売管理費</b>に ' + yen(-WF[6][1]) + '：主要取引先の担当、営業、物流、本社です。', run: function (a) {
          side(a, '販売管理費', ['トラックドライバー不足で物流費が上昇。', '営業チームは取引先の数だけお金がかかる。']);
          st.paint(a, upto(6));
        }, wait: 3600 },
        { line: at('op', 'h3', 'ex'), say: '<b>営業利益</b>は ' + yen(OP) + '：' + pct(OP / NET) + ' （純売上比）、 ' + pct(OP / WF[0][1]) + ' （出荷価格ベース）。', run: function (a) {
          side(a, '営業利益', [row('純売上', yen(NET)) + row('粗利益率', pct(GP / NET)) + row('営業利益率', pct(OP / NET), 'tfmcg-sum')]);
          st.paint(a, upto(7));
          a.flash(st.id('col7'));
        }, wait: 4000 },
        { line: at('h4', 'take'), say: '大きなてこは2つ。<b>販促費が商品を店に押し込み</b>、<b>A&amp;Pが買い物客を引き寄せ</b>ます。このトラックの多くは、その両方を上手に使う話です。', run: function (a) {
          side(a, '押すと引く', ['<b>押す</b>：販促費 ' + yen(-WF[1][1]) + '。', '<b>引く</b>：A&amp;P ' + yen(-WF[5][1]) + '。', '合わせると利益より大きい。']);
          st.paint(a, upto(7) + ' moral');
        }, wait: 4000 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'maker-pnl': {
        facts: [['総売上', '出荷ケース数 × 出荷価格。取引先への控除の前。'],
          ['販促費', '卸と小売に払うお金：値引き、リベート、陳列や導入の協賛金。'],
          ['純売上（純収益）', '総売上から販促費を引いたもの。今の会計基準では、販促費の多くは費用ではなく売上の控除になる。'],
          ['A&P', '広告宣伝と消費者向け販促：買い物客に向けたメディア、サンプリング、クーポン。'],
          ['グロス・トゥ・ネット', '総売上から純売上への橋渡し。財務と営業の重要なレポート。']],
        pitfalls: ['総売上の伸びを喜ぶが、販促費がもっと伸びて純売上は減っている。',
          '販促費を誰も責任を持たない営業費として扱う。A&P予算全体より大きいことも多い。',
          '四半期の数字のためにA&Pを削る：今は利益が増え、後でブランドが弱る。'],
        uses: ['営業と財務による毎月のグロス・トゥ・ネットの確認。', '年間予算：押す（取引先）と引く（A&P）にいくら配分するか。',
          '売上原価が上がったとき、値上げが必要な理由を小売のバイヤーに説明する。'],
        interview: [{ q: 'FMCGメーカーはなぜ総売上ではなく純売上を報告するのですか？',
          a: '出荷価格ベースの売上の多くが、値引き、リベート、協賛金として取引先に戻るからです。純売上こそメーカーが実際に稼ぐ額なので本当のトップラインであり、その差（グロス・トゥ・ネット）は独立したKPIとして管理します。' }]
      }
    });
  })();

  /* ======================= 2. Brands and portfolios ======================= */
  (function () {
    var st = K.stage('tfmcg-c2-');
    var I = st.I;
    var nt = K.notes('brand-portfolio', [
      ['h1', '# ブランドとポートフォリオ'],
      ['brand', 'ブランド：買い物客が認め、お金を払う約束'],
      ['port', 'ポートフォリオ：1社が持つすべてのブランド'],
      ['', ''],
      ['h2', '# 各ブランドを地図に置く'],
      ['axes', 'カテゴリー内のシェア × カテゴリーの成長率'],
      ['defend', '- 守って稼ぐ：シェア大、成長の遅いカテゴリー'],
      ['flank', '- フランカー：別の価格帯で旗艦ブランドを守る'],
      ['build', '- 育成：シェア小、急成長のカテゴリー'],
      ['fix', '- 立て直すか撤退：シェア小、縮むカテゴリー'],
      ['', ''],
      ['h3', '# お金は役割に従う'],
      ['ap', 'A&Pは昨年の売上ではなく役割で配分'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', 'どのブランドにも明確な役割が必要']
    ]);
    var at = nt.at;
    /* [name, category, net sales ¥bn, brand share %, category growth %, tone, A&P share %, label x, label y] */
    var B = [
      ['カリンチップス', 'スナック', 18, 30, -2, 'blue', 30, 474, 276],
      ['カリンライト', 'スナック', 4, 7, 6, 'blue', 7, 97, 137],
      ['ソラ緑茶', '飲料', 12, 15, 5, 'green', 25, 197, 233],
      ['ムギ麦茶', '飲料', 3, 5, -3, 'gray', 3, 142, 290],
      ['フワ洗剤', 'ホームケア', 9, 22, 0, 'purple', 15, 287, 294],
      ['ピカ・プロテインバー', 'スナック', 2, 9, 12, 'amber', 20, 188, 95]
    ];
    var TOTAL = sum(B.map(function (b) { return b[2]; }));
    var APSUM = sum(B.map(function (b) { return b[6]; }));
    if (TOTAL !== 48 || APSUM !== 100 || B[0][2] / TOTAL !== 0.375) throw new Error('brand-portfolio: data');
    var PX = function (share) { return 60 + share * 12.5; };
    var PY = function (g) { return 330 - (g + 5) * 13; };
    var R = function (s) { return Math.round(9 * Math.sqrt(s)); };
    var SPLIT_X = PX(20), SPLIT_Y = PY(3);
    var QUAD = [['qbuild', 60, 70, SPLIT_X - 60, SPLIT_Y - 70, '育成', 'amber'], ['qlead', SPLIT_X, 70, 560 - SPLIT_X, SPLIT_Y - 70, '投資して首位へ', 'green'],
      ['qfix', 60, SPLIT_Y, SPLIT_X - 60, 330 - SPLIT_Y, '立て直しか撤退', 'red'], ['qdef', SPLIT_X, SPLIT_Y, 560 - SPLIT_X, 330 - SPLIT_Y, '守って稼ぐ', 'blue tfmcg-qr']];
    var bubs = range(6).map(function (k) { return 'b' + k + ' bl' + k; }).join(' ');
    var quads = QUAD.map(function (q) { return q[0]; }).join(' ');
    var frame = 'xax yax xlab ylab';
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'core', id: 'brand-portfolio', title: 'ブランドとポートフォリオ', pillar: 'ブランド', file: 'brand-portfolio.md',
      tag: 'メーカーはブランドの<b>ポートフォリオ</b>を持ち、それぞれに役割と予算が必要です。',
      code: nt.code,
      html:
        QUAD.map(function (q) { return I(q[0], q[1], q[2], '<span>' + q[5] + '</span>', { w: q[3], h: q[4], cls: 'tfmcg-quad ' + q[6] }); }).join('') +
        I('xax', 60, 330, '', { w: 500, h: 2, cls: 'tfmcg-axis' }) +
        I('yax', 60, 60, '', { w: 2, h: 270, cls: 'tfmcg-vaxis' }) +
        I('xlab', 60, 338, 'カテゴリー内のブランドシェア →  (0% から 40%)', { w: 500, cls: 'tfmcg-ql' }) +
        I('ylab', 66, 40, '↑ カテゴリーの年間成長率  (−5% から +15%)', { w: 490, cls: 'tfmcg-ql' }) +
        B.map(function (b, k) {
          var r = R(b[2]), x = PX(b[3]), y = PY(b[4]);
          return I('b' + k, x - r, y - r, '', { w: 2 * r, h: 2 * r, cls: 'tfmcg-bub ' + b[5] }) +
            I('bl' + k, b[7], b[8], b[0] + '<small>¥' + b[2] + 'bn · ' + b[3] + '%</small>', { w: 96, cls: 'tfmcg-blab' });
        }).join('') +
        I('side', 586, 50, '', { w: 202, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>どのブランドにも役割を与え、その役割に合わせて予算をつける</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'brand'), say: '<b>ブランド</b>は買い物客が認める約束です。そのおかげで星野はノーブランド品より高く売っても売れます。', run: function (a) {
          side(a, 'カリンチップス', ['旗艦ブランド：純売上 ¥' + B[0][2] + 'bn。', '買い物客が名指しで買うので、店は置かざるを得ない。']);
          st.paint(a, 'b0 bl0 side');
        }, wait: 3600 },
        { line: at('port'), say: '星野は<b>6つのブランド</b>を持ち、合計 ¥' + TOTAL + 'bn。円の大きさは純売上です。全体で<b>ポートフォリオ</b>になります。', run: function (a) {
          side(a, 'ポートフォリオ', ['スナック、飲料、ホームケア。', '今稼ぐブランドと、将来稼ぐブランドがある。']);
          st.paint(a, bubs + ' side');
        }, wait: 3800 },
        { line: at('h2', 'axes'), say: '各ブランドを<b>カテゴリー内のシェア</b>（横）と<b>カテゴリーの成長</b>の速さ（縦）で置きます。', run: function (a) {
          side(a, '2つの問い', ['戦っている場所で強いか？', '戦っている場所は大きくなっているか？']);
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side');
        }, wait: 3800 },
        { line: at('defend'), say: 'カリンチップスとフワは成長の遅いカテゴリーで大きなシェアを持つので<b>守って稼ぐ</b>。カリンチップスだけで売上の ' + pct(B[0][2] / TOTAL, 1) + ' です。', run: function (a) {
          side(a, '守って稼ぐ', ['棚、価格、品質を守る。', 'その利益でほかのブランドを支える。']);
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side');
          a.flash(st.ids('b0 b4'));
        }, wait: 3800 },
        { line: at('flank'), say: '<b>カリンライト</b>はフランカーです。脂肪を抑え、同じブランド名。新しい名前を信頼してもらわなくても、新しいニーズに応えます。', run: function (a) {
          side(a, 'フランカー', ['競合やPBから旗艦ブランドを守る。', 'リスク：旗艦ブランドの売上を奪うだけかもしれない。']);
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side');
          a.flash(st.id('b1'));
        }, wait: 3800 },
        { line: at('build'), say: '<b>ピカ・プロテインバー</b>は小さいものの、カテゴリーは年 ' + B[5][4] + '% 成長：競合に場所を取られる前に<b>育成</b>します。', run: function (a) {
          side(a, '育成', ['売上より先に投資：導入、サンプリング、広告。', '判断の期限を決める：シェアが伸びるか、やめるか。']);
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side');
          a.flash(st.id('b5'));
        }, wait: 3800 },
        { line: at('fix'), say: '<b>ムギ麦茶</b>は縮むカテゴリーで小さなシェア：<b>立て直すか撤退</b>。売却する、縮小する、または新しい存在理由を与えます。', run: function (a) {
          side(a, '立て直しか撤退', ['それでも棚、工場の時間、営業の手間がかかる。', '上級編で、商品を安全に減らす方法を学ぶ。']);
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side');
          a.flash(st.id('b3'));
        }, wait: 3800 },
        { line: at('h3', 'ap'), say: 'お金は役割に従います：ピカはA&amp;P予算の <b>' + B[5][6] + '%</b> を得ていますが、売上に占める割合はわずか ' + pct(B[5][2] / TOTAL) + ' です。', run: function (a) {
          st.text(a, 'side', hd('A&amp;Pシェアと売上シェア') + B.map(function (b) { return row(b[0], b[6] + '% · ' + pct(b[2] / TOTAL)); }).join(''));
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side');
        }, wait: 4200 },
        { line: at('h4', 'take'), say: 'ポートフォリオは投資のように管理します。<b>明確な役割、それに合う予算</b>、そして定期的な見直しです。', run: function (a) {
          side(a, 'まとめ', ['稼ぎ頭を守る。', 'いくつかの賭けを意図して育てる。', '残りは立て直すか撤退。']);
          st.paint(a, bubs + ' ' + frame + ' ' + quads + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'brand-portfolio': {
        facts: [['旗艦ブランド', '最も大きく有名なブランド。利益の大半を生むことが多い。'],
          ['フランカー', '同じか関連する名前で、近いニーズや価格帯をカバーする派生品。'],
          ['マスターブランドとハウス・オブ・ブランズ', '1つの強い名前を多くの商品に使うか、1社の中で多くの別ブランドを持つか。'],
          ['ブランドエクイティ', '名前が加える価値：価格プレミアム、ロイヤルティ、小売に導入されやすいこと。'],
          ['ポートフォリオ・レビュー', '各ブランドの役割、シェア、成長、利益を年1回見直す。']],
        pitfalls: ['A&Pを均等に配り、どのブランドも動かせるだけの額をもらえない。',
          '旗艦ブランドの売上を奪うだけのフランカーを出す。',
          '棚と工場の時間を使うのに、歴史があるからと弱いブランドを残す。'],
        uses: ['年間のブランド計画とA&P予算。', 'どのブランドを売る、買う、統合するかの判断。',
          '各ブランドが棚に何をもたらすかを小売のバイヤーに説明する。'],
        interview: [{ q: 'あるブランドが、ゆっくり縮むカテゴリーで大きなシェアを持っています。ポートフォリオでの役割は何ですか？',
          a: '通常は「守って稼ぐ」です。配荷、価格、品質を効率よく守り、その利益で成長カテゴリーのブランドを育てます。縮むカテゴリーへの大きな新規投資はなかなか回収できません。' }]
      }
    });
  })();

  /* ======================= 3. Route to market ======================= */
  (function () {
    var st = K.stage('tfmcg-c3-');
    var I = st.I;
    var nt = K.notes('route-to-market', [
      ['h1', '# 工場から棚へ'],
      ['q', '星野の商品を何千もの店に運ぶのは誰？'],
      ['', ''],
      ['h2', '# 卸がある理由'],
      ['direct', 'メーカー6社 × 小売8社が直接取引 = 48本のつながり'],
      ['hub', '卸1社を通すと：6 + 8 = 14本'],
      ['job', '- 混載配送、与信、在庫、データ'],
      ['', ''],
      ['h3', '# 1袋の価格の積み上がり'],
      ['price', 'メーカー ¥130 → 卸 ¥140 → 店頭 ¥200'],
      ['', ''],
      ['h4', '# チャネル'],
      ['mix', 'スーパー・コンビニ・ドラッグストア・EC'],
      ['fit', '- チャネルごとに包装と価格が必要'],
      ['', ''],
      ['h5', '# まとめ'],
      ['take', '流通経路で、届く範囲、コスト、見えるものが決まる']
    ]);
    var at = nt.at;
    var NM = 6, NR = 8;
    var DIRECT = NM * NR, HUB = NM + NR;
    /* price of one bag, ex-tax: maker price, wholesale price, shelf price */
    var P = [130, 140, 200], COST = 75;
    /* channel mix of Hoshino's net sales, % */
    var MIX = [['スーパー', 45, 'blue'], ['コンビニ', 25, 'green'], ['ドラッグストア', 15, 'purple'], ['EC', 8, 'amber'], ['その他', 7, 'gray']];
    if (DIRECT !== 48 || HUB !== 14 || sum(MIX.map(function (m) { return m[1]; })) !== 100 || P[2] - P[1] !== 60 || P[1] - P[0] !== 10 || P[0] - COST !== 55) throw new Error('route-to-market: data');
    var MY = function (k) { return 64 + k * 46; }, RY = function (k) { return 50 + k * 36; };
    var MX = 30, MW = 92, RX = 420, RW = 104, HX = 222, HY = 160, HW = 110;
    var mk = range(NM).map(function (k) { return 'm' + k; }).join(' ');
    var rt = range(NR).map(function (k) { return 'r' + k; }).join(' ');
    var dw = range(DIRECT).map(function (k) { return 'd' + k; }).join(' ');
    var hw = range(HUB).map(function (k) { return 'h' + k; }).join(' ');
    var net = mk + ' ' + rt + ' mh rh';
    var wires = '';
    range(NM).forEach(function (i) {
      range(NR).forEach(function (j) {
        wires += st.W('d' + (i * NR + j), 'M ' + (MX + MW) + ' ' + (MY(i) + 13) + ' L ' + RX + ' ' + (RY(j) + 13), { cls: 'tfmcg-wire', marker: 'none' });
      });
    });
    range(NM).forEach(function (i) { wires += st.W('h' + i, 'M ' + (MX + MW) + ' ' + (MY(i) + 13) + ' L ' + HX + ' ' + (HY + 30), { cls: 'tfmcg-wire tfmcg-hot', marker: 'none' }); });
    range(NR).forEach(function (j) { wires += st.W('h' + (NM + j), 'M ' + (HX + HW) + ' ' + (HY + 30) + ' L ' + RX + ' ' + (RY(j) + 13), { cls: 'tfmcg-wire tfmcg-hot', marker: 'none' }); });
    var PT = [['星野の販売価格', P[0], 'purple', 'コスト ' + yen(COST) + ' ・手元に ' + yen(P[0] - COST)], ['卸の販売価格', P[1], 'blue', '手元に ¥' + (P[1] - P[0])], ['店頭価格', P[2], 'green', '小売の取り分 ¥' + (P[2] - P[1])]];
    var pts = 'p0 p1 p2 pa0 pa1';
    var mixes = range(MIX.length).map(function (k) { return 'x' + k + ' xb' + k; }).join(' ') + ' xcap';
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'core', id: 'route-to-market', title: '工場から棚へ：流通経路', pillar: '流通', file: 'route-to-market.md',
      tag: 'ほとんどの消費財は<b>卸</b>を通って棚に届きます。何千ものつながりを少数にまとめられるからです。',
      code: nt.code,
      html:
        LL.svg(wires) +
        I('mh', MX, 30, '<b>メーカー</b>', { w: MW, cls: 'tfmcg-cap' }) +
        I('rh', RX, 22, '<b>小売</b>', { w: RW, cls: 'tfmcg-cap' }) +
        range(NM).map(function (k) { return I('m' + k, MX, MY(k), (k === 0 ? '星野' : 'メーカー ' + (k + 1)), { w: MW, h: 26, cls: 'tfmcg-node ' + (k === 0 ? 'purple' : 'gray') }); }).join('') +
        range(NR).map(function (k) { return I('r' + k, RX, RY(k), '小売 ' + (k + 1), { w: RW, h: 26, cls: 'tfmcg-node green' }); }).join('') +
        I('hub', HX, HY, K.node('卸', '問屋（とんや）'), { w: HW, h: 60, cls: 'tfmcg-node blue tfmcg-on' }) +
        I('cnt', 30, 352, '', { w: 494, cls: 'tfmcg-tag amber' }) +
        PT.map(function (p, k) {
          return I('p' + k, 30 + k * 176, 110, K.tile(p[0], yen(p[1]), p[3]), { w: 150, cls: 'tfmcg-tile ' + p[2] });
        }).join('') +
        I('pa0', 184, 132, '→', { w: 20, cls: 'tfmcg-cap' }) + I('pa1', 360, 132, '→', { w: 20, cls: 'tfmcg-cap' }) +
        I('xcap', 30, 40, '星野の純売上の内訳', { w: 494, cls: 'tfmcg-cap' }) +
        MIX.map(function (m, k) {
          return I('x' + k, 30, 76 + k * 52, m[0], { w: 150, cls: 'tfmcg-cap' }) +
            I('xb' + k, 180, 70 + k * 52, '<b>' + m[1] + '%</b>', { w: Math.round(m[1] * 7), h: 30, cls: 'tfmcg-seg ' + m[2] });
        }).join('') +
        I('side', 560, 50, '', { w: 228, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>流通経路で、届く範囲、コスト、見えるものが決まる</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'q'), say: '星野のスナックは<b>何千もの店</b>で売られています。誰かが毎週、少量の混載品を1店ずつ運ぶ必要があります。', run: function (a) {
          side(a, '問い', ['片側に多くのメーカー。', '反対側に多くの小売。', '誰がつなぐ？']);
          st.paint(a, net + ' side');
        }, wait: 3600 },
        { line: at('h2', 'direct'), say: 'すべてのメーカーがすべての小売と直接取引すると、 ' + NM + ' 社のメーカーと ' + NR + ' 社の小売で <b>' + DIRECT + ' 本のつながり</b>が必要です：注文、トラック、請求書。', run: function (a) {
          side(a, '直接取引', [DIRECT + ' 本の取引のつながり。', '各店に1日何回も小口の配送。']);
          st.text(a, 'cnt', 'つながり：<b>' + DIRECT + '</b>');
          st.paint(a, net + ' ' + dw + ' cnt side');
        }, wait: 4000 },
        { line: at('hub'), say: '間に<b>卸</b>を置くと、同じ取引がわずか <b>' + HUB + ' 本のつながり</b>で済みます。この節約が卸の存在理由です。', run: function (a) {
          side(a, '卸を通す', [HUB + ' 本で済む。直接取引なら ' + DIRECT + '。', '1台のトラックで多くのメーカーの商品を店へ。']);
          st.text(a, 'cnt', 'つながり：<b>' + HUB + '</b> 本。直接なら ' + DIRECT);
          st.paint(a, net + ' hub ' + hw + ' cnt side');
          a.flash(st.id('hub'));
        }, wait: 4000 },
        { line: at('job'), say: '卸は箱を運ぶだけではありません。<b>混載配送</b>をし、小売に<b>与信</b>を与え、<b>在庫</b>を持ち、<b>データ</b>を伝えます。', run: function (a) {
          side(a, '卸の仕事', ['多くのメーカーの混載品。', '与信と代金回収。', '店の近くに在庫。', '出荷データをメーカーに返す。']);
          st.text(a, 'cnt', 'つながり：<b>' + HUB + '</b> 本。直接なら ' + DIRECT);
          st.paint(a, net + ' hub ' + hw + ' cnt side');
        }, wait: 4200 },
        { line: at('h3', 'price'), say: '1袋：星野は ' + yen(P[0]) + 'で売り、卸は ' + yen(P[1]) + 'で売り、買い物客は店頭で <b>' + yen(P[2]) + '</b> を払います。', run: function (a) {
          side(a, '価格の積み上がり', ['各段階がサービスの対価を受け取る。', '卸の取り分は薄く、小売の取り分は大きい。']);
          st.paint(a, pts + ' side');
        }, wait: 4000 },
        { line: at('price'), say: '小売の取り分は <b>' + yen(P[2] - P[1]) + '</b> (' + pct((P[2] - P[1]) / P[2]) + ' 、店頭価格の割合) ですが、家賃、人件費、ロスも払います。', run: function (a) {
          side(a, '誰がいくら受け取るか', [row('星野', yen(P[0]) + ' （コスト前）') + row('卸', yen(P[1] - P[0])) + row('小売', yen(P[2] - P[1]))]);
          st.paint(a, pts + ' side');
          a.flash(st.id('p2'));
        }, wait: 4000 },
        { line: at('h4', 'mix'), say: '星野は複数の<b>チャネル</b>で売っています。最大はスーパーで、ECは小さいものの伸びています。', run: function (a) {
          side(a, 'チャネル構成', ['大手チェーンはメーカーから直接仕入れることも。', 'ECは店を通らない経路を加える。']);
          st.paint(a, mixes + ' side');
        }, wait: 3800 },
        { line: at('fit'), say: 'チャネルごとに<b>包装サイズ、価格、販促</b>が必要です。コンビニは小袋、ドラッグストアはマルチパック、ECはケースです。', run: function (a) {
          side(a, 'チャネルに合わせる', ['コンビニ：単品、新商品が頻繁。', 'ドラッグストア：マルチパック、低価格。', 'EC：ケースで自宅に配送。']);
          st.paint(a, mixes + ' side');
        }, wait: 4000 },
        { line: at('h5', 'take'), say: '流通経路は<b>誰に届くか、いくらかかるか</b>、そして最終の買い物客がどれだけ見えるかを決めます。', run: function (a) {
          side(a, 'まとめ', ['各段階でサービスとコストが加わる。', '段階が多いほど、本当の需要が見えるのが遅れる。']);
          st.paint(a, mixes + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'route-to-market': {
        facts: [['流通経路（RTM）', '商品が買い物客に届くまでに通る取引先とチャネルの連なり。'],
          ['卸（問屋・卸）', '多くのメーカーから仕入れ、混載品を小売に売る。与信や返品の処理も行う。'],
          ['直接取引先', '卸を通さず、メーカーが直接出荷する小売。'],
          ['チャネル', '店の業態：スーパー、コンビニ、ドラッグストア、ディスカウンター、EC。'],
          ['D2C', 'D2C（消費者への直接販売）：メーカーが自らオンラインで買い物客に売る。']],
        pitfalls: ['卸のマージンを省こうとして、その仕事を自分でやる羽目になる。',
          '全チャネルで同じ価格と包装：コンビニとドラッグストアの客は買い方がまったく違う。',
          '段階が増えるほど需要の信号が遅れることを忘れる。'],
        uses: ['新商品を新しい地域の店に届ける方法を設計する。', '卸とサービス料を交渉する。',
          'どのチャネルにどの包装サイズを出すか決める。'],
        interview: [{ q: '大手小売に対しても、メーカーが卸を使い続けるのはなぜですか？',
          a: '卸は多くのメーカーの商品を1回の配送にまとめ、与信を与え、在庫を持ち、小口注文や返品も処理するからです。それを自社だけで行うと、卸のマージン以上にかかることがよくあります。' }]
      }
    });
  })();

  /* ======================= 4. Sell-in vs sell-out ======================= */
  (function () {
    var st = K.stage('tfmcg-c4-');
    var I = st.I;
    var nt = K.notes('sell-in-sell-out', [
      ['h1', '# セルインとセルアウト'],
      ['in', 'セルイン：取引先への出荷（自社の売上）'],
      ['out', 'セルアウト：レジで買い物客が買う量（POS）'],
      ['gap', 'その差は取引先の在庫になる'],
      ['', ''],
      ['h2', '# さくらマーケットのカリンチップス、8週間'],
      ['fwd', 'W3：販促の前に小売が先買い'],
      ['promo', 'W4：販促、買い物客は140ケース購入'],
      ['load', 'W8：期末の押し込み、買い物客は変わらず'],
      ['', ''],
      ['h3', '# 在庫週数'],
      ['woc', '在庫 ÷ 週あたりセルアウト：240 ÷ 100 = 2.4週'],
      ['', ''],
      ['h4', '# まとめ'],
      ['take', '出荷は販売ではない：決めるのは買い物客']
    ]);
    var at = nt.at;
    var IN = [100, 100, 170, 70, 90, 100, 100, 150];
    var OUT = [100, 100, 100, 140, 100, 100, 100, 100];
    var START = 200;
    var STOCK = [], s = START;
    IN.forEach(function (v, k) { s += v - OUT[k]; STOCK.push(s); });
    var SIN = sum(IN), SOUT = sum(OUT);
    if (SIN !== 880 || SOUT !== 840 || STOCK[7] !== 240 || STOCK[2] !== 270 || STOCK[3] !== 200 || STOCK[7] - START !== SIN - SOUT) throw new Error('sell-in-sell-out: data');
    var BASE = 290, X0 = 44, DX = 64, BW = 22;
    var weeks = range(8);
    var bars = function (kind, n) { return weeks.slice(0, n).map(function (k) { return kind + k; }).join(' '); };
    var ALLIN = bars('i', 8), ALLOUT = bars('o', 8), STK = bars('s', 8), WK = bars('w', 8);
    var frame = 'axis leg ' + WK;
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var hot = function (a, ks) { st.mark(a, weeks.map(function (k) { return 'w' + k; }).join(' '), ks, 'tfmcg-on'); };
    S.push({
      level: 'core', id: 'sell-in-sell-out', title: 'セルインとセルアウト', pillar: '重要な用語', file: 'sell-in-out.md',
      tag: 'メーカーが計上するのは<b>セルイン</b>ですが、ブランドが育つのは買い物客が買ったとき、つまり<b>セルアウト</b>です。',
      code: nt.code,
      html:
        I('axis', X0 - 6, BASE, '', { w: 8 * DX, h: 2, cls: 'tfmcg-axis' }) +
        I('leg', X0, 24, '<span style="color:var(--purple)">■</span> セルイン：小売への出荷 &nbsp; <span style="color:var(--green)">■</span> セルアウト：買い物客の購入', { w: 520, cls: 'tfmcg-cap' }) +
        weeks.map(function (k) {
          var x = X0 + k * DX;
          return I('i' + k, x, BASE - IN[k], '<span class="tfmcg-bv">' + IN[k] + '</span>', { w: BW, h: IN[k], cls: 'tfmcg-col purple' }) +
            I('o' + k, x + BW + 2, BASE - OUT[k], '<span class="tfmcg-bv">' + OUT[k] + '</span>', { w: BW, h: OUT[k], cls: 'tfmcg-col green' }) +
            I('w' + k, x - 4, BASE + 6, 'W' + (k + 1), { w: 2 * BW + 10, cls: 'tfmcg-tag gray' }) +
            I('s' + k, x - 4, BASE + 36, STOCK[k], { w: 2 * BW + 10, cls: 'tfmcg-tag amber' });
        }).join('') +
        I('slab', X0 - 6, BASE + 62, '週末時点の取引先在庫（ケース）', { w: 520, cls: 'tfmcg-cap' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>出荷は販売ではない：決めるのは買い物客</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'in'), say: '<b>セルイン</b>は、星野がさくらマーケット（架空のスーパーチェーン）に出荷し請求する量です。星野の売上になります。', run: function (a) {
          side(a, 'セルイン', ['週あたりの出荷ケース数。', 'メーカー自身のシステムですぐわかる。']);
          st.paint(a, frame + ' ' + ALLIN + ' side'); hot(a, '');
        }, wait: 3600 },
        { line: at('out'), say: '<b>セルアウト</b>は、さくらのレジで買い物客が買う量で、小売のPOSデータで読みます。本当の需要です。', run: function (a) {
          side(a, 'セルアウト', ['週あたりに買い物客へ売れたケース数。', '小売が共有しないとメーカーには見えない。']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' side'); hot(a, '');
        }, wait: 3600 },
        { line: at('gap'), say: '出荷されたがまだ買われていない分は<b>取引先の在庫</b>になります。さくらの棚と倉庫にあります。', run: function (a) {
          side(a, 'その差', ['在庫 = 期首 + セルイン − セルアウト。', '期首の在庫は ' + START + ' ケース。']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side'); hot(a, '');
        }, wait: 3800 },
        { line: at('h2', 'fwd'), say: 'W3：さくらは販促の前に、販促価格で <b>' + IN[2] + ' ケース</b>を仕入れます。在庫は一気に ' + STOCK[2] + '。', run: function (a) {
          side(a, '先買い', ['特売価格のうちに小売が仕入れを増やす。', 'セルインは増えたが、買い物客はまだ動いていない。']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side'); hot(a, 'w2');
        }, wait: 3800 },
        { line: at('promo'), say: 'W4：販促の週です。買い物客は <b>' + OUT[3] + ' ケース</b>を買い、星野の出荷はわずか ' + IN[3] + '。', run: function (a) {
          side(a, '販促週', ['セルアウトの山はセルインの1週後。', '販促は注文ではなくセルアウトで評価する。']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side'); hot(a, 'w3');
        }, wait: 3800 },
        { line: at('load'), say: 'W8：営業が期末を締めるために <b>' + IN[7] + ' ケース</b>を押し込みます。買い物客が買うのは変わらず ' + OUT[7] + '。在庫はさらに増えて ' + STOCK[7] + '。', run: function (a) {
          side(a, '取引先への押し込み', ['パイプライン・フィリングとも呼ぶ。', '今期は良く見えても、来期にツケが回る。']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side'); hot(a, 'w7');
          a.flash(st.id('s7'));
        }, wait: 4000 },
        { line: at('h3', 'woc'), say: '<b>在庫週数</b> = 在庫 ÷ 週あたりセルアウト： ' + STOCK[7] + ' ÷ ' + OUT[7] + ' = ' + (STOCK[7] / OUT[7]).toFixed(1) + ' 週。以前は ' + (START / OUT[0]).toFixed(1) + 'でした。さくらは来月の発注を減らすでしょう。', run: function (a) {
          side(a, '在庫週数', [row('期首', (START / OUT[0]).toFixed(1) + ' 週') + row('W8', (STOCK[7] / OUT[7]).toFixed(1) + ' 週', 'tfmcg-sum'), '在庫が多すぎると、古い在庫とロスにもつながる。']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side'); hot(a, 'w7');
        }, wait: 4200 },
        { line: at('gap'), say: '8週間で、セルインは <b>' + SIN + '</b>、セルアウトは ' + SOUT + '。差の ' + (SIN - SOUT) + ' ケースはまだ販売ではなく、在庫です。', run: function (a) {
          side(a, '8週間', [row('セルイン', SIN) + row('セルアウト', SOUT) + row('在庫へ', '+' + (SIN - SOUT), 'tfmcg-sum'), '財務はセルインを報告するが、ブランドの健康はセルアウトで見る。']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side'); hot(a, '');
        }, wait: 4000 },
        { line: at('h4', 'take'), say: '両方の線を見ましょう。<b>セルイン</b>は取引先が仕入れた量、<b>セルアウト</b>はブランドが本当に伸びているかを示します。', run: function (a) {
          side(a, 'まとめ', ['計画はセルアウトで。', '小売のPOSデータを求める。', '期末の山には注意。']);
          st.paint(a, frame + ' ' + ALLIN + ' ' + ALLOUT + ' ' + STK + ' slab side moral'); hot(a, '');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'sell-in-sell-out': {
        facts: [['セルイン', 'メーカーから卸や小売への出荷。メーカーが請求する売上。'],
          ['セルアウト', 'レジでの買い物客への販売。小売のPOSで測る。'],
          ['セルスルー', 'この業界では、卸が小売へ出荷する量を指すことが多い。'],
          ['流通在庫', 'セルインとセルアウトの間に、卸と小売が持つ在庫。'],
          ['在庫週数', '流通在庫 ÷ 週あたり平均セルアウト。']],
        pitfalls: ['買い物客がまだ買っていないのに、大口注文を発売成功と読む。',
          '期末に取引先へ押し込む：来期は穴から始まる。',
          'タイミングをそろえずにセルインとセルアウトを比べる（注文は1週以上早い）。'],
        uses: ['共有POSデータを使った主要取引先との営業レビュー。', '返品やロスになる前に押し込みを見つける。',
          '昨年の注文ではなく、買い物客の需要から予測を作る。'],
        interview: [{ q: '今期、セルインは10%伸びたのに、セルアウトは2%でした。何を確認しますか？',
          a: '取引先に在庫がたまっていないかです。取引先別の在庫週数、販促前の先買い、期末の押し込みを見ます。在庫週数が増えていれば来期の注文は弱くなると見込み、ブランドは2%の方で評価します。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
