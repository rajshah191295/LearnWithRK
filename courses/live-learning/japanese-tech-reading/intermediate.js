/* Japanese Through Tech track: Practice lessons (level 'mid'): reading docs, parameter tables, logs and status.
 * Uses the stage engine window.TJR from core.js (views, lesson builder, data checks).
 * Every doc, table and log is original, written for this track; products and figures are fictional.
 * CSS: intermediate.css (every class and id starts with tjr-). */
(function () {
  'use strict';
  var T = window.TJR, lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 4. Reading technical docs ======================= */
  /* the fictional "Kumo CLI" install guide: [[text, key]] per line */
  var DC_LINES = [
    [['1. ', ''], ['概要', 'h1']],
    [['Kumo CLIは、クラウドの設定をまとめて管理するツールです。']],
    [['2. ', ''], ['前提条件', 'h2']],
    [['Node.js 20 ', ''], ['以上', 'ge'], ['が必要です。']],
    [['3. ', ''], ['手順', 'h3']],
    [['npm install -g kumo-cli を実行します。']],
    [['※', 'note'], [' 管理者権限が必要な場合があります。']]
  ];
  var DC_KEYS = {
    h1: ['概要 gaiyō', 'blue', 'overview: what the tool is'],
    h2: ['前提条件 zentei jōken', 'amber', 'prerequisites: check before you start'],
    h3: ['手順 tejun', 'green', 'steps: do them in order'],
    ge: ['以上 ijō', 'purple', 'or higher: 20 is fine, 18 is not'],
    note: ['※ kome', 'red', 'a note mark: always read the line after it']
  };
  S.push(lesson({
    level: 'mid', key: 'm1', id: 'tjr-docs', title: 'Reading Technical Docs', pillar: 'Docs', file: 'tech-docs.md',
    tag: 'Japanese docs use <b>fixed headings</b> and a small set of instruction endings. Learn them and you can follow a setup guide in Japanese.',
    moral: 'Read the headings first, then sort every sentence by its ending: may, should, please, must',
    code: [
      '# A Japanese doc page · ドキュメント',
      'Headings follow a fixed order',
      '',
      '# Common headings',
      '概要 がいよう overview',
      '前提条件 ぜんていじょうけん prerequisites',
      '手順 てじゅん steps',
      '設定方法 せっていほうほう how to configure',
      '注意事項 ちゅういじこう notes and cautions',
      '参考 さんこう reference, see also',
      '',
      '# Instruction endings',
      '〜できます = you can (optional)',
      '〜することを推奨します = we recommend',
      '〜してください = please do',
      '〜する必要があります = you must',
      '〜しないでください = do not',
      '',
      '# Watch these',
      '※ = a note mark: read it',
      'あらかじめ = beforehand',
      '以下 = the following (also: or less)',
      '〜の場合 = in the case of'
    ],
    steps: [
      { at: ['# A Japanese doc page · ドキュメント', 'Headings follow a fixed order'], head: ['導入ガイド', 'どうにゅうがいど', '', 'an install guide'],
        say: 'Here is the install guide of a fictional tool, <b>Kumo CLI</b>. Before reading sentences, look at the shape: numbered headings in a fixed order.',
        v: 'doc', d: { kind: 'README.md', title: 'Kumo CLI 導入ガイド', lines: DC_LINES, keys: DC_KEYS, on: [] } },
      { at: ['# Common headings', '概要 がいよう overview', '前提条件 ぜんていじょうけん prerequisites', '手順 てじゅん steps'], head: ['見出し', 'みだし', '', 'headings'],
        say: 'The headings map straight onto English docs: <b>概要</b> overview, <b>前提条件</b> prerequisites, <b>手順</b> steps.',
        v: 'doc', d: { kind: 'README.md', title: 'Kumo CLI 導入ガイド', lines: DC_LINES, keys: DC_KEYS, on: ['h1', 'h2', 'h3'] } },
      { at: ['設定方法 せっていほうほう how to configure', '注意事項 ちゅういじこう notes and cautions', '参考 さんこう reference, see also'], head: ['よく使う見出し', 'よくつかうみだし', '', 'common headings'],
        say: 'Longer docs add <b>設定方法</b> (how to configure), <b>注意事項</b> (notes and cautions) and <b>参考</b> (see also). 方法 means “method”, so 〜方法 is “how to ~”.',
        v: 'rows', d: { cols: ['heading', 'reading', 'meaning'], ct: ['purple', 'blue', 'green'], w: '1fr 1.2fr 1fr', on: 4, rows: [
          [['概要', ''], ['がいよう', ''], ['overview', '']],
          [['前提条件', ''], ['ぜんていじょうけん', ''], ['prerequisites', '']],
          [['手順', ''], ['てじゅん', ''], ['steps', '']],
          [['設定方法', ''], ['せっていほうほう', ''], ['how to configure', '']],
          [['注意事項', ''], ['ちゅういじこう', ''], ['notes · cautions', '']],
          [['参考', ''], ['さんこう', ''], ['reference · see also', '']]] } },
      { at: ['# Instruction endings', '〜できます = you can (optional)', '〜することを推奨します = we recommend', '〜してください = please do', '〜する必要があります = you must', '〜しないでください = do not'],
        head: ['文末で強さがわかる', 'ぶんまつでつよさがわかる', '', 'the ending shows the strength'],
        say: 'The <b>end</b> of each sentence tells you how strong the instruction is, from “you can” up to “you must” and “do not”.',
        v: 'ladder', d: { on: 3, items: [
          [['設定を変更できます。', 'せっていをへんこうできます', '', 'You can change the settings.'], 'MAY', 'gray'],
          [['最新版を使うことを推奨します。', 'さいしんばんをつかうことをすいしょうします', '', 'We recommend the latest version.'], 'SHOULD', 'blue'],
          [['ターミナルを再起動してください。', 'たーみなるをさいきどうしてください', '', 'Please restart the terminal.'], 'DO', 'green'],
          [['APIキーを設定する必要があります。', 'えーぴーあいきーをせっていするひつようがあります', '', 'You must set an API key.'], 'MUST', 'amber'],
          [['キーを公開しないでください。', 'きーをこうかいしないでください', '', 'Do not make the key public.'], 'DO NOT', 'red']] } },
      { at: ['前提条件 ぜんていじょうけん prerequisites', '以下 = the following (also: or less)'], head: ['前提条件を読む', 'ぜんていじょうけんをよむ', '', 'reading a prerequisite'],
        say: 'Take the prerequisite apart. <b>以上</b> means “or more”: version 20 counts, version 18 does not.',
        v: 'split', d: { src: '2. 前提条件', segs: [['Node.js 20', '', 'Node.js 20', 'blue', 'what'], ['以上', 'いじょう', 'or higher', 'purple', 'limit'], ['が必要です', 'がひつようです', 'is required', 'amber', 'strength']],
          en: 'Requires Node.js 20 or later.' } },
      { at: ['※ = a note mark: read it'], head: ['※の行', 'こめのぎょう', '', 'the ※ line'],
        say: '<b>※</b> (kome) flags a note. This one says admin rights <b>may</b> be needed: 場合があります means “there are cases where”.',
        v: 'split', d: { src: '3. 手順', segs: [['※', 'こめ', 'note', 'red', 'mark'], ['管理者権限が', 'かんりしゃけんげんが', 'admin rights', 'blue', 'what'], ['必要な', 'ひつような', 'needed', 'amber'], ['場合があります', 'ばあいがあります', 'there are cases', 'purple', 'maybe']],
          en: 'Note: you may need administrator rights.' } },
      { at: ['# Watch these', 'あらかじめ = beforehand', '〜の場合 = in the case of'], head: ['見落としやすい言葉', 'みおとしやすいことば', '', 'easy-to-miss words'],
        say: 'Small words change what you do. <b>あらかじめ</b> means do it first; <b>〜の場合</b> limits a sentence to one case.',
        v: 'cards', d: { items: [
          { h: 'beforehand', t: 'amber', s: ['あらかじめ', '', '', 'do this before the step'], n: 'あらかじめ<b>バックアップ</b>してください' },
          { h: 'in the case of', t: 'purple', s: ['〜の場合', 'のばあい', '', 'only when this is true'], n: '<b>Windowsの場合</b>は手順4へ' },
          { h: 'note mark', t: 'red', s: ['※', 'こめ', '', 'read the line after it'], n: '<b>※</b> 有料プランのみ' }] } },
      { at: ['以下 = the following (also: or less)'], head: ['以下の二つの意味', 'いかのふたつのいみ', '', 'two meanings of 以下'],
        say: '<b>以下</b> has two jobs. Before の + a noun it means “the following”; after a number it means “or less”.',
        v: 'cards', d: { cols: 2, items: [
          { h: '以下の + noun = the following', t: 'blue', s: ['以下の手順で設定します。', 'いかのてじゅんでせっていします', '', 'Configure it with the following steps.'] },
          { h: 'number + 以下 = or less', t: 'purple', s: ['ファイル名は64文字以下です。', 'ふぁいるめいはろくじゅうよんもじいかです', '', 'File names are 64 characters or fewer.'] }],
          note: 'A number right before 以下 means a <b>limit</b>, and the number itself is included.' } },
      { at: ['〜してください = please do', '〜する必要があります = you must', 'あらかじめ = beforehand'], head: ['やってみよう', '', '', 'your turn'], wait: 5400,
        say: 'Try it: fill each gap with the word the doc needs, then check as the answer drops in.',
        v: 'gap', d: { items: [
          ['', 'あらかじめ', '設定ファイルをバックアップしてください。', '＿＿せっていふぁいるをばっくあっぷしてください。', 'Back up the config file beforehand.'],
          ['APIキーを設定する', '必要', 'があります。', 'えーぴーあいきーをせっていする＿＿があります。', 'You must set an API key.'],
          ['', '以下', 'のコマンドを実行してください。', '＿＿のこまんどをじっこうしてください。', 'Run the following command.']] } }
    ]
  }));

  /* ======================= 5. Parameter tables ======================= */
  /* the fictional GET /v1/orders parameters: [name, type (jp), required, default, description (jp), description (en)] */
  var PT_MIN = 1, PT_MAX = 100, PT_DEF = 20;
  var PT_P = [
    ['user_id', '文字列', '○', '—', 'ユーザーID', 'user ID'],
    ['limit', '整数', '', String(PT_DEF), '取得件数 (' + PT_MIN + '〜' + PT_MAX + ')', 'how many (' + PT_MIN + '–' + PT_MAX + ')'],
    ['status', '文字列', '', 'all', '絞り込み条件', 'filter'],
    ['include_deleted', '真偽値', '', 'false', '削除済みを含めるか', 'include deleted?']
  ];
  /* test requests: [label, check] -> verdict computed below */
  var ptCheck = function (req) {
    if (!('user_id' in req)) return ['red', '✗ 必須', 'user_id is required (○)'];
    if ('limit' in req && (typeof req.limit !== 'number' || req.limit % 1 || req.limit < PT_MIN || req.limit > PT_MAX)) return ['red', '✗ ' + PT_MIN + '〜' + PT_MAX, 'limit: an integer, ' + PT_MIN + '〜' + PT_MAX];
    if ('include_deleted' in req && typeof req.include_deleted !== 'boolean') return ['red', '✗ 真偽値', 'include_deleted takes true or false'];
    return ['green', '✓ OK', 'limit omitted → default ' + ('limit' in req ? req.limit : PT_DEF)];
  };
  var PT_REQ = [
    ['user_id=u-102', { user_id: 'u-102' }],
    ['user_id=u-102 & limit=150', { user_id: 'u-102', limit: 150 }],
    ['limit=50 (no user_id)', { limit: 50 }],
    ['user_id=u-102 & include_deleted=はい', { user_id: 'u-102', include_deleted: 'はい' }]
  ];
  var PT_RES = PT_REQ.map(function (r) { return ptCheck(r[1]); });
  if (PT_RES.map(function (r) { return r[0]; }).join() !== 'green,red,red,red') fail('tjr-param-tables', 'validation drifted');
  if (PT_P[1][3] !== '20' || PT_P[1][4].indexOf('1〜100') < 0) fail('tjr-param-tables', 'limit row drifted');
  var ptTable = function (on) {
    return { cols: ['項目名', '型', '必須', '既定値', '説明'], ct: ['blue', 'purple', 'red', 'amber', 'green'], w: '1.35fr 0.8fr 0.6fr 0.7fr 1.6fr', on: on,
      rows: PT_P.map(function (p) { return [[p[0], ''], [p[1], ''], [p[2] || '—', ''], [p[3], ''], [p[4], p[5]]]; }) };
  };
  S.push(lesson({
    level: 'mid', key: 'm2', id: 'tjr-param-tables', title: 'Parameter and Config Tables', pillar: 'Specs', file: 'param-tables.md',
    tag: 'API docs and config guides put the facts in a <b>table</b>: field, type, required, default. Read five column words and you can use any Japanese API.',
    moral: 'Read the five column words, then check each value: type, required, range, width',
    code: [
      '# Parameter tables · パラメータ一覧',
      'Columns: 項目名 · 型 · 必須 · 既定値 · 説明',
      '',
      '# Column words',
      '項目名 こうもくめい field name',
      '型 かた type',
      '必須 ひっす required (○ = yes)',
      '任意 にんい optional',
      '既定値 きていち default (also デフォルト)',
      '説明 せつめい description',
      '',
      '# Types',
      '文字列 もじれつ string',
      '数値 すうち number · 整数 せいすう integer',
      '真偽値 しんぎち boolean',
      '配列 はいれつ array · 日時 にちじ date-time',
      '',
      '# Limits in 説明',
      '1〜100 = from 1 to 100',
      '省略時 しょうりゃくじ = when omitted',
      '半角英数字 = ASCII letters and digits',
      '全角 = full-width characters'
    ],
    steps: [
      { at: ['# Parameter tables · パラメータ一覧', 'Columns: 項目名 · 型 · 必須 · 既定値 · 説明'], head: ['パラメータ一覧', 'ぱらめーたいちらん', '', 'parameter list'],
        say: 'The parameter table of a fictional orders API, <code>GET /v1/orders</code>. Five columns hold everything you need to call it.',
        v: 'rows', d: ptTable(-1) },
      { at: ['# Column words', '項目名 こうもくめい field name', '型 かた type', '必須 ひっす required (○ = yes)', '既定値 きていち default (also デフォルト)', '説明 せつめい description'], head: ['列の見出し', 'れつのみだし', '', 'column headings'],
        say: 'The five headings: <b>項目名</b> field name, <b>型</b> type, <b>必須</b> required, <b>既定値</b> default, <b>説明</b> description.',
        v: 'rows', d: { cols: ['heading', 'reading', 'meaning'], ct: ['blue', 'purple', 'green'], w: '1fr 1fr 1.2fr', rows: [
          [['項目名', ''], ['こうもくめい', ''], ['field name', '']],
          [['型', ''], ['かた', ''], ['type', '']],
          [['必須', ''], ['ひっす', ''], ['required (○ = yes)', '']],
          [['既定値', ''], ['きていち', ''], ['default value', '']],
          [['説明', ''], ['せつめい', ''], ['description', '']]] } },
      { at: ['# Types', '文字列 もじれつ string', '数値 すうち number · 整数 せいすう integer', '真偽値 しんぎち boolean', '配列 はいれつ array · 日時 にちじ date-time'], head: ['データ型', 'でーたがた', '', 'data types'],
        say: 'Types have fixed names: <b>文字列</b> string, <b>整数</b> integer, <b>真偽値</b> boolean (true or false), <b>配列</b> array, <b>日時</b> date-time.',
        v: 'cards', d: { cols: 4, items: [
          { h: 'string', t: 'blue', s: ['文字列', 'もじれつ', '', '“u-102”'] },
          { h: 'integer', t: 'purple', s: ['整数', 'せいすう', '', '20'] },
          { h: 'boolean', t: 'green', s: ['真偽値', 'しんぎち', '', 'true · false'] },
          { h: 'array', t: 'amber', s: ['配列', 'はいれつ', '', '[1, 2, 3]'] }],
          note: '真偽 literally means “true or false”; 値 (ち) means “value”.' } },
      { at: ['必須 ひっす required (○ = yes)', '任意 にんい optional', '既定値 きていち default (also デフォルト)'], head: ['必須と任意', 'ひっすとにんい', '', 'required and optional'],
        say: '<b>○</b> in the 必須 column means required: leave it out and you get an error. A blank or <b>任意</b> means optional, and the default is used.',
        v: 'rows', d: ptTable([0, 1]), t: 'red' },
      { at: ['省略時 しょうりゃくじ = when omitted'], head: ['省略時', 'しょうりゃくじ', '', 'when omitted'],
        say: 'Descriptions often say what happens when you <b>leave a value out</b>. 省略 means “omit”, so 省略時 is “when omitted”.',
        v: 'split', d: { src: 'limit · 説明', segs: [['省略時は', 'しょうりゃくじは', 'when omitted', 'amber', 'condition'], ['20件を', 'にじゅっけんを', '20 records', 'blue', 'what'], ['返します', 'かえします', 'returns', 'green', 'action']],
          en: 'If omitted, 20 records are returned.' } },
      { at: ['# Limits in 説明', '1〜100 = from 1 to 100'], head: ['リクエストを確認', 'りくえすとをかくにん', '', 'checking requests'],
        say: 'Now check four requests against the table. The rules are the ○ column, the range <b>1〜100</b> and the type.',
        v: 'check', d: { h: 'GET /v1/orders', items: PT_REQ.map(function (r, k) { return [r[0], PT_RES[k][0], PT_RES[k][1], PT_RES[k][2]]; }) } },
      { at: ['半角英数字 = ASCII letters and digits'], head: ['半角英数字', 'はんかくえいすうじ', '', 'ASCII letters and digits'],
        say: 'Japanese forms care about character <b>width</b>. 半角英数字 means plain ASCII letters and digits.',
        v: 'split', d: { src: 'password · 説明', segs: [['半角', 'はんかく', 'half-width', 'blue', 'width'], ['英数字で', 'えいすうじで', 'letters and digits', 'purple', 'which'], ['8文字', 'はちもじ', '8 characters', 'amber'], ['以上', 'いじょう', 'or more', 'green', 'limit']],
          en: 'At least 8 half-width (ASCII) letters or digits.' } },
      { at: ['全角 = full-width characters'], head: ['全角と半角', 'ぜんかくとはんかく', '', 'full-width and half-width'],
        say: 'Japanese keyboards can type <b>full-width</b> letters such as ＡＢＣ１２３. They look similar but are different characters, so a validator may reject them.',
        v: 'cards', d: { cols: 2, items: [
          { h: '半角 · half-width', t: 'green', big: 'ABC 123', n: 'ASCII: what most APIs expect' },
          { h: '全角 · full-width', t: 'red', big: 'ＡＢＣ １２３', n: 'wide forms: often rejected' }],
          note: 'Error you will meet: <b>全角文字は使用できません</b> = full-width characters cannot be used.' } },
      { at: ['必須 ひっす required (○ = yes)', '型 かた type', '既定値 きていち default (also デフォルト)'], head: ['やってみよう', '', '', 'your turn'], wait: 5400,
        say: 'Try it: name the column word each sentence needs.',
        v: 'gap', d: { items: [
          ['user_id は', '必須', 'です。省略できません。', 'ゆーざーあいでぃーは＿＿です。しょうりゃくできません。', 'user_id is required. It cannot be omitted.'],
          ['limit の', '既定値', 'は20です。', 'りみっとの＿＿はにじゅうです。', 'The default of limit is 20.'],
          ['include_deleted の', '型', 'は真偽値です。', 'いんくるーど・でりーてっどの＿＿はしんぎちです。', 'The type of include_deleted is boolean.']] } }
    ]
  }));

  /* ======================= 6. Logs and status ======================= */
  var LG_TOTAL = 1200, LG_FAIL = 1, LG_OK = LG_TOTAL - LG_FAIL, LG_RETRY_MAX = 3;
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  if (fmt(LG_OK) !== '1,199') fail('tjr-logs', 'count drifted');
  var LG_LINES = [
    ['02:00:00', 'INFO', '夜間集計バッチを開始します'],
    ['02:00:05', 'INFO', '対象件数: ' + fmt(LG_TOTAL) + '件'],
    ['02:14:31', 'WARN', '接続がタイムアウトしました。再試行します (1/' + LG_RETRY_MAX + ')'],
    ['02:14:41', 'INFO', '再接続に成功しました'],
    ['02:31:10', 'ERROR', '注文ID 8812 の処理に失敗しました'],
    ['02:40:02', 'INFO', '処理が完了しました (成功 ' + fmt(LG_OK) + '件 / 失敗 ' + LG_FAIL + '件)']
  ];
  var lgMark = function (k) { return LG_LINES.map(function (l, j) { return [l[0], l[1], l[2], j === k || (Array.isArray(k) && k.indexOf(j) >= 0)]; }); };
  S.push(lesson({
    level: 'mid', key: 'm3', id: 'tjr-logs', title: 'Logs and Status Words', pillar: 'Operations', file: 'logs-status.md',
    tag: 'Batch logs and status pages repeat the same <b>status words</b>: start, done, failed, retry. Learn the pairs and read a Japanese log at a glance.',
    moral: 'Learn the status pairs, scan the level column, and check that the counts add up',
    code: [
      '# Logs and status · ログとステータス',
      'Status words come in pairs',
      '',
      '# Status pairs',
      '開始 かいし start · 終了 しゅうりょう end',
      '成功 せいこう success · 失敗 しっぱい failure',
      '正常 せいじょう normal · 異常 いじょう abnormal',
      '完了 かんりょう done · 処理中 しょりちゅう in progress',
      '有効 ゆうこう enabled · 無効 むこう disabled',
      '',
      '# Log levels',
      '情報 じょうほう INFO',
      '警告 けいこく WARN',
      'エラー · 重大 じゅうだい ERROR · FATAL',
      '',
      '# Batch job words',
      'バッチ処理 = a batch job',
      '再試行 さいしこう = retry (also リトライ)',
      '件数 けんすう = number of records',
      '中断 ちゅうだん = stopped part-way',
      '',
      '# Read a log line',
      'time · level · message · count'
    ],
    steps: [
      { at: ['# Logs and status · ログとステータス', '# Read a log line', 'time · level · message · count'], head: ['夜間バッチのログ', 'やかんばっちのろぐ', '', 'a nightly batch log'],
        say: 'A nightly summary job of a fictional shop. Each line is <b>time · level · message</b>. Read the levels first, then the messages.',
        v: 'log', d: { title: 'batch-2026-11-18.log', lines: lgMark(-1) } },
      { at: ['# Status pairs', '開始 かいし start · 終了 しゅうりょう end', '成功 せいこう success · 失敗 しっぱい failure', '正常 せいじょう normal · 異常 いじょう abnormal', '完了 かんりょう done · 処理中 しょりちゅう in progress', '有効 ゆうこう enabled · 無効 むこう disabled'],
        head: ['状態を表す言葉', 'じょうたいをあらわすことば', '', 'status words'],
        say: 'Status words come in <b>pairs</b>. Learn them together: start and end, success and failure, normal and abnormal, done and in progress.',
        v: 'rows', d: { cols: ['good / start', 'bad / end', 'meaning'], ct: ['green', 'red', 'gray'], w: '1fr 1fr 1.3fr', rows: [
          [['開始', 'かいし'], ['終了', 'しゅうりょう'], ['start · end', '']],
          [['成功', 'せいこう'], ['失敗', 'しっぱい'], ['success · failure', '']],
          [['正常', 'せいじょう'], ['異常', 'いじょう'], ['normal · abnormal', '']],
          [['完了', 'かんりょう'], ['処理中', 'しょりちゅう'], ['done · in progress', '']],
          [['有効', 'ゆうこう'], ['無効', 'むこう'], ['enabled · disabled', '']]] } },
      { at: ['# Log levels', '情報 じょうほう INFO', '警告 けいこく WARN', 'エラー · 重大 じゅうだい ERROR · FATAL'], head: ['ログレベル', 'ろぐれべる', '', 'log levels'],
        say: 'Log levels are often left in English, but dashboards translate them: <b>情報</b> info, <b>警告</b> warning, <b>エラー</b> or <b>重大</b> for errors.',
        v: 'cards', d: { items: [
          { h: 'INFO', t: 'blue', s: ['情報', 'じょうほう', '', 'information'], n: 'normal progress' },
          { h: 'WARN', t: 'amber', s: ['警告', 'けいこく', '', 'warning'], n: 'something odd, still running' },
          { h: 'ERROR · FATAL', t: 'red', s: ['エラー · 重大', 'じゅうだい', '', 'error · critical'], n: 'something failed: act on it' }] } },
      { at: ['再試行 さいしこう = retry (also リトライ)'], head: ['警告の行', 'けいこくのぎょう', '', 'the warning line'],
        say: 'The WARN line: the connection <b>timed out</b>, so the job will <b>retry</b>. (1/3) is the first of three attempts.',
        v: 'split', d: { src: '02:14:31 WARN', segs: [['接続が', 'せつぞくが', 'the connection', 'blue', 'what'], ['タイムアウトしました', '', 'timed out', 'amber', 'happened'],
          ['再試行します', 'さいしこうします', 'will retry', 'green', 'next'], ['(1/3)', '', 'try 1 of 3', 'gray']], en: 'The connection timed out. Retrying (1 of 3).' } },
      { at: ['成功 せいこう success · 失敗 しっぱい failure'], head: ['問題の行を探す', 'もんだいのぎょうをさがす', '', 'finding the lines that matter'],
        say: 'Two lines matter: the retry <b>succeeded</b> (再接続に成功), but one order <b>failed</b>. That ERROR is the one to act on.',
        v: 'log', d: { title: 'batch-2026-11-18.log', lines: lgMark([3, 4]),
          calls: [['再接続に成功', 'green', 'saisetsuzoku ni seikō: reconnected, the warning is resolved'], ['処理に失敗', 'red', 'shori ni shippai: order 8812 failed, look into it']] } },
      { at: ['件数 けんすう = number of records'], head: ['件数を確かめる', 'けんすうをたしかめる', '', 'checking the counts'],
        say: 'Always check that the counts add up: <b>対象 1,200件</b> = 成功 1,199件 + 失敗 1件. 件 is the counter for records.',
        v: 'cards', d: { items: [
          { h: '対象件数 · target', t: 'blue', big: fmt(LG_TOTAL) + '件', n: 'records to process' },
          { h: '成功 · success', t: 'green', big: fmt(LG_OK) + '件', n: 'processed' },
          { h: '失敗 · failure', t: 'red', big: LG_FAIL + '件', n: 'order ID 8812' }],
          note: fmt(LG_OK) + ' + ' + LG_FAIL + ' = <b>' + fmt(LG_TOTAL) + '</b>: nothing was skipped silently.' } },
      { at: ['# Batch job words', 'バッチ処理 = a batch job', '中断 ちゅうだん = stopped part-way'], head: ['バッチの言葉', 'ばっちのことば', '', 'batch job words'],
        say: 'Two more you will see: <b>中断</b> means stopped part-way (not finished), and <b>スキップ</b> means a record was skipped on purpose.',
        v: 'rows', d: { cols: ['word', 'reading', 'meaning'], ct: ['purple', 'blue', 'green'], w: '1fr 1fr 1.3fr', rows: [
          [['バッチ処理', ''], ['ばっちしょり', ''], ['batch job', '']],
          [['再試行', ''], ['さいしこう', ''], ['retry (リトライ)', '']],
          [['中断', ''], ['ちゅうだん', ''], ['stopped part-way', '']],
          [['スキップ', ''], ['すきっぷ', ''], ['skipped on purpose', '']]] } },
      { at: ['正常 せいじょう normal · 異常 いじょう abnormal', '完了 かんりょう done · 処理中 しょりちゅう in progress'], head: ['ステータス画面', 'すてーたすがめん', '', 'a status page'],
        say: 'A status page uses the same words. Scan for <b>異常</b> first: that is where the problem is.',
        v: 'check', d: { h: 'システム状態 · Sorano Cloud', items: [
          ['API サーバー', 'green', '正常', 'normal: nothing to do'],
          ['データベース', 'red', '異常', 'abnormal: investigate now'],
          ['夜間バッチ', 'blue', '処理中', 'in progress: check again later'],
          ['メール通知', 'gray', '無効', 'disabled: turned off on purpose']] } },
      { at: ['開始 かいし start · 終了 しゅうりょう end', '中断 ちゅうだん = stopped part-way', '件数 けんすう = number of records'], head: ['やってみよう', '', '', 'your turn'], wait: 5400,
        say: 'Try it: which status word completes each log line?',
        v: 'gap', d: { items: [
          ['バックアップを', '開始', 'します', 'ばっくあっぷを＿＿します', 'Starting the backup.'],
          ['ディスク容量不足のため、処理を', '中断', 'しました', 'でぃすくようりょうぶそくのため、しょりを＿＿しました', 'Stopped part-way: the disk is full.'],
          ['処理が', '完了', 'しました (500件)', 'しょりが＿＿しました', 'Processing finished (500 records).']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tjr-docs': {
      facts: [['概要 · 前提条件 · 手順', 'overview · prerequisites · steps'], ['〜する必要があります', 'you must ~'], ['〜することを推奨します', 'we recommend ~'],
        ['※ (kome)', 'note mark; read the line after it'], ['以上 · 以下', 'or more · or less (both include the number)']],
      pitfalls: ['Reading 以下の手順 as “less than the steps”: before の + noun, 以下 means “the following”.', 'Skipping the ※ lines: limits, costs and admin rights often hide there.',
        'Treating 推奨 (recommended) as optional fluff: in vendor docs it often marks the only supported setup.'],
      uses: ['Following Japanese vendor docs and READMEs for tools used in Japan.', 'Reviewing a Japanese translation of your own product docs.', 'Writing a short Japanese setup guide with the standard headings.'],
      interview: [{ q: 'What is the difference between 〜してください and 〜する必要があります in a doc?', a: '〜してください is a polite instruction (“please do”); 〜する必要があります states a requirement (“you must”). Skipping the second one breaks the setup.' }]
    },
    'tjr-param-tables': {
      facts: [['項目名 · 型 · 必須 · 既定値 · 説明', 'field · type · required · default · description'], ['文字列 · 整数 · 真偽値 · 配列', 'string · integer · boolean · array'],
        ['○ in 必須', 'required'], ['省略時', 'when omitted'], ['半角 · 全角', 'half-width (ASCII) · full-width characters']],
      pitfalls: ['Sending full-width digits such as １２３ from a Japanese IME: many APIs reject them.', 'Assuming a blank 既定値 means 0 or empty: it can mean “no default, required”. Check 必須.',
        'Misreading 1〜100: 〜 is a range sign here, “from 1 to 100”, both ends included.'],
      uses: ['Calling a Japanese partner API from its spec sheet.', 'Writing validation rules from a Japanese 項目定義書 (field definition sheet).', 'Explaining a 400 error to a Japanese client.'],
      interview: [{ q: 'A request with limit=150 fails against a table that says 取得件数 (1〜100). Why?', a: 'The description limits limit to the range 1 to 100. 150 is out of range, so the API rejects it; send 100 or less and page through the rest.' }]
    },
    'tjr-logs': {
      facts: [['開始 · 終了', 'start · end'], ['成功 · 失敗', 'success · failure'], ['正常 · 異常', 'normal · abnormal'], ['再試行', 'retry'], ['件数 · 件', 'number of records · counter for records']],
      pitfalls: ['Confusing 異常 (いじょう, abnormal) with 以上 (いじょう, or more): same sound, different kanji.', 'Treating a WARN with 再試行 as an outage: check whether the next line says 成功.',
        'Reading 処理が完了しました as “all good”: read the success and failure counts in the same line.'],
      uses: ['On-call for a system run by a Japanese team.', 'Reading a Japanese vendor’s batch report.', 'Writing log messages that Japanese operators can read.'],
      interview: [{ q: 'A status page shows データベース 異常. What does that tell you?', a: '異常 means abnormal: the database has a problem. Start the investigation there; 正常 would mean normal.' }]
    }
  });
})();
