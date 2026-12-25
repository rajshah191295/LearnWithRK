/* Education & EdTech track: Advanced lessons (level 'adv').
 * Regulations, risks, digital and AI use cases: student data privacy and security, adaptive learning and mastery,
 * and generative AI in education with guardrails and a pilot evaluation.
 * Same conventions as core.js: notes lines found by key, every step paints its full end state, numbers from
 * fixed data with checks that throw, sentences with numbers built with f('text {0}', value).
 * Laws are described by structure only, as of 2026; this is general education, not legal advice.
 * People, companies and figures are fictional examples.
 * CSS: advanced.css (ids tedtech-a*); shared kit classes come from core.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="tedtech-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tedtech-moral hidden' }); };
  var kpi = function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('edtech ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var bar = function (w, t, v) { return '<div class="tedtech-bar ' + t + '" style="position:relative;width:' + Math.max(46, w) + 'px;height:20px;margin-top:3px"><span>' + v + '</span></div>'; };
  var cap = function (t) { return '<div class="tedtech-cap" style="margin-top:5px">' + t + '</div>'; };

  var S = [];

  /* ======================= 1. Student data: privacy and security ======================= */
  var pv = notes('student-data-privacy', [
    ['h1', '# 生徒データ:プライバシーとセキュリティ'],
    ['c1', '生徒データの3つの階層'],
    ['c2', '名簿情報:氏名、クラス、生徒ID'],
    ['c3', '学習記録:成績、活動ログ'],
    ['c4', '機微情報:健康、支援の必要、家庭'],
    ['b1', ''],
    ['h2', '# 法律(構造、2026年時点)'],
    ['l1', '日本:個人情報保護法'],
    ['l2', '米国:FERPA(学校記録)、COPPA(13歳未満)'],
    ['l3', 'EU:GDPR、13〜16歳未満は保護者の同意'],
    ['b2', ''],
    ['h3', '# 管理策'],
    ['k1', '目的を示し、必要最小限だけ集める'],
    ['k2', '役割でアクセス制御:教員は自分のクラスだけ'],
    ['k3', 'ベンダー契約:広告禁止、終了時に削除'],
    ['k4', '漏えいの前に対応計画を作る'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['t1', '子どものデータには最も厳しい配慮を']
  ]);
  /* [tier, examples, risk, tone] */
  var PV = [
    ['名簿情報', '氏名、クラス、生徒ID、写真', '子どもの居場所が分かる', 'blue'],
    ['学習記録', '成績、解答、活動ログ', '何年もレッテルになりうる', 'amber'],
    ['機微情報', '健康、支援の必要、家庭', '漏れると深刻な害', 'red']
  ];
  var PV_CLASSES = 20, PV_PER = 30, PV_SCHOOL = PV_CLASSES * PV_PER, PV_X = PV_SCHOOL / PV_PER, PV_DEL = 30;
  if (PV.length !== 3 || PV_SCHOOL !== 600 || PV_X !== 20) throw new Error('student-data-privacy: data');
  var PV_T = ids('tedtech-a1-t', 3), PV_G = ids('tedtech-a1-g', PV_CLASSES);
  var PV_CH = ['必要最小限', '目的を示す', '役割でアクセス', '期限どおり削除', 'ベンダー契約', '漏えい対応計画'];
  var PV_C = ids('tedtech-a1-k', PV_CH.length);
  var PV_ALL = PV_T.concat(PV_G, PV_C, ['tedtech-a1-gl', 'tedtech-a1-gs', 'tedtech-a1-side', 'tedtech-a1-moral']);
  var PV_GRID = PV_G.join(' ') + ' tedtech-a1-gl tedtech-a1-gs';
  var pvTier = function (a, on) { mark(a, PV_T, on.map(function (k) { return PV_T[k]; }), 'tedtech-on'); mark(a, PV_T, on.length ? PV_T.filter(function (x, k) { return on.indexOf(k) < 0; }) : [], 'tedtech-dim'); };
  /* role: '' none, 'teacher' one class, 'principal' all classes */
  var pvGrid = function (a, role) {
    var on = role === 'teacher' ? [PV_G[0]] : role === 'principal' ? PV_G : [];
    mark(a, PV_G, on, 'tedtech-on');
    a.text('tedtech-a1-gs', role === 'teacher' ? f('教員アカウント:{0}人が見える', PV_PER) : role === 'principal' ? f('校長アカウント:{0}人が見える', PV_SCHOOL) : f('{0}クラス × {1}人', PV_CLASSES, PV_PER));
    tone(a, 'tedtech-a1-gs', role === 'principal' ? 'red' : role === 'teacher' ? 'green' : 'gray');
  };
  var pvChips = function (n) { return PV_C.slice(0, n).join(' '); };
  var pvSide = function (a, html) { a.text('tedtech-a1-side', html); };
  S.push({
    level: 'adv', id: 'student-data-privacy', title: '生徒データ:プライバシーとセキュリティ', pillar: '規制', file: 'student-data.md',
    tag: '学校とEdTech企業は<b>子ども</b>のデータを持っています。何を持っているか、どの法律が適用されるか、害を抑える管理策を知りましょう。',
    code: pv.code,
    html:
      PV.map(function (r, k) {
        return I(PV_T[k], 20, 30 + k * 92, '<b>' + r[0] + '</b><small>' + r[1] + '</small><small>' + r[2] + '</small>', { w: 230, h: 80, cls: 'tedtech-box ' + r[3] + ' hidden' });
      }).join('') +
      I('tedtech-a1-gl', 270, 30, '1つの学校:四角1つが1クラス', { w: 250, cls: 'tedtech-cap hidden' }) +
      PV_G.map(function (id, k) {
        return I(id, 270 + (k % 5) * 50, 56 + Math.floor(k / 5) * 46, String(k + 1), { w: 42, h: 38, cls: 'tedtech-cell tedtech-a1-sq gray hidden' });
      }).join('') +
      I('tedtech-a1-gs', 270, 246, '', { w: 242, cls: 'tedtech-tag gray hidden' }) +
      PV_CH.map(function (t, k) {
        return I(PV_C[k], 20 + k * 128, 322, t, { w: 120, h: 46, cls: 'tedtech-cell purple tedtech-c tedtech-a1-chip hidden' });
      }).join('') +
      I('tedtech-a1-side', 536, 30, '', { w: 244, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-a1-moral', 0, 404, 800, '子どものデータには最も厳しい配慮を:集めすぎず、見せすぎず、期限どおり削除'),
    steps: [
      { line: pv.at('h1', 'c1'), say: 'まず棚卸しから始めます。生徒データは<b>3つの階層</b>に分かれ、下の階層ほど強い保護が必要です。', run: function (a) {
        pvTier(a, []); pvGrid(a, '');
        pvSide(a, hd('なぜ特別なのか') + li('子どもは自分でリスクを判断できません。') + li('学校での利用は多くの場合<b>任意ではありません</b>。生徒はアプリを簡単には断れません。') + li('記録は何年も子どもについて回ります。'));
        paint(a, PV_ALL, PV_T.join(' ') + ' tedtech-a1-side');
      }, wait: 4000 },
      { line: pv.at('c2'), say: '<b>名簿情報</b>は無害に見えますが、氏名・クラス・写真がそろうと学校にいる子どもを特定できます。', run: function (a) {
        pvTier(a, [0]); pvGrid(a, '');
        pvSide(a, hd('名簿情報') + li('ほぼすべてのシステムで必要です(名簿連携、サインオン)。') + li('それでも個人情報です。必要なシステムとだけ共有します。'));
        paint(a, PV_ALL, PV_T.join(' ') + ' tedtech-a1-side');
      }, wait: 3800 },
      { line: pv.at('c3'), say: '成績や活動ログなどの<b>学習記録</b>は、成長した後も長く子どもにレッテル(「数学が苦手」)を貼ってしまいます。', run: function (a) {
        pvTier(a, [1]); pvGrid(a, '');
        pvSide(a, hd('学習記録') + li('<b>示した目的</b>(指導と支援)のためだけに使います。') + li('広告や無関係なプロファイリングには使いません。', 'tedtech-bad') + li('ログの保存期間を決めます。'));
        paint(a, PV_ALL, PV_T.join(' ') + ' tedtech-a1-side');
      }, wait: 4000 },
      { line: pv.at('c4'), say: '健康、特別な支援の必要、家庭の事情などの<b>機微情報</b>は、アクセスできる人を最小にし、最も強く保護します。', run: function (a) {
        pvTier(a, [2]); pvGrid(a, '');
        pvSide(a, hd('機微情報') + li('まず問う:製品に本当に必要か?') + li('必要なら:暗号化し、制限し、すべてのアクセスを記録します。'));
        paint(a, PV_ALL, PV_T.join(' ') + ' tedtech-a1-side');
      }, wait: 4000 },
      { line: pv.at('h2', 'l1'), say: '日本の主な法律は<b>個人情報保護法</b>です。学校は文部科学省のセキュリティガイドラインにも従います。', run: function (a) {
        pvTier(a, []); pvGrid(a, '');
        pvSide(a, hd('日本') + li('この法律はEdTech企業を含む事業者に加え、現在は学校を運営する地方公共団体などの公的機関にも適用されます。') +
          li('文部科学省は学校の情報セキュリティのガイドライン(教育情報セキュリティポリシーに関するガイドライン)を公表しています。'));
        paint(a, PV_ALL, PV_T.join(' ') + ' tedtech-a1-side');
      }, wait: 4400 },
      { line: pv.at('l2', 'l3'), say: '海外で売るとルールが増えます。米国では学校記録の<b>FERPA</b>と13歳未満向けオンラインサービスの<b>COPPA</b>、EUでは<b>GDPR</b>です。', run: function (a) {
        pvTier(a, []); pvGrid(a, '');
        pvSide(a, hd('他の市場') + li('<b>FERPA</b>:米国連邦の教育資金を受ける学校での、教育記録に関する権利。') +
          li('<b>COPPA</b>:13歳未満の子どものデータ収集には、確認可能な保護者の同意が必要。') + li('<b>GDPR</b>:16歳未満(または各国が定める13歳以上の年齢未満)のオンラインサービス利用には保護者の同意。'));
        paint(a, PV_ALL, PV_T.join(' ') + ' tedtech-a1-side');
      }, wait: 4600 },
      { line: pv.at('h3', 'k1', 'k2'), say: f('管理策は被害を抑えます。<b>役割ベースのアクセス</b>なら教員に見えるのは1クラス{0}人。そのアカウントが盗まれても漏れるのは{1}件ではなく{0}件です。', PV_PER, PV_SCHOOL), run: function (a) {
        pvTier(a, []); pvGrid(a, 'teacher');
        pvSide(a, hd('最小権限') + li(f('教員:自分のクラス、{0}人。', PV_PER), 'tedtech-ok') + li(f('校長:学校全体、{0}人。', PV_SCHOOL)) +
          li(f('校長アカウントが盗まれると{0}倍の記録が漏れます。', PV_X), 'tedtech-bad'));
        paint(a, PV_ALL, PV_T.join(' ') + ' ' + PV_GRID + ' ' + pvChips(3) + ' tedtech-a1-side');
        a.flash(PV_G[0]);
      }, wait: 4400 },
      { line: pv.at('k3', 'k4'), say: f('<b>ベンダー契約</b>では広告と転売を禁じ、たとえば契約終了から{0}日以内の削除を求めます。そして必要になる前に<b>漏えい対応計画</b>を訓練します。', PV_DEL), run: function (a) {
        pvTier(a, []); pvGrid(a, 'principal');
        pvSide(a, hd('契約と漏えい対応計画') + li('データはサービス提供のためだけに使う。') + li(f('終了から{0}日以内に削除し、証明する。', PV_DEL)) +
          li('漏えい対応計画:誰が判断し、誰が学校・保護者・当局に、いつまでに知らせるか。'));
        paint(a, PV_ALL, PV_T.join(' ') + ' ' + PV_GRID + ' ' + pvChips(6) + ' tedtech-a1-side');
      }, wait: 4600 },
      { line: pv.at('h4', 't1'), say: '教育ではプライバシーは製品の機能です。教育委員会は他の何よりも<b>先に</b>それを確認します。', run: function (a) {
        pvTier(a, []); pvGrid(a, 'teacher');
        pvSide(a, hd('ベンダーのチェックリスト') + li('階層ごとのデータ棚卸し。') + li('役割ベースのアクセス、暗号化、アクセスログ。') + li('保存と削除のルール。') + li('漏えい対応計画を年1回テスト。'));
        paint(a, PV_ALL, PV_T.join(' ') + ' ' + PV_GRID + ' ' + pvChips(6) + ' tedtech-a1-side tedtech-a1-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Adaptive learning and mastery ======================= */
  var ad = notes('adaptive-learning', [
    ['h1', '# アダプティブ学習と習得'],
    ['g1', 'スキルは前提関係のマップになる'],
    ['g2', '分数 → 比 → 百分率'],
    ['b1', ''],
    ['h2', '# 習得のルール'],
    ['m1', '習得 = 直近5問中4問正解(80%)'],
    ['m2', 'まだ? まず前提スキルを確認'],
    ['m3', '穴を練習してから戻る'],
    ['b2', ''],
    ['h3', '# 間隔をあけた復習'],
    ['r1', '1、3、7、14日後に復習'],
    ['b3', ''],
    ['h4', '# 注意点'],
    ['w1', '問題はスキルに正しくタグ付けする'],
    ['w2', '教員が道筋を見て変更できる'],
    ['w3', '生徒を簡単な課題に閉じ込めない'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', '道筋は変えても、ゴールは変えない']
  ]);
  /* skill nodes: [key, name, x, y] */
  var AD_N = [['fr', '分数', 30, 40], ['de', '小数', 30, 150], ['ra', '比', 220, 40], ['pc', '百分率', 400, 95]];
  var AD_NID = {}; AD_N.forEach(function (r) { AD_NID[r[0]] = 'tedtech-a2-n' + r[0]; });
  var AD_NIDS = AD_N.map(function (r) { return AD_NID[r[0]]; });
  var AD_WR = ['tedtech-a2-wfr', 'tedtech-a2-wfd', 'tedtech-a2-wdp', 'tedtech-a2-wrp'];
  /* answer runs: [skill, label, last five answers (1 = correct)] */
  var AD_RUNS = {
    pc1: ['pc', '百分率、1回目', [1, 0, 0, 1, 0]],
    ra1: ['ra', '比、簡単なチェック', [0, 1, 0, 0, 1]],
    ra2: ['ra', '比、練習の後', [1, 1, 0, 1, 1]],
    pc2: ['pc', '百分率、2回目', [1, 1, 1, 0, 1]]
  };
  var AD_NEED = 4, AD_WIN = 5, AD_DAYS = [1, 3, 7, 14];
  var score = function (k) { return AD_RUNS[k][2].reduce(function (s, v) { return s + v; }, 0); };
  var mastered = function (k) { return score(k) >= AD_NEED; };
  if (score('pc1') !== 2 || score('ra1') !== 2 || score('ra2') !== 4 || score('pc2') !== 4 || mastered('pc1') || mastered('ra1') || !mastered('ra2') || !mastered('pc2') ||
    AD_NEED / AD_WIN !== 0.8 || AD_DAYS[AD_DAYS.length - 1] !== 14) throw new Error('adaptive-learning: data');
  var AD_R = ids('tedtech-a2-r', AD_WIN), AD_D = ids('tedtech-a2-d', AD_DAYS.length);
  var AD_ALL = AD_NIDS.concat(AD_R, AD_D, ['tedtech-a2-rl', 'tedtech-a2-rs', 'tedtech-a2-ax', 'tedtech-a2-dz', 'tedtech-a2-dl', 'tedtech-a2-side', 'tedtech-a2-moral']);
  var AD_ANS = AD_R.join(' ') + ' tedtech-a2-rl tedtech-a2-rs';
  var AD_TL = 'tedtech-a2-ax tedtech-a2-dz tedtech-a2-dl ' + AD_D.join(' ');
  /* node states: { fr: 'green', ... }; missing = gray */
  var adNodes = function (a, st, hot) {
    AD_N.forEach(function (r) { tone(a, AD_NID[r[0]], st[r[0]] || 'gray'); });
    mark(a, AD_NIDS, hot ? [AD_NID[hot]] : [], 'tedtech-on');
  };
  var adRun = function (a, k) {
    var r = AD_RUNS[k], s = score(k), ok = s >= AD_NEED;
    r[2].forEach(function (v, i) { a.text(AD_R[i], v ? '✓' : '✗'); tone(a, AD_R[i], v ? 'green' : 'red'); });
    a.text('tedtech-a2-rl', f('葵 · {0}', r[1]));
    a.text('tedtech-a2-rs', ok ? f('{1}問中{0}問:習得', s, AD_WIN) : f('{1}問中{0}問:まだ', s, AD_WIN));
    tone(a, 'tedtech-a2-rs', ok ? 'green' : 'red');
  };
  var adSide = function (a, html) { a.text('tedtech-a2-side', html); };
  var AD_GRAPH = AD_NIDS.join(' ');
  var AD_TLX = function (d) { return 60 + Math.round(d / 14 * 430); };
  S.push({
    level: 'adv', id: 'adaptive-learning', title: 'アダプティブ学習と習得', pillar: 'デジタルとAI', file: 'adaptive.md',
    tag: 'アダプティブな製品は学習者ごとに<b>道筋</b>を変えます。下にある足りないスキルを見つけ、直してから戻ってきます。',
    code: ad.code,
    html: svg(
        wire(AD_WR[0], 'M 170 66 L 218 66', {}) +
        wire(AD_WR[1], 'M 100 92 L 100 148', {}) +
        wire(AD_WR[2], 'M 170 176 L 470 176 L 470 149', {}) +
        wire(AD_WR[3], 'M 360 66 L 470 66 L 470 93', {})) +
      AD_N.map(function (r) { return I(AD_NID[r[0]], r[2], r[3], '<b>' + r[1] + '</b>', { w: 140, h: 52, cls: 'tedtech-box gray hidden' }); }).join('') +
      I('tedtech-a2-rl', 30, 214, '', { w: 300, cls: 'tedtech-cap hidden' }) +
      AD_R.map(function (id, k) { return I(id, 30 + k * 48, 238, '', { w: 40, h: 38, cls: 'tedtech-cell tedtech-c tedtech-a2-ans gray hidden' }); }).join('') +
      I('tedtech-a2-rs', 280, 244, '', { w: 220, cls: 'tedtech-tag gray hidden' }) +
      I('tedtech-a2-dl', 30, 296, '習得後の間隔をあけた復習(日)', { w: 300, cls: 'tedtech-cap hidden' }) +
      I('tedtech-a2-ax', 60, 340, '', { w: 430, h: 3, cls: 'tedtech-axis hidden' }) +
      I('tedtech-a2-dz', 4, 333, '0日目', { w: 52, cls: 'tedtech-cap hidden' }) +
      AD_DAYS.map(function (d, k) { return I(AD_D[k], AD_TLX(d) - 20, 322, String(d), { w: 40, h: 38, cls: 'tedtech-cell tedtech-a2-day purple hidden' }); }).join('') +
      I('tedtech-a2-side', 536, 30, '', { w: 244, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-a2-moral', 0, 404, 800, '道筋は変えても、ゴールは変えない:全員が同じスキルにたどり着く'),
    steps: [
      { line: ad.at('h1', 'g1'), say: 'アダプティブ学習は<b>スキルマップ</b>から始まります。どのスキルがどれに依存するかです。練習問題はそれぞれ1つのスキルにタグ付けされます。', run: function (a) {
        adNodes(a, {}, '');
        adSide(a, hd('アダプティブ学習') + li('次の問題は学習者の直前の解答で決まります。') + li('ゴールは全員同じ、ルートはそれぞれ。'));
        paint(a, AD_ALL, AD_GRAPH + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 3800 },
      { line: ad.at('g2'), say: '<b>百分率</b>を使うには<b>比</b>が必要で、比には<b>分数</b>が必要です。これが前提スキルです。', run: function (a) {
        adNodes(a, {}, 'pc');
        adSide(a, hd('前提スキル') + li('別のスキルを理解する前に必要なスキル。') + li('つまずいたとき、穴は1段<b>下</b>にあることが多いです。'));
        paint(a, AD_ALL, AD_GRAPH + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 3800 },
      { line: ad.at('h2', 'm1'), say: f('葵(架空)は百分率を練習します。ルールは直近<b>{1}問中{0}問</b>正解で習得。今は{1}問中{2}問なので、まだです。', AD_NEED, AD_WIN, score('pc1')), run: function (a) {
        adNodes(a, { pc: 'red' }, 'pc'); adRun(a, 'pc1');
        adSide(a, hd('習得のルール') + li(f('直近{0}問の移動窓を見ます。', AD_WIN)) + li(f('{1}問中{0}問 = {2}%以上:習得。', AD_NEED, AD_WIN, AD_NEED / AD_WIN * 100)) + li('実際の製品では確率モデルを使うことも多いですが、考え方は同じです。'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_ANS + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4400 },
      { line: ad.at('m2'), say: f('同じ問題を増やす代わりに、システムは前提スキルを確認します。比の簡単なチェック:{1}問中{0}問。<b>穴は比にあります。</b>', score('ra1'), AD_WIN), run: function (a) {
        adNodes(a, { fr: 'green', pc: 'red', ra: 'red' }, 'ra'); adRun(a, 'ra1');
        adSide(a, hd('診断') + li('分数は先月習得済み(緑)。') + li('比:まだなので、百分率はうまくいきません。', 'tedtech-bad'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_ANS + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4400 },
      { line: ad.at('m3'), say: f('葵は比の短いレッスンと練習を受けます。直近5問:<b>{1}問中{0}問</b>。比を習得しました。', score('ra2'), AD_WIN), run: function (a) {
        adNodes(a, { fr: 'green', pc: 'red', ra: 'green' }, 'ra'); adRun(a, 'ra2');
        adSide(a, hd('穴を埋める') + li('足りないスキルの短いレッスン。') + li('窓の中で1問の誤答は許されます。') + li('ゴールは今も百分率です。'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_ANS + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4000 },
      { line: ad.at('m3', 'm1'), say: f('百分率に戻ります:<b>{1}問中{0}問</b>。下の土台が固まったので習得です。', score('pc2'), AD_WIN), run: function (a) {
        adNodes(a, { fr: 'green', pc: 'green', ra: 'green' }, 'pc'); adRun(a, 'pc2');
        adSide(a, hd('ゴールに戻る') + li('葵は1段下がって、また上がってきました。') + li('固定のコースなら、百分率で失敗し続けていたでしょう。', 'tedtech-ok'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_ANS + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4000 },
      { line: ad.at('h3', 'r1'), say: f('習得したスキルも使わないと薄れるため、システムは<b>間隔をあけた復習</b>を組みます。{0}、{1}、{2}、{3}日後と、間隔はだんだん長くなります。', AD_DAYS[0], AD_DAYS[1], AD_DAYS[2], AD_DAYS[3]), run: function (a) {
        adNodes(a, { fr: 'green', pc: 'green', ra: 'green' }, 'pc'); adRun(a, 'pc2');
        adSide(a, hd('間隔をあけた復習') + li('忘れる直前に復習すると記憶が長持ちします。') + li('復習で間違えると、そのスキルは練習に戻ることがあります。'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_ANS + ' ' + AD_TL + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4200 },
      { line: ad.at('h4', 'w1', 'w2', 'w3'), say: 'うまくいく条件は、問題が<b>正しくタグ付け</b>され、教員が道筋を<b>見て変更</b>でき、誰も何週間も簡単な課題に留め置かれないことです。', run: function (a) {
        adNodes(a, { fr: 'green', pc: 'green', ra: 'green' }, '');
        adSide(a, hd('注意点') + li('タグ付けを誤った問題は学習者を間違った道へ送ります。', 'tedtech-bad') + li('教員には各道筋を見る画面と上書き機能が必要です。') +
          li('補習のループに上限を:数回で教員に知らせます。') + li('学習者のグループが不公平に振り分けられていないか確認します。'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_TL + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4400 },
      { line: ad.at('h5', 't1'), say: 'アダプティブ学習が変えるのは<b>ルート</b>で、目的地ではありません。良い問題データ(項目分析から)と教員の監督が信頼につながります。', run: function (a) {
        adNodes(a, { fr: 'green', pc: 'green', ra: 'green' }, '');
        adSide(a, hd('構成要素') + li('前提関係のあるスキルマップ。') + li('スキルにタグ付けされ、pとDを持つ問題。') + li('習得ルールと復習スケジュール。') + li('教員用ダッシュボード。'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_TL + ' tedtech-a2-side tedtech-a2-moral');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Generative AI in education ======================= */
  var ai = notes('genai-in-education', [
    ['h1', '# 教育における生成AI'],
    ['u1', '生徒:ヒント、練習、下書きへのフィードバック'],
    ['u2', '教員:問題の下書き、フィードバック、事務'],
    ['b1', ''],
    ['h2', '# リスク'],
    ['r1', '自信満々の誤答'],
    ['r2', '不正:AIが宿題を書く'],
    ['r3', 'プライバシー:プロンプト内の生徒データ'],
    ['r4', '偏りと頼りすぎ'],
    ['b2', ''],
    ['h3', '# ガードレール'],
    ['g1', 'プロンプトの前に個人情報を除く'],
    ['g2', 'チューターのルール:答えではなくヒント'],
    ['g3', '出力をチェックし、教員が確認'],
    ['b3', ''],
    ['h4', '# みどり塾でのパイロット'],
    ['p1', '作文200本:AIと教員の採点を比較'],
    ['p2', '同じ点62%、1点以内92%'],
    ['p3', 'チューターが答えを丸ごと出した率:3.0% → 0.6%'],
    ['b4', ''],
    ['h5', '# まとめ'],
    ['t1', 'AIが下書きし、人が決める']
  ]);
  var AI_U = [['生徒向け', '段階的なヒント、追加の練習、作文の下書きへのフィードバック', 'blue'], ['教員向け', '問題やルーブリックに沿ったフィードバックの下書き、お便り、指導案', 'green']];
  var AI_R = [['自信満々の誤り', 'red'], ['不正', 'amber'], ['プライバシー', 'purple'], ['偏り、頼りすぎ', 'gray']];
  var AI_G = [['個人情報を除く', 'gray'], ['チューターのルール', 'blue'], ['出力チェック', 'amber'], ['教員の確認', 'green']];
  var AI_P = { essays: 200, exact: 124, within1: 184, chats: 1000, leak0: 30, leak1: 6 };
  var AI_OFF2 = AI_P.essays - AI_P.within1, AI_EX = AI_P.exact / AI_P.essays * 100, AI_W1 = AI_P.within1 / AI_P.essays * 100;
  var AI_L0 = AI_P.leak0 / AI_P.chats * 100, AI_L1 = AI_P.leak1 / AI_P.chats * 100;
  if (AI_OFF2 !== 16 || AI_EX !== 62 || AI_W1 !== 92 || AI_L0 !== 3 || AI_L1 !== 0.6 || AI_P.exact > AI_P.within1) throw new Error('genai-in-education: data');
  var AI_UI = ids('tedtech-a3-u', 2), AI_RI = ids('tedtech-a3-r', 4), AI_GI = ids('tedtech-a3-g', 4), AI_GW = ids('tedtech-a3-gw', 3);
  var AI_ALL = AI_UI.concat(AI_RI, AI_GI, ['tedtech-a3-gl', 'tedtech-a3-l0', 'tedtech-a3-l1', 'tedtech-a3-side', 'tedtech-a3-moral']);
  var aiSide = function (a, html) { a.text('tedtech-a3-side', html); };
  var aiHot = function (a, list) { mark(a, AI_UI.concat(AI_RI, AI_GI), list, 'tedtech-on'); };
  var AI_GX = function (k) { return 20 + k * 128; };
  var AI_BASE = AI_UI.concat(AI_RI).join(' ');
  var AI_PIPE = AI_GI.join(' ') + ' tedtech-a3-gl';
  S.push({
    level: 'adv', id: 'genai-in-education', title: '教育における生成AI', pillar: 'デジタルとAI', file: 'genai.md',
    tag: '生成AIは個別指導や教員の時間節約に役立つ一方、間違えたり、不正を助けたり、データを漏らしたりもします。役立つかどうかは<b>ガードレールと評価</b>で決まります。',
    code: ai.code,
    html: svg(AI_GW.map(function (id, k) { var x = AI_GX(k) + 118; return wire(id, 'M ' + x + ' 254 L ' + (x + 8) + ' 254', {}); }).join('')) +
      AI_U.map(function (r, k) {
        return I(AI_UI[k], 20, 30 + k * 84, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 240, h: 74, cls: 'tedtech-box ' + r[2] + ' hidden' });
      }).join('') +
      AI_R.map(function (r, k) {
        return I(AI_RI[k], 276 + (k % 2) * 124, 30 + Math.floor(k / 2) * 84, '<b>' + r[0] + '</b>', { w: 116, h: 74, cls: 'tedtech-box ' + r[1] + ' hidden' });
      }).join('') +
      I('tedtech-a3-gl', 20, 202, 'ガードレールの流れ:依頼 → 回答', { w: 400, cls: 'tedtech-cap hidden' }) +
      AI_G.map(function (r, k) {
        return I(AI_GI[k], AI_GX(k), 226, '<b>' + r[0] + '</b>', { w: 118, h: 56, cls: 'tedtech-box ' + r[1] + ' hidden' });
      }).join('') +
      I('tedtech-a3-l0', 20, 302, kpi('答えを丸ごと出した率(前)', AI_L0.toFixed(1) + '%', f('{1}件中{0}件のチャット', AI_P.leak0, num(AI_P.chats))), { w: 180, cls: 'tedtech-kpi red hidden' }) +
      I('tedtech-a3-l1', 212, 302, kpi('新しいルールの後', AI_L1.toFixed(1) + '%', f('{1}件中{0}件のチャット', AI_P.leak1, num(AI_P.chats))), { w: 180, cls: 'tedtech-kpi green hidden' }) +
      I('tedtech-a3-side', 536, 30, '', { w: 244, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-a3-moral', 0, 404, 800, 'AIが下書きし、人が決める:信頼する前に測る'),
    steps: [
      { line: ai.at('h1', 'u1'), say: '<b>生徒</b>には、段階的なヒント、尽きない練習、下書きへの素早いフィードバックを提供できます。', run: function (a) {
        aiHot(a, [AI_UI[0]]);
        aiSide(a, hd('生徒の良い使い方') + li('学習者に考えさせるヒント。') + li('ちょうどよいレベルの練習。') + li('教員が最終稿を見る前のフィードバック。'));
        paint(a, AI_ALL, AI_UI[0] + ' tedtech-a3-side');
      }, wait: 3800 },
      { line: ai.at('u2'), say: '<b>教員</b>には、問題、ルーブリックに沿ったフィードバック、家庭へのお便りを下書きし、授業の時間を取り戻します。', run: function (a) {
        aiHot(a, [AI_UI[1]]);
        aiSide(a, hd('教員の良い使い方') + li('小テストの下書き。教員が確認します。') + li('作文へのルーブリックに基づくコメント。') + li('事務:お知らせ、要約、家庭向けの翻訳。'));
        paint(a, AI_ALL, AI_UI.join(' ') + ' tedtech-a3-side');
      }, wait: 3800 },
      { line: ai.at('h2', 'r1', 'r2'), say: 'リスク:モデルは<b>自信満々に間違える</b>ことがあり、生徒は<b>宿題を書かせる</b>こともできます。', run: function (a) {
        aiHot(a, [AI_RI[0], AI_RI[1]]);
        aiSide(a, hd('正確さと誠実さ') + li('誤った説明は誤解を教えてしまいます。', 'tedtech-bad') + li('課題を設計し直す:下書き、口頭確認、授業中の作業。'));
        paint(a, AI_ALL, AI_UI.join(' ') + ' ' + AI_RI.slice(0, 2).join(' ') + ' tedtech-a3-side');
      }, wait: 4000 },
      { line: ai.at('r3', 'r4'), say: 'プロンプトに入力された生徒の氏名や個人情報は<b>プライバシー</b>のリスクです。出力の偏りや<b>頼りすぎ</b>も学びを損ないます。', run: function (a) {
        aiHot(a, [AI_RI[2], AI_RI[3]]);
        aiSide(a, hd('プライバシー、偏り、依存') + li('プロンプトの送信先と、モデルの学習に使われるかを把握します。') + li('出力に不公平な決めつけがないか確認します。') + li('考えるのは学習者自身です。'));
        paint(a, AI_ALL, AI_BASE + ' tedtech-a3-side');
      }, wait: 4000 },
      { line: ai.at('h3', 'g1', 'g2'), say: 'ガードレールは流れ作業です。まず依頼から<b>個人情報を除き</b>、次に<b>チューターのルール</b>を適用します。ヒントと問いかけだけで、答えは丸ごと出しません。', run: function (a) {
        aiHot(a, [AI_GI[0], AI_GI[1]]);
        aiSide(a, hd('モデルの前') + li('氏名を仮の記号に置き換えます。') + li('システム指示:「ヒントで導き、最終的な答えは出さないこと。」'));
        paint(a, AI_ALL, AI_BASE + ' ' + AI_PIPE + ' tedtech-a3-side');
        wires(a, AI_GW, AI_GW.join(' '));
        a.send(AI_GI[0], AI_GI[1], 'Q', 'blue');
      }, wait: 4200 },
      { line: ai.at('g3'), say: 'モデルの後は、<b>出力チェック</b>が丸ごとの答えや不適切な文を捕まえ、成績に関わるものは<b>教員が確認</b>します。', run: function (a) {
        aiHot(a, [AI_GI[2], AI_GI[3]]);
        aiSide(a, hd('モデルの後') + li('自動チェック:完全な解答? 話題外? 不適切?') + li('成績や通知表は教員が確認。') + li('問題を見つけるためにログを残します。'));
        paint(a, AI_ALL, AI_BASE + ' ' + AI_PIPE + ' tedtech-a3-side');
        wires(a, AI_GW, AI_GW.join(' '));
        a.send(AI_GI[2], AI_GI[3], 'A', 'green');
      }, wait: 4200 },
      { line: ai.at('h4', 'p1', 'p2'), say: f('みどり塾(架空)は<b>{0}本の作文</b>でAI採点を試しました。教員と同じ点:{1}%。1点以内:{2}%。2点以上のずれ:{3}本。', AI_P.essays, AI_EX, AI_W1, AI_OFF2), run: function (a) {
        aiHot(a, []);
        var sc = 1;
        aiSide(a, hd('作文のパイロット') + cap(f('同じ点:{0}本({1}%)', AI_P.exact, AI_EX)) + bar(Math.round(AI_P.exact * sc), 'green', String(AI_P.exact)) +
          cap(f('1点以内:{0}本({1}%)', AI_P.within1, AI_W1)) + bar(Math.round(AI_P.within1 * sc), 'blue', String(AI_P.within1)) +
          cap(f('2点以上のずれ:{0}本', AI_OFF2)) + bar(Math.round(AI_OFF2 * sc), 'red', String(AI_OFF2)) +
          li('結論:AIは<b>下書き</b>を書き、最終点は教員が決める。', 'tedtech-ok'));
        paint(a, AI_ALL, AI_BASE + ' ' + AI_PIPE + ' tedtech-a3-side');
        wires(a, AI_GW, AI_GW.join(' '));
      }, wait: 4800 },
      { line: ai.at('p3'), say: f('ヒント型チューターのチャット<b>{0}</b>件も読みました。{1}%で答えを丸ごと出していましたが、ルールを書き直すと<b>{2}%</b>になりました。', num(AI_P.chats), AI_L0.toFixed(1), AI_L1.toFixed(1)), run: function (a) {
        aiHot(a, [AI_GI[1]]);
        aiSide(a, hd('測る、変える、また測る') + li('実際のチャットを抽出し、ラベルを付け、失敗を数える。') + li('1つだけ変えて、測り直す。') + li('テストセットを残し、新しいモデルのたびに確認する。'));
        paint(a, AI_ALL, AI_BASE + ' ' + AI_PIPE + ' tedtech-a3-l0 tedtech-a3-l1 tedtech-a3-side');
        wires(a, AI_GW, AI_GW.join(' '));
      }, wait: 4400 },
      { line: ai.at('h5', 't1'), say: '人が責任を持てる場面でAIを使います。文部科学省は学校での生成AI利用のガイドラインを公表しています(2023年、2024年改訂)。', run: function (a) {
        aiHot(a, []);
        aiSide(a, hd('導入の前に') + li('生徒と教員向けの明確な利用方針。') + li('データとプライバシーの条件を確認。') + li('合否目標のある評価セット。') + li('限界についての教員研修。'));
        paint(a, AI_ALL, AI_BASE + ' ' + AI_PIPE + ' tedtech-a3-l0 tedtech-a3-l1 tedtech-a3-side tedtech-a3-moral');
        wires(a, AI_GW, AI_GW.join(' '));
      }, wait: 4200 }
    ]
  });

  function num(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'student-data-privacy': {
      facts: [['個人情報保護法', '日本の個人情報保護法'], ['FERPA', '生徒の教育記録のプライバシーに関する米国の法律'],
        ['COPPA', '13歳未満の子どものデータをオンラインで集める前に、確認可能な保護者の同意を求める米国の法律'], ['GDPR第8条', 'EUのルール:16歳未満(または各国が13〜16歳の範囲で定める年齢未満)のオンラインサービスには保護者の同意'],
        ['最小権限', '各アカウントは役割に必要なものだけを見られる']],
      pitfalls: ['目的を示さず「後で役立つかも」とデータを集めること。', 'すべての職員アカウントに学校全体へのアクセスを与えること。', '契約終了時の削除について何も書いていないベンダー契約。',
        '学習データを広告や無関係なプロファイリングに使うこと。'],
      uses: ['教育委員会のセキュリティ質問票に答える。', 'EdTech製品のデータ棚卸しと保存方針を書く。'],
      interview: [{ q: '教育委員会から生徒データの守り方を聞かれました。どう答えますか?', a: '階層ごと(名簿情報、学習記録、機微情報)に棚卸しし、サービスに必要なものだけを集め、役割ベースのアクセスで教員には自分のクラスだけを見せ、暗号化とアクセス記録を行い、データはサービス提供だけに使い、契約終了後は決まった期限で削除し、通知手順が明確でテスト済みの漏えい対応計画を持っています。' }]
    },
    'adaptive-learning': {
      facts: [['スキルマップ', 'スキルとその前提関係のグラフ'], ['習得', '学習者がスキルを確実に使える証拠。例:直近5問中4問正解'],
        ['間隔をあけた復習', '間隔を広げながら復習し、忘却を遅らせる'], ['知識トレーシング', '学習者が各スキルを知っている確率を推定するモデル']],
      pitfalls: ['タグ付けを誤った問題が学習者を間違った道へ送る。', '教員への通知がない、終わらない補習ループ。', '教員が見ることも変えることもできないブラックボックスの道筋。'],
      uses: ['数学や語学の練習アプリ。', '学習者がすでに知っている単元を飛ばす企業のコンプライアンス研修。'],
      interview: [{ q: '学習者が百分率で失敗し続けています。アダプティブなシステムは何をすべきですか?', a: '短い診断で前提スキル(比、分数)を確認し、穴を教えてから百分率に戻ります。補習ループには上限を設け、それでもつまずくなら教員に知らせます。' }]
    },
    'genai-in-education': {
      facts: [['ハルシネーション', '言語モデルが出す、流暢だが誤った出力'], ['ガードレール', 'モデルの前後に置き、有害な出力を抑えるルールやチェック'],
        ['評価セット', '変更の前後でシステムを測るための、固定されたラベル付きの例'], ['ヒューマン・イン・ザ・ループ', 'AIの出力が効力を持つ前に人が確認・承認すること']],
      pitfalls: ['教員の確認なしにAIの採点を成績に入れること。', 'データの扱いが不明確なツールに生徒の氏名や詳細を入力すること。', '測定したサンプルではなく、数回のデモで品質を判断すること。'],
      uses: ['練習アプリのヒント型チューター。', '教員が手直しする、ルーブリックに沿ったフィードバックの下書き。', '家庭向けに学校のお知らせを翻訳。'],
      interview: [{ q: 'AIのヒント型チューターが答えを教えてしまわないか、どう確かめますか?', a: '実際のチャットのラベル付きサンプルを作り、チューターが完全な解答を出す頻度を数え、指示を変えるか出力チェックを足してから、同じセットで測り直します。セットはモデル更新のたびの再テスト用に残し、教員が問題を報告できるようログも残します。' }]
    }
  });
})();
