/* Healthcare Data & Privacy track: Advanced lessons (level 'adv'):
 * Japan's rules for health data (APPI, processed information, the Next-Generation Medical Infrastructure Act,
 * security guidelines), ransomware and breach response, and AI on health data.
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below).
 * Every step paints its full end state. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Shared stage kit: core.css (hdp-*); this level: hdp3-* (advanced.css).
 * People, companies and figures are fictional examples. General education, not legal advice; facts as of 2026. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var o = []; for (var k = 0; k < n; k++) o.push(k); return o; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* fill {name} placeholders, so every sentence stays one translatable string */
  var fmt = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="hdp-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var side = function (id, y, w) { return I(id, 800 - 16 - (w || 288), y || 16, '', { w: w || 288, cls: 'card gray hdp-side hidden' }); };
  var tag = function (id, x, y, text, t, w) { return I(id, x, y, text, { w: w, cls: 'hdp-tag ' + (t || 'gray') + ' hidden' }); };
  var node = function (id, x, y, w, ico, title, sub, t, h) {
    return I(id, x, y, '<i class="hdp-ico">' + ico + '</i><b id="' + id + '-b">' + title + '</b>' + (sub !== undefined ? '<small id="' + id + '-s">' + sub + '</small>' : ''),
      { w: w, h: h, cls: 'card hdp-node ' + (t || 'gray') + ' hidden' });
  };
  /* a table: widths[] per column, head[] and rows[][]; cell ids <id>-<row>-<col>, header <id>-h-<col>, row <id>-r<row> */
  var table = function (id, x, y, widths, head, rows) {
    var w = sum(widths) + 3;
    var cell = function (rid, k, v) { return '<span id="' + rid + '-' + k + '" style="width:' + widths[k] + 'px">' + v + '</span>'; };
    return I(id, x, y, '<div class="hdp-tr hdp-th" id="' + id + '-rh">' + head.map(function (v, k) { return cell(id + '-h', k, v); }).join('') + '</div>' +
      rows.map(function (r, i) { return '<div class="hdp-tr" id="' + id + '-r' + i + '">' + r.map(function (v, k) { return cell(id + '-' + i, k, v); }).join('') + '</div>'; }).join(''),
      { w: w, cls: 'hdp-tbl hidden' });
  };
  /* notes panel: rows of [key, text]; at('key', ...) -> line index (or array) */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var list = function (v) { return Array.isArray(v) ? v : v.split(/\s+/).filter(Boolean); };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {}, o = list(on);
    o.forEach(function (k) { keep[k] = 1; });
    var off = list(all).filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (o.length) a.show(o);
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    list(all).forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    list(all).forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Japan's Rules for Health Data ======================= */
  var N1 = notes('hdp-japan-rules', [
    ['h1', '# APPI：健康データは要配慮個人情報'],
    ['p1', '- 取得には事前の同意が必要（例外あり）'],
    ['p2', '- 第三者提供にオプトアウトは使えない'],
    ['', ''],
    ['h2', '# 漏えいは報告が必要'],
    ['p3', '- 1人分でも：個人情報保護委員会へ報告し、本人に通知'],
    ['p4', '- 速報は速やかに、確報は30日以内'],
    ['', ''],
    ['h3', '# 2つの加工情報'],
    ['p5', '- 仮名加工情報：仮名化、社内での分析'],
    ['p6', '- 匿名加工情報：匿名化、提供できる'],
    ['', ''],
    ['h4', '# 次世代医療基盤法'],
    ['p7', '- 認定事業者が匿名加工医療情報を作る'],
    ['p8', '- 患者に事前に通知し、拒否もできる'],
    ['', ''],
    ['h5', '# 安全管理のガイドライン'],
    ['p9', '- 厚労省：医療情報システムのガイドライン'],
    ['p10', '- 経産省・総務省：システム事業者向けガイドライン']
  ]);
  /* breach timeline: [day, label, tone] ; x = AX0 + day * AXS */
  var AX0 = 40, AXS = 13;
  var BT = [[0, '0日目・漏えい発覚', 'red'], [4, '速やかに・速報', 'amber'], [30, '30日目・確報', 'green']];
  var FINAL = BT[2][0], FINAL_BAD = 60;
  if (FINAL !== 30 || AX0 + FINAL * AXS !== 430) throw new Error('hdp-japan-rules: data drifted');
  /* Next-Gen Act flow: [icon, name, sub, x, y, w, tone] */
  var NG = [['🧑', '患者', '事前に通知', 16, 40, 120, 'blue'], ['🏥', '病院', '記録を送る', 16, 190, 120, 'blue'],
    ['🏛️', '認定事業者', '国が認定', 172, 190, 150, 'purple'], ['🎓', '大学', '研究', 358, 120, 120, 'green'], ['🏭', '製薬会社', '医薬品の安全性', 358, 260, 120, 'green']];
  var NGW = ['M 76 104 L 76 188', 'M 136 222 L 170 222', 'M 322 214 C 340 214 340 152 356 152', 'M 322 230 C 340 230 340 292 356 292'];
  var SUMH = ['形態', '外部へ提供？', '患者の同意？', '再識別？'];
  var SUMR = [['個人情報（要配慮）', '同意か例外がある場合のみ', '必要（取得時も提供時も）', '—'],
    ['仮名加工情報', '原則として不可', '社内の新しい用途なら不要', '禁止'],
    ['匿名加工情報', '可（項目を公表）', '不要', '禁止'],
    ['次世代医療基盤法のデータ', '認定事業者を通じて', '通知し、拒否の機会を設ける', '禁止']];
  if (NG.length !== 5 || NGW.length !== 4 || SUMR.length !== 4) throw new Error('hdp-japan-rules: data drifted');
  var A_N = range(NG.length).map(function (k) { return 'hdp3-a-n' + k; });
  var A_NW = range(NGW.length).map(function (k) { return 'hdp3-a-nw' + k; });
  var A_BT = range(BT.length).map(function (k) { return 'hdp3-a-b' + k; });
  var A_BD = range(BT.length).map(function (k) { return 'hdp3-a-bd' + k; });
  var A_ALL = A_N.concat(A_BT, A_BD, ['hdp3-a-cat', 'hdp3-a-acq', 'hdp3-a-rt', 'hdp3-a-who', 'hdp3-a-ps', 'hdp3-a-an', 'hdp3-a-gl', 'hdp3-a-sum', 'hdp3-a-side', 'hdp3-a-moral']);
  var aSide = function (a, html) { a.text('hdp3-a-side', html); };
  var aW = function (a, on) { wires(a, A_NW.concat(['hdp3-a-ax']), on); };
  S.push({
    level: 'adv', id: 'hdp-japan-rules', title: '日本の健康データのルール', pillar: '規制', file: 'japan-rules.md',
    tag: '<b>個人情報保護法</b>では、健康データの取得に同意が必要で、漏えいは1人分でも報告します。特別な加工形態や法律で、安全な共有もできます。',
    code: N1.code,
    html: svg(wire('hdp3-a-ax', 'M ' + AX0 + ' 120 L ' + (AX0 + FINAL * AXS + 30) + ' 120', { marker: 'none' }) +
        NGW.map(function (d, k) { return wire('hdp3-a-nw' + k, d, { cls: k ? 'hdp-ok' : 'dashed', marker: k ? undefined : 'none' }); }).join('')) +
      I('hdp3-a-cat', 16, 16, hd('要配慮個人情報・例') +
        li('<b>病歴</b>') + li('<b>健康診断等の結果</b>') + li('医師・薬剤師による<b>診療や調剤</b>') +
        li('健康以外にも：人種、信条、犯罪の経歴'), { w: 462, cls: 'card purple hidden' }) +
      I('hdp3-a-acq', 16, 16, hd('取得するとき') +
        li('ハナさんが医師に症状を話す：自分の診療のために伝えているので、同意があるとみなされます。', 'hdp-yes') +
        li('クリニックが業者から患者の同意なく診断名のリストを買う：認められません。', 'hdp-no'), { w: 462, cls: 'card blue hidden' }) +
      I('hdp3-a-rt', 16, 16, hd('第三者に提供するとき') +
        li('患者本人の<b>同意</b>', 'hdp-yes') + li('<b>オプトアウト</b>（反対がなければ提供）：要配慮では不可', 'hdp-no') +
        li('<b>例外</b>：法令に基づく場合、同意を得にくい状況での生命の保護、公衆衛生、条件付きの学術研究'),
        { w: 462, cls: 'card amber hidden' }) +
      BT.map(function (b, k) {
        var x = AX0 + b[0] * AXS;
        return I('hdp3-a-bd' + k, x - 7, 113, '', { w: 14, h: 14, cls: 'hdp3-dot ' + b[2] + ' hidden' }) +
          tag('hdp3-a-b' + k, Math.min(Math.max(16, x - 100), 278), k === 1 ? 148 : 76, b[1], b[2], 200);
      }).join('') +
      I('hdp3-a-who', 16, 200, hd('報告する内容') + li('何が漏れたか、何人分か、原因、影響、そして取っている対応。') +
        li(fmt('攻撃など不正な行為が原因の場合、確報の期限は最大{d}日です。', { d: FINAL_BAD })), { w: 462, cls: 'card gray hidden' }) +
      I('hdp3-a-ps', 16, 16, hd('仮名加工情報・仮名化') + '<div class="hdp-cap">森 ハナ、1985-05-12<br>→ PT-4821、1985</div>' +
        li('社内での新しい目的（分析など）に使える', 'hdp-yes') + li('原則として第三者に提供しない', 'hdp-no') + li('再識別を試みない', 'hdp-no'),
        { w: 226, cls: 'card amber hidden' }) +
      I('hdp3-a-an', 252, 16, hd('匿名加工情報・匿名化') + '<div class="hdp-cap">森 ハナ、1985-05-12<br>→ 女性、40代、東京</div>' +
        li('同意なしで他者に提供できる', 'hdp-yes') + li('含まれる項目を公表する', 'hdp-yes') + li('復元できないこと。再識別は禁止', 'hdp-no'),
        { w: 226, cls: 'card green hidden' }) +
      NG.map(function (n, k) { return node('hdp3-a-n' + k, n[3], n[4], n[5], n[0], n[1], n[2], n[6], 64); }).join('') +
      I('hdp3-a-gl', 16, 16, hd('安全管理のガイドライン（3省2ガイドライン）') +
        li('<b>厚生労働省</b>：病院・診療所向けの医療情報システムの安全管理に関するガイドライン') +
        li('<b>経済産業省・総務省</b>：医療情報を扱うシステムを運用する事業者向けのガイドライン') +
        li('内容：リスク評価、アクセス制御、ログ、バックアップ、外部委託、インシデント対応'), { w: 462, cls: 'card blue hidden' }) +
      table('hdp3-a-sum', 16, 16, [118, 114, 120, 106], SUMH, SUMR).replace('hdp-tbl', 'hdp-tbl hdp-wrap') +
      side('hdp3-a-side', 16, 290) +
      moral('hdp3-a-moral', 'データがどの形態かを知る：形態ごとに共有のルールが違う'),
    steps: [
      { line: N1.at('h1'), say: '日本の<b>個人情報保護法</b>は、健康データを特別な区分<b>要配慮個人情報</b>として扱います。', run: function (a) {
        aSide(a, hd('特別な区分') + li('健康に関する情報と、ほかの一部の機微な情報が対象です。') + li('取得と提供に、より厳しいルールがかかります。'));
        paint(a, A_ALL, 'hdp3-a-cat hdp3-a-side'); aW(a, '');
      }, wait: 3600 },
      { line: N1.at('p1'), say: '取得には本人の<b>事前の同意</b>が必要です。医師に症状を話す患者は、診療のために情報を渡しています。', run: function (a) {
        aSide(a, hd('事前の同意') + li('例外もあります。法令に基づく場合や、人の生命を守る場合などです。') + li('同意なく健康データを買うことは、例外に当たりません。', 'hdp-no'));
        paint(a, A_ALL, 'hdp3-a-acq hdp3-a-side'); aW(a, '');
      }, wait: 3800 },
      { line: N1.at('p2'), say: '第三者に提供するには同意か例外が必要です。個人情報保護法の<b>オプトアウト</b>は、このデータには<b>使えません</b>。', run: function (a) {
        aSide(a, hd('オプトアウト') + li('通常の個人情報なら、委員会に届け出て、本人が反対しない限り提供できます。') + li('健康データはこの方法の対象外です。', 'hdp-no'));
        paint(a, A_ALL, 'hdp3-a-rt hdp3-a-side'); aW(a, '');
      }, wait: 3800 },
      { line: N1.at('h2', 'p3', 'p4'), say: fmt('健康データが漏えいした、またはそのおそれがある場合は、<b>1人分</b>でも<b>個人情報保護委員会</b>に報告し、本人に通知します。確報の期限は{d}日以内です。', { d: FINAL }), run: function (a) {
        aSide(a, hd('漏えい等の報告') + li('2022年に施行された改正個人情報保護法から義務になりました。') + li('委員会のガイドラインでは、速報の「速やかに」はおおむね3〜5日とされています。'));
        paint(a, A_ALL, A_BT.concat(A_BD, ['hdp3-a-who', 'hdp3-a-side'])); aW(a, 'hdp3-a-ax');
      }, wait: 4200 },
      { line: N1.at('h3', 'p5'), say: '<b>仮名加工情報</b>なら、会社は<b>社内で新しい目的</b>のためにデータを分析できます。ただし外部には渡せません。', run: function (a) {
        aSide(a, hd('仮名加工情報') + li('氏名や番号を削除するか、置き換えます。') + li('社内では個人情報のままです。') + li('社内の分析やモデル作りに役立ちます。'));
        paint(a, A_ALL, 'hdp3-a-ps hdp3-a-side'); aW(a, '');
      }, wait: 3800 },
      { line: N1.at('p6'), say: '<b>匿名加工情報</b>は、誰かを特定することも元に戻すこともできないように加工した情報です。同意なしで<b>提供できます</b>。', run: function (a) {
        aSide(a, hd('匿名加工情報') + li('厳しい加工基準：識別子の削除、粗くする、珍しい値の削除。') + li('詳しさが減るので、研究によっては使いにくくなります。'));
        paint(a, A_ALL, 'hdp3-a-ps hdp3-a-an hdp3-a-side'); aW(a, '');
      }, wait: 3800 },
      { line: N1.at('h4', 'p7', 'p8'), say: '<b>次世代医療基盤法</b>では、病院が<b>認定事業者</b>に記録を送り、認定事業者が研究用の匿名加工医療情報を作ります。', run: function (a) {
        aSide(a, hd('次世代医療基盤法') + li('患者には事前に通知し、拒否もできます。') + li('事業者は国が認定し、監督します。') + li('2024年の改正で、認定利用事業者向けの仮名加工医療情報もできるようになりました。'));
        paint(a, A_ALL, A_N.concat(['hdp3-a-side'])); aW(a, A_NW);
        a.send('hdp3-a-n1', 'hdp3-a-n2', '▪');
      }, wait: 4200 },
      { line: N1.at('h5', 'p9', 'p10'), say: '安全管理のルールは<b>ガイドライン</b>で示されます。医療機関向けは厚労省、事業者向けは経産省と総務省です。', run: function (a) {
        aSide(a, hd('事業者にとって重要な理由') + li('病院は事業者に、ガイドラインに沿っていることの説明を求めます。') + li('クラウドやSaaSの契約では、どちらがどの項目を担うかを一覧にすることがよくあります。'));
        paint(a, A_ALL, 'hdp3-a-gl hdp3-a-side'); aW(a, '');
      }, wait: 3800 },
      { line: N1.at('h1', 'h3', 'h4'), say: 'プロジェクトの前に問いましょう：<b>このデータはどの形態か</b>？ 形態ごとに、共有と再識別のルールが違います。', run: function (a) {
        aSide(a, hd('覚えておくこと') + li('個人情報：同意か例外。') + li('仮名加工：社内だけ。') + li('匿名加工・次世代医療基盤法のデータ：提供できるが、再識別は絶対にしない。'));
        paint(a, A_ALL, 'hdp3-a-sum hdp3-a-side hdp3-a-moral'); aW(a, '');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Ransomware and Breach Response ======================= */
  var N2 = notes('hdp-ransomware', [
    ['h1', '# 攻撃はよくこう始まる'],
    ['p1', '- パッチが当たっていないVPNやリモート接続機器'],
    ['p2', '- 盗まれたパスワード、フィッシング'],
    ['', ''],
    ['h2', '# 0時間目：封じ込め'],
    ['p3', '- ネットワークを切り離し、証拠を残す'],
    ['p4', '- 紙運用へ：ダウンタイム手順'],
    ['', ''],
    ['h3', '# 1〜5日目：評価と報告'],
    ['p5', '- どのデータか、何人分か、持ち出されたか？'],
    ['p6', '- 個人情報保護委員会へ速報'],
    ['', ''],
    ['h4', '# 復旧'],
    ['p7', '- オフラインのバックアップから戻す'],
    ['p8', '- パスワードのリセット、パッチ、再構築'],
    ['', ''],
    ['h5', '# 30日目：確報、患者への通知'],
    ['p9', '- 分かりやすい通知、コールセンター、注意点'],
    ['', ''],
    ['h6', '# 次の攻撃を防ぐ'],
    ['p10', '- パッチ、多要素認証、オフラインバックアップ、訓練']
  ]);
  /* systems of Midori General Hospital (fictional): [icon, name, restored on day] */
  var SYS = [['🏥', '電子カルテ', 6], ['🧪', '検査', 4], ['💊', '薬剤部', 5], ['🩻', '画像', 9], ['🧾', '医事会計', 12]];
  var ALL_BACK = Math.max.apply(null, SYS.map(function (s) { return s[2]; }));
  var BY_D7 = SYS.filter(function (s) { return s[2] <= 7; }).length;
  var PATIENTS = 48200, GB = 3.2;
  /* timeline: [day, label, tone, row] ; x = TX0 + day * TXS */
  var TX0 = 30, TXS = 14;
  var TL = [[0, '0日目・封じ込め', 'red', 0], [3, '3日目・速報', 'amber', 1], [ALL_BACK, '12日目・システム復旧', 'green', 2], [30, '30日目・確報', 'blue', 1]];
  if (ALL_BACK !== 12 || BY_D7 !== 3 || TX0 + 30 * TXS !== 450) throw new Error('hdp-ransomware: data drifted');
  var B_S = range(SYS.length).map(function (k) { return 'hdp3-b-s' + k; });
  var B_T = range(TL.length).map(function (k) { return 'hdp3-b-t' + k; });
  var B_D = range(TL.length).map(function (k) { return 'hdp3-b-d' + k; });
  var B_ALL = B_S.concat(B_T, B_D, ['hdp3-b-atk', 'hdp3-b-vpn', 'hdp3-b-note', 'hdp3-b-exf', 'hdp3-b-chk', 'hdp3-b-side', 'hdp3-b-moral']);
  var B_W = ['hdp3-b-w0', 'hdp3-b-w1', 'hdp3-b-ax'];
  var bSide = function (a, html) { a.text('hdp3-b-side', html); };
  /* state of systems on a given day: -1 = before the attack (all fine) */
  var bSys = function (a, day) {
    SYS.forEach(function (s, k) {
      var ok = day < 0 || day >= s[2];
      tone(a, B_S[k], ok ? (day < 0 ? 'gray' : 'green') : 'red');
      a.text(B_S[k] + '-s', day < 0 ? '稼働中' : ok ? fmt('{d}日目に復旧', { d: s[2] }) : '暗号化された');
    });
  };
  S.push({
    level: 'adv', id: 'hdp-ransomware', title: 'ランサムウェアと漏えい対応', pillar: 'リスク', file: 'ransomware.md',
    tag: '病院がランサムウェアに襲われたら：数時間で<b>封じ込め</b>、数日で<b>報告</b>、オフラインバックアップから<b>復旧</b>し、侵入口を直します。',
    code: N2.code,
    html: svg(wire('hdp3-b-ax', 'M ' + TX0 + ' 40 L ' + (TX0 + 30 * TXS + 10) + ' 40', { marker: 'none' }) +
        wire('hdp3-b-w0', 'M 126 331 L 148 331', { cls: 'hdp-bad' }) + wire('hdp3-b-w1', 'M 208 298 C 208 270 232 262 232 240', { cls: 'hdp-bad' })) +
      TL.map(function (t, k) {
        var x = TX0 + t[0] * TXS;
        return I('hdp3-b-d' + k, x - 6, 34, '', { w: 12, h: 12, cls: 'hdp3-dot ' + t[2] + ' hidden' }) +
          tag('hdp3-b-t' + k, Math.min(Math.max(16, x - 95), 288), 56 + t[3] * 34, t[1], t[2], 190);
      }).join('') +
      SYS.map(function (s, k) { return node('hdp3-b-s' + k, 16 + k * 93, 174, 90, s[0], s[1], '稼働中', 'gray', 64); }).join('') +
      node('hdp3-b-atk', 16, 300, 110, '🕵️', '攻撃者', '海外から', 'red', 62) +
      node('hdp3-b-vpn', 150, 300, 118, '🛜', 'VPN機器', 'パッチ未適用', 'amber', 62) +
      I('hdp3-b-note', 290, 300, '🔒 <b>ファイルを暗号化した。</b>72時間以内に払わなければ患者データを公開する。', { w: 188, cls: 'card red hdp3-note hidden' }) +
      I('hdp3-b-exf', 290, 300, fmt('<b>{g} GB 持ち出し</b><br>患者{p}人分の記録', { g: GB, p: PATIENTS.toLocaleString('en-US') }), { w: 188, cls: 'card red hdp3-note hidden' }) +
      I('hdp3-b-chk', 16, 250, hd('次の攻撃を防ぐ') + '<div class="row hdp3-chips"><span class="chip green">VPN機器にパッチ</span><span class="chip green">全体に多要素認証</span>' +
        '<span class="chip green">オフラインバックアップ</span><span class="chip green">ダウンタイム訓練</span><span class="chip green">業者接続の一覧</span></div>', { w: 462, cls: 'card green hidden' }) +
      side('hdp3-b-side', 16, 290) +
      moral('hdp3-b-moral', '起きる前提で：オフラインバックアップ、紙運用の訓練、報告の準備'),
    steps: [
      { line: N2.at('h1', 'p1', 'p2'), say: 'みどり総合病院（架空）。攻撃者は<b>一度もパッチが当てられていないVPN機器</b>から侵入しました。よくある侵入口です。', run: function (a) {
        bSys(a, -1);
        bSide(a, hd('侵入経路') + li('業者が保守に使うリモート接続機器。') + li('多要素認証のない、盗まれた・弱いパスワード。') + li('職員へのフィッシングメール。'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-atk', 'hdp3-b-vpn', 'hdp3-b-side'])); wires(a, B_W, 'hdp3-b-w0 hdp3-b-w1');
        a.send('hdp3-b-atk', 'hdp3-b-vpn', '☠');
      }, wait: 3800 },
      { line: N2.at('h1'), say: '週末のうちにランサムウェアが全システムを<b>暗号化</b>し、メッセージを残します：払え、さもなければ患者データを公開する。', run: function (a) {
        bSys(a, 0);
        bSide(a, hd('二重恐喝') + li('攻撃者はシステムを暗号化する<b>前に</b>、データを持ち出します。') + li('診療の危機であり、同時に情報漏えいでもあります。', 'hdp-no'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-atk', 'hdp3-b-vpn', 'hdp3-b-note', 'hdp3-b-side'])); wires(a, B_W, 'hdp3-b-w0 hdp3-b-w1');
        a.flash(B_S.join(' '));
      }, wait: 3800 },
      { line: N2.at('h2', 'p3', 'p4'), say: '0時間目：<b>封じ込め</b>。ネットワークを切り離し、ログを証拠として残し、<b>紙運用</b>に切り替えて診療を続けます。', run: function (a) {
        bSys(a, 0);
        bSide(a, hd('ダウンタイム') + li('紙のカルテと指示票。事前に練習しておきます。') + li('救急患者の一部を他院に回すこともあります。') + li('まだ端末を初期化しない：証拠が必要です。'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-vpn', 'hdp3-b-side', 'hdp3-b-t0', 'hdp3-b-d0'])); wires(a, B_W, 'hdp3-b-ax');
      }, wait: 3800 },
      { line: N2.at('h3', 'p5'), say: fmt('評価：ログから<b>{g} GB</b>の持ち出しが分かりました。約<b>{p}</b>人分の患者です。', { g: GB, p: PATIENTS.toLocaleString('en-US') }), run: function (a) {
        bSys(a, 0);
        bSide(a, hd('答えるべき問い') + li('どのデータか？何人分か？持ち出されたのか、暗号化だけか？') + li('早い段階でフォレンジックの専門家とサイバー保険会社を呼びます。'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-exf', 'hdp3-b-side', 'hdp3-b-t0', 'hdp3-b-d0'])); wires(a, B_W, 'hdp3-b-ax');
      }, wait: 3800 },
      { line: N2.at('p6'), say: '健康データなので報告が必要です。すべてが分かる前に、数日のうちに<b>速報</b>を委員会へ送ります。', run: function (a) {
        bSys(a, 2);
        bSide(a, hd('早めに報告') + li('「漏えいのおそれ」でも報告の対象です。') + li('厚生労働省と警察にも連絡し、院内の規程にも従います。'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-exf', 'hdp3-b-side']).concat(B_T.slice(0, 2), B_D.slice(0, 2))); wires(a, B_W, 'hdp3-b-ax');
      }, wait: 3800 },
      { line: N2.at('h4', 'p7', 'p8'), say: fmt('攻撃者が届かなかった<b>オフラインバックアップ</b>から復旧します。{t}システム中{n}が1週間以内に戻り、{d}日目までに全部戻りました。', { n: BY_D7, t: SYS.length, d: ALL_BACK }), run: function (a) {
        bSys(a, ALL_BACK);
        bSide(a, hd('安全に戻す') + li('クリーンに再構築し、全パスワードをリセットし、まず侵入口にパッチを当てます。') + li('使えるバックアップがなかった病院は、復旧に何か月もかかっています。', 'hdp-no'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-side']).concat(B_T.slice(0, 3), B_D.slice(0, 3))); wires(a, B_W, 'hdp3-b-ax');
        a.flash(B_S.join(' '));
      }, wait: 4000 },
      { line: N2.at('h5', 'p9'), say: '30日目までに<b>確報</b>を送り、何が起きたか、何に注意すべきかを患者に分かりやすく伝えます。', run: function (a) {
        bSys(a, ALL_BACK);
        bSide(a, hd('患者への説明') + li('平易な言葉で：どのデータか、どんなリスクか、何をしているか。') + li('コールセンターとウェブページを、分かりやすい日本語で。') + li('黙っていたり遅れたりすると、攻撃そのものより早く信頼を失います。', 'hdp-no'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-side']).concat(B_T, B_D)); wires(a, B_W, 'hdp3-b-ax');
      }, wait: 4000 },
      { line: N2.at('h2', 'h4'), say: '身代金を払っても、使える鍵やデータ削除の<b>保証はありません</b>。次の攻撃の資金にもなります。当局は支払わないよう求めています。', run: function (a) {
        bSys(a, 0);
        bSide(a, hd('払うべきか') + li('復号ツールの多くは失敗するか、遅いです。') + li('持ち出されたデータは、どのみち売られることがあります。') + li('停止期間を本当に短くするのは、バックアップと訓練です。', 'hdp-yes'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-note', 'hdp3-b-side'])); wires(a, B_W, '');
      }, wait: 3800 },
      { line: N2.at('h6', 'p10'), say: '次の攻撃を<b>防ぐ</b>：リモート接続機器へのパッチ、全体の多要素認証、オフラインバックアップ、定期的なダウンタイム訓練。', run: function (a) {
        bSys(a, ALL_BACK);
        bSide(a, hd('基本でほとんどの攻撃は防げる') + li('業者の接続をすべて一覧にします。') + li('バックアップの実行だけでなく、完全な復元をテストします。'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-chk', 'hdp3-b-side', 'hdp3-b-moral'])); wires(a, B_W, '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. AI on Health Data ======================= */
  var N3 = notes('hdp-ai-safeguards', [
    ['h1', '# AIと健康データが出会う場所'],
    ['p1', '- モデルの学習、職員向けチャットボット、AI書記'],
    ['', ''],
    ['h2', '# リスク1：データが外部ツールへ'],
    ['p2', '- 看護師が記録を公開チャットボットに貼り付ける'],
    ['', ''],
    ['h3', '# リスク2：モデルが覚えてしまう'],
    ['p3', '- 珍しい症例を記憶；「彼女はデータに含まれていた？」'],
    ['', ''],
    ['h4', '# リスク3：不公平な結果'],
    ['p4', '- あるグループの例が少ない → 精度が下がる'],
    ['', ''],
    ['h5', '# 学習の安全策'],
    ['p5', '- 最小限のデータ、非識別化、安全な分析環境'],
    ['p6', '- 連合学習：データではなくモデルが移動する'],
    ['p7', '- 差分プライバシーと合成データ'],
    ['', ''],
    ['h6', '# ツールの安全策'],
    ['p8', '- 承認済みツール；入力は学習に使わせない'],
    ['p9', '- すべての出力を臨床医が確認']
  ]);
  var USES = [['🧠', 'モデルを学習', '過去の記録で'], ['💬', '職員チャットボット', '質問に答える'], ['🎙️', 'AI書記', '診察記録を書く']];
  /* accuracy test by group: [group, correct, total] */
  var ACC = [['グループA', 460, 500], ['グループB', 78, 100]];
  var accP = function (g) { return Math.round(100 * g[1] / g[2]); };
  var BAR_MAX = 290;
  /* differential privacy: a count query answered three times with noise */
  var DP_TRUE = 37, DP_NOISE = [2, -1, 3];
  var DP_ANS = DP_NOISE.map(function (n) { return DP_TRUE + n; });
  /* federated learning: [icon, name, x, y] */
  var FL = [['🏥', '病院A', 16, 260], ['🏥', '病院B', 184, 260], ['🏥', '病院C', 352, 260]];
  if (accP(ACC[0]) !== 92 || accP(ACC[1]) !== 78 || DP_ANS.join(',') !== '39,36,40' || USES.length !== 3) throw new Error('hdp-ai-safeguards: data drifted');
  var C_U = range(USES.length).map(function (k) { return 'hdp3-c-u' + k; });
  var C_F = range(FL.length).map(function (k) { return 'hdp3-c-f' + k; });
  var C_FW = range(FL.length).map(function (k) { return 'hdp3-c-fw' + k; });
  var C_B = ['hdp3-c-b0', 'hdp3-c-b1', 'hdp3-c-l0', 'hdp3-c-l1'];
  var C_ALL = C_U.concat(C_F, C_B, ['hdp3-c-nurse', 'hdp3-c-bot', 'hdp3-c-ok', 'hdp3-c-model', 'hdp3-c-ask', 'hdp3-c-min', 'hdp3-c-srv', 'hdp3-c-dp', 'hdp3-c-tool', 'hdp3-c-sum', 'hdp3-c-side', 'hdp3-c-moral']);
  var C_W = C_FW.concat(['hdp3-c-w0', 'hdp3-c-w1']);
  var cSide = function (a, html) { a.text('hdp3-c-side', html); };
  var SUMH3 = ['手法', '防げること', '代償'];
  var SUMR3 = [['非識別化＋安全な分析環境', 'コピーの拡散、突き合わせ', '詳しさが減る'], ['連合学習', '病院間でのデータ移動', '作るのが難しい'],
    ['差分プライバシー', '1人の患者について知られること', '精度が少し下がる'], ['合成データ', 'テストで本物の記録が見えること', '珍しい症例を拾えないことがある'], ['承認済みツール＋確認', 'チャットボットへの漏えい、危険な出力', '手順と教育']];
  S.push({
    level: 'adv', id: 'hdp-ai-safeguards', title: '健康データとAI：リスクと安全策', pillar: 'AI', file: 'ai-safeguards.md',
    tag: 'AIは健康データの漏えいや悪用に新しい道を加えます。<b>ツール</b>経由、覚えてしまう<b>モデル</b>経由、そして<b>不公平な</b>結果です。',
    code: N3.code,
    html: svg(FL.map(function (f, k) { return wire('hdp3-c-fw' + k, 'M 245 112 C 245 180 ' + (f[2] + 55) + ' 190 ' + (f[2] + 55) + ' 258', { cls: 'hdp-ok' }); }).join('') +
        wire('hdp3-c-w0', 'M 136 92 L 300 92', { cls: 'hdp-bad' }) + wire('hdp3-c-w1', 'M 136 112 C 200 150 250 190 300 214', { cls: 'hdp-ok' })) +
      USES.map(function (u, k) { return node('hdp3-c-u' + k, 16 + k * 156, 60, 150, u[0], u[1], u[2], 'blue', 72); }).join('') +
      node('hdp3-c-nurse', 16, 70, 120, '👩‍⚕️', '看護師', '忙しい勤務中', 'blue', 64) +
      node('hdp3-c-bot', 300, 60, 178, '🌐', '公開チャットボット', '入力が保存されうる', 'red', 64) +
      node('hdp3-c-ok', 300, 186, 178, '✅', '承認済みツール', '契約：学習に使わない', 'green', 64) +
      node('hdp3-c-model', 16, 60, 160, '🧠', '学習済みモデル', '記録から学習', 'purple', 70) +
      I('hdp3-c-ask', 200, 60, hd('攻撃者がモデルに質問') + li('「珍しい病気の81歳の女性は、学習データに入っていましたか？」') +
        li('珍しい症例を記憶したモデルは、彼女を特定させてしまうことがあります。', 'hdp-no'), { w: 278, cls: 'card red hidden' }) +
      I('hdp3-c-l0', 16, 140, ACC[0][0] + '<small>' + fmt('{t}件中{c}件', { c: ACC[0][1], t: ACC[0][2] }) + '</small>', { w: 110, h: 40, cls: 'hdp-blab hdp3-lab hidden' }) +
      I('hdp3-c-l1', 16, 210, ACC[1][0] + '<small>' + fmt('{t}件中{c}件', { c: ACC[1][1], t: ACC[1][2] }) + '</small>', { w: 110, h: 40, cls: 'hdp-blab hdp3-lab hidden' }) +
      I('hdp3-c-b0', 140, 140, '<span>' + accP(ACC[0]) + '%</span>', { w: Math.round(BAR_MAX * accP(ACC[0]) / 100), h: 40, cls: 'hdp-bar green hidden' }) +
      I('hdp3-c-b1', 140, 210, '<span>' + accP(ACC[1]) + '%</span>', { w: Math.round(BAR_MAX * accP(ACC[1]) / 100), h: 40, cls: 'hdp-bar red hidden' }) +
      I('hdp3-c-min', 16, 40, hd('学習の前に') + li('モデルに必要な項目だけ', 'hdp-yes') + li('仮名化または非識別化', 'hdp-yes') +
        li('学習は安全な分析環境の中で', 'hdp-yes') + li('この目的の法的根拠を先に確認', 'hdp-yes'), { w: 462, cls: 'card green hidden' }) +
      node('hdp3-c-srv', 180, 40, 130, '🧠', 'モデルサーバー', 'モデルを配る', 'purple', 72) +
      FL.map(function (f, k) { return node('hdp3-c-f' + k, f[2], f[3], 110, f[0], f[1], 'データは残る', 'blue', 64); }).join('') +
      I('hdp3-c-dp', 16, 40, hd('差分プライバシー') + '<div class="hdp-cap">3病棟のHIV患者は何人？</div>' +
        '<div class="row hdp3-chips">' + DP_ANS.map(function (v) { return '<span class="chip amber">' + v + '</span>'; }).join('') + '</div>' +
        li('回答ごとに、少しだけランダムなノイズを加えます。') + li('傾向は役に立つまま。1人の患者で答えが目に見えて変わることはありません。'), { w: 462, cls: 'card amber hidden' }) +
      I('hdp3-c-tool', 16, 40, hd('AIツールのルール') + li('病院が承認し、契約したツールだけを使う。') + li('入力は事業者のモデルの学習に使わせない。') +
        li('データがどこで処理・保存されるかを把握する。') + li('AIが書いた記録は、カルテに入る前に必ず臨床医が確認する。'), { w: 462, cls: 'card blue hidden' }) +
      table('hdp3-c-sum', 16, 16, [168, 170, 120], SUMH3, SUMR3).replace('hdp-tbl', 'hdp-tbl hdp-wrap') +
      side('hdp3-c-side', 16, 290) +
      moral('hdp3-c-moral', '役立つところでAIを使う：最小限のデータ、承認済みツール、人の確認'),
    steps: [
      { line: N3.at('h1', 'p1'), say: 'AIと健康データが出会う主な場面は3つ：モデルの<b>学習</b>、職員向け<b>チャットボット</b>、診察記録を書く<b>AI書記</b>です。', run: function (a) {
        cSide(a, hd('それぞれに新しいリスク') + li('外部ツールへ流れるデータ。') + li('覚えてしまうモデル。') + li('一部の患者に不利な結果。'));
        paint(a, C_ALL, C_U.concat(['hdp3-c-side'])); wires(a, C_W, '');
      }, wait: 3600 },
      { line: N3.at('h2', 'p2'), say: 'リスク1：忙しい看護師が、患者の記録を<b>公開チャットボット</b>に貼り付けます。データは病院の外に出てしまいました。', run: function (a) {
        cSide(a, hd('シャドーAI') + li('公開ツールは入力を保存したり、学習に使ったり、海外に保存したりすることがあります。', 'hdp-no') + li('禁止だけでは解決しません。仕事に使える<b>承認済みツール</b>を職員に用意します。', 'hdp-yes'));
        paint(a, C_ALL, 'hdp3-c-nurse hdp3-c-bot hdp3-c-ok hdp3-c-side'); wires(a, C_W, 'hdp3-c-w0 hdp3-c-w1');
        a.send('hdp3-c-nurse', 'hdp3-c-bot', '📄');
      }, wait: 3800 },
      { line: N3.at('h3', 'p3'), say: 'リスク2：モデルは珍しい記録を<b>記憶</b>することがあります。攻撃者は、ある人が学習データにいたかを試せます。', run: function (a) {
        cSide(a, hd('メンバーシップ推論') + li('HIVクリニックの学習データにいたと分かるだけで、すでに何かが明らかになります。') + li('珍しい症例と小さなデータセットが最も危険です。', 'hdp-no'));
        paint(a, C_ALL, 'hdp3-c-model hdp3-c-ask hdp3-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: N3.at('h4', 'p4'), say: fmt('リスク3：例が少ないグループでは、モデルの成績が落ちます。グループAは<b>{a}%</b>正解、グループBは<b>{b}%</b>だけです。', { a: accP(ACC[0]), b: accP(ACC[1]) }), run: function (a) {
        cSide(a, hd('公平性もプライバシーの話') + li('記録の少ないグループは、モデルから劣ったケアを受けます。') + li('公開前にグループごとの精度を測り、その後も測り続けます。'));
        paint(a, C_ALL, C_B.concat(['hdp3-c-side'])); wires(a, C_W, '');
      }, wait: 4000 },
      { line: N3.at('h5', 'p5'), say: '学習の安全策は基本から：<b>最小限のデータ</b>、非識別化、<b>安全な分析環境</b>の中で、法的根拠を確認して。', run: function (a) {
        cSide(a, hd('まず問う') + li('モデルに本当に生年月日が必要？年代だけで足りる？') + li('AIの学習は利用目的と同意の範囲内？'));
        paint(a, C_ALL, 'hdp3-c-min hdp3-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: N3.at('p6'), say: '<b>連合学習</b>：モデルが各病院へ行き、そこで学習します。戻ってくるのはモデルの更新だけで、記録は戻りません。', run: function (a) {
        cSide(a, hd('モデルが移動する') + li('病院がデータを共有できないときに役立ちます。') + li('更新からも少し漏れることがあるので、ほかの安全策と組み合わせることが多いです。'));
        paint(a, C_ALL, C_F.concat(['hdp3-c-srv', 'hdp3-c-side'])); wires(a, C_W, C_FW);
        C_F.forEach(function (f, k) { a.later(k * 300, function () { a.send('hdp3-c-srv', f, '🧠'); }); });
      }, wait: 4000 },
      { line: N3.at('p7'), say: fmt('<b>差分プライバシー</b>は回答ごとに少しノイズを加えます。本当の数は{t}ですが、システムは{x}、{y}、{z}と答えます。', { t: DP_TRUE, x: DP_ANS[0], y: DP_ANS[1], z: DP_ANS[2] }), run: function (a) {
        cSide(a, hd('さらに2つの手法') + li('<b>差分プライバシー</b>：1人の存在がどの結果もほとんど変えないという数学的な保証。') + li('<b>合成データ</b>：似た傾向を持つ作り物の記録。システムのテストに向いています。'));
        paint(a, C_ALL, 'hdp3-c-dp hdp3-c-side'); wires(a, C_W, '');
      }, wait: 4000 },
      { line: N3.at('h6', 'p8', 'p9'), say: 'ツールの安全策：契約のある<b>承認済み</b>サービス、入力を学習に使わせないこと、すべての出力の<b>臨床医による確認</b>。', run: function (a) {
        cSide(a, hd('AI書記') + li('診察を録音していること、その理由を患者に伝える。') + li('記録が承認されたら音声を削除する。') + li('カルテの責任は医師に残る。'));
        paint(a, C_ALL, 'hdp3-c-tool hdp3-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: N3.at('h5', 'h6'), say: '1つの手法ですべては解決しません。<b>組み合わせ</b>、それぞれの代償を受け入れます。', run: function (a) {
        cSide(a, hd('選び方') + li('最小限のデータと安全な分析環境から始める。') + li('データを動かせないときや結果を公開するときは、連合学習や差分プライバシーを加える。'));
        paint(a, C_ALL, 'hdp3-c-sum hdp3-c-side hdp3-c-moral'); wires(a, C_W, '');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hdp-japan-rules': {
      facts: [
        ['APPI', '個人情報の保護に関する法律（個人情報保護法）。日本の中心的なプライバシー法'],
        ['要配慮個人情報', '要配慮個人情報。病歴や健康診断等の結果を含み、取得には事前の同意が必要'],
        ['仮名加工情報', '仮名加工情報。社内では新しい目的にも使えるが、原則として第三者に提供しない'],
        ['匿名加工情報', '匿名加工情報。個人を特定できず復元もできない。項目を公表すれば提供できる'],
        ['次世代医療基盤法', '次世代医療基盤法。認定事業者が匿名加工医療情報（2024年からは仮名加工医療情報も）を作る'],
        ['3省2ガイドライン', '医療機関向けの厚労省ガイドラインと、事業者向けの経産省・総務省ガイドライン（医療情報の安全管理）']
      ],
      pitfalls: [
        '健康データにオプトアウトを使う：認められていません。',
        'すべての事実がそろうまで、委員会への速報を待つ。',
        '仮名加工情報を、自由に売ったり提供したりできるように扱う。',
        '個人情報保護法を確認せずに、EUや米国のルールを日本の案件に持ち込む。'
      ],
      uses: [
        '病院と製薬会社のデータ案件で、法的な方法を選ぶ。',
        'インシデント対応計画の報告の章を書く。',
        'ガイドラインに基づく、病院の事業者向けセキュリティチェックリストに回答する。'
      ],
      interview: [
        { q: '仮名加工情報と匿名加工情報の違いは？', a: '仮名加工情報は、ほかの情報と照合すれば元に戻せる情報で、新しい目的も含め社内で使います。原則として第三者には提供しません。匿名加工情報は誰も特定できず復元もできない情報で、項目を公表すれば提供できます。' },
        { q: 'クリニックが患者1人の検査結果を漏えいした。報告は必要？', a: 'はい。要配慮個人情報の漏えい、またはそのおそれがある場合は、人数にかかわらず委員会に報告し、本人に通知します。' }
      ]
    },
    'hdp-ransomware': {
      facts: [
        ['ランサムウェア', 'システムを暗号化し、鍵と引き換えに支払いを要求するマルウェア'],
        ['二重恐喝', '暗号化の前にデータを持ち出し、公開すると脅すこと'],
        ['ダウンタイム手順', 'システム停止中も診療を続けるための、練習済みの紙の手順'],
        ['オフライン（改ざん不能）バックアップ', '攻撃者が届かず変更もできない、ネットワークから切り離したコピー'],
        ['速報・確報', '個人情報保護法に基づく委員会への報告：速報は速やかに、確報は30日以内（不正な行為なら60日）']
      ],
      pitfalls: [
        '同じネットワーク上にあり、ほかと一緒に暗号化されるバックアップ。',
        '完全な復元を一度もテストしない。',
        '証拠を集める前に端末を初期化する。',
        'パッチ適用のとき、業者のリモート接続機器を忘れる。'
      ],
      uses: [
        '病院のインシデント対応手順書を書く。',
        '医師、IT、経営層で机上訓練を行う。',
        '業者のリモート保守接続を見直す。'
      ],
      interview: [
        { q: '病院がランサムウェアに襲われたら、最初の3つの行動は？', a: 'ネットワークを切り離して封じ込め、証拠を残し、ダウンタイム手順に切り替えて診療を続けます。そのうえで影響を受けたデータを評価し、報告を準備します。' },
        { q: 'オフラインバックアップがなぜそれほど大事？', a: '攻撃者はオンラインのバックアップも暗号化・削除しようとします。届かないコピーがあれば、支払わずに数か月ではなく数日で復旧できます。' }
      ]
    },
    'hdp-ai-safeguards': {
      facts: [
        ['シャドーAI', '職員が承認されていないAIツールに業務データを入れること'],
        ['メンバーシップ推論', 'ある人の記録がモデルの学習データにあったかを試す攻撃'],
        ['連合学習', '各拠点で共有モデルを学習し、データの代わりに更新を送ること'],
        ['差分プライバシー', '調整したノイズを加え、1人の存在がどの結果もほとんど変えないようにすること'],
        ['合成データ', '本物のデータの傾向をまねた作り物の記録。テストや開発に使う']
      ],
      pitfalls: [
        '承認済みツールを用意せずにAIを禁止し、結局職員が公開ツールを使う。',
        '数項目で足りるのに、記録全体で学習する。',
        '本物の珍しい症例を写していないか確認せずに、合成データをリスクなしと呼ぶ。',
        '患者グループごとの精度を測らずにモデルを公開する。'
      ],
      uses: [
        '生成AIツールの院内ポリシーを書く。',
        '事業者のAI書記の契約とデータの流れを確認する。',
        '記録を動かさずに複数病院のモデルを作る。'
      ],
      interview: [
        { q: '学習済みモデルはどうやって患者データを漏らす？', a: '珍しい記録を記憶して出力に出したり、ある人が学習データにいたかを攻撃者に推測させたりします。最小限のデータ、非識別化、差分プライバシーで減らせます。' },
        { q: 'クリニックが生成AIの書記を使いたい。何を確認する？', a: '承認された契約、入力を学習に使わないこと、処理・保存の場所、患者への通知、承認後の音声削除、そしてすべての記録を臨床医が確認すること。' }
      ]
    }
  });
})();
