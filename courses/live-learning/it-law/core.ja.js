/* Contracts & IT Law Basics track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. Notes panel (lang: 'notes'): each step points at note lines found by a fixed key
 * (K.notes(...).at('key')), so the Japanese copy keeps the same lines.
 * This file also defines the small stage kit (window.TITLAW) that the other level files reuse.
 * Every step paints its full end state (paint() shows exactly the listed items), so a jump lands on the
 * same picture as playback. Every class and id starts with titlaw- (CSS: core.css).
 * People, companies and figures are fictional examples. General education, not legal advice:
 * laws change, so check the official source (as of 2026). */
(function () {
  'use strict';
  var I = LL.item;

  /* ================= kit ================= */
  var K = window.TITLAW = window.TITLAW || {};
  K.TONES = 'gray blue green red amber purple';
  K.ROWST = 'on ok bad warn dim cut';
  K.tone = function (a, ids, t) { a.rm(ids, K.TONES); if (t) a.add(ids, t); };
  K.st = function (a, ids, s) { a.rm(ids, K.ROWST); if (s) a.add(ids, s); };
  /* notes panel: rows are [key, text] or '' (blank line); at('key', ...) -> line index (or array) */
  K.notes = function (name, rows) {
    var keys = [], lines = [];
    rows.forEach(function (r) {
      if (typeof r === 'string') { keys.push(null); lines.push(r); } else { keys.push(r[0]); lines.push(r[1]); }
    });
    return {
      code: lines.join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = keys.indexOf(arguments[k]);
          if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  K.painter = function (all) {
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      var off = all.split(' ').filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  K.moral = function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  K.card = function (id, x, y, w, head, body, tone, extra) {
    return I(id, x, y, (head ? '<div class="hd">' + head + '</div>' : '') + body, { w: w, cls: 'card ' + (tone || 'gray') + ' hidden ' + (extra || '') });
  };
  K.row = function (id, label, val) {
    return '<div class="titlaw-row" id="' + id + '"><span>' + label + '</span>' + (val === undefined ? '' : '<b id="' + id + '-v">' + val + '</b>') + '</div>';
  };
  K.party = function (id, x, y, letter, name, role, tone) {
    return I(id, x, y, '<div class="titlaw-av">' + letter + '</div><b>' + name + '</b><small>' + role + '</small>', { w: 150, cls: 'titlaw-party ' + tone + ' hidden' });
  };
  K.bar = function (id, label, val) {
    return '<div class="titlaw-bar"><span>' + label + '</span><div class="titlaw-trk"><i id="' + id + '"></i><em id="' + id + '-l" style="opacity:0"></em></div><b id="' + id + '-v">' + val + '</b></div>';
  };
  K.stamp = function (id, x, y, w, text, tone) { return I(id, x, y, text, { w: w, cls: 'titlaw-stamp ' + tone + ' hidden' }); };
  K.yen = function (m) { return '¥' + (Math.round(m * 10) / 10).toFixed(1) + 'M'; };
  K.pct = function (v, max) { return Math.round(v / max * 1000) / 10 + '%'; };

  var tone = K.tone, st = K.st, card = K.card, row = K.row, yen = K.yen;
  var S = [];

  /* ======================= 1. What Makes a Contract ======================= */
  var cb = K.notes('contract-basics', [
    ['t', '# 契約とは何か'],
    ['t2', '法律が守らせる約束'],
    '',
    ['h1', '# 成立のしかた'],
    ['o', '- 申込み：明確な条件、拘束される意思'],
    ['c', '- 反対申込みは最初の申込みを終わらせる'],
    ['a', '- 同じ条件の承諾 = 合意'],
    '',
    ['h2', '# 生まれるもの'],
    ['ob', '- 双方の義務'],
    ['br', '- 違反：履行請求、損害賠償、解除'],
    '',
    ['h3', '# 形式'],
    ['jp', '- 日本：多くの契約は合意だけで成立'],
    ['wr', '- 書面は証拠（保証契約は書面が必要）'],
    ['cl', '- 英米法では約因も必要'],
    '',
    ['h4', '# ポイント'],
    ['tk', '- 申込み + 承諾。そして書面に残す']
  ]);
  var OFFER = 3.6, COUNTER = 3.2;
  if (!(COUNTER < OFFER) || Math.round((OFFER - COUNTER) * 10) !== 4) throw new Error('contract-basics: data');
  var cbAll = 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con titlaw-cb-jp titlaw-cb-cl titlaw-cb-rem titlaw-cb-late titlaw-cb-moral';
  var cbPaint = K.painter(cbAll);
  S.push({
    level: 'core', id: 'contract-basics', title: '契約とは何か', pillar: '契約', file: 'contract-basics.md',
    tag: '<b>申込み</b>と、同じ条件への<b>承諾</b>で契約が成立します。法律が守らせる約束です。',
    code: cb.code,
    html:
      K.party('titlaw-cb-ven', 40, 30, 'K', 'クモ・アプリ', 'ベンダー · 伊藤ハナ', 'blue') +
      K.party('titlaw-cb-cli', 610, 30, 'S', 'ソラ・ベーカリー', '顧客 · 森ケン', 'amber') +
      card('titlaw-cb-deal', 240, 24, 320, '交渉中の条件',
        row('titlaw-cb-o1', '申込み：予約アプリの開発', yen(OFFER)) +
        row('titlaw-cb-o2', 'ソラからの反対申込み', yen(COUNTER)) +
        row('titlaw-cb-o3', 'クモ：「承知しました」', yen(COUNTER)), 'gray') +
      card('titlaw-cb-con', 240, 196, 320, '契約成立',
        row('titlaw-cb-ob1', 'クモは6月30日までにアプリを納品') +
        row('titlaw-cb-ob2', 'ソラは検収後に¥3.2Mを支払う'), 'green') +
      card('titlaw-cb-jp', 20, 196, 200, '日本',
        row('titlaw-cb-j1', '合意だけで拘束力あり') + row('titlaw-cb-j2', '書面 = 証拠') + row('titlaw-cb-j3', '保証：書面が必要'), 'purple') +
      card('titlaw-cb-cl', 580, 196, 200, '英米法（英国、米国）',
        row('titlaw-cb-c1', '約因も必要') + row('titlaw-cb-c2', '双方が何かを与える'), 'gray') +
      I('titlaw-cb-late', 240, 320, '<span class="chip red">6月30日：アプリ未納品</span>', { w: 320, cls: 'titlaw-chips hidden' }) +
      I('titlaw-cb-rem', 200, 352, '<span class="chip blue">納品を請求</span> <span class="chip blue">損害賠償を請求</span> <span class="chip blue">解除</span>', { w: 400, cls: 'titlaw-chips hidden' }) +
      K.moral('titlaw-cb-moral', '申込み + 承諾で成立、書面で証明'),
    steps: [
      { line: cb.at('t', 't2'), say: 'クモ・アプリはソラ・ベーカリーの予約アプリを作りたいと考えています。<b>契約</b>とは、法律が守らせる二者間の約束です。', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli');
      }, wait: 3200 },
      { line: cb.at('h1', 'o'), say: 'ハナが<b>申込み</b>を送ります。明確な条件（アプリ、¥3.6M）と、ソラが承諾すれば拘束される意思です。', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal'); a.hide('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-o1', 'on'); st(a, 'titlaw-cb-o2 titlaw-cb-o3', '');
        a.send('titlaw-cb-ven', 'titlaw-cb-cli', yen(OFFER));
      }, wait: 3400 },
      { line: cb.at('c'), say: 'ケンは「いいですが¥3.2Mで」と返します。これは承諾ではなく<b>反対申込み</b>で、最初の申込みは消えます。', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal'); a.show('titlaw-cb-o2'); a.hide('titlaw-cb-o3');
        st(a, 'titlaw-cb-o1', 'cut'); st(a, 'titlaw-cb-o2', 'on');
        a.send('titlaw-cb-cli', 'titlaw-cb-ven', yen(COUNTER));
      }, wait: 3600 },
      { line: cb.at('a'), say: 'ハナが<b>同じ条件</b>を承諾します。申込みと一致する承諾。この瞬間に契約が成立します。', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con'); a.show('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-o1', 'cut'); st(a, 'titlaw-cb-o2', ''); st(a, 'titlaw-cb-o3', 'ok');
        st(a, 'titlaw-cb-ob1 titlaw-cb-ob2', 'dim');
        a.send('titlaw-cb-ven', 'titlaw-cb-cli', '✓'); a.flash('titlaw-cb-con');
      }, wait: 3400 },
      { line: cb.at('h2', 'ob'), say: '契約は<b>双方の義務</b>を生みます。クモは納品し、ソラは支払います。互いに相手を頼りにできます。', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con'); a.show('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-ob1 titlaw-cb-ob2', 'on'); tone(a, 'titlaw-cb-ven', 'blue'); tone(a, 'titlaw-cb-cli', 'amber');
      }, wait: 3400 },
      { line: cb.at('h3', 'jp', 'wr'), say: '日本では多くの契約が合意だけで、電話でも成立します。<b>書面は証拠</b>です。保証契約など一部は書面が必要です。', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con titlaw-cb-jp'); a.show('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-ob1 titlaw-cb-ob2', ''); st(a, 'titlaw-cb-j2', 'on'); st(a, 'titlaw-cb-j3', 'warn');
      }, wait: 3800 },
      { line: cb.at('cl'), say: '英米法の国では<b>約因</b>も必要です。双方が価値のあるものを与えること。ここではアプリとお金です。', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con titlaw-cb-jp titlaw-cb-cl'); a.show('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-j2 titlaw-cb-j3', ''); st(a, 'titlaw-cb-c1', 'on');
      }, wait: 3400 },
      { line: cb.at('br'), say: '6月30日を過ぎてもアプリが届きません。<b>債務不履行</b>です。ソラは納品の請求、損害賠償、契約の解除ができます。', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con titlaw-cb-jp titlaw-cb-cl titlaw-cb-late titlaw-cb-rem'); a.show('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-c1', ''); st(a, 'titlaw-cb-ob1', 'bad'); tone(a, 'titlaw-cb-ven', 'red'); a.flash('titlaw-cb-late');
      }, wait: 3600 },
      { line: cb.at('h4', 'tk'), say: '申込みと承諾で取引が成立します。書面に残せば、何に合意したかを<b>証明</b>しやすくなります。', run: function (a) {
        cbPaint(a, 'titlaw-cb-ven titlaw-cb-cli titlaw-cb-deal titlaw-cb-con titlaw-cb-jp titlaw-cb-cl titlaw-cb-moral'); a.show('titlaw-cb-o2 titlaw-cb-o3');
        st(a, 'titlaw-cb-ob1', ''); tone(a, 'titlaw-cb-ven', 'blue');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. Anatomy of an IT Contract ======================= */
  var an = K.notes('contract-anatomy', [
    ['t', '# IT契約の構成'],
    ['t2', 'どの条項も「もしも」に答える'],
    '',
    ['h1', '# 主な条項'],
    ['c1', '- 1. 当事者と定義'],
    ['c2', '- 2. 範囲、成果物、検収'],
    ['c3', '- 3. 価格と支払い'],
    ['c4', '- 4. 期間、更新、解除'],
    ['c5', '- 5. 保証とサービスレベル'],
    ['c6', '- 6. 責任の制限'],
    ['c7', '- 7. 秘密保持とデータ'],
    ['c8', '- 8. 知的財産'],
    ['c9', '- 9. 準拠法と紛争解決'],
    '',
    ['h2', '# 上限を数字で'],
    ['cap', '- 上限 = 直近12か月に支払った料金'],
    '',
    ['h3', '# ポイント'],
    ['tk', '- 各条項を将来の問題として読む']
  ]);
  var FEE = 1.0, CAP_M = 12, CLAIM = 30;
  var CAP = FEE * CAP_M, RECOVER = Math.min(CLAIM, CAP), GAP = CLAIM - RECOVER;
  if (CAP !== 12 || RECOVER !== 12 || GAP !== 18) throw new Error('contract-anatomy: data');
  var CL = ['当事者と定義', '範囲、成果物、検収', '価格と支払い', '期間、更新、解除',
    '保証とサービスレベル', '責任制限', '秘密保持とデータ', '知的財産', '準拠法と紛争解決'];
  var WHAT = [
    ['誰が拘束される？', '正式名称と住所。「本サービス」などの用語は一度だけ定義します。'],
    ['「完成」の意見が割れたら？', '範囲の一覧と、顧客が10営業日以内に行う検収テスト。'],
    ['いつ、いくら？', '月¥1.0M、各請求書から30日以内に支払い。'],
    ['どう抜ける？', '1年。3か月前に解約しなければ更新。重大な違反があればどちらも解除できます。'],
    ['壊れたら？', '6か月以内に見つかった不具合は無償で修正。稼働率目標：月99.9%。'],
    ['損害が巨額なら？', '責任の総額は直近12か月の料金が上限です。'],
    ['秘密が漏れたら？', 'データはこの契約のためだけに使用。漏えいは24時間以内に報告。'],
    ['成果は誰のもの？', '成果物は顧客のもの。ベンダーは自社のツールとノウハウを保持します。'],
    ['どの法律、どの裁判所？', '日本法。紛争は東京地方裁判所で解決します。']
  ];
  var anRows = CL.map(function (t, k) { return '<div class="titlaw-row" id="titlaw-an-r' + k + '"><span>' + t + '</span><i>' + (k + 1) + '</i></div>'; }).join('');
  var anIds = CL.map(function (t, k) { return 'titlaw-an-r' + k; }).join(' ');
  var anAll = 'titlaw-an-doc titlaw-an-q titlaw-an-bars titlaw-an-moral';
  var anPaint = K.painter(anAll);
  var anQ = function (a, k) {
    a.set('titlaw-an-q', '<div class="hd">もしも… <b>' + (k + 1) + ' / 9</b></div><div class="titlaw-big">' + WHAT[k][0] + '</div><div class="titlaw-sm">' + WHAT[k][1] + '</div>');
  };
  var anHi = function (a, upto) {
    CL.forEach(function (t, k) { st(a, 'titlaw-an-r' + k, k < upto ? 'ok' : k === upto ? 'on' : 'dim'); });
  };
  var anBars = function (a, on) {
    a.css('titlaw-an-b0', 'width', on ? '100%' : '0%'); a.css('titlaw-an-b1', 'width', on ? Math.round(RECOVER / CLAIM * 100) + '%' : '0%');
    a.css('titlaw-an-b0-l', 'left', Math.round(CAP / CLAIM * 100) + '%'); a.css('titlaw-an-b0-l', 'opacity', on ? '1' : '0');
  };
  var anStep = function (k, line, say, extra) {
    return { line: line, say: say, run: function (a) {
      anPaint(a, 'titlaw-an-doc titlaw-an-q' + (extra ? ' titlaw-an-bars' : ''));
      anHi(a, k); anQ(a, k); anBars(a, !!extra);
    }, wait: 3400 };
  };
  S.push({
    level: 'core', id: 'contract-anatomy', title: 'IT契約の構成', pillar: '契約', file: 'contract-anatomy.md',
    tag: '多くのIT契約は9つの条項でできています。それぞれが起きる前に<b>「もしも」</b>に答えます。',
    code: an.code,
    html:
      card('titlaw-an-doc', 20, 14, 340, 'サービス契約書 · クモ・アプリ ↔ ソラ・ベーカリー', anRows, 'gray') +
      I('titlaw-an-q', 384, 14, '', { w: 396, cls: 'card blue hidden' }) +
      card('titlaw-an-bars', 384, 214, 396, '¥30.0Mの損失と上限',
        K.bar('titlaw-an-b0', '損失', yen(CLAIM)) + K.bar('titlaw-an-b1', '回収可能', yen(RECOVER)) +
        '<div class="titlaw-cap">上限 = ¥1.0M × 12か月 = ¥12.0M · 顧客負担 ¥18.0M</div>', 'red') +
      K.moral('titlaw-an-moral', 'どの条項も、前もって解いておいた問題'),
    steps: [
      anStep(0, an.at('t', 't2', 'h1', 'c1'), '契約は将来の問いへの答えの一覧です。第1条は<b>誰が</b>拘束されるか、主な用語の意味を決めます。'),
      anStep(1, an.at('c2'), 'IT紛争の多くは<b>「完成」</b>をめぐるものです。明確な範囲と検収テストで決着します。'),
      anStep(2, an.at('c3'), '<b>価格と支払い</b>：いくらか、請求書の期限はいつか、遅れたらどうなるか。'),
      anStep(3, an.at('c4'), '<b>期間と解除</b>：どれだけ続くか、どう更新するか、各当事者がどう抜けられるか。'),
      anStep(4, an.at('c5'), '<b>保証とサービスレベル</b>は、約束する品質と、満たせないときの扱いを定めます。'),
      anStep(5, an.at('c6', 'h2', 'cap'), '¥30.0Mの損失が12か月分の料金の<b>上限</b>にぶつかります。請求できるのは¥12.0Mだけで、顧客が¥18.0Mを負担します。', true),
      anStep(6, an.at('c7'), '<b>秘密保持とデータ</b>：何を、何のために使えるか、漏えいをどれだけ早く報告するか。'),
      anStep(7, an.at('c8'), '<b>知的財産</b>：契約で作られたコードや文書を誰が持つか。'),
      anStep(8, an.at('c9'), '<b>準拠法と紛争解決</b>：どの国の法律を適用し、どの裁判所や仲裁で決めるか。'),
      { line: an.at('h3', 'tk'), say: 'すべての条項を<b>将来の問題</b>として読みましょう。明日それが起きたら、この文章で何をすべきかわかりますか？', run: function (a) {
        anPaint(a, 'titlaw-an-doc titlaw-an-q titlaw-an-moral'); anHi(a, 9); anBars(a, false);
        a.set('titlaw-an-q', '<div class="hd">チェックリスト</div><div class="titlaw-big">9条項中9条項を確認</div><div class="titlaw-sm">それぞれが起きる前に「もしも」に答えます。</div>');
      }, wait: 3400 }
    ]
  });
  if (anIds.split(' ').length !== 9) throw new Error('contract-anatomy: clauses');

  /* ======================= 3. IP for Software ======================= */
  var ip = K.notes('ip-basics', [
    ['t', '# ソフトウェアの知的財産'],
    ['t2', '4つの道具が4種類の資産を守る'],
    '',
    ['h1', '# 4つの道具'],
    ['cr', '- 著作権：自動。表現を守る'],
    ['pa', '- 特許：出願して審査に通る'],
    ['tm', '- 商標：名前とロゴを登録'],
    ['ts', '- 営業秘密：秘密にし、管理する'],
    '',
    ['h2', '# 期間'],
    ['tl', '- 著作権70年 · 特許20年 · 商標10年（更新可）'],
    '',
    ['h3', '# 新しいコードは誰のもの'],
    ['em', '- 業務での従業員：通常は会社'],
    ['co', '- 外注先：譲渡がなければ外注先'],
    '',
    ['h4', '# ポイント'],
    ['tk', '- 何を持っているか知り、書面にする']
  ]);
  var IPX = [20, 215, 410, 605], IPW = 175;
  var IPC = [
    ['著作権', '創作と同時に自動', '著作者の死後70年', 'blue'],
    ['特許', '出願 + 審査', '出願から20年', 'purple'],
    ['商標', '登録する', '10年、更新可', 'amber'],
    ['営業秘密', '秘密にしておく', '秘密である間', 'green']
  ];
  var ASSETS = ['ソースコード', '経路アルゴリズム', '名前とロゴ', '価格モデル'];
  var A0 = [[134, 48], [272, 48], [420, 48], [560, 48]];
  if (IPC.length !== 4 || ASSETS.length !== 4 || IPX[3] + IPW > 790) throw new Error('ip-basics: layout');
  var ipHtml = card('titlaw-ip-prod', 110, 8, 580, 'クモ予約：守る価値があるものは？', '<div style="height:36px"></div>', 'gray');
  IPC.forEach(function (c, k) {
    ipHtml += I('titlaw-ip-c' + k, IPX[k], 106, '<div class="hd">' + c[0] + '</div><div class="titlaw-sm">' + c[1] + '</div>' +
      '<div class="titlaw-row" id="titlaw-ip-t' + k + '"><span>' + c[2] + '</span></div>', { w: IPW, cls: 'card titlaw-ipcol ' + c[3] + ' hidden' });
  });
  ASSETS.forEach(function (t, k) {
    ipHtml += I('titlaw-ip-a' + k, A0[k][0], A0[k][1], '<span class="chip ' + IPC[k][3] + '">' + t + '</span>', { w: 130, cls: 'hidden' });
  });
  ipHtml += card('titlaw-ip-own', 20, 250, 760, '新しいコードは誰のもの？',
    row('titlaw-ip-o1', '従業員が業務として → 通常は会社が著作者（職務著作）') +
    row('titlaw-ip-o2', '外注先 → 契約で移転しない限り外注先のもの') +
    row('titlaw-ip-o3', '対策：作業開始前に署名する契約の譲渡条項'), 'gray') +
    K.moral('titlaw-ip-moral', 'どの道具が何を守るか知り、権利の帰属は書面にする');
  var ipAll = 'titlaw-ip-prod titlaw-ip-c0 titlaw-ip-c1 titlaw-ip-c2 titlaw-ip-c3 titlaw-ip-a0 titlaw-ip-a1 titlaw-ip-a2 titlaw-ip-a3 titlaw-ip-own titlaw-ip-moral';
  var ipPaint = K.painter(ipAll);
  /* place assets: the first n moved into their columns, the rest on the product card */
  var ipPlace = function (a, n) {
    ASSETS.forEach(function (t, k) {
      if (k < n) a.move('titlaw-ip-a' + k, IPX[k] + 14, 216); else a.move('titlaw-ip-a' + k, A0[k][0], A0[k][1]);
    });
  };
  var ipCols = function (n) { var o = []; for (var k = 0; k < n; k++) o.push('titlaw-ip-c' + k); return o.join(' '); };
  var ipBase = 'titlaw-ip-prod titlaw-ip-a0 titlaw-ip-a1 titlaw-ip-a2 titlaw-ip-a3';
  var ipTerms = function (a, on) { a.css('titlaw-ip-t0 titlaw-ip-t1 titlaw-ip-t2 titlaw-ip-t3', 'visibility', on ? 'visible' : 'hidden'); st(a, 'titlaw-ip-t0 titlaw-ip-t1 titlaw-ip-t2 titlaw-ip-t3', on ? 'on' : ''); };
  S.push({
    level: 'core', id: 'ip-basics', title: 'ソフトウェアの知的財産', pillar: 'IP', file: 'ip-basics.md',
    tag: '著作権、特許、商標、営業秘密は製品の別々の部分を守ります。そして<b>権利の帰属</b>には契約が必要です。',
    code: ip.code,
    html: ipHtml,
    steps: [
      { line: ip.at('t', 't2'), say: 'クモの予約製品には価値ある部分が4つあります。<b>知的財産</b>（IP）法はそれぞれに別の道具を用意しています。', run: function (a) {
        ipPaint(a, ipBase); ipPlace(a, 0); ipTerms(a, false);
      }, wait: 3200 },
      { line: ip.at('h1', 'cr'), say: '<b>著作権</b>はコードを書いた時点で自動的に生まれます。守るのは表現（コードそのもの）で、背後のアイデアではありません。', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(1)); ipPlace(a, 1); ipTerms(a, false);
      }, wait: 3600 },
      { line: ip.at('pa'), say: '新しく進歩的な技術的方法は<b>特許</b>を取れますが、出願と審査を経てからです。日本ではソフトウェア発明も対象になりえます。', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(2)); ipPlace(a, 2); ipTerms(a, false);
      }, wait: 3800 },
      { line: ip.at('tm'), say: '製品名とロゴは<b>商標</b>で守られます。対象の商品・サービスについて（日本では特許庁に）登録します。', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(3)); ipPlace(a, 3); ipTerms(a, false);
      }, wait: 3800 },
      { line: ip.at('ts'), say: '価格モデルは<b>営業秘密</b>です。秘密にされ、秘密として管理され、有用である間だけ守られます。', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(4)); ipPlace(a, 4); ipTerms(a, false);
      }, wait: 3600 },
      { line: ip.at('h2', 'tl'), say: 'それぞれの<b>期間</b>：日本の著作権は著作者の死後70年、特許は出願から20年、商標は10年で更新できます。', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(4)); ipPlace(a, 4); ipTerms(a, true);
      }, wait: 4000 },
      { line: ip.at('h3', 'em'), say: '新しいコードは誰のもの？<b>従業員</b>が業務として書いたコードは、通常は会社のものです（職務著作）。', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(4) + ' titlaw-ip-own'); ipPlace(a, 4); ipTerms(a, true);
        st(a, 'titlaw-ip-o1', 'ok'); st(a, 'titlaw-ip-o2 titlaw-ip-o3', 'dim'); tone(a, 'titlaw-ip-own', 'gray');
      }, wait: 3600 },
      { line: ip.at('co'), say: '外部の<b>外注先</b>が書いたコードは、契約で移転しない限り外注先に残ります。お金を払うだけでは足りません。', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(4) + ' titlaw-ip-own'); ipPlace(a, 4); ipTerms(a, true);
        st(a, 'titlaw-ip-o1', 'ok'); st(a, 'titlaw-ip-o2', 'bad'); st(a, 'titlaw-ip-o3', 'dim'); tone(a, 'titlaw-ip-own', 'red');
      }, wait: 3800 },
      { line: ip.at('h4', 'tk'), say: '対策は作業開始前に署名する<b>譲渡条項</b>です。どの道具が何を守るか知り、権利の帰属は書面にしましょう。', run: function (a) {
        ipPaint(a, ipBase + ' ' + ipCols(4) + ' titlaw-ip-own titlaw-ip-moral'); ipPlace(a, 4); ipTerms(a, true);
        st(a, 'titlaw-ip-o1', 'ok'); st(a, 'titlaw-ip-o2', 'warn'); st(a, 'titlaw-ip-o3', 'ok'); tone(a, 'titlaw-ip-own', 'green');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'contract-basics': {
      facts: [['申込み', '承諾されれば拘束される意思で示す明確な条件'], ['承諾', '申込みの条件どおりに同意すること'],
        ['反対申込み', '条件を変える返事。元の申込みを終わらせる'], ['約因', '双方が価値あるものを与えるという英米法の要件。日本法では不要'],
        ['債務不履行（違反）', '契約に書かれたことをしないこと']],
      pitfalls: ['「はい、ただし…」の返事を承諾と扱うこと。それは新しい申込みです。', '範囲も価格も合意していないメールのやり取りで作業を始めること。',
        '口頭の合意は拘束力がないと思うこと。日本では多くの場合あり、証明が難しいだけです。'],
      uses: ['日本のIT取引での注文書・注文請書。', 'SaaS製品のクリックで同意するオンライン規約。'],
      interview: [{ q: '契約はいつ成立しますか？', a: '申込みが同じ条件で承諾されたときです。日本では多くの契約に書面は不要で、書面は主に証拠です。英米法では約因も必要です。' }]
    },
    'contract-anatomy': {
      facts: [['範囲', '含まれるものと含まれないもの'], ['検収', '作業の完成を確認する顧客のテスト'],
        ['責任上限', '一方が支払わされる最大額'], ['準拠法', 'どの国の法律で契約を解釈するか'],
        ['自動更新', '期限内に誰かが解約しない限り契約が続く']],
      pitfalls: ['末尾の定型条項を読み飛ばすこと。上限、準拠法、裁判所はそこにあります。', '検収テストのない範囲。いつまでも「完成」がはっきりしません。',
        '更新拒絶の期限を逃し、さらに1年縛られること。'],
      uses: ['あらゆるベンダー契約の最初のチェックリスト。', 'チームの標準条件のための条項集づくり。'],
      interview: [{ q: 'ベンダー契約で最初に確認する条項は？', a: '範囲と検収、価格、期間と終了、責任上限、データと秘密保持、IP、準拠法です。どれも問題が起きたときどうなるかに答えます。' }]
    },
    'ip-basics': {
      facts: [['著作権', '自動。コードなどの表現を守り、アイデアは守らない'], ['特許', '審査を経て付与。出願から20年'],
        ['商標', '登録した名前とロゴ。10年、更新可'], ['営業秘密', '秘密、有用、非公知で、秘密として管理されていること'],
        ['職務著作', '従業員が業務で作った著作物。法律の条件を満たせば使用者のもの']],
      pitfalls: ['外注先にお金を払えばコードは自社のものだと思い込むこと。', '営業秘密と呼びながら、NDAもアクセス制限もなく自由に共有すること。',
        '既存の商標を調べずに製品名を使うこと。'],
      uses: ['開発契約のIP条項。', 'ソフトウェア会社を買収するときのデューデリジェンス。'],
      interview: [{ q: 'フリーランスがアプリを書きました。コードは自社のものですか？', a: '自動的にはそうなりません。書面の契約で譲渡しない限り、著作権は著作者に残ります。契約を確認し、必要なら譲渡で直しましょう。' }]
    }
  });
})();
