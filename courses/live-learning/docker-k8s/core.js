/* Docker & Kubernetes track: Foundations lessons (level 'core'): containers vs VMs, images & layers,
 * a first Dockerfile, run / ports / volumes.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items and wires), so jumping lands on the
 * same picture as playback. Every class and id starts with dk-c- (CSS: core.css).
 * Numbers on stage come from the fixed data below; a check throws if they drift. Sizes and times are example
 * figures, close to what you see in practice but not measurements.
 * People, companies and figures are fictional examples (KumoCart is a made-up Tokyo online shop). */
(function () {
  'use strict';
  var I0 = LL.item, svg = LL.svg, wire0 = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var mb = function (v) { return v < 0.1 ? (v > 0 ? '1 KB' : '0 B') : comma(v) + ' MB'; };

  /* a registry per lesson: every stage item and wire goes through it, so paint() can hide everything else */
  var reg = function () {
    var items = [], wires = [];
    var split = function (s) { return [].concat(s || []).join(' ').trim().split(/\s+/).filter(Boolean); };
    return {
      I: function (id, x, y, html, o) { items.push(id); return I0(id, x, y, html, o); },
      W: function (id, d, o) { wires.push(id); return wire0(id, d, o); },
      moral: function (id, text) { items.push(id); return I0(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
      paint: function (a, shown, drawn) {
        var on = split(shown), dw = split(drawn);
        var off = items.filter(function (id) { return on.indexOf(id) < 0; });
        var woff = wires.filter(function (id) { return dw.indexOf(id) < 0; });
        if (off.length) a.hide(off);
        if (on.length) a.show(on);
        if (woff.length) a.rm(woff, 'drawn');
        if (dw.length) a.draw(dw);
      }
    };
  };
  var join = function () { return [].slice.call(arguments).map(function (x) { return [].concat(x).join(' '); }).join(' '); };

  var S = [];

  /* ======================= 1. Containers vs virtual machines ======================= */
  var CV_N = 3;            /* apps on the server */
  var CV_GUEST_GB = 2;     /* RAM each VM reserves for its guest OS (example) */
  var CV_VM_BOOT = 40;     /* seconds to boot a VM (example) */
  var CV_CT_START = 1;     /* seconds to start a container (example) */
  var CV_APPS = ['shop-api', 'web', 'worker'];
  var CV_GUEST_TOTAL = CV_N * CV_GUEST_GB;
  if (CV_GUEST_TOTAL !== 6 || CV_APPS.length !== CV_N || CV_VM_BOOT / CV_CT_START !== 40) throw new Error('containers-vs-vms: data drifted');
  (function () {
    var R = reg();
    var VM = ids('dk-c-cv-vm', CV_N), CT = ids('dk-c-cv-ct', CV_N);
    var html = svg() +
      R.I('dk-c-cv-hl', 20, 10, 'virtual machines', { cls: 'dk-c-h hidden' }) +
      R.I('dk-c-cv-hr', 420, 10, 'containers', { cls: 'dk-c-h hidden' }) +
      R.I('dk-c-cv-stl', 20, 34, '<b>' + CV_N + ' guest OS kernels</b><span>' + CV_GUEST_TOTAL + ' GB of RAM reserved before any app runs</span>',
        { w: 360, h: 66, cls: 'dk-c-stat amber hidden' }) +
      R.I('dk-c-cv-str', 420, 34, '<b>1 shared kernel</b><span>each container uses only what its app uses</span>',
        { w: 360, h: 66, cls: 'dk-c-stat green hidden' }) +
      R.I('dk-c-cv-race', 20, 34, '<div class="dk-c-rc"><span>VM boot</span><span class="dk-c-track"><i id="dk-c-cv-rb0"></i></span><b>~' + CV_VM_BOOT + ' s</b></div>' +
        '<div class="dk-c-rc"><span>container start</span><span class="dk-c-track green"><i id="dk-c-cv-rb1"></i></span><b>~' + CV_CT_START + ' s</b></div>',
        { w: 760, h: 66, cls: 'dk-c-race hidden' }) +
      CV_APPS.map(function (n, i) {
        return R.I(VM[i], 20 + i * 124, 112, '<span class="dk-c-cell blue">app: ' + n + '</span><span class="dk-c-cell gray">libraries</span>' +
          '<span class="dk-c-cell amber big">guest OS<br><small>own kernel · ' + CV_GUEST_GB + ' GB</small></span>', { w: 112, h: 140, cls: 'dk-c-box blue hidden' });
      }).join('') +
      CV_APPS.map(function (n, i) {
        return R.I(CT[i], 420 + i * 124, 176, '<span class="dk-c-cell blue">app: ' + n + '</span><span class="dk-c-cell gray">libraries</span>',
          { w: 112, h: 76, cls: 'dk-c-box green hidden' });
      }).join('') +
      R.I('dk-c-cv-ns', 420, 112, '<span class="chip blue">namespaces: what it can see</span><span class="chip purple">cgroups: what it can use</span>',
        { w: 360, h: 56, cls: 'dk-c-chips hidden' }) +
      R.I('dk-c-cv-kn', 420, 112, 'Same kernel for all: lighter, but a weaker wall than a VM', { w: 360, h: 56, cls: 'dk-c-note red hidden' }) +
      R.I('dk-c-cv-hyp', 20, 262, 'hypervisor', { w: 360, h: 32, cls: 'dk-c-bar purple hidden' }) +
      R.I('dk-c-cv-eng', 420, 262, 'container engine (Docker)', { w: 360, h: 32, cls: 'dk-c-bar purple hidden' }) +
      R.I('dk-c-cv-osl', 20, 300, 'host OS', { w: 360, h: 32, cls: 'dk-c-bar gray hidden' }) +
      R.I('dk-c-cv-osr', 420, 300, 'host OS · one Linux kernel', { w: 360, h: 32, cls: 'dk-c-bar gray hidden' }) +
      R.I('dk-c-cv-hwl', 20, 338, 'server hardware', { w: 360, h: 32, cls: 'dk-c-bar gray hidden' }) +
      R.I('dk-c-cv-hwr', 420, 338, 'server hardware', { w: 360, h: 32, cls: 'dk-c-bar gray hidden' }) +
      R.moral('dk-c-cv-moral', 'A VM fakes a whole machine; a container is an isolated process');
    var base = 'dk-c-cv-hl dk-c-cv-hr dk-c-cv-osl dk-c-cv-osr dk-c-cv-hwl dk-c-cv-hwr';
    var vms = join(base, 'dk-c-cv-hyp', VM);
    var all = join(vms, 'dk-c-cv-eng', CT);
    var race = function (a, on) {
      a.css('dk-c-cv-rb0', 'width', on ? '100%' : '0');
      a.css('dk-c-cv-rb1', 'width', on ? (100 * CV_CT_START / CV_VM_BOOT).toFixed(1) + '%' : '0');
    };
    var paint = function (a, shown, kernel) {
      R.paint(a, shown);
      race(a, shown.indexOf('dk-c-cv-race') >= 0);
      tone(a, 'dk-c-cv-osr', kernel ? 'red' : 'gray');
    };
    S.push({
      level: 'core', id: 'containers-vs-vms', title: 'Containers vs Virtual Machines', pillar: 'Basics', file: 'isolate.sh', lang: 'shell',
      tag: 'A <b>virtual machine</b> runs a whole guest operating system. A <b>container</b> is just an isolated process that <b>shares the host kernel</b>: lighter and faster to start.',
      code: [
        '# Same app, two ways to isolate it (example figures)',
        '# Virtual machine: a full guest OS per app',
        '$ vm create shop-api --os ubuntu-24.04 --ram 2G',
        '#   boots its own kernel: ~40 s, 2 GB reserved',
        '# Container: an isolated process on the host kernel',
        '$ docker run -d --name shop-api kumocart/api:1.4',
        '#   starts in ~1 s, uses only what the app uses',
        '$ docker ps --format "{{.Names}}  {{.Status}}"',
        'shop-api  Up 2 seconds',
        '$ uname -r                        # on the host',
        '6.8.0-45-generic',
        '$ docker exec shop-api uname -r   # same kernel',
        '6.8.0-45-generic'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0], say: 'KumoCart wants to run <b>three apps</b> on one server. Both ways start the same: <b>hardware</b> and a <b>host operating system</b>.', run: function (a) {
          paint(a, base);
        }, wait: 3200 },
        { line: [1, 2, 3], say: 'A <b>hypervisor</b> slices the server into virtual machines. Each VM pretends to be a full computer and boots its <b>own guest OS</b>, kernel included.', run: function (a) {
          paint(a, join(base, 'dk-c-cv-hyp', VM[0]));
          a.flash(VM[0]);
        }, wait: 3400 },
        { line: [2, 3], say: 'Three apps means <b>three guest operating systems</b>. At ' + CV_GUEST_GB + ' GB each, <b>' + CV_GUEST_TOTAL + ' GB</b> of RAM is gone before a single app does any work.', run: function (a) {
          paint(a, join(vms, 'dk-c-cv-stl'));
          a.flash('dk-c-cv-stl');
        }, wait: 3600 },
        { line: [4, 5], say: 'A container skips the guest OS. The <b>container engine</b> starts the app as a normal process on the host, packed with only <b>its own libraries</b>.', run: function (a) {
          paint(a, join(vms, 'dk-c-cv-stl dk-c-cv-eng', CT[0]));
          a.flash(CT[0]);
        }, wait: 3400 },
        { line: [5, 6], say: 'All three containers share <b>one kernel</b>. No OS to boot, no RAM reserved in advance: each uses what its app actually uses.', run: function (a) {
          paint(a, join(all, 'dk-c-cv-stl dk-c-cv-str'));
          a.flash('dk-c-cv-str');
        }, wait: 3400 },
        { line: [3, 6], say: 'Start-up time shows the difference: a VM boots for <b>~' + CV_VM_BOOT + ' s</b>; a container is a process, so it is up in <b>~' + CV_CT_START + ' s</b>.', run: function (a) {
          paint(a, join(all, 'dk-c-cv-race'));
        }, wait: 3600 },
        { line: [7, 8], say: 'Isolation comes from two Linux kernel features: <b>namespaces</b> give each container its own view of processes, network and files; <b>cgroups</b> cap its CPU and memory.', run: function (a) {
          paint(a, join(all, 'dk-c-cv-stl dk-c-cv-ns'));
          a.flash('dk-c-cv-ns');
        }, wait: 3800 },
        { line: [9, 10, 11, 12], say: 'Ask for the kernel version on the host and inside the container: <b>the same</b>. That is the trade-off: one shared kernel is light, but a <b>weaker wall</b> than a VM.', run: function (a) {
          paint(a, join(all, 'dk-c-cv-stl dk-c-cv-kn'), true);
          a.flash('dk-c-cv-osr');
        }, wait: 3800 },
        { line: [0], say: 'In practice you use <b>both</b>: cloud servers are VMs, and your containers run on top of them. On a Mac or Windows laptop, Docker Desktop quietly runs a small Linux VM for the same reason.', run: function (a) {
          paint(a, join(all, 'dk-c-cv-stl dk-c-cv-str dk-c-cv-moral'));
        }, wait: 4000 }
      ]
    });
  })();

  /* ======================= 2. Images & layers ======================= */
  /* instruction, what the layer holds, size in MB (example sizes); settings-only steps are not layers */
  var IL_L = [
    ['FROM python:3.12-slim', 'base OS files + Python', 125, 'sha256:9c1e…'],
    ['COPY requirements.txt .', 'one small text file', 0.01, 'sha256:41ab…'],
    ['RUN pip install …', 'Flask, psycopg and friends', 48, 'sha256:d07f…'],
    ['COPY . .', 'the app’s source code', 2, 'sha256:7e22…']
  ];
  var IL_TOTAL = Math.round(sum(IL_L.map(function (l) { return l[2]; })));
  var IL_PULL = Math.round(IL_TOTAL - IL_L[0][2]);
  if (IL_TOTAL !== 175 || IL_PULL !== 50) throw new Error('images-layers: data drifted');
  (function () {
    var R = reg();
    var L = ids('dk-c-il-l', IL_L.length), P = ids('dk-c-il-p', IL_L.length);
    var html = svg() +
      R.I('dk-c-il-h', 30, 10, 'image kumocart/api:1.4 · read-only layers', { cls: 'dk-c-h hidden' }) +
      IL_L.map(function (l, i) {
        return R.I(L[i], 30, 300 - i * 44, '<b>' + l[0] + '</b><span class="dk-c-sz">' + mb(l[2]) + '</span>' +
          '<small>' + l[1] + '</small><small class="dk-c-dg">' + l[3] + '</small>', { w: 350, h: 40, cls: 'dk-c-layer blue hidden' });
      }).join('') +
      R.I('dk-c-il-tot', 30, 348, '<i>image size</i><b>' + mb(IL_TOTAL) + '</b>', { w: 350, h: 34, cls: 'dk-c-total blue hidden' }) +
      R.I('dk-c-il-w0', 30, 120, '<b>container A</b><small>writable layer: logs, temp files</small>', { w: 350, h: 44, cls: 'dk-c-wl green hidden' }) +
      R.I('dk-c-il-w1', 210, 120, '<b>container B</b><small>its own writable layer</small>', { w: 170, h: 44, cls: 'dk-c-wl green hidden' }) +
      R.I('dk-c-il-cfg', 420, 34, '<div class="dk-c-h">image config · settings, no files</div>' +
        '<div class="field"><i>WORKDIR</i><b>/app</b></div><div class="field" id="dk-c-il-cmd"><i>CMD</i><b>python app.py</b></div>',
        { w: 350, cls: 'card gray hidden' }) +
      R.I('dk-c-il-disk', 420, 160, '<b>2 containers, 1 copy of the layers</b><span>disk: ' + mb(IL_TOTAL) + ' + two thin layers, not ' + mb(2 * IL_TOTAL) + '</span>',
        { w: 350, h: 66, cls: 'dk-c-stat green hidden' }) +
      R.I('dk-c-il-ph', 420, 160, 'docker pull on a new server', { cls: 'dk-c-h hidden' }) +
      IL_L.map(function (l, i) {
        return R.I(P[i], 420, 184 + i * 34, '<code>' + l[3] + '</code><b>' + (i === 0 ? 'Already exists' : 'Pull complete') + '</b>',
          { w: 350, h: 30, cls: 'dk-c-pull ' + (i === 0 ? 'gray' : 'green') + ' hidden' });
      }).join('') +
      R.I('dk-c-il-dl', 420, 324, '<i>downloaded</i><b>' + mb(IL_PULL) + '</b>', { w: 350, h: 34, cls: 'dk-c-total green hidden' }) +
      R.moral('dk-c-il-moral', 'An image is a stack of read-only layers that everyone can share');
    var cfg = function (a, withCmd) { if (withCmd) a.show('dk-c-il-cmd'); else a.hide('dk-c-il-cmd'); };
    var stack = function (n) { return join('dk-c-il-h', L.slice(0, n)); };
    var full = join(stack(4), 'dk-c-il-tot dk-c-il-cfg');
    var pull = join('dk-c-il-ph', P, 'dk-c-il-dl');
    var paint = function (a, shown, withCmd, wide) {
      R.paint(a, shown);
      cfg(a, withCmd);
      a.css('dk-c-il-w0', 'width', wide ? '350px' : '170px');
    };
    S.push({
      level: 'core', id: 'images-layers', title: 'Images & Layers', pillar: 'Images', file: 'api/Dockerfile', lang: 'dockerfile',
      tag: 'An image is a <b>stack of read-only layers</b>, one per file-changing step. Containers add a <b>thin writable layer</b> on top, and layers are <b>shared</b> and reused.',
      code: [
        '# KumoCart api: each step adds a layer or a setting',
        'FROM python:3.12-slim',
        'WORKDIR /app',
        'COPY requirements.txt .',
        'RUN pip install --no-cache-dir -r requirements.txt',
        'COPY . .',
        'CMD ["python", "app.py"]',
        '',
        '# docker build -t kumocart/api:1.4 .',
        '# docker history kumocart/api:1.4   # one row per step',
        '# docker run -d kumocart/api:1.4    # + a thin writable layer'
      ].join('\n'),
      html: html,
      steps: [
        { line: [1], say: 'Every image starts <b>FROM</b> a base image. python:3.12-slim brings a small Debian file system and Python: <b>' + mb(IL_L[0][2]) + '</b>, already a stack of layers itself.', run: function (a) {
          paint(a, stack(1));
          a.flash(L[0]);
        }, wait: 3400 },
        { line: [2], say: '<b>WORKDIR</b> adds no files worth storing: it is a <b>setting</b> in the image config. Later steps and the container run inside /app.', run: function (a) {
          paint(a, join(stack(1), 'dk-c-il-cfg'), false);
          a.flash('dk-c-il-cfg');
        }, wait: 3200 },
        { line: [3], say: '<b>COPY</b> changes the file system, so it creates a <b>new layer</b> on top. This one only holds requirements.txt.', run: function (a) {
          paint(a, join(stack(2), 'dk-c-il-cfg'), false);
          a.flash(L[1]);
        }, wait: 3200 },
        { line: [4], say: '<b>RUN</b> executes a command and saves whatever it changed as a layer: the installed packages, <b>' + mb(IL_L[2][2]) + '</b>.', run: function (a) {
          paint(a, join(stack(3), 'dk-c-il-cfg'), false);
          a.flash(L[2]);
        }, wait: 3200 },
        { line: [5, 8], say: 'The source code goes in last as a small layer. Add the layers up: the image is <b>' + mb(IL_TOTAL) + '</b>.', run: function (a) {
          paint(a, join(stack(4), 'dk-c-il-tot dk-c-il-cfg'), false);
          a.flash('dk-c-il-tot');
        }, wait: 3200 },
        { line: [6, 9], say: '<b>CMD</b> is another setting. Each layer is <b>read-only</b> and named by a <b>hash of its content</b>, so the same content always gets the same id.', run: function (a) {
          paint(a, full, true);
          a.flash(L);
        }, wait: 3600 },
        { line: [10], say: 'Running the image adds one <b>thin writable layer</b> on top. Files the app writes land there (copy-on-write), and they are <b>deleted with the container</b>.', run: function (a) {
          paint(a, join(full, 'dk-c-il-w0'), true, true);
          a.flash('dk-c-il-w0');
        }, wait: 3600 },
        { line: [10], say: 'Start a second container and it gets its <b>own writable layer</b> but <b>shares every image layer</b>. Disk use grows by kilobytes, not by another ' + mb(IL_TOTAL) + '.', run: function (a) {
          paint(a, join(full, 'dk-c-il-w0 dk-c-il-w1 dk-c-il-disk'), true);
          a.flash('dk-c-il-w1');
        }, wait: 3800 },
        { line: [1], say: 'Pulling to a new server works layer by layer. It already has python:3.12-slim, so only <b>' + mb(IL_PULL) + '</b> travels over the network.', run: function (a) {
          paint(a, join(full, pull), true);
          a.flash('dk-c-il-dl');
        }, wait: 3600 },
        { line: [0], say: 'Layers are why images are <b>small to ship</b> and <b>fast to start</b>: build once, share the read-only stack, and give each container a scratch layer of its own.', run: function (a) {
          paint(a, join(full, 'dk-c-il-w0 dk-c-il-w1 dk-c-il-disk dk-c-il-moral'), true);
        }, wait: 4000 }
      ]
    });
  })();

  /* ======================= 3. A first Dockerfile ======================= */
  /* build context: file name, sent to the builder? */
  var DF_CTX = [['package.json', 1], ['package-lock.json', 1], ['src/', 1], ['node_modules/', 0], ['.env', 0], ['.git/', 0]];
  /* image file system rows: path, MB (example sizes) */
  var DF_FS = [['/ (node:22-slim)', 220], ['/app', 0], ['/app/node_modules', 95], ['/app/src', 3]];
  var DF_TOTAL = sum(DF_FS.map(function (r) { return r[1]; }));
  var DF_SENT = DF_CTX.filter(function (f) { return f[1]; }).length;
  if (DF_TOTAL !== 318 || DF_SENT !== 3) throw new Error('first-dockerfile: data drifted');
  (function () {
    var R = reg();
    var F = ids('dk-c-df-f', DF_FS.length), C = ids('dk-c-df-c', 4);
    var html = svg(R.W('dk-c-df-wa', 'M 236 140 L 284 140')) +
      R.I('dk-c-df-hc', 20, 10, 'build context (your folder)', { cls: 'dk-c-h hidden' }) +
      R.I('dk-c-df-ctx', 20, 34, DF_CTX.map(function (f) {
        return '<div class="dk-c-file' + (f[1] ? '' : ' dk-c-ign') + '">' + f[0] + '</div>';
      }).join('') + '<div class="dk-c-ignn">.dockerignore keeps the grey ones out</div>', { w: 210, cls: 'card gray hidden' }) +
      R.I('dk-c-df-hf', 290, 10, 'image file system', { cls: 'dk-c-h hidden' }) +
      DF_FS.map(function (r, i) {
        return R.I(F[i], 290, 34 + i * 44, '<code>' + r[0] + '</code><b>' + (r[1] ? mb(r[1]) : 'folder') + '</b>',
          { w: 240, h: 38, cls: 'dk-c-pull ' + (i === 0 ? 'gray' : 'blue') + ' hidden' });
      }).join('') +
      R.I('dk-c-df-hm', 550, 10, 'image config', { cls: 'dk-c-h hidden' }) +
      R.I(C[0], 550, 34, '<i>ENV</i><b>PORT=8080</b>', { w: 230, h: 38, cls: 'dk-c-kv purple hidden' }) +
      R.I(C[1], 550, 78, '<i>EXPOSE</i><b>8080</b><small>a note, not a door</small>', { w: 230, h: 52, cls: 'dk-c-kv purple hidden' }) +
      R.I(C[2], 550, 136, '<i>USER</i><b>node</b><small>not root</small>', { w: 230, h: 52, cls: 'dk-c-kv green hidden' }) +
      R.I(C[3], 550, 194, '<i>CMD</i><b>node src/server.js</b>', { w: 230, h: 38, cls: 'dk-c-kv purple hidden' }) +
      R.I('dk-c-df-wd', 290, 222, 'later steps run in /app', { w: 240, cls: 'dk-c-tip hidden' }) +
      R.I('dk-c-df-tag', 290, 290, '<i>docker build -t</i><b>kumocart/web:1.0 · ' + mb(DF_TOTAL) + '</b>', { w: 490, h: 40, cls: 'dk-c-total green hidden' }) +
      R.moral('dk-c-df-moral', 'A Dockerfile is a recipe: a folder goes in, one image comes out');
    var fsRows = function (n) { return join('dk-c-df-hf', F.slice(0, n)); };
    var ctx = 'dk-c-df-hc dk-c-df-ctx';
    var built = join(ctx, fsRows(4));
    var cfg = function (n) { return n ? join('dk-c-df-hm', C.slice(0, n)) : ''; };
    S.push({
      level: 'core', id: 'first-dockerfile', title: 'Your First Dockerfile', pillar: 'Build', file: 'web/Dockerfile', lang: 'dockerfile',
      tag: 'A Dockerfile is a <b>recipe</b>: start from a base, copy files in, run commands, and record <b>how to start</b> the app. <b>docker build</b> turns it into an image.',
      code: [
        '# KumoCart web: a first Dockerfile',
        'FROM node:22-slim',
        'WORKDIR /app',
        'COPY package.json package-lock.json ./',
        'RUN npm ci --omit=dev',
        'COPY src/ ./src/',
        'ENV PORT=8080',
        'EXPOSE 8080',
        'USER node',
        'CMD ["node", "src/server.js"]',
        '',
        '# .dockerignore:  node_modules  .env  .git',
        '# docker build -t kumocart/web:1.0 .'
      ].join('\n'),
      html: html,
      steps: [
        { line: [11, 12], say: '<b>docker build .</b> sends your folder, the <b>build context</b>, to the builder. A <b>.dockerignore</b> file keeps out local node_modules, secrets in .env and the .git history.', run: function (a) {
          R.paint(a, ctx);
          a.flash('dk-c-df-ctx');
        }, wait: 3800 },
        { line: [1], say: '<b>FROM node:22-slim</b> picks the base: a small Debian with Node 22 installed, ' + mb(DF_FS[0][1]) + '. Pin a version tag rather than <b>latest</b>, so builds are repeatable.', run: function (a) {
          R.paint(a, join(ctx, fsRows(1)));
          a.flash(F[0]);
        }, wait: 3600 },
        { line: [2], say: '<b>WORKDIR /app</b> creates the folder if needed and makes it the current directory for every step after it.', run: function (a) {
          R.paint(a, join(ctx, fsRows(2), 'dk-c-df-wd'));
          a.flash(F[1]);
        }, wait: 3200 },
        { line: [3, 4], say: 'Copy only the package files first, then <b>npm ci</b> installs the exact locked versions (' + mb(DF_FS[2][1]) + '). Copying these before the source keeps the slow install cached when only code changes.', run: function (a) {
          R.paint(a, join(ctx, fsRows(3)), 'dk-c-df-wa');
          a.flash(F[2]);
          a.send('dk-c-df-ctx', F[2], 'package*.json');
        }, wait: 3800 },
        { line: [5], say: '<b>COPY src/</b> brings in the application code itself: ' + mb(DF_FS[3][1]) + '.', run: function (a) {
          R.paint(a, built, 'dk-c-df-wa');
          a.flash(F[3]);
          a.send('dk-c-df-ctx', F[3], 'src/');
        }, wait: 3000 },
        { line: [6, 7], say: '<b>ENV</b> sets a default environment variable. <b>EXPOSE</b> only <b>documents</b> the port the app listens on; it does not open anything to the outside.', run: function (a) {
          R.paint(a, join(built, cfg(2)), 'dk-c-df-wa');
          a.flash(C.slice(0, 2));
        }, wait: 3600 },
        { line: [8], say: '<b>USER node</b> makes the app run as an ordinary user instead of root, so a bug in the app is not a root shell in the container.', run: function (a) {
          R.paint(a, join(built, cfg(3)), 'dk-c-df-wa');
          a.flash(C[2]);
        }, wait: 3400 },
        { line: [9], say: '<b>CMD</b> is the default command when a container starts. Use the JSON <b>exec form</b>, so node runs directly as process 1 and receives stop signals.', run: function (a) {
          R.paint(a, join(built, cfg(4)), 'dk-c-df-wa');
          a.flash(C[3]);
        }, wait: 3600 },
        { line: [12], say: '<b>-t kumocart/web:1.0</b> names and tags the result. One build, one <b>' + mb(DF_TOTAL) + '</b> image that runs the same on a laptop, in CI and in production.', run: function (a) {
          R.paint(a, join(built, cfg(4), 'dk-c-df-tag'), 'dk-c-df-wa');
          a.flash('dk-c-df-tag');
        }, wait: 3600 },
        { line: [0], say: 'Read a Dockerfile top to bottom: <b>base</b>, <b>files</b>, <b>commands</b>, then <b>how to run</b>. Each line is one clear, repeatable step.', run: function (a) {
          R.paint(a, join(built, cfg(4), 'dk-c-df-tag dk-c-df-moral'), 'dk-c-df-wa');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 4. Run, ports & volumes ======================= */
  var RP_HOST = 3000, RP_CT = 8080;     /* -p host:container */
  var RP_ROWS = 1240;                   /* orders written to the database */
  var RP_IDS = ['a91f3c', '5c02e7', 'e4b810'];   /* container ids: three db containers over the lesson */
  if (RP_HOST === RP_CT || RP_ROWS !== 1240 || RP_IDS.length !== 3) throw new Error('run-ports-volumes: data drifted');
  (function () {
    var R = reg();
    var html = svg(R.W('dk-c-rp-w0', 'M 160 140 L 200 140') + R.W('dk-c-rp-w1', 'M 262 140 L 296 140') +
        R.W('dk-c-rp-wv', 'M 500 300 L 540 300')) +
      R.I('dk-c-rp-cl', 20, 116, '<b>browser / curl</b><small>localhost:' + RP_HOST + '</small>', { w: 140, h: 48, cls: 'dk-c-wl blue hidden' }) +
      R.I('dk-c-rp-host', 200, 30, '<span class="region-l">your laptop (host)</span>', { w: 580, h: 340, cls: 'region hidden' }) +
      R.I('dk-c-rp-hp', 204, 124, ':' + RP_HOST, { cls: 'chip blue hidden' }) +
      R.I('dk-c-rp-web', 296, 70, '<div class="hd">web</div><div class="field"><i>listens on</i><b>:' + RP_CT + '</b></div>' +
        '<div class="field"><i>status</i><b id="dk-c-rp-ws">Up</b></div>', { w: 210, cls: 'card green hidden' }) +
      R.I('dk-c-rp-no', 296, 190, 'No -p: the container’s port is not reachable from the host', { w: 210, cls: 'dk-c-tip red hidden' }) +
      R.I('dk-c-rp-bind', 540, 70, '<div class="hd">bind mount</div><div class="field"><i>host</i><b>./src</b></div><div class="field"><i>container</i><b>/app/src</b></div>',
        { w: 220, cls: 'card purple hidden' }) +
      R.I('dk-c-rp-db', 296, 236, '<div class="hd">db · <span id="dk-c-rp-id">' + RP_IDS[0] + '</span></div>' +
        '<div class="field"><i>env</i><b>POSTGRES_PASSWORD</b></div><div class="field" id="dk-c-rp-wl"><i>orders in its own layer</i><b>' + comma(RP_ROWS) + '</b></div>',
        { w: 210, cls: 'card blue hidden' }) +
      R.I('dk-c-rp-lost', 296, 236, '<b>db removed</b><span>' + comma(RP_ROWS) + ' orders lost with its writable layer</span>', { w: 210, h: 96, cls: 'dk-c-stat red hidden' }) +
      R.I('dk-c-rp-vol', 540, 236, '<div class="hd">volume kumo-data</div><div class="field"><i>orders</i><b id="dk-c-rp-vr">0</b></div><small class="dk-c-vs">lives outside any container</small>',
        { w: 220, cls: 'card amber hidden' }) +
      R.moral('dk-c-rp-moral', 'Ports let traffic in; volumes let data outlive the container');
    var web = 'dk-c-rp-cl dk-c-rp-host dk-c-rp-web';
    var pub = join(web, 'dk-c-rp-hp');
    var paint = function (a, shown, drawn, id, rows, inLayer) {
      R.paint(a, shown, drawn);
      a.text('dk-c-rp-id', RP_IDS[id || 0]);
      a.text('dk-c-rp-vr', comma(rows || 0));
      if (inLayer) a.show('dk-c-rp-wl'); else a.hide('dk-c-rp-wl');
    };
    S.push({
      level: 'core', id: 'run-ports-volumes', title: 'Run, Ports & Volumes', pillar: 'Run', file: 'run.sh', lang: 'shell',
      tag: '<b>docker run</b> starts a container. <b>-p</b> publishes a port so traffic can reach it, and <b>-v</b> mounts a volume so data survives when the container is removed.',
      code: [
        '$ docker run -d --name web kumocart/web:1.0',
        '$ curl localhost:3000         # refused: nothing published',
        '$ docker rm -f web',
        '$ docker run -d --name web -p 3000:8080 kumocart/web:1.0',
        '$ curl localhost:3000/health  # ok: host 3000 -> container 8080',
        '$ docker run -d --name db -e POSTGRES_PASSWORD=example postgres:17',
        '$ docker rm -f db             # its data goes with it',
        '$ docker volume create kumo-data',
        '$ docker run -d --name db -e POSTGRES_PASSWORD=example \\',
        '    -v kumo-data:/var/lib/postgresql/data postgres:17',
        '$ docker rm -f db             # then run the same command again',
        '# dev: mount your source folder into the container',
        '$ docker run -d -p 3001:8080 -v "$PWD/src:/app/src" kumocart/web:1.0'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0], say: '<b>docker run -d</b> creates a container from the image and starts it in the background. <b>--name web</b> gives it a name you can use in later commands.', run: function (a) {
          paint(a, web);
          a.flash('dk-c-rp-web');
        }, wait: 3200 },
        { line: [1], say: 'The app listens on ' + RP_CT + ', but the container has its <b>own network</b>. Without publishing a port, a request from the host never reaches it.', run: function (a) {
          paint(a, join(web, 'dk-c-rp-no'));
          a.send('dk-c-rp-cl', 'dk-c-rp-host', 'GET /', 'bad');
        }, wait: 3600 },
        { line: [2, 3, 4], say: '<b>-p ' + RP_HOST + ':' + RP_CT + '</b> publishes it: <b>host port</b> first, <b>container port</b> second. Traffic to localhost:' + RP_HOST + ' is forwarded to the app.', run: function (a) {
          paint(a, pub, 'dk-c-rp-w0 dk-c-rp-w1');
          a.send('dk-c-rp-cl', 'dk-c-rp-web', 'GET /health', 'ok');
        }, wait: 3600 },
        { line: [5], say: 'Start a database. <b>-e</b> passes settings as environment variables at run time, so the same image works everywhere. Orders pile up: <b>' + comma(RP_ROWS) + '</b> rows.', run: function (a) {
          paint(a, join(pub, 'dk-c-rp-db'), 'dk-c-rp-w0 dk-c-rp-w1', 0, 0, true);
          a.flash('dk-c-rp-db');
        }, wait: 3600 },
        { line: [6], say: 'Without a volume, the rows live in the container’s <b>writable layer</b>. Remove the container and all ' + comma(RP_ROWS) + ' orders are <b>gone</b>.', run: function (a) {
          paint(a, join(pub, 'dk-c-rp-lost'), 'dk-c-rp-w0 dk-c-rp-w1');
          a.flash('dk-c-rp-lost', 'shake');
        }, wait: 3600 },
        { line: [7, 8, 9], say: 'A <b>named volume</b> is storage that Docker manages <b>outside</b> any container. <b>-v kumo-data:/var/lib/postgresql/data</b> mounts it where Postgres keeps its files.', run: function (a) {
          paint(a, join(pub, 'dk-c-rp-db dk-c-rp-vol'), 'dk-c-rp-w0 dk-c-rp-w1 dk-c-rp-wv', 1, RP_ROWS);
          a.flash('dk-c-rp-vol');
        }, wait: 3800 },
        { line: [10], say: 'Remove the container and run it again: a <b>new container</b> (new id) mounts the same volume, and all <b>' + comma(RP_ROWS) + '</b> orders are still there.', run: function (a) {
          paint(a, join(pub, 'dk-c-rp-db dk-c-rp-vol'), 'dk-c-rp-w0 dk-c-rp-w1 dk-c-rp-wv', 2, RP_ROWS);
          a.flash('dk-c-rp-id');
        }, wait: 3600 },
        { line: [11, 12], say: 'For development, a <b>bind mount</b> maps a folder on your laptop into the container. Edit a file in ./src and the app sees it at once, no rebuild.', run: function (a) {
          paint(a, join(pub, 'dk-c-rp-db dk-c-rp-vol dk-c-rp-bind'), 'dk-c-rp-w0 dk-c-rp-w1 dk-c-rp-wv', 2, RP_ROWS);
          a.flash('dk-c-rp-bind');
        }, wait: 3600 },
        { line: [3, 9], say: 'Treat containers as <b>disposable</b>: anything that must last goes in a <b>volume</b>, and anything users must reach goes through a <b>published port</b>.', run: function (a) {
          paint(a, join(pub, 'dk-c-rp-db dk-c-rp-vol dk-c-rp-bind dk-c-rp-moral'), 'dk-c-rp-w0 dk-c-rp-w1 dk-c-rp-wv', 2, RP_ROWS);
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'containers-vs-vms': {
      facts: [
        ['Container', 'A normal process, isolated by the kernel, started from an image'],
        ['Namespaces', 'Give a process its own view of PIDs, network, mounts, hostname and users'],
        ['cgroups', 'Limit and count the CPU, memory and I/O a group of processes may use'],
        ['Hypervisor', 'Software that runs virtual machines, each with its own guest kernel'],
        ['OCI', 'Open Container Initiative: open standards for image format and runtimes, so tools interoperate']
      ],
      pitfalls: [
        'Thinking a container is a tiny VM: there is no guest kernel, so a Linux container needs a Linux kernel underneath.',
        'Treating containers as a strong security boundary on their own; for untrusted code, add VMs or sandboxed runtimes.',
        'Storing state inside a container and expecting it to survive a restart or a new deploy.'
      ],
      uses: [
        'Packaging each service with its exact dependencies so “works on my machine” works everywhere.',
        'Running dozens of small services densely on a few cloud VMs.',
        'Throw-away build and test environments in CI that start in seconds.'
      ],
      interview: [
        { q: 'What is the main difference between a container and a virtual machine?', a: 'A VM virtualises hardware and runs its own guest OS kernel; a container is an isolated process that shares the host kernel. Containers are lighter and start faster; VMs give a stronger isolation boundary.' },
        { q: 'Which kernel features make containers possible?', a: 'Namespaces, which isolate what a process can see (PIDs, network, mounts, users), and cgroups, which limit what it can use (CPU, memory, I/O). Extra layers such as seccomp and capabilities restrict system calls and privileges.' }
      ]
    },
    'images-layers': {
      facts: [
        ['Image', 'A read-only stack of layers plus a config (entrypoint, env, user, ports)'],
        ['Layer', 'The file changes made by one build step, stored as a compressed archive'],
        ['Digest', 'sha256 hash of content; the same content always has the same digest'],
        ['Copy-on-write', 'A container copies a file into its writable layer only when it changes it'],
        ['Tag', 'A movable, human-friendly name (api:1.4) pointing to one image digest']
      ],
      pitfalls: [
        'Deleting files in a later RUN step: they are hidden, but still stored in the earlier layer and still shipped.',
        'Putting secrets in a layer and removing them later; anyone with the image can read the old layer.',
        'Assuming a tag never changes; pin by digest when you need an exact, unchangeable image.'
      ],
      uses: [
        'docker history to see which step made an image large.',
        'Sharing one base image across many services so servers download it only once.',
        'Fast deploys: only the changed top layers travel to each server.'
      ],
      interview: [
        { q: 'Why does a second container from the same image use almost no extra disk?', a: 'Image layers are read-only and shared. Each container only adds a thin writable layer for the files it creates or changes.' },
        { q: 'You delete a 300 MB file in a later RUN step but the image is still big. Why?', a: 'Each step is its own layer. The file still exists in the earlier layer; the delete only hides it. Remove it in the same RUN step that created it, or use a multi-stage build.' }
      ]
    },
    'first-dockerfile': {
      facts: [
        ['Build context', 'The folder sent to the builder; COPY can only see files inside it'],
        ['.dockerignore', 'Patterns kept out of the build context (node_modules, .env, .git)'],
        ['CMD vs ENTRYPOINT', 'ENTRYPOINT is the fixed program; CMD gives default arguments you can override'],
        ['EXPOSE', 'Documents a port; publishing needs -p at run time'],
        ['USER', 'Runs the following steps and the container as that user instead of root']
      ],
      pitfalls: [
        'FROM some-image:latest: the build changes silently when the base is updated.',
        'COPY . . before installing dependencies, so every code change reinstalls everything.',
        'Shell-form CMD (CMD node server.js): the app runs under /bin/sh and may never receive the stop signal.',
        'No .dockerignore: secrets in .env end up inside the image.'
      ],
      uses: [
        'Every service in a repository gets a Dockerfile next to its code.',
        'CI builds the image on each merge and pushes it to a registry.',
        'New team members run the app with one command instead of a setup guide.'
      ],
      interview: [
        { q: 'What is the difference between CMD and ENTRYPOINT?', a: 'ENTRYPOINT sets the executable that always runs; CMD supplies default arguments (or the whole command if there is no ENTRYPOINT). Arguments after the image name in docker run replace CMD.' },
        { q: 'Does EXPOSE 8080 make the app reachable?', a: 'No. It is metadata that documents the port. You publish it with -p host:container when you run the container (or let an orchestrator route to it).' }
      ]
    },
    'run-ports-volumes': {
      facts: [
        ['-d', 'Run in the background (detached)'],
        ['-p 3000:8080', 'Publish: host port 3000 forwards to container port 8080'],
        ['-e KEY=value', 'Set an environment variable at run time'],
        ['Named volume', 'Docker-managed storage (-v name:/path) that outlives containers'],
        ['Bind mount', 'A host folder mapped into the container (-v ./src:/app/src), handy in development']
      ],
      pitfalls: [
        'Swapping the order in -p: it is always host first, container second.',
        'Running a database without a volume and losing data on the next docker rm.',
        'Passing real passwords with -e on a shared machine; they show up in docker inspect. Use secrets in production.',
        'Publishing to all interfaces by accident; use -p 127.0.0.1:3000:8080 to keep a port local.'
      ],
      uses: [
        'docker logs -f web and docker exec -it web sh for day-to-day debugging.',
        'Local Postgres or Redis for development, data kept in a named volume.',
        'Bind-mounting source code for live reload while you develop.'
      ],
      interview: [
        { q: 'What happens to data written inside a container when it is removed?', a: 'It is deleted with the container’s writable layer. Data that must survive belongs in a volume (or an external database).' },
        { q: 'When would you choose a bind mount over a named volume?', a: 'Bind mounts suit development, when you want host files (source code, config) to appear live in the container. Named volumes suit production data, because Docker manages their location and they do not depend on the host’s folder layout.' }
      ]
    }
  });
})();
