/* Agile Coaching & Scrum Master track: Real world lessons (level 'pro'): removing an impediment across departments,
 * coaching agile in a Japanese SI project, and handling management pressure on velocity. Uses the stage kit from core.js.
 * Every step paints its full end state; every number comes from the fixed data below, checked at load.
 * Companies, people and dates are fictional. Contract and labour points are education only: check the official source.
 * Every class and id starts with tagilecoach- (CSS: realworld.css). */
(function () {
  'use strict';
  var K = window.TAGILECOACH, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 10. Removing an impediment across departments ======================= */
  (function () {
    var L = K.lesson('r1');
    var N = K.notes('impediment-escalation', [
      ['t', '# 障害物が部署の境界をまたぐ'],
      ['t1', 'テスト環境はチケットでインフラ部門から：約 5 日'],
      ['', ''],
      ['own', '# 1. チームで解決できるか？'],
      ['own1', '- 障害物 ＝ チームが自分では直せないもの'],
      ['', ''],
      ['vis', '# 2. 数字で見える化する'],
      ['vis1', '- 障害物ログ：何が、いつから、どんな影響'],
      ['vis2', '- スプリントごとの待ちで失った日数'],
      ['', ''],
      ['emp', '# 3. 相手の立場を理解する'],
      ['emp1', '- 相手の負荷、ルール、目標'],
      ['', ''],
      ['exp', '# 4. 一緒に実験を提案する'],
      ['exp1', '- 小さく、期間を区切り、元に戻しやすく'],
      ['', ''],
      ['esc', '# 5. 必要なときだけエスカレーション'],
      ['esc1', '- 責めるのではなく、データと提案を持って'],
      ['', ''],
      ['take', '# まとめ'],
      ['take1', '- データと実験は、不満に勝る']
    ]);
    var WAIT = [5, 4, 6, 3, 5, 2, 4], AFTER = [1, 1, 2, 1, 0, 1, 1];
    var W_SUM = K.sum(WAIT), A_SUM = K.sum(AFTER);
    var INFRA = [3, 40];
    if (W_SUM !== 29 || A_SUM !== 7 || WAIT.length !== AFTER.length) throw new Error('impediment-escalation: data');
    var LAD = [['チーム', 'まず自分たちで解決を試みる'], ['スクラムマスター', '見える化し、周りに聞く'], ['インフラのリーダー', '直接話し、試行を提案する'], ['マネジメント', 'データと提案があるときだけ']];
    var LK = 'l0 l1 l2 l3';
    var ladder = function (a, k, skipLast) {
      L.mark(a, LK, k < 0 ? '' : 'l' + k, 'tagilecoach-on');
      L.mark(a, LK, LAD.map(function (x, j) { return j < k ? 'l' + j : ''; }).join(' '), 'tagilecoach-r1-done');
      L.mark(a, LK, skipLast ? 'l3' : '', 'tagilecoach-r1-skip');
    };
    var BX = 40, BY = 100, BPX = 30, BG = 34;
    var bars = function (key, arr, tone) {
      return arr.map(function (d, k) {
        return L.I(key + k, BX + 70, BY + k * BG, d + ' 日', { w: Math.max(d * BPX, 46), cls: 'tagilecoach-bar ' + tone });
      }).join('');
    };
    var BK = WAIT.map(function (d, k) { return 'w' + k; }).join(' ');
    var AK = AFTER.map(function (d, k) { return 'a' + k; }).join(' ');
    var LABK = WAIT.map(function (d, k) { return 'n' + k; }).join(' ');
    S.push({
      level: 'pro', id: 'impediment-escalation', title: '部署をまたぐ障害物を取り除く', pillar: '障害物', file: 'impediment.md',
      tag: '障害が他部署にあるときは、不満ではなく<b>データと実験</b>を持って行きます。',
      code: N.code,
      html:
        LL.svg(L.W('f0', 'M 172 120 L 248 120') + L.W('f1', 'M 412 120 L 478 120')) +
        L.I('team', 30, 92, hd('チーム Kestrel') + li('テスト環境が必要'), { w: 140, cls: 'card blue tagilecoach-box' }) +
        L.I('tick', 250, 92, hd('チケットの列') + li('インフラ部門・約 <b>5 日</b>'), { w: 160, cls: 'card red tagilecoach-box' }) +
        L.I('env', 480, 92, hd('環境') + li('ようやく準備完了'), { w: 120, cls: 'card green tagilecoach-box' }) +
        L.I('co', 30, 40, 'Kaede Insurance・保険契約アプリ', { w: 570, cls: 'tagilecoach-cap' }) +
        L.I('tried', 30, 200, hd('チームがまず試したこと') + li('環境を 1 つ共有：テストがぶつかる') + li('サービスをモック：本当のバグを見逃す', 'tagilecoach-no'),
          { w: 570, cls: 'card gray tagilecoach-box' }) +
        L.I('log', 30, 40, hd('障害物ログ') +
          '<div class="tagilecoach-r1-log"><span>テスト環境待ち</span><span>スプリント 9 から未解決</span><b>高</b></div>' +
          '<div class="tagilecoach-r1-log"><span>不安定なログインテスト</span><span>チームが担当</span><b>中</b></div>', { w: 570, cls: 'card amber tagilecoach-box' }) +
        L.I('cap', BX, 64, '各ストーリーが環境を待った日数・スプリント 10', { w: 520, cls: 'tagilecoach-cap' }) +
        WAIT.map(function (d, k) { return L.I('n' + k, BX, BY + k * BG + 4, '項目 ' + (k + 1), { w: 64, cls: 'tagilecoach-cap' }); }).join('') +
        bars('w', WAIT, 'red') + bars('a', AFTER, 'green') +
        L.I('wt', BX, BY + WAIT.length * BG + 6, '合計：<b>' + W_SUM + ' 日</b>の待ち', { w: 260, cls: 'tagilecoach-tag red' }) +
        L.I('at', BX + 270, BY + WAIT.length * BG + 6, '改善後：<b>' + A_SUM + ' 日</b>', { w: 200, cls: 'tagilecoach-tag green' }) +
        L.I('infra', 30, 40, hd('インフラ側の事情') + li('<b>' + INFRA[0] + ' 人</b>、週に約 <b>' + INFRA[1] + ' 件</b>の依頼') + li('セットアップはすべて手作業') + li('セキュリティのルール：本番データへの自由なアクセスは不可'),
          { w: 570, cls: 'card purple tagilecoach-box' }) +
        L.I('expc', 30, 40, hd('実験・2 スプリント') + li('インフラが承認済みの環境<b>テンプレート</b>を 1 つ作る') + li('チームが自分でコピーを作り、削除する') + li('2 スプリント後に一緒に振り返る。やめるのも簡単'),
          { w: 570, cls: 'card green tagilecoach-box' }) +
        LAD.map(function (s, k) { return L.I('l' + k, 620, 40 + k * 82, '<b>' + (k + 1) + ' · ' + s[0] + '</b><small>' + s[1] + '</small>', { w: 160, h: 70, cls: 'tagilecoach-row tagilecoach-r1-step gray' }); }).join('') +
        L.moral('データと実験は、不満に勝る'),
      steps: [
        { line: N.at('t', 't1'), say: 'チーム Kestrel はインフラ部門からテスト環境をもらっています。毎回チケットが必要で、約 <b>5 日</b>かかります。', run: function (a) {
          ladder(a, -1);
          L.show(a, 'co team tick env', 'f0 f1');
        }, wait: 3600 },
        { line: N.at('own', 'own1'), say: '最初の問い：本当に<b>障害物</b>か？チームは共有もモックも試しましたが、どちらもうまくいかないので、チームの手に負えません。', run: function (a) {
          ladder(a, 0);
          L.show(a, 'co team tick env tried ' + LK, 'f0 f1');
        }, wait: 3800 },
        { line: N.at('vis', 'vis1'), say: 'Kai はそれを<b>障害物ログ</b>に載せ、始まった日付と影響とともに全員に見えるようにします。', run: function (a) {
          ladder(a, 1);
          L.show(a, 'log ' + LK);
        }, wait: 3600 },
        { line: N.at('vis2'), say: '次に数字：1 スプリントで 7 つのストーリーが合計 <b>29 日</b>待ちました。これで感覚ではなく事実になります。', run: function (a) {
          ladder(a, 1);
          L.show(a, 'cap wt ' + BK + ' ' + LABK + ' ' + LK);
        }, wait: 3800 },
        { line: N.at('emp', 'emp1'), say: '何かを提案する前に、Kai は<b>インフラ</b>の話を聞きます：3 人で週に約 40 件の依頼、すべて手作業、厳しいセキュリティのルール。彼らは敵ではありません。', run: function (a) {
          ladder(a, 2);
          L.show(a, 'infra ' + LK);
        }, wait: 4000 },
        { line: N.at('exp', 'exp1'), say: '一緒に<b>実験</b>を設計します：インフラが承認済みテンプレートを 1 つ作り、チームが自分でコピーを作る。期間は 2 スプリント、やめるのも簡単です。', run: function (a) {
          ladder(a, 2);
          L.show(a, 'expc ' + LK);
        }, wait: 4000 },
        { line: N.at('vis2', 'exp1'), say: '結果：待ちは 29 日から <b>7 日</b>に減りました。インフラもチケットが減り、双方にとって得になりました。', run: function (a) {
          ladder(a, 2);
          L.show(a, 'cap wt at ' + AK + ' ' + LABK + ' ' + LK);
        }, wait: 3800 },
        { line: N.at('esc', 'esc1'), say: '今回はマネジメントは<b>不要</b>でした。必要だったとしても、Kai は同じデータと提案を持って行き、決して責めません。', run: function (a) {
          ladder(a, 3, true);
          L.show(a, 'cap wt at ' + AK + ' ' + LABK + ' ' + LK);
        }, wait: 3800 },
        { line: N.at('take', 'take1'), say: 'うまくいく<b>最も低いレベル</b>で障害物を取り除き、相手のチームもより良い状態にしましょう。', run: function (a) {
          ladder(a, 3, true);
          L.show(a, 'cap wt at ' + AK + ' ' + LABK + ' ' + LK + ' moral');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 11. Coaching agile in a Japanese SI project ======================= */
  (function () {
    var L = K.lesson('r2');
    var N = K.notes('agile-japan-si', [
      ['t', '# 日本の SI プロジェクトでのアジャイル'],
      ['t1', 'ユーザー企業（顧客）と SIer（ベンダー）、どちらもウォーターフォールに慣れている'],
      ['', ''],
      ['con', '# 契約形態（学習用の説明）'],
      ['c1', '- 請負：ベンダーは仕事の完成を約束する'],
      ['c2', '- 準委任：ベンダーは専門的な業務を注意を払って行うことを約束する'],
      ['c3', '- IPA はアジャイル開発版のモデル契約（2020 年）を準委任で公開'],
      ['c4', '- 誰がベンダーの要員に指示するかが重要（偽装請負のリスク）'],
      ['c5', '- IPA と厚生労働省の公式情報、そして法律の専門家に確認する'],
      ['', ''],
      ['po', '# 決定権'],
      ['po1', '- 稟議はスプリントより長くかかることがある'],
      ['po2', '- プロダクトオーナーが単独で決められることを最初に合意する'],
      ['', ''],
      ['fit', '# 文化を活かす'],
      ['f1', '- 報連相 → レビュー、デイリースクラム、リファインメント'],
      ['f2', '- 大きなレビューでの決定の前に根回し'],
      ['f3', '- スクラムという名前は竹内と野中（1986 年）に由来'],
      ['', ''],
      ['take', '# まとめ'],
      ['take1', '- まず契約と決定権を整える']
    ]);
    var RINGI = [['担当', 'たんとう', 1], ['課長', 'かちょう', 3], ['部長', 'ぶちょう', 3], ['本部長', 'ほんぶちょう', 3]];
    var R_DAYS = K.sum(RINGI.map(function (r) { return r[2]; }));
    var SPRINT = 10;
    if (R_DAYS !== 10 || !(R_DAYS >= SPRINT)) throw new Error('agile-japan-si: data');
    var RK = RINGI.map(function (r, k) { return 'g' + k; }).join(' ');
    S.push({
      level: 'pro', id: 'agile-japan-si', title: '日本の SI プロジェクトでアジャイルをコーチする', pillar: '日本', file: 'japan-si.md',
      tag: '契約形態、決定権、<b>報連相</b>：日本の顧客プロジェクトでスクラムマスターが最初に整えること。',
      code: N.code,
      html:
        LL.svg(L.W('cv', 'M 272 66 L 528 66', { marker: 'none', cls: 'dashed' }) +
          RINGI.slice(1).map(function (r, k) { return L.W('ga' + k, 'M ' + (182 + k * 180) + ' 222 L ' + (208 + k * 180) + ' 222'); }).join('')) +
        L.I('cli', 30, 30, hd('顧客') + '<b>Kawasemi Logistics</b><br><small>ユーザー企業・プロダクトオーナー</small>', { w: 240, cls: 'card purple tagilecoach-box' }) +
        L.I('ven', 530, 30, hd('ベンダー（SIer）') + '<b>Hoshizora Systems</b><br><small>開発者・スクラムマスター</small>', { w: 240, cls: 'card blue tagilecoach-box' }) +
        L.I('old', 300, 46, 'これまで：固定価格 ＋ ウォーターフォール', { w: 200, cls: 'tagilecoach-tag gray' }) +
        L.I('uk', 30, 150, hd('請負') + li('約束：<b>仕事の完成</b>') + li('スコープは最初に固定') + li('変更 ＝ 変更依頼 ＋ 新しい価格'), { w: 360, cls: 'card amber tagilecoach-box' }) +
        L.I('jn', 410, 150, hd('準委任') + li('約束：注意を払った<b>専門的な業務</b>') + li('スコープはスプリントごとに変えられる') + li('顧客の積極的な参加が必要'), { w: 360, cls: 'card green tagilecoach-box' }) +
        L.I('ipa', 30, 330, 'IPA のアジャイル開発版モデル契約（2020 年）は準委任・学習用の説明：IPA、厚生労働省、法律の専門家に確認を', { w: 740, cls: 'tagilecoach-tag green' }) +
        RINGI.map(function (r, k) { return L.I('g' + k, 30 + k * 180, 196, '<b>' + r[0] + '</b><small>' + r[1] + ' · ' + r[2] + ' d</small>', { w: 150, h: 52, cls: 'tagilecoach-row tagilecoach-r2-rg amber' }); }).join('') +
        L.I('rt', 30, 270, '稟議：<b>' + R_DAYS + ' 営業日</b> ≥ スプリント 1 回の ' + SPRINT + ' 日 → 答えはスプリント終了後に届く', { w: 740, cls: 'tagilecoach-tag red' }) +
        L.I('dr', 30, 150, hd('キックオフで合意した決定権') + li('<b>PO 単独</b>：バックログの並び、予算内のスコープ、項目の受け入れ・当日中', 'tagilecoach-yes') +
          li('<b>月 1 回のステアリング会議</b>：予算、リリース日、契約の変更') + li('文書にして部長が承認'), { w: 740, cls: 'card green tagilecoach-box' }) +
        L.I('hrs', 30, 150, hd('報連相をスクラムに対応させる') +
          '<div class="tagilecoach-r2-map"><span><b>報告</b></span><i>→</i><span>スプリントレビュー：動くソフトウェアを見せる</span></div>' +
          '<div class="tagilecoach-r2-map"><span><b>連絡</b></span><i>→</i><span>デイリースクラム ＋ 見えるボード</span></div>' +
          '<div class="tagilecoach-r2-map"><span><b>相談</b></span><i>→</i><span>リファインメント、そしていつでも</span></div>', { w: 740, cls: 'card blue tagilecoach-box' }) +
        L.I('nm', 30, 150, hd('上手な根回し') + li('大きなレビューでの決定の前に、Kai と PO が部長に 1 対 1 で説明する') + li('会議で驚きがないので、その場で賛成しやすい') +
          li('決定そのものは、あくまでレビューという公開の場で行う'), { w: 740, cls: 'card purple tagilecoach-box' }) +
        L.I('root', 30, 150, hd('役に立つエピソード') + li('竹内弘高・野中郁次郎 “The New New Product Development Game”、Harvard Business Review、1986 年') +
          li('ラグビーの<b>スクラム</b>を、一体となって進むチームのたとえに使った') + li('スクラムの生みの親はそこから名前を取った：アジャイルには日本のルーツがある'), { w: 740, cls: 'card amber tagilecoach-box' }) +
        L.moral('まず契約と決定権を整え、それから文化の強みを活かす'),
      steps: [
        { line: N.at('t', 't1'), say: 'ユーザー企業と SIer が初めてのアジャイルプロジェクトを始めます。どちらも<b>固定価格のウォーターフォール</b>に慣れています。', run: function (a) {
          L.show(a, 'cli ven old', 'cv');
        }, wait: 3600 },
        { line: N.at('con', 'c1'), say: '<b>請負</b>では、ベンダーは仕事の完成を約束します。スコープは固定され、変更のたびに変更依頼が必要です。', run: function (a) {
          L.show(a, 'cli ven old uk', 'cv');
        }, wait: 3800 },
        { line: N.at('c2', 'c3', 'c5'), say: '<b>準委任</b>では、ベンダーは専門的な業務を約束します。IPA のアジャイル開発版モデル契約（2020 年）はこの形態です。学習用の説明なので、公式情報を確認してください。', run: function (a) {
          L.show(a, 'cli ven old uk jn ipa', 'cv');
        }, wait: 4200 },
        { line: N.at('c4', 'c5'), say: '日本では、誰がベンダーの要員に指示するかも重要です（<b>偽装請負</b>）。チームは 1 つの自己管理された単位として働くべきです。厚生労働省の情報を確認しましょう。', run: function (a) {
          L.show(a, 'cli ven uk jn ipa', 'cv');
        }, wait: 4200 },
        { line: N.at('po', 'po1'), say: '次の落とし穴：顧客側のプロダクトオーナーが決められない。決定のたびに<b>稟議</b>を上っていき、10 営業日。スプリントより長くかかります。', run: function (a) {
          L.show(a, 'cli ven rt ' + RK, 'ga0 ga1 ga2');
        }, wait: 4000 },
        { line: N.at('po2'), say: 'Kai の最初のコーチングの一手：キックオフで<b>決定権</b>に合意すること。バックログとスコープは PO が単独で決め、予算と日程は月 1 回のステアリング会議へ。', run: function (a) {
          L.show(a, 'cli ven dr', 'cv');
        }, wait: 4200 },
        { line: N.at('fit', 'f1'), say: '次に、スクラムを皆がすでに持っている習慣とつなげます。<b>報連相</b>はイベントにきれいに対応し、毎週の定例会議はライブデモに変わります。', run: function (a) {
          L.show(a, 'cli ven hrs', 'cv');
        }, wait: 4000 },
        { line: N.at('f2'), say: '<b>根回し</b>は透明性の敵ではありません。決定が公開の場でなされる限り、大きなレビューの前に主要な人へ説明しておけば驚きを防げます。', run: function (a) {
          L.show(a, 'cli ven nm', 'cv');
        }, wait: 4000 },
        { line: N.at('f3', 'take', 'take1'), say: 'そして役に立つエピソード：<b>スクラム</b>という名前は、日本人の教授 2 人による 1986 年の論文に由来します。まず構造を整え、それから文化を活かしましょう。', run: function (a) {
          L.show(a, 'cli ven root moral', 'cv');
        }, wait: 4000 }
      ]
    });
  })();

  /* ======================= 12. When management compares velocity ======================= */
  (function () {
    var L = K.lesson('r3');
    var N = K.notes('velocity-pressure', [
      ['t', '# 「チーム B はチーム A に追いつくべきだ」'],
      ['t1', 'ディレクターがチーム間でベロシティを比べる'],
      ['', ''],
      ['rel', '# ストーリーポイントは相対値'],
      ['r1', '- 各チームが独自の尺度を持つ'],
      ['r2', '- 同じ仕事でも数字が違う'],
      ['', ''],
      ['gh', '# グッドハートの法則'],
      ['g1', '- 指標が目標になると、測れなくなる'],
      ['g2', '- 圧力で膨らむのはポイントで、成果ではない'],
      ['', ''],
      ['need', '# 本当のニーズを見つける'],
      ['n1', '- 「この数字は何の判断に使うのですか？」'],
      ['n2', '- たいていは：ローンチ日を信頼できるか？'],
      ['', ''],
      ['better', '# より良い指標を提案する'],
      ['b1', '- 完了した項目数と予測の幅'],
      ['b2', '- スプリントゴールの達成、サイクルタイム、品質'],
      ['b3', '- スプリントレビューに来てもらう'],
      ['', ''],
      ['take', '# まとめ'],
      ['take1', '- 目標になった数字は、真実を語らなくなる']
    ]);
    var A = [40, 10], B = [18, 9], B2 = [36, 9];
    var TP = A[1] + B[1], LEFT = 45, LEFT_SPR = Math.ceil(LEFT / TP), TO_LAUNCH = 4;
    var GOALS = [[4, 5], [5, 5]];
    if (TP !== 19 || LEFT_SPR !== 3 || TO_LAUNCH - LEFT_SPR !== 1 || B2[1] !== B[1]) throw new Error('velocity-pressure: data');
    var PX = 8;
    var row = function (k, label, pts, items, tone, y) {
      return L.I('lb' + k, 30, y, label, { w: 90, cls: 'tagilecoach-lab' }) +
        L.I('pt' + k, 130, y, pts + ' ポイント', { w: pts * PX, cls: 'tagilecoach-bar ' + tone }) +
        L.I('it' + k, 130, y + 32, items + ' 項目完了', { w: 200, cls: 'tagilecoach-cap' });
    };
    S.push({
      level: 'pro', id: 'velocity-pressure', title: 'マネジメントがベロシティを比べるとき', pillar: 'ステークホルダー', file: 'velocity.md',
      tag: 'ポイントはチーム独自の尺度です。ダッシュボードの背後にある<b>本当のニーズ</b>を見つけ、役立つ指標を提案しましょう。',
      code: N.code,
      html:
        L.I('dash', 20, 20, '<span class="tagilecoach-rl">ベロシティのダッシュボード・スプリント 14</span>', { w: 480, h: 250, cls: 'tagilecoach-region gray' }) +
        row(0, 'チーム A', A[0], A[1], 'blue', 64) + row(1, 'チーム B', B[0], B[1], 'amber', 140) + row(2, 'チーム B・S15', B2[0], B2[1], 'red', 206) +
        L.fig('dir', 560, 20, 'Mori さん', 'ディレクター', 'amber') +
        L.fig('sm', 690, 20, 'Kai', 'スクラムマスター', 'green') +
        L.I('bub', 520, 120, '', { w: 260, cls: 'tagilecoach-bub amber' }) +
        L.I('rel', 20, 290, hd('同じ仕事、2 つの尺度') + li('チーム A は小さなストーリーを <b>3</b>、チーム B は同じ大きさを <b>1</b> と呼ぶ') + li('完了 10 項目と 9 項目：成果はほぼ同じ'), { w: 480, cls: 'card blue tagilecoach-box' }) +
        L.I('gh', 20, 290, hd('グッドハートの法則') + li('スプリント 15：チーム B は同じ <b>9</b> 項目で <b>36</b> ポイントと報告') + li('数字は上がったが、成果は上がっていない'), { w: 480, cls: 'card red tagilecoach-box' }) +
        L.I('fc', 520, 210, hd('ローンチの予測') + li(LEFT + ' 項目が残り・2 チームで ≈ <b>' + TP + '</b> 項目／スプリント') + li('≈ <b>' + LEFT_SPR + ' スプリント</b>。ローンチまで ' + TO_LAUNCH + ' スプリント') + li('1 スプリントの余裕'),
          { w: 260, cls: 'card green tagilecoach-box' }) +
        L.I('better', 20, 20, hd('より良いダッシュボード') +
          li('スプリントごとの完了項目数と<b>予測の幅</b>') + li('スプリントゴール達成：A ' + GOALS[0][0] + ' / ' + GOALS[0][1] + ', B ' + GOALS[1][0] + ' / ' + GOALS[1][1]) +
          li('サイクルタイム（85 パーセンタイル）とリリース後に見つかったバグ') + li('ベロシティは各チームの<b>中</b>にとどめる'), { w: 480, cls: 'card green tagilecoach-box' }) +
        L.I('rev', 20, 290, '招待：スプリントレビュー、木曜 15:00、動くソフトウェアを見る', { w: 480, cls: 'tagilecoach-tag purple' }) +
        L.moral('目標になった数字は、真実を語らなくなる'),
      steps: [
        { line: N.at('t', 't1'), say: 'Mori ディレクターがダッシュボードを見ます：チーム A は <b>40</b> ポイント、チーム B は <b>18</b>。チーム B に追いついてほしいと考えます。', run: function (a) {
          L.text(a, 'bub', '「チーム B、次のスプリントでは 40 にしてください」'); L.tone(a, 'bub', 'amber');
          L.show(a, 'dash lb0 pt0 lb1 pt1 dir sm bub');
        }, wait: 3800 },
        { line: N.at('rel', 'r1', 'r2'), say: 'でもストーリーポイントは<b>相対値</b>で、各チームが独自の尺度を持ちます。完了した項目で数えると、両チームはほぼ同じ：10 と 9 です。', run: function (a) {
          L.text(a, 'bub', '「チーム B、次のスプリントでは 40 にしてください」'); L.tone(a, 'bub', 'amber');
          L.show(a, 'dash lb0 pt0 it0 lb1 pt1 it1 dir sm bub rel');
        }, wait: 4000 },
        { line: N.at('gh', 'g1', 'g2'), say: '圧力が続けば、チーム B は単に大きく見積もるようになります：同じ 9 項目で <b>36</b> ポイント。これが<b>グッドハートの法則</b>です。', run: function (a) {
          L.text(a, 'bub', '「すごい、チーム B が倍になった！」'); L.tone(a, 'bub', 'amber');
          L.show(a, 'dash lb0 pt0 it0 lb1 pt1 it1 lb2 pt2 it2 dir sm bub gh');
        }, wait: 4000 },
        { line: N.at('need', 'n1'), say: 'Kai は会議の場では反論しません。後で 1 対 1 で聞きます：この数字を<b>何の判断</b>に使うのですか？', run: function (a) {
          L.text(a, 'bub', 'Kai：「この数字は、どんな判断の助けになっていますか？」'); L.tone(a, 'bub', 'green');
          L.show(a, 'dash lb0 pt0 it0 lb1 pt1 it1 dir sm bub');
        }, wait: 3800 },
        { line: N.at('n2'), say: '本当のニーズが見えてきます：彼女は<b>ローンチ日</b>が安全かどうかを役員会に伝えなければならない。手元にある数字がベロシティだけだったのです。', run: function (a) {
          L.text(a, 'bub', 'Mori：「ローンチが安全かどうか、役員会に伝えないといけないの」'); L.tone(a, 'bub', 'amber');
          L.show(a, 'dash lb0 pt0 it0 lb1 pt1 it1 dir sm bub');
        }, wait: 3800 },
        { line: N.at('b1'), say: 'Kai はそのニーズに直接答えます：残り 45 項目、スプリントあたり約 19 項目なので<b>約 3 スプリント</b>。ローンチまで 4 スプリントあるので、1 スプリントの余裕があります。', run: function (a) {
          L.text(a, 'bub', 'Mori：「ローンチが安全かどうか、役員会に伝えないといけないの」'); L.tone(a, 'bub', 'amber');
          L.show(a, 'dash lb0 pt0 it0 lb1 pt1 it1 dir sm bub fc');
        }, wait: 4200 },
        { line: N.at('better', 'b1', 'b2'), say: '一緒にダッシュボードを作り直します：完了項目数、予測の幅、<b>スプリントゴールの達成</b>、サイクルタイム、品質。ベロシティは各チームの中にとどめます。', run: function (a) {
          L.text(a, 'bub', 'Mori：「これなら本当に必要なことがわかるわ」'); L.tone(a, 'bub', 'green');
          L.show(a, 'better dir sm bub fc');
        }, wait: 4200 },
        { line: N.at('b3'), say: 'さらに Kai は彼女を<b>スプリントレビュー</b>に招きます：動くソフトウェアは、どんなグラフよりも多くを語ります。', run: function (a) {
          L.text(a, 'bub', 'Mori：「これなら本当に必要なことがわかるわ」'); L.tone(a, 'bub', 'green');
          L.show(a, 'better dir sm bub fc rev');
        }, wait: 3800 },
        { line: N.at('take', 'take1'), say: 'チームの数字が目標にならないよう守り、代わりにマネージャーの<b>本当の問い</b>に応えましょう。', run: function (a) {
          L.text(a, 'bub', 'Mori：「これなら本当に必要なことがわかるわ」'); L.tone(a, 'bub', 'green');
          L.show(a, 'better dir sm bub fc moral');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'impediment-escalation': {
      facts: [
        ['障害物', 'チームを止めていて、チームの力では直せないもの'],
        ['障害物ログ', '見えるリスト：何が、いつから、影響、担当者、次の一歩'],
        ['遅延コスト', '待つことのコスト：ここでは 1 スプリントで 29 ストーリー日の損失'],
        ['エスカレーション', '下のレベルで解決できないときだけ、問題を上に上げること']
      ],
      pitfalls: ['チームが自分で解ける問題まで取り除き、チームが学べない。', '最初にマネジメントへエスカレーションし、相手チームとの信頼を損なう。', '数字も提案もなしに不満を言う。'],
      uses: ['共用環境、承認、セキュリティレビュー、他チームのバックログ。', 'マネージャーと月 1 回、障害物ログを見直す。'],
      interview: [{ q: '他部署がチームの足を引っ張っています。どうしますか？', a: 'チームの手に負えないことを確かめ、データで見える化し、相手の制約を理解し、小さな共同の実験を提案します。それがうまくいかなければ、データと提案を持ってエスカレーションします。' }]
    },
    'agile-japan-si': {
      facts: [
        ['請負', '仕事の完成を目的とする契約。ベンダーが完成させる責任を負う'],
        ['準委任', 'ベンダーが注意を払って専門的な業務を行う契約。アジャイルでよく使われる'],
        ['IPA のモデル契約', 'IPA は 2020 年に、準委任を前提としたアジャイル開発版のモデル契約を公開した'],
        ['竹内と野中', '“The New New Product Development Game”、Harvard Business Review、1986 年：スクラムという名前の由来']
      ],
      pitfalls: ['変更の仕組みのない固定スコープの請負契約でスクラムを行う。', '顧客側のプロダクトオーナーが、決定のたびに稟議を通さなければならない。', 'ベンダーの開発者を、顧客が一人ずつ指示する相手として扱う。'],
      uses: ['決定権とステアリング会議についてのキックオフでの合意。', '毎週の状況報告をスプリントレビューに置き換える。'],
      interview: [{ q: '日本の顧客がスクラムを望みつつ、固定価格・固定スコープも求めています。どう答えますか？', a: 'トレードオフを説明し、決定権を明確にした準委任型の契約を提案するか、期間と予算を固定してスコープを変動させます。IPA のモデル契約を確認し、法的な助言を受けるよう勧めます。' }]
    },
    'velocity-pressure': {
      facts: [
        ['ストーリーポイント', '1 チームの中での相対的な大きさ。チーム間では比べられない'],
        ['グッドハートの法則', '指標が目標になると、良い指標ではなくなる'],
        ['スループットによる予測', '残りの項目数 ÷ スプリントあたりの項目数。幅で示す'],
        ['スプリントゴール達成率', 'チームがスプリントゴールを達成した頻度：集中と予測可能性のしるし']
      ],
      pitfalls: ['チーム間でポイントを標準化しても、水増しの場所が移るだけ。', '人前で上位のマネージャーと言い争う。', '数字を一切出さず、マネージャーが自分で数字を作ってしまう。'],
      uses: ['ステアリング会議向けのリリース予測。', 'リーダーと一緒に経営向けダッシュボードを設計する。'],
      interview: [{ q: 'マネージャーがベロシティでチームを順位づけしたがっています。何と言いますか？', a: 'どんな判断をしたいのかを聞き、ポイントはチーム独自の尺度で、目標にすると水増しされることを説明し、予測、スプリントゴールの達成、サイクルタイムなど、本当のニーズに応える指標を提案します。' }]
    }
  });
})();
