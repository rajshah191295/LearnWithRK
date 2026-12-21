/* DevOps track — how code gets built, shipped, run and watched.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found with ln()).
 * Every number on stage comes from the fixed data declared next to each scene, and every
 * step's end state is set directly (a.later runs immediately while fast-forwarding), so a
 * deep link lands on exactly the same picture as live playback. CSS lives in track.css (dv-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var on = function (a, ids) { a.rm(ids, 'dv-off'); };
  var off = function (a, ids) { a.add(ids, 'dv-off'); };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b id="' + id + '-t">' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'dv-box ' + (cls || 'gray') });
  };
  var status = function (a, id, t, text) { tone(a, id, t); a.set(id + '-s', text); };
  var zone = function (id, x, y, w, h, label, cls) {
    return I(id, x, y, '<span class="region-l">' + label + '</span>', { w: w, h: h, cls: 'region ' + (cls || '') });
  };
  /* index of the first code line containing s (searching from line `from`) */
  var ln = function (code, s, from) {
    for (var k = from || 0; k < code.length; k++) if (code[k].indexOf(s) !== -1) return k;
    return -1;
  };
  var lns = function (code, list) { return list.map(function (s) { return ln(code, s); }); };
  /* n request dots, `gap` ms apart; dest(i) gives the target; optional hop goes via a middle element */
  var dots = function (a, n, gap, from, dest, cls, hop) {
    range(n).forEach(function (i) {
      a.later(i * gap, function () {
        var d = dest(i), c = 'dv-dot ' + (typeof cls === 'function' ? cls(i) : (cls || ''));
        if (!d) return;
        if (hop) { a.send(from, hop, '', c); a.later(600, function () { a.send(hop, d, '', c); }); }
        else a.send(from, d, '', c);
      });
    });
  };

  var S = [];

  /* ======================= 1. CI/CD Pipeline ======================= */
  var CI = [
    'name: ci',
    'on:',
    '  push:',
    '    branches: [main]',
    '  pull_request:',
    '',
    'jobs:',
    '  build:',
    '    runs-on: ubuntu-latest',
    '    steps:',
    '      - uses: actions/checkout@v4',
    '      - run: npm ci',
    '      - run: npm run lint',
    '      - run: npm test',
    '      - run: npm run build',
    '      - uses: actions/upload-artifact@v4',
    '        with:',
    '          name: web-dist',
    '          path: dist/',
    '',
    '  staging:',
    '    needs: build',
    "    if: github.ref == 'refs/heads/main'",
    '    runs-on: ubuntu-latest',
    '    environment: staging',
    '    steps:',
    '      - uses: actions/download-artifact@v4',
    '        with: { name: web-dist }',
    '      - run: ./deploy.sh staging',
    '',
    '  production:',
    '    needs: staging',
    '    runs-on: ubuntu-latest',
    '    environment: production  # approval',
    '    steps:',
    '      - uses: actions/download-artifact@v4',
    '        with: { name: web-dist }',
    '      - run: ./deploy.sh production'
  ];
  var CX = [164, 286, 408, 530, 652], CW = 110, CY = 88, CH = 56;
  var DX = [652, 502, 352], DW = 110, DY = 216;              /* staging, approval, production (snake back) */
  var CB = ['checkout', 'install', 'lint', 'test', 'build'], CD = ['staging', 'approval', 'production'];
  var BIDS = 'ci-b0 ci-b1 ci-b2 ci-b3 ci-b4', DIDS = 'ci-d0 ci-d1 ci-d2';
  var CI_OK = ['✓ cloned', '✓ 312 pkgs', '✓ 0 errors', '✓ 48 passed', '✓ 2.1 MB'];
  var ciLog = function (a, html, cls) { a.set('ci-log-t', html); a.rm('ci-log', 'dv-bad dv-good'); if (cls) a.add('ci-log', cls); };
  var ciReset = function (a) {
    range(5).forEach(function (k) { status(a, 'ci-b' + k, 'gray', '·'); });
    a.rm(BIDS + ' ' + DIDS, 'glow dv-skip');
  };
  S.push({
    id: 'ci-cd', title: 'CI/CD Pipeline', pillar: 'Delivery', file: '.github/workflows/ci.yml', lang: 'yaml',
    tag: 'Every push runs the <b>same automated pipeline</b>: build and test on each commit, then deploy through staging to production.',
    code: CI.join('\n'),
    html:
      I('ci-z1', 150, 56, '<span class="region-l">job: build</span>', { w: 628, h: 112, cls: 'region' }) +
      I('ci-z2', 336, 184, '<span class="region-l">deploy jobs · main only</span>', { w: 442, h: 112, cls: 'region' }) +
      svg(
        wire('ci-w0', 'M 138 116 L 162 116', { cls: 'drawn' }) +
        range(4).map(function (k) { return wire('ci-w' + (k + 1), 'M ' + (CX[k] + CW) + ' 116 L ' + (CX[k + 1] - 2) + ' 116', { cls: 'drawn' }); }).join('') +
        wire('ci-w5', 'M 707 144 L 707 214', { cls: 'drawn' }) +
        wire('ci-w6', 'M ' + DX[0] + ' 244 L ' + (DX[1] + DW + 2) + ' 244', { cls: 'drawn' }) +
        wire('ci-w7', 'M ' + DX[1] + ' 244 L ' + (DX[2] + DW + 2) + ' 244', { cls: 'drawn' })) +
      I('ci-trig', 20, 88, '<b id="ci-trig-t">git push</b><small id="ci-trig-s">a3f · PR #12</small>', { w: 118, h: 56, cls: 'dv-trig blue' }) +
      CB.map(function (n, k) { return box('ci-b' + k, CX[k], CY, CW, CH, n, '·'); }).join('') +
      CD.map(function (n, k) { return box('ci-d' + k, DX[k], DY, DW, CH, n, '·', k === 1 ? 'gray dv-gate' : 'gray'); }).join('') +
      I('ci-pr', 20, 184, '<div class="hd">PR #12 → main</div>' +
        '<div class="field"><i>required check: build</i><b id="ci-chk">–</b></div>' +
        '<div class="dv-btn gray" id="ci-merge">Merge pull request</div>', { w: 296, cls: 'card gray' }) +
      I('ci-log', 20, 318, '<span class="dv-pr">$</span> <span id="ci-log-t">waiting for a push…</span>', { w: 758, cls: 'dv-term' }) +
      moral(398, 'Every commit takes the same automated path — a red test stops it'),
    steps: [
      { line: [1, 2, 3, 4, ln(CI, 'checkout')], say: 'Pushing commit <b>a3f</b> to a pull request triggers the workflow: run <b>#41</b> checks out the code.', run: function (a) {
        a.add('ci-trig', 'glow'); a.set('ci-trig-s', 'a3f · run #41');
        a.send('ci-trig', 'ci-b0', 'a3f', '');
        status(a, 'ci-b0', 'amber', 'running…'); ciLog(a, 'git checkout a3f');
        a.later(800, function () { a.rm('ci-trig', 'glow'); status(a, 'ci-b0', 'green', CI_OK[0]); });
      }, wait: 2400 },
      { line: [ln(CI, 'npm ci'), ln(CI, 'lint')], say: 'Steps run in order on a fresh runner: dependencies install, then <b>lint</b> passes.', run: function (a) {
        a.rm('ci-trig', 'glow'); status(a, 'ci-b0', 'green', CI_OK[0]);
        status(a, 'ci-b1', 'amber', 'running…'); ciLog(a, 'npm ci');
        a.later(700, function () { status(a, 'ci-b1', 'green', CI_OK[1]); status(a, 'ci-b2', 'amber', 'running…'); ciLog(a, 'npm run lint'); });
        a.later(1400, function () { status(a, 'ci-b2', 'green', CI_OK[2]); ciLog(a, 'npm run lint → 0 problems', 'dv-good'); });
      }, wait: 2500 },
      { line: ln(CI, 'npm test'), say: '<code>npm test</code> fails — <b>47 passed, 1 failed</b> — so the run stops and later steps are skipped.', run: function (a) {
        status(a, 'ci-b3', 'amber', 'running…'); ciLog(a, 'npm test');
        a.later(900, function () {
          status(a, 'ci-b3', 'red', '✗ 1 failed'); a.add('ci-b3', 'glow');
          status(a, 'ci-b4', 'gray', 'skipped'); a.add('ci-b4', 'dv-skip');
          ciLog(a, 'npm test → 47 passed, 1 failed (cart.test.js)', 'dv-bad');
        });
      }, wait: 2700 },
      { line: [7, ln(CI, 'npm test')], say: 'The required check is red, so the pull request <b>cannot be merged</b>.', run: function (a) {
        a.rm('ci-b3', 'glow');
        tone(a, 'ci-pr', 'red'); a.set('ci-chk', '✗ failed');
        tone(a, 'ci-merge', 'red'); a.text('ci-merge', '✗ Merge blocked'); a.flash('ci-merge', 'shake');
      }, wait: 2500 },
      { line: lns(CI, ['checkout', 'npm ci', 'lint', 'npm test', 'npm run build', 'upload-artifact']), say: 'The fix <b>b72</b> runs #42: all <b>48</b> tests pass, <code>web-dist</code> is built once, and the PR can merge.', run: function (a) {
        ciReset(a); a.set('ci-trig-s', 'b72 · run #42'); a.add('ci-trig', 'glow');
        tone(a, 'ci-pr', 'gray'); a.set('ci-chk', 'running…'); tone(a, 'ci-merge', 'gray'); a.text('ci-merge', 'Merge pull request');
        a.send('ci-trig', 'ci-b0', 'b72', '');
        range(5).forEach(function (k) {
          a.later(250 + k * 330, function () { status(a, 'ci-b' + k, 'green', CI_OK[k]); });
        });
        a.later(1200, function () { ciLog(a, 'npm test → 48 passed', 'dv-good'); });
        a.later(1700, function () {
          a.rm('ci-trig', 'glow'); ciLog(a, 'upload-artifact web-dist (2.1 MB)', 'dv-good');
          tone(a, 'ci-pr', 'green'); a.set('ci-chk', '✓ passed'); tone(a, 'ci-merge', 'green'); a.text('ci-merge', '✓ Ready to merge');
        });
      }, wait: 3000 },
      { line: [2, 3, 20, 21, 22, 24, 26, 27, 28], say: 'Merging pushes to <b>main</b>: run #43 passes again and deploys the artifact to <b>staging</b>.', run: function (a) {
        a.rm('ci-trig', 'glow');
        range(5).forEach(function (k) { status(a, 'ci-b' + k, 'green', CI_OK[k]); });
        a.text('ci-merge', '✓ Merged'); a.set('ci-trig-t', 'push main'); a.set('ci-trig-s', 'b72 · run #43');
        status(a, 'ci-d0', 'amber', 'deploying…'); ciLog(a, './deploy.sh staging');
        a.send('ci-b4', 'ci-d0', 'web-dist', '');
        a.later(1000, function () { status(a, 'ci-d0', 'green', '✓ deployed'); ciLog(a, './deploy.sh staging → ok', 'dv-good'); });
      }, wait: 2800 },
      { line: [30, 31, 33], say: '<code>production</code> is a protected environment: the job <b>waits</b> until a reviewer approves.', run: function (a) {
        status(a, 'ci-d0', 'green', '✓ deployed');
        status(a, 'ci-d1', 'amber', 'waiting…'); a.add('ci-d1', 'glow'); ciLog(a, 'production: waiting for review');
        a.later(1400, function () { a.rm('ci-d1', 'glow'); status(a, 'ci-d1', 'green', '✓ approved'); ciLog(a, 'review approved', 'dv-good'); });
      }, wait: 2900 },
      { line: [35, 36, 37], say: 'The <b>same</b> tested artifact is deployed to production — <b>b72</b> is live.', run: function (a) {
        a.rm('ci-d1', 'glow'); status(a, 'ci-d1', 'green', '✓ approved');
        a.send('ci-d1', 'ci-d2', 'web-dist', '');
        status(a, 'ci-d2', 'amber', 'deploying…'); ciLog(a, './deploy.sh production');
        a.later(900, function () { status(a, 'ci-d2', 'green', '✓ b72 live'); a.add('ci-d2', 'glow'); ciLog(a, './deploy.sh production → ok', 'dv-good'); });
      }, wait: 2700 },
      { say: 'Automate the path, gate it with tests, and ship one artifact everywhere.', run: function (a) {
        a.rm('ci-d2', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Containers & Docker ======================= */
  var DK = [
    'FROM node:20-alpine',
    'WORKDIR /app',
    'COPY package*.json ./',
    'RUN npm ci --omit=dev',
    'COPY . .',
    'EXPOSE 80',
    'CMD ["node", "server.js"]',
    '',
    '# $ docker build -t web:1.0 .',
    '# $ docker run -d -p 8080:80 web:1.0',
    '# $ curl localhost:8080'
  ];
  var lay = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, h: 36, cls: 'dv-layer dv-mid hidden ' + cls }); };
  /* image layers: id, instruction, size, y, tone   (132 + 0 + 0.004 + 38 + 1.2 ≈ 171 MB) */
  var LY = [
    ['ly0', 'FROM node:20-alpine', '132 MB', 318, 'gray'],
    ['ly1', 'WORKDIR /app', '0 B', 280, 'gray'],
    ['ly2', 'COPY package*.json ./', '4 kB', 242, 'blue'],
    ['ly3', 'RUN npm ci --omit=dev', '38 MB', 204, 'purple'],
    ['ly4', 'COPY . .', '1.2 MB', 166, 'green']
  ];
  var BL = [['[1/5] FROM node:20-alpine', '2.8s'], ['[2/5] WORKDIR /app', '0.1s'], ['[3/5] COPY package*.json ./', '0.1s'],
    ['[4/5] RUN npm ci --omit=dev', '34.0s'], ['[5/5] COPY . .', '0.4s']];   /* total 37.4 s */
  var VM_IDS = 'vm-t vm-hw vm-os vm-hv vm-g1 vm-g2 vm-l1 vm-l2 vm-a1 vm-a2 vm-n';
  var CT_IDS = 'ct-t ct-hw ct-os ct-rt ct-l1 ct-l2 ct-a1 ct-a2 ct-n';
  var blRow = function (a, k, t, txt) { a.show('bl' + k); tone(a, 'bl' + k + '-t', t); a.set('bl' + k + '-t', txt); };
  S.push({
    id: 'docker', title: 'Containers & Docker', pillar: 'Containers', file: 'Dockerfile', lang: 'dockerfile',
    tag: 'A container packages an app with its libraries and shares the host kernel. An <b>image</b> is a stack of cached <b>layers</b>.',
    code: DK.join('\n'),
    html: svg(
        wire('dw-c', 'M 500 110 L 500 176', { cls: 'blue' }) +
        wire('dw-p', 'M 534 196 L 564 196', { cls: 'blue' })) +
      /* part A: VM vs container stacks */
      I('vm-t', 60, 70, 'Virtual machines', { w: 300, cls: 'dv-ttl hidden' }) +
      lay('vm-hw', 60, 318, 300, 'hardware', 'gray') +
      lay('vm-os', 60, 276, 300, 'host OS', 'gray') +
      lay('vm-hv', 60, 234, 300, 'hypervisor', 'purple') +
      lay('vm-g1', 60, 192, 147, 'guest OS', 'amber') + lay('vm-g2', 213, 192, 147, 'guest OS', 'amber') +
      lay('vm-l1', 60, 150, 147, 'libs', 'blue') + lay('vm-l2', 213, 150, 147, 'libs', 'blue') +
      lay('vm-a1', 60, 108, 147, 'app A', 'green') + lay('vm-a2', 213, 108, 147, 'app B', 'green') +
      I('vm-n', 60, 364, 'a full OS per app · GBs · boots in minutes', { w: 300, cls: 'dv-note hidden' }) +
      I('ct-t', 440, 70, 'Containers', { w: 300, cls: 'dv-ttl hidden' }) +
      lay('ct-hw', 440, 318, 300, 'hardware', 'gray') +
      lay('ct-os', 440, 276, 300, 'host OS · one shared kernel', 'blue') +
      lay('ct-rt', 440, 234, 300, 'container runtime', 'purple') +
      lay('ct-l1', 440, 192, 147, 'libs', 'blue') + lay('ct-l2', 593, 192, 147, 'libs', 'blue') +
      lay('ct-a1', 440, 150, 147, 'app A', 'green') + lay('ct-a2', 593, 150, 147, 'app B', 'green') +
      I('ct-n', 440, 364, 'no guest OS · MBs · starts in seconds', { w: 300, cls: 'dv-note hidden' }) +
      /* part B: image layers + build log */
      I('ly-img', 40, 90, 'image <b>web:1.0</b> · <b id="ly-size">building…</b>', { w: 320, cls: 'dv-imghd hidden' }) +
      I('ly-meta', 40, 126, '<span class="chip">EXPOSE 80</span><span class="chip">CMD node server.js</span><i>no layer</i>', { w: 320, cls: 'dv-meta hidden' }) +
      LY.map(function (L) { return I(L[0], 40, L[3], '<b>' + L[1] + '</b><span id="' + L[0] + '-z">' + L[2] + '</span>', { w: 320, h: 34, cls: 'dv-layer hidden ' + L[4] }); }).join('') +
      I('bl', 392, 56, '<div class="hd" id="bl-h">$ docker build -t web:1.0 .</div>' +
        BL.map(function (r, k) { return '<div class="dv-brow hidden" id="bl' + k + '"><span>' + r[0] + '</span><em id="bl' + k + '-t">…</em></div>'; }).join('') +
        '<div class="dv-tot hidden" id="bl-tot">…</div>', { w: 388, cls: 'dv-term hidden' }) +
      I('od', 392, 258, '<div class="hd">why order matters</div>' +
        '<div class="dv-ord green"><b>✓ deps first, code last</b><span>edit code → only the last layer rebuilds · 1 s</span></div>' +
        '<div class="dv-ord red"><b>✗ COPY . . before npm ci</b><span>edit code → npm ci runs again · 35 s</span></div>', { w: 388, cls: 'card gray hidden' }) +
      /* part C: run the container */
      I('rc', 392, 56, '<div class="dv-tl"><span class="dv-pr">$</span> curl localhost:8080</div><div class="dv-tl" id="rc-o">…</div>', { w: 388, cls: 'dv-term hidden' }) +
      zone('hz', 392, 140, 388, 210, 'host machine', 'hidden') +
      I('hp', 424, 180, 'host <b>:8080</b>', { w: 110, cls: 'dv-port blue hidden' }) +
      I('pm', 424, 222, '-p 8080:80', { w: 110, cls: 'dv-note hidden' }) +
      I('ctr', 566, 172, '<div class="hd">container web-1</div><div class="dv-wl">writable layer</div>' +
        '<div class="dv-ro">image · read-only</div><div class="dv-cport">:80 · node server.js</div>', { w: 200, cls: 'card green hidden' }) +
      moral(398, 'An image is a stack of cached layers; a container is that image, running'),
    steps: [
      { say: 'A <b>virtual machine</b> virtualises hardware: every app carries its own full <b>guest OS</b>.', run: function (a) {
        ['vm-t vm-hw', 'vm-os', 'vm-hv', 'vm-g1 vm-g2', 'vm-l1 vm-l2', 'vm-a1 vm-a2 vm-n'].forEach(function (ids, k) {
          a.later(k * 250, function () { a.show(ids); });
        });
        a.later(1600, function () { a.add('vm-g1 vm-g2', 'glow'); });
      }, wait: 2800 },
      { line: 0, say: 'A <b>container</b> shares the host’s <b>kernel</b> — it packages only the app and its libraries.', run: function (a) {
        a.show(VM_IDS); a.rm('vm-g1 vm-g2', 'glow');
        ['ct-t ct-hw', 'ct-os', 'ct-rt', 'ct-l1 ct-l2', 'ct-a1 ct-a2 ct-n'].forEach(function (ids, k) {
          a.later(k * 250, function () { a.show(ids); });
        });
        a.later(1400, function () { a.add('ct-os', 'glow'); });
      }, wait: 3000 },
      { line: [8, 0, 1], say: '<code>docker build</code> runs the Dockerfile top-down; each instruction adds a read-only <b>layer</b>.', run: function (a) {
        a.rm('ct-os', 'glow'); a.hide(VM_IDS + ' ' + CT_IDS);
        a.show('bl ly-img');
        a.later(300, function () { a.show('ly0'); blRow(a, 0, 'gray', BL[0][1]); });
        a.later(900, function () { a.show('ly1'); blRow(a, 1, 'gray', BL[1][1]); });
      }, wait: 2400 },
      { line: [2, 3], say: 'Copy just <code>package*.json</code>, then install dependencies — the slow step, <b>34 s</b>.', run: function (a) {
        a.show('ly2'); blRow(a, 2, 'gray', BL[2][1]);
        blRow(a, 3, 'amber', 'running…');
        a.later(1000, function () { a.show('ly3'); blRow(a, 3, 'gray', BL[3][1]); });
      }, wait: 2500 },
      { line: [4, 5, 6], say: 'App code is the <b>last</b> layer; <code>EXPOSE</code> and <code>CMD</code> only set metadata. Image: <b>171 MB</b>.', run: function (a) {
        a.show('ly4'); blRow(a, 4, 'gray', BL[4][1]);
        a.later(600, function () {
          a.show('ly-meta bl-tot'); a.set('bl-tot', 'built in 37 s'); a.set('ly-size', '171 MB');
        });
      }, wait: 2600 },
      { line: [4, 8], say: 'Edit only <code>server.js</code> and rebuild: layers 1–4 are <b>CACHED</b>; only <code>COPY . .</code> re-runs — <b>1 s</b>.', run: function (a) {
        a.set('bl-h', '$ docker build -t web:1.0 .  # server.js edited');
        range(4).forEach(function (k) { blRow(a, k, 'green', 'CACHED'); });
        a.add('ly0 ly1 ly2 ly3', 'dv-cached');
        blRow(a, 4, 'amber', '0.4s'); a.flash('ly4', 'pulse');
        a.set('bl-tot', 'rebuilt in 1 s'); tone(a, 'bl-tot', 'green');
      }, wait: 2900 },
      { line: [2, 3, 4], say: 'Order matters: a change invalidates its layer <b>and every layer after it</b> — so copy code last.', run: function (a) {
        a.show('od');
      }, wait: 2900 },
      { line: [9, 10], say: '<code>docker run -p 8080:80</code> starts a container; host port <b>8080</b> forwards to port <b>80</b> inside.', run: function (a) {
        a.hide('bl od'); a.show('rc hz hp pm'); a.draw('dw-c dw-p');
        a.spawn('ctr', 'ly-img');
        a.later(900, function () { a.send('rc', 'hp', 'GET /', ''); });
        a.later(1500, function () { a.send('hp', 'ctr', ':80', ''); });
        a.later(2200, function () { a.send('ctr', 'rc', '200', 'ok'); });
        a.later(2800, function () { a.set('rc-o', '<span class="dv-good">HTTP/1.1 200 OK</span> · from web-1'); });
      }, wait: 3600 },
      { say: 'Build once into layers, run anywhere as containers.', run: function (a) {
        a.set('rc-o', '<span class="dv-good">HTTP/1.1 200 OK</span> · from web-1'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Kubernetes Basics ======================= */
  var K8 = [
    '# $ kubectl apply -f web.yaml',
    'apiVersion: apps/v1',
    'kind: Deployment',
    'metadata:',
    '  name: web',
    'spec:',
    '  replicas: 3',
    '  selector:',
    '    matchLabels:',
    '      app: web',
    '  template:',
    '    metadata:',
    '      labels:',
    '        app: web',
    '    spec:',
    '      containers:',
    '        - name: web',
    '          image: web:1.0',
    '          ports:',
    '            - containerPort: 80',
    '---',
    'apiVersion: v1',
    'kind: Service',
    'metadata:',
    '  name: web',
    'spec:',
    '  selector:',
    '    app: web',
    '  ports:',
    '    - port: 80',
    '      targetPort: 80'
  ];
  var NX = [260, 434, 608], NY = 136, NW = 160, NH = 166, SLOT = [172, 218];
  /* pods: id, name, node, slot */
  var PODS = [['kp-a', 'web-a1', 0, 0], ['kp-b', 'web-b2', 1, 0], ['kp-c', 'web-c3', 2, 0], ['kp-d', 'web-d4', 1, 1], ['kp-e', 'web-e5', 0, 1]];
  var pod = function (P) {
    return I(P[0], NX[P[2]] + 12, SLOT[P[3]], '<i class="dv-pdot"></i><b>' + P[1] + '</b><small id="' + P[0] + '-s">Pending</small>', { w: 136, h: 38, cls: 'dv-pod amber hidden' });
  };
  var pst = function (a, id, t, text) { tone(a, id, t); a.set(id + '-s', text); };
  var kAct = function (a, id) { a.rm('k-api k-etcd k-sch k-ctl', 'dv-act'); if (id) a.add(id, 'dv-act'); };
  var kEv = function (a, html) { a.set('k-ev-t', html); };
  var SVC0 = ln(K8, '---');
  S.push({
    id: 'kubernetes', title: 'Kubernetes Basics', pillar: 'Orchestration', file: 'web.yaml', lang: 'yaml',
    tag: 'You declare the <b>desired state</b> — “3 copies of web” — and the control plane keeps making it true, even when things break.',
    code: K8.join('\n'),
    html:
      NX.map(function (x, k) { return zone('kn' + k, x, NY, NW, NH, 'node-' + (k + 1)); }).join('') +
      svg(wire('k-wu', 'M 358 82 L 380 82', { cls: 'drawn' })) +
      I('k-cp', 20, 56, '<div class="hd">control plane</div>' +
        '<div class="dv-comp" id="k-api"><b>api-server</b><small>kubectl talks here</small></div>' +
        '<div class="dv-comp" id="k-etcd"><b>etcd</b><small>stores desired state</small></div>' +
        '<div class="dv-comp" id="k-sch"><b>scheduler</b><small>picks a node</small></div>' +
        '<div class="dv-comp" id="k-ctl"><b>controller</b><small>actual → desired</small></div>' +
        '<div class="field"><i>desired</i><b id="k-des">–</b></div>' +
        '<div class="field"><i>ready</i><b id="k-rdy">–</b></div>', { w: 214, cls: 'card purple' }) +
      I('k-user', 262, 60, 'users', { w: 96, h: 44, cls: 'dv-client' }) +
      I('k-svc', 382, 58, '<b>Service web</b><small id="k-svc-s">selector app=web</small>', { w: 260, h: 48, cls: 'dv-box gray dv-faded' }) +
      NX.map(function (x, k) { return I('kn' + k + '-st', x + 12, 268, 'Ready', { w: 136, cls: 'dv-nst green' }); }).join('') +
      PODS.map(pod).join('') +
      I('k-ev', 260, 318, '<span class="dv-pr">events</span> <span id="k-ev-t">–</span>', { w: 508, cls: 'dv-term' }) +
      moral(398, 'Declare the desired state — Kubernetes keeps making it true'),
    steps: [
      { line: [0, 1, 2, 6], say: '<code>kubectl apply</code> sends the manifest to the <b>API server</b>; etcd stores the desired state: <b>3 replicas</b>.', run: function (a) {
        kAct(a, 'k-api'); a.later(600, function () { kAct(a, 'k-etcd'); a.set('k-des', '3 replicas'); a.set('k-rdy', '0 / 3'); });
        kEv(a, 'deployment.apps/web created');
      }, wait: 2600 },
      { line: lns(K8, ['template:', 'containers:', 'image:']), say: 'The <b>scheduler</b> places each of the 3 pods on a node with free capacity.', run: function (a) {
        kAct(a, 'k-sch');
        ['kp-a', 'kp-b', 'kp-c'].forEach(function (id, k) { a.later(k * 350, function () { a.spawn(id, 'k-sch'); }); });
        kEv(a, 'scheduled web-a1→node-1 · web-b2→node-2 · web-c3→node-3');
      }, wait: 2500 },
      { line: ln(K8, 'image:'), say: 'Each node’s agent (<b>kubelet</b>) pulls <code>web:1.0</code> and starts the container: <b>3 / 3</b> ready.', run: function (a) {
        kAct(a, null);
        ['kp-a', 'kp-b', 'kp-c'].forEach(function (id, k) { a.later(k * 300, function () { pst(a, id, 'green', 'Running'); }); });
        a.later(900, function () { a.set('k-rdy', '3 / 3'); });
        kEv(a, 'pulled web:1.0 · 3 / 3 Running');
      }, wait: 2400 },
      { line: 6, say: 'Pod <b>web-b2</b> dies — only <b>2</b> are running now, but 3 are desired.', run: function (a) {
        pst(a, 'kp-b', 'red', 'Failed'); a.flash('kp-b', 'shake');
        a.set('k-rdy', '2 / 3'); tone(a, 'k-cp', 'red');
        kEv(a, '<span class="dv-bad">web-b2 terminated · ready 2 / 3</span>');
      }, wait: 2400 },
      { line: 6, say: 'The <b>controller</b> sees 2 ≠ 3 and creates a replacement pod — <b>self-healing</b>.', run: function (a) {
        kAct(a, 'k-ctl'); a.hide('kp-b');
        a.spawn('kp-d', 'k-ctl'); pst(a, 'kp-d', 'amber', 'Pending');
        a.later(1000, function () { pst(a, 'kp-d', 'green', 'Running'); a.set('k-rdy', '3 / 3'); tone(a, 'k-cp', 'purple'); });
        kEv(a, 'created web-d4 → node-2');
      }, wait: 2700 },
      { line: 6, say: '<b>node-3</b> fails: after a timeout its pod is recreated on a healthy node — back to <b>3 / 3</b>.', run: function (a) {
        kAct(a, null); tone(a, 'k-cp', 'purple');
        a.add('kn2', 'dv-down'); tone(a, 'kn2-st', 'red'); a.set('kn2-st', 'NotReady');
        pst(a, 'kp-c', 'gray', 'Unknown'); a.set('k-rdy', '2 / 3');
        kEv(a, '<span class="dv-bad">node-3 NotReady · web-c3 lost</span>');
        a.later(1200, function () {
          kAct(a, 'k-ctl'); a.hide('kp-c'); a.spawn('kp-e', 'k-ctl'); pst(a, 'kp-e', 'amber', 'Pending');
          kEv(a, 'created web-e5 → node-1');
        });
        a.later(2100, function () { pst(a, 'kp-e', 'green', 'Running'); a.set('k-rdy', '3 / 3'); });
      }, wait: 3300 },
      { line: range(K8.length - SVC0 - 1).map(function (k) { return SVC0 + 1 + k; }), say: 'A <b>Service</b> gives one stable address and load-balances to every pod labelled <code>app=web</code>.', run: function (a) {
        kAct(a, null);
        tone(a, 'k-svc', 'blue'); a.rm('k-svc', 'dv-faded'); a.set('k-svc-s', 'app=web → 3 endpoints');
        kEv(a, 'service/web → web-a1, web-e5, web-d4 (:80)');
        dots(a, 9, 260, 'k-user', function (i) { return ['kp-a', 'kp-e', 'kp-d'][i % 3]; }, 'blue', 'k-svc');
      }, wait: 3600 },
      { say: 'You describe <b>what</b> you want; controllers keep fixing reality to match.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Infrastructure as Code ======================= */
  var TF = [
    'provider "aws" {',
    '  region = "eu-west-1"',
    '}',
    '',
    'resource "aws_instance" "web" {',
    '  count         = 2',
    '  ami           = "ami-0abc1234"',
    '  instance_type = "t3.small"',
    '}',
    '',
    'resource "aws_s3_bucket" "assets" {',
    '  bucket = "demo-assets"',
    '}',
    '',
    '# $ terraform plan   # preview the diff',
    '# $ terraform apply  # make it real',
    '# both read and write terraform.tfstate'
  ];
  var TW = [428, 546, 664];
  /* plan panel: rows = [[symbol, text, tone], ...], up to 4 rows + a summary line */
  var plan = function (a, head, rows, sum) {
    a.set('t-ph', head);
    range(4).forEach(function (k) {
      var r = rows[k], id = 'tp' + k;
      if (!r) { a.hide(id); return; }
      a.text(id, '<b>' + r[0] + '</b><span>' + r[1] + '</span>'); tone(a, id, r[2]); a.show(id);
    });
    a.set('t-psum', sum);
  };
  var srow = function (id, addr, rid, typ, hidden) {
    return '<div class="dv-srow' + (hidden ? ' hidden' : '') + '" id="' + id + '"><span>' + addr + '</span><span>' + rid + '</span><em id="' + id + '-t">' + typ + '</em></div>';
  };
  S.push({
    id: 'infrastructure-as-code', title: 'Infrastructure as Code', pillar: 'Provisioning', file: 'main.tf', lang: 'hcl',
    tag: 'Servers and buckets are declared in <b>code</b>; <code>plan</code> shows the diff, <code>apply</code> makes it real, and <b>state</b> remembers what exists.',
    code: TF.join('\n'),
    html:
      zone('t-cloud', 416, 56, 364, 186, 'cloud · eu-west-1') +
      I('t-cfg', 20, 56, '<div class="hd">main.tf</div>' +
        '<div class="field"><i>aws_instance.web</i><b id="t-c1">count 2 · t3.small</b></div>' +
        '<div class="field"><i>aws_s3_bucket.assets</i><b id="t-c2">demo-assets</b></div>', { w: 380, cls: 'card purple dv-cfg' }) +
      I('t-plan', 20, 178, '<div class="hd" id="t-ph">$ terraform plan</div>' +
        range(4).map(function (k) { return '<div class="dv-pl hidden" id="tp' + k + '"></div>'; }).join('') +
        '<div class="dv-psum" id="t-psum">no plan yet</div>', { w: 380, cls: 'dv-term' }) +
      TW.map(function (x, k) { return box('tw' + k, x, 92, 106, 54, 'web[' + k + ']', 't3.small', 'blue hidden'); }).join('') +
      box('tb', 428, 168, 160, 54, 'bucket', 'demo-assets', 'purple hidden') +
      I('t-con', 604, 176, 'manual console edit', { w: 166, cls: 'dv-actor amber hidden' }) +
      I('t-state', 416, 256, '<div class="hd">terraform.tfstate</div>' +
        srow('ts0', 'aws_instance.web[0]', 'i-0a1b2c3d', 't3.small', true) +
        srow('ts1', 'aws_instance.web[1]', 'i-0e5f6a7b', 't3.small', true) +
        srow('ts2', 'aws_instance.web[2]', 'i-09c8d7e6', 't3.medium', true) +
        srow('ts3', 'aws_s3_bucket.assets', 'demo-assets', 'bucket', true) +
        '<div class="dv-note dv-collapse" id="ts-empty" style="text-align:left">empty — nothing created yet</div>', { w: 364, cls: 'card blue' }) +
      moral(398, 'Code is the source of truth — plan shows the diff, state tracks reality'),
    steps: [
      { line: [4, 5, 6, 7, 8, 10, 11, 12], say: 'Infrastructure is declared in <b>code</b>: 2 web servers and 1 bucket in <code>main.tf</code>.', run: function (a) {
        a.add('t-cfg', 'glow'); a.flash('t-c1 t-c2', 'pulse');
      }, wait: 2400 },
      { line: 14, say: '<code>terraform plan</code> compares code with the (empty) state: <b>3 to add</b>, nothing touched yet.', run: function (a) {
        a.rm('t-cfg', 'glow');
        plan(a, '$ terraform plan', [['+', 'aws_instance.web[0]', 'green'], ['+', 'aws_instance.web[1]', 'green'], ['+', 'aws_s3_bucket.assets', 'green']],
          'Plan: 3 to add, 0 to change, 0 to destroy.');
      }, wait: 2600 },
      { line: [15, 16], say: '<code>apply</code> creates exactly what the plan showed and records each real ID in the <b>state file</b>.', run: function (a) {
        a.set('t-ph', '$ terraform apply');
        ['tw0', 'tw1', 'tb'].forEach(function (id, k) { a.later(k * 350, function () { a.spawn(id, 't-plan'); }); });
        a.later(1100, function () { a.hide('ts-empty'); a.show('ts0 ts1 ts3'); a.set('t-psum', 'Resources: 3 added, 0 changed, 0 destroyed.'); });
      }, wait: 2900 },
      { line: [5, 7, 10, 11, 12], say: 'Edit the code: <b>count = 3</b>, <b>t3.medium</b>, and delete the bucket block.', run: function (a) {
        a.add('t-cfg', 'glow');
        a.set('t-c1', 'count 3 · t3.medium'); a.set('t-c2', '<span class="dv-strike">deleted</span>');
      }, wait: 2400 },
      { line: 14, say: 'The next plan diffs code against state: <b>+1</b> create, <b>~2</b> change, <b>−1</b> destroy.', run: function (a) {
        a.rm('t-cfg', 'glow');
        plan(a, '$ terraform plan', [['+', 'aws_instance.web[2]', 'green'], ['~', 'aws_instance.web[0]  small → medium', 'amber'],
          ['~', 'aws_instance.web[1]  small → medium', 'amber'], ['-', 'aws_s3_bucket.assets', 'red']],
          'Plan: 1 to add, 2 to change, 1 to destroy.');
      }, wait: 2900 },
      { line: [15, 16], say: '<code>apply</code> makes the cloud match the code, and the state file follows.', run: function (a) {
        a.set('t-ph', '$ terraform apply');
        a.spawn('tw2', 't-plan'); status(a, 'tw2', 'blue', 't3.medium');
        status(a, 'tw0', 'blue', 't3.medium'); status(a, 'tw1', 'blue', 't3.medium');
        status(a, 'tb', 'red', 'destroying…');
        a.later(800, function () {
          a.hide('tb ts3'); a.show('ts2');
          a.set('ts0-t', 't3.medium'); a.set('ts1-t', 't3.medium');
          a.set('t-psum', 'Resources: 1 added, 2 changed, 1 destroyed.');
        });
      }, wait: 2900 },
      { line: 7, say: 'Someone resizes <b>web[1]</b> by hand in the console — code and state still say <b>t3.medium</b>.', run: function (a) {
        a.show('t-con'); a.add('t-con', 'glow');
        a.later(600, function () { status(a, 'tw1', 'amber', 't3.large ⚠'); a.add('tw1', 'glow'); });
      }, wait: 2600 },
      { line: 14, say: 'The next <code>plan</code> refreshes reality, spots the <b>drift</b>, and proposes putting it back to the code.', run: function (a) {
        a.rm('t-con', 'glow'); status(a, 'tw1', 'amber', 't3.large ⚠'); a.add('tw1', 'glow');
        plan(a, '$ terraform plan', [['!', 'web[1] changed outside Terraform', 'red'], ['~', 'aws_instance.web[1]  large → medium', 'amber']],
          'Plan: 0 to add, 1 to change, 0 to destroy.');
        a.add('ts1', 'dv-warn');
      }, wait: 3000 },
      { say: 'Change infrastructure through code review, not console clicks.', run: function (a) {
        a.rm('tw1', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Blue-Green Deployment ======================= */
  var BG = [
    '# blue (v1) is live',
    '$ kubectl get svc web -o wide',
    '#   SELECTOR: app=web,color=blue',
    '',
    '# 1. deploy green (v2) beside it',
    '$ kubectl apply -f web-green.yaml',
    '$ curl -s web-green/health',
    '#   200 OK  version=v2',
    '',
    '# 2. flip 100% of traffic at once',
    '$ kubectl set selector svc web \\',
    '    app=web,color=green',
    '',
    '# 3. rollback = flip back',
    '$ kubectl set selector svc web \\',
    '    app=web,color=blue'
  ];
  var BX = [360, 500, 640];
  var BLUE = 'bb0 bb1 bb2', GREEN = 'bg0 bg1 bg2';
  var bgTo = function (a, color) {
    var g = color === 'green';
    a.set('bg-r-s', '→ ' + color + ' (100%)'); tone(a, 'bg-r', g ? 'green' : 'blue');
    a.rm('bg-wb bg-wg', 'dv-hot dv-idle'); a.add(g ? 'bg-wg' : 'bg-wb', 'dv-hot'); a.add(g ? 'bg-wb' : 'bg-wg', 'dv-idle');
    a.set('bg-bst', g ? 'standby · 0%' : 'LIVE · 100%'); tone(a, 'bg-bst', g ? 'gray' : 'blue');
    a.set('bg-gst', g ? 'LIVE · 100%' : 'idle · 0%'); tone(a, 'bg-gst', g ? 'green' : 'gray');
  };
  var bgTraffic = function (a, color, n, bad) {
    var ids = color === 'green' ? ['bg0', 'bg1', 'bg2'] : ['bb0', 'bb1', 'bb2'];
    dots(a, n, 220, 'bg-u', function (i) { return ids[i % 3]; }, function (i) { return bad && i % 4 === 3 ? 'red' : color; }, 'bg-r');
  };
  S.push({
    id: 'blue-green', title: 'Blue-Green Deployment', pillar: 'Release', file: 'release.sh',
    tag: 'Run the new version next to the old one, test it with no traffic, then flip the <b>router</b> — and flip back to roll back.',
    code: BG.join('\n'),
    html:
      zone('bg-zb', 340, 56, 440, 140, 'blue · v1', 'dv-blue') +
      zone('bg-zg', 340, 240, 440, 140, 'green · v2', 'dv-green') +
      svg(
        wire('bg-wu', 'M 110 218 L 148 218', { cls: 'drawn' }) +
        wire('bg-wb', 'M 280 206 C 312 206, 310 132, 338 132', { cls: 'drawn blue' }) +
        wire('bg-wg', 'M 280 230 C 312 230, 310 316, 338 316', { cls: 'green' })) +
      I('bg-u', 20, 196, 'users', { w: 90, h: 44, cls: 'dv-client' }) +
      box('bg-r', 150, 180, 130, 76, 'router', '→ blue (100%)', 'blue') +
      I('bg-st', 150, 270, 'smoke tests', { w: 130, cls: 'dv-actor purple hidden' }) +
      I('bg-db', 20, 314, '<div class="hd">database (shared)</div><div class="dv-note" id="bg-db-s" style="text-align:left">read by blue and green</div>', { w: 260, cls: 'card gray' }) +
      I('bg-bst', 664, 66, 'LIVE · 100%', { w: 104, cls: 'dv-env blue' }) +
      I('bg-gst', 664, 250, 'not deployed', { w: 104, cls: 'dv-env gray' }) +
      I('bg-err', 520, 250, 'errors 4%', { w: 120, cls: 'dv-env red hidden' }) +
      BX.map(function (x, k) { return box('bb' + k, x, 104, 120, 60, 'web v1', 'healthy', 'blue'); }).join('') +
      BX.map(function (x, k) { return box('bg' + k, x, 288, 120, 60, 'web v2', 'starting…', 'green hidden'); }).join('') +
      moral(398, 'Two identical environments, one switch: instant release, instant rollback'),
    steps: [
      { line: [0, 1, 2], say: '<b>Blue</b> (v1) is live: the router sends every request to it.', run: function (a) {
        bgTo(a, 'blue'); a.set('bg-gst', 'not deployed'); bgTraffic(a, 'blue', 9);
      }, wait: 2800 },
      { line: [4, 5], say: '<b>Green</b> (v2) is deployed alongside — same size, but receiving <b>no</b> user traffic.', run: function (a) {
        a.draw('bg-wg'); a.add('bg-wg', 'dv-idle'); a.set('bg-gst', 'idle · 0%');
        ['bg0', 'bg1', 'bg2'].forEach(function (id, k) { a.later(k * 250, function () { a.spawn(id, 'bg-zg'); }); });
        a.later(1200, function () { ['bg0', 'bg1', 'bg2'].forEach(function (id) { a.set(id + '-s', 'ready'); }); });
        bgTraffic(a, 'blue', 6);
      }, wait: 2800 },
      { line: [6, 7], say: '<b>Smoke tests</b> hit green directly; it answers <code>200 OK version=v2</code>.', run: function (a) {
        ['bg0', 'bg1', 'bg2'].forEach(function (id) { a.set(id + '-s', 'ready'); });
        a.show('bg-st'); a.add('bg-st', 'glow');
        ['bg0', 'bg1', 'bg2'].forEach(function (id, k) {
          a.later(k * 300, function () { a.send('bg-st', id, '', 'dv-dot purple'); });
          a.later(900 + k * 300, function () { a.set(id + '-s', '✓ 200 OK'); });
        });
      }, wait: 2800 },
      { line: [9, 10, 11], say: 'Flip the switch: <b>100%</b> of traffic moves to green at once; blue stays warm on standby.', run: function (a) {
        a.rm('bg-st', 'glow'); a.hide('bg-st');
        ['bg0', 'bg1', 'bg2'].forEach(function (id) { a.set(id + '-s', 'serving'); });
        ['bb0', 'bb1', 'bb2'].forEach(function (id) { status(a, id, 'gray', 'standby'); });
        bgTo(a, 'green'); a.flash('bg-r', 'pulse'); bgTraffic(a, 'green', 9);
      }, wait: 2900 },
      { line: 11, say: 'v2 has a bug: <b>4%</b> of requests now fail.', run: function (a) {
        a.show('bg-err'); ['bg0', 'bg1', 'bg2'].forEach(function (id) { status(a, id, 'amber', '5xx errors'); });
        bgTraffic(a, 'green', 8, true);
      }, wait: 2600 },
      { line: [13, 14, 15], say: 'Rollback is the same flip in reverse — blue never stopped, so it takes <b>seconds</b>.', run: function (a) {
        bgTo(a, 'blue'); a.flash('bg-r', 'pulse'); a.hide('bg-err');
        ['bb0', 'bb1', 'bb2'].forEach(function (id) { status(a, id, 'blue', 'healthy'); });
        ['bg0', 'bg1', 'bg2'].forEach(function (id) { status(a, id, 'green', 'idle · fix it'); });
        bgTraffic(a, 'blue', 9);
      }, wait: 2900 },
      { say: 'Caveat: both colours share one <b>database</b> — a schema change must work for v1 <i>and</i> v2.', run: function (a) {
        tone(a, 'bg-db', 'amber'); a.add('bg-db', 'glow'); a.set('bg-db-s', 'schema must suit v1 and v2');
      }, wait: 3000 },
      { say: 'Release by switching, roll back by switching back.', run: function (a) {
        a.rm('bg-db', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Monitoring & Observability ======================= */
  var OB = [
    'from prometheus_client import Histogram',
    'from opentelemetry import trace',
    'import structlog',
    '',
    'LAT = Histogram("http_seconds", "latency")',
    'log = structlog.get_logger()',
    'tracer = trace.get_tracer("checkout")',
    '',
    '@app.post("/checkout")',
    'def checkout(cart):',
    '    with LAT.time():  # metric',
    '        with tracer.start_as_current_span(',
    '                "checkout"):  # trace',
    '            order = orders.create(cart)',
    '            payments.charge(order)',
    '            log.info("order_placed", # log',
    '                     order=order.id)',
    '    return order',
    '',
    '# alert: p95(http_seconds) > 0.5 for 5m',
    '#   → page on-call with dashboard,',
    '#     logs and trace links'
  ];
  /* p95 latency (ms), one point per minute 14:00 … 14:10 */
  var P95 = [180, 176, 191, 185, 182, 640, 1010, 1180, 1240, 1230, 1240];
  var gx = function (k) { return 40 + k * 31; };
  var gy = function (v) { return 108 - v / 1500 * 98; };
  var seg = function (k0, k1) { return range(k1 - k0 + 1).map(function (j) { var k = k0 + j; return (j ? 'L ' : 'M ') + gx(k) + ' ' + gy(P95[k]).toFixed(1); }).join(' '); };
  /* traces: label, start ms, duration ms — the slow one is 7f3a (1240 ms, db 960 ms) */
  var SPANS = ['gateway POST', 'checkout', 'orders.create', 'db SELECT', 'payments.charge'];
  var TR_OK = [[0, 182], [3, 176], [6, 52], [9, 22], [64, 108]];
  var TR_SLOW = [[0, 1240], [10, 1225], [20, 1010], [40, 960], [1040, 180]];
  var TK = 290 / 1240;                                   /* px per ms */
  var setTrace = function (a, T, slowDb) {
    T.forEach(function (s, k) {
      a.css('ob' + k, 'left', Math.round(s[0] * TK) + 'px'); a.css('ob' + k, 'width', Math.max(3, Math.round(s[1] * TK)) + 'px');
      a.css('od' + k, 'left', Math.round((s[0] + s[1]) * TK + 5) + 'px'); a.text('od' + k, s[1] + ' ms');
    });
    tone(a, 'ob3 od3', slowDb ? 'red' : null);
  };
  var LOGS = [
    ['lvl=info msg=order_placed ms=176 trace=3b2e', ''],
    ['lvl=info msg=order_placed ms=191 trace=c4d0', ''],
    ['lvl=info msg=order_placed ms=182 trace=a91c', ''],
    ['lvl=info msg=order_placed ms=1236 trace=5e1f', 'dv-slow'],
    ['lvl=error msg=slow_query ms=960 trace=7f3a', 'dv-err'],
    ['lvl=info msg=order_placed ms=1240 trace=7f3a', 'dv-slow']
  ];
  S.push({
    id: 'observability', title: 'Monitoring & Observability', pillar: 'Operations', file: 'checkout.py', lang: 'python',
    tag: '<b>Metrics</b> tell you something is wrong, <b>logs</b> tell you what happened, <b>traces</b> show where the time went.',
    code: OB.join('\n'),
    html:
      I('o-m', 20, 56, '<div class="hd">p95 latency · checkout</div>' +
        '<svg class="dv-svg" width="366" height="130" viewBox="0 0 366 130" aria-hidden="true">' +
          '<rect id="o-pend" class="dv-pend dv-off" x="' + gx(5) + '" y="10" width="' + (gx(10) - gx(5)) + '" height="' + (gy(500) - 10).toFixed(1) + '"/>' +
          '<path class="dv-axis" d="M 40 8 L 40 108 L 356 108"/>' +
          '<path class="dv-thr" d="M 40 ' + gy(500).toFixed(1) + ' L 356 ' + gy(500).toFixed(1) + '"/>' +
          '<path id="o-sa" class="wire dv-line blue" d="' + seg(0, 4) + '" pathLength="1"/>' +
          '<path id="o-sb" class="wire dv-line red" d="' + seg(4, 10) + '" pathLength="1"/>' +
          '<circle id="o-apt" class="dv-apt dv-off" cx="' + gx(10) + '" cy="' + gy(1240).toFixed(1) + '" r="6"/>' +
          '<text class="dv-svgt" x="34" y="' + (gy(1500) + 4).toFixed(1) + '" text-anchor="end">1.5s</text>' +
          '<text class="dv-svgt dv-red" x="34" y="' + (gy(500) + 4).toFixed(1) + '" text-anchor="end">0.5s</text>' +
          '<text class="dv-svgt" x="34" y="112" text-anchor="end">0</text>' +
          '<text class="dv-svgt" x="' + gx(0) + '" y="125" text-anchor="middle">14:00</text>' +
          '<text class="dv-svgt" x="' + gx(5) + '" y="125" text-anchor="middle">14:05</text>' +
          '<text class="dv-svgt" x="' + gx(10) + '" y="125" text-anchor="middle">14:10</text>' +
          '<text id="o-for" class="dv-svgt dv-red dv-off" x="' + ((gx(5) + gx(10)) / 2 + 30) + '" y="' + (gy(500) - 6).toFixed(1) + '" text-anchor="middle">above for 5m</text>' +
        '</svg>', { w: 390, cls: 'card blue' }) +
      I('o-l', 426, 56, '<div class="hd">logs · checkout</div>' +
        LOGS.map(function (L, k) { return '<div class="dv-log hidden" id="ol' + k + '">' + L[0] + '</div>'; }).join(''), { w: 354, h: 178, cls: 'dv-term' }) +
      I('o-t', 20, 238, '<div class="hd" id="o-th">trace · no request picked</div>' +
        SPANS.map(function (n, k) {
          return '<div class="dv-tr"><span>' + (k ? '&nbsp;'.repeat(Math.min(k, 2) * 2) : '') + n + '</span><span class="dv-trk">' +
            '<i class="dv-bar" id="ob' + k + '" style="left:0;width:0"></i><span class="dv-dur" id="od' + k + '" style="left:0"></span></span></div>';
        }).join(''), { w: 506, cls: 'card purple' }) +
      I('o-a', 540, 238, '<div class="hd">ALERT · firing 14:10</div>' +
        '<div class="dv-al">CheckoutLatencyHigh</div>' +
        '<div class="dv-al">p95 <b>1.24 s</b> &gt; 0.5 s for 5m</div>' +
        '<div class="dv-al" id="o-a3">→ paging on-call…</div>' +
        '<div class="dv-al green hidden" id="o-a4">cause: <b>db query 960 ms</b></div>', { w: 240, cls: 'card red hidden' }) +
      moral(398, 'Metrics alert you, logs narrow it down, traces pinpoint the cause'),
    steps: [
      { line: [4, 10], say: '<b>Metrics</b> are cheap numbers over time: checkout p95 latency is a steady <b>~180 ms</b>.', run: function (a) {
        a.draw('o-sa');
      }, wait: 2600 },
      { line: [5, 15, 16], say: '<b>Logs</b> record each event as structured fields you can search.', run: function (a) {
        range(3).forEach(function (k) { a.later(k * 450, function () { a.show('ol' + k); }); });
      }, wait: 2400 },
      { line: [6, 11, 12, 13, 14], say: 'A <b>trace</b> follows one request across services; each hop is a timed <b>span</b> — 182 ms here.', run: function (a) {
        a.set('o-th', 'trace a91c · 182 ms'); setTrace(a, TR_OK, false);
      }, wait: 2700 },
      { line: 10, say: 'At <b>14:05</b> p95 jumps above the <b>500 ms</b> line and climbs to <b>1.24 s</b>.', run: function (a) {
        a.draw('o-sb');
      }, wait: 2600 },
      { line: [19, 20, 21], say: 'Above the threshold for <b>5 minutes</b>, the alert fires at 14:10 and pages the on-call engineer.', run: function (a) {
        on(a, 'o-pend o-for'); a.later(600, function () { on(a, 'o-apt'); a.show('o-a'); });
        a.later(1500, function () { a.set('o-a3', '→ on-call acknowledged'); });
      }, wait: 2900 },
      { line: [15, 16], say: 'On-call searches the logs: slow requests, and an <b>error</b> pointing to trace <code>7f3a</code>.', run: function (a) {
        a.set('o-a3', '→ on-call acknowledged');
        range(3).forEach(function (k) { a.add('ol' + k, 'dv-faint'); });
        [3, 4, 5].forEach(function (k, j) { a.later(j * 450, function () { a.show('ol' + k); a.add('ol' + k, LOGS[k][1]); }); });
      }, wait: 2800 },
      { line: [11, 12, 13], say: 'Trace <code>7f3a</code>: the <b>DB span takes 960 ms</b> of 1240 ms — that is the root cause.', run: function (a) {
        a.set('o-th', 'trace 7f3a · 1240 ms'); setTrace(a, TR_SLOW, true);
        a.later(900, function () { a.show('o-a4'); });
      }, wait: 3000 },
      { say: 'Metrics say <b>when</b>, logs say <b>what</b>, traces say <b>where</b>.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.DEVOPS_SCENES = S;
})();
