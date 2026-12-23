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
    { key: 'train.csv|1000000', name: 'train.csv', rows: '1.0M rows', mb: 40 },
    { key: 'holdout.csv|250000', name: 'holdout.csv', rows: '250k rows', mb: 10 },
    { key: 'regions.csv|48', name: 'regions.csv', rows: '48 rows', mb: 5 }
  ];
  var DV_NEW = { key: 'train.csv|1200000', name: 'train.csv', rows: '1.2M rows', mb: 48 };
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
    level: 'mid', id: 'data-versioning', title: 'Data Versioning', pillar: 'Data', file: 'data_version.py',
    tag: 'Name every dataset by a <b>hash of its content</b>: big files go to a store, tiny pointers go to git, and any old model can be rebuilt.',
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
      I('dv-ws', 20, 40, '<div class="hd">workspace</div>' +
        '<div class="dmo-m-r dmo-m-rw dmo-m-th"><span>file</span><span>hash</span></div>' +
        range(3).map(dvFile).join(''), { w: 252, cls: 'card blue' }) +
      I('dv-q', 20, 196, '<b>?</b> Model <b>m1</b> was trained on <code>train.csv</code> last month. The file has been overwritten since.',
        { w: 252, cls: 'dmo-m-note red' }) +
      I('dv-snap', 20, 196, '<div class="hd">dataset versions</div>' +
        '<div class="dmo-m-r dmo-m-r2"' + idA('dv-s1') + '><span>d1 · month 1</span><span>' + dvHash(DV_D1) + '</span></div>' +
        '<div class="dmo-m-r dmo-m-r2 hidden"' + idA('dv-s2') + '><span>d2 · month 2</span><span>' + dvHash(DV_D2) + '</span></div>',
        { w: 252, cls: 'card purple hidden' }) +
      I('dv-git', 298, 40, '<div class="hd">git repo · tiny files</div>' + range(3).map(dvPtr).join('') +
        '<div class="dmo-m-sub hidden"' + idA('dv-ch') + '>commits</div>' +
        '<div class="dmo-m-r dmo-m-r2 hidden"' + idA('dv-c1') + '><span>c1 “data ' + DV_D1 + '”</span><span>3 ptr</span></div>' +
        '<div class="dmo-m-r dmo-m-r2 hidden"' + idA('dv-c2') + '><span>c2 “data ' + DV_D2 + '”</span><span>1 ptr</span></div>',
        { w: 226, cls: 'card gray hidden' }) +
      I('dv-st', 550, 40, '<div class="hd">data store · big files</div>' +
        range(3).map(function (k) { return dvBlob(k, DV_H[k], DV_F[k].name, DV_F[k].mb); }).join('') +
        dvBlob(3, DV_H2, DV_NEW.name, DV_NEW.mb) +
        '<div class="dmo-m-tot"><span>stored</span><b' + idA('dv-tot') + '>0 MB</b></div>' +
        '<div class="dmo-m-sub hidden"' + idA('dv-cp') + '>two full copies would be ' + DV_COPY + ' MB</div>',
        { w: 230, cls: 'card amber hidden' }) +
      I('dv-runs', 298, 262, '<div class="hd">training runs</div>' +
        '<div class="dmo-m-r dmo-m-r2 hidden"' + idA('dv-m1') + '><span><b>m1</b> data_version</span><span>' + dvHash(DV_D1) + '</span></div>' +
        '<div class="dmo-m-r dmo-m-r2 hidden"' + idA('dv-m2') + '><span><b>m2</b> data_version</span><span>' + dvHash(DV_D2) + '</span></div>',
        { w: 226, cls: 'card green hidden' }) +
      I('dv-rb', 550, 262, '<div class="hd">rebuild m1</div>' +
        '<div class="dmo-m-li">1. checkout c1 → 3 pointers</div>' +
        '<div class="dmo-m-li">2. download 3 blobs by hash</div>' +
        '<div class="dmo-m-li">3. snapshot = <b>' + DV_D1 + '</b> ✓ same data</div>',
        { w: 230, cls: 'card green hidden' }) +
      moral('dv-moral', 'Version data like code: content hash → pointer in git → blob in a store'),
    steps: [
      step([16, 17, 18], 'Model <b>m1</b> was trained on <code>train.csv</code> last month. The file was overwritten since, so nobody can rebuild m1.', function (b) {
        b.add('dv-f0', 'dmo-m-bad');
      }, 2800),
      step([2, 5], 'Name data by its <b>content</b>: a hash of the bytes gives each file a short id. Same bytes, same id; one changed byte, a new id.', function (b) {
        b.hide('dv-q'); b.rm('dv-f0', 'dmo-m-bad');
        dvShowHashes(b);
      }, 2800),
      step([4, 5, 6, 7], '<code>add()</code> uploads each big file to the <b>data store</b> under its hash: ' + DV_MB1 + ' MB in 3 blobs.', function (b) {
        dvShowHashes(b); b.show('dv-st');
        range(3).forEach(function (k) {
          b.later(k * 350, function () { b.send('dv-f' + k, 'dv-b' + k, DV_H[k], 'purple'); });
          b.later(k * 350 + 650, function () { b.show('dv-b' + k); });
        });
        b.later(1700, function () { b.set('dv-tot', DV_MB1 + ' MB'); });
      }, 2900),
      step([8, 9], 'Git gets only a tiny <b>pointer file</b> per data file: its path and hash. The repo stays small.', function (b) {
        b.show('dv-st dv-b0 dv-b1 dv-b2'); b.text('dv-tot', DV_MB1 + ' MB');
        b.show('dv-git');
        range(3).forEach(function (k) { b.later(k * 250, function () { b.show('dv-p' + k); }); });
      }, 2500),
      step([12, 13, 14, 18, 19], 'The <b>snapshot</b> id is a hash of the sorted file hashes: dataset <b>' + DV_D1 + '</b>, committed to git as c1.', function (b) {
        b.show('dv-p0 dv-p1 dv-p2 dv-snap dv-ch dv-c1'); b.add('dv-snap', 'glow');
      }, 2700),
      step([20], 'Training logs <code>data_version = ' + DV_D1 + '</code>, so model <b>m1</b> remembers exactly which data made it.', function (b) {
        b.rm('dv-snap', 'glow'); b.show('dv-runs');
        b.send('dv-s1', 'dv-m1', DV_D1, 'ok');
        b.later(650, function () { b.show('dv-m1'); });
      }, 2600),
      step([5, 6, 7, 9], 'Next month <code>train.csv</code> grows to 1.2M rows: its hash becomes <b>' + DV_H2 + '</b>. The other two files are unchanged, so they are not uploaded again: ' +
        DV_MB1 + ' → <b>' + DV_MB2 + ' MB</b> stored, not ' + DV_COPY + '.', function (b) {
        b.show('dv-m1');
        b.set('dv-fr0', DV_NEW.rows); b.set('dv-fh0', dvHash(DV_H2)); b.tone('dv-f0', 'amber'); b.add('dv-f0', 'dmo-m-hot');
        b.send('dv-f0', 'dv-b3', DV_H2, 'purple');
        b.later(650, function () { b.show('dv-b3 dv-cp'); b.set('dv-tot', DV_MB2 + ' MB'); b.set('dv-ph0', dvHash(DV_H2)); });
      }, 3400),
      step([18, 19, 20], 'A new snapshot <b>' + DV_D2 + '</b> is committed as c2, and model <b>m2</b> logs it. Both datasets still exist.', function (b) {
        b.rm('dv-f0', 'dmo-m-hot');
        b.show('dv-s2 dv-c2'); b.add('dv-s2', 'glow');
        b.later(600, function () { b.show('dv-m2'); b.rm('dv-s2', 'glow'); });
      }, 2700),
      step([22, 23, 24], 'To rebuild <b>m1</b>: check out c1, read its pointers, download those blobs. The snapshot hash is <b>' + DV_D1 + '</b> again, so it is the same data.', function (b) {
        b.rm('dv-s2', 'glow'); b.show('dv-m2');
        b.add('dv-c1 dv-m1 dv-s1', 'dmo-m-pick'); b.show('dv-rb');
        [0, 1, 2].forEach(function (k) { b.send('dv-b' + k, 'dv-rb', '', 'mlo-dot'); });
      }, 3200),
      step(null, 'Every model points to a data hash, and every hash can be downloaded again.', function (b) {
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
      '<b>' + f2(v.auc) + '</b><span' + idA('mr-r' + k + 's') + '>stored</span>', { w: 380, h: 46, cls: 'dmo-m-mrow gray hidden' });
  };
  /* alias chips sit at the right end of a row */
  var mrAlias = function (b, id, k) { b.move(id, 412, MR_RY(k) + 10); };

  S.push({
    level: 'mid', id: 'model-registry', title: 'Model Registry', pillar: 'Registry', file: 'registry.py',
    tag: 'Store every model as an <b>immutable version</b> with its lineage, and let serving load an <b>alias</b> such as <code>champion</code> instead of a file.',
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
      I('mr-reg', 14, 40, '<span class="region-l">registry · churn</span>', { w: 490, h: 222, cls: 'region' }) +
      I('mr-hd', 20, 70, '<span>version</span><span>run</span><span>data</span><span>AUC</span><span>status</span>', { w: 380, cls: 'dmo-m-mhead' }) +
      range(3).map(mrRow).join('') +
      I('mr-champ', 412, MR_RY(0) + 10, 'champion', { w: 84, cls: 'dmo-m-alias green hidden' }) +
      I('mr-chal', 412, MR_RY(2) + 10, 'challenger', { w: 84, cls: 'dmo-m-alias amber hidden' }) +
      I('mr-prod', 550, 56, '<div class="hd">churn-api · production</div><div class="dmo-m-code">load("churn@champion")</div>' +
        '<div class="field"><i>serving</i><b' + idA('mr-pv') + '>–</b></div>', { w: 230, cls: 'card blue hidden' }) +
      I('mr-stg', 550, 190, '<div class="hd">staging</div><div class="dmo-m-code">load("churn@challenger")</div>' +
        '<div class="field"><i>checks</i><b' + idA('mr-sv') + '>–</b></div>', { w: 230, cls: 'card amber hidden' }) +
      I('mr-gate', 20, 284, '<div class="hd">promote(v2)</div><div class="dmo-m-li">AUC ' + f2(MR_V[1].auc) + ' ≤ champion ' + f2(MR_V[0].auc) +
        ' → <b>refused</b>. v2 stays in the registry, unused.</div>', { w: 484, cls: 'card red hidden' }) +
      I('mr-lin', 20, 284, '<div class="hd">lineage of v3</div><div class="dmo-m-chain">' +
        '<span class="chip purple">v3 · AUC ' + f2(MR_V[2].auc) + '</span><i>←</i><span class="chip">run ' + MR_V[2].run + '</span><i>←</i>' +
        '<span class="chip">data ' + MR_V[2].data + '</span><i>+</i><span class="chip">code a91f</span></div>', { w: 484, cls: 'card purple hidden' }) +
      I('mr-old', 550, 316, 'v1 is kept: going back is one alias move', { w: 230, cls: 'dmo-m-note gray hidden' }) +
      moral('mr-moral', 'Versions never change; aliases move. Serving asks for the alias.'),
    steps: [
      step([0, 1, 15, 16], 'The <b>registry</b> stores trained models as numbered versions. Production asks for <code>churn@champion</code>, not a file path.', function (b) {
        b.show('mr-prod'); b.set('mr-pv', 'nothing yet');
      }, 2600),
      step([3, 4, 5, 6, 7, 18], '<code>register()</code> adds <b>v1</b> with its run, data hash and AUC <b>' + f2(MR_V[0].auc) + '</b>. A version is never edited afterwards.', function (b) {
        b.text('mr-pv', 'nothing yet'); b.show('mr-r0'); b.tone('mr-r0', 'blue'); b.flash('mr-r0');
      }, 2600),
      step([8, 9, 13, 18], '<code>promote(v1)</code>: there is no champion yet, so the <b>champion</b> alias now points to v1. Production loads it.', function (b) {
        b.show('mr-r0 mr-champ'); b.tone('mr-r0', 'green'); b.set('mr-r0s', 'live'); b.draw('mr-w1');
        b.later(600, function () { b.set('mr-pv', 'v1 · AUC ' + f2(MR_V[0].auc)); });
      }, 2700),
      step([10, 11, 12, 19, 20], 'v2 scores AUC <b>' + f2(MR_V[1].auc) + '</b>. Promotion is <b>refused</b> because it is not better than ' + f2(MR_V[0].auc) + '. v2 stays stored for reference.', function (b) {
        b.text('mr-pv', 'v1 · AUC ' + f2(MR_V[0].auc));
        b.show('mr-r1'); b.tone('mr-r1', 'red'); b.set('mr-r1s', 'refused');
        b.later(500, function () { b.show('mr-gate'); });
      }, 3000),
      step([21], '<b>v3</b> was trained on the newer dataset <b>' + MR_V[2].data + '</b> and scores AUC <b>' + f2(MR_V[2].auc) + '</b>.', function (b) {
        b.tone('mr-r1', 'gray'); b.add('mr-r1', 'dim'); b.hide('mr-gate');
        b.show('mr-r2'); b.tone('mr-r2', 'blue'); b.flash('mr-r2');
      }, 2500),
      step([22], 'First the <b>challenger</b> alias points to v3. Staging loads it, and the checks pass on real traffic samples.', function (b) {
        b.show('mr-r2 mr-chal mr-stg'); b.tone('mr-r2', 'amber'); b.set('mr-r2s', 'staging'); b.draw('mr-w2');
        b.later(700, function () { b.set('mr-sv', '✓ all pass'); });
      }, 2800),
      step([8, 9, 10, 11, 13, 23], '<code>promote(v3)</code>: ' + f2(MR_V[2].auc) + ' &gt; ' + f2(MR_V[0].auc) + ', so the champion alias <b>moves</b> from v1 to v3. Production reloads v3 with no code change.', function (b) {
        b.text('mr-sv', '✓ all pass');
        mrAlias(b, 'mr-champ', 2); b.hide('mr-chal');
        b.tone('mr-r2', 'green'); b.set('mr-r2s', 'live');
        b.tone('mr-r0', 'gray'); b.set('mr-r0s', 'archived');
        b.later(700, function () { b.set('mr-pv', 'v3 · AUC ' + f2(MR_V[2].auc)); b.add('mr-prod', 'glow'); });
      }, 3200),
      step([5, 6, 24], 'Each version keeps its <b>lineage</b>: run, data hash and code commit. You can always explain where a prediction came from.', function (b) {
        b.text('mr-pv', 'v3 · AUC ' + f2(MR_V[2].auc)); b.rm('mr-prod', 'glow');
        b.show('mr-lin mr-old');
      }, 3000),
      step(null, 'Serving asks for an alias; the registry decides which immutable version that is.', function (b) {
        b.show('mr-moral');
      }, 3400)
    ]
  });

  /* ======================= M3. Testing ML systems ======================= */
  var MT_BASE = { tenure: 12, tickets: 0, autopay: 1 };
  var MT_LO = churn(MT_BASE), MT_HI = churn({ tenure: 12, tickets: 5, autopay: 1 });
  var MT_SL = [
    { key: 'new', label: 'new (< 6 months)', ok: 142, n: 200 },
    { key: 'mid', label: 'mid (6–24)', ok: 540, n: 600 },
    { key: 'loyal', label: 'loyal (> 24)', ok: 1150, n: 1200 }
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
    level: 'mid', id: 'ml-testing', title: 'Testing ML Systems', pillar: 'Quality', file: 'test_model.py',
    tag: 'Test the <b>data</b>, the <b>feature code</b> and the <b>model’s behaviour</b> — and check each customer group, because an average can hide a failing slice.',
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
      I('mt-list', 20, 40, '<div class="hd">pytest · 8 tests</div>' + range(8).map(mtRow).join(''), { w: 300, cls: 'card gray' }) +
      I('mt-d0', 350, 40, '<div class="hd">data + code tests</div>' +
        '<div class="dmo-m-li">columns = COLUMNS ✓ · min tenure 0 ✓</div>' +
        '<div class="dmo-m-li"' + idA('mt-d0b') + '>spend_per_month(90.0, months=0) → 90.0 ✓</div>', { w: 430, cls: 'card blue hidden' }) +
      I('mt-d1', 350, 40, '<div class="hd">invariance: change only the name</div>' +
        '<div class="dmo-m-pair"><span class="chip">Aiko</span><i>→</i><b>' + f2(MT_LO) + '</b><span class="chip">Ben</span><i>→</i><b>' + f2(MT_LO) + '</b><em>equal ✓</em></div>',
        { w: 430, cls: 'card green hidden' }) +
      I('mt-d2', 350, 40, '<div class="hd">directional: 0 → 5 support tickets</div>' +
        '<div class="dmo-m-sl dmo-m-sl2"><span>tickets 0</span><span class="dmo-m-trk"><i style="width:' + (MT_LO * 100) + '%"></i></span><b>' + f2(MT_LO) + '</b></div>' +
        '<div class="dmo-m-sl dmo-m-sl2 red"><span>tickets 5</span><span class="dmo-m-trk"><i style="width:' + (MT_HI * 100) + '%"></i></span><b>' + f2(MT_HI) + '</b></div>',
        { w: 430, cls: 'card green hidden' }) +
      I('mt-d3', 350, 40, '<div class="hd">accuracy on ' + thou(MT_N) + ' holdout rows</div>' +
        '<div class="dmo-m-li">overall ' + MT_ALL.toFixed(3) + ' ≥ 0.90 ✓ — but who is it wrong for?</div>', { w: 430, cls: 'card blue hidden' }) +
      I('mt-sl', 350, 160, '<div class="hd">accuracy per segment <small class="dmo-m-thl">line = 0.80</small></div>' +
        mtBar('mt-all', 'overall', MT_ALL, MT_N) + MT_SL.map(function (s, k) { return mtBar('mt-s' + k, s.label, MT_ACC[k], s.n); }).join(''),
        { w: 430, cls: 'card gray hidden' }) +
      I('mt-ci', 20, 336, '', { w: 300, cls: 'dmo-m-ci hidden' }) +
      moral('mt-moral', 'Test data, code and behaviour — and every slice, not just the average'),
    steps: [
      step([0], 'An ML system can fail in its <b>data</b>, its <b>code</b> or its <b>model</b>. CI runs tests for all three on every change.', function (b) {
        b.add('mt-list', 'glow');
      }, 2500),
      step([1, 2, 3, 5, 6], '<b>Data</b> tests check columns and ranges. A <b>code</b> test makes sure the feature function survives <code>months=0</code>.', function (b) {
        b.rm('mt-list', 'glow'); mtDetail(b, 0);
        mtSet(b, 0, 'run'); mtSet(b, 1, 'run');
        b.later(700, function () { mtPass(b, 2); });
      }, 2800),
      step([8, 9, 10, 11], '<b>Invariance</b>: change only the customer’s name. The score must stay the same: ' + f2(MT_LO) + ' and ' + f2(MT_LO) + '.', function (b) {
        mtPass(b, 2); mtDetail(b, 1); mtSet(b, 2, 'run');
        b.later(700, function () { mtSet(b, 2, 'ok'); });
      }, 2700),
      step([13, 14, 15, 16], '<b>Directional</b>: more support tickets should raise churn risk. It does: ' + f2(MT_LO) + ' → <b>' + f2(MT_HI) + '</b>.', function (b) {
        mtPass(b, 3); mtDetail(b, 2); mtSet(b, 3, 'run');
        b.later(700, function () { mtSet(b, 3, 'ok'); });
      }, 2700),
      step([18, 19], 'Overall accuracy on ' + thou(MT_N) + ' holdout rows is <b>' + MT_ALL.toFixed(3) + '</b>, above the 0.90 bar.', function (b) {
        mtPass(b, 4); mtDetail(b, 3); mtSet(b, 4, 'ok');
        b.show('mt-sl'); mtFill(b, 'mt-all', MT_ALL, MT_TH_SL, 3);
      }, 2700),
      step([21, 22, 23, 24], 'Now test each <b>segment</b>. Mid ' + f2(MT_ACC[1]) + ' and loyal ' + f2(MT_ACC[2]) + ' pass, but new customers score only <b>' + f2(MT_ACC[0]) + '</b> (' +
        MT_SL[0].ok + ' of ' + MT_SL[0].n + ').', function (b) {
        mtPass(b, 5); b.show('mt-sl'); mtFill(b, 'mt-all', MT_ALL, MT_TH_SL, 3);
        [1, 2, 0].forEach(function (k, j) {
          b.later(j * 500, function () { mtFill(b, 'mt-s' + k, MT_ACC[k], MT_TH_SL); mtSet(b, 5 + k, MT_ACC[k] >= MT_TH_SL ? 'ok' : 'bad'); });
        });
      }, 3200),
      step([24], 'CI <b>blocks</b> the merge: 7 passed, 1 failed. The good average hid the 200 customers the model fails most.', function (b) {
        b.add('mt-s0', 'glow');
        b.text('mt-ci', '✗ CI blocked · 7 passed · 1 failed'); b.show('mt-ci');
      }, 3000),
      step([21, 22], 'The fix is not to lower the bar: collect more data on new customers, retrain, and run the same tests again.', function (b) {
        b.rm('mt-s0', 'glow'); b.show('mt-ci'); b.text('mt-ci', '✗ CI blocked · 7 passed · 1 failed');
        b.add('mt-d3', 'dim');
      }, 3000),
      step(null, 'A model is only tested when its data, code, behaviour and every slice are tested.', function (b) {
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
    level: 'mid', id: 'batch-vs-online', title: 'Batch vs Online Scoring', pillar: 'Serving', file: 'scoring.py',
    tag: '<b>Batch</b> scores everyone ahead of time into a table; <b>online</b> scores one customer when asked. The trade-off is speed of lookup against freshness.',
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
      I('bo-l1', 20, 36, 'batch lane', { cls: 'dmo-m-lane' }) +
      I('bo-l2', 20, 352, 'online lane', { cls: 'dmo-m-lane' }) +
      box('bo-cron', 20, 62, 110, 60, 'cron', 'daily 02:00') +
      I('bo-job', 158, 62, '<b>batch job</b><small' + idA('bo-job-s') + '>waiting</small><span class="mlo-prog"><i' + idA('bo-bar') + '></i></span>', { w: 160, h: 60, cls: 'mlo-box gray' }) +
      I('bo-tab', 348, 40, '<div class="hd">score table</div>' + BO_TAB.map(function (r, k) {
        return '<div class="dmo-m-r dmo-m-r2' + (k === 1 ? ' dmo-m-key' : '') + '"' + idA('bo-t' + k) + '><span>' + r[0] + '</span><b>' + f2(r[1]) + '</b></div>';
      }).join(''), { w: 214, cls: 'card purple hidden' }) +
      I('bo-app', 596, 150, '<div class="hd">CRM app</div><div class="dmo-m-sub">customer ' + BO_CUST.id + '</div>' +
        '<div class="field"><i>batch</i><b' + idA('bo-ab') + '>–</b></div><div class="field"><i>online</i><b' + idA('bo-ao') + '>–</b></div>', { w: 184, cls: 'card blue dmo-m-app' }) +
      I('bo-ev', 20, 182, '<b>10:00</b> ' + BO_CUST.id + ' opens <b>3</b> support tickets and turns <b>autopay off</b>', { w: 300, cls: 'dmo-m-note amber hidden' }) +
      I('bo-cmp', 20, 184, '<div class="hd">batch vs online</div>' +
        '<div class="dmo-m-r dmo-m-rc dmo-m-th"><span></span><span>batch</span><span>online</span></div>' +
        '<div class="dmo-m-r dmo-m-rc"><span>latency</span><b>' + BO_LOOK + ' ms</b><b>' + (BO_FEAT + BO_MODEL) + ' ms</b></div>' +
        '<div class="dmo-m-r dmo-m-rc"><span>freshness</span><b>up to 24 h old</b><b>live</b></div>' +
        '<div class="dmo-m-r dmo-m-rc"><span>scores/day</span><b>' + thou(BO_N) + '</b><b>' + thou(BO_REQ) + '</b></div>', { w: 542, cls: 'card gray hidden' }) +
      box('bo-db', 160, 330, 160, 56, 'customer DB', 'fresh row') +
      box('bo-api', 350, 330, 212, 56, 'churn API', 'idle', 'gray') +
      moral('bo-moral', 'Batch when yesterday’s answer is fine; online when the answer must be fresh'),
    steps: [
      step([1, 2, 3, 4, 5], 'One churn model, two ways to deliver its score to the <b>CRM app</b>: a nightly <b>batch</b> table, or an <b>online</b> API.', function (b) {
        b.add('bo-app', 'glow');
      }, 2600),
      step([7, 8, 9, 10], 'At <b>02:00</b> cron starts the batch job. It scores all ' + thou(BO_N) + ' customers at ' + thou(BO_RATE) + ' rows/s: <b>' + BO_SECS + ' s</b>.', function (b) {
        b.rm('bo-app', 'glow'); boClock(b, '02:00');
        b.tone('bo-cron', 'blue'); b.tone('bo-job', 'amber'); b.set('bo-job-s', thou(BO_N) + ' rows'); b.css('bo-bar', 'width', '100%');
        b.later(1200, function () { b.set('bo-job-s', '✓ done in ' + BO_SECS + ' s'); b.tone('bo-job', 'green'); });
      }, 2800),
      step([10], 'The results land in a <b>score table</b>: customer id → score. ' + BO_CUST.id + ' gets <b>' + f2(BO_NIGHT) + '</b> (low risk).', function (b) {
        boClock(b, '02:07'); b.tone('bo-cron', 'gray'); b.tone('bo-job', 'green'); b.text('bo-job-s', '✓ done in ' + BO_SECS + ' s'); b.css('bo-bar', 'width', '100%');
        b.show('bo-tab'); b.add('bo-t1', 'glow');
      }, 2600),
      step([11, 12], 'At 09:00 the app looks the score up: one key read, <b>' + BO_LOOK + ' ms</b>. No model runs at request time.', function (b) {
        boClock(b, '09:00'); b.show('bo-tab'); b.rm('bo-t1', 'glow');
        b.draw('bo-w3'); b.send('bo-t1', 'bo-app', f2(BO_NIGHT), 'ok');
        b.later(650, function () { b.set('bo-ab', f2(BO_NIGHT) + ' · ' + BO_LOOK + ' ms'); });
      }, 2600),
      step([12], 'At <b>10:00</b> the customer opens 3 tickets and turns autopay off. The table still says ' + f2(BO_NIGHT) + ' — and will for <b>' + BO_STALE + ' hours</b>, until the next run.', function (b) {
        boClock(b, '10:00'); b.draw('bo-w3'); b.text('bo-ab', f2(BO_NIGHT) + ' · ' + BO_LOOK + ' ms');
        b.show('bo-ev'); b.tone('bo-t1', 'red'); b.add('bo-t1', 'dmo-m-stale'); b.tone('bo-ab', 'red');
      }, 3000),
      step([14, 15, 16, 17], '<b>Online</b>: the app calls the API. It reads the fresh row (' + BO_FEAT + ' ms) and runs the model (' + BO_MODEL + ' ms): <b>' + f2(BO_NOW) + '</b> — high risk, right now.', function (b) {
        boClock(b, '10:05'); b.show('bo-ev');
        b.draw('bo-w4 bo-w5'); b.tone('bo-api', 'blue'); b.set('bo-api-s', 'scoring ' + BO_CUST.id); b.tone('bo-db', 'blue');
        b.send('bo-app', 'bo-api', BO_CUST.id, '');
        b.later(700, function () { b.send('bo-api', 'bo-db', '', 'mlo-dot'); });
        b.later(1300, function () { b.send('bo-api', 'bo-app', f2(BO_NOW), 'bad'); });
        b.later(1950, function () { b.set('bo-ao', f2(BO_NOW) + ' · ' + (BO_FEAT + BO_MODEL) + ' ms'); b.tone('bo-ao', 'green'); b.tone('bo-api', 'green'); b.set('bo-api-s', '✓ ' + (BO_FEAT + BO_MODEL) + ' ms'); });
      }, 3200),
      step([8, 10, 12, 16, 17], 'Side by side: batch is faster to read and does all work at night; online is <b>fresh</b> but needs a model running all day.', function (b) {
        b.text('bo-ao', f2(BO_NOW) + ' · ' + (BO_FEAT + BO_MODEL) + ' ms'); b.tone('bo-ao', 'green'); b.tone('bo-api', 'green'); b.text('bo-api-s', '✓ ' + (BO_FEAT + BO_MODEL) + ' ms');
        b.hide('bo-ev'); b.show('bo-cmp');
      }, 3200),
      step([19, 20, 21, 22, 23], '<b>Hybrid</b>: slow features (12-month history) are computed nightly; fast ones (today’s tickets, autopay) are added live at request time.', function (b) {
        b.show('bo-cmp'); b.add('bo-cmp', 'dim');
        b.tone('bo-db', 'purple'); b.set('bo-db-s', 'nightly + live events'); b.set('bo-api-s', 'hybrid · ' + (BO_FEAT + BO_MODEL) + ' ms');
      }, 3200),
      step(null, 'Choose by how fresh the answer must be, not by habit.', function (b) {
        b.rm('bo-cmp', 'dim'); b.show('bo-cmp bo-moral');
      }, 3400)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'data-versioning': {
      facts: [
        ['Content addressing', 'A file is stored under a hash of its bytes, so identical data is stored once and any change gives a new id'],
        ['Pointer files', 'Git keeps only a small file with the path and hash; the large file lives in object storage'],
        ['Dataset id', 'A hash over all file hashes names the whole dataset, so one string identifies the exact training data'],
        ['Lineage', 'Log the dataset id with every training run, next to the code commit and parameters']
      ],
      pitfalls: [
        'Overwriting <code>train.csv</code> in place — the old model can never be reproduced.',
        'Versioning the data but not the query or script that produced it, so nobody knows how to regenerate it.',
        'Committing large data files straight into git; the repository becomes slow and huge.',
        'Keeping personal data in old snapshots forever — retention and deletion rules still apply.'
      ],
      uses: [
        'DVC, lakeFS and git-annex use content hashes and pointer files.',
        'Table formats such as Delta Lake and Apache Iceberg offer “time travel” to read a table as of an older version.',
        'Audits: show a regulator exactly which data trained a model that made a decision.'
      ],
      interview: [
        { q: 'Why hash file contents instead of using dates or file names?', a: 'A name or date says nothing about the bytes. A content hash changes whenever the data changes and stays the same when it does not, so identical files are de-duplicated and changes cannot go unnoticed.' },
        { q: 'How would you reproduce a model trained six months ago?', a: 'Read the run’s logged code commit and dataset id, check out that commit, download the data by its hashes, rebuild the same environment, and re-run training with the logged parameters and seed.' }
      ]
    },
    'model-registry': {
      facts: [
        ['Version', 'An immutable record: the model file plus run id, data version, code commit, metrics and signature'],
        ['Alias / stage', 'A movable name such as <code>champion</code>, <code>challenger</code> or Staging / Production that points to one version'],
        ['Promotion', 'Moving an alias, usually behind checks (metric better than current, tests pass, a reviewer approves)'],
        ['Rollback', 'Point the alias back to the previous version — no retraining and no redeploy of code']
      ],
      pitfalls: [
        'Serving loads a file path such as <code>model_final_v3.pkl</code>, so nobody knows which version is live.',
        'Overwriting a version in place; the lineage and any audit trail are lost.',
        'Promoting on one offline metric only — also check latency, slices and behaviour tests.',
        'Deleting old versions too early, so there is nothing to roll back to.'
      ],
      uses: [
        'MLflow Model Registry, SageMaker Model Registry and Vertex AI Model Registry.',
        'Approval workflows where a reviewer signs off before an alias moves to production.',
        'Serving platforms that watch an alias and reload the model when it changes.'
      ],
      interview: [
        { q: 'Why should serving load an alias instead of a version number?', a: 'The alias can move without any code or config change in the service, so promotion and rollback become a single registry operation with an audit record.' },
        { q: 'What should be stored with each model version?', a: 'The artifact, the training run id, dataset version, code commit, parameters, evaluation metrics, the input/output signature and who registered or promoted it.' }
      ]
    },
    'ml-testing': {
      facts: [
        ['Data tests', 'Schema, types, ranges, nulls and freshness, run before training and on live inputs'],
        ['Behaviour tests', 'Invariance (irrelevant change → same output), directional (known effect → output moves the right way), minimum functionality cases'],
        ['Slice tests', 'Accuracy per segment (new customers, region, device) with its own threshold'],
        ['Where they run', 'In CI on every change and in the training pipeline before a model may be registered']
      ],
      pitfalls: [
        'Only testing the overall metric — a good average can hide a group the model fails badly.',
        'Exact-value asserts on model outputs; they break on every retrain. Test properties and thresholds instead.',
        'Slices that are too small (a few rows) give noisy, flaky results.',
        'Testing on data that leaked into training, which makes every test look better than reality.'
      ],
      uses: [
        'pytest suites for feature code and model behaviour in CI.',
        'Data validation tools such as Great Expectations or pandera.',
        'Fairness and slice reports before a model is promoted.'
      ],
      interview: [
        { q: 'What is a directional expectation test?', a: 'A test that changes one input in a way with a known effect — for example more support tickets — and asserts the prediction moves in the expected direction, without fixing the exact value.' },
        { q: 'Why test slices separately?', a: 'Large segments dominate the average. A slice test makes sure the model is good enough for every important group, such as new customers, before it ships.' }
      ]
    },
    'batch-vs-online': {
      facts: [
        ['Batch scoring', 'A scheduled job scores every row and writes a table; reads are fast lookups, scores are as old as the last run'],
        ['Online scoring', 'An API scores one request at a time with fresh inputs; latency is feature fetch + model time'],
        ['Hybrid', 'Precompute slow, heavy features in batch; add fast, recent signals at request time'],
        ['Streaming', 'A middle path: score when an event arrives (for example in Kafka) and update the table within seconds']
      ],
      pitfalls: [
        'Using batch scores for decisions that depend on what the user did a minute ago.',
        'Online features computed differently from training features (training/serving skew).',
        'Scoring millions of rows nightly when only a small share are ever read.',
        'No fallback when the online API is slow or down — keep a default or the last batch score.'
      ],
      uses: [
        'Batch: nightly churn lists, weekly marketing segments, monthly risk reports.',
        'Online: fraud checks at payment time, search ranking, live recommendations.',
        'Hybrid: recommendations with nightly user embeddings plus the current session’s clicks.'
      ],
      interview: [
        { q: 'When is batch scoring the better choice?', a: 'When the decision can use yesterday’s data, the full population needs a score anyway, and cheap, fast lookups matter more than freshness.' },
        { q: 'What is training/serving skew and how do you avoid it?', a: 'It is when features at prediction time are computed differently from training time. Share one feature definition (for example a feature store) for both paths and monitor the live feature distributions.' }
      ]
    }
  });
})();
