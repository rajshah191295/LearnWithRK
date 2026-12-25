/* ERP Basics track — Real world lessons (level 'pro'): an ERP rollout in a Japanese company, a master-data
 * incident, testing and cut-over.
 * Uses the helper kit window.TERP from core.js (notes by key, paint/wires full end state, f() sentences).
 * Numbers come from the fixed data below, with checks that throw if they drift.
 * Minato Seiki, Hoshi Cycle Co. and all people and figures are fictional. Vendor dates are stated as
 * announced at the time of writing; readers should check their vendor's current terms. CSS: realworld.css. */
(function () {
  'use strict';
  var T = window.TERP, I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, yen = T.yen, num = T.num, hd = T.hd, li = T.li, fld = T.fld, kv = T.kv, paint = T.paint, wires = T.wires, mark = T.mark;
  var jp = function (j, r, e) { return '<span class="terp-jp">' + j + '</span><span class="terp-ro">' + r + '</span>' + (e ? ' · ' + e : ''); };
  var S = [];

  /* ======================= 13. An ERP rollout in a Japanese company ======================= */
  var M_N = T.notes('japan-rollout', [
    ['h1', '# ミナト精機 · 精密部品、名古屋'],
    ['d1', '2008年からの旧ERP、大幅にカスタマイズ'],
    ['d2', 'いたるところにアドオンと独自の帳票'],
    ['s0', ''],
    ['h2', '# 期限'],
    ['y1', 'SAPの発表：'],
    ['y2', 'SAP ECC 6.0のメインストリーム保守は2027年末で終了。'],
    ['y3', 'オプションの有償延長保守は2030年末まで'],
    ['y4', '日本ではよく「2027年問題」と呼ばれる'],
    ['s1', ''],
    ['h3', '# 選択'],
    ['c1', 'そのままコンバージョンか、Fit to Standardで再導入か'],
    ['s2', ''],
    ['h4', '# 日本で成功させるには'],
    ['j1', '- 現場：すべてのワークショップに現場の利用者を'],
    ['j2', '- 帳票を減らす：得意先が受け入れるなら標準帳票に'],
    ['j3', '- 稟議：明確なスポンサーのもと、ギャップを素早く判断'],
    ['j4', '- キーユーザーが自チームを教育'],
    ['s3', ''],
    ['h5', '# まとめ'],
    ['t1', '期限はそのまま写す理由ではなく、シンプルにする理由']
  ]);
  /* add-on inventory: [label, count, tone] */
  var M_ADD = [['未使用 · 廃止', 460, 'gray'], ['標準で対応 · 廃止', 420, 'green'], ['拡張として再構築', 230, 'amber'], ['モディフィケーションとして維持', 40, 'red']];
  var M_TOTAL = T.sum(M_ADD.map(function (r) { return r[1]; })), M_KEEP = M_ADD[2][1] + M_ADD[3][1];
  var M_FORMS = 320, M_FORMS_NEW = 85, M_KEYU = 40, M_STAFF = 1800;
  T.check(M_TOTAL === 1150 && M_KEEP === 270 && Math.round(100 * M_KEEP / M_TOTAL) === 23 && M_FORMS - M_FORMS_NEW === 235, 'japan-rollout');
  /* timeline: x of a year (decimal) */
  var mx = function (y) { return Math.round(30 + (y - 2025) * 85); };
  var M_YRS = [2025, 2026, 2027, 2028, 2029, 2030, 2031];
  var M_Y = T.ids('terp-m-y', 7), M_B = T.ids('terp-m-b', 4), M_BL = T.ids('terp-m-bl', 4);
  var M_TL = M_Y.concat(['terp-m-ax', 'terp-m-s0', 'terp-m-s1', 'terp-m-s2', 'terp-m-k0', 'terp-m-k1']), M_W = ['terp-m-w0', 'terp-m-w1'];
  var M_ALL = M_TL.concat(M_B, M_BL, ['terp-m-main', 'terp-m-side', 'terp-m-bh', 'terp-m-moral']);
  var M_PX = 0.55;
  var mShow = function (a, on, w) { paint(a, M_ALL, T.split(on)); wires(a, M_W, w || ''); };
  S.push({
    level: 'pro', id: 'japan-rollout', title: '日本企業でのERP導入', pillar: '日本', file: 'rollout-jp.md',
    tag: '名古屋の製造業が<b>2027年の保守期限</b>に直面し、Fit to Standardで1,150本のアドオンを本当に必要なものだけに絞り込みます。',
    code: M_N.code,
    html: svg(wire('terp-m-w0', T.line(mx(2028), 64, mx(2028), 276), { cls: 'dashed', marker: 'none' }) + wire('terp-m-w1', T.line(mx(2031), 64, mx(2031), 300), { cls: 'dashed', marker: 'none' })) +
      I('terp-m-ax', mx(2025), 110, '', { w: mx(2031) - mx(2025), h: 4, cls: 'terp-axis hidden' }) +
      M_YRS.map(function (y, k) { return I('terp-m-y' + k, mx(y) - 30, 118, String(y), { w: 60, cls: 'terp-yr hidden' }); }).join('') +
      I('terp-m-k0', mx(2028), 24, '<b>2027年末</b>メインストリーム保守終了', { w: 250, cls: 'terp-mark red hidden' }) +
      I('terp-m-k1', mx(2031) - 250, 300, '<b>2030年末</b>オプションの有償延長保守終了', { w: 250, cls: 'terp-mark terp-r amber hidden' }) +
      I('terp-m-s0', mx(2025), 152, 'メインストリーム', { w: mx(2028) - mx(2025), h: 30, cls: 'terp-span blue hidden' }) +
      I('terp-m-s1', mx(2028), 192, '延長（有償）', { w: mx(2031) - mx(2028), h: 30, cls: 'terp-span amber hidden' }) +
      I('terp-m-s2', mx(2025.5), 236, 'ミナト精機プロジェクト', { w: mx(2027.25) - mx(2025.5), h: 30, cls: 'terp-span green hidden' }) +
      I('terp-m-main', 20, 24, '', { w: 550, cls: 'card terp-card blue hidden' }) +
      I('terp-m-bh', 20, 24, f('アドオン{0}本の行き先', num(M_TOTAL)), { w: 550, cls: 'terp-cap hidden' }) +
      M_ADD.map(function (r, k) {
        return I('terp-m-bl' + k, 20, 58 + k * 50, r[0], { w: 170, h: 36, cls: 'terp-blab hidden' }) +
          I('terp-m-b' + k, 200, 58 + k * 50, '<span>' + r[1] + '</span>', { w: Math.max(Math.round(r[1] * M_PX), 34), h: 36, cls: 'terp-bar ' + r[2] + ' hidden' });
      }).join('') +
      I('terp-m-side', 590, 24, '', { w: 190, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-m-moral', 0, 404, 800, '期限はそのまま写す理由ではなく、シンプルにする理由'),
    steps: [
      { line: M_N.at('h1', 'd1', 'd2'), say: f('<b>ミナト精機</b>は名古屋の精密部品メーカーです（従業員{0}名）。ERPは2008年から稼働しており、<b>アドオン{1}本</b>と独自の帳票{2}種があります。', num(M_STAFF), num(M_TOTAL), M_FORMS), run: function (a) {
        a.text('terp-m-main', hd('ミナト精機（架空）') + kv([['旧ERP', 'SAP ECC 6.0、2008年から'], ['アドオン', num(M_TOTAL)], ['独自帳票', M_FORMS]]) +
          li(jp('アドオン', 'adon', 'ERPに追加された独自プログラム')) + li(jp('帳票', 'chouhyou', '印刷帳票：請求書、納品書、レポート')));
        a.text('terp-m-side', hd('なぜこんなに多い？') + li('各部門が15年間「自分たちのやり方」を求めてきました。') + li('アップグレードは時間がかかり、リスクも高くなりました。', 'terp-no'));
        mShow(a, 'terp-m-main terp-m-side');
      }, wait: 4400 },
      { line: M_N.at('h2', 'y1', 'y2', 'y3'), say: 'SAPは、SAP ECC 6.0の<b>メインストリーム保守</b>が<b>2027年末</b>に終了し、オプションの有償延長保守は2030年末までと発表しています。', run: function (a) {
        a.text('terp-m-side', hd('その意味') + li('終了日以降、そのリリースには定期的な修正や法改正対応が提供されません。') + li('ベンダーの最新条件を確認しましょう。日程や選択肢は変わることがあります。'));
        mShow(a, M_TL.concat('terp-m-side'), M_W);
      }, wait: 4600 },
      { line: M_N.at('y4'), say: '日本では多くの企業がこのシステムを使っているため、メディアは<b>2027年問題</b>と呼んでいます。ミナト精機は、会計年度の始まりである2027年4月に本稼働を計画し、余裕を確保しています。', run: function (a) {
        a.text('terp-m-side', hd(jp('2027年問題', 'nisen-nijuunana-nen mondai')) + li('多くのプロジェクトが同時進行するため、コンサルタントやテスターが不足します。', 'terp-no') +
          li('会計年度の初めに本稼働すれば、帳簿をきれいに区切れます。'));
        mShow(a, M_TL.concat('terp-m-side'), M_W);
      }, wait: 4400 },
      { line: M_N.at('h3', 'c1'), say: '主な道は2つ：旧システムをそのまま<b>コンバージョン</b>する（アドオンも残る）か、Fit to Standardで<b>再導入</b>するかです。ミナト精機の経営陣は再導入を選びました。', run: function (a) {
        a.text('terp-m-main', hd('経営陣が比較した選択肢') +
          li('<b>そのままコンバージョン</b>（ブラウンフィールドとも呼ばれる）：速く、データもアドオンも、その問題も残ります。') +
          li('<b>再導入</b>（グリーンフィールド）：標準に基づく新設計。利用者にとっての変化は大きくなります。') +
          li('<b>現状維持で費用を払う</b>（延長保守や第三者保守）：時間は稼げますが、解決にはなりません。') +
          li('ミナト精機：再導入し、未決済明細と残高だけを移行。', 'terp-yes'));
        a.text('terp-m-side', hd('正解は1つではない') + li('多くの企業は組み合わせます：データは移し、プロセスは見直す。'));
        mShow(a, 'terp-m-main terp-m-side');
      }, wait: 4600 },
      { line: M_N.at('c1'), say: f('アドオンの棚卸し：未使用{0}本、標準で対応可能{1}本。残るのは<b>{2}</b>本（{3}%）だけで、コアのモディフィケーションはわずか{4}本です。', M_ADD[0][1], M_ADD[1][1], M_KEEP, Math.round(100 * M_KEEP / M_TOTAL), M_ADD[3][1]), run: function (a) {
        a.text('terp-m-side', hd('仕分けの方法') + li('利用ログ：12か月実行なし → 廃止。') + li('標準のデモ → 合えば廃止。') + li('残り：まず拡張で。モディフィケーションはスポンサーがいる場合のみ。'));
        mShow(a, M_B.concat(M_BL, ['terp-m-bh', 'terp-m-side']));
      }, wait: 4600 },
      { line: M_N.at('h4', 'j1', 'j2'), say: f('<b>Fit to Standard</b>ワークショップには現場のスタッフも参加します。難しいのは帳票で、独自帳票{0}種を{1}種に減らします。', M_FORMS, M_FORMS_NEW), run: function (a) {
        a.text('terp-m-main', hd('ワークショップ') + li(jp('現場', 'genba', '現場：製造現場、倉庫、営業所')) +
          li('ミナト精機自身のデータで、標準プロセスが動く様子を見せます。') +
          li(f('帳票{0}種 → {1}種：得意先は標準レイアウトを受け入れ、一部は電子文書に移行しました。', M_FORMS, M_FORMS_NEW), 'terp-yes'));
        a.text('terp-m-side', hd('よくある反発') + li('「得意先がこのレイアウトにこだわっている。」得意先に聞いてみましょう。実はこだわっていないことが多いのです。'));
        mShow(a, 'terp-m-main terp-m-side');
      }, wait: 4600 },
      { line: M_N.at('j3'), say: 'プロジェクトが停滞するのは意思決定の場面です。ミナト精機は大きなギャップには<b>稟議</b>型の承認を残しつつ、ステアリングコミッティに「1週間ルール」と、標準を後押しするスポンサーを設けました。', run: function (a) {
        a.text('terp-m-main', hd('ガバナンス') + li(jp('稟議', 'ringi', '起案書を回覧して承認を得ること')) +
          li('すべてのギャップはデザインオーソリティに上げ、1週間以内にステアリングコミッティで判断します。') +
          li('経営層のスポンサーがはっきり宣言します：「標準が第一。例外はそれに値する理由が必要」。', 'terp-yes'));
        a.text('terp-m-side', hd('なぜ重要か') + li('遅い意思決定は独自コードを生みます。待つ間に「一時的な」アドオンが作られてしまうのです。', 'terp-no'));
        mShow(a, 'terp-m-main terp-m-side');
      }, wait: 4600 },
      { line: M_N.at('j4'), say: f('<b>チェンジマネジメント</b>：キーユーザー{0}名（各チーム1〜2名）が先に学び、システムをテストし、同僚を教育します。', M_KEYU), run: function (a) {
        a.text('terp-m-main', hd('システムだけでなく人') + li(jp('キーユーザー', 'kii yuuzaa', 'key user')) +
          li(f('キーユーザー{0}名が、週約2日プロジェクトに参加。', M_KEYU)) + li('全員に向けたシンプルな説明：なぜ変えるのか、自分にとって何が変わるのか、どこで助けを得られるのか。') +
          li('管理職は最も優秀な人材をプロジェクトに出します。彼らなしではプロジェクトは失敗します。', 'terp-no'));
        a.text('terp-m-side', hd('研修') + li('ミナト精機の実データを使い、日本語で、同僚が行う実践型の研修。', 'terp-yes'));
        mShow(a, 'terp-m-main terp-m-side');
      }, wait: 4600 },
      { line: M_N.at('h5', 't1'), say: f('期限は<b>シンプルにする</b>理由になりました：アドオン{0}本 → {1}本、帳票{2}種 → {3}種、そして再びアップグレードできるコア。', num(M_TOTAL), M_KEEP, M_FORMS, M_FORMS_NEW), run: function (a) {
        a.text('terp-m-side', hd('結果') + li(f('アドオン {0} → {1}', num(M_TOTAL), M_KEEP), 'terp-yes') + li(f('帳票 {0} → {1}', M_FORMS, M_FORMS_NEW), 'terp-yes') + li('2027年4月に本稼働、余裕あり。'));
        mShow(a, M_B.concat(M_BL, ['terp-m-bh', 'terp-m-side', 'terp-m-moral']));
      }, wait: 4400 }
    ]
  });

  /* ======================= 14. A master-data incident ======================= */
  var N_N = T.notes('master-data-incident', [
    ['h1', '# インシデント：請求額が12倍'],
    ['d1', '販売店から電話：ブレーキパッド1箱が¥72,000で請求された'],
    ['s0', ''],
    ['h2', '# 対応'],
    ['r1', '1. 再現：何が、いつ、誰によって変更されたか'],
    ['r2', '2. 封じ込め：まず被害の拡大を止める'],
    ['r3', '3. 影響範囲は推測ではなくクエリで把握'],
    ['r4', '4. データを修正し、次に取引を修正'],
    ['s1', ''],
    ['h3', '# 学ぶ'],
    ['l1', '5. 根本原因：なぜ起こりえたのか？'],
    ['l2', '6. 再発防止：オーナー、承認、入力チェック、モニタリング'],
    ['s2', ''],
    ['h4', '# まとめ'],
    ['t1', 'マスタデータはオーナーのいるプロダクトとして扱う']
  ]);
  var N_PACK = 12, N_BOXP = 6000, N_PCP = N_BOXP / N_PACK, N_INV = 46, N_PCS = 1380, N_BOXES = N_PCS / N_PACK;
  var N_RIGHT = N_BOXES * N_BOXP, N_BILLED = N_PCS * N_BOXP, N_OVER = N_BILLED - N_RIGHT, N_PAID = 9, N_USERS = 30;
  T.check(N_PCP === 500 && N_BOXES === 115 && N_RIGHT === 690000 && N_BILLED === 8280000 && N_OVER === 7590000 && N_BILLED / N_RIGHT === N_PACK, 'master-data-incident');
  /* timeline rows: [time, text] */
  var N_TL = [['月 10:00', 'BP-20の販売単位を変更：箱 → 個、価格は¥6,000のまま'], ['月〜水', f('請求書{0}件を送付', N_INV)],
    ['水 15:00', '販売店から苦情：1箱で¥72,000'], ['水 15:30', 'インシデント起票、重大度2'], ['水 16:00', 'BP-20の請求をブロック'],
    ['水 18:00', '影響範囲を把握'], ['木', 'マスタ修正、貸方票と新しい請求書を発行'], ['金', '根本原因レビュー']];
  var nTimeline = function (a, upto, now) {
    a.text('terp-n-tl', hd('タイムライン') + '<div class="terp-rb">' + N_TL.slice(0, upto).map(function (r, k) {
      var c = k === now ? 'terp-now' : 'terp-past';
      return '<i class="' + c + '">' + r[0] + '</i><span class="' + c + '">' + r[1] + '</span>';
    }).join('') + '</div>');
  };
  var N_ALL = ['terp-n-tl', 'terp-n-main', 'terp-n-moral'];
  var nShow = function (a, extra) { paint(a, N_ALL, ['terp-n-tl', 'terp-n-main'].concat(T.split(extra || ''))); };
  S.push({
    level: 'pro', id: 'master-data-incident', title: 'マスタデータ障害', pillar: '障害', file: 'incident.md',
    tag: '品目の単位をチェックなしで1か所変えただけで、<b>46件の請求書が12倍の金額</b>になりました。封じ込め、影響把握、修正を行い、再発しない仕組みを作ります。',
    code: N_N.code,
    html: I('terp-n-tl', 20, 24, '', { w: 340, cls: 'card terp-card gray hidden' }) +
      I('terp-n-main', 380, 24, '', { w: 400, cls: 'card terp-card blue hidden' }) +
      T.moral('terp-n-moral', 0, 404, 800, 'マスタデータはオーナーのいるプロダクトとして扱う'),
    steps: [
      { line: N_N.at('h1', 'd1'), say: f('水曜15:00。ある自転車店からホシサイクルに電話が入ります。通常{0}のブレーキパッドBP-20を1箱注文したのに、<b>{1}</b>で請求されたというのです。', yen(N_BOXP), yen(N_BOXP * N_PACK)), run: function (a) {
        nTimeline(a, 3, 2);
        a.text('terp-n-main', hd('請求書 INV-8841') + kv([['品目', 'ブレーキパッド BP-20'], ['数量', '12 PC'], ['単価', yen(N_BOXP) + ' / PC'], ['合計', '<b class="terp-bad">' + yen(N_BOXP * N_PACK) + '</b>']]) +
          li('注文は12個入り1箱です。単位か価格のどちらかがおかしいはずです。', 'terp-no'));
        a.add('terp-n-main', 'terp-bad');
        nShow(a);
      }, wait: 4200 },
      { line: N_N.at('h2', 'r1'), say: 'まず<b>経緯を再現</b>します。マスタの変更履歴を見ると、月曜10:00に誰かが販売単位を「箱」から「個」に変更し、価格はそのままでした。', run: function (a) {
        nTimeline(a, 3, 0);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('変更履歴 · 品目 BP-20') + kv([['項目', '販売単位'], ['変更前', 'BOX (12 PC)'], ['変更後', 'PC'], ['単価', yen(N_BOXP) + '、変更なし'], ['変更者', '営業アシスタント、月曜10:00']]) +
          li('善意の変更でした。販売店が1個単位で注文したがっていたのです。') + li('誰もその変更を確認していませんでした。', 'terp-no'));
        nShow(a);
      }, wait: 4400 },
      { line: N_N.at('r2'), say: '何よりも先に<b>封じ込め</b>です。BP-20の請求をブロックし、請求書の出力を止め、営業に連絡します。1時間遅れるごとに誤った請求書が増えていきます。', run: function (a) {
        nTimeline(a, 5, 4);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('封じ込め · 16:00') + li('BP-20に請求ブロック：新しい請求書は発行しません。', 'terp-yes') + li('請求書メールは当日分を保留します。', 'terp-yes') +
          li('営業とカスタマーサービスに問い合わせ対応用の簡単な説明文を配ります。') + li('障害責任者を指名し、2時間ごとに状況を報告します。'));
        nShow(a);
      }, wait: 4200 },
      { line: N_N.at('r3'), say: f('クエリで<b>影響範囲を把握</b>します。月曜10:00以降の請求書は{0}件、{1}個。請求額{2}、正しい金額{3}。過大請求額：<b>{4}</b>。', N_INV, num(N_PCS), yen(N_BILLED), yen(N_RIGHT), yen(N_OVER)), run: function (a) {
        nTimeline(a, 6, 5);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('影響調査クエリ · 18:00') + fld('請求書', N_INV) + fld('個数', f('{0} = {1}箱', num(N_PCS), N_BOXES)) +
          fld('請求額', yen(N_BILLED), 'terp-bad') + fld('正しい金額', yen(N_RIGHT), 'terp-good') + fld('過大請求', yen(N_OVER), 'terp-bad') +
          li(f('{0}社の販売店が支払済み：返金が必要です。', N_PAID), 'terp-no'));
        nShow(a);
      }, wait: 4600 },
      { line: N_N.at('r4'), say: f('<b>データを修正</b>します。データオーナーの承認を得て、価格を1個あたり{0}（{1} ÷ {2}）にします。請求ブロックを解除する前に、テスト注文1件で確認します。', yen(N_PCP), yen(N_BOXP), N_PACK), run: function (a) {
        nTimeline(a, 7, 6);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('品目 BP-20 · 修正済み') + kv([['販売単位', 'PC'], ['単価', yen(N_PCP) + ' / PC'], ['1箱', f('12 × {0} = {1}', yen(N_PCP), yen(N_BOXP))]]) +
          li('協力的な販売店と本番環境でテスト注文：正しい結果です。', 'terp-yes') + li('請求ブロックを解除しました。'));
        nShow(a);
      }, wait: 4400 },
      { line: N_N.at('r4'), say: f('次に<b>取引を修正</b>します。転記済みの請求書は決して直接編集しません。赤伝（クレジットノート）{0}件、正しい請求書{0}件、返金{1}件を、それぞれお詫びを添えて処理します。', N_INV, N_PAID), run: function (a) {
        nTimeline(a, 7, 6);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('訂正伝票') + fld('クレジットノート', f('{0} · {1}', N_INV, yen(N_BILLED))) + fld('新しい請求書', f('{0} · {1}', N_INV, yen(N_RIGHT)), 'terp-good') +
          fld('返金', f('{0}社', N_PAID)) + li('監査証跡に誤りとその訂正が残ります。', 'terp-yes'));
        nShow(a);
      }, wait: 4400 },
      { line: N_N.at('h3', 'l1'), say: f('責任追及をせずに<b>根本原因</b>を探ります。{0}人のユーザーが販売単位を変更でき、ダブルチェックがなく、価格と単位を結びつけるルールもなく、請求額が急増しても警告が出ませんでした。', N_USERS), run: function (a) {
        nTimeline(a, 8, 7);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('なぜ起きたのか？') + li(f('{0}人のユーザーが品目の販売データの変更権限を持っていました。', N_USERS), 'terp-no') + li('承認（ダブルチェック）のワークフローがありません。', 'terp-no') +
          li('検証なし：単位は変わったのに価格はそのまま。', 'terp-no') + li('異常な請求額を監視していません。', 'terp-no'));
        nShow(a);
      }, wait: 4600 },
      { line: N_N.at('l2'), say: '再発防止策：<b>データオーナー</b>の指名、申請・承認のワークフロー、検証ルール、そして通常より大幅に高い請求明細の日次レポートです。', run: function (a) {
        nTimeline(a, 8, -1);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('追加した統制') + li('オーナー：製品データチーム。営業は変更を申請します。', 'terp-yes') + li('ワークフロー：申請 → オーナー承認 → 変更。', 'terp-yes') +
          li('ルール：価格を変えずに単位を変えた場合は確認待ちで保留。', 'terp-yes') + li('監視：請求明細の金額 > 過去30日平均の3倍。', 'terp-yes'));
        nShow(a);
      }, wait: 4600 },
      { line: N_N.at('h4', 't1'), say: '<b>マスタデータは製品です</b>。オーナー、品質ルール、監視が必要です。1つの項目の誤りが、それを使うすべての伝票にコピーされるからです。', run: function (a) {
        nTimeline(a, 8, -1);
        a.rm('terp-n-main', 'terp-bad');
        a.text('terp-n-main', hd('事後レビューのまとめ') + fld('検知までの時間', '2日') + fld('過大請求', yen(N_OVER)) + fld('返金した顧客', N_PAID) +
          li('2日で修正し、統制で再発を防ぎます。', 'terp-yes'));
        nShow(a, 'terp-n-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 15. Testing and cut-over ======================= */
  var O_N = T.notes('testing-cutover', [
    ['h1', '# ERPのテスト'],
    ['p1', '単体 → 結合（SIT） → UAT → 性能 → 移行リハーサル'],
    ['p2', 'SIT：インターフェースと移行データを使ったエンドツーエンドの流れ'],
    ['p3', 'UAT：業務部門が実際のシナリオを実行して承認'],
    ['s0', ''],
    ['h2', '# Go / No-go基準'],
    ['g1', '致命的な未解決不具合は0件、重大は少数でいずれも回避策あり'],
    ['g2', 'データ照合と承認済み、利用者の教育済み'],
    ['s1', ''],
    ['h3', '# 本番移行の週末'],
    ['c1', '旧システム凍結 → 最終抽出 → ロード → 照合'],
    ['c2', '承認 → go/no-go判定 → 業務開始'],
    ['c3', 'go判定まではロールバック可能'],
    ['s2', ''],
    ['h4', '# ハイパーケア'],
    ['h5', '本稼働後の最初の数週間の手厚いサポート'],
    ['s3', ''],
    ['h6', '# まとめ'],
    ['t1', '本稼働が退屈に感じるまでリハーサルを']
  ]);
  var O_TC = 420, O_PASS = [72, 91, 98], O_CRIT = 0, O_HIGH = 3, O_MAXHIGH = 5, O_MED = 17;
  var O_MOCK = [62, 48, 40], O_WIN = 56, O_HC = [180, 95, 40, 18];
  T.check(O_PASS[2] >= 95 && O_CRIT === 0 && O_HIGH <= O_MAXHIGH && O_MOCK[0] > O_WIN && O_MOCK[2] <= O_WIN && O_WIN - O_MOCK[2] === 16 && T.sum(O_HC) === 333, 'testing-cutover');
  var O_PH = [['単位', 'one function', 'gray'], ['SIT', 'エンドツーエンド', 'blue'], ['UAT', '業務部門', 'purple'], ['性能', '大量データ', 'amber'], ['移行リハーサル', 'リハーサル', 'green']];
  var O_X = [20, 174, 328, 482, 636];
  /* runbook: [time, task] ; hours from Fri 18:00 */
  var O_RB = [['金 18:00', '旧システム凍結：転記停止'], ['金 20:00', '最終抽出'], ['土 02:00', 'マスタのロード'], ['土 08:00', '未決済明細・残高・在庫のロード'],
    ['土 14:00', '件数と金額の照合'], ['土 20:00', '業務部門の承認'], ['日 10:00', 'Go / no-go（最終ロールバック地点）'], ['日 12:00', 'インターフェース稼働、スモークテスト'], ['月 08:00', '業務開始']];
  var oRunbook = function (a, now, red) {
    a.text('terp-o-main', hd('移行手順書') + '<div class="terp-rb">' + O_RB.map(function (r, k) {
      var c = k === red ? 'terp-red' : k === now ? 'terp-now' : k < now ? 'terp-past' : '';
      return '<i class="' + c + '">' + r[0] + '</i><span class="' + c + '">' + r[1] + '</span>';
    }).join('') + '</div>');
  };
  var O_P = T.ids('terp-o-p', 5), O_PW = T.ids('terp-o-a', 4);
  var O_ALL = O_P.concat(['terp-o-main', 'terp-o-side', 'terp-o-moral']);
  var oPh = function (a, done, now) {
    mark(a, O_P, done.map(function (k) { return 'terp-o-p' + k; }), 'terp-done');
    mark(a, O_P, now < 0 ? [] : ['terp-o-p' + now], 'terp-on');
  };
  var oShow = function (a, extra) { paint(a, O_ALL, O_P.concat(['terp-o-main', 'terp-o-side'], T.split(extra || ''))); wires(a, O_PW, O_PW); };
  S.push({
    level: 'pro', id: 'testing-cutover', title: 'テストと本番移行', pillar: '本稼働', file: 'cutover.md',
    tag: '段階的にテストし、<b>go / no-go判定基準</b>に合意し、移行の週末が時間枠に収まるまでリハーサルを重ね、ハイパーケアで利用者を支えます。',
    code: O_N.code,
    html: svg(T.range(4).map(function (k) { return wire('terp-o-a' + k, T.line(O_X[k] + 142, 51, O_X[k + 1] - 2, 51), {}); }).join('')) +
      O_PH.map(function (p, k) { return I('terp-o-p' + k, O_X[k], 24, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 140, h: 56, cls: 'terp-node terp-chain ' + p[2] + ' hidden' }); }).join('') +
      I('terp-o-main', 20, 100, '', { w: 430, cls: 'card terp-card blue hidden' }) +
      I('terp-o-side', 470, 100, '', { w: 310, cls: 'card gray terp-side hidden' }) +
      T.moral('terp-o-moral', 0, 404, 800, '本稼働が退屈に感じるまでリハーサルを'),
    steps: [
      { line: O_N.at('h1', 'p1'), say: 'ERPのテストは段階的に進めます。まず機能単体、次に<b>エンドツーエンドの流れ</b>、そして業務部門自身、さらに大量データ、最後に本稼働の完全なリハーサルです。', run: function (a) {
        oPh(a, [], -1);
        a.text('terp-o-main', hd('ホシサイクル · 本稼働計画') + li('単体：1つの機能は動くか？（価格ルール、帳票など）') + li('SIT：モジュールやインターフェースをまたいで業務プロセス全体が動くか？') +
          li('UAT：業務部門が受け入れるか？'));
        a.text('terp-o-side', hd('なぜ段階的に？') + li('安く直せるバグを早く見つけ、後で高くつく想定外を減らせます。'));
        oShow(a);
      }, wait: 4200 },
      { line: O_N.at('p2'), say: f('<b>SIT</b>（システム結合テスト）では、EDIと移行データを使った受注から入金までなど、{0}件のエンドツーエンドのケースを実行します。サイクルごとの合格率：{1}% → {2}% → {3}%。', O_TC, O_PASS[0], O_PASS[1], O_PASS[2]), run: function (a) {
        oPh(a, [0], 1);
        a.text('terp-o-main', hd(f('SIT · テストケース{0}件', O_TC)) + fld('サイクル1', O_PASS[0] + '%', 'terp-bad') + fld('サイクル2', O_PASS[1] + '%') + fld('サイクル3', O_PASS[2] + '%', 'terp-good') +
          li('失敗はすべて不具合として登録し、担当者と再テストを割り当てます。'));
        a.text('terp-o-side', hd('実際の業務の流れ') + li('見積 → 入金、需要 → 支払、入庫 → 仕訳 → レポート。') + li('ダミーデータではなく、実際のインターフェースと移行データで行います。'));
        oShow(a);
      }, wait: 4400 },
      { line: O_N.at('p3'), say: '<b>UAT</b>（ユーザー受入テスト）：キーユーザーが自分の日常業務を新システムで実行します。その承認は「これで業務を回せる」という意味です。', run: function (a) {
        oPh(a, [0, 1], 2);
        a.text('terp-o-main', hd('UAT') + li('シナリオはIT部門ではなく業務部門が書きます。') + li('月次締めや例外ケース（返品、与信ブロック、分納）も含めます。') +
          li('各プロセスオーナーが承認します。', 'terp-yes'));
        a.text('terp-o-side', hd('性能') + li('次は、1時間に3,000行の受注を転記でき、夜間にMRPを時間内に終えられるかです。'));
        oShow(a);
      }, wait: 4400 },
      { line: O_N.at('h2', 'g1', 'g2'), say: f('<b>Go / no-go判定基準</b>は事前に合意します。致命的な不具合はゼロ、重大は回避策ありで最大{0}件まで。現在：致命的{1}件、重大{2}件、中{3}件。', O_MAXHIGH, O_CRIT, O_HIGH, O_MED), run: function (a) {
        oPh(a, [0, 1, 2, 3], -1);
        a.text('terp-o-main', hd('未解決の不具合') + fld('致命的', O_CRIT, 'terp-good') + fld('重大（回避策あり）', f('{0} ≤ {1}', O_HIGH, O_MAXHIGH), 'terp-good') + fld('中', O_MED) +
          li('データ照合と承認済み、利用者の96%が教育済み。', 'terp-yes'));
        a.text('terp-o-side', hd('なぜ事前に？') + li('当日はプレッシャーが大きいものです。文書化した基準が「とにかく行こう」や際限のない延期を防ぎます。'));
        oShow(a);
      }, wait: 4600 },
      { line: O_N.at('h3', 'c1'), say: '<b>本番移行</b>では、週末のうちに会社を旧システムから新システムへ切り替えます。最終抽出の間に何も変わらないよう、まず旧システムを凍結します。', run: function (a) {
        oPh(a, [0, 1, 2, 3], 4);
        oRunbook(a, 1, -1);
        a.text('terp-o-side', hd('手順書') + li('各作業に担当者、開始時刻、所要時間、確認方法。') + li('業務部門は金曜夜に転記を止め、受注は紙で受けるか保留にします。'));
        oShow(a);
      }, wait: 4400 },
      { line: O_N.at('c1', 'c2'), say: 'ロードと照合を行い、業務部門が数字を<b>承認</b>します。日曜10:00がgo / no-go会議で、簡単にロールバックできる最後の時点です。', run: function (a) {
        oPh(a, [0, 1, 2, 3], 4);
        oRunbook(a, 6, -1);
        a.text('terp-o-side', hd('ロールバック') + li('go判定までは、旧システムを再開するだけで戻せます。') + li('利用者が新システムで転記した後は、戻すのは非常に困難です。', 'terp-no'));
        oShow(a);
      }, wait: 4400 },
      { line: O_N.at('c3'), say: f('移行リハーサルで所要時間を確認します。{0}時間、{1}時間、{2}時間と短縮し、金曜18:00から月曜02:00までの<b>{3}時間の枠</b>に{4}時間の余裕を持って収まりました。', O_MOCK[0], O_MOCK[1], O_MOCK[2], O_WIN, O_WIN - O_MOCK[2]), run: function (a) {
        oPh(a, [0, 1, 2, 3, 4], -1);
        a.text('terp-o-main', hd('移行リハーサル') + fld('リハーサル1', O_MOCK[0] + ' h', 'terp-bad') + fld('リハーサル2', O_MOCK[1] + ' h') + fld('リハーサル3', O_MOCK[2] + ' h', 'terp-good') +
          fld('時間枠', O_WIN + ' h') + li('リハーサルのたびに最も遅い手順を改善します。ロード単位の拡大、並列ロード、手作業チェックの削減などです。'));
        a.text('terp-o-side', hd('本番前の最終リハーサル') + li('最後のリハーサルは、本番の手順書どおりに、本番のメンバーで、本番の時間帯に行います。'));
        oShow(a);
      }, wait: 4600 },
      { line: O_N.at('c2'), say: 'Go！インターフェースを稼働させ、スモークテストに合格し、月曜08:00にホシサイクルは新しいERPで<b>業務を開始</b>します。', run: function (a) {
        oPh(a, [0, 1, 2, 3, 4], -1);
        oRunbook(a, 8, -1);
        a.text('terp-o-side', hd('初日') + li('最初の受注、最初の出荷、最初の請求書を注意深く見守ります。', 'terp-yes') + li('旧システム：参照のみ。'));
        oShow(a);
      }, wait: 4200 },
      { line: O_N.at('h4', 'h5', 'h6', 't1'), say: f('<b>ハイパーケア</b>：4週間、対策室を設けます。問い合わせは{0} → {1} → {2} → {3}件と減っていきます。本稼働が退屈に感じるまでリハーサルを。', O_HC[0], O_HC[1], O_HC[2], O_HC[3]), run: function (a) {
        oPh(a, [0, 1, 2, 3, 4], -1);
        a.text('terp-o-main', hd('ハイパーケア · 週あたりの問い合わせ件数') + fld('1週目', O_HC[0]) + fld('2週目', O_HC[1]) + fld('3週目', O_HC[2]) + fld('4週目', O_HC[3], 'terp-good') +
          li('その後、通常のサポートに引き継ぎます。'));
        a.text('terp-o-side', hd('多い問い合わせ') + li('「どうやって…？」という質問、アクセス権限、帳票の小さな修正。') + li('その多くはキーユーザーが現場で答えます。', 'terp-yes'));
        oShow(a, 'terp-o-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-rollout': {
      facts: [['2027年問題', '「2027年問題」：SAP ECC 6.0の標準保守の終了（発表どおり2027年末）'], ['アドオン', 'ERPに追加する独自開発プログラム'],
        ['帳票', '業務で使う伝票類や印刷帳票'], ['稟議', '書面の提案を回覧して承認を得ること'], ['現場', '実際に仕事が行われている第一線']],
      pitfalls: ['「念のため」に旧アドオンをすべて作り直す。', '管理職だけでワークショップを行い、現場のユーザーを入れない。', 'コンサルタントの手が空かない2027年まで待つ。',
        'ベンダーの最新の条件を確認せずに延長保守の期限を思い込む。'],
      uses: ['日本企業の多くは新年度の始まり（4月）を本稼働に選びます。', '利用ログを使って、1年間誰も使っていないアドオンを廃止します。'],
      interview: [{ q: '日本の顧客が独自帳票300種類をすべて残したいと言っています。どう対応しますか？', a: '取引先や法律が本当に求める帳票を確認し、顧客のデータで標準機能や電子化の選択肢を示し、明確なオーナーと必要性がある帳票だけを残します。' },
        { q: 'ブラウンフィールドかグリーンフィールドか？', a: 'ブラウンフィールド（コンバージョン）は速く履歴も残りますが、アドオンも残ります。グリーンフィールドはシンプルにするチャンスです。多くはデータを残しつつプロセスを見直す折衷型です。' }]
    },
    'master-data-incident': {
      facts: [['封じ込め', '本格的な修正の前に被害の拡大を止めること'], ['変更履歴', '誰が、いつ、どの項目を、何から何に変えたか'],
        ['ダブルチェックの原則', '変更を別の人が承認すること'], ['データオーナー', 'マスタデータの領域に責任を持つ役割']],
      pitfalls: ['マスタは直したが、転記済みの伝票を忘れる。', 'クレジットノートを使わず、転記済みの請求書を編集する。', 'ユーザーを責めるだけで統制を何も変えない事後レビュー。'],
      uses: ['データ品質ダッシュボード：重複、未入力項目、異常値。', 'ERP内または専用MDMツールでのマスタデータのワークフロー。'],
      interview: [{ q: 'データ障害の最初の1時間に何をするか説明してください。', a: '事実を確認し、責任者を決めて障害を起票し、封じ込め（品目やプロセスをブロック）、影響を受けるチームに連絡し、影響調査クエリを始めます。修正と根本原因はその後です。' }]
    },
    'testing-cutover': {
      facts: [['SIT', 'システム結合テスト：モジュールやインターフェースをまたぐエンドツーエンドの流れ'], ['UAT', '業務部門が承認するユーザー受入テスト'],
        ['本番移行', '旧システムから新システムへの計画的な切り替え'], ['Go / no-go', '合意した基準に照らして判断する会議'], ['ハイパーケア', '本稼働直後の手厚いサポート']],
      pitfalls: ['UATのシナリオをIT部門が書き、業務部門は「見ている」だけ。', '時間を計ったリハーサルがなく、移行が週末に収まらない。',
        'ロールバック地点が明確でない。', '問い合わせがまだ多いのに、決めた日付でハイパーケアを終える。'],
      uses: ['担当者と実績時間を記入する共有シートの移行手順書。', '最初の数週間、キーユーザー、IT部門、ベンダーが集まる対策室。'],
      interview: [{ q: 'go/no-go判定基準には何を含めますか？', a: '重要度別の未解決不具合（例：致命的0件）、承認済みのデータ照合、UATの承認、利用者の教育、テスト済みの移行・ロールバック計画、サポート体制の準備です。' }]
    }
  });
})();
