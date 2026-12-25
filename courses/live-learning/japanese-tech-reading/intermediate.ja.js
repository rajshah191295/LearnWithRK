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
    h1: ['概要 gaiyō', 'blue', 'overview：ツールの説明'],
    h2: ['前提条件 zentei jōken', 'amber', 'prerequisites：始める前に確認'],
    h3: ['手順 tejun', 'green', 'steps：順番どおりに行う'],
    ge: ['以上 ijō', 'purple', 'or higher：20 は可、18 は不可'],
    note: ['※ kome', 'red', '注記の印：後ろの行を必ず読む']
  };
  S.push(lesson({
    level: 'mid', key: 'm1', id: 'tjr-docs', title: '技術ドキュメントを読む', pillar: 'ドキュメント', file: 'tech-docs.md',
    tag: '日本語のドキュメントは<b>決まった見出し</b>と、少数の指示の文末を使います。これを覚えれば、日本語のセットアップガイドを読み進められます。',
    moral: 'まず見出しを読み、次に各文を文末で仕分けましょう：できる、推奨、お願い、必須',
    code: [
      '# 日本語のドキュメント',
      '見出しは決まった順番で並ぶ',
      '',
      '# よく使う見出し',
      '概要 がいよう overview',
      '前提条件 ぜんていじょうけん prerequisites',
      '手順 てじゅん steps',
      '設定方法 せっていほうほう how to configure',
      '注意事項 ちゅういじこう notes and cautions',
      '参考 さんこう reference, see also',
      '',
      '# 指示の文末',
      '〜できます = you can (optional)',
      '〜することを推奨します = we recommend',
      '〜してください = please do',
      '〜する必要があります = you must',
      '〜しないでください = do not',
      '',
      '# 要注意の言葉',
      '※ = 注記の印：必ず読む',
      'あらかじめ = beforehand',
      '以下 = the following (also: or less)',
      '〜の場合 = in the case of'
    ],
    steps: [
      { at: ['# 日本語のドキュメント', '見出しは決まった順番で並ぶ'], head: ['導入ガイド', 'どうにゅうがいど', '', 'an install guide'],
        say: '架空のツール <b>Kumo CLI</b> の導入ガイドです。文を読む前に形を見ましょう。番号付きの見出しが決まった順に並んでいます。',
        v: 'doc', d: { kind: 'README.md', title: 'Kumo CLI 導入ガイド', lines: DC_LINES, keys: DC_KEYS, on: [] } },
      { at: ['# よく使う見出し', '概要 がいよう overview', '前提条件 ぜんていじょうけん prerequisites', '手順 てじゅん steps'], head: ['見出し', 'みだし', '', 'headings'],
        say: '見出しは英語のドキュメントにそのまま対応します：<b>概要</b> overview、<b>前提条件</b> prerequisites、<b>手順</b> steps。',
        v: 'doc', d: { kind: 'README.md', title: 'Kumo CLI 導入ガイド', lines: DC_LINES, keys: DC_KEYS, on: ['h1', 'h2', 'h3'] } },
      { at: ['設定方法 せっていほうほう how to configure', '注意事項 ちゅういじこう notes and cautions', '参考 さんこう reference, see also'], head: ['よく使う見出し', 'よくつかうみだし', '', 'common headings'],
        say: '長いドキュメントには <b>設定方法</b> (how to configure)、<b>注意事項</b> (notes and cautions)、<b>参考</b> (see also) も加わります。方法 は「method」なので、〜方法 は「how to ~」です。',
        v: 'rows', d: { cols: ['見出し', '読み', '意味'], ct: ['purple', 'blue', 'green'], w: '1fr 1.2fr 1fr', on: 4, rows: [
          [['概要', ''], ['がいよう', ''], ['overview', '']],
          [['前提条件', ''], ['ぜんていじょうけん', ''], ['prerequisites', '']],
          [['手順', ''], ['てじゅん', ''], ['steps', '']],
          [['設定方法', ''], ['せっていほうほう', ''], ['how to configure', '']],
          [['注意事項', ''], ['ちゅういじこう', ''], ['notes · cautions', '']],
          [['参考', ''], ['さんこう', ''], ['reference · see also', '']]] } },
      { at: ['# 指示の文末', '〜できます = you can (optional)', '〜することを推奨します = we recommend', '〜してください = please do', '〜する必要があります = you must', '〜しないでください = do not'],
        head: ['文末で強さがわかる', 'ぶんまつでつよさがわかる', '', 'the ending shows the strength'],
        say: '各文の<b>文末</b>が指示の強さを表します。「できます」から「必要があります」「しないでください」まで。',
        v: 'ladder', d: { on: 3, items: [
          [['設定を変更できます。', 'せっていをへんこうできます', '', 'You can change the settings.'], 'MAY', 'gray'],
          [['最新版を使うことを推奨します。', 'さいしんばんをつかうことをすいしょうします', '', 'We recommend the latest version.'], 'SHOULD', 'blue'],
          [['ターミナルを再起動してください。', 'たーみなるをさいきどうしてください', '', 'Please restart the terminal.'], 'DO', 'green'],
          [['APIキーを設定する必要があります。', 'えーぴーあいきーをせっていするひつようがあります', '', 'You must set an API key.'], 'MUST', 'amber'],
          [['キーを公開しないでください。', 'きーをこうかいしないでください', '', 'Do not make the key public.'], 'DO NOT', 'red']] } },
      { at: ['前提条件 ぜんていじょうけん prerequisites', '以下 = the following (also: or less)'], head: ['前提条件を読む', 'ぜんていじょうけんをよむ', '', 'reading a prerequisite'],
        say: '前提条件を分解しましょう。<b>以上</b> は「or more」：バージョン20は含まれ、18は含まれません。',
        v: 'split', d: { src: '2. 前提条件', segs: [['Node.js 20', '', 'Node.js 20', 'blue', 'what'], ['以上', 'いじょう', 'or higher', 'purple', 'limit'], ['が必要です', 'がひつようです', 'is required', 'amber', 'strength']],
          en: 'Requires Node.js 20 or later.' } },
      { at: ['※ = 注記の印：必ず読む'], head: ['※の行', 'こめのぎょう', '', 'the ※ line'],
        say: '<b>※</b>（こめ）は注記の印です。この行は管理者権限が必要に<b>なることがある</b>と言っています。場合があります は「there are cases where」です。',
        v: 'split', d: { src: '3. 手順', segs: [['※', 'こめ', 'note', 'red', 'mark'], ['管理者権限が', 'かんりしゃけんげんが', 'admin rights', 'blue', 'what'], ['必要な', 'ひつような', 'needed', 'amber'], ['場合があります', 'ばあいがあります', 'there are cases', 'purple', 'maybe']],
          en: 'Note: you may need administrator rights.' } },
      { at: ['# 要注意の言葉', 'あらかじめ = beforehand', '〜の場合 = in the case of'], head: ['見落としやすい言葉', 'みおとしやすいことば', '', 'easy-to-miss words'],
        say: '小さな言葉で、することが変わります。<b>あらかじめ</b> は先にやること、<b>〜の場合</b> は文を一つのケースに限定します。',
        v: 'cards', d: { items: [
          { h: 'beforehand（事前に）', t: 'amber', s: ['あらかじめ', '', '', 'do this before the step'], n: 'あらかじめ<b>バックアップ</b>してください' },
          { h: 'in the case of（〜のとき）', t: 'purple', s: ['〜の場合', 'のばあい', '', 'only when this is true'], n: '<b>Windowsの場合</b>は手順4へ' },
          { h: '注記の印', t: 'red', s: ['※', 'こめ', '', 'read the line after it'], n: '<b>※</b> 有料プランのみ' }] } },
      { at: ['以下 = the following (also: or less)'], head: ['以下の二つの意味', 'いかのふたつのいみ', '', 'two meanings of 以下'],
        say: '<b>以下</b> には二つの働きがあります。の + 名詞 の前では「the following」、数字の後では「or less」です。',
        v: 'cards', d: { cols: 2, items: [
          { h: '以下の + 名詞 = the following', t: 'blue', s: ['以下の手順で設定します。', 'いかのてじゅんでせっていします', '', 'Configure it with the following steps.'] },
          { h: '数字 + 以下 = or less', t: 'purple', s: ['ファイル名は64文字以下です。', 'ふぁいるめいはろくじゅうよんもじいかです', '', 'File names are 64 characters or fewer.'] }],
          note: '以下 の直前の数字は<b>上限</b>で、その数字自体も含みます。' } },
      { at: ['〜してください = please do', '〜する必要があります = you must', 'あらかじめ = beforehand'], head: ['やってみよう', '', '', 'your turn'], wait: 5400,
        say: 'やってみよう：ドキュメントに必要な言葉で空欄を埋め、答えが入ったら確かめましょう。',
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
    if (!('user_id' in req)) return ['red', '✗ 必須', 'user_id は必須です (○)'];
    if ('limit' in req && (typeof req.limit !== 'number' || req.limit % 1 || req.limit < PT_MIN || req.limit > PT_MAX)) return ['red', '✗ ' + PT_MIN + '〜' + PT_MAX, 'limit：整数 ' + PT_MIN + '〜' + PT_MAX];
    if ('include_deleted' in req && typeof req.include_deleted !== 'boolean') return ['red', '✗ 真偽値', 'include_deleted は true か false'];
    return ['green', '✓ OK', 'limit 省略 → 既定値 ' + ('limit' in req ? req.limit : PT_DEF)];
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
    level: 'mid', key: 'm2', id: 'tjr-param-tables', title: 'パラメータ表と設定表', pillar: '仕様', file: 'param-tables.md',
    tag: 'API ドキュメントや設定ガイドは、事実を<b>表</b>にまとめます：項目、型、必須、既定値。五つの列名が読めれば、日本語の API を使えます。',
    moral: '五つの列名を読み、値ごとに確認しましょう：型、必須、範囲、文字幅',
    code: [
      '# パラメータ一覧',
      '列：項目名 · 型 · 必須 · 既定値 · 説明',
      '',
      '# 列名',
      '項目名 こうもくめい field name',
      '型 かた type',
      '必須 ひっす required (○ = yes)',
      '任意 にんい optional',
      '既定値 きていち default (also デフォルト)',
      '説明 せつめい description',
      '',
      '# 型',
      '文字列 もじれつ string',
      '数値 すうち number · 整数 せいすう integer',
      '真偽値 しんぎち boolean',
      '配列 はいれつ array · 日時 にちじ date-time',
      '',
      '# 説明欄の制限',
      '1〜100 = 1 から 100 まで',
      '省略時 しょうりゃくじ = when omitted',
      '半角英数字 = ASCII letters and digits',
      '全角 = full-width characters'
    ],
    steps: [
      { at: ['# パラメータ一覧', '列：項目名 · 型 · 必須 · 既定値 · 説明'], head: ['パラメータ一覧', 'ぱらめーたいちらん', '', 'parameter list'],
        say: '架空の注文 API <code>GET /v1/orders</code> のパラメータ表です。呼び出しに必要なことは五つの列にすべてあります。',
        v: 'rows', d: ptTable(-1) },
      { at: ['# 列名', '項目名 こうもくめい field name', '型 かた type', '必須 ひっす required (○ = yes)', '既定値 きていち default (also デフォルト)', '説明 せつめい description'], head: ['列の見出し', 'れつのみだし', '', 'column headings'],
        say: '五つの見出し：<b>項目名</b> field name、<b>型</b> type、<b>必須</b> required、<b>既定値</b> default、<b>説明</b> description。',
        v: 'rows', d: { cols: ['見出し', '読み', '意味'], ct: ['blue', 'purple', 'green'], w: '1fr 1fr 1.2fr', rows: [
          [['項目名', ''], ['こうもくめい', ''], ['field name', '']],
          [['型', ''], ['かた', ''], ['type', '']],
          [['必須', ''], ['ひっす', ''], ['required (○ = yes)', '']],
          [['既定値', ''], ['きていち', ''], ['default value', '']],
          [['説明', ''], ['せつめい', ''], ['description', '']]] } },
      { at: ['# 型', '文字列 もじれつ string', '数値 すうち number · 整数 せいすう integer', '真偽値 しんぎち boolean', '配列 はいれつ array · 日時 にちじ date-time'], head: ['データ型', 'でーたがた', '', 'data types'],
        say: '型には決まった名前があります：<b>文字列</b> string、<b>整数</b> integer、<b>真偽値</b> boolean (true / false)、<b>配列</b> array、<b>日時</b> date-time。',
        v: 'cards', d: { cols: 4, items: [
          { h: 'string', t: 'blue', s: ['文字列', 'もじれつ', '', '“u-102”'] },
          { h: 'integer', t: 'purple', s: ['整数', 'せいすう', '', '20'] },
          { h: 'boolean', t: 'green', s: ['真偽値', 'しんぎち', '', 'true · false'] },
          { h: 'array', t: 'amber', s: ['配列', 'はいれつ', '', '[1, 2, 3]'] }],
          note: '真偽 は文字どおり「真か偽か」、値（ち）は「value」です。' } },
      { at: ['必須 ひっす required (○ = yes)', '任意 にんい optional', '既定値 きていち default (also デフォルト)'], head: ['必須と任意', 'ひっすとにんい', '', 'required and optional'],
        say: '必須 の列の <b>○</b> は必須の意味で、省くとエラーになります。空欄や <b>任意</b> は省略可で、既定値が使われます。',
        v: 'rows', d: ptTable([0, 1]), t: 'red' },
      { at: ['省略時 しょうりゃくじ = when omitted'], head: ['省略時', 'しょうりゃくじ', '', '省略したとき'],
        say: '説明欄には、値を<b>省いた</b>ときどうなるかがよく書かれています。省略 は「omit」なので、省略時 は「when omitted」です。',
        v: 'split', d: { src: 'limit · 説明', segs: [['省略時は', 'しょうりゃくじは', '省略したとき', 'amber', 'condition'], ['20件を', 'にじゅっけんを', '20 records', 'blue', 'what'], ['返します', 'かえします', 'returns', 'green', 'action']],
          en: 'If omitted, 20 records are returned.' } },
      { at: ['# 説明欄の制限', '1〜100 = 1 から 100 まで'], head: ['リクエストを確認', 'りくえすとをかくにん', '', 'checking requests'],
        say: '四つのリクエストを表と照らし合わせましょう。ルールは ○ の列、範囲 <b>1〜100</b>、そして型です。',
        v: 'check', d: { h: 'GET /v1/orders', items: PT_REQ.map(function (r, k) { return [r[0], PT_RES[k][0], PT_RES[k][1], PT_RES[k][2]]; }) } },
      { at: ['半角英数字 = ASCII letters and digits'], head: ['半角英数字', 'はんかくえいすうじ', '', 'ASCII letters and digits'],
        say: '日本語のフォームは文字の<b>幅</b>を気にします。半角英数字 はふつうの ASCII の英字と数字です。',
        v: 'split', d: { src: 'password · 説明', segs: [['半角', 'はんかく', 'half-width', 'blue', 'width'], ['英数字で', 'えいすうじで', 'letters and digits', 'purple', 'which'], ['8文字', 'はちもじ', '8 characters', 'amber'], ['以上', 'いじょう', 'or more', 'green', 'limit']],
          en: 'At least 8 half-width (ASCII) letters or digits.' } },
      { at: ['全角 = full-width characters'], head: ['全角と半角', 'ぜんかくとはんかく', '', 'full-width and half-width'],
        say: '日本語のキーボードでは ＡＢＣ１２３ のような<b>全角</b>文字が打てます。見た目は似ていても別の文字なので、入力チェックではじかれることがあります。',
        v: 'cards', d: { cols: 2, items: [
          { h: '半角 · half-width', t: 'green', big: 'ABC 123', n: 'ASCII：多くの API が想定する形' },
          { h: '全角 · full-width', t: 'red', big: 'ＡＢＣ １２３', n: '幅の広い文字：はじかれやすい' }],
          note: 'よく見るエラー：<b>全角文字は使用できません</b> = full-width characters cannot be used。' } },
      { at: ['必須 ひっす required (○ = yes)', '型 かた type', '既定値 きていち default (also デフォルト)'], head: ['やってみよう', '', '', 'your turn'], wait: 5400,
        say: 'やってみよう：それぞれの文に必要な列名を答えましょう。',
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
    level: 'mid', key: 'm3', id: 'tjr-logs', title: 'ログとステータスの言葉', pillar: '運用', file: 'logs-status.md',
    tag: 'バッチのログやステータス画面には、同じ<b>状態の言葉</b>が繰り返し出ます：開始、完了、失敗、再試行。対で覚えれば、日本語のログがひと目で読めます。',
    moral: '状態の言葉を対で覚え、レベルの列を見て、件数が合っているか確かめましょう',
    code: [
      '# ログとステータス',
      '状態の言葉は対になっている',
      '',
      '# 状態の対',
      '開始 かいし start · 終了 しゅうりょう end',
      '成功 せいこう success · 失敗 しっぱい failure',
      '正常 せいじょう normal · 異常 いじょう abnormal',
      '完了 かんりょう done · 処理中 しょりちゅう in progress',
      '有効 ゆうこう enabled · 無効 むこう disabled',
      '',
      '# ログレベル',
      '情報 じょうほう INFO',
      '警告 けいこく WARN',
      'エラー · 重大 じゅうだい ERROR · FATAL',
      '',
      '# バッチの言葉',
      'バッチ処理 = a batch job',
      '再試行 さいしこう = retry (also リトライ)',
      '件数 けんすう = number of records',
      '中断 ちゅうだん = stopped part-way',
      '',
      '# ログの1行を読む',
      '時刻 · レベル · メッセージ · 件数'
    ],
    steps: [
      { at: ['# ログとステータス', '# ログの1行を読む', '時刻 · レベル · メッセージ · 件数'], head: ['夜間バッチのログ', 'やかんばっちのろぐ', '', 'a nightly batch log'],
        say: '架空のショップの夜間集計バッチです。各行は <b>時刻 · レベル · メッセージ</b>。まずレベルを、次にメッセージを読みましょう。',
        v: 'log', d: { title: 'batch-2026-11-18.log', lines: lgMark(-1) } },
      { at: ['# 状態の対', '開始 かいし start · 終了 しゅうりょう end', '成功 せいこう success · 失敗 しっぱい failure', '正常 せいじょう normal · 異常 いじょう abnormal', '完了 かんりょう done · 処理中 しょりちゅう in progress', '有効 ゆうこう enabled · 無効 むこう disabled'],
        head: ['状態を表す言葉', 'じょうたいをあらわすことば', '', 'status words'],
        say: '状態の言葉は<b>対</b>になっています。開始と終了、成功と失敗、正常と異常、完了と処理中をセットで覚えましょう。',
        v: 'rows', d: { cols: ['良い / 開始', '悪い / 終了', '意味'], ct: ['green', 'red', 'gray'], w: '1fr 1fr 1.3fr', rows: [
          [['開始', 'かいし'], ['終了', 'しゅうりょう'], ['start · end', '']],
          [['成功', 'せいこう'], ['失敗', 'しっぱい'], ['success · failure', '']],
          [['正常', 'せいじょう'], ['異常', 'いじょう'], ['normal · abnormal', '']],
          [['完了', 'かんりょう'], ['処理中', 'しょりちゅう'], ['done · in progress', '']],
          [['有効', 'ゆうこう'], ['無効', 'むこう'], ['enabled · disabled', '']]] } },
      { at: ['# ログレベル', '情報 じょうほう INFO', '警告 けいこく WARN', 'エラー · 重大 じゅうだい ERROR · FATAL'], head: ['ログレベル', 'ろぐれべる', '', 'log levels'],
        say: 'ログレベルは英語のままのことが多いですが、ダッシュボードでは訳されます：<b>情報</b> info、<b>警告</b> warning、エラーには <b>エラー</b> や <b>重大</b>。',
        v: 'cards', d: { items: [
          { h: 'INFO', t: 'blue', s: ['情報', 'じょうほう', '', 'information'], n: '通常の進行' },
          { h: 'WARN', t: 'amber', s: ['警告', 'けいこく', '', 'warning'], n: '何か変だが動いている' },
          { h: 'ERROR · FATAL', t: 'red', s: ['エラー · 重大', 'じゅうだい', '', 'error · critical'], n: '何かが失敗：対応が必要' }] } },
      { at: ['再試行 さいしこう = retry (also リトライ)'], head: ['警告の行', 'けいこくのぎょう', '', 'the warning line'],
        say: 'WARN の行：接続が<b>タイムアウト</b>したので、ジョブは<b>再試行</b>します。(1/3) は3回中1回目の試行です。',
        v: 'split', d: { src: '02:14:31 WARN', segs: [['接続が', 'せつぞくが', 'the connection', 'blue', 'what'], ['タイムアウトしました', '', 'タイムアウト', 'amber', 'happened'],
          ['再試行します', 'さいしこうします', 'will retry', 'green', 'next'], ['(1/3)', '', 'try 1 of 3', 'gray']], en: 'The connection timed out. Retrying (1 of 3).' } },
      { at: ['成功 せいこう success · 失敗 しっぱい failure'], head: ['問題の行を探す', 'もんだいのぎょうをさがす', '', 'finding the lines that matter'],
        say: '大事なのは2行：再試行は<b>成功</b>しましたが（再接続に成功）、注文が1件<b>失敗</b>しています。対応すべきはその ERROR です。',
        v: 'log', d: { title: 'batch-2026-11-18.log', lines: lgMark([3, 4]),
          calls: [['再接続に成功', 'green', 'saisetsuzoku ni seikō：再接続でき、警告は解消'], ['処理に失敗', 'red', 'shori ni shippai：注文 8812 が失敗、調査する']] } },
      { at: ['件数 けんすう = number of records'], head: ['件数を確かめる', 'けんすうをたしかめる', '', 'checking the counts'],
        say: '件数が合うか必ず確かめましょう：<b>対象 1,200件</b> = 成功 1,199件 + 失敗 1件。件 はレコードを数える言葉です。',
        v: 'cards', d: { items: [
          { h: '対象件数 · target', t: 'blue', big: fmt(LG_TOTAL) + '件', n: '処理対象のレコード' },
          { h: '成功 · success', t: 'green', big: fmt(LG_OK) + '件', n: '処理済み' },
          { h: '失敗 · failure', t: 'red', big: LG_FAIL + '件', n: '注文ID 8812' }],
          note: fmt(LG_OK) + ' + ' + LG_FAIL + ' = <b>' + fmt(LG_TOTAL) + '</b>：黙って飛ばされたものはありません。' } },
      { at: ['# バッチの言葉', 'バッチ処理 = a batch job', '中断 ちゅうだん = stopped part-way'], head: ['バッチの言葉', 'ばっちのことば', '', 'batch job words'],
        say: 'ほかにもよく見る二つ：<b>中断</b> は途中で止まった（終わっていない）、<b>スキップ</b> はレコードを意図的に飛ばしたという意味です。',
        v: 'rows', d: { cols: ['言葉', '読み', '意味'], ct: ['purple', 'blue', 'green'], w: '1fr 1fr 1.3fr', rows: [
          [['バッチ処理', ''], ['ばっちしょり', ''], ['batch job', '']],
          [['再試行', ''], ['さいしこう', ''], ['retry (リトライ)', '']],
          [['中断', ''], ['ちゅうだん', ''], ['stopped part-way', '']],
          [['スキップ', ''], ['すきっぷ', ''], ['skipped on purpose', '']]] } },
      { at: ['正常 せいじょう normal · 異常 いじょう abnormal', '完了 かんりょう done · 処理中 しょりちゅう in progress'], head: ['ステータス画面', 'すてーたすがめん', '', 'a status page'],
        say: 'ステータス画面も同じ言葉を使います。まず <b>異常</b> を探しましょう。そこに問題があります。',
        v: 'check', d: { h: 'システム状態 · Sorano Cloud', items: [
          ['API サーバー', 'green', '正常', '正常：対応不要'],
          ['データベース', 'red', '異常', '異常：すぐ調査'],
          ['夜間バッチ', 'blue', '処理中', '処理中：あとで再確認'],
          ['メール通知', 'gray', '無効', '無効：意図的にオフ']] } },
      { at: ['開始 かいし start · 終了 しゅうりょう end', '中断 ちゅうだん = stopped part-way', '件数 けんすう = number of records'], head: ['やってみよう', '', '', 'your turn'], wait: 5400,
        say: 'やってみよう：それぞれのログ行を完成させる状態の言葉は？',
        v: 'gap', d: { items: [
          ['バックアップを', '開始', 'します', 'ばっくあっぷを＿＿します', 'Starting the backup.'],
          ['ディスク容量不足のため、処理を', '中断', 'しました', 'でぃすくようりょうぶそくのため、しょりを＿＿しました', 'Stopped part-way: the disk is full.'],
          ['処理が', '完了', 'しました (500件)', 'しょりが＿＿しました', 'Processing finished (500 records).']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tjr-docs': {
      facts: [['概要 · 前提条件 · 手順', '概要 · 前提条件 · 手順 = overview · prerequisites · steps'], ['〜する必要があります', '〜しなければならない (you must)'], ['〜することを推奨します', '〜を勧める (we recommend)'],
        ['※ (kome)', '注記の印。後ろの行を読む'], ['以上 · 以下', '以上 · 以下（どちらもその数を含む）']],
      pitfalls: ['以下の手順 を「手順より少ない」と読むこと。の + 名詞 の前の 以下 は「次の」という意味です。', '※ の行を飛ばすこと。制限、費用、管理者権限の話はよくそこに隠れています。',
        '推奨 をただの飾りと考えること。ベンダーのドキュメントでは、唯一サポートされる構成を示すことがよくあります。'],
      uses: ['日本で使われるツールの、日本語のベンダードキュメントや README を読み進める。', '自社製品ドキュメントの日本語訳をレビューする。', '標準的な見出しで、短い日本語のセットアップガイドを書く。'],
      interview: [{ q: 'ドキュメントの 〜してください と 〜する必要があります の違いは何ですか？', a: '〜してください は丁寧な指示（please do）、〜する必要があります は必須条件（you must）です。後者を飛ばすとセットアップが壊れます。' }]
    },
    'tjr-param-tables': {
      facts: [['項目名 · 型 · 必須 · 既定値 · 説明', '項目名 · 型 · 必須 · 既定値 · 説明 = field · type · required · default · description'], ['文字列 · 整数 · 真偽値 · 配列', '文字列 · 整数 · 真偽値 · 配列 = string · integer · boolean · array'],
        ['○ in 必須', '必須'], ['省略時', '省略したとき'], ['半角 · 全角', '半角 (ASCII) · 全角文字']],
      pitfalls: ['日本語 IME から １２３ のような全角数字を送ること。多くの API がはじきます。', '既定値 が空欄なら 0 や空だと思うこと。「既定値なし、必須」の意味のこともあります。必須 を確認しましょう。',
        '1〜100 を読み違えること。ここの 〜 は範囲の記号で「1 から 100 まで」、両端を含みます。'],
      uses: ['仕様書を見ながら日本のパートナー企業の API を呼ぶ。', '日本語の 項目定義書 から入力チェックのルールを作る。', '日本の顧客に 400 エラーを説明する。'],
      interview: [{ q: '表に 取得件数 (1〜100) とあるとき、limit=150 のリクエストが失敗します。なぜですか？', a: '説明欄で limit は 1〜100 に制限されています。150 は範囲外なので API がはじきます。100 以下で送り、残りはページ送りで取得します。' }]
    },
    'tjr-logs': {
      facts: [['開始 · 終了', 'start · end'], ['成功 · 失敗', 'success · failure'], ['正常 · 異常', 'normal · abnormal'], ['再試行', 'retry'], ['件数 · 件', 'レコード数 · レコードの数え方']],
      pitfalls: ['異常（いじょう、abnormal）と 以上（いじょう、or more）を混同すること。同じ音で漢字が違います。', '再試行 の WARN を障害だと思うこと。次の行に 成功 とあるか確かめましょう。',
        '処理が完了しました を「全部うまくいった」と読むこと。同じ行の成功件数と失敗件数を読みましょう。'],
      uses: ['日本のチームが運用するシステムのオンコール。', '日本のベンダーのバッチレポートを読む。', '日本の運用担当者が読めるログメッセージを書く。'],
      interview: [{ q: 'ステータス画面に データベース 異常 と出ています。何がわかりますか？', a: '異常 は abnormal、つまりデータベースに問題があります。そこから調査を始めます。正常 なら normal の意味です。' }]
    }
  });
})();
