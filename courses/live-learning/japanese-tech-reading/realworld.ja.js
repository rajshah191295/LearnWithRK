/* Japanese Through Tech track: Real-world lessons (level 'pro'): an incident report for a Japanese client,
 * a requirements document with an SLA, release notes and a maintenance notice.
 * Uses the stage engine window.TJR from core.js. Every report, spec and notice is original, written for this
 * track; companies, services, dates and figures are fictional. Times are JST (UTC+9, no daylight saving).
 * CSS: realworld.css (every class and id starts with tjr-). */
(function () {
  'use strict';
  var T = window.TJR, lesson = T.lesson, fail = T.fail;
  var S = [];
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var hm = function (min) { return Math.floor(min / 60) + ':' + pad(min % 60); };        /* minutes after midnight -> h:mm */
  var utc = function (min) { return hm(((min - 9 * 60) % 1440 + 1440) % 1440); };       /* JST minutes -> UTC h:mm */

  /* ======================= 10. Incident report ======================= */
  /* timeline in minutes after midnight, JST */
  var IN_T = { start: 10 * 60 + 12, detect: 10 * 60 + 25, cause: 10 * 60 + 58, temp: 11 * 60 + 20, end: 11 * 60 + 47 };
  var IN_DUR = IN_T.end - IN_T.start;
  if (IN_DUR !== 95 || hm(IN_T.start) !== '10:12' || hm(IN_T.end) !== '11:47') fail('tjr-incident-report', 'timeline drifted');
  if (utc(IN_T.start) !== '1:12' || utc(IN_T.end) !== '2:47') fail('tjr-incident-report', 'UTC drifted');
  var IN_FROM = 10 * 60, IN_SPAN = 120;
  var pct = function (m) { return Math.round((m - IN_FROM) / IN_SPAN * 1000) / 10; };
  var IN_LINES = [
    [['件名：予約サイトへのアクセス障害について']],
    [['発生日時', 'a'], ['：2026年11月18日 ' + hm(IN_T.start)]],
    [['復旧日時', 'b'], ['：2026年11月18日 ' + hm(IN_T.end)]],
    [['影響範囲', 'c'], ['：予約サイトの全ユーザー']],
    [['原因', 'd'], ['：SSL証明書の有効期限切れ']],
    [['暫定対応', 'e'], ['：証明書を手動で更新']],
    [['恒久対策', 'f'], ['：自動更新と期限アラートを導入']]
  ];
  var IN_KEYS = {
    a: ['発生日時 hassei nichiji', 'red', 'when it started：始まった時刻'],
    b: ['復旧日時 fukkyū nichiji', 'green', 'when service came back：復旧した時刻'],
    c: ['影響範囲 eikyō han’i', 'amber', 'who or what was affected：影響を受けた人や範囲'],
    d: ['原因 gen’in', 'purple', 'the cause：原因'],
    e: ['暫定対応 zantei taiō', 'blue', 'the quick, temporary fix：すぐ行った一時的な対応'],
    f: ['恒久対策 kōkyū taisaku', 'green', 'the lasting fix：根本的な対策']
  };
  var inDoc = function (on) { return { kind: '障害報告書 · 株式会社ミナモ', title: '予約サイト アクセス障害のご報告', lines: IN_LINES, keys: IN_KEYS, on: on }; };
  S.push(lesson({
    level: 'pro', key: 'p1', id: 'tjr-incident-report', title: '障害報告書を読む', pillar: '障害対応', file: 'incident-report.md',
    tag: '日本の顧客は障害報告書を<b>決まった構成</b>で求めます：いつ、影響、原因、暫定対応、恒久対策。一つ読んで、数字を確かめましょう。',
    moral: '決まった項目を読み、時刻を確かめ、本物の再発防止策があるか見ましょう',
    code: [
      '# 障害報告書',
      '日本の顧客は決まった構成を求める',
      '',
      '# 項目',
      '発生日時 はっせいにちじ = when it started',
      '復旧日時 ふっきゅうにちじ = when it was restored',
      '影響範囲 えいきょうはんい = who was affected',
      '原因 げんいん = cause',
      '暫定対応 ざんていたいおう = temporary fix',
      '恒久対策 こうきゅうたいさく = lasting fix',
      '再発防止策 さいはつぼうしさく = prevention',
      '',
      '# 定型表現',
      '〜が判明しました = it became clear that',
      '〜を実施しました = we carried out',
      'ご迷惑をおかけし、申し訳ございません = we apologise for the trouble',
      '',
      '# 数字を確かめる',
      '所要時間 = 復旧日時 − 発生日時',
      '時刻は JST (UTC+9)'
    ],
    steps: [
      { at: ['# 障害報告書', '日本の顧客は決まった構成を求める'], head: ['障害報告書', 'しょうがいほうこくしょ', '', 'an incident report'],
        say: '架空の会社ミナモの予約サイトが1時間以上止まりました。これが顧客に送る報告書です。いつも<b>同じ項目</b>があります。',
        v: 'doc', d: inDoc([]) },
      { at: ['# 項目', '発生日時 はっせいにちじ = when it started', '復旧日時 ふっきゅうにちじ = when it was restored', '影響範囲 えいきょうはんい = who was affected', '原因 げんいん = cause'], head: ['項目を読む', 'こうもくをよむ', '', 'reading the sections'],
        say: 'まず事実：<b>発生日時</b>（開始）、<b>復旧日時</b>（復旧）、<b>影響範囲</b>（影響）、<b>原因</b>。',
        v: 'doc', d: inDoc(['a', 'b', 'c', 'd']) },
      { at: ['# 数字を確かめる', '所要時間 = 復旧日時 − 発生日時'], head: ['時系列', 'じけいれつ', '', 'the timeline'],
        say: '時系列を組み立てて数字を確かめましょう：10:12 から 11:47 までは <b>' + IN_DUR + ' 分</b>。検知まで13分かかった点に注意。顧客は理由を聞くはずです。',
        v: 'time', d: { ticks: [[0, '10:00'], [25, '10:30'], [50, '11:00'], [75, '11:30'], [100, '12:00']],
          bars: [[pct(IN_T.start), pct(IN_T.end), 'red', '停止 ' + IN_DUR + '分']],
          dots: [[pct(IN_T.start), 'red', '発生 ' + hm(IN_T.start)], [pct(IN_T.detect), 'amber', '検知 ' + hm(IN_T.detect)], [pct(IN_T.cause), 'purple', '原因特定 ' + hm(IN_T.cause)],
            [pct(IN_T.temp), 'blue', '暫定対応 ' + hm(IN_T.temp)], [pct(IN_T.end), 'green', '復旧 ' + hm(IN_T.end)]],
          note: '検知 = 気づいた · 原因特定 = 原因がわかった · 復旧 = 元に戻った' } },
      { at: ['原因 げんいん = cause', '〜が判明しました = it became clear that'], head: ['原因の文', 'げんいんのぶん', '', 'the cause sentence'],
        say: '本文では、原因は <b>〜が判明しました</b> と書かれます。SSL証明書の有効期限が切れていました。',
        v: 'split', d: { src: '原因', segs: [['SSL証明書の', 'えすえすえるしょうめいしょの', 'the SSL certificate’s', 'blue', 'what'], ['有効期限切れが', 'ゆうこうきげんぎれが', 'expiry', 'red', 'problem'],
          ['原因であることが', 'げんいんであることが', 'being the cause', 'purple'], ['判明しました', 'はんめいしました', 'became clear', 'amber', 'finding']], en: 'It became clear that the cause was an expired SSL certificate.' } },
      { at: ['暫定対応 ざんていたいおう = temporary fix', '恒久対策 こうきゅうたいさく = lasting fix', '再発防止策 さいはつぼうしさく = prevention'], head: ['暫定と恒久', 'ざんていとこうきゅう', '', 'temporary and lasting'],
        say: '日本の報告書は対応を必ず二つに分けます：<b>暫定対応</b> でその日のうちにサイトを戻し、<b>恒久対策</b> で再発を防ぎます。',
        v: 'flow', d: { fh: '暫定対応 · temporary', from: ['証明書を手動で更新', 'しょうめいしょをしゅどうでこうしん', '', 'renewed the certificate by hand'], via: ['その後', '再発させないために'],
          th: '恒久対策 · lasting', to: ['自動更新と期限アラート', 'じどうこうしんときげんあらーと', '', 'auto-renewal and expiry alerts'], t: 'green',
          chips: ['再発防止策 = prevention plan', '〜を実施しました = we carried out'] } },
      { at: ['ご迷惑をおかけし、申し訳ございません = we apologise for the trouble'], head: ['お詫びの文', 'おわびのぶん', '', 'the apology'],
        say: '日本の顧客への報告書は、冒頭か末尾に正式な<b>お詫び</b>を入れます。どちらに非があっても、入れるのが当然とされます。',
        v: 'split', d: { segs: [['ご迷惑を', 'ごめいわくを', 'trouble', 'amber'], ['おかけし、', '', 'having caused', 'amber'], ['誠に', 'まことに', 'sincerely', 'purple'], ['申し訳ございません', 'もうしわけございません', 'we apologise', 'red', 'apology']],
          en: 'We sincerely apologise for the trouble we caused.' } },
      { at: ['時刻は JST (UTC+9)'], head: ['時刻の変換', 'じこくのへんかん', '', 'converting the times'],
        say: '日本の報告書の時刻は <b>JST</b>（UTC+9、夏時間なし）です。海外のチーム向けには9時間引きます。',
        v: 'rows', d: { cols: ['出来事', 'JST', 'UTC'], ct: ['purple', 'red', 'blue'], w: '1.3fr 1fr 1fr', rows: [
          [['発生', 'started'], [hm(IN_T.start), ''], [utc(IN_T.start), '']],
          [['検知', 'detected'], [hm(IN_T.detect), ''], [utc(IN_T.detect), '']],
          [['復旧', 'restored'], [hm(IN_T.end), ''], [utc(IN_T.end), '']]],
          note: 'ここでは同じ日ですが、JST の 9:00 より前の時刻は UTC では<b>前日</b>になります。' } },
      { at: ['再発防止策 さいはつぼうしさく = prevention', '影響範囲 えいきょうはんい = who was affected'], head: ['報告書のチェック', 'ほうこくしょのちぇっく', '', 'reviewing the report'],
        say: '顧客に送る前に、顧客の目でレビューしましょう。抜けが二つあります：影響に数字がなく、再発防止策に担当者と期限がありません。',
        v: 'check', d: { items: [
          ['所要時間 ' + IN_DUR + '分が時刻と一致', 'green', '✓ OK', '10:12 → 11:47 で合っている'],
          ['暫定対応と恒久対策が分かれている', 'green', '✓ OK', '両方の対応が書かれている'],
          ['影響範囲：「全ユーザー」のみ', 'amber', '△ あいまい', '数字を足す：予約は何件失敗した？'],
          ['再発防止策に担当と期限がない', 'red', '✗ 不足', '担当者と期限を書く']] } }
    ]
  }));

  /* ======================= 11. Requirements and SLA ======================= */
  var MONTH_MIN = 30 * 24 * 60;
  var downMin = function (p) { return Math.round(MONTH_MIN * (100 - p) / 100 * 100) / 100; };
  var SLA = [99, 99.5, 99.9, 99.99];
  var SLA_DOWN = SLA.map(downMin);
  if (SLA_DOWN.join() !== '432,216,43.2,4.32') fail('tjr-requirements', 'uptime math drifted');
  var RQ_LINES = [
    [['可用性', 'a'], ['：稼働率'], ['99.9%以上', 'n1'], ['('], ['計画停止を除く', 'ex'], [')']],
    [['性能', 'b'], ['：通常時の応答時間は'], ['3秒以内', 'n2'], ['とする']],
    [['同時接続数', 'c'], ['：500ユーザー']],
    [['保守', 'd'], ['：平日9:00〜18:00 (JST)']]
  ];
  var RQ_KEYS = {
    a: ['可用性 kayōsei', 'blue', 'availability'],
    b: ['性能 seinō', 'purple', 'performance'],
    c: ['同時接続数 dōji setsuzokusū', 'amber', 'concurrent users'],
    d: ['保守 hoshu', 'gray', 'support hours'],
    n1: ['99.9%以上', 'green', '稼働率 99.9% 以上'],
    n2: ['3秒以内 ibyō inai', 'green', '3秒以内'],
    ex: ['計画停止を除く', 'red', '計画停止は数えない']
  };
  var rqDoc = function (on) { return { kind: '要件定義書 · 非機能要件', title: '4. 非機能要件 (抜粋)', lines: RQ_LINES, keys: RQ_KEYS, on: on }; };
  var RQ_PHASES = [['要件定義', 'ようけんていぎ', 'requirements', 'purple'], ['基本設計', 'きほんせっけい', 'basic design', 'blue'], ['詳細設計', 'しょうさいせっけい', 'detailed design', 'blue'],
    ['製造', 'せいぞう', 'build', 'green'], ['テスト', '', 'testing', 'amber'], ['検収', 'けんしゅう', 'acceptance', 'red']];
  S.push(lesson({
    level: 'pro', key: 'p2', id: 'tjr-requirements', title: '要件定義書と SLA', pillar: 'プロジェクト', file: 'requirements-sla.md',
    tag: '日本のシステム開発は<b>要件定義書</b>と決まった工程で進みます。非機能要件を読み、稼働率の計算は自分でしましょう。',
    moral: '工程を知り、非機能要件をよく読み、% は分に直し、あいまいな言葉は質問しましょう',
    code: [
      '# 要件定義書',
      '日本の SI 案件は決まった工程で進む',
      '',
      '# 工程',
      '要件定義 = requirements',
      '基本設計 = basic (external) design',
      '詳細設計 = detailed (internal) design',
      '製造 = build · テスト = testing',
      '検収 けんしゅう = client acceptance',
      '',
      '# テストの段階（V字モデル）',
      '詳細設計 ↔ 単体テスト unit test',
      '基本設計 ↔ 結合テスト integration test',
      '要件定義 ↔ 総合テスト system test',
      '',
      '# 要件の種類',
      '機能要件 きのうようけん = functional',
      '非機能要件 ひきのうようけん = non-functional',
      '可用性 · 性能 · 保守 = availability · performance · support',
      '稼働率 かどうりつ = uptime rate',
      '',
      '# 確かめる数字',
      '30日の 99.9% = 停止 43.2 分',
      '計画停止を除く = planned downtime excluded',
      '「通常時」? = 何を「通常」とするか質問する'
    ],
    steps: [
      { at: ['# 要件定義書', '日本の SI 案件は決まった工程で進む', '# 工程'], head: ['開発の工程', 'かいはつのこうてい', '', 'project phases'],
        say: '日本のシステム開発の多くは、SIer（エスアイヤー）が手がけ、ウォーターフォール型の<b>決まった工程</b>で進み、顧客の 検収 で終わります。',
        v: 'chain', d: { items: RQ_PHASES, on: 0, sub: '各工程は、顧客がレビューして承認する<b>ドキュメント</b>で締めくくられます。' } },
      { at: ['要件定義 = requirements', '基本設計 = basic (external) design', '詳細設計 = detailed (internal) design', '製造 = build · テスト = testing', '検収 けんしゅう = client acceptance'], head: ['工程と成果物', 'こうていとせいかぶつ', '', 'phases and deliverables'],
        say: '<b>基本設計</b> はユーザーに見える部分（画面、帳票）、<b>詳細設計</b> は内部の仕組みです。<b>検収</b> は正式な受け入れで、ふつうこれで支払いが発生します。',
        v: 'rows', d: { cols: ['工程', '意味', 'ドキュメント'], ct: ['purple', 'green', 'blue'], w: '1fr 1.2fr 1.2fr', rows: [
          [['要件定義', 'ようけんていぎ'], ['what to build', ''], ['要件定義書', 'requirements doc']],
          [['基本設計', 'きほんせっけい'], ['what users see', ''], ['基本設計書', 'basic design doc']],
          [['詳細設計', 'しょうさいせっけい'], ['how it works inside', ''], ['詳細設計書', 'detailed design doc']],
          [['検収', 'けんしゅう'], ['client acceptance', ''], ['検収書', 'acceptance form']]] } },
      { at: ['# テストの段階（V字モデル）', '詳細設計 ↔ 単体テスト unit test', '基本設計 ↔ 結合テスト integration test', '要件定義 ↔ 総合テスト system test'], head: ['V字モデル', 'ぶいじもでる', '', 'the V-model'],
        say: '設計の各段階に対応するテストの段階があります：<b>単体</b>、<b>結合</b>、<b>総合</b>。チームによって呼び方が少し違うので、そのプロジェクトの一覧を確認しましょう。',
        v: 'rows', d: { cols: ['設計', '↔', 'テスト'], ct: ['blue', 'gray', 'amber'], w: '1.2fr 50px 1.4fr', rows: [
          [['要件定義', 'requirements'], '↔', ['総合テスト', 'system test']],
          [['基本設計', 'basic design'], '↔', ['結合テスト', 'integration test']],
          [['詳細設計', 'detailed design'], '↔', ['単体テスト', 'unit test']]] } },
      { at: ['# 要件の種類', '機能要件 きのうようけん = functional', '非機能要件 ひきのうようけん = non-functional'], head: ['機能と非機能', 'きのうとひきのう', '', 'functional and non-functional'],
        say: '<b>機能要件</b> はシステムが何をするか、<b>非機能要件</b> はどれだけうまく動くか（速さ、稼働率、セキュリティ、保守）です。もめごとはたいてい後者から始まります。',
        v: 'cards', d: { cols: 2, items: [
          { h: '機能要件 · functional', t: 'blue', s: ['予約をキャンセルできること', 'よやくをきゃんせるできること', '', 'users can cancel a booking'] },
          { h: '非機能要件 · non-functional', t: 'purple', s: ['応答時間は3秒以内', 'おうとうじかんはさんびょういない', '', 'response within 3 seconds'] }] } },
      { at: ['可用性 · 性能 · 保守 = availability · performance · support', '稼働率 かどうりつ = uptime rate'], head: ['非機能要件を読む', 'ひきのうようけんをよむ', '', 'reading the non-functional part'],
        say: '架空の仕様書の抜粋です。数字と例外に印を付けましょう：<b>99.9%以上</b>、<b>3秒以内</b>、<b>計画停止を除く</b>。',
        v: 'doc', d: rqDoc(['n1', 'n2', 'ex']) },
      { at: ['# 確かめる数字', '30日の 99.9% = 停止 43.2 分'], head: ['稼働率を分に直す', 'かどうりつをふんになおす', '', 'turning % into minutes'],
        say: 'パーセントはすべて分に直しましょう。30日の月なら、99.9% で許される停止はわずか <b>43.2 分</b>。9 をもう一つ足すと約4分です。',
        v: 'rows', d: { cols: ['稼働率 · uptime', '30日あたりの停止', '感覚では'], ct: ['blue', 'red', 'gray'], w: '1fr 1.2fr 1.3fr', on: 2,
          rows: SLA.map(function (p, k) { return [[p + '%', ''], [SLA_DOWN[k] + ' min', ''], [k === 0 ? '7.2 時間：最悪の1日' : k === 1 ? '3.6 h' : k === 2 ? '短い障害1回分' : 'ほぼゼロ', '']]; }) } },
      { at: ['計画停止を除く = planned downtime excluded'], head: ['除外条件', 'じょがいじょうけん', '', 'the exclusion'],
        say: 'かっこの中が重要です：<b>計画停止を除く</b>、つまり計画メンテナンスは 99.9% に数えません。これがなければ、毎月の更新で枠を使い切ってしまいます。',
        v: 'split', d: { src: '可用性', segs: [['稼働率', 'かどうりつ', 'uptime', 'blue', 'what'], ['99.9%以上', 'きゅうじゅうきゅうてんきゅうぱーせんといじょう', '99.9% or more', 'green', 'target'], ['計画停止を', 'けいかくていしを', 'planned downtime', 'amber'], ['除く', 'のぞく', 'excluding', 'red', 'exception']],
          en: 'Uptime of at least 99.9%, excluding planned downtime.' } },
      { at: ['「通常時」? = 何を「通常」とするか質問する'], head: ['確認事項', 'かくにんじこう', '', 'questions to ask'],
        say: 'あいまいな言葉は 検収 でもめごとになります。顧客への質問を早めに日本語の<b>確認事項</b>一覧にまとめましょう。',
        v: 'check', d: { items: [
          ['「通常時」とは何ユーザーまでですか。', 'amber', 'normal = ?', '何ユーザーまでが通常？'],
          ['応答時間はどこからどこまでですか。', 'amber', 'どう計測する？', 'サーバーだけか、画面表示までか？'],
          ['計画停止は月何時間までですか。', 'red', '上限なし', '計画停止に上限を設ける'],
          ['保守時間外の障害対応は？', 'purple', '時間外', '夜間や週末は誰が対応する？']] } }
    ]
  }));

  /* ======================= 12. Release notes and maintenance notices ======================= */
  var RL_N = 3200, RL_OLD = 1000, RL_NEW = 500;
  var calls = function (limit) { return Math.ceil(RL_N / limit); };
  if (calls(RL_OLD) !== 4 || calls(RL_NEW) !== 7) fail('tjr-release-notices', 'paging drifted');
  /* maintenance window: Sunday 27 Dec 2026, 1:00-5:00 JST */
  var MT_Y = 2026, MT_M = 12, MT_D = 27, MT_S = 1 * 60, MT_E = 5 * 60;
  if (new Date(Date.UTC(MT_Y, MT_M - 1, MT_D)).getUTCDay() !== 0) fail('tjr-release-notices', '27 Dec 2026 must be a Sunday');
  var mtUtc = function (min) { var d = new Date(Date.UTC(MT_Y, MT_M - 1, MT_D, 0, min - 9 * 60)); return (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + ' ' + d.getUTCHours() + ':' + pad(d.getUTCMinutes()); };
  if (mtUtc(MT_S) !== '12/26 16:00' || mtUtc(MT_E) !== '12/26 20:00') fail('tjr-release-notices', 'UTC conversion drifted');
  var RN_LINES = [
    [['【新機能】', 'a'], ['請求書のPDF出力に対応しました']],
    [['【改善】', 'b'], ['検索の表示速度を改善しました']],
    [['【不具合修正】', 'c'], ['一部の環境でログインできない問題を修正しました']],
    [['【仕様変更】', 'd'], ['1回あたりの取得上限を1,000件から500件に変更しました']],
    [['【非推奨】', 'e'], ['旧API (v1) は2027年3月末で'], ['廃止', 'f'], ['予定です']]
  ];
  var RN_KEYS = {
    a: ['新機能 shinkinō', 'green', 'new feature'],
    b: ['改善 kaizen', 'blue', 'improvement'],
    c: ['不具合修正 fuguai shūsei', 'purple', 'bug fix'],
    d: ['仕様変更 shiyō henkō', 'red', 'behaviour change：影響が出るかもしれない'],
    e: ['非推奨 hisuishō', 'amber', 'deprecated：まだ動くが移行を計画する'],
    f: ['廃止 haishi', 'red', 'その日に廃止される']
  };
  var rnDoc = function (on) { return { kind: 'リリースノート · Sorano Cloud', title: 'v3.2.0 リリースノート', lines: RN_LINES, keys: RN_KEYS, on: on }; };
  var MT_LINES = [
    [['【重要】システムメンテナンスのお知らせ']],
    [['日時', 'a'], ['：2026年12月27日(日) 1:00〜5:00'], ['(予定)', 'b']],
    [['メンテナンス中は、全サービスを'], ['ご利用いただけません', 'c'], ['。']],
    [['ご不便をおかけしますが、ご理解のほどよろしくお願いいたします。', 'd']]
  ];
  var MT_KEYS = {
    a: ['日時 nichiji', 'blue', '日時（JST）'],
    b: ['予定 yotei', 'amber', 'planned：早く終わることも延びることもある'],
    c: ['ご利用いただけません', 'red', 'cannot be used：全面停止'],
    d: ['ご不便をおかけします', 'gray', 'sorry for the inconvenience：決まり文句']
  };
  S.push(lesson({
    level: 'pro', key: 'p3', id: 'tjr-release-notices', title: 'リリースノートとメンテナンスのお知らせ', pillar: 'リリース', file: 'release-notices.md',
    tag: '日本のベンダーの<b>リリースノート</b>と<b>メンテナンスのお知らせ</b>が、チームの1週間を左右します。影響の出るラベルを見つけ、時刻を変換しましょう。',
    moral: '仕様変更、非推奨、廃止 を探し、計算し、計画の前に JST を変換しましょう',
    code: [
      '# お知らせ',
      'リリースノートとメンテナンスのお知らせ',
      '',
      '# リリースノートのラベル',
      '新機能 しんきのう = new feature',
      '改善 かいぜん = improvement',
      '不具合修正 ふぐあいしゅうせい = bug fix',
      '仕様変更 しようへんこう = behaviour change',
      '非推奨 ひすいしょう = deprecated',
      '廃止 はいし = removed',
      '',
      '# メンテナンスのお知らせ',
      '日時 · 予定 = date and time · planned',
      '〜をご利用いただけません = cannot be used',
      'ご不便をおかけします = sorry for the trouble',
      '',
      '# 時刻を変換する',
      'JST = UTC+9、夏時間なし',
      'JST の早朝 = UTC では前日'
    ],
    steps: [
      { at: ['# お知らせ', 'リリースノートとメンテナンスのお知らせ', '# リリースノートのラベル'], head: ['リリースノート', 'りりーすのーと', '', 'release notes'],
        say: 'チームが使っている架空のクラウドベンダーが v3.2.0 を公開しました。各行は<b>【】のラベル</b>で始まります。文より先にラベルを読みましょう。',
        v: 'doc', d: rnDoc([]) },
      { at: ['新機能 しんきのう = new feature', '改善 かいぜん = improvement', '不具合修正 ふぐあいしゅうせい = bug fix', '仕様変更 しようへんこう = behaviour change', '非推奨 ひすいしょう = deprecated'], head: ['ラベルで仕分ける', 'らべるでしわける', '', 'sorting by label'],
        say: '新機能、改善、不具合修正は良い知らせです。コードに影響しうるのは <b>仕様変更</b> と <b>非推奨</b> です。',
        v: 'doc', d: rnDoc(['d', 'e', 'f']) },
      { at: ['仕様変更 しようへんこう = behaviour change', '非推奨 ひすいしょう = deprecated', '廃止 はいし = removed'], head: ['危ないラベル', 'あぶないらべる', '', 'the risky labels'],
        say: '<b>仕様変更</b> は今すぐ動作が変わります。<b>非推奨</b> はまだ動きますが、なくなる予定です。<b>廃止</b> は書かれた日に動かなくなります。',
        v: 'cards', d: { items: [
          { h: '仕様の変更', t: 'red', s: ['仕様変更', 'しようへんこう', '', 'すぐ対応'] },
          { h: '非推奨', t: 'amber', s: ['非推奨', 'ひすいしょう', '', '移行を計画する'] },
          { h: '廃止', t: 'red', s: ['廃止', 'はいし', '', 'その日に動かなくなる'] }] } },
      { at: ['仕様変更 しようへんこう = behaviour change'], head: ['仕様変更を読む', 'しようへんこうをよむ', '', 'reading the change'],
        say: '仕様変更 の行：<b>1回あたりの上限</b>が 1,000件から500件に下がります。1回あたり は「1回につき」という意味です。',
        v: 'split', d: { src: '【仕様変更】', segs: [['1回あたりの', 'いっかいあたりの', 'per request', 'blue'], ['取得上限を', 'しゅとくじょうげんを', 'the fetch limit', 'purple', 'what'],
          ['1,000件から', 'せんけんから', 'from 1,000', 'gray'], ['500件に', 'ごひゃっけんに', 'to 500', 'red'], ['変更しました', 'へんこうしました', 'changed', 'amber']], en: 'The per-request limit has changed from 1,000 to 500 records.' } },
      { at: ['仕様変更 しようへんこう = behaviour change'], head: ['影響を計算', 'えいきょうをけいさん', '', 'working out the impact'],
        say: '夜間の同期で取得するのは ' + RL_N.toLocaleString('en-US') + ' 件。変更前：<b>' + calls(RL_OLD) + ' 回</b>。変更後：<b>' + calls(RL_NEW) + '回</b>。1ページ1,000件を前提にしたコードは、レコードを取りこぼします。',
        v: 'cards', d: { items: [
          { h: '同期するレコード', t: 'blue', big: RL_N.toLocaleString('en-US') + '件', n: '毎晩' },
          { h: '変更前 · 1回 1,000件', t: 'gray', big: calls(RL_OLD) + ' 回', n: 'ceil(3,200 ÷ 1,000)' },
          { h: '変更後 · 1回 500件', t: 'red', big: calls(RL_NEW) + ' 回', n: 'ceil(3,200 ÷ 500)' }],
          note: 'ページ送りのループを確認：止まる条件は <b>500</b> 件未満のページか、1,000件未満か？' } },
      { at: ['# メンテナンスのお知らせ', '日時 · 予定 = date and time · planned', '〜をご利用いただけません = cannot be used', 'ご不便をおかけします = sorry for the trouble'], head: ['メンテナンスのお知らせ', 'めんてなんすのおしらせ', '', 'a maintenance notice'],
        say: '次はメンテナンスのお知らせ。【重要】 は「大事」の意味です。<b>時刻</b>、<b>予定</b> という言葉、そして止まるもの：<b>ご利用いただけません</b> を探しましょう。',
        v: 'doc', d: { kind: 'お知らせ · Sorano Cloud', title: 'システムメンテナンスのお知らせ', lines: MT_LINES, keys: MT_KEYS, on: ['a', 'b', 'c', 'd'] } },
      { at: ['# 時刻を変換する', 'JST = UTC+9、夏時間なし', 'JST の早朝 = UTC では前日'], head: ['時差を計算', 'じさをけいさん', '', 'converting the time zone'],
        say: '日本のお知らせは <b>JST</b> です。9時間引くと、日曜 1:00〜5:00 JST は <b>土曜 16:00〜20:00 UTC</b>。チームにとっては別の日です。',
        v: 'rows', d: { cols: ['', 'JST (UTC+9)', 'UTC'], ct: ['gray', 'red', 'blue'], w: '0.8fr 1.2fr 1.2fr', rows: [
          [['開始', '開始'], ['12/27 (日) ' + hm(MT_S), '日曜'], [mtUtc(MT_S), '土曜']],
          [['終了', '終了'], ['12/27 (日) ' + hm(MT_E), '日曜'], [mtUtc(MT_E), '土曜']]],
          note: '日本には夏時間がないので、UTC との差はいつも <b>9時間</b> です。' } },
      { at: ['廃止 はいし = removed', '〜をご利用いただけません = cannot be used'], head: ['チームの対応', 'ちーむのたいおう', '', 'your team’s actions'],
        say: '二つのお知らせを、日本語の文中に根拠を示せる形で、チームの対応事項にしましょう。',
        v: 'check', d: { items: [
          ['【仕様変更】取得上限 500件', 'red', '今週直す', 'ページ送りを直してテストする'],
          ['【非推奨】旧API (v1) 2027年3月末で廃止', 'amber', '計画', '2027年3月末までに移行する'],
          ['メンテナンス 12/26 16:00〜20:00 UTC', 'blue', '予定に入れる', 'その時間帯は同期ジョブを止める'],
          ['【新機能】請求書のPDF出力', 'green', '任意', '時間があるときに試す']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tjr-incident-report': {
      facts: [['発生日時 · 復旧日時', '発生時刻 · 復旧時刻'], ['影響範囲', '影響の範囲'], ['暫定対応 · 恒久対策', '一時的な対応 · 根本的な対策'],
        ['再発防止策', '再発を防ぐ計画'], ['JST', 'UTC+9、夏時間なし']],
      pitfalls: ['原因に 人為的ミス とだけ書くこと。日本の顧客は、なぜそれが起こり得たのか、プロセスをどう変えるのかを求めます。', '暫定対応 と 恒久対策 を混ぜること。顧客は両方を、はっきり分けて求めます。',
        '海外チームにタイムゾーンなしで時刻を伝えること。毎回 JST か UTC かを書きましょう。'],
      uses: ['日本の顧客向けの 障害報告書 を書く、またはレビューする。', '利用しているサービスについて、日本のベンダーの障害報告を読む。', '会議で日本の関係者に障害を説明する。'],
      interview: [{ q: '障害のあと、日本の顧客が 再発防止策 を求めています。何を期待していますか？', a: '目先の修正を超えた具体的な防止策です。システムやプロセスで何を変えるか、各項目の担当者と期限、そして効果をどう確認するか。' }]
    },
    'tjr-requirements': {
      facts: [['要件定義 · 基本設計 · 詳細設計', '要件定義 · 基本設計 · 詳細設計'], ['単体 · 結合 · 総合テスト', '単体 · 結合 · 総合テスト'],
        ['機能要件 · 非機能要件', '機能要件 · 非機能要件'], ['稼働率 99.9%', '30日の月で約 43.2 分の停止'], ['検収', '顧客による正式な受け入れ']],
      pitfalls: ['「通常時」や「高速に」を数字なしで受け入れること。設計前に意味を合意しましょう。', '計画停止を除く を見落とすこと。計画停止が SLA に数えられるか確認しましょう。',
        'どのチームもテスト段階を同じ名前で呼ぶと思い込むこと。そのプロジェクトのテスト計画を読みましょう。'],
      uses: ['工程が決まった案件で、日本の SI パートナーや顧客と仕事をする。', '日本語の契約書の別紙で SLA を確認する（学習目的のみ。実際の契約書と法務担当に確認してください）。', '設計前に 確認事項 の一覧を用意する。'],
      interview: [{ q: '仕様に 稼働率99.9%以上 とあります。1か月あたりの停止はどれくらいですか？', a: '30日の月なら、43,200 分の 0.1% で 43.2 分です。そのうえで、計画メンテナンスが除外されるか、稼働率をどう計測するかを確認します。' }]
    },
    'tjr-release-notices': {
      facts: [['新機能 · 改善 · 不具合修正', '新機能 · 改善 · 不具合修正'], ['仕様変更', '仕様の変更'], ['非推奨 · 廃止', '非推奨 · 廃止'],
        ['ご利用いただけません', '利用できない（サービス停止）'], ['(予定)', '予定：時刻は変わることがある']],
      pitfalls: ['文が穏やかなので 仕様変更 を読み流すこと。', 'JST の早朝の時間帯を自分の現地時間と読むこと。',
        '非推奨 を「何もしなくていい」と考えること。廃止 の日付を今すぐ計画に入れましょう。'],
      uses: ['自社製品が依存する日本の SaaS やクラウドベンダーを見守る。', '標準のラベルで日本語のリリースノートを書く。', '日本のメンテナンス時間を避けてバッチを組む。'],
      interview: [{ q: 'お知らせに メンテナンス 1:00〜5:00 (予定) とあります。何を想定して計画しますか？', a: 'その JST の時間帯（UTC より9時間進んでいる）の全面停止を想定し、予定 は延びることもあるので余裕を持たせます。依存するジョブを止め、ユーザーに知らせます。' }]
    }
  });
})();
