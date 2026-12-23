/* MLOps track — Intermediate lessons: data versioning, model registry, ML testing, batch vs online scoring.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data declared next to each lesson (with a check that
 * throws if it drifts), and every step sets its end state directly (a.later runs immediately while
 * fast-forwarding), so a deep link lands on the same picture as live playback.
 * CSS: intermediate.css (dmo-m-*); it also reuses the track's mlo-box / mlo-tick / mlo-dot look.
 * Every element id is prefixed dmo-m- (the helpers below add the prefix). */
(function () {
  'use strict';
  var PRE = 'dmo-m-';
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* 'a b c' (short fixed keys, never display text) -> prefixed id list */
  var q = function (s) { return (Array.isArray(s) ? s : String(s).trim().split(/\s+/)).map(function (x) { return PRE + x; }); };
  var idA = function (s) { return ' id="' + PRE + s + '"'; };
  var I = function (id, x, y, html, o) { return LL.item(PRE + id, x, y, html, o); };
  var wire = function (id, d, o) { return LL.wire(PRE + id, d, o); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b>' + title + '</b><small' + idA(id + '-s') + '>' + sub + '</small>', { w: w, h: h, cls: 'mlo-box ' + (cls || 'gray') });
  };
  /* the step API with ids prefixed automatically */
  var wrap = function (a) {
    var b = {
      instant: a.instant,
      show: function (s) { a.show(q(s)); }, hide: function (s) { a.hide(q(s)); },
      add: function (s, c) { a.add(q(s), c); }, rm: function (s, c) { a.rm(q(s), c); },
      set: function (s, h) { a.set(q(s), h); }, text: function (s, h) { a.text(q(s), h); },
      css: function (s, p, v) { a.css(q(s), p, v); }, move: function (s, x, y) { a.move(q(s), x, y); },
      draw: function (s) { a.draw(q(s)); }, flash: function (s, c) { a.flash(q(s), c); },
      later: function (ms, fn) { a.later(ms, fn); },
      send: function (f, t, l, c) { a.send(typeof f === 'string' ? PRE + f : f, typeof t === 'string' ? PRE + t : t, l, c); },
      tone: function (s, t) { a.rm(q(s), TONES); if (t) a.add(q(s), t); }
    };
    return b;
  };
  var step = function (line, say, fn, wait) {
    var s = { say: say, run: function (a) { fn(wrap(a)); }, wait: wait || 2600 };
    if (line !== null) s.line = line;
    return s;
  };

  /* a toy hash (FNV-1a, 6 hex chars) standing in for sha256(...)[:6] — the ids on stage are computed with it */
  var hash6 = function (s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('00000000' + h.toString(16)).slice(-8).slice(0, 6);
  };
  /* the toy churn model shared by the testing and serving lessons (same formula as their code panels) */
  var churn = function (f) {
    var z = 0.4 - 0.06 * f.tenure + 0.55 * f.tickets - 1.2 * f.autopay;
    return Math.round(100 / (1 + Math.exp(-z))) / 100;
  };
  var f2 = function (v) { return v.toFixed(2); };
  var thou = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  var S = [];

  /* ======================= M1. Data versioning ======================= */
  /* three files; next month train.csv grows from 1.0M to 1.2M rows, the other two stay byte-identical */
  var DV_F = [
    { key: 'train.csv|1000000', name: 'train.csv', rows: '1.0M 行', mb: 40 },
    { key: 'holdout.csv|250000', name: 'holdout.csv', rows: '250k 行', mb: 10 },
    { key: 'regions.csv|48', name: 'regions.csv', rows: '48 行', mb: 5 }
  ];
  var DV_NEW = { key: 'train.csv|1200000', name: 'train.csv', rows: '1.2M 行', mb: 48 };
  var DV_H = DV_F.map(function (f) { return hash6(f.key); });
  var DV_H2 = hash6(DV_NEW.key);
  var dvSnap = function (hs) { return hash6(hs.slice().sort().join('')); };
  var DV_D1 = dvSnap(DV_H), DV_D2 = dvSnap([DV_H2, DV_H[1], DV_H[2]]);
  var DV_MB1 = DV_F.reduce(function (s, f) { return s + f.mb; }, 0);                 /* 55 */
  var DV_MB2 = DV_MB1 + DV_NEW.mb;                                                   /* 103: only the changed file is added */
  var DV_COPY = DV_MB1 + DV_NEW.mb + DV_F[1].mb + DV_F[2].mb;                         /* 118: two full copies */
  if (DV_H.join() !== '130dd0,fe3da1,4190a4' || DV_H2 !== 'cff479' || DV_D1 !== '5f23fc' || DV_D2 !== 'd2a8e8' ||
    DV_MB1 !== 55 || DV_MB2 !== 103 || DV_COPY !== 118) throw new Error('data-versioning: data');

  var dvHash = function (s) { return '<code class="dmo-m-hash">' + s + '</code>'; };
  var dvFile = function (k) {
    var f = DV_F[k];
    return '<div class="dmo-m-r dmo-m-rw"' + idA('dv-f' + k) + '><span><b>' + f.name + '</b> <i' + idA('dv-fr' + k) + '>' + f.rows + '</i></span>' +
      '<span' + idA('dv-fh' + k) + '>·</span></div>';
  };
  var dvPtr = function (k) {
    return '<div class="dmo-m-r dmo-m-r2 hidden"' + idA('dv-p' + k) + '><span>' + DV_F[k].name + '.ptr</span><span' + idA('dv-ph' + k) + '>' + dvHash(DV_H[k]) + '</span></div>';
  };
  var dvBlob = function (k, h, name, mb) {
    return '<div class="dmo-m-r dmo-m-r3 hidden"' + idA('dv-b' + k) + '><span>' + dvHash(h) + '</span><span>' + name + '</span><span>' + mb + ' MB</span></div>';
  };
  var dvShowHashes = function (b) { DV_F.forEach(function (f, k) { b.text('dv-fh' + k, dvHash(DV_H[k])); }); };

  S.push({
    level: 'mid', id: 'data-versioning', title: 'データのバージョン管理', pillar: 'データ', file: 'data_version.py',
    tag: 'すべてのデータセットに<b>内容のハッシュ</b>で名前を付けます。大きなファイルはストアへ、小さなポインタは git へ入れるので、古いモデルもいつでも再構築できます。',
    code: [
      'from hashlib import sha256',
      'STORE = "s3://lumo-data/cache"  # by hash',
      'h6 = lambda b: sha256(b).hexdigest()[:6]',
      '',
      'def add(path):                # like dvc add',
      '    h = h6(open(path, "rb").read())',
      '    if not exists(f"{STORE}/{h}"):  # new?',
      '        upload(path, f"{STORE}/{h}")',
      '    ptr = {"path": path, "hash": h}',
      '    write_json(path + ".ptr", ptr)  # -> git',
      '    return h',
      '',
      'def snapshot(paths):         # all files',
      '    hs = "".join(sorted(map(add, paths)))',
      '    return h6(hs.encode())',
      '',
      'files = ["train.csv", "holdout.csv",',
      '         "regions.csv"]',
      'data_v = snapshot(files)',
      'git_commit("*.ptr", msg="data " + data_v)',
      'log_param("data_version", data_v)',
      '',
      'def checkout(commit):     # rebuild old data',
      '    for p in read_ptrs(commit):   # path, hash',
      '        download(STORE, p["hash"], p["path"])'
    ].join('\n'),
    html: LL.svg('') +
      I('dv-ws', 20, 40, '<div class="hd">ワークスペース</div>' +
        '<div class="dmo-m-r dmo-m-rw dmo-m-th"><span>ファイル</span><span>ハッシュ</span></div>' +
        range(3).map(dvFile).join(''), { w: 252, cls: 'card blue' }) +
      I('dv-q', 20, 196, '<b>?</b> モデル <b>m1</b> は先月 <code>train.csv</code> で学習されました。その後、ファイルは上書きされています。',
        { w: 252, cls: 'dmo-m-note red' }) +
      I('dv-snap', 20, 196, '<div class="hd">データセットのバージョン</div>' +
        '<div class="dmo-m-r dmo-m-r2"' + idA('dv-s1') + '><span>d1 · 1 か月目</span><span>' + dvHash(DV_D1) + '</span></div>' +
        '<div class="dmo-m-r dmo-m-r2 hidden"' + idA('dv-s2') + '><span>d2 · 2 か月目</span><span>' + dvHash(DV_D2) + '</span></div>',
        { w: 252, cls: 'card purple hidden' }) +
      I('dv-git', 298, 40, '<div class="hd">git リポジトリ · 小さなファイル</div>' + range(3).map(dvPtr).join('') +
        '<div class="dmo-m-sub hidden"' + idA('dv-ch') + '>コミット</div>' +
        '<div class="dmo-m-r dmo-m-r2 hidden"' + idA('dv-c1') + '><span>c1 “data ' + DV_D1 + '”</span><span>3 ptr</span></div>' +
        '<div class="dmo-m-r dmo-m-r2 hidden"' + idA('dv-c2') + '><span>c2 “data ' + DV_D2 + '”</span><span>1 ptr</span></div>',
        { w: 226, cls: 'card gray hidden' }) +
      I('dv-st', 550, 40, '<div class="hd">データストア · 大きなファイル</div>' +
        range(3).map(function (k) { return dvBlob(k, DV_H[k], DV_F[k].name, DV_F[k].mb); }).join('') +
        dvBlob(3, DV_H2, DV_NEW.name, DV_NEW.mb) +
        '<div class="dmo-m-tot"><span>保存量</span><b' + idA('dv-tot') + '>0 MB</b></div>' +
        '<div class="dmo-m-sub hidden"' + idA('dv-cp') + '>丸ごと 2 部コピーすると ' + DV_COPY + ' MB</div>',
        { w: 230, cls: 'card amber hidden' }) +
      I('dv-runs', 298, 262, '<div class="hd">学習の run</div>' +
        '<div class="dmo-m-r dmo-m-r2 hidden"' + idA('dv-m1') + '><span><b>m1</b> data_version</span><span>' + dvHash(DV_D1) + '</span></div>' +
        '<div class="dmo-m-r dmo-m-r2 hidden"' + idA('dv-m2') + '><span><b>m2</b> data_version</span><span>' + dvHash(DV_D2) + '</span></div>',
        { w: 226, cls: 'card green hidden' }) +
      I('dv-rb', 550, 262, '<div class="hd">m1 を再構築</div>' +
        '<div class="dmo-m-li">1. c1 をチェックアウト → ポインタ 3 個</div>' +
        '<div class="dmo-m-li">2. ハッシュで blob を 3 個ダウンロード</div>' +
        '<div class="dmo-m-li">3. snapshot = <b>' + DV_D1 + '</b> ✓ 同じデータ</div>',
        { w: 230, cls: 'card green hidden' }) +
      moral('dv-moral', 'データもコードのようにバージョン管理する：内容のハッシュ → git のポインタ → ストアの blob'),
    steps: [
      step([16, 17, 18], 'モデル <b>m1</b> は先月 <code>train.csv</code> で学習されました。その後ファイルが上書きされたため、誰も m1 を再構築できません。', function (b) {
        b.add('dv-f0', 'dmo-m-bad');
      }, 2800),
      step([2, 5], 'データには<b>内容</b>で名前を付けます。バイト列のハッシュが、各ファイルに短い ID を与えます。同じバイトなら同じ ID、1 バイトでも変われば新しい ID です。', function (b) {
        b.hide('dv-q'); b.rm('dv-f0', 'dmo-m-bad');
        dvShowHashes(b);
      }, 2800),
      step([4, 5, 6, 7], '<code>add()</code> は、大きなファイルをそれぞれハッシュ名で<b>データストア</b>にアップロードします： ' + DV_MB1 + ' MB、blob 3 個です。', function (b) {
        dvShowHashes(b); b.show('dv-st');
        range(3).forEach(function (k) {
          b.later(k * 350, function () { b.send('dv-f' + k, 'dv-b' + k, DV_H[k], 'purple'); });
          b.later(k * 350 + 650, function () { b.show('dv-b' + k); });
        });
        b.later(1700, function () { b.set('dv-tot', DV_MB1 + ' MB'); });
      }, 2900),
      step([8, 9], 'git には、データファイルごとに小さな<b>ポインタファイル</b>（パスとハッシュ）だけが入ります。リポジトリは小さいままです。', function (b) {
        b.show('dv-st dv-b0 dv-b1 dv-b2'); b.text('dv-tot', DV_MB1 + ' MB');
        b.show('dv-git');
        range(3).forEach(function (k) { b.later(k * 250, function () { b.show('dv-p' + k); }); });
      }, 2500),
      step([12, 13, 14, 18, 19], '<b>スナップショット</b> ID は、ソートしたファイルハッシュをまとめたハッシュです：データセット <b>' + DV_D1 + '</b>。c1 として git にコミットされます。', function (b) {
        b.show('dv-p0 dv-p1 dv-p2 dv-snap dv-ch dv-c1'); b.add('dv-snap', 'glow');
      }, 2700),
      step([20], '学習時に <code>data_version = ' + DV_D1 + '</code> を記録するので、モデル <b>m1</b> はどのデータから作られたかを正確に覚えています。', function (b) {
        b.rm('dv-snap', 'glow'); b.show('dv-runs');
        b.send('dv-s1', 'dv-m1', DV_D1, 'ok');
        b.later(650, function () { b.show('dv-m1'); });
      }, 2600),
      step([5, 6, 7, 9], '翌月、<code>train.csv</code> は 1.2M 行に増え、ハッシュは <b>' + DV_H2 + '</b> になります。他の 2 ファイルは変わらないので、再アップロードされません： ' +
        DV_MB1 + ' → <b>' + DV_MB2 + ' MB</b> の保存で済みます。丸ごとコピーなら ' + DV_COPY + '。', function (b) {
        b.show('dv-m1');
        b.set('dv-fr0', DV_NEW.rows); b.set('dv-fh0', dvHash(DV_H2)); b.tone('dv-f0', 'amber'); b.add('dv-f0', 'dmo-m-hot');
        b.send('dv-f0', 'dv-b3', DV_H2, 'purple');
        b.later(650, function () { b.show('dv-b3 dv-cp'); b.set('dv-tot', DV_MB2 + ' MB'); b.set('dv-ph0', dvHash(DV_H2)); });
      }, 3400),
      step([18, 19, 20], '新しいスナップショット <b>' + DV_D2 + '</b> が c2 としてコミットされ、モデル <b>m2</b> がそれを記録します。両方のデータセットが残っています。', function (b) {
        b.rm('dv-f0', 'dmo-m-hot');
        b.show('dv-s2 dv-c2'); b.add('dv-s2', 'glow');
        b.later(600, function () { b.show('dv-m2'); b.rm('dv-s2', 'glow'); });
      }, 2700),
      step([22, 23, 24], '<b>m1</b> を再構築するには、c1 をチェックアウトしてポインタを読み、その blob をダウンロードします。スナップショットのハッシュは再び <b>' + DV_D1 + '</b> になるので、同じデータです。', function (b) {
        b.rm('dv-s2', 'glow'); b.show('dv-m2');
        b.add('dv-c1 dv-m1 dv-s1', 'dmo-m-pick'); b.show('dv-rb');
        [0, 1, 2].forEach(function (k) { b.send('dv-b' + k, 'dv-rb', '', 'mlo-dot'); });
      }, 3200),
      step(null, 'すべてのモデルはデータのハッシュを指し、どのハッシュも再びダウンロードできます。', function (b) {
        b.show('dv-moral');
      }, 3400)
    ]
  });

  /* ======================= M2. Model registry ======================= */
  var MR_V = [
    { run: 'r-41', data: DV_D1, auc: 0.84 },
    { run: 'r-44', data: DV_D1, auc: 0.82 },
    { run: 'r-57', data: DV_D2, auc: 0.87 }
  ];
  var MR_RY = function (k) { return 92 + 58 * k; };
  var MR_OK2 = MR_V[1].auc > MR_V[0].auc, MR_OK3 = MR_V[2].auc > MR_V[0].auc;
  if (MR_OK2 || !MR_OK3 || f2(MR_V[2].auc - MR_V[0].auc) !== '0.03') throw new Error('model-registry: data');
  var mrRow = function (k) {
    var v = MR_V[k];
    return I('mr-r' + k, 20, MR_RY(k), '<span class="dmo-m-ver">v' + (k + 1) + '</span><span>' + v.run + '</span><span>' + dvHash(v.data) + '</span>' +
      '<b>' + f2(v.auc) + '</b><span' + idA('mr-r' + k + 's') + '>保存済み</span>', { w: 380, h: 46, cls: 'dmo-m-mrow gray hidden' });
  };
  /* alias chips sit at the right end of a row */
  var mrAlias = function (b, id, k) { b.move(id, 412, MR_RY(k) + 10); };

  S.push({
    level: 'mid', id: 'model-registry', title: 'モデルレジストリ', pillar: 'レジストリ', file: 'registry.py',
    tag: 'すべてのモデルをリネージ付きの<b>不変のバージョン</b>として保存し、サービングにはファイルではなく <code>champion</code> のような<b>エイリアス</b>を読み込ませます。',
    code: [
      'versions = {}   # v -> record, never edited',
      'alias = {}      # "champion" -> v',
      '',
      'def register(run, data, auc):',
      '    v = len(versions) + 1',
      '    versions[v] = dict(run=run, data=data,',
      '                       auc=auc)',
      '    return v',
      'def promote(v, name="champion"):',
      '    old = versions.get(alias.get(name))',
      '    new = versions[v]',
      '    if old and new["auc"] <= old["auc"]:',
      '        raise ValueError("not better")',
      '    alias[name] = v          # pointer moves',
      '',
      'def load(name="champion"):',
      '    return versions[alias[name]]',
      '',
      'promote(register("r-41", "' + DV_D1 + '", 0.84))',
      'v2 = register("r-44", "' + DV_D1 + '", 0.82)',
      '# promote(v2) -> ValueError: not better',
      'v3 = register("r-57", "' + DV_D2 + '", 0.87)',
      'alias["challenger"] = v3     # staging',
      'promote(v3)                  # champion',
      'model = load()        # never a file path'
    ].join('\n'),
    html: LL.svg(
      wire('mr-w1', 'M 512 160 C 530 160, 530 104, 548 104', {}) +
      wire('mr-w2', 'M 512 210 C 530 210, 530 238, 548 238', {})) +
      I('mr-reg', 14, 40, '<span class="region-l">レジストリ · churn</span>', { w: 490, h: 222, cls: 'region' }) +
      I('mr-hd', 20, 70, '<span>バージョン</span><span>run</span><span>データ</span><span>AUC</span><span>状態</span>', { w: 380, cls: 'dmo-m-mhead' }) +
      range(3).map(mrRow).join('') +
      I('mr-champ', 412, MR_RY(0) + 10, 'champion', { w: 84, cls: 'dmo-m-alias green hidden' }) +
      I('mr-chal', 412, MR_RY(2) + 10, 'challenger', { w: 84, cls: 'dmo-m-alias amber hidden' }) +
      I('mr-prod', 550, 56, '<div class="hd">churn-api · 本番</div><div class="dmo-m-code">load("churn@champion")</div>' +
        '<div class="field"><i>サービング中</i><b' + idA('mr-pv') + '>–</b></div>', { w: 230, cls: 'card blue hidden' }) +
      I('mr-stg', 550, 190, '<div class="hd">ステージング</div><div class="dmo-m-code">load("churn@challenger")</div>' +
        '<div class="field"><i>チェック</i><b' + idA('mr-sv') + '>–</b></div>', { w: 230, cls: 'card amber hidden' }) +
      I('mr-gate', 20, 284, '<div class="hd">promote(v2)</div><div class="dmo-m-li">AUC ' + f2(MR_V[1].auc) + ' ≤ champion ' + f2(MR_V[0].auc) +
        ' → <b>拒否</b>。v2 は使われないままレジストリに残ります。</div>', { w: 484, cls: 'card red hidden' }) +
      I('mr-lin', 20, 284, '<div class="hd">v3 のリネージ</div><div class="dmo-m-chain">' +
        '<span class="chip purple">v3 · AUC ' + f2(MR_V[2].auc) + '</span><i>←</i><span class="chip">run ' + MR_V[2].run + '</span><i>←</i>' +
        '<span class="chip">データ ' + MR_V[2].data + '</span><i>+</i><span class="chip">コード a91f</span></div>', { w: 484, cls: 'card purple hidden' }) +
      I('mr-old', 550, 316, 'v1 は保持：戻すのはエイリアスを 1 回動かすだけ', { w: 230, cls: 'dmo-m-note gray hidden' }) +
      moral('mr-moral', 'バージョンは変わらず、エイリアスが動く。サービングはエイリアスを指定する。'),
    steps: [
      step([0, 1, 15, 16], '<b>レジストリ</b>は学習済みモデルを番号付きのバージョンとして保存します。本番はファイルパスではなく <code>churn@champion</code> を指定します。', function (b) {
        b.show('mr-prod'); b.set('mr-pv', 'まだなし');
      }, 2600),
      step([3, 4, 5, 6, 7, 18], '<code>register()</code> は <b>v1</b> を追加します。run、データハッシュ、AUC <b>' + f2(MR_V[0].auc) + '</b> も一緒に記録します。バージョンは後から編集されません。', function (b) {
        b.text('mr-pv', 'まだなし'); b.show('mr-r0'); b.tone('mr-r0', 'blue'); b.flash('mr-r0');
      }, 2600),
      step([8, 9, 13, 18], '<code>promote(v1)</code>：まだ champion がいないので、<b>champion</b> エイリアスが v1 を指すようになります。本番はそれを読み込みます。', function (b) {
        b.show('mr-r0 mr-champ'); b.tone('mr-r0', 'green'); b.set('mr-r0s', '本番'); b.draw('mr-w1');
        b.later(600, function () { b.set('mr-pv', 'v1 · AUC ' + f2(MR_V[0].auc)); });
      }, 2700),
      step([10, 11, 12, 19, 20], 'v2 の AUC は <b>' + f2(MR_V[1].auc) + '</b> です。現行より良くないため、昇格は<b>拒否</b>されます（現行 ' + f2(MR_V[0].auc) + '）。v2 は参照用に保存されたままです。', function (b) {
        b.text('mr-pv', 'v1 · AUC ' + f2(MR_V[0].auc));
        b.show('mr-r1'); b.tone('mr-r1', 'red'); b.set('mr-r1s', '拒否');
        b.later(500, function () { b.show('mr-gate'); });
      }, 3000),
      step([21], '<b>v3</b> は新しいデータセット <b>' + MR_V[2].data + '</b> で学習され、AUC は <b>' + f2(MR_V[2].auc) + '</b>.', function (b) {
        b.tone('mr-r1', 'gray'); b.add('mr-r1', 'dim'); b.hide('mr-gate');
        b.show('mr-r2'); b.tone('mr-r2', 'blue'); b.flash('mr-r2');
      }, 2500),
      step([22], 'まず <b>challenger</b> エイリアスが v3 を指します。ステージングがそれを読み込み、実トラフィックのサンプルでチェックに合格します。', function (b) {
        b.show('mr-r2 mr-chal mr-stg'); b.tone('mr-r2', 'amber'); b.set('mr-r2s', 'ステージング'); b.draw('mr-w2');
        b.later(700, function () { b.set('mr-sv', '✓ すべて合格'); });
      }, 2800),
      step([8, 9, 10, 11, 13, 23], '<code>promote(v3)</code>： ' + f2(MR_V[2].auc) + ' &gt; ' + f2(MR_V[0].auc) + '。そのため champion エイリアスは v1 から v3 へ<b>移動</b>します。本番はコードを変えずに v3 を読み込み直します。', function (b) {
        b.text('mr-sv', '✓ すべて合格');
        mrAlias(b, 'mr-champ', 2); b.hide('mr-chal');
        b.tone('mr-r2', 'green'); b.set('mr-r2s', '本番');
        b.tone('mr-r0', 'gray'); b.set('mr-r0s', 'アーカイブ');
        b.later(700, function () { b.set('mr-pv', 'v3 · AUC ' + f2(MR_V[2].auc)); b.add('mr-prod', 'glow'); });
      }, 3200),
      step([5, 6, 24], '各バージョンは<b>リネージ</b>（run、データハッシュ、コードのコミット）を保持します。予測がどこから来たのか、いつでも説明できます。', function (b) {
        b.text('mr-pv', 'v3 · AUC ' + f2(MR_V[2].auc)); b.rm('mr-prod', 'glow');
        b.show('mr-lin mr-old');
      }, 3000),
      step(null, 'サービングはエイリアスを指定し、それがどの不変バージョンかはレジストリが決めます。', function (b) {
        b.show('mr-moral');
      }, 3400)
    ]
  });

  /* ======================= M3. Testing ML systems ======================= */
  var MT_BASE = { tenure: 12, tickets: 0, autopay: 1 };
  var MT_LO = churn(MT_BASE), MT_HI = churn({ tenure: 12, tickets: 5, autopay: 1 });
  var MT_SL = [
    { key: 'new', label: '新規（6 か月未満）', ok: 142, n: 200 },
    { key: 'mid', label: '中堅（6〜24）', ok: 540, n: 600 },
    { key: 'loyal', label: '長期（24 超）', ok: 1150, n: 1200 }
  ];
  var MT_ACC = MT_SL.map(function (s) { return s.ok / s.n; });
  var MT_ALL = MT_SL.reduce(function (t, s) { return t + s.ok; }, 0) / MT_SL.reduce(function (t, s) { return t + s.n; }, 0);
  var MT_N = MT_SL.reduce(function (t, s) { return t + s.n; }, 0);
  var MT_TH_ALL = 0.90, MT_TH_SL = 0.80;
  if (f2(MT_LO) !== '0.18' || f2(MT_HI) !== '0.77' || MT_ALL.toFixed(3) !== '0.916' || f2(MT_ACC[0]) !== '0.71' ||
    !(MT_ALL >= MT_TH_ALL) || MT_ACC[0] >= MT_TH_SL || MT_ACC[1] < MT_TH_SL || MT_ACC[2] < MT_TH_SL) throw new Error('ml-testing: data');
  var MT_T = [
    ['test_schema', 'data'], ['test_safe_features', 'code'], ['test_invariance', 'model'], ['test_directional', 'model'],
    ['test_accuracy', 'model'], ['test_slice[new]', 'slice'], ['test_slice[mid]', 'slice'], ['test_slice[loyal]', 'slice']
  ];
  var mtRow = function (k) {
    return '<div class="dmo-m-t"' + idA('mt-t' + k) + '><i' + idA('mt-i' + k) + '>○</i><span>' + MT_T[k][0] + '</span><em>' + MT_T[k][1] + '</em></div>';
  };
  /* status of test k: 'run' | 'ok' | 'bad' */
  var mtSet = function (b, k, st) {
    b.tone('mt-t' + k, st === 'ok' ? 'green' : st === 'bad' ? 'red' : 'amber');
    b.text('mt-i' + k, st === 'ok' ? '✓' : st === 'bad' ? '✗' : '…');
  };
  var mtPass = function (b, n) { range(n).forEach(function (k) { mtSet(b, k, 'ok'); }); };
  var MT_DET = 'mt-d0 mt-d1 mt-d2 mt-d3';
  var mtDetail = function (b, k) { b.hide(MT_DET); if (k !== null) b.show('mt-d' + k); };
  var mtBar = function (id, label, v, n) {
    return '<div class="dmo-m-sl"' + idA(id) + '><span>' + label + '</span><span class="dmo-m-trk"><i' + idA(id + 'b') + '></i>' +
      '<u style="left:' + (MT_TH_SL * 100) + '%"></u></span><b' + idA(id + 'v') + '>–</b><small>n=' + thou(n) + '</small></div>';
  };
  var mtFill = function (b, id, v, th, d) {
    b.css(id + 'b', 'width', (v * 100).toFixed(1) + '%'); b.set(id + 'v', v.toFixed(d || 2));
    b.tone(id, v >= th ? 'green' : 'red');
  };

  S.push({
    level: 'mid', id: 'ml-testing', title: 'ML システムのテスト', pillar: '品質', file: 'test_model.py',
    tag: '<b>データ</b>、<b>特徴量のコード</b>、<b>モデルの振る舞い</b>をテストします。平均は失敗しているスライスを隠すことがあるので、顧客グループごとにも確認します。',
    code: [
      'import pytest',
      'def test_schema(df):',
      '    assert list(df.columns) == COLUMNS',
      '    assert df["tenure"].min() >= 0',
      '',
      'def test_safe_features():        # no / 0',
      '    assert spend_per_month(90.0, 0) == 90.0',
      '',
      'def test_invariance(model):  # name ignored',
      '    a = model.score({**BASE, "name": "Aiko"})',
      '    b = model.score({**BASE, "name": "Ben"})',
      '    assert a == b',
      '',
      'def test_directional(model):  # tickets: up',
      '    lo = model.score({**BASE, "tickets": 0})',
      '    hi = model.score({**BASE, "tickets": 5})',
      '    assert hi > lo',
      '',
      'def test_accuracy(model, holdout):',
      '    assert accuracy(model, holdout) >= 0.90',
      '',
      '@pytest.mark.parametrize("seg", SEGMENTS)',
      'def test_slice(model, holdout, seg):',
      '    part = holdout[holdout.segment == seg]',
      '    assert accuracy(model, part) >= 0.80'
    ].join('\n'),
    html: LL.svg('') +
      I('mt-list', 20, 40, '<div class="hd">pytest · テスト 8 件</div>' + range(8).map(mtRow).join(''), { w: 300, cls: 'card gray' }) +
      I('mt-d0', 350, 40, '<div class="hd">データ + コードのテスト</div>' +
        '<div class="dmo-m-li">columns = COLUMNS ✓ · min tenure 0 ✓</div>' +
        '<div class="dmo-m-li"' + idA('mt-d0b') + '>spend_per_month(90.0, months=0) → 90.0 ✓</div>', { w: 430, cls: 'card blue hidden' }) +
      I('mt-d1', 350, 40, '<div class="hd">不変性：名前だけを変える</div>' +
        '<div class="dmo-m-pair"><span class="chip">Aiko</span><i>→</i><b>' + f2(MT_LO) + '</b><span class="chip">Ben</span><i>→</i><b>' + f2(MT_LO) + '</b><em>一致 ✓</em></div>',
        { w: 430, cls: 'card green hidden' }) +
      I('mt-d2', 350, 40, '<div class="hd">方向性：サポートチケット 0 → 5 件</div>' +
        '<div class="dmo-m-sl dmo-m-sl2"><span>チケット 0</span><span class="dmo-m-trk"><i style="width:' + (MT_LO * 100) + '%"></i></span><b>' + f2(MT_LO) + '</b></div>' +
        '<div class="dmo-m-sl dmo-m-sl2 red"><span>チケット 5</span><span class="dmo-m-trk"><i style="width:' + (MT_HI * 100) + '%"></i></span><b>' + f2(MT_HI) + '</b></div>',
        { w: 430, cls: 'card green hidden' }) +
      I('mt-d3', 350, 40, '<div class="hd">精度 · ' + thou(MT_N) + ' 行のホールドアウト</div>' +
        '<div class="dmo-m-li">全体 ' + MT_ALL.toFixed(3) + ' ≥ 0.90 ✓ — でも、誰に対して間違えている？</div>', { w: 430, cls: 'card blue hidden' }) +
      I('mt-sl', 350, 160, '<div class="hd">セグメント別の精度 <small class="dmo-m-thl">線 = 0.80</small></div>' +
        mtBar('mt-all', '全体', MT_ALL, MT_N) + MT_SL.map(function (s, k) { return mtBar('mt-s' + k, s.label, MT_ACC[k], s.n); }).join(''),
        { w: 430, cls: 'card gray hidden' }) +
      I('mt-ci', 20, 336, '', { w: 300, cls: 'dmo-m-ci hidden' }) +
      moral('mt-moral', 'データ、コード、振る舞いをテストする。平均だけでなく、すべてのスライスも'),
    steps: [
      step([0], 'ML システムは<b>データ</b>、<b>コード</b>、<b>モデル</b>のどこでも失敗しえます。CI は変更のたびに、この 3 つすべてのテストを実行します。', function (b) {
        b.add('mt-list', 'glow');
      }, 2500),
      step([1, 2, 3, 5, 6], '<b>データ</b>のテストは列と値の範囲を確認します。<b>コード</b>のテストは、特徴量の関数が <code>months=0</code> でも壊れないことを確かめます。', function (b) {
        b.rm('mt-list', 'glow'); mtDetail(b, 0);
        mtSet(b, 0, 'run'); mtSet(b, 1, 'run');
        b.later(700, function () { mtPass(b, 2); });
      }, 2800),
      step([8, 9, 10, 11], '<b>不変性</b>：顧客の名前だけを変えます。スコアは同じでなければなりません： ' + f2(MT_LO) + ' と ' + f2(MT_LO) + '。', function (b) {
        mtPass(b, 2); mtDetail(b, 1); mtSet(b, 2, 'run');
        b.later(700, function () { mtSet(b, 2, 'ok'); });
      }, 2700),
      step([13, 14, 15, 16], '<b>方向性</b>：サポートチケットが増えれば解約リスクは上がるはずです。実際に上がります： ' + f2(MT_LO) + ' → <b>' + f2(MT_HI) + '</b>.', function (b) {
        mtPass(b, 3); mtDetail(b, 2); mtSet(b, 3, 'run');
        b.later(700, function () { mtSet(b, 3, 'ok'); });
      }, 2700),
      step([18, 19], 'ホールドアウト ' + thou(MT_N) + ' 行での全体精度は <b>' + MT_ALL.toFixed(3) + '</b> で、基準の 0.90 を上回っています。', function (b) {
        mtPass(b, 4); mtDetail(b, 3); mtSet(b, 4, 'ok');
        b.show('mt-sl'); mtFill(b, 'mt-all', MT_ALL, MT_TH_SL, 3);
      }, 2700),
      step([21, 22, 23, 24], '次に<b>セグメント</b>ごとにテストします。中堅 ' + f2(MT_ACC[1]) + ' と長期 ' + f2(MT_ACC[2]) + ' は合格ですが、新規顧客はわずか <b>' + f2(MT_ACC[0]) + '</b> (' +
        MT_SL[0].ok + ' / ' + MT_SL[0].n + ').', function (b) {
        mtPass(b, 5); b.show('mt-sl'); mtFill(b, 'mt-all', MT_ALL, MT_TH_SL, 3);
        [1, 2, 0].forEach(function (k, j) {
          b.later(j * 500, function () { mtFill(b, 'mt-s' + k, MT_ACC[k], MT_TH_SL); mtSet(b, 5 + k, MT_ACC[k] >= MT_TH_SL ? 'ok' : 'bad'); });
        });
      }, 3200),
      step([24], 'CI はマージを<b>ブロック</b>します：合格 7、不合格 1。良い平均値が、モデルが最も失敗する 200 人の顧客を隠していました。', function (b) {
        b.add('mt-s0', 'glow');
        b.text('mt-ci', '✗ CI ブロック · 合格 7 · 不合格 1'); b.show('mt-ci');
      }, 3000),
      step([21, 22], '対処は基準を下げることではありません。新規顧客のデータをもっと集めて再学習し、同じテストをもう一度実行します。', function (b) {
        b.rm('mt-s0', 'glow'); b.show('mt-ci'); b.text('mt-ci', '✗ CI ブロック · 合格 7 · 不合格 1');
        b.add('mt-d3', 'dim');
      }, 3000),
      step(null, 'データ、コード、振る舞い、すべてのスライスをテストして初めて、モデルはテスト済みと言えます。', function (b) {
        b.show('mt-moral');
      }, 3400)
    ]
  });

  /* ======================= M4. Batch vs online scoring ======================= */
  var BO_N = 2000000, BO_RATE = 5000;               /* rows, rows per second */
  var BO_SECS = BO_N / BO_RATE;                     /* 400 s */
  var BO_REQ = 30000;                               /* score look-ups per day */
  var BO_CUST = { id: 'C-1042', tenure: 18 };
  var BO_NIGHT = churn({ tenure: 18, tickets: 0, autopay: 1 });     /* scored at 02:00 */
  var BO_NOW = churn({ tenure: 18, tickets: 3, autopay: 0 });       /* after the 10:00 events */
  var BO_STALE = (24 - 10) + 2;                                     /* 10:00 until the next 02:00 run */
  var BO_LOOK = 2, BO_FEAT = 10, BO_MODEL = 15;
  if (BO_SECS !== 400 || f2(BO_NIGHT) !== '0.13' || f2(BO_NOW) !== '0.73' || BO_STALE !== 16 || BO_FEAT + BO_MODEL !== 25) throw new Error('batch-vs-online: data');
  var BO_TAB = [['C-1041', 0.22], [BO_CUST.id, BO_NIGHT], ['C-1043', 0.61]];
  var boClock = function (b, t) { b.text('bo-clk', '🕑 ' + t); };

  S.push({
    level: 'mid', id: 'batch-vs-online', title: 'バッチスコアリングとオンラインスコアリング', pillar: 'サービング', file: 'scoring.py',
    tag: '<b>バッチ</b>は全員を事前にスコアリングしてテーブルに入れ、<b>オンライン</b>は求められたときに 1 人の顧客をスコアリングします。参照の速さと鮮度のトレードオフです。',
    code: [
      'from math import exp',
      'def score(f):               # toy churn model',
      '    z = (0.4 - 0.06 * f["tenure"]',
      '         + 0.55 * f["tickets"]',
      '         - 1.2 * f["autopay"])',
      '    return round(1 / (1 + exp(-z)), 2)',
      '',
      '# BATCH: cron at 02:00 scores everyone',
      'def nightly_job(rows):       # 2,000,000',
      '    return {r["id"]: score(r) for r in rows}',
      'table = nightly_job(load_all())   # 400 s',
      'def get_batch(cid):',
      '    return table[cid]            # ~2 ms',
      '',
      '# ONLINE: score when the app asks',
      'def get_online(cid):',
      '    f = load_customer(cid)       # ~10 ms',
      '    return score(f)              # ~15 ms',
      '',
      '# HYBRID: slow features nightly + live',
      'def get_hybrid(cid):',
      '    f = {**nightly_features[cid],',
      '         **live_events(cid)}',
      '    return score(f)'
    ].join('\n'),
    html: LL.svg(
      wire('bo-w1', 'M 130 92 L 156 92', { cls: 'drawn' }) +
      wire('bo-w2', 'M 318 92 L 346 92', { cls: 'drawn' }) +
      wire('bo-w3', 'M 562 110 C 580 110, 578 176, 594 182', {}) +
      wire('bo-w4', 'M 594 250 C 578 256, 580 354, 562 358', {}) +
      wire('bo-w5', 'M 348 358 L 320 358', {})) +
      I('bo-clk', 600, 8, '🕑 01:59', { w: 134, cls: 'dmo-m-clock' }) +
      I('bo-l1', 20, 36, 'バッチレーン', { cls: 'dmo-m-lane' }) +
      I('bo-l2', 20, 352, 'オンラインレーン', { cls: 'dmo-m-lane' }) +
      box('bo-cron', 20, 62, 110, 60, 'cron', '毎日 02:00') +
      I('bo-job', 158, 62, '<b>バッチジョブ</b><small' + idA('bo-job-s') + '>待機中</small><span class="mlo-prog"><i' + idA('bo-bar') + '></i></span>', { w: 160, h: 60, cls: 'mlo-box gray' }) +
      I('bo-tab', 348, 40, '<div class="hd">スコアテーブル</div>' + BO_TAB.map(function (r, k) {
        return '<div class="dmo-m-r dmo-m-r2' + (k === 1 ? ' dmo-m-key' : '') + '"' + idA('bo-t' + k) + '><span>' + r[0] + '</span><b>' + f2(r[1]) + '</b></div>';
      }).join(''), { w: 214, cls: 'card purple hidden' }) +
      I('bo-app', 596, 150, '<div class="hd">CRM アプリ</div><div class="dmo-m-sub">顧客 ' + BO_CUST.id + '</div>' +
        '<div class="field"><i>バッチ</i><b' + idA('bo-ab') + '>–</b></div><div class="field"><i>オンライン</i><b' + idA('bo-ao') + '>–</b></div>', { w: 184, cls: 'card blue dmo-m-app' }) +
      I('bo-ev', 20, 182, '<b>10:00</b> ' + BO_CUST.id + ' がサポートチケットを <b>3</b> 件起票し、<b>自動支払いをオフ</b>にする', { w: 300, cls: 'dmo-m-note amber hidden' }) +
      I('bo-cmp', 20, 184, '<div class="hd">バッチとオンライン</div>' +
        '<div class="dmo-m-r dmo-m-rc dmo-m-th"><span></span><span>バッチ</span><span>オンライン</span></div>' +
        '<div class="dmo-m-r dmo-m-rc"><span>レイテンシ</span><b>' + BO_LOOK + ' ms</b><b>' + (BO_FEAT + BO_MODEL) + ' ms</b></div>' +
        '<div class="dmo-m-r dmo-m-rc"><span>鮮度</span><b>最大 24 時間前</b><b>リアルタイム</b></div>' +
        '<div class="dmo-m-r dmo-m-rc"><span>スコア数/日</span><b>' + thou(BO_N) + '</b><b>' + thou(BO_REQ) + '</b></div>', { w: 542, cls: 'card gray hidden' }) +
      box('bo-db', 160, 330, 160, 56, '顧客 DB', '最新の行') +
      box('bo-api', 350, 330, 212, 56, 'churn API', '待機中', 'gray') +
      moral('bo-moral', '昨日の答えで十分ならバッチ、最新の答えが必要ならオンライン'),
    steps: [
      step([1, 2, 3, 4, 5], '1 つの解約予測モデルのスコアを <b>CRM アプリ</b>に届ける方法は 2 つあります：夜間の<b>バッチ</b>テーブルか、<b>オンライン</b> API です。', function (b) {
        b.add('bo-app', 'glow');
      }, 2600),
      step([7, 8, 9, 10], '<b>02:00</b> に cron がバッチジョブを開始します。全 ' + thou(BO_N) + ' 人の顧客を ' + thou(BO_RATE) + ' 行/秒でスコアリングします：<b>' + BO_SECS + ' s</b>.', function (b) {
        b.rm('bo-app', 'glow'); boClock(b, '02:00');
        b.tone('bo-cron', 'blue'); b.tone('bo-job', 'amber'); b.set('bo-job-s', thou(BO_N) + ' 行'); b.css('bo-bar', 'width', '100%');
        b.later(1200, function () { b.set('bo-job-s', '✓ 完了・所要 ' + BO_SECS + ' s'); b.tone('bo-job', 'green'); });
      }, 2800),
      step([10], '結果は<b>スコアテーブル</b>（顧客 ID → スコア）に入ります。 ' + BO_CUST.id + ' のスコアは <b>' + f2(BO_NIGHT) + '</b>（低リスク）。', function (b) {
        boClock(b, '02:07'); b.tone('bo-cron', 'gray'); b.tone('bo-job', 'green'); b.text('bo-job-s', '✓ 完了・所要 ' + BO_SECS + ' s'); b.css('bo-bar', 'width', '100%');
        b.show('bo-tab'); b.add('bo-t1', 'glow');
      }, 2600),
      step([11, 12], '09:00 にアプリがスコアを参照します。キーを 1 回読むだけで <b>' + BO_LOOK + ' ms</b> です。リクエスト時にモデルは実行されません。', function (b) {
        boClock(b, '09:00'); b.show('bo-tab'); b.rm('bo-t1', 'glow');
        b.draw('bo-w3'); b.send('bo-t1', 'bo-app', f2(BO_NIGHT), 'ok');
        b.later(650, function () { b.set('bo-ab', f2(BO_NIGHT) + ' · ' + BO_LOOK + ' ms'); });
      }, 2600),
      step([12], '<b>10:00</b>、この顧客がチケットを 3 件起票し、自動支払いをオフにします。テーブルはまだ ' + f2(BO_NIGHT) + ' のままで、次の実行までの <b>' + BO_STALE + ' 時間</b>、そのままです。', function (b) {
        boClock(b, '10:00'); b.draw('bo-w3'); b.text('bo-ab', f2(BO_NIGHT) + ' · ' + BO_LOOK + ' ms');
        b.show('bo-ev'); b.tone('bo-t1', 'red'); b.add('bo-t1', 'dmo-m-stale'); b.tone('bo-ab', 'red');
      }, 3000),
      step([14, 15, 16, 17], '<b>オンライン</b>：アプリが API を呼び出します。最新の行を読み込み（' + BO_FEAT + ' ms）、モデルを実行します（' + BO_MODEL + ' ms）。結果は <b>' + f2(BO_NOW) + '</b>：今まさに高リスクです。', function (b) {
        boClock(b, '10:05'); b.show('bo-ev');
        b.draw('bo-w4 bo-w5'); b.tone('bo-api', 'blue'); b.set('bo-api-s', 'スコアリング中 ' + BO_CUST.id); b.tone('bo-db', 'blue');
        b.send('bo-app', 'bo-api', BO_CUST.id, '');
        b.later(700, function () { b.send('bo-api', 'bo-db', '', 'mlo-dot'); });
        b.later(1300, function () { b.send('bo-api', 'bo-app', f2(BO_NOW), 'bad'); });
        b.later(1950, function () { b.set('bo-ao', f2(BO_NOW) + ' · ' + (BO_FEAT + BO_MODEL) + ' ms'); b.tone('bo-ao', 'green'); b.tone('bo-api', 'green'); b.set('bo-api-s', '✓ ' + (BO_FEAT + BO_MODEL) + ' ms'); });
      }, 3200),
      step([8, 10, 12, 16, 17], '並べて比べると、バッチは読み取りが速く、処理はすべて夜間に済みます。オンラインは<b>新鮮</b>ですが、モデルを一日中動かしておく必要があります。', function (b) {
        b.text('bo-ao', f2(BO_NOW) + ' · ' + (BO_FEAT + BO_MODEL) + ' ms'); b.tone('bo-ao', 'green'); b.tone('bo-api', 'green'); b.text('bo-api-s', '✓ ' + (BO_FEAT + BO_MODEL) + ' ms');
        b.hide('bo-ev'); b.show('bo-cmp');
      }, 3200),
      step([19, 20, 21, 22, 23], '<b>ハイブリッド</b>：変化の遅い特徴量（12 か月の履歴）は夜間に計算し、変化の速い特徴量（今日のチケット、自動支払い）はリクエスト時にリアルタイムで加えます。', function (b) {
        b.show('bo-cmp'); b.add('bo-cmp', 'dim');
        b.tone('bo-db', 'purple'); b.set('bo-db-s', '夜間 + リアルタイムのイベント'); b.set('bo-api-s', 'ハイブリッド · ' + (BO_FEAT + BO_MODEL) + ' ms');
      }, 3200),
      step(null, '習慣ではなく、答えにどれだけの鮮度が必要かで選びます。', function (b) {
        b.rm('bo-cmp', 'dim'); b.show('bo-cmp bo-moral');
      }, 3400)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'data-versioning': {
      facts: [
        ['コンテンツアドレス方式', 'ファイルはバイト列のハッシュ名で保存されるため、同一のデータは 1 回だけ保存され、変更があれば新しい ID になる'],
        ['ポインタファイル', 'git にはパスとハッシュを書いた小さなファイルだけを置き、大きなファイルはオブジェクトストレージに置く'],
        ['データセット ID', '全ファイルのハッシュをまとめたハッシュがデータセット全体の名前になり、1 つの文字列で学習データを正確に特定できる'],
        ['リネージ', '学習の run ごとに、コードのコミットやパラメータと並べてデータセット ID を記録する']
      ],
      pitfalls: [
        '<code>train.csv</code> をその場で上書きすること — 古いモデルを二度と再現できなくなります。',
        'データはバージョン管理しても、それを作ったクエリやスクリプトを管理しないため、誰も再生成の方法がわからないこと。',
        '大きなデータファイルを git に直接コミットすること。リポジトリが遅く巨大になります。',
        '古いスナップショットに個人データを永久に残すこと — 保持と削除のルールはスナップショットにも適用されます。'
      ],
      uses: [
        'DVC、lakeFS、git-annex は内容のハッシュとポインタファイルを使います。',
        'Delta Lake や Apache Iceberg などのテーブル形式は、古いバージョン時点のテーブルを読める「タイムトラベル」を提供します。',
        '監査：ある判断を下したモデルがどのデータで学習されたかを、規制当局に正確に示す。'
      ],
      interview: [
        { q: '日付やファイル名ではなく、ファイルの内容をハッシュするのはなぜですか？', a: '名前や日付はバイトの中身について何も語りません。内容のハッシュはデータが変われば必ず変わり、変わらなければ同じままです。そのため同一ファイルは重複排除され、変更が見逃されることもありません。' },
        { q: '6 か月前に学習したモデルをどう再現しますか？', a: 'run に記録されたコードのコミットとデータセット ID を読み、そのコミットをチェックアウトし、ハッシュでデータをダウンロードし、同じ環境を再構築して、記録されたパラメータとシードで学習を再実行します。' }
      ]
    },
    'model-registry': {
      facts: [
        ['バージョン', '不変の記録：モデルファイルに加え、run ID、データバージョン、コードのコミット、メトリクス、シグネチャ'],
        ['エイリアス / ステージ', '<code>champion</code>、<code>challenger</code>、Staging / Production など、1 つのバージョンを指す移動可能な名前'],
        ['昇格', 'エイリアスを動かすこと。通常はチェック（メトリクスが現行より良い、テストに合格、レビュアーが承認）を経て行う'],
        ['ロールバック', 'エイリアスを前のバージョンに戻す — 再学習もコードの再デプロイも不要']
      ],
      pitfalls: [
        'サービングが <code>model_final_v3.pkl</code> のようなファイルパスを読み込むため、どのバージョンが稼働中か誰にもわからないこと。',
        'バージョンをその場で上書きすること。リネージも監査証跡も失われます。',
        'オフラインのメトリクス 1 つだけで昇格させること — レイテンシ、スライス、振る舞いのテストも確認しましょう。',
        '古いバージョンを早く消しすぎて、ロールバック先がなくなること。'
      ],
      uses: [
        'MLflow Model Registry、SageMaker Model Registry、Vertex AI Model Registry。',
        'エイリアスが本番に移る前にレビュアーが承認する承認ワークフロー。',
        'エイリアスを監視し、変わったらモデルを読み込み直すサービング基盤。'
      ],
      interview: [
        { q: 'サービングがバージョン番号ではなくエイリアスを読み込むべきなのはなぜですか？', a: 'エイリアスはサービスのコードや設定を変えずに動かせるので、昇格もロールバックも、監査記録が残るレジストリの 1 操作になります。' },
        { q: '各モデルバージョンと一緒に何を保存すべきですか？', a: 'アーティファクト、学習の run ID、データセットのバージョン、コードのコミット、パラメータ、評価メトリクス、入出力のシグネチャ、そして誰が登録・昇格したかです。' }
      ]
    },
    'ml-testing': {
      facts: [
        ['データのテスト', 'スキーマ、型、範囲、null、鮮度。学習前と本番の入力に対して実行する'],
        ['振る舞いのテスト', '不変性（無関係な変更 → 同じ出力）、方向性（既知の効果 → 出力が正しい向きに動く）、最低限の機能のケース'],
        ['スライスのテスト', 'セグメント（新規顧客、地域、デバイス）ごとの精度を、それぞれのしきい値で確認する'],
        ['実行する場所', '変更のたびに CI で、そしてモデルを登録する前に学習パイプラインで']
      ],
      pitfalls: [
        '全体のメトリクスだけをテストすること — 良い平均値が、モデルがひどく失敗しているグループを隠すことがあります。',
        'モデル出力の値を厳密に assert すること。再学習のたびに壊れます。代わりに性質としきい値をテストしましょう。',
        '小さすぎるスライス（数行）は、ノイズが多く不安定な結果になります。',
        '学習に漏れ込んだデータでテストすること。どのテストも実際より良く見えてしまいます。'
      ],
      uses: [
        'CI で特徴量のコードとモデルの振る舞いを確認する pytest スイート。',
        'Great Expectations や pandera などのデータ検証ツール。',
        'モデルを昇格させる前の公平性とスライスのレポート。'
      ],
      interview: [
        { q: '方向性の期待テスト（directional expectation test）とは何ですか？', a: '効果がわかっている形で入力を 1 つ変え（たとえばサポートチケットを増やす）、正確な値は固定せずに、予測が期待どおりの方向に動くことを assert するテストです。' },
        { q: 'スライスを個別にテストするのはなぜですか？', a: '大きなセグメントが平均を支配するからです。スライスのテストは、新規顧客のような重要なグループすべてに対してモデルが十分に良いことを、リリース前に確かめます。' }
      ]
    },
    'batch-vs-online': {
      facts: [
        ['バッチスコアリング', 'スケジュールされたジョブが全行をスコアリングしてテーブルに書く。読み取りは高速な参照だが、スコアは前回の実行時点のもの'],
        ['オンラインスコアリング', 'API が最新の入力でリクエストを 1 件ずつスコアリングする。レイテンシは特徴量の取得 + モデルの処理時間'],
        ['ハイブリッド', '遅くて重い特徴量はバッチで事前計算し、速く新しいシグナルはリクエスト時に加える'],
        ['ストリーミング', '中間の方式：イベントが届いたとき（例：Kafka）にスコアリングし、数秒以内にテーブルを更新する']
      ],
      pitfalls: [
        'ユーザーが 1 分前に行ったことに左右される判断に、バッチのスコアを使うこと。',
        'オンラインの特徴量を学習時の特徴量と違う方法で計算すること（学習とサービングのずれ）。',
        '実際に読まれるのはごく一部なのに、毎晩何百万行もスコアリングすること。',
        'オンライン API が遅いときや停止したときのフォールバックがないこと — デフォルト値か直近のバッチスコアを用意しておきましょう。'
      ],
      uses: [
        'バッチ：夜間の解約リスト、毎週のマーケティングセグメント、毎月のリスクレポート。',
        'オンライン：決済時の不正チェック、検索ランキング、リアルタイムのレコメンド。',
        'ハイブリッド：夜間に作るユーザーの埋め込みと、現在のセッションのクリックを組み合わせたレコメンド。'
      ],
      interview: [
        { q: 'バッチスコアリングの方が良い選択になるのはどんなときですか？', a: '判断に昨日のデータを使ってよく、どのみち全員にスコアが必要で、鮮度よりも安くて速い参照の方が重要なときです。' },
        { q: '学習とサービングのずれ（training/serving skew）とは何ですか？ どう防ぎますか？', a: '予測時の特徴量が、学習時と違う方法で計算されることです。両方の経路で 1 つの特徴量定義（例：特徴量ストア）を共有し、本番の特徴量の分布を監視します。' }
      ]
    }
  });
})();
