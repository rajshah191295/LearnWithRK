/* Startup Basics track: Real-world lessons (level 'pro'): a pivot decision, a seed pitch in Japan, and the
 * first enterprise customer in Japan. Stage is 800 x 450 px; the right panel is a NOTES panel.
 * Notes are [key, line] pairs and steps point at keys, so the Japanese copy stays aligned. Every step paints
 * its full end state (`when` + draw(a, k)), so a jump lands on the same picture as playback.
 * Every class and id starts with stb- (CSS: realworld.css; shared styles in core.css).
 * People, companies and figures are fictional examples. General education, not legal or financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var cls = function (a, ids, c, yes) { if (yes) a.add(ids, c); else a.rm(ids, c); };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fld = function (id, label, value) { return '<div class="field stb-fld" id="' + id + '"><i>' + label + '</i><b>' + value + '</b></div>'; };
  var S = [];
  var lesson = function (o) {
    var keys = o.notes.map(function (r) { return r[0]; });
    var at = function (list) {
      return list.map(function (key) { var i = keys.indexOf(key); if (i < 0) throw new Error(o.id + ': no note ' + key); return i; });
    };
    var ids = Object.keys(o.when), n = o.steps.length;
    S.push({
      level: 'pro', id: o.id, title: o.title, pillar: o.pillar, file: o.id + '.md', tag: o.tag,
      code: o.notes.map(function (r) { return r[1]; }).join('\n'),
      html: o.html,
      steps: o.steps.map(function (s, k) {
        return {
          line: s.l ? at(s.l) : undefined, say: s.say, wait: s.w || 3400,
          run: function (a) {
            var on = [], off = [];
            ids.forEach(function (id) {
              var w = o.when[id], f = Array.isArray(w) ? w[0] : w, t = Array.isArray(w) ? w[1] : n;
              (k >= f && k < t ? on : off).push(o.p + id);
            });
            if (off.length) a.hide(off);
            if (on.length) a.show(on);
            if (o.draw) o.draw(a, k);
          }
        };
      })
    });
  };

  /* ======================= 1. Persevere or Pivot? ======================= */
  (function () {
    var P = 'stb-pv-';
    var SALONS = [12, 28, 37, 40, 41, 40], PRICE = 8000, CHURN = 0.09, RUNWAY = 9;
    var MRR = SALONS[5] * PRICE, LEFT = Math.round(Math.pow(1 - CHURN, 12) * 100);
    if (MRR !== 320000 || LEFT !== 32 || SALONS.length !== 6) throw new Error('sb-pivot: data drifted');
    var bars = SALONS.map(function (v, m) {
      return '<div><i style="height:' + Math.round(v / 45 * 86) + 'px"></i><b>' + v + '</b><span>' + (m + 1) + '</span></div>';
    }).join('');
    var opt = function (id, x, y, head, text, verdict) {
      return I(P + id, x, y, '<div class="stb-h">' + head + '</div><div class="stb-txt">' + text + '</div>' +
        '<div class="stb-vd" id="' + P + id + 'v">' + verdict + '</div>', { w: 215, h: 86, cls: 'card gray stb-opt hidden' });
    };
    lesson({
      p: P, id: 'sb-pivot', title: '続けるか、ピボットか？', pillar: '意思決定',
      tag: '成長が止まり、1つの意外なシグナルがある東京のスタートアップ。証拠を読み、<b>ピボット</b>を選び、テストにします。',
      notes: [
        ['h1', '# 続けるか、ピボットか？'],
        ['p1', '事例：コミチ・ラボ、東京（架空）'],
        ['', ''],
        ['h2', '# 数字を読む'],
        ['m1', '- 努力を増やしても成長が横ばい'],
        ['m2', '- 高い解約率：バケツが漏れている'],
        ['s1', '- 強い意外なシグナルを探す'],
        ['', ''],
        ['h3', '# 選択肢'],
        ['o1', '- 続ける · ピボット · ズームイン · やめる'],
        ['o2', '- 証拠とランウェイで判断する'],
        ['o3', '- チーム、コード、学びは残す'],
        ['', ''],
        ['h4', '# テストにする'],
        ['t1', '- 期間、対象数、合格ライン'],
        ['', ''],
        ['h5', '# 日本：信頼を守る'],
        ['j1', '- 早めの告知とデータの書き出し']
      ],
      html:
        I(P + 'sit', 20, 18, '<div class="stb-h">コミチ・ラボ · サロン予約アプリ</div>' + fld(P + 'f1', '公開から', '6か月') +
          fld(P + 'f2', '有料のサロン', '40 × 8,000円') + fld(P + 'f3', 'MRR', '32万円') + fld(P + 'f4', '月の解約率', '9%') +
          fld(P + 'f5', '残りのランウェイ', '9か月'), { w: 300, cls: 'card blue stb-cmp hidden' }) +
        I(P + 'spark', 20, 206, '<div class="stb-h">有料サロン数、1〜6か月目</div><div class="stb-bars">' + bars + '</div>', { w: 300, cls: 'card gray hidden' }) +
        I(P + 'jp', 20, 206, '<div class="stb-h">日本：信頼を守る</div><div class="stb-txt">サロンには早めに直接伝える · 3か月前の告知 · ' +
          '無料のデータ書き出し · 別のツールへの移行を手伝う</div>', { w: 300, cls: 'card purple hidden' }) +
        I(P + 'sig', 340, 18, '<div class="stb-h">意外なシグナル</div><div class="stb-txt"><b>5つの歯科クリニック</b>が小さな問診票機能を毎日使い、もっと払いたいと言っています。</div>',
          { w: 440, cls: 'card green hidden' }) +
        opt('o1', 340, 112, '続ける', 'サロンへの営業訪問を増やす', '新しい証拠なし') +
        opt('o2', 565, 112, 'セグメント・ピボット', '同じアプリをクリニックに販売', 'サロン向けに作られている') +
        opt('o3', 340, 206, 'ズームイン・ピボット', '問診票機能だけにする', '毎日の強い利用') +
        opt('o4', 565, 206, 'やめる', '会社をたたみ、お金を返す', 'シグナルを無駄にする') +
        I(P + 'test', 340, 304, '<div class="stb-h">ピボットのテスト</div><div class="stb-txt">4週間 · 10院 · <b>5院が月1万円を払えば</b>合格</div>',
          { w: 440, cls: 'card amber hidden' }) +
        moral(P + 'moral', '証拠でピボットし、うまくいっているものは残そう'),
      when: { sit: 0, f1: 0, f2: 0, f3: 0, f4: 2, f5: 5, spark: [1, 8], jp: 8, sig: 3, o1: 4, o2: 4, o3: 4, o4: 4, o1v: 5, o2v: 5, o3v: 5, o4v: 5, test: 7, moral: 9 },
      steps: [
        { l: ['h1', 'p1'], say: '東京のコミチ・ラボは美容室向けの予約アプリを作りました。6か月たち、<b>40店</b>が月8,000円を払っています。' },
        { l: ['h2', 'm1'], say: '成長は<b>横ばい</b>です。37、40、41、40店。営業訪問を増やしても線は動きません。' },
        { l: ['m2'], say: '解約率は<b>月9%</b>。このままだと1年後に残るのは今のサロンの約32%だけです。', w: 3800 },
        { l: ['s1'], say: '1つの意外な発見：<b>5つの歯科クリニック</b>が小さな問診票機能を毎日使い、もっと欲しいと言っています。' },
        { l: ['h3', 'o1'], say: 'チームは4つの選択肢を挙げます。<b>続ける</b>、クリニックへピボット、問診票機能にズームイン、やめる。' },
        { l: ['o2'], say: 'それぞれを<b>証拠</b>と残り9か月のランウェイで判断します。続けるには新しい証拠がなく、やめれば強いシグナルを無駄にします。', w: 4000 },
        { l: ['o3'], say: '選択：問診票に絞り、クリニックに売る<b>ズームイン・ピボット</b>。チーム、コードの多く、学んだことは残ります。', w: 3800 },
        { l: ['h4', 't1'], say: 'ピボットは新しい仮説なので、テストをします。<b>4週間、10院</b>で、5院が月1万円を払えば合格です。' },
        { l: ['h5', 'j1'], say: '日本では信頼が伝わるのも速いものです。サロンの顧客に早めに伝え、<b>3か月前に告知</b>し、無料でデータを書き出せるようにします。', w: 3800 },
        { say: '<b>証拠</b>でピボットし、うまくいっているものは残しましょう。' }
      ],
      draw: function (a, k) {
        var T = { o1: 'red', o2: 'amber', o3: 'amber', o4: 'gray' };
        Object.keys(T).forEach(function (o) {
          var pick = k >= 6 && (o === 'o2' || o === 'o3');
          tone(a, P + o, pick ? 'green' : k >= 5 ? T[o] : 'gray');
          cls(a, P + o, 'stb-pick', pick); cls(a, P + o, 'stb-fade', k >= 6 && !pick);
        });
        cls(a, P + 'spark', 'stb-flat', k >= 1);
        cls(a, P + 'f4', 'stb-bad', k >= 2);
        if (k === 2) a.flash(P + 'f4'); if (k === 3) a.flash(P + 'sig'); if (k === 6) a.flash(P + 'o2 ' + P + 'o3');
        if (k === 7) a.flash(P + 'test'); if (k === 8) a.flash(P + 'jp');
      }
    });
  })();

  /* ======================= 2. Pitching Investors in Japan ======================= */
  (function () {
    var P = 'stb-jp-';
    var NAMES = ['課題', '解決策', 'なぜ今か', '市場', 'プロダクト', 'トラクション', 'ビジネスモデル', '競合', 'チーム', '調達のお願い'];
    var SCRAMBLE = [6, 2, 9, 0, 4, 8, 1, 5, 3, 7];
    var CLINICS = 120, PRICE = 10000, ASK = 100, BURN = 5.5, GOAL = 500;
    var MRR = CLINICS * PRICE, MONTHS = Math.round(ASK / BURN), GOAL_MRR = GOAL * PRICE;
    var sorted = SCRAMBLE.slice().sort(function (x, y) { return x - y; }).join();
    if (MRR !== 1200000 || MONTHS !== 18 || GOAL_MRR !== 5000000 || sorted !== '0,1,2,3,4,5,6,7,8,9') throw new Error('sb-japan-pitch: data drifted');
    var pos = function (slot) { return [20 + (slot % 5) * 152, 22 + Math.floor(slot / 5) * 64]; };
    var tiles = NAMES.map(function (name, i) {
      var p = pos(SCRAMBLE[i]);
      return I(P + 's' + i, p[0], p[1], '<b>' + (i + 1) + '</b><span>' + name + '</span>', { w: 140, h: 52, cls: 'stb-slide gray hidden' });
    }).join('');
    var card = function (id, x, y, head, body, t) {
      return I(P + id, x, y, '<div class="stb-h">' + head + '</div>' + body, { w: 240, cls: 'card ' + t + ' hidden' });
    };
    lesson({
      p: P, id: 'sb-japan-pitch', title: '日本で投資家にピッチする', pillar: 'ピッチ',
      tag: '<b>ストーリーの順</b>に並べたシード資料、明確な調達のお願い、そして日本で資金を集めるときに違う点。',
      notes: [
        ['h1', '# 日本で投資家にピッチする'],
        ['p1', '事例：コミチ・ラボのシードラウンド（架空）'],
        ['', ''],
        ['h2', '# 資料の順番（10枚）'],
        ['d1', '- 課題 · 解決策 · なぜ今か'],
        ['d2', '- 市場 · プロダクト'],
        ['d3', '- トラクション · ビジネスモデル · 競合 · チーム · お願い'],
        ['', ''],
        ['h3', '# 決め手になるスライド'],
        ['x1', '- トラクション：予測ではなく実際の数字'],
        ['x2', '- お願い：金額、ランウェイ、マイルストーン'],
        ['', ''],
        ['h4', '# 日本ならではの点'],
        ['i1', '- VC、CVC、エンジェル投資家'],
        ['i2', '- J-KISS：よく使われるシード向けコンバーティブル'],
        ['i3', '- CVC：扉が開くが、制約もある'],
        ['q1', '- 資料とQ&Aは日本語と英語で'],
        ['', ''],
        ['c9', '一般的な教育情報です。公式の情報源を確認してください']
      ],
      html:
        tiles +
        card('trac', 20, 150, 'トラクション', fld(P + 'tr1', 'クリニック数', '120') + fld(P + 'tr2', 'MRR', '120万円') + fld(P + 'tr3', '月の解約率', '2%'), 'green stb-cmp') +
        card('ask', 280, 150, '調達のお願い', '<div class="stb-txt">J-KISSで<b>1億円</b> · ネットバーン550万円で約18か月 · 目標：500院、MRR 500万円</div>', 'amber') +
        card('who', 540, 150, '誰にピッチするか', '<div class="stb-flow"><span class="stb-chip blue">VC</span><span class="stb-chip purple">CVC</span>' +
          '<span class="stb-chip green">エンジェル</span></div><div class="stb-sm" style="margin-top:5px">CVC ＝ 大企業のベンチャー投資部門</div>', 'blue') +
        card('kiss', 20, 284, 'J-KISS', '<div class="stb-txt">日本のシード向けの標準的なコンバーティブル。次の株価のつくラウンドで株式に転換されます。</div>', 'purple') +
        card('cvc', 280, 284, 'CVCのトレードオフ', '<div class="stb-txt"><b>+</b> 顧客とパートナー<br><b>−</b> 競合との取引が制限されることも</div>', 'gray') +
        card('qa', 540, 284, 'Q&Aの準備', '<div class="stb-txt">資料は日本語と英語で。計画と数字について細かい質問を想定しておきます。</div>', 'red') +
        moral(P + 'moral', '証拠つきのストーリーを語り、明確な金額とマイルストーンをお願いしよう'),
      when: { s0: 0, s1: 0, s2: 0, s3: 0, s4: 0, s5: 0, s6: 0, s7: 0, s8: 0, s9: 0, trac: 3, ask: 4, who: 5, kiss: 6, cvc: 7, qa: 8, moral: 9 },
      steps: [
        { l: ['h1', 'p1'], say: 'クリニック向けの問診票入力に移ったコミチ・ラボは、シードラウンドの調達中です。資料の最初の下書きは<b>順番がばらばら</b>です。' },
        { l: ['h2', 'd1', 'd2'], say: 'ストーリーとして語ります。<b>まず課題</b>、次に解決策、なぜ今か、市場、プロダクト。投資家はプロダクトより先に課題に納得します。', w: 3800 },
        { l: ['d3'], say: '次に証拠と計画：トラクション、ビジネスモデル、競合、チーム、そして最後に<b>調達のお願い</b>。' },
        { l: ['h3', 'x1'], say: '<b>トラクション</b>は投資家がいちばん読み込むスライドです。120院、MRR 120万円、月の解約率2%。実際の数字は予測に勝ちます。', w: 3800 },
        { l: ['x2'], say: '<b>調達のお願い</b>：1億円。ネットバーン550万円なら約18か月で、シリーズAの前に500院に届くのに十分です。', w: 3800 },
        { l: ['h4', 'i1'], say: '日本でのピッチ先：独立系の<b>VC</b>、<b>CVC</b>（大企業のベンチャー投資部門）、エンジェル投資家。' },
        { l: ['i2', 'c9'], say: '日本のシード投資の多くは、標準的なコンバーティブル契約である<b>J-KISS</b>を使います。株価は後で、次のラウンドで決まります。', w: 3800 },
        { l: ['i3'], say: 'CVCは<b>顧客</b>への扉を開いてくれますが、競合との取引を制限することがあります。署名の前に確認しましょう。' },
        { l: ['q1'], say: '資料とQ&Aは<b>日本語と英語</b>で準備し、計画と数字について細かい質問を想定しておきます。', w: 3800 },
        { say: '証拠つきの<b>ストーリー</b>を語り、明確な金額とマイルストーンをお願いしましょう。' }
      ],
      draw: function (a, k) {
        NAMES.forEach(function (n, i) {
          var p = pos(k >= 1 ? i : SCRAMBLE[i]), id = P + 's' + i;
          a.move(id, p[0], p[1]);
          tone(a, id, k === 0 ? 'gray' : i < 5 ? 'blue' : 'green');
          cls(a, id, 'stb-hot', (k === 3 && i === 5) || (k === 4 && i === 9));
          cls(a, id, 'stb-fade', (k === 1 && i >= 5) || (k === 2 && i < 5));
        });
        if (k === 3) a.flash(P + 'trac'); if (k === 4) a.flash(P + 'ask'); if (k === 5) a.flash(P + 'who');
        if (k === 6) a.flash(P + 'kiss'); if (k === 7) a.flash(P + 'cvc'); if (k === 8) a.flash(P + 'qa');
      }
    });
  })();

  /* ======================= 3. Your First Enterprise Customer ======================= */
  (function () {
    var P = 'stb-ep-';
    var BEFORE = 10, AFTER = 4.2, GOAL = 0.5, CLINICS = 30, FEE = 30000;
    var CUT = Math.round((1 - AFTER / BEFORE) * 100), YEAR = CLINICS * FEE * 12;
    if (CUT !== 58 || CUT / 100 < GOAL || YEAR !== 10800000) throw new Error('sb-enterprise-poc: data drifted');
    var NODES = [['受付チーム', '使う人 · 推進者'], ['課長', '最初の承認'], ['部長', '予算を持つ'],
      ['IT・セキュリティ', 'ノーと言える'], ['役員', '最終承認']];
    var x = function (i) { return 20 + i * 156; };
    var nodes = '', wires = '';
    NODES.forEach(function (nd, i) {
      nodes += I(P + 'n' + i, x(i), 24, '<b>' + nd[0] + '</b><span>' + nd[1] + '</span>' + (i ? '<i class="stb-stamp" id="' + P + 'st' + i + '">✓</i>' : ''),
        { w: 136, cls: 'stb-node2 ' + (i ? 'gray' : 'green') + ' hidden' });
      if (i) wires += wire(P + 'w' + i, 'M ' + (x(i) - 18) + ' 56 L ' + (x(i) - 2) + ' 56');
    });
    var months = ['4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月', '1月', '2月', '3月'].map(function (m, i) {
      return '<span class="' + (i === 0 ? 'stb-m0' : i >= 9 ? 'stb-mb' : '') + '">' + m + '</span>';
    }).join('');
    lesson({
      p: P, id: 'sb-enterprise-poc', title: '日本で最初の大企業顧客を得る', pillar: '営業',
      tag: '終わらない無料の試行を避けます。PoCを<b>有料で、測定可能</b>にして判断に結びつけ、承認がどう進むかを学びます。',
      notes: [
        ['h1', '# 最初の大企業顧客'],
        ['p1', '事例：みどりヘルス、30院（架空）'],
        ['', ''],
        ['h2', '# PoCの罠'],
        ['f1', '- 無料、目標なし、終了日なし'],
        ['f2', '- 契約にならない試行'],
        ['g1', '- 有料PoC：料金、期間、成功の目標'],
        ['g2', '- 目標達成 → 契約、と最初に合意'],
        ['', ''],
        ['h3', '# 意思決定の進み方'],
        ['s1', '- ユーザー、承認者、反対しうる人を洗い出す'],
        ['s2', '- 稟議：書面の提案を順に承認'],
        ['s3', '- セキュリティチェックシート：回答を使い回す'],
        ['', ''],
        ['h4', '# タイミング'],
        ['b1', '- 多くの会社：会計年度は4月〜3月'],
        ['', ''],
        ['h5', '# 結果'],
        ['r1', '- 合意した目標と比べて測る']
      ],
      html:
        svg(wires) + nodes +
        I(P + 'one', 20, 104, '1人の声で、決定ではない', { w: 136, cls: 'stb-tag amber hidden' }) +
        I(P + 'free', 20, 146, '<div class="stb-h">無料PoC？</div><div class="stb-txt">料金なし · 目標なし · 終了日なし → 何か月も続いて、契約にならないことがあります。</div>',
          { w: 370, cls: 'card red hidden' }) +
        I(P + 'paid', 20, 146, '<div class="stb-h">有料PoCの提案</div>' + fld(P + 'p1', '期間', '3か月') + fld(P + 'p2', '料金', '150万円') +
          fld(P + 'p3', '目標', '入力時間 −50%') + fld(P + 'p4', '目標を達成したら', '年間契約') +
          fld(P + 'p5', '結果', '10 → 4.2分（−58%）✓'), { w: 370, cls: 'card green stb-cmp hidden' }) +
        I(P + 'deal', 20, 330, '契約：30院 × 3万円 × 12 ＝ 年<b>1,080万円</b>', { w: 370, cls: 'stb-note hidden' }) +
        I(P + 'sec', 410, 146, '<div class="stb-h">セキュリティチェックシート</div><div class="stb-txt">データの保管場所、暗号化、アクセスログ、障害時の連絡先… ' +
          '標準の回答を一度書き、使い回します。</div>', { w: 370, cls: 'card blue hidden' }) +
        I(P + 'fy', 410, 262, '<div class="stb-h">予算のタイミング</div><div class="stb-months">' + months + '</div><div class="stb-txt">多くの会社は4月〜3月の年度です。 ' +
          '翌年度の予算は4月の何か月も前に決まることが多いので、早めに聞きましょう。</div>', { w: 370, cls: 'card purple hidden' }) +
        moral(P + 'moral', 'PoCは有料で、測定でき、判断に結びつくものにしよう'),
      when: { n0: 0, one: [0, 3], n1: 3, n2: 3, n3: 3, n4: 3, w1: 3, w2: 3, w3: 3, w4: 3, st1: 4, st2: 4, st3: 4, st4: 4,
        free: [1, 2], paid: 2, p1: 2, p2: 2, p3: 2, p4: 2, p5: 7, deal: 7, sec: 5, fy: 6, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: '30院を持つみどりヘルスは、コミチのデモを気に入りました。受付チームは「試してみよう！」と言います。それは<b>1人の声</b>であって、決定ではありません。', w: 3800 },
        { l: ['h2', 'f1', 'f2'], say: '先方は目標も終了日もない<b>無料のPoC</b>（概念実証）を提案します。多くのスタートアップが、こうした試行で何か月も足止めされます。', w: 3800 },
        { l: ['g1', 'g2'], say: 'コミチは代わりに<b>有料のPoC</b>を提案します。3か月、150万円、目標は入力時間の50%削減。目標を達成したら年間契約に進みます。', w: 4000 },
        { l: ['h3', 's1'], say: '<b>関係者</b>を洗い出します。誰が使い、誰が承認し、誰がノーと言えるか。受付チームは推進者であって、購買決定者ではありません。', w: 3800 },
        { l: ['s2'], say: '大きな決定は<b>稟議</b>で進みます。書面の提案を、各管理職が順番に確認して承認します。' },
        { l: ['s3'], say: 'IT部門から長い<b>セキュリティチェックシート</b>が届きます。コミチは標準の回答を一度書き、どの顧客にも使い回します。' },
        { l: ['h4', 'b1'], say: '日本の多くの会社は<b>4月〜3月</b>の会計年度で、翌年度の予算は何か月も前に決まることが多くあります。早めに聞きましょう。', w: 3800 },
        { l: ['h5', 'r1'], say: 'PoCで入力時間は10分から4.2分、<b>−58%</b>になりました。目標達成なので、グループは契約します。30院 × 月3万円 ＝ 年1,080万円。', w: 4200 },
        { say: 'PoCは<b>有料で、測定でき</b>、判断に結びつくものにしましょう。' }
      ],
      draw: function (a, k) {
        [1, 2, 3, 4].forEach(function (i) {
          cls(a, P + 'w' + i, 'drawn', k >= 3);
          tone(a, P + 'n' + i, k >= 4 ? 'green' : 'gray');
        });
        if (k === 4 && !a.instant) {
          a.hide(P + 'st1 ' + P + 'st2 ' + P + 'st3 ' + P + 'st4');
          tone(a, P + 'n1 ' + P + 'n2 ' + P + 'n3 ' + P + 'n4', 'gray');
          [1, 2, 3, 4].forEach(function (i) {
            a.later(450 * i, function () { a.show(P + 'st' + i); tone(a, P + 'n' + i, 'green'); a.send(P + 'n' + (i - 1), P + 'n' + i, '稟議'); });
          });
        }
        cls(a, P + 'p5', 'stb-key', k >= 7);
        if (k === 1) a.flash(P + 'free'); if (k === 2) a.flash(P + 'paid'); if (k === 5) a.flash(P + 'sec'); if (k === 6) a.flash(P + 'fy'); if (k === 7) a.flash(P + 'deal');
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sb-pivot': {
      facts: [
        ['ピボット', '学んだことを活かしたまま戦略を変えること：新しいセグメント、新しい課題、より絞った製品'],
        ['ズームイン・ピボット', '1つの機能が製品全体になる'],
        ['顧客セグメント・ピボット', '同じ製品を、もっと価値を感じる別の集団に売る'],
        ['続ける', '希望ではなく、証拠が裏づけるから戦略を続けること']
      ],
      pitfalls: [
        '毎月ピボットして、どのテストも学べるほど長く続かないこと。',
        '数字が横ばいなのに、プライドや埋没費用のために続けること。',
        '既存の顧客を突然切り捨てること。特に日本では、狭い業界で評判がすぐ広がります。'
      ],
      uses: [
        'チームと取締役会で毎月行う「続けるか、ピボットか」の振り返り。',
        '大企業の新規事業部門が、どの試行に投資し続けるかを決める。'
      ],
      interview: [
        { q: 'ピボットするかどうか、どう決めますか？', a: '継続率、成長、支払い意欲という、決めておいた合格ラインと証拠を比べます。横ばいが続き、別の場所により強いシグナルが現れたら、ランウェイを意識しながらそちらへピボットし、期間を決めたテストを設定します。' }
      ]
    },
    'sb-japan-pitch': {
      facts: [
        ['シードラウンド', 'プロダクト・マーケット・フィットに届くための初期のラウンド。規模は会社や年によって大きく違う'],
        ['CVC', 'コーポレート・ベンチャー・キャピタル：大企業の投資部門'],
        ['J-KISS', '日本で広く使われる、シード投資向けの標準的なコンバーティブル契約'],
        ['トラクション', '需要の証拠：売上、アクティブユーザー、継続率、成長'],
        ['資金の使い道', 'お金で何を買い、次のラウンドまでにどのマイルストーンに届くか']
      ],
      pitfalls: [
        '聞き手が課題に関心を持つ前に、製品のデモから始めること。',
        'マイルストーンのないお願い。投資家は、そのお金で何が証明されるかを知りたいのです。',
        '親会社の競合との取引制限を読まずにCVCのお金を受けること。'
      ],
      uses: [
        'シードやシリーズAのピッチ、アクセラレーターのデモデイ、事業会社との提携のピッチ。',
        '日本の大企業の中で新規事業の予算を求める社内ピッチも、同じ構成を使います。'
      ],
      interview: [
        { q: 'シード資料の最後のスライドには何を書くべきですか？', a: '調達のお願いです。金額、どの手段か、何か月のランウェイになるか、到達するマイルストーン。たとえば「1億円、18か月、500院」。' }
      ]
    },
    'sb-enterprise-poc': {
      facts: [
        ['PoC', '概念実証（Proof of Concept）：その顧客で製品が機能することを示す短い試行'],
        ['稟議（Ringi）', '責任ある管理職が順番に承認するために回覧される書面の提案'],
        ['推進者（チャンピオン）', '顧客の社内であなたの成功を望み、手続きを通るのを助けてくれる人'],
        ['セキュリティチェックシート', '多くの大企業が取引先に送る、データの扱いとセキュリティについての質問票'],
        ['会計年度', '日本の多くの会社は4月〜3月。予算は年度が始まる前に計画される']
      ],
      pitfalls: [
        '成功の目標も判断の日もない無料の試行（「PoC地獄」）。',
        '熱心なユーザーにだけ売り込み、予算を持つ人に一度も会わないこと。',
        '予算の時期を逃し、成功した試行がお金を1年待つこと。'
      ],
      uses: [
        '病院、メーカー、銀行、自治体に売るB2Bスタートアップ。',
        'スタートアップと大企業の提携による試行。'
      ],
      interview: [
        { q: 'PoCが長引かないようにするには？', a: '料金、決まった期間、測れる目標、目標達成時に何が起きるかを書面で合意し、決定者とセキュリティ担当に早めに会います。' }
      ]
    }
  });
})();
