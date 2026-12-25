/* Non-profits & NGOs track: Foundations lessons (level 'core'): where the money comes from,
 * restricted vs unrestricted funds, programme design and theory of change. Also defines the small stage
 * kit (window.TNONPROFITS) that the other three level files reuse (core.js loads first).
 * Stage is 800 x 450 px. Notes panel (lang 'notes'): every notes line has a fixed key, and steps find
 * their lines by key with at(), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items and draws exactly the
 * listed wires, then reset() puts back every changing text and tone), so jumping lands on the same
 * picture as playback. Every number on stage comes from the fixed data below, with checks that throw if
 * it drifts. Every class and id starts with tnonprofits-.
 * People, organisations and figures are fictional examples. General education, not legal or tax advice. */
(function () {
  'use strict';

  /* ---------------- kit (shared with intermediate.js, advanced.js, realworld.js) ---------------- */
  var TONES = 'gray blue green red amber purple';
  var group = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var K = {
    TONES: TONES,
    n: function (n) { return (n < 0 ? '−' : '') + group(n); },
    yen: function (n) { return (n < 0 ? '−' : '') + '¥' + group(n); },
    /* yen in millions: 18000000 -> ¥18M, 1500000 -> ¥1.5M */
    M: function (n) {
      var v = Math.abs(n) / 1e6, s = Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(v < 1 ? 2 : 1).replace(/0$/, '');
      return (n < 0 ? '−' : '') + '¥' + s + 'M';
    },
    pct: function (x, d) { return (x * 100).toFixed(d || 0) + '%'; },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    /* f('Cost per job: {0}', x): one whole sentence per string, so the Japanese can reorder it */
    f: function (t) {
      var args = arguments;
      return t.replace(/\{(\d)\}/g, function (m, i) { return String(args[+i + 1]); });
    },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="tnonprofits-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    tile: function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); },
    node: function (title, sub) { return '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''); },
    /* notes panel: pairs of [key, line]; at('key', ...) -> array of line indexes; throws on an unknown key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0 || !arguments[k]) throw new Error('nonprofits ' + name + ': no notes line ' + arguments[k]);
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
      var st = {
        id: id, ids: ids,
        I: function (k, x, y, html, o) {
          o = o || {};
          items.push(k);
          return LL.item(pre + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
        },
        W: function (k, d, o) { wires.push(k); return LL.wire(pre + k, d, o || {}); },
        paint: function (a, on) {
          var keep = {};
          list(on).forEach(function (k) { keep[k] = 1; });
          list(on).forEach(function (k) { if (items.indexOf(k) < 0 && wires.indexOf(k) < 0) throw new Error('nonprofits ' + pre + ': unknown key ' + k); });
          var off = items.filter(function (k) { return !keep[k]; });
          var show = items.filter(function (k) { return keep[k]; });
          if (off.length) a.hide(ids(off));
          if (show.length) a.show(ids(show));
          wires.forEach(function (k) { if (keep[k]) a.draw(pre + k); else a.rm(pre + k, 'drawn'); });
        },
        text: function (a, k, html) { a.text(ids(k), html); },
        tone: function (a, ks, t) { a.rm(ids(ks), TONES); if (t) a.add(ids(ks), t); },
        css: function (a, k, prop, val) { a.css(ids(k), prop, val); },
        /* add class c to exactly the keys in `on` among `all` */
        mark: function (a, all, on, c) {
          var keep = {};
          list(on).forEach(function (k) { keep[k] = 1; });
          list(all).forEach(function (k) { if (keep[k]) a.add(id(k), c); else a.rm(id(k), c); });
        }
      };
      return st;
    },
    /* a whole lesson: every step = paint(on) + reset() + set(); so any step can be drawn from scratch */
    lesson: function (o) {
      return {
        level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.id + '.md', tag: o.tag,
        code: o.nt.code, html: o.html,
        steps: o.steps.map(function (s) {
          return {
            line: s.l ? o.nt.at.apply(null, s.l) : undefined, say: s.say, wait: s.wait || 3600,
            run: function (a) { o.st.paint(a, s.on); if (o.reset) o.reset(a); if (s.set) s.set(a); }
          };
        })
      };
    },
    moral: function (st, text) { return st.I('moral', 0, 392, '<span>' + text + '</span>', { w: 800, cls: 'moral tnonprofits-moral' }); }
  };
  window.TNONPROFITS = K;

  var M = K.M, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, f = K.f;
  var S = [];

  /* ======================= 1. Where the money comes from ======================= */
  (function () {
    var st = K.stage('tnonprofits-c1-');
    var I = st.I;
    var nt = K.notes('funding-mix', [
      ['h1', '# お金はどこから来るのか'],
      ['intro', 'こもれびキッズネットワーク（架空）：年間6,000万円'],
      ['', ''],
      ['h2', '# 5つの収入源'],
      ['don', '- 寄付：個人や企業からの贈与'],
      ['gr', '- 助成金：財団から、1つの事業のために'],
      ['con', '- 委託：公共サービスを提供して受け取る'],
      ['mem', '- 会費：会員からの年会費'],
      ['earn', '- 自主事業収入：参加費、研修、物販'],
      ['', ''],
      ['h3', '# 比べてみる'],
      ['flex', '柔軟？使命の範囲なら何にでも使える？'],
      ['steady', '安定？来年もまた入ってくる？'],
      ['', ''],
      ['h4', '# 集中リスク'],
      ['risk', '1つの支払元 = 収入の25%：単一障害点'],
      ['', ''],
      ['h5', '# まとめ'],
      ['take', '健全な構成：1つの資金提供者に未来を決めさせない']
    ]);
    /* [name, amount in yen, tone, what it is, flexible 0/1/2, steady 0/1/2] */
    var SRC = [
      ['寄付', 18000000, 'blue', '数千人の個人と一部の企業からの贈与', 2, 1],
      ['助成金', 15000000, 'purple', '2つの財団が学習支援事業に助成', 0, 1],
      ['委託', 15000000, 'green', '市が子どもの食事サービスに支払い', 0, 2],
      ['会費', 3000000, 'amber', '会員600人が年5,000円を支払い', 2, 2],
      ['自主事業収入', 9000000, 'gray', '学校や企業向けの有料ワークショップ', 2, 1]
    ];
    var TOTAL = sum(SRC.map(function (s) { return s[1]; }));
    var BX = 30, BW = 740, SC = BW / TOTAL;
    var segX = [], acc = 0;
    SRC.forEach(function (s) { segX.push(BX + Math.round(acc * SC)); acc += s[1]; });
    var BIG = SRC[2][1] / TOTAL;
    if (TOTAL !== 60000000 || SRC[3][1] !== 600 * 5000 || Math.round(BIG * 100) !== 25 || segX[4] + Math.round(SRC[4][1] * SC) !== BX + BW) throw new Error('funding-mix: data');
    var WORD = ['いいえ', '一部', 'はい'];
    var WTONE = ['tnonprofits-no', 'tnonprofits-mid', 'tnonprofits-yes'];
    var segs = function (n) { return range(n).map(function (k) { return 's' + k + ' c' + k; }).join(' '); };
    var traits = range(5).map(function (k) { return 't' + k; }).join(' ');
    var cards = range(5).map(function (k) { return 'c' + k; }).join(' ');
    var trait = function (k) {
      var s = SRC[k];
      return '<div class="tnonprofits-grid" style="grid-template-columns: 1fr 1fr">' +
        '<span class="tnonprofits-gh">柔軟</span><span class="tnonprofits-gh">安定</span>' +
        '<span class="' + WTONE[s[4]] + '">' + WORD[s[4]] + '</span><span class="' + WTONE[s[5]] + '">' + WORD[s[5]] + '</span></div>';
    };
    S.push(K.lesson({
      level: 'core', id: 'funding-mix', title: 'お金はどこから来るのか', pillar: 'ビジネス',
      tag: '非営利団体は寄付、助成金、委託、会費、自主事業収入の<b>組み合わせ</b>で成り立っています。',
      nt: nt, st: st,
      html:
        I('cap', BX, 30, 'こもれびキッズネットワーク（架空）· 1年間の収入', { w: 520, cls: 'tnonprofits-cap' }) +
        I('total', 560, 28, '¥60M', { w: 150, cls: 'tnonprofits-amt', style: 'text-align:right' }) +
        I('frame', BX, 60, '', { w: BW, h: 48, cls: 'tnonprofits-seg tnonprofits-ghost' }) +
        SRC.map(function (s, k) {
          return I('s' + k, segX[k], 60, '<b>' + M(s[1]) + '</b><small>' + pct(s[1] / TOTAL) + '</small>', { w: Math.round(s[1] * SC) - 2, h: 48, cls: 'tnonprofits-seg ' + s[2] }) +
            I('c' + k, BX + k * 150, 126, hd(s[0]) + '<div class="tnonprofits-amt">' + M(s[1]) + '</div><div class="tnonprofits-sub">' + s[3] + '</div>',
              { w: 140, cls: 'card tnonprofits-card tnonprofits-c1-src ' + s[2] }) +
            I('t' + k, BX + k * 150, 268, trait(k), { w: 140, cls: 'tnonprofits-c1-tr' });
        }).join('') +
        I('risk', BX, 324, '', { w: 740, cls: 'tnonprofits-tag red' }) +
        K.moral(st, '健全な構成：1つの資金提供者に未来を決めさせない'),
      reset: function (a) {
        SRC.forEach(function (s, k) { st.tone(a, 'c' + k, s[2]); });
        st.text(a, 'risk', f('市の委託が終われば、こもれびは<b>{0}</b>を失います。手紙1通で収入の{1}です。', M(SRC[2][1]), pct(BIG)));
      },
      steps: [
        { l: ['h1', 'intro'], on: 'cap total frame', say: 'こもれびキッズネットワーク（架空）は子どもの学習支援と食事を提供しています。年間<b>6,000万円</b>が必要ですが、全額を払う「お客さん」はいません。' },
        { l: ['h2', 'don'], on: 'cap total frame ' + segs(1), say: '<b>寄付</b>は個人や企業からの贈与です。ふつうは使命の範囲なら何にでも使えますが、金額は増えたり減ったりします。', set: function (a) { a.flash(st.id('s0')); } },
        { l: ['gr'], on: 'cap total frame ' + segs(2), say: '<b>助成金</b>は財団から1つの事業・1つの期間に対して出され、最後に報告が必要です。', set: function (a) { a.flash(st.id('s1')); } },
        { l: ['con'], on: 'cap total frame ' + segs(3), say: '<b>委託</b>はサービス提供への支払いで、ここでは市の子どもの食事です。ルールは支払う側が決めます。', set: function (a) { a.flash(st.id('s2')); } },
        { l: ['mem'], on: 'cap total frame ' + segs(4), say: '<b>会費</b>は少額ですが忠実です。会員は毎年更新し、さらに寄付してくれることも多いです。', set: function (a) { a.flash(st.id('s3')); } },
        { l: ['earn'], on: 'cap total frame ' + segs(5), say: '<b>自主事業収入</b>は、有料ワークショップなど何かを売って得るお金です。団体の中の小さなビジネスのようなものです。', set: function (a) { a.flash(st.id('s4')); } },
        { l: ['h3', 'flex', 'steady'], on: 'cap total frame ' + segs(5) + ' ' + traits, say: '2つの問いで比べます。お金は<b>柔軟</b>か、<b>安定</b>しているか。両方で勝つ収入源はありません。', wait: 4200 },
        { l: ['h4', 'risk'], on: 'cap total frame ' + segs(5) + ' risk', say: '1つの支払元である市が収入の4分の1を出しています。これが<b>集中リスク</b>です。1つの決定でプログラムが閉鎖されかねません。', set: function (a) {
          st.tone(a, 'c2', 'red'); a.flash(st.id('c2'));
        }, wait: 4200 },
        { l: ['h5', 'take'], on: 'cap total frame ' + segs(5) + ' risk moral', say: '優れた財務チームは合計だけでなく<b>構成</b>を見ます。収入源は複数、どれも大きすぎないこと。', set: function (a) { st.tone(a, 'c2', 'red'); } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'funding-mix': {
        facts: [['寄付', '見返りのない贈与。使命の範囲で何にでも使えることが多い。'],
          ['助成金', '財団や公的機関から特定の事業・期間に出るお金。条件と報告がある。'],
          ['委託（業務委託契約）', '決められたサービスの提供への支払い。量、質、報告は支払う側が決める。'],
          ['自主事業収入', '使命を支える商品やサービス（参加費、研修、店舗）の売上。'],
          ['収入の集中度', '最大の支払元1つが占める収入の割合。高いほど脆い。']],
        pitfalls: ['収入総額を健全性とみなすこと。使途の決まった6,000万円では、家賃を払うお金が残らないこともある。',
          '1つの大きな委託で成長し、それなしでは存続できなくなること。',
          '得られる収入より職員の時間コストの方が大きい自主事業を始めること。'],
        uses: ['年間予算での理事会による収入構成のレビュー。', 'ファンドレイジング戦略：次にどの収入源を伸ばすか、その理由。',
          'リスク登録簿：最大の資金提供者が離れたらどうなるか。'],
        interview: [{ q: '非営利団体が、1件の助成金1,000万円より寄付1,000万円を好むのはなぜですか？',
          a: '多くの人からの寄付はふつう使途の制約がなく、リスクも分散します。1件の助成金は事業に紐づき、期限があり、1つの資金提供者の判断に左右されます。どちらも役立ちますが、構成が大切です。' }]
      }
    });
  })();

  /* ======================= 2. Restricted vs unrestricted funds ======================= */
  (function () {
    var st = K.stage('tnonprofits-c2-');
    var I = st.I;
    var nt = K.notes('restricted-funds', [
      ['h1', '# 使途指定のお金と自由なお金'],
      ['two', '1円ごとに「ひも付き」か「ひも無し」かが決まっている'],
      ['', ''],
      ['h2', '# 使途指定（拘束あり）'],
      ['r1', '- 目的（学習支援）や時期（来年）に限定'],
      ['r2', '- 寄付者や助成契約が決める'],
      ['', ''],
      ['h3', '# 使途自由（拘束なし）'],
      ['u1', '- 使命の範囲なら何にでも使える'],
      ['u2', '- 管理費を払う：家賃、財務、IT、ファンドレイジング'],
      ['', ''],
      ['h4', '# 準備金'],
      ['res', '使途自由な準備金 ÷ 月間支出 = 月数'],
      ['', ''],
      ['h5', '# 基金別会計'],
      ['fa', 'すべての取引に基金コードを付ける'],
      ['fb', '違う用途に使った？返還を求められることも'],
      ['', ''],
      ['take', '→ 使途自由なお金が組織の明かりを灯し続ける']
    ]);
    /* income by fund: [name, yen, restricted?] */
    var INC = [['学習支援の助成金', 15000000, 1], ['市の食事委託', 15000000, 1], ['奨学金への寄付', 4000000, 1],
      ['一般寄付', 14000000, 0], ['会費', 3000000, 0], ['自主事業収入', 9000000, 0]];
    var RES = sum(INC.filter(function (r) { return r[2]; }).map(function (r) { return r[1]; }));
    var UNR = sum(INC.filter(function (r) { return !r[2]; }).map(function (r) { return r[1]; }));
    /* core (shared) costs */
    var CORE = [['家賃', 6000000], ['財務・総務の職員', 10000000], ['ファンドレイジング', 4000000], ['IT', 2000000], ['理事会、監査、保険', 2000000]];
    var CORE_T = sum(CORE.map(function (c) { return c[1]; }));
    var OH_RATE = 0.10, OH = (INC[0][1] + INC[1][1]) * OH_RATE;   /* overhead the grant and the contract allow */
    var UNR_PAYS = CORE_T - OH, SURPLUS = UNR - UNR_PAYS;
    var CARRY = 1000000, RES_SPENT = RES - CARRY;                  /* scholarship money not yet paid out */
    var SPEND = RES_SPENT + UNR_PAYS, MONTH = SPEND / 12;
    var START = 13000000, END = START + SURPLUS, MONTHS = END / MONTH;
    if (RES !== 34000000 || UNR !== 26000000 || RES + UNR !== 60000000 || CORE_T !== 24000000 || OH !== 3000000 || UNR_PAYS !== 21000000 ||
      SURPLUS !== 5000000 || SPEND !== 54000000 || MONTH !== 4500000 || END !== 18000000 || MONTHS !== 4) throw new Error('restricted-funds: data');
    var JH = 200, JS = JH / 40000000;   /* jar: 200 px = ¥40M */
    var px = function (v) { return Math.round(v * JS) + 'px'; };
    var jar = function (k, label, tone) {
      return I('jl' + k, 30 + k * 190, 50, label, { w: 160, cls: 'tnonprofits-jarlab' }) +
        I('j' + k, 40 + k * 190, 96, '<div class="tnonprofits-fill" id="tnonprofits-c2-f' + k + '"></div>', { w: 140, h: JH, cls: 'tnonprofits-jar ' + tone }) +
        I('jv' + k, 30 + k * 190, 304, '', { w: 160, cls: 'tnonprofits-jarlab' });
    };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var rows = function (filter) {
      return INC.filter(function (r) { return r[2] === filter; }).map(function (r) { return f('{0}: <b>{1}</b>', r[0], M(r[1])); });
    };
    var jars = 'jl0 j0 jv0 jl1 j1 jv1';
    S.push(K.lesson({
      level: 'core', id: 'restricted-funds', title: '使途指定のお金と自由なお金', pillar: '財務',
      tag: '目的の決まったお金では家賃を払えません。<b>使途自由な資金</b>が組織を生かします。',
      nt: nt, st: st,
      html:
        jar(0, '使途指定', 'purple') + jar(1, '使途自由', 'green') +
        I('x0', 70, 170, '✗ 家賃には使えない', { w: 80, cls: 'tnonprofits-tag red' }) +
        I('x1', 260, 170, '✓ 家賃を払える', { w: 80, cls: 'tnonprofits-tag green' }) +
        I('side', 420, 50, '', { w: 360, cls: 'card gray tnonprofits-side' }) +
        I('t0', 420, 250, '', { w: 170, cls: 'tnonprofits-tile amber' }) +
        I('t1', 610, 250, '', { w: 170, cls: 'tnonprofits-tile green' }) +
        K.moral(st, '使途自由なお金が組織の明かりを灯し続ける'),
      reset: function (a) {
        st.css(a, 'f0', 'height', px(RES)); st.css(a, 'f1', 'height', px(UNR));
        st.text(a, 'jv0', M(RES) + '<small>' + pct(RES / 60000000) + '</small>');
        st.text(a, 'jv1', M(UNR) + '<small>' + pct(UNR / 60000000) + '</small>');
        st.text(a, 't0', K.tile('管理費', M(CORE_T), f('資金提供者が認める管理費：{0}', M(OH))));
        st.text(a, 't1', K.tile('使途自由な資金で負担', M(UNR_PAYS), f('残り：{0}', M(SURPLUS))));
        st.tone(a, 't0', 'amber'); st.tone(a, 't1', 'green');
      },
      steps: [
        { l: ['h1', 'two'], on: jars + ' side', say: 'こもれびの6,000万円は2つの瓶に入ります。1円ごとに<b>ひも付きかどうか</b>が決まっています。', set: function (a) {
          side(a, '2種類のお金', ['<b>使途指定</b>：何に使うかは寄付者が決める。', '<b>使途自由</b>：団体が決める。']);
        } },
        { l: ['h2', 'r1', 'r2'], on: jars + ' side', say: '<b>使途指定</b>のお金は目的や時期に限定されています。学習支援の助成金、食事の委託、奨学金への寄付です。', set: function (a) {
          side(a, f('使途指定 · {0}', M(RES)), rows(1)); a.flash(st.id('j0'));
        } },
        { l: ['h3', 'u1'], on: jars + ' side', say: '<b>使途自由</b>のお金は使命の範囲なら何にでも使えます。一般寄付、会費、自主事業収入です。', set: function (a) {
          side(a, f('使途自由 · {0}', M(UNR)), rows(0)); a.flash(st.id('j1'));
        } },
        { l: ['u2'], on: jars + ' side x0 x1', say: '家賃の請求が届きました。学習支援の助成金では払え<b>ません</b>。払えるのは使途自由なお金だけです。', set: function (a) {
          side(a, f('請求：事務所の家賃 {0}', M(CORE[0][1])), ['助成契約には「学習支援の費用のみ」とある。', 'だから家賃は使途自由の瓶から払う。']);
          a.send(st.id('side'), st.id('j0'), '¥ 家賃', 'tnonprofits-bad');
          a.later(700, function () { a.send(st.id('side'), st.id('j1'), '¥ 家賃', 'tnonprofits-pk'); });
        }, wait: 4000 },
        { l: ['u2'], on: jars + ' side t0', say: f('家賃は<b>管理費</b>の1つにすぎません。財務、IT、ファンドレイジング、理事会を合わせると{0}。資金提供者が認める管理費は{1}だけです。', M(CORE_T), M(OH)), set: function (a) {
          side(a, '管理費（すべてのプログラムで共有）', CORE.map(function (c) { return f('{0}: <b>{1}</b>', c[0], M(c[1])); }));
        }, wait: 4200 },
        { l: ['u2'], on: jars + ' side t0 t1', say: f('そのため使途自由の瓶から{0}を払います。{1}のうち残るのは<b>{2}</b>だけです。', M(UNR_PAYS), M(UNR), M(SURPLUS)), set: function (a) {
          st.css(a, 'f1', 'height', px(SURPLUS)); st.text(a, 'jv1', f('残り{0}', M(SURPLUS)) + '<small>' + f('{0}のうち', M(UNR)) + '</small>');
          st.css(a, 'f0', 'height', px(CARRY)); st.text(a, 'jv0', f('残り{0}', M(CARRY)) + '<small>' + '奨学金、来年分' + '</small>');
          side(a, '1年後', [f('使途指定：{0}を目的どおりに使い、{1}を来年へ繰り越し。', M(RES_SPENT), M(CARRY)), f('使途自由：管理費{0}を支払い。', M(UNR_PAYS))]);
        }, wait: 4200 },
        { l: ['h4', 'res'], on: jars + ' side t0 t1', say: f('余剰は<b>準備金</b>へ：{0}。月間支出は{1}なので、準備金は<b>{2}か月分</b>です。', M(END), M(MONTH), MONTHS), set: function (a) {
          st.css(a, 'f1', 'height', px(SURPLUS)); st.text(a, 'jv1', f('残り{0}', M(SURPLUS)) + '<small>' + f('{0}のうち', M(UNR)) + '</small>');
          st.css(a, 'f0', 'height', px(CARRY)); st.text(a, 'jv0', f('残り{0}', M(CARRY)) + '<small>' + '奨学金、来年分' + '</small>');
          side(a, '準備金', [f('{0} + 余剰{1} = <b>{2}</b>', M(START), M(SURPLUS), M(END)), f('{0} ÷ 月{1} = 運営費<b>{2}か月分</b>', M(END), M(MONTH), MONTHS), '繰り越した使途指定のお金は準備金ではない。']);
          st.text(a, 't1', K.tile('準備金', M(END), f('{0}か月', MONTHS)));
        }, wait: 4400 },
        { l: ['h5', 'fa', 'fb'], on: jars + ' side t0 t1', say: '<b>基金別会計</b>ではすべての取引に基金コードを付けるので、寄付者ごとにお金の行き先を示せます。', set: function (a) {
          st.css(a, 'f1', 'height', px(SURPLUS)); st.text(a, 'jv1', f('残り{0}', M(SURPLUS)) + '<small>' + f('{0}のうち', M(UNR)) + '</small>');
          st.css(a, 'f0', 'height', px(CARRY)); st.text(a, 'jv0', f('残り{0}', M(CARRY)) + '<small>' + '奨学金、来年分' + '</small>');
          side(a, '基金コード付きの元帳', ['講師の交通費 · <b>F-TUT</b> · 使途指定', '事務所の家賃 · <b>F-GEN</b> · 使途自由', '奨学金 · <b>F-SCH</b> · 使途指定', '基金を間違えた？寄付者が返金を求めることも。']);
          st.text(a, 't1', K.tile('準備金', M(END), f('{0}か月', MONTHS)));
        }, wait: 4200 },
        { l: ['take'], on: jars + ' side t0 t1 moral', say: '大きな使途指定の助成金は見栄えがしますが、悪い年を乗り切れるかを決めるのは<b>使途自由</b>な資金の割合です。', set: function (a) {
          st.css(a, 'f1', 'height', px(SURPLUS)); st.text(a, 'jv1', f('残り{0}', M(SURPLUS)) + '<small>' + f('{0}のうち', M(UNR)) + '</small>');
          st.css(a, 'f0', 'height', px(CARRY)); st.text(a, 'jv0', f('残り{0}', M(CARRY)) + '<small>' + '奨学金、来年分' + '</small>');
          side(a, '資金提供者に求めること', ['フルコスト・リカバリー：管理費の公平な負担。', '複数年の、使途自由な支援。']);
          st.text(a, 't1', K.tile('準備金', M(END), f('{0}か月', MONTHS)));
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'restricted-funds': {
        facts: [['使途指定基金', '提供者が目的や時期を限定したお金。その通りに使わなければならない。'],
          ['使途自由基金', '団体が使命の範囲内でどんな活動にも使えるお金。'],
          ['管理費（オーバーヘッド）', '特定のプログラムに属さない共通費用：家賃、財務、IT、ガバナンス、ファンドレイジング。'],
          ['フルコスト・リカバリー', '事業の価格に管理費の公平な負担分を含めること。'],
          ['準備金方針', '自由な準備金を支出の何か月分持つか、その理由を理事会が決めたもの。']],
        pitfalls: ['まだ使っていない使途指定のお金を準備金として数えること。',
          '管理費を払わない助成金を受け、新しい事業のたびに本部が苦しくなること。',
          '基金コードなしで1つの口座に混ぜ、寄付者のお金の行き先を誰も示せないこと。'],
        uses: ['予算作成：各費目をどの基金が払うか。', '助成金の報告：合意した予算に対する基金別の支出。',
          '理事会への財務報告：自由な準備金の月数。'],
        interview: [{ q: '銀行に1億円あるのに、お金が足りないと言う団体があります。どういうことですか？',
          a: '大半が使途指定、つまり事業や将来の年度に紐づいているのかもしれません。管理費を払ったりショックを吸収したりできるのは、使途自由で使い道の決まっていないお金だけです。残高が大きくても自由な準備金は小さいことがあります。' }]
      }
    });
  })();

  /* ======================= 3. Programme design and theory of change ======================= */
  (function () {
    var st = K.stage('tnonprofits-c3-');
    var I = st.I;
    var nt = K.notes('theory-of-change', [
      ['h1', '# セオリー・オブ・チェンジ（変化の理論）'],
      ['prob', '課題と、起こしたい変化から始める'],
      ['', ''],
      ['h2', '# つながり'],
      ['imp', 'インパクト：人々の暮らしの長期的な変化'],
      ['out', 'アウトカム：支援対象者に起きる変化'],
      ['op', 'アウトプット：提供したものを数えたもの'],
      ['act', '活動：あなたがすること'],
      ['inp', 'インプット：お金、人、場所'],
      ['', ''],
      ['h3', '# 前から読む'],
      ['ift', 'これをすれば、あれが起きる。なぜなら…'],
      ['asm', '「なぜなら」はすべて前提：検証する'],
      ['', ''],
      ['h4', '# 指標'],
      ['ind', '各箱に1つの指標を、始める前に決める'],
      ['', ''],
      ['take', '→ 後ろから設計し、前から実行する']
    ]);
    var KIDS = 120, PER_WEEK = 2, WEEKS = 38, SESS = KIDS * PER_WEEK * WEEKS, BUDGET = 15000000, PER_KID = BUDGET / KIDS;
    if (SESS !== 9120 || PER_KID !== 125000) throw new Error('theory-of-change: data');
    /* left to right: [box, content, tone, indicator] */
    var BOX = [
      ['インプット', f('{0} · ボランティア講師40人 · 職員3人', M(BUDGET)), 'gray', '使った予算'],
      ['活動', '週2回の学習支援と温かい食事', 'blue', '実施した回数'],
      ['アウトプット', f('子ども{0}人 · {1}回', KIDS, K.n(SESS)), 'amber', '出席率'],
      ['アウトカム', '算数の点数向上、登校の安定', 'green', 'テストの点数'],
      ['インパクト', '高校を卒業する子どもが増える', 'purple', '卒業率']
    ];
    var ASM = ['講師が1年間続ける', '子どもが定期的に来る', '内容が学校の勉強に合う', '成績が上がると学校を続ける'];
    var BX = function (k) { return 16 + k * 158; }, BW = 140, BY = 120;
    var boxes = function (from) { return range(5).filter(function (k) { return k >= from; }).map(function (k) { return 'b' + k; }).join(' '); };
    var wires = range(4).map(function (k) { return 'w' + k; }).join(' ');
    var asms = range(4).map(function (k) { return 'a' + k; }).join(' ');
    var inds = range(5).map(function (k) { return 'i' + k; }).join(' ');
    S.push(K.lesson({
      level: 'core', id: 'theory-of-change', title: 'プログラム設計とセオリー・オブ・チェンジ', pillar: 'プログラム',
      tag: '<b>セオリー・オブ・チェンジ</b>は、することと起こしたい変化をつなぎ、その間にある前提を明らかにします。',
      nt: nt, st: st,
      html:
        LL.svg(range(4).map(function (k) { return st.W('w' + k, 'M ' + (BX(k) + BW + 1) + ' 170 L ' + (BX(k + 1) - 3) + ' 170', {}); }).join('')) +
        I('prob', 16, 34, '<b>課題：</b>低所得家庭の子どもが算数で遅れ、早く学校をやめてしまう。', { w: 768, cls: 'tnonprofits-tag gray' }) +
        BOX.map(function (b, k) {
          return I('b' + k, BX(k), BY, K.node(b[0], b[1]), { w: BW, h: 100, cls: 'tnonprofits-node ' + b[2] }) +
            I('i' + k, BX(k), 330, '📏 ' + b[3], { w: BW, cls: 'tnonprofits-tag ' + b[2] });
        }).join('') +
        ASM.map(function (t, k) { return I('a' + k, BX(k) + 74, 244, '? ' + t, { w: 150, cls: 'tnonprofits-tag amber' }); }).join('') +
        I('dir', 16, 86, '', { w: 768, cls: 'tnonprofits-cap' }) +
        K.moral(st, '後ろから設計し、前から実行する'),
      reset: function (a) {
        st.mark(a, boxes(0), '', 'tnonprofits-on');
        st.text(a, 'dir', '← 右から設計');
      },
      steps: [
        { l: ['h1', 'prob'], on: 'prob', say: 'こもれびは算数で遅れている子どもを助けたいと考えています。良いプログラムは好きな活動からではなく、<b>課題</b>から始まります。' },
        { l: ['h2', 'imp'], on: 'prob dir ' + boxes(4), say: 'いちばん遠い端から始めます。長期的な変化である<b>インパクト</b>。ここでは、高校を卒業する子どもが増えることです。', set: function (a) { st.mark(a, boxes(0), 'b4', 'tnonprofits-on'); } },
        { l: ['out'], on: 'prob dir ' + boxes(3), say: '<b>アウトカム</b>はプログラムの期間中に子どもに起きる変化です。算数の点数の向上と、登校の安定です。', set: function (a) { st.mark(a, boxes(0), 'b3', 'tnonprofits-on'); } },
        { l: ['op'], on: 'prob dir ' + boxes(2), say: f('<b>アウトプット</b>は提供したものを数えたものです：子ども{0}人 × 週{1}回 × {2}週 = {3}回。', KIDS, PER_WEEK, WEEKS, K.n(SESS)), set: function (a) { st.mark(a, boxes(0), 'b2', 'tnonprofits-on'); }, wait: 4200 },
        { l: ['act'], on: 'prob dir ' + boxes(1), say: '<b>活動</b>はチームがすることです。週2回の学習支援と、空腹の子どもが集中できるよう温かい食事です。', set: function (a) { st.mark(a, boxes(0), 'b1', 'tnonprofits-on'); } },
        { l: ['inp'], on: 'prob dir ' + boxes(0), say: f('<b>インプット</b>は資源です：{0}、ボランティア講師40人、職員3人。子ども1人あたり年間{1}です。', M(BUDGET), K.yen(PER_KID)), set: function (a) { st.mark(a, boxes(0), 'b0', 'tnonprofits-on'); } },
        { l: ['h3', 'ift'], on: 'prob dir ' + boxes(0) + ' ' + wires, say: '次に<b>もし…なら</b>の連鎖として前から読みます。学習支援をすれば子どもが通い、通えば点数が上がり…', set: function (a) {
          st.text(a, 'dir', '左から実行 →');
        } },
        { l: ['asm'], on: 'prob dir ' + boxes(0) + ' ' + wires + ' ' + asms, say: 'どの矢印にも<b>前提</b>が隠れています。子どもが定期的に来なければ、その矢印の先は何も起きません。', set: function (a) {
          st.text(a, 'dir', '左から実行 →'); a.flash(st.id('a1'));
        }, wait: 4200 },
        { l: ['h4', 'ind'], on: 'prob dir ' + boxes(0) + ' ' + wires + ' ' + asms + ' ' + inds, say: '始める前に各箱に<b>指標</b>を1つ決めておくと、どのつながりが切れたか早く分かります。', set: function (a) {
          st.text(a, 'dir', '左から実行 →');
        } },
        { l: ['take'], on: 'prob dir ' + boxes(0) + ' ' + wires + ' ' + asms + ' ' + inds + ' moral', say: '起こしたい変化から<b>後ろ向きに</b>設計し、前提を1つずつ検証しながら<b>前向きに</b>実行します。', set: function (a) {
          st.text(a, 'dir', '左から実行 →');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'theory-of-change': {
        facts: [['セオリー・オブ・チェンジ', '活動から長期的な変化までの地図。前提も書き出す。'],
          ['ロジックモデル / ログフレーム', '表の形：インプット、活動、アウトプット、アウトカム、インパクトに指標と前提を付ける。'],
          ['アウトプット', '提供して数えられるもの：回数、食事数、研修を受けた人数。'],
          ['アウトカム', '支援対象者に起きる変化：スキル、行動、状況。'],
          ['前提', 'あるステップが次につながるために、真でなければならないこと。']],
        pitfalls: ['好きな活動から始め、後から大きな目標へ矢印を引くこと。',
          '実はアウトプットであるものをアウトカムとして書くこと（「子ども120人が参加」）。',
          '前提を書かず、最も弱いつながりを誰も確認しないこと。'],
        uses: ['助成金の申請で求められる。', '新しいプログラムで何を測るか決めるとき。',
          'プログラムの振り返り：結果が期待外れのとき、どの前提が崩れたか。'],
        interview: [{ q: 'アウトプットとアウトカムの違いは何ですか？',
          a: 'アウトプットはプログラムが提供したもの（学習支援9,120回）です。アウトカムはその結果として支援対象者に起きた変化（算数の点数向上）です。成果に対して支払う資金提供者が増えているので、この違いは重要です。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
