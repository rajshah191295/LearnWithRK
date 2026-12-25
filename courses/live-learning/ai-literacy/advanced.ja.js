/* AI Literacy for Non-engineers track — Advanced (level 'adv'): privacy and copyright, AI rules in the EU and
 * Japan, checking vendors' claims, jobs and skills.
 * Laws are described at a high level, as of 2026; general education, not legal advice.
 * Stage is 800 x 450 px. Notes are [key, text] pairs; steps find their lines by key with `at` (throws if missing).
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Classes and ids start with tailiteracy-v- (kit: tailiteracy-k- in core.css; CSS: advanced.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var painter = function (all) {
    var ALL = all.split(' ');
    return function (a, shown) {
      var on = shown ? shown.split(' ') : [];
      var offs = ALL.filter(function (id) { return on.indexOf(id) < 0; });
      if (offs.length) a.hide(offs.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'tailiteracy-k-off'); else a.rm(ids, 'tailiteracy-k-off'); };
  var num = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var S = [];

  /* ======================= 1. Privacy and copyright ======================= */
  var n1 = notes('privacy-and-copyright', [
    ['h1', '# プライバシーと著作権の基本'],
    ['p1', '一般的な教育目的であり、法的助言ではありません（2026年時点）'],
    ['b1', ''],
    ['h2', '# 貼り付けた内容は外に出ることがある'],
    ['w1', '- 提供元のサーバーに送信される'],
    ['w2', '- 無料アカウント：保存され、改善に使われる場合がある'],
    ['w3', '- 会社契約：通常は学習に使われない'],
    ['b2', ''],
    ['h3', '# 信号ルール'],
    ['g1', '- 緑：公開情報'],
    ['g2', '- 黄：社内情報、承認済みツールのみ'],
    ['g3', '- 赤：個人データと機密'],
    ['g4', '- 先に名前と番号を消す'],
    ['b3', ''],
    ['h4', '# 著作権'],
    ['c1', '- 作品を使った学習：ルールは国ごとに異なる'],
    ['c2', '- 日本：データ分析には広い例外がある'],
    ['c3', '- 作品を写した出力は、やはり複製'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '- 社外に出てよいものだけを貼り付ける']
  ]);
  /* the personal details in Mina's prompt */
  var PII = ['Taro Yamada', '090-1234-5678', '#4471'];
  var MASK = ['[顧客]', '[電話]', '[注文]'];
  if (PII.length !== 3 || MASK.length !== PII.length) throw new Error('privacy-and-copyright: data');
  var promptHtml = function (masked) {
    var v = masked ? MASK : PII;
    return '次の苦情を要約してください。差出人 <span class="tailiteracy-v-pii">' + v[0] + '</span>（電話 <span class="tailiteracy-v-pii">' + v[1] +
      '</span>、注文 <span class="tailiteracy-v-pii">' + v[2] + '</span>）：“荷物が壊れて届き、メールにも誰も返信してくれませんでした。”';
  };
  var p1 = painter('tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp tailiteracy-v-p-tl tailiteracy-v-p-cr tailiteracy-v-p-note tailiteracy-v-p-moral');
  var prompt = function (a, mode) { /* 0 plain, 1 highlighted, 2 masked */
    a.text('tailiteracy-v-p-tx', promptHtml(mode === 2));
    a.rm('tailiteracy-v-p-pr', 'tailiteracy-v-hot'); if (mode === 1) a.add('tailiteracy-v-p-pr', 'tailiteracy-v-hot');
    tone(a, 'tailiteracy-v-p-pr', mode === 1 ? 'red' : mode === 2 ? 'green' : 'blue');
    off(a, 'tailiteracy-v-p-ok', mode !== 2);
  };
  var crs = function (a, n) { off(a, 'tailiteracy-v-p-c0', n < 1); off(a, 'tailiteracy-v-p-c1', n < 2); };
  S.push({
    level: 'adv', id: 'privacy-and-copyright', title: 'プライバシーと著作権の基本', pillar: 'リスク', file: 'privacy.md',
    tag: 'AIツールに貼り付けた内容は<b>社外に出ます</b>。また、AIが作ったものは<b>著作権</b>の問題を生むことがあります。',
    code: n1.code,
    html:
      I('tailiteracy-v-p-pr', 20, 14, '<div class="hd">Minaのプロンプト</div><div class="tailiteracy-k-line" id="tailiteracy-v-p-tx"></div>' +
        '<div style="margin-top:6px" id="tailiteracy-v-p-ok"><span class="tailiteracy-k-tag green">名前を消しても要約はできる ✓</span></div>',
        { w: 360, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-p-free', 400, 14, '<div class="hd">無料の個人アカウント</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-warn">設定によっては保存され、モデルの改善に使われることがある</div>',
        { w: 380, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-p-corp', 400, 112, '<div class="hd">契約済みの会社アカウント</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">通常は学習に使われない。保存とアクセスは契約で決まる</div>',
        { w: 380, cls: 'card green tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-p-tl', 20, 168, '<div class="hd">信号ルール</div>' +
        '<div class="tailiteracy-v-light green"><i></i><span><b>公開情報：</b>プレスリリース、公開価格。承認済みツールならOK。</span></div>' +
        '<div class="tailiteracy-v-light amber" style="margin-top:6px"><i></i><span><b>社内情報：</b>計画、議事録。会社承認のツールのみ。</span></div>' +
        '<div class="tailiteracy-v-light red" style="margin-top:6px"><i></i><span><b>個人データ・機密：</b>先に詳細を消すか、貼り付けない。</span></div>',
        { w: 360, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-p-cr', 400, 214, '<div class="hd">著作権の論点</div>' +
        '<div class="tailiteracy-k-line" id="tailiteracy-v-p-c0"><b>作品を使った学習：</b>議論が続いており、国ごとにルールが異なります。日本の法律はデータ分析への利用を広く認めていますが、権利者の利益を不当に害する場合は制限があります。</div>' +
        '<div class="tailiteracy-k-line" id="tailiteracy-v-p-c1"><b>出力：</b>作品をそっくり写した結果は、やはり複製です。AIだけで作ったものはほとんど保護されないこともあります。</div>',
        { w: 380, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-p-note', 20, 352, '一般的な教育目的であり、法的助言ではありません · 2026年時点', { w: 360, cls: 'tailiteracy-v-note hidden' }) +
      moral('tailiteracy-v-p-moral', '社外に出てよいものだけを貼り付け、公開するものは確認する'),
    steps: [
      { line: n1.at('h1'), say: 'Minaは顧客の苦情を手早く要約したいと考え、スマートフォンの<b>無料チャットボット</b>に貼り付けます。', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr'); prompt(a, 0);
      }, wait: 3200 },
      { line: n1.at('h2', 'w1'), say: 'よく見ると、<b>名前</b>、<b>電話番号</b>、<b>注文番号</b>があります。これらはすべて提供元のサーバーに送られます。', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr'); prompt(a, 1);
      }, wait: 3600 },
      { line: n1.at('w2'), say: '多くの<b>無料アカウント</b>では、入力内容が保存され、設定によってはモデルの改善に使われます。会社の管理外です。', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free'); prompt(a, 1); a.send('tailiteracy-v-p-pr', 'tailiteracy-v-p-free', 'データ', 'bad');
      }, wait: 4000 },
      { line: n1.at('w3'), say: '<b>契約済みの会社アカウント</b>では通常、学習に使わない、保存期間は一定、アクセスは管理、と定められています。自社の契約内容を確認しましょう。', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp'); prompt(a, 1);
      }, wait: 4000 },
      { line: n1.at('h3', 'g1', 'g2', 'g3'), say: 'シンプルな<b>信号ルール</b>：公開情報はOK、社内情報は承認済みツールのみ、個人データと機密は要注意です。', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp tailiteracy-v-p-tl'); prompt(a, 1);
      }, wait: 4000 },
      { line: n1.at('g4'), say: 'Minaは詳細を<b>仮の表記</b>に置き換えます。要約は同じようにでき、個人データは外に出ません。', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp tailiteracy-v-p-tl'); prompt(a, 2);
      }, wait: 3800 },
      { line: n1.at('h4', 'c1', 'c2'), say: 'もう一つの論点は<b>著作権</b>です。作品をAIの学習に使うことは議論が続き、ルールも異なります。日本の法律はデータ分析を広く認めていますが、制限もあります。', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp tailiteracy-v-p-tl tailiteracy-v-p-cr tailiteracy-v-p-note'); prompt(a, 2); crs(a, 1);
      }, wait: 4400 },
      { line: n1.at('c3'), say: '<b>公開</b>するものについて：作品、ロゴ、キャラクターをそっくり写した出力は、やはり複製です。また、AIだけで作ったものはほとんど保護されないこともあります。', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp tailiteracy-v-p-tl tailiteracy-v-p-cr tailiteracy-v-p-note'); prompt(a, 2); crs(a, 2);
      }, wait: 4400 },
      { line: n1.at('h5', 't1'), say: '2つの習慣：<b>社外に出てよいもの</b>だけを貼り付け、公開するものは確認すること。迷ったら法務やIT部門に相談しましょう。', run: function (a) {
        p1(a, 'tailiteracy-v-p-pr tailiteracy-v-p-free tailiteracy-v-p-corp tailiteracy-v-p-tl tailiteracy-v-p-cr tailiteracy-v-p-note tailiteracy-v-p-moral'); prompt(a, 2); crs(a, 2);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. AI rules: the EU and Japan ======================= */
  var n2 = notes('ai-rules-eu-japan', [
    ['h1', '# AIのルール：EUと日本'],
    ['p1', '2026年時点の概要であり、法的助言ではありません'],
    ['b1', ''],
    ['h2', '# EU AI法：リスクに応じたルール'],
    ['e1', '- 許容できない：禁止（例：社会的スコアリング）'],
    ['e2', '- 高リスク：厳しい義務（例：採用、与信）'],
    ['e3', '- 限定的：開示する（AIと伝え、偽物に表示）'],
    ['e4', '- 最小限：新たな義務なし（例：迷惑メールフィルター）'],
    ['e5', '- 2024年に発効、2025年から段階的に適用'],
    ['b2', ''],
    ['h3', '# 日本：指針と推進'],
    ['j1', '- AI事業者ガイドライン（2024）：任意'],
    ['j2', '- AI推進法（2025）：戦略中心、罰則は少ない'],
    ['j3', '- 既存の法律は引き続き適用：個人情報、著作権'],
    ['b3', ''],
    ['h4', '# 企業として'],
    ['c1', '- EUで販売するなら：EUのルールが適用'],
    ['c2', '- AIの用途を一覧にし、リスクを評価する'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '- ルールはAIの使われる場所とリスクの大きさで決まる']
  ]);
  /* EU tiers, top to bottom: [name, rule, example, tone, inset px] */
  var TIERS = [
    ['許容できないリスク', '禁止', '人の社会的スコアリング', 'red', 66],
    ['高リスク', '厳しい義務', '応募書類の選考', 'amber', 44],
    ['限定的リスク', 'AIであることを開示', 'カスタマーサービスのチャットボット', 'blue', 22],
    ['最小限のリスク', '新たな義務なし', '迷惑メールフィルター', 'green', 0]
  ];
  var PHASES = [['2024', '法律が発効'], ['2025', '禁止事項、大規模な汎用モデルのルール'], ['2026–27', '高リスクの義務の大半']];
  if (TIERS.length !== 4 || PHASES.length !== 3) throw new Error('ai-rules-eu-japan: data');
  var p2 = painter('tailiteracy-v-r-eu tailiteracy-v-r-t0 tailiteracy-v-r-t1 tailiteracy-v-r-t2 tailiteracy-v-r-t3 tailiteracy-v-r-du tailiteracy-v-r-tl ' +
    'tailiteracy-v-r-jp tailiteracy-v-r-co tailiteracy-v-r-moral');
  var EU = 'tailiteracy-v-r-eu tailiteracy-v-r-t0 tailiteracy-v-r-t1 tailiteracy-v-r-t2 tailiteracy-v-r-t3';
  var ex = function (a, n) { TIERS.forEach(function (t, k) { off(a, 'tailiteracy-v-r-x' + k, k >= n); }); };
  var jp = function (a, n) { [0, 1, 2].forEach(function (k) { off(a, 'tailiteracy-v-r-j' + k, k >= n); }); };
  S.push({
    level: 'adv', id: 'ai-rules-eu-japan', title: 'AIのルール：EUと日本', pillar: '規制', file: 'ai-rules.md',
    tag: 'EUは<b>リスクに応じた拘束力のあるルール</b>を定め、日本は<b>ガイドラインと緩やかな推進法</b>に頼っています。自社にどれが当てはまるか知っておきましょう。',
    code: n2.code,
    html:
      I('tailiteracy-v-r-eu', 20, 10, '<div class="hd">EU AI法：リスクが高いほど厳しく</div>', { w: 410, cls: 'tailiteracy-k-wrap hidden' }) +
      TIERS.map(function (t, k) {
        return I('tailiteracy-v-r-t' + k, 20 + t[4], 40 + k * 56, '<div class="hd">' + t[0] + ' · ' + t[1] + '</div>' +
          '<div class="tailiteracy-k-sub" id="tailiteracy-v-r-x' + k + '">例：' + t[2] + '</div>', { w: 410 - 2 * t[4], h: 50, cls: 'card ' + t[3] + ' tailiteracy-v-tier hidden' });
      }).join('') +
      I('tailiteracy-v-r-du', 20, 276, '<div class="hd">高リスクの主な義務</div><div class="tailiteracy-k-chips">' +
        '<span class="chip amber">リスク確認</span><span class="chip amber">良質なデータ</span><span class="chip amber">人による監督</span>' +
        '<span class="chip amber">記録</span><span class="chip amber">わかりやすい情報</span></div>', { w: 410, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-r-tl', 20, 276, '<div class="hd">段階的に適用</div><div class="tailiteracy-v-tl">' +
        PHASES.map(function (p, k) { return '<div class="' + ['blue', 'red', 'amber'][k] + '"><b>' + p[0] + '</b>' + p[1] + '</div>'; }).join('') + '</div>',
        { w: 410, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-r-jp', 450, 14, '<div class="hd">日本：指針と推進</div>' +
        '<div class="tailiteracy-k-line" id="tailiteracy-v-r-j0"><b>AI事業者ガイドライン</b>（2024）：開発者・提供者・利用者向けの任意の指針</div>' +
        '<div class="tailiteracy-k-line" id="tailiteracy-v-r-j1"><b>AI推進法</b>（2025）：国のAI戦略、企業に協力を求める、罰則は少ない</div>' +
        '<div class="tailiteracy-k-line" id="tailiteracy-v-r-j2">既存の法律は引き続き適用：個人データ、著作権</div>',
        { w: 330, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-r-co', 450, 236, '<div class="hd">Sakura Systems（東京）</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-warn">採用ツールをドイツで販売：EUの高リスクのルールが適用</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">AIの用途を一覧にし、それぞれにリスクレベルを付けている</div>',
        { w: 330, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-v-r-moral', 'ルールはAIの使われる場所とリスクの大きさで決まる'),
    steps: [
      { line: n2.at('h1', 'p1'), say: 'AIの規制は国によって異なります。役立つ2つの例：拘束力のある1つの法律を持つ<b>EU</b>と、より緩やかな<b>日本</b>です。', run: function (a) {
        p2(a, 'tailiteracy-v-r-eu tailiteracy-v-r-jp'); ex(a, 0); jp(a, 0);
      }, wait: 3600 },
      { line: n2.at('h2'), say: '<b>EU AI法</b>は、人へのリスクに応じてAIを分類します。リスクが高いほど、ルールは厳しくなります。', run: function (a) {
        p2(a, EU); ex(a, 0); jp(a, 0);
      }, wait: 3400 },
      { line: n2.at('e1'), say: '最上位は<b>禁止</b>される用途です。たとえば、人の社会的な振る舞いを採点して扱いを決めることです。', run: function (a) {
        p2(a, EU); ex(a, 1); jp(a, 0); a.flash('tailiteracy-v-r-t0');
      }, wait: 3600 },
      { line: n2.at('e2'), say: '<b>高リスク</b>：仕事、融資、教育、安全に影響するAIです。利用は認められますが、人による監督や良質なデータなど厳しい義務があります。', run: function (a) {
        p2(a, EU + ' tailiteracy-v-r-du'); ex(a, 2); jp(a, 0); a.flash('tailiteracy-v-r-t1');
      }, wait: 4200 },
      { line: n2.at('e3', 'e4'), say: '<b>限定的リスク</b>：開示が必要です。たとえば、チャットボットと話していることを伝え、AIで作った偽物に表示を付けます。<b>最小限</b>：新たな義務はありません。', run: function (a) {
        p2(a, EU + ' tailiteracy-v-r-du'); ex(a, 4); jp(a, 0); a.flash('tailiteracy-v-r-t2 tailiteracy-v-r-t3');
      }, wait: 4200 },
      { line: n2.at('e5'), say: 'この法律は2024年に発効し、<b>段階的に適用</b>されます。まず禁止事項、高リスクの義務の大半は後からです。最新の日付を確認しましょう。', run: function (a) {
        p2(a, EU + ' tailiteracy-v-r-tl'); ex(a, 4); jp(a, 0);
      }, wait: 3800 },
      { line: n2.at('h3', 'j1', 'j2', 'j3'), say: '<b>日本</b>は禁止より指針で導きます：任意の事業者ガイドライン（2024）と、罰則の少ないAI推進法（2025）です。個人情報保護法や著作権法も引き続き適用されます。', run: function (a) {
        p2(a, EU + ' tailiteracy-v-r-tl tailiteracy-v-r-jp'); ex(a, 4); jp(a, 3);
      }, wait: 4600 },
      { line: n2.at('h4', 'c1', 'c2'), say: 'ルールは<b>市場</b>に従います：Sakura Systemsはドイツで採用ツールを販売しているため、東京の会社でもEUの高リスクのルールが適用されます。', run: function (a) {
        p2(a, EU + ' tailiteracy-v-r-tl tailiteracy-v-r-jp tailiteracy-v-r-co'); ex(a, 4); jp(a, 3);
      }, wait: 4200 },
      { line: n2.at('h5', 't1'), say: 'まず、どこでAIを使い、それぞれどの程度リスクがあるかを一覧にしましょう。ルールは<b>どこで</b>と<b>どれほど危険か</b>で決まります。', run: function (a) {
        p2(a, EU + ' tailiteracy-v-r-tl tailiteracy-v-r-jp tailiteracy-v-r-co tailiteracy-v-r-moral'); ex(a, 4); jp(a, 3);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Checking vendors' claims ======================= */
  var n3 = notes('vendor-claims', [
    ['h1', '# AIベンダーの主張を確かめる'],
    ['p1', '“正解率99%！” 何に対して、誰のデータで？'],
    ['b1', ''],
    ['h2', '# 実際の1か月で計算する'],
    ['m1', '- 決済10,000件、うち1%が不正'],
    ['m2', '- 不正100件中99件を検出'],
    ['m3', '- 正常な決済も99件を誤って警告'],
    ['m4', '- アラートのうち本物は半分だけ'],
    ['b2', ''],
    ['h3', '# “正解率”はすべてを隠しうる'],
    ['l1', '- 常に“問題なし”と答えても正解率99%'],
    ['b3', ''],
    ['h4', '# より良い質問'],
    ['q1', '- 実際のケースのうち、何件を検出できる？'],
    ['q2', '- アラートのうち、何件が本物？'],
    ['q3', '- 自社の過去のケースで試す'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '- 何に対する正解率か、誰のデータか？まず試験導入（パイロット）']
  ]);
  var N = 10000, FRAUD_PCT = 1, CATCH_PCT = 99, FALSE_PCT = 1;
  var FRAUD = N * FRAUD_PCT / 100, GOOD = N - FRAUD;
  var CAUGHT = FRAUD * CATCH_PCT / 100, MISSED = FRAUD - CAUGHT;
  var FALSE = GOOD * FALSE_PCT / 100, CLEARED = GOOD - FALSE;
  var ALERTS = CAUGHT + FALSE, REAL_PCT = Math.round(CAUGHT / ALERTS * 100);
  var LAZY_PCT = Math.round(GOOD / N * 100);
  /* pilot on PaperKite's own 500 past cases, 50 known frauds (fictional) */
  var PILOT = { cases: 500, frauds: 50, caught: 41, alerts: 74 };
  var P_CATCH = Math.round(PILOT.caught / PILOT.frauds * 100), P_REAL = Math.round(PILOT.caught / PILOT.alerts * 100);
  if (FRAUD !== 100 || GOOD !== 9900 || CAUGHT !== 99 || MISSED !== 1 || FALSE !== 99 || CLEARED !== 9801 || ALERTS !== 198 || REAL_PCT !== 50 ||
      LAZY_PCT !== 99 || P_CATCH !== 82 || P_REAL !== 55) throw new Error('vendor-claims: data');
  var NODES = [
    ['tailiteracy-v-v-n0', 420, 14, 180, 'blue', num(N), '件の決済／月'],
    ['tailiteracy-v-v-n1', 300, 96, 180, 'red', num(FRAUD), '件の不正（1%）'],
    ['tailiteracy-v-v-n2', 560, 96, 200, 'green', num(GOOD), '正常'],
    ['tailiteracy-v-v-n3', 282, 180, 104, 'green', num(CAUGHT), '検出'],
    ['tailiteracy-v-v-n4', 394, 180, 104, 'red', num(MISSED), '見逃し'],
    ['tailiteracy-v-v-n5', 540, 180, 118, 'amber', num(FALSE), '誤報'],
    ['tailiteracy-v-v-n6', 666, 180, 114, 'gray', num(CLEARED), '問題なし']
  ];
  var WIRES = [['n0', 'n1', 'M 470 76 L 400 96'], ['n0', 'n2', 'M 550 76 L 640 96'], ['n1', 'n3', 'M 360 158 L 334 180'], ['n1', 'n4', 'M 420 158 L 446 180'],
    ['n2', 'n5', 'M 620 158 L 600 180'], ['n2', 'n6', 'M 700 158 L 722 180']];
  var p3 = painter('tailiteracy-v-v-ad ' + NODES.map(function (n) { return n[0]; }).join(' ') + ' tailiteracy-v-v-al tailiteracy-v-v-lz tailiteracy-v-v-q tailiteracy-v-v-pl tailiteracy-v-v-moral');
  var tree = function (n) {
    var ids = ['tailiteracy-v-v-ad'];
    for (var k = 0; k < n; k++) ids.push(NODES[k][0]);
    return ids.join(' ');
  };
  var wires = function (a, n) {
    WIRES.forEach(function (w, k) {
      var on = NODES.map(function (x) { return x[0]; }).indexOf('tailiteracy-v-v-' + w[1]) < n;
      if (on) a.draw('tailiteracy-v-v-w' + k); else a.rm('tailiteracy-v-v-w' + k, 'drawn');
    });
  };
  S.push({
    level: 'adv', id: 'vendor-claims', title: 'AIベンダーの主張を確かめる', pillar: '購入', file: 'vendor-claims.md',
    tag: '“正解率99%”でも<b>アラートの半分が誤報</b>ということがあります。より良い質問をし、自社のデータで試しましょう。',
    code: n3.code,
    html:
      svg(WIRES.map(function (w, k) { return wire('tailiteracy-v-v-w' + k, w[2]); }).join('')) +
      I('tailiteracy-v-v-ad', 20, 14, '<div class="hd">FraudGuard AI</div><div class="tailiteracy-v-big">正解率99%！</div><div class="tailiteracy-k-sub">営業資料より</div>',
        { w: 240, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      NODES.map(function (n) { return I(n[0], n[1], n[2], '<b>' + n[5] + '</b>' + n[6], { w: n[3], cls: 'card ' + n[4] + ' tailiteracy-v-node hidden' }); }).join('') +
      I('tailiteracy-v-v-al', 282, 264, '<div class="hd">' + ALERTS + ' 件のアラートを確認</div><div class="tailiteracy-k-line tailiteracy-k-warn">' + CAUGHT + ' 件が本物 + ' + FALSE +
        ' 件が誤報：本物の不正は ' + REAL_PCT + '% だけ</div>', { w: 498, cls: 'card amber tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-v-lz', 20, 124, '<div class="hd">手抜きの“ツール”</div><div class="tailiteracy-k-sub">常に“問題なし”と答える</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-bad">' + num(GOOD) + ' / ' + num(N) + ' 正解 = ' + LAZY_PCT + '% の正解率、不正の検出は0件</div>',
        { w: 240, cls: 'card red tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-v-q', 20, 262, '<div class="hd">代わりに聞くこと</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">実際のケースのうち、何件を検出？</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">アラートのうち、何件が本物？</div>' +
        '<div class="tailiteracy-k-line tailiteracy-k-ok">誰のデータで試した？</div>', { w: 240, cls: 'card green tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-v-pl', 282, 336, '<b>自社の過去500件で試験導入（パイロット）：</b>検出 ' + PILOT.caught + ' / ' + PILOT.frauds + ' 件の不正 (' + P_CATCH + '%) · ' +
        PILOT.caught + ' / ' + PILOT.alerts + ' 件のアラートが本物 (' + P_REAL + '%)', { w: 498, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-v-v-moral', '“何に対する、誰のデータでの正解率か”を聞き、自社のケースで試験導入（パイロット）する'),
    steps: [
      { line: n3.at('h1', 'p1'), say: 'PaperKiteの経理チームがベンダーと会います。資料には<b>FraudGuard AI、正解率99%！</b>とあります。完璧に聞こえます。', run: function (a) {
        p3(a, tree(0)); wires(a, 0);
      }, wait: 3200 },
      { line: n3.at('h2', 'm1'), say: '実際の1か月で計算しましょう：<b>決済10,000件</b>、うち1%が不正。つまり不正100件、正常9,900件です。', run: function (a) {
        p3(a, tree(3)); wires(a, 3);
      }, wait: 3800 },
      { line: n3.at('m2'), say: 'このツールは不正の99%を検出します：<b>99件を検出</b>、見逃し1件。ここまでは順調です。', run: function (a) {
        p3(a, tree(5)); wires(a, 5);
      }, wait: 3400 },
      { line: n3.at('m3'), say: 'しかし、正常な決済の1%も誤って警告します：9,900件中<b>99件の誤報</b>です。', run: function (a) {
        p3(a, tree(7)); wires(a, 7);
      }, wait: 3600 },
      { line: n3.at('m4'), say: '担当者は<b>198件のアラート</b>を確認することになり、本物は半分だけ。正常な決済の顧客もブロックされます。', run: function (a) {
        p3(a, tree(7) + ' tailiteracy-v-v-al'); wires(a, 7);
      }, wait: 3800 },
      { line: n3.at('h3', 'l1'), say: 'さらに悪いことに、常に<b>問題なし</b>と答える手抜きの“ツール”でも、10,000回中9,900回は正解です。これも正解率99%で、何も検出しません。', run: function (a) {
        p3(a, tree(7) + ' tailiteracy-v-v-al tailiteracy-v-v-lz'); wires(a, 7);
      }, wait: 4400 },
      { line: n3.at('h4', 'q1', 'q2'), say: 'そこで、より明確な2つの質問をします：<b>実際のケース</b>のうち何件を検出できるか？<b>アラート</b>のうち何件が本物か？', run: function (a) {
        p3(a, tree(7) + ' tailiteracy-v-v-al tailiteracy-v-v-lz tailiteracy-v-v-q'); wires(a, 7);
      }, wait: 4000 },
      { line: n3.at('q3'), say: '次に、自社の過去のケースで<b>試験導入（パイロット）</b>します。PaperKiteの500件では不正の82%を検出し、アラートの55%が本物でした。資料の99%ではありません。', run: function (a) {
        p3(a, tree(7) + ' tailiteracy-v-v-al tailiteracy-v-v-lz tailiteracy-v-v-q tailiteracy-v-v-pl'); wires(a, 7);
      }, wait: 4400 },
      { line: n3.at('h5', 't1'), say: 'データの扱い、ミスのコスト、アラートの確認担当、解約の方法も聞きましょう。<b>まず試験導入（パイロット）</b>、それから判断します。', run: function (a) {
        p3(a, tree(7) + ' tailiteracy-v-v-al tailiteracy-v-v-lz tailiteracy-v-v-q tailiteracy-v-v-pl tailiteracy-v-v-moral'); wires(a, 7);
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. AI, jobs and skills ======================= */
  var n4 = notes('jobs-and-skills', [
    ['h1', '# AI、仕事、スキル'],
    ['p1', 'AIが変えるのは仕事全体より個々の作業'],
    ['b1', ''],
    ['h2', '# 仕事を作業に分ける'],
    ['s1', '- AIが大半を担う：定型の回答'],
    ['s2', '- AIが補助する：下書き、レポート'],
    ['s3', '- 人が担う：怒っている顧客、指導'],
    ['b2', ''],
    ['h3', '# 空いた時間'],
    ['f1', '- AIの成果物の確認と抜けの修正'],
    ['f2', '- 人と難しいケースにより多くの時間を'],
    ['b3', ''],
    ['h4', '# 価値が高まるスキル'],
    ['k1', '- 判断力と業務知識'],
    ['k2', '- 明確な質問、答えの確認'],
    ['k3', '- 説明する力と人への配慮'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '- AIに指示し確認する力を、毎週少しずつ学ぶ']
  ]);
  /* Mina's week as support lead (hours): [task, before, after, kind 0 = AI does much, 1 = AI assists, 2 = human] */
  var TASKS = [
    ['定型的な顧客からの質問', 12, 6, 0],
    ['複雑なケースへの返信', 8, 5, 1],
    ['週次レポート', 4, 1, 1],
    ['ヘルプページの改善', 4, 3, 1],
    ['怒っている顧客との通話', 6, 6, 2],
    ['チームの指導', 6, 6, 2]
  ];
  var KIND = [['AIが大半を担う', 'red'], ['AIが補助', 'amber'], ['人が担う', 'green']];
  var BEFORE = sum(TASKS.map(function (t) { return t[1]; })), AFTER = sum(TASKS.map(function (t) { return t[2]; })), FREED = BEFORE - AFTER;
  var REUSE = [['AIの回答の確認', 3], ['チャット履歴で見つかった抜けの修正', 4], ['主要顧客との時間', 4], ['AIの上手な使い方をチームに教える', 2]];
  if (BEFORE !== 40 || AFTER !== 27 || FREED !== 13 || sum(REUSE.map(function (r) { return r[1]; })) !== FREED) throw new Error('jobs-and-skills: data');
  var MAXH = 12;
  var p4 = painter('tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot tailiteracy-v-j-re tailiteracy-v-j-sk tailiteracy-v-j-moral');
  /* stage: 0 before only, 1 kinds shown, 2 routine changed, 3 assisted changed, 4 all */
  var rows = function (a, st) {
    TASKS.forEach(function (t, k) {
      var kind = t[3], changed = st >= 4 || (st >= 2 && kind === 0) || (st >= 3 && kind === 1);
      var h = changed ? t[2] : t[1];
      a.css('tailiteracy-v-j-was' + k, 'width', (t[1] / MAXH * 100) + '%');
      a.css('tailiteracy-v-j-now' + k, 'width', (h / MAXH * 100) + '%');
      tone(a, 'tailiteracy-v-j-now' + k, st >= 1 ? KIND[kind][1] : 'blue');
      a.text('tailiteracy-v-j-h' + k, changed && t[2] !== t[1] ? t[1] + ' → ' + t[2] + ' h' : t[1] + ' h');
    });
    off(a, 'tailiteracy-v-j-leg', st < 1);
  };
  S.push({
    level: 'adv', id: 'jobs-and-skills', title: 'AI、仕事、スキル', pillar: '仕事', file: 'jobs-and-skills.md',
    tag: '仕事を<b>作業</b>に分けましょう：AIが担うもの、AIが手伝うもの、人に残るものがあります。そして、より重要になるスキルを伸ばします。',
    code: n4.code,
    html:
      I('tailiteracy-v-j-tk', 20, 14, '<div class="hd">サポートリーダーMinaの1週間</div>' +
        TASKS.map(function (t, k) {
          return '<div class="tailiteracy-v-row"><span>' + t[0] + '</span><div class="tailiteracy-v-trk"><i class="tailiteracy-v-was" id="tailiteracy-v-j-was' + k +
            '"></i><i class="tailiteracy-v-now" id="tailiteracy-v-j-now' + k + '"></i></div><em id="tailiteracy-v-j-h' + k + '"></em></div>';
        }).join('') +
        '<div class="tailiteracy-v-leg" id="tailiteracy-v-j-leg">' + KIND.map(function (k) { return '<span class="tailiteracy-k-tag ' + k[1] + '">' + k[0] + '</span>'; }).join('') + '</div>',
        { w: 490, cls: 'card gray tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-j-mina', 540, 14, '<i>M</i><b>Mina</b><small>PaperKite</small>', { w: 90, cls: 'tailiteracy-k-av blue hidden' }) +
      I('tailiteracy-v-j-tot', 640, 14, '<div class="hd">週あたりの時間</div><div class="tailiteracy-v-big" style="font-size:24px" id="tailiteracy-v-j-tv"></div>',
        { w: 140, cls: 'card blue tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-j-re', 540, 124, '<div class="hd">空いた ' + FREED + ' 時間の使い道</div>' +
        REUSE.map(function (r) { return '<div class="tailiteracy-k-line tailiteracy-k-ok tailiteracy-c-tk"><span>' + r[0] + '</span><b>' + r[1] + ' h</b></div>'; }).join(''),
        { w: 240, cls: 'card green tailiteracy-k-wrap hidden' }) +
      I('tailiteracy-v-j-sk', 20, 236, '<div class="hd">価値が高まるスキル</div><div class="tailiteracy-v-grid3">' +
        ['判断力', '業務の知識', '明確な質問', 'AIの回答の確認', '人への説明', '配慮と信頼'].map(function (k) {
          return '<div class="tailiteracy-k-line">' + k + '</div>';
        }).join('') + '</div>',
        { w: 490, cls: 'card purple tailiteracy-k-wrap hidden' }) +
      moral('tailiteracy-v-j-moral', 'AIが変えるのは仕事より作業：AIに指示し、確認することを学ぶ'),
    steps: [
      { line: n4.at('h1', 'p1'), say: '“AIに仕事を奪われる？” より良い問いは<b>どの作業</b>が変わるか、です。サポートリーダーMinaの週40時間を見てみましょう。', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot'); rows(a, 0); a.text('tailiteracy-v-j-tv', String(BEFORE));
      }, wait: 3800 },
      { line: n4.at('h2', 's1', 's2', 's3'), say: '各作業を分類します：AIが<b>大半を担える</b>、AIが<b>補助できる</b>、<b>人が担う</b>。', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot'); rows(a, 1); a.text('tailiteracy-v-j-tv', String(BEFORE));
      }, wait: 3800 },
      { line: n4.at('s1'), say: '今ではチャットボットがヘルプページをもとに<b>定型の質問</b>の約半分に答えます：12時間が6時間になります。', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot'); rows(a, 2); a.text('tailiteracy-v-j-tv', String(BEFORE - 6));
      }, wait: 3800 },
      { line: n4.at('s2'), say: '下書きやレポートは、AIが初版を書きMinaが手直しします。<b>速くはなるが自動ではない</b>：8 → 5、4 → 1、4 → 3。', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot'); rows(a, 3); a.text('tailiteracy-v-j-tv', String(AFTER));
      }, wait: 4200 },
      { line: n4.at('s3'), say: '<b>怒っている顧客</b>との通話と<b>指導</b>は人が担います。信頼、配慮、判断力が必要だからです。', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot'); rows(a, 4); a.text('tailiteracy-v-j-tv', String(AFTER)); a.flash('tailiteracy-v-j-tk');
      }, wait: 3600 },
      { line: n4.at('h3'), say: '同じ作業が40時間ではなく<b>27時間</b>で済み、13時間が空きます。仕事は消えず、形が変わったのです。', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot'); rows(a, 4); a.text('tailiteracy-v-j-tv', BEFORE + ' → ' + AFTER); a.flash('tailiteracy-v-j-tot');
      }, wait: 3800 },
      { line: n4.at('f1', 'f2'), say: '空いた時間は<b>AIの回答の確認</b>、チャット履歴で見つかった抜けの修正、主要顧客、チームへの指導に使います。', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot tailiteracy-v-j-re'); rows(a, 4); a.text('tailiteracy-v-j-tv', BEFORE + ' → ' + AFTER);
      }, wait: 4000 },
      { line: n4.at('h4', 'k1', 'k2', 'k3'), say: '価値が高まるスキル：<b>判断力</b>、業務の知識、明確な質問、答えの確認、人への配慮です。', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot tailiteracy-v-j-re tailiteracy-v-j-sk'); rows(a, 4); a.text('tailiteracy-v-j-tv', BEFORE + ' → ' + AFTER);
      }, wait: 4200 },
      { line: n4.at('h5', 't1'), say: '自分の1週間も同じように見てみましょう。AIに<b>指示し確認する</b>練習を毎週少しずつしましょう。', run: function (a) {
        p4(a, 'tailiteracy-v-j-mina tailiteracy-v-j-tk tailiteracy-v-j-tot tailiteracy-v-j-re tailiteracy-v-j-sk tailiteracy-v-j-moral'); rows(a, 4); a.text('tailiteracy-v-j-tv', BEFORE + ' → ' + AFTER);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'privacy-and-copyright': {
      facts: [
        ['個人データ', '人を特定できるあらゆる情報：名前、電話、メール、ID番号、多くの場合は注文番号や口座番号も'],
        ['日本の個人情報保護法', '個人情報の保護に関する法律（個人情報保護法）は、AIかどうかに関係なく、個人データを扱うときに適用されます'],
        ['学習への利用', '設定や契約で別に定めない限り、入力内容をモデルの改善に使うサービスもあります'],
        ['日本の著作権法 第30条の4', 'AIの学習などデータ分析のための作品利用を広く認めています。ただし権利者の利益を不当に害する場合は除きます'],
        ['2026年時点', '著作権とAIの問題は、今も裁判所や政府で議論されています。最新の指針を確認しましょう']
      ],
      pitfalls: [
        '顧客リスト、契約書、ソースコードを無料の個人アカウントに貼り付ける。',
        '“チャットを削除した”から提供元も削除したと思い込む。',
        '有名なキャラクター、ロゴ、作家の特徴的な作品を写したAI画像を公開する。'
      ],
      uses: [
        '会社が承認したAIツールの一覧と、それぞれに渡してよいデータ。',
        '要約を頼む前に、名前や番号を仮の表記に置き換える。',
        'AIで作った画像や文章を公開する前の簡単な確認：既存の作品にそっくりではないか？'
      ],
      interview: [
        { q: '同僚が顧客との契約書をチャットボットに貼り付けたいと言っています。どうアドバイスしますか？', a: '機密データも対象とする契約のある、会社承認のツールでのみ可能です。そうでなければ、先に名前や金額を消すか、法務に相談してください。契約書は通常、機密です。' },
        { q: 'AIで作った画像は誰のものですか？', a: '国やツールの規約によります。AIだけで作った画像はほとんど保護されないことがあり、既存の作品を写した画像は権利侵害になりえます。一般的な教育目的であり法的助言ではないため、実際のケースは法務に相談してください。' }
      ]
    },
    'ai-rules-eu-japan': {
      facts: [
        ['EU AI法', 'リスクレベルに応じてAIを規制するEUの法律。2024年8月に発効し、段階的に適用'],
        ['禁止される行為', '例：社会的スコアリング、害をもたらす操作的な手法。2025年2月から適用'],
        ['高リスクAI', '例：採用、信用スコアリング、教育、製品の安全部分。リスク管理、データ、監督、記録の義務'],
        ['透明性の義務', 'AIと話していることを伝える。ディープフェイクなどAIで生成・加工したコンテンツに表示を付ける'],
        ['制裁金（EU）', '最も重い区分は、3,500万ユーロまたは全世界年間売上高の7%のいずれか高い方まで'],
        ['日本', 'AI事業者ガイドライン（経済産業省・総務省、2024）は任意。AI推進法（2025）は国のAI戦略を定め、罰則は少ない']
      ],
      pitfalls: [
        '会社が日本にあるからEUのルールは関係ないと思い込む。ルールはAIが提供・利用される場所に従います。',
        '“AIの法律がない”を“ルールがない”と考える。個人情報、著作権、消費者、労働の法律は引き続き適用されます。',
        '正確な期限を記憶で引用する。適用日は変わることがあるので、公式の情報源を確認しましょう。'
      ],
      uses: [
        'AIの棚卸し：すべてのツール、何を決めるか、誰に影響するか、リスクレベル。',
        '採用、融資などの高リスク用途には、追加の確認と人によるレビュー。',
        'AIとチャットしていることを顧客に伝える。どこでも良い慣行です。'
      ],
      interview: [
        { q: 'EU AI法を一文で説明するとしたら？', a: 'リスクでAIを分類します：一部の用途は禁止、採用など高リスクの用途は厳しい義務を満たす必要があり、チャットボットはAIであることを開示し、日常的なAIの大半には新たな義務はありません。' },
        { q: '日本のアプローチはどう違いますか？', a: '日本は主に任意のガイドラインと罰則の少ない推進法を用い、個人情報や著作権など既存の法律に頼って、リスクを管理しながら利用を促しています。' }
      ]
    },
    'vendor-claims': {
      facts: [
        ['正解率', 'すべてのケースのうちツールが正解する割合。探す対象がまれだと誤解を招きます'],
        ['検出率（再現率）', '実際のケースのうち、ツールが見つけられる数'],
        ['アラートの適合率', 'アラートのうち実際に該当する数。適合率が低いと確認の手間が無駄になります'],
        ['ベースレート', 'その事象がどれだけよくあるか。不正が1%なら、アラートの大半が誤りでもおかしくありません'],
        ['試験導入（パイロット）', '大きな契約の前に、自社のデータと業務で行う小規模な試行']
      ],
      pitfalls: [
        '見出しの数字（「99%正確」）を、何を測ったものか聞かずに受け入れる。',
        '実際の雑多な自社データではなく、ベンダーのデータでの洗練されたデモで判断する。',
        '誤検知のコスト（スタッフの時間や、正当な顧客のブロック）を忘れる。'
      ],
      uses: [
        '自社に近いデータでの検出率とアラートの適合率を尋ねる。',
        '答えが分かっている過去のケース数百件で試験導入（パイロット）を行う。',
        'データの扱い、出力を確認する人、サポート、価格改定、解約方法を確認する。'
      ],
      interview: [
        { q: 'ベンダーが99%の正確性をうたっています。何を質問しますか？', a: 'どのデータでの正確性ですか？実際のケースのうち何件を検出し、アラートのうち何件が本物ですか？そのうえで、自社の過去のケースで試験導入（パイロット）させてほしいと頼みます。' },
        { q: '99%正確なツールでも、買うべきでない場合があるのはなぜですか？', a: '探す対象がまれなら、ほぼ「いいえ」と答えるだけで99%正確になったり、本物と同じ数の誤検知を出したりするからです。' }
      ]
    },
    'jobs-and-skills': {
      facts: [
        ['仕事をタスクで見る', '仕事はタスクの集まり。AIが変えるのは通常、一部のタスクで、全体ではありません'],
        ['自動化', 'AIがタスクの多くを担い、人はサンプルを確認して例外に対応'],
        ['拡張（支援）', 'AIが下書きや提案をし、人が判断して仕上げる'],
        ['人中心のタスク', 'ケア、信頼、説得、新しい状況での判断'],
        ['リスキリング', '変化した仕事のために新しいスキルを学ぶこと。少しずつ定期的に練習するのが効果的です']
      ],
      pitfalls: [
        '空いた時間をそのまま削減とみなし、AIの成果を確認する時間を忘れる。',
        '研修なしでツールを導入し、敬遠されたり過信されたりする。',
        '変わるのは若手のタスクだけと思い込む。管理職の報告や計画も変わります。'
      ],
      uses: [
        'チームの1週間をタスクに分け、「AIが多くを担う／支援／人」に分類する。',
        '誰がAIの出力を確認し、それにどれだけ時間がかかるかを決めておく。',
        '空いた時間の使い道を計画する：より良いサービス、難しい案件、学習。'
      ],
      interview: [
        { q: 'AIはあなたの仕事を奪いますか？', a: '一部は変わるでしょう。自分のタスクを見ると、AIは定型業務を引き受けて下書きを速くしてくれるので、判断や人との関わり、難しい問題に使える時間が増えます。そこで成長したいと考えています。' },
        { q: '不安を与えずにチームへAIを導入するには？', a: '皆が嫌がっているタスクから始め、変わらないことを明確にし、全員を研修し、時間と品質を測定し、空いた時間の使い方を一緒に決めます。' }
      ]
    }
  });
})();
