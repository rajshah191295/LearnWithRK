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
      R.I('dk-c-cv-hl', 20, 10, '仮想マシン', { cls: 'dk-c-h hidden' }) +
      R.I('dk-c-cv-hr', 420, 10, 'コンテナ', { cls: 'dk-c-h hidden' }) +
      R.I('dk-c-cv-stl', 20, 34, '<b>' + CV_N + ' 個のゲスト OS カーネル</b><span>' + CV_GUEST_TOTAL + ' GB の RAM がアプリ起動前に予約済み</span>',
        { w: 360, h: 66, cls: 'dk-c-stat amber hidden' }) +
      R.I('dk-c-cv-str', 420, 34, '<b>共有カーネルは 1 つ</b><span>各コンテナはアプリが使う分だけ使います</span>',
        { w: 360, h: 66, cls: 'dk-c-stat green hidden' }) +
      R.I('dk-c-cv-race', 20, 34, '<div class="dk-c-rc"><span>VM 起動</span><span class="dk-c-track"><i id="dk-c-cv-rb0"></i></span><b>~' + CV_VM_BOOT + ' s</b></div>' +
        '<div class="dk-c-rc"><span>コンテナ起動</span><span class="dk-c-track green"><i id="dk-c-cv-rb1"></i></span><b>~' + CV_CT_START + ' s</b></div>',
        { w: 760, h: 66, cls: 'dk-c-race hidden' }) +
      CV_APPS.map(function (n, i) {
        return R.I(VM[i], 20 + i * 124, 112, '<span class="dk-c-cell blue">app: ' + n + '</span><span class="dk-c-cell gray">ライブラリ</span>' +
          '<span class="dk-c-cell amber big">ゲスト OS<br><small>専用カーネル · ' + CV_GUEST_GB + ' GB</small></span>', { w: 112, h: 140, cls: 'dk-c-box blue hidden' });
      }).join('') +
      CV_APPS.map(function (n, i) {
        return R.I(CT[i], 420 + i * 124, 176, '<span class="dk-c-cell blue">app: ' + n + '</span><span class="dk-c-cell gray">ライブラリ</span>',
          { w: 112, h: 76, cls: 'dk-c-box green hidden' });
      }).join('') +
      R.I('dk-c-cv-ns', 420, 112, '<span class="chip blue">namespaces：見える範囲</span><span class="chip purple">cgroups：使える量</span>',
        { w: 360, h: 56, cls: 'dk-c-chips hidden' }) +
      R.I('dk-c-cv-kn', 420, 112, '全員が同じカーネル：軽いが、VM より壁は弱い', { w: 360, h: 56, cls: 'dk-c-note red hidden' }) +
      R.I('dk-c-cv-hyp', 20, 262, 'ハイパーバイザー', { w: 360, h: 32, cls: 'dk-c-bar purple hidden' }) +
      R.I('dk-c-cv-eng', 420, 262, 'コンテナエンジン (Docker)', { w: 360, h: 32, cls: 'dk-c-bar purple hidden' }) +
      R.I('dk-c-cv-osl', 20, 300, 'ホスト OS', { w: 360, h: 32, cls: 'dk-c-bar gray hidden' }) +
      R.I('dk-c-cv-osr', 420, 300, 'ホスト OS · Linux カーネル 1 つ', { w: 360, h: 32, cls: 'dk-c-bar gray hidden' }) +
      R.I('dk-c-cv-hwl', 20, 338, 'サーバーのハードウェア', { w: 360, h: 32, cls: 'dk-c-bar gray hidden' }) +
      R.I('dk-c-cv-hwr', 420, 338, 'サーバーのハードウェア', { w: 360, h: 32, cls: 'dk-c-bar gray hidden' }) +
      R.moral('dk-c-cv-moral', 'VM はマシン全体を模倣し、コンテナは隔離されたプロセス');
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
      level: 'core', id: 'containers-vs-vms', title: 'コンテナと仮想マシン', pillar: '基礎', file: 'isolate.sh', lang: 'shell',
      tag: '<b>仮想マシン</b>はゲスト OS を丸ごと動かします。<b>コンテナ</b>は<b>ホストのカーネルを共有する</b>隔離されたプロセスにすぎず、軽くて起動も速いです。',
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
        { line: [0], say: 'KumoCart は 1 台のサーバーで<b>3 つのアプリ</b>を動かしたいと考えています。どちらの方式も、<b>ハードウェア</b>と<b>ホスト OS</b> から始まるのは同じです。', run: function (a) {
          paint(a, base);
        }, wait: 3200 },
        { line: [1, 2, 3], say: '<b>ハイパーバイザー</b>はサーバーを仮想マシンに分割します。各 VM は 1 台の完全なコンピューターのふりをして、カーネルを含む<b>自前のゲスト OS</b> を起動します。', run: function (a) {
          paint(a, join(base, 'dk-c-cv-hyp', VM[0]));
          a.flash(VM[0]);
        }, wait: 3400 },
        { line: [2, 3], say: 'アプリが 3 つなら<b>ゲスト OS も 3 つ</b>です。1 つあたり ' + CV_GUEST_GB + ' GB なので、<b>' + CV_GUEST_TOTAL + ' GB</b> の RAM がアプリが何もしないうちに消えます。', run: function (a) {
          paint(a, join(vms, 'dk-c-cv-stl'));
          a.flash('dk-c-cv-stl');
        }, wait: 3600 },
        { line: [4, 5], say: 'コンテナはゲスト OS を持ちません。<b>コンテナエンジン</b>がアプリをホスト上の普通のプロセスとして起動し、中身は<b>そのアプリのライブラリ</b>だけです。', run: function (a) {
          paint(a, join(vms, 'dk-c-cv-stl dk-c-cv-eng', CT[0]));
          a.flash(CT[0]);
        }, wait: 3400 },
        { line: [5, 6], say: '3 つのコンテナはすべて<b>1 つのカーネル</b>を共有します。起動する OS も事前予約の RAM もなく、各コンテナはアプリが実際に使う分だけ使います。', run: function (a) {
          paint(a, join(all, 'dk-c-cv-stl dk-c-cv-str'));
          a.flash('dk-c-cv-str');
        }, wait: 3400 },
        { line: [3, 6], say: '起動時間に差が表れます。VM の起動は <b>~' + CV_VM_BOOT + ' 秒</b>、コンテナはただのプロセスなので <b>~' + CV_CT_START + ' s</b>.', run: function (a) {
          paint(a, join(all, 'dk-c-cv-race'));
        }, wait: 3600 },
        { line: [7, 8], say: '隔離は Linux カーネルの 2 つの機能で実現します。<b>namespaces</b> はプロセス・ネットワーク・ファイルの見え方をコンテナごとに分け、<b>cgroups</b> は CPU とメモリの上限を決めます。', run: function (a) {
          paint(a, join(all, 'dk-c-cv-stl dk-c-cv-ns'));
          a.flash('dk-c-cv-ns');
        }, wait: 3800 },
        { line: [9, 10, 11, 12], say: 'ホストとコンテナの中でカーネルのバージョンを確かめると<b>同じ</b>です。これがトレードオフです。共有カーネルは軽い一方、VM より<b>壁が弱い</b>のです。', run: function (a) {
          paint(a, join(all, 'dk-c-cv-stl dk-c-cv-kn'), true);
          a.flash('dk-c-cv-osr');
        }, wait: 3800 },
        { line: [0], say: '実際には<b>両方</b>を使います。クラウドのサーバーは VM で、その上でコンテナが動きます。Mac や Windows のノート PC では、同じ理由で Docker Desktop が小さな Linux VM を裏で動かしています。', run: function (a) {
          paint(a, join(all, 'dk-c-cv-stl dk-c-cv-str dk-c-cv-moral'));
        }, wait: 4000 }
      ]
    });
  })();

  /* ======================= 2. Images & layers ======================= */
  /* instruction, what the layer holds, size in MB (example sizes); settings-only steps are not layers */
  var IL_L = [
    ['FROM python:3.12-slim', 'ベース OS ファイル + Python', 125, 'sha256:9c1e…'],
    ['COPY requirements.txt .', '小さなテキストファイル 1 つ', 0.01, 'sha256:41ab…'],
    ['RUN pip install …', 'Flask、psycopg など', 48, 'sha256:d07f…'],
    ['COPY . .', 'アプリのソースコード', 2, 'sha256:7e22…']
  ];
  var IL_TOTAL = Math.round(sum(IL_L.map(function (l) { return l[2]; })));
  var IL_PULL = Math.round(IL_TOTAL - IL_L[0][2]);
  if (IL_TOTAL !== 175 || IL_PULL !== 50) throw new Error('images-layers: data drifted');
  (function () {
    var R = reg();
    var L = ids('dk-c-il-l', IL_L.length), P = ids('dk-c-il-p', IL_L.length);
    var html = svg() +
      R.I('dk-c-il-h', 30, 10, 'イメージ kumocart/api:1.4 · 読み取り専用レイヤー', { cls: 'dk-c-h hidden' }) +
      IL_L.map(function (l, i) {
        return R.I(L[i], 30, 300 - i * 44, '<b>' + l[0] + '</b><span class="dk-c-sz">' + mb(l[2]) + '</span>' +
          '<small>' + l[1] + '</small><small class="dk-c-dg">' + l[3] + '</small>', { w: 350, h: 40, cls: 'dk-c-layer blue hidden' });
      }).join('') +
      R.I('dk-c-il-tot', 30, 348, '<i>イメージサイズ</i><b>' + mb(IL_TOTAL) + '</b>', { w: 350, h: 34, cls: 'dk-c-total blue hidden' }) +
      R.I('dk-c-il-w0', 30, 120, '<b>コンテナ A</b><small>書き込み層：ログ、一時ファイル</small>', { w: 350, h: 44, cls: 'dk-c-wl green hidden' }) +
      R.I('dk-c-il-w1', 210, 120, '<b>コンテナ B</b><small>専用の書き込み層</small>', { w: 170, h: 44, cls: 'dk-c-wl green hidden' }) +
      R.I('dk-c-il-cfg', 420, 34, '<div class="dk-c-h">イメージ設定 · 設定のみ、ファイルなし</div>' +
        '<div class="field"><i>WORKDIR</i><b>/app</b></div><div class="field" id="dk-c-il-cmd"><i>CMD</i><b>python app.py</b></div>',
        { w: 350, cls: 'card gray hidden' }) +
      R.I('dk-c-il-disk', 420, 160, '<b>コンテナ 2 つ、レイヤーは 1 コピー</b><span>ディスク： ' + mb(IL_TOTAL) + ' + 薄いレイヤー 2 つ。重複なら ' + mb(2 * IL_TOTAL) + '</span>',
        { w: 350, h: 66, cls: 'dk-c-stat green hidden' }) +
      R.I('dk-c-il-ph', 420, 160, '新しいサーバーで docker pull', { cls: 'dk-c-h hidden' }) +
      IL_L.map(function (l, i) {
        return R.I(P[i], 420, 184 + i * 34, '<code>' + l[3] + '</code><b>' + (i === 0 ? 'Already exists' : 'Pull complete') + '</b>',
          { w: 350, h: 30, cls: 'dk-c-pull ' + (i === 0 ? 'gray' : 'green') + ' hidden' });
      }).join('') +
      R.I('dk-c-il-dl', 420, 324, '<i>ダウンロード量</i><b>' + mb(IL_PULL) + '</b>', { w: 350, h: 34, cls: 'dk-c-total green hidden' }) +
      R.moral('dk-c-il-moral', 'イメージは誰でも共有できる読み取り専用レイヤーの積み重ね');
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
      level: 'core', id: 'images-layers', title: 'イメージとレイヤー', pillar: 'イメージ', file: 'api/Dockerfile', lang: 'dockerfile',
      tag: 'イメージは<b>読み取り専用レイヤーの積み重ね</b>で、ファイルを変えるステップごとに 1 層です。コンテナはその上に<b>薄い書き込み可能レイヤー</b>を足し、レイヤーは<b>共有</b>・再利用されます。',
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
        { line: [1], say: 'どのイメージもベースイメージから <b>FROM</b> で始まります。python:3.12-slim は小さな Debian のファイルシステムと Python を持ち込みます：<b>' + mb(IL_L[0][2]) + '</b>。これ自体がすでにレイヤーの積み重ねです。', run: function (a) {
          paint(a, stack(1));
          a.flash(L[0]);
        }, wait: 3400 },
        { line: [2], say: '<b>WORKDIR</b> は保存すべきファイルを追加しません。イメージ設定の<b>設定値</b>です。以降のステップとコンテナは /app の中で動きます。', run: function (a) {
          paint(a, join(stack(1), 'dk-c-il-cfg'), false);
          a.flash('dk-c-il-cfg');
        }, wait: 3200 },
        { line: [3], say: '<b>COPY</b> はファイルシステムを変えるので、上に<b>新しいレイヤー</b>を作ります。このレイヤーは requirements.txt だけです。', run: function (a) {
          paint(a, join(stack(2), 'dk-c-il-cfg'), false);
          a.flash(L[1]);
        }, wait: 3200 },
        { line: [4], say: '<b>RUN</b> はコマンドを実行し、変わった部分をレイヤーとして保存します。インストールしたパッケージで <b>' + mb(IL_L[2][2]) + '</b>.', run: function (a) {
          paint(a, join(stack(3), 'dk-c-il-cfg'), false);
          a.flash(L[2]);
        }, wait: 3200 },
        { line: [5, 8], say: 'ソースコードは最後に小さなレイヤーとして入ります。レイヤーを合計すると、イメージは <b>' + mb(IL_TOTAL) + '</b>.', run: function (a) {
          paint(a, join(stack(4), 'dk-c-il-tot dk-c-il-cfg'), false);
          a.flash('dk-c-il-tot');
        }, wait: 3200 },
        { line: [6, 9], say: '<b>CMD</b> も設定値です。各レイヤーは<b>読み取り専用</b>で、<b>内容のハッシュ</b>で名前が付くため、同じ内容なら常に同じ ID になります。', run: function (a) {
          paint(a, full, true);
          a.flash(L);
        }, wait: 3600 },
        { line: [10], say: 'イメージを実行すると、上に<b>薄い書き込み可能レイヤー</b>が 1 つ加わります。アプリが書いたファイルはそこに入り（コピーオンライト）、<b>コンテナと一緒に削除</b>されます。', run: function (a) {
          paint(a, join(full, 'dk-c-il-w0'), true, true);
          a.flash('dk-c-il-w0');
        }, wait: 3600 },
        { line: [10], say: '2 つ目のコンテナを起動すると、<b>専用の書き込み可能レイヤー</b>を持ちつつ、<b>イメージのレイヤーはすべて共有</b>します。ディスクの増加はキロバイト単位で、節約できるのは丸ごと 1 つ分の ' + mb(IL_TOTAL) + '.', run: function (a) {
          paint(a, join(full, 'dk-c-il-w0 dk-c-il-w1 dk-c-il-disk'), true);
          a.flash('dk-c-il-w1');
        }, wait: 3800 },
        { line: [1], say: '新しいサーバーへの pull はレイヤー単位です。すでに python:3.12-slim があるので、ネットワークを流れるのは <b>' + mb(IL_PULL) + '</b> だけです。', run: function (a) {
          paint(a, join(full, pull), true);
          a.flash('dk-c-il-dl');
        }, wait: 3600 },
        { line: [0], say: 'イメージが<b>配布しやすく</b>、<b>起動が速い</b>のはレイヤーのおかげです。1 回ビルドし、読み取り専用の積み重ねを共有し、各コンテナには専用の作業用レイヤーを与えます。', run: function (a) {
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
      R.I('dk-c-df-hc', 20, 10, 'ビルドコンテキスト（あなたのフォルダー）', { cls: 'dk-c-h hidden' }) +
      R.I('dk-c-df-ctx', 20, 34, DF_CTX.map(function (f) {
        return '<div class="dk-c-file' + (f[1] ? '' : ' dk-c-ign') + '">' + f[0] + '</div>';
      }).join('') + '<div class="dk-c-ignn">グレーのものは .dockerignore で除外</div>', { w: 210, cls: 'card gray hidden' }) +
      R.I('dk-c-df-hf', 290, 10, 'イメージのファイルシステム', { cls: 'dk-c-h hidden' }) +
      DF_FS.map(function (r, i) {
        return R.I(F[i], 290, 34 + i * 44, '<code>' + r[0] + '</code><b>' + (r[1] ? mb(r[1]) : 'フォルダー') + '</b>',
          { w: 240, h: 38, cls: 'dk-c-pull ' + (i === 0 ? 'gray' : 'blue') + ' hidden' });
      }).join('') +
      R.I('dk-c-df-hm', 550, 10, 'イメージ設定', { cls: 'dk-c-h hidden' }) +
      R.I(C[0], 550, 34, '<i>ENV</i><b>PORT=8080</b>', { w: 230, h: 38, cls: 'dk-c-kv purple hidden' }) +
      R.I(C[1], 550, 78, '<i>EXPOSE</i><b>8080</b><small>メモであって扉ではない</small>', { w: 230, h: 52, cls: 'dk-c-kv purple hidden' }) +
      R.I(C[2], 550, 136, '<i>USER</i><b>node</b><small>root ではない</small>', { w: 230, h: 52, cls: 'dk-c-kv green hidden' }) +
      R.I(C[3], 550, 194, '<i>CMD</i><b>node src/server.js</b>', { w: 230, h: 38, cls: 'dk-c-kv purple hidden' }) +
      R.I('dk-c-df-wd', 290, 222, '以降のステップは /app で実行', { w: 240, cls: 'dk-c-tip hidden' }) +
      R.I('dk-c-df-tag', 290, 290, '<i>docker build -t</i><b>kumocart/web:1.0 · ' + mb(DF_TOTAL) + '</b>', { w: 490, h: 40, cls: 'dk-c-total green hidden' }) +
      R.moral('dk-c-df-moral', 'Dockerfile はレシピ：フォルダーを入れると、イメージが 1 つ出てくる');
    var fsRows = function (n) { return join('dk-c-df-hf', F.slice(0, n)); };
    var ctx = 'dk-c-df-hc dk-c-df-ctx';
    var built = join(ctx, fsRows(4));
    var cfg = function (n) { return n ? join('dk-c-df-hm', C.slice(0, n)) : ''; };
    S.push({
      level: 'core', id: 'first-dockerfile', title: '初めての Dockerfile', pillar: 'ビルド', file: 'web/Dockerfile', lang: 'dockerfile',
      tag: 'Dockerfile は<b>レシピ</b>です。ベースから始め、ファイルをコピーし、コマンドを実行し、アプリの<b>起動方法</b>を記録します。<b>docker build</b> がそれをイメージにします。',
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
        { line: [11, 12], say: '<b>docker build .</b> はフォルダー、つまり<b>ビルドコンテキスト</b>をビルダーに送ります。<b>.dockerignore</b> ファイルで、ローカルの node_modules、.env の秘密情報、.git の履歴を除外します。', run: function (a) {
          R.paint(a, ctx);
          a.flash('dk-c-df-ctx');
        }, wait: 3800 },
        { line: [1], say: '<b>FROM node:22-slim</b> でベースを選びます。Node 22 入りの小さな Debian で、 ' + mb(DF_FS[0][1]) + '。<b>latest</b> ではなくバージョンタグを固定すると、ビルドを再現できます。', run: function (a) {
          R.paint(a, join(ctx, fsRows(1)));
          a.flash(F[0]);
        }, wait: 3600 },
        { line: [2], say: '<b>WORKDIR /app</b> は必要ならフォルダーを作り、以降のすべてのステップのカレントディレクトリにします。', run: function (a) {
          R.paint(a, join(ctx, fsRows(2), 'dk-c-df-wd'));
          a.flash(F[1]);
        }, wait: 3200 },
        { line: [3, 4], say: 'まずパッケージファイルだけをコピーし、<b>npm ci</b> がロックされた正確なバージョンをインストールします（' + mb(DF_FS[2][1]) + '）。ソースより先にコピーしておくと、コードだけを変えたときに遅いインストールがキャッシュされたままになります。', run: function (a) {
          R.paint(a, join(ctx, fsRows(3)), 'dk-c-df-wa');
          a.flash(F[2]);
          a.send('dk-c-df-ctx', F[2], 'package*.json');
        }, wait: 3800 },
        { line: [5], say: '<b>COPY src/</b> でアプリのコード本体を入れます： ' + mb(DF_FS[3][1]) + '.', run: function (a) {
          R.paint(a, built, 'dk-c-df-wa');
          a.flash(F[3]);
          a.send('dk-c-df-ctx', F[3], 'src/');
        }, wait: 3000 },
        { line: [6, 7], say: '<b>ENV</b> は環境変数の既定値を設定します。<b>EXPOSE</b> はアプリが待ち受けるポートを<b>記録する</b>だけで、外部に何かを開くわけではありません。', run: function (a) {
          R.paint(a, join(built, cfg(2)), 'dk-c-df-wa');
          a.flash(C.slice(0, 2));
        }, wait: 3600 },
        { line: [8], say: '<b>USER node</b> でアプリを root ではなく一般ユーザーとして動かします。アプリのバグがコンテナ内の root シェルにつながりません。', run: function (a) {
          R.paint(a, join(built, cfg(3)), 'dk-c-df-wa');
          a.flash(C[2]);
        }, wait: 3400 },
        { line: [9], say: '<b>CMD</b> はコンテナ起動時の既定コマンドです。JSON の<b>exec 形式</b>を使うと、node がプロセス 1 として直接動き、停止シグナルを受け取れます。', run: function (a) {
          R.paint(a, join(built, cfg(4)), 'dk-c-df-wa');
          a.flash(C[3]);
        }, wait: 3600 },
        { line: [12], say: '<b>-t kumocart/web:1.0</b> で結果に名前とタグを付けます。1 回のビルドで <b>' + mb(DF_TOTAL) + '</b> のイメージが 1 つでき、ノート PC でも CI でも本番でも同じように動きます。', run: function (a) {
          R.paint(a, join(built, cfg(4), 'dk-c-df-tag'), 'dk-c-df-wa');
          a.flash('dk-c-df-tag');
        }, wait: 3600 },
        { line: [0], say: 'Dockerfile は上から順に読みます：<b>ベース</b>、<b>ファイル</b>、<b>コマンド</b>、そして<b>起動方法</b>。各行が明確で再現可能な 1 ステップです。', run: function (a) {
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
      R.I('dk-c-rp-cl', 20, 116, '<b>ブラウザー / curl</b><small>localhost:' + RP_HOST + '</small>', { w: 140, h: 48, cls: 'dk-c-wl blue hidden' }) +
      R.I('dk-c-rp-host', 200, 30, '<span class="region-l">あなたのノート PC（ホスト）</span>', { w: 580, h: 340, cls: 'region hidden' }) +
      R.I('dk-c-rp-hp', 204, 124, ':' + RP_HOST, { cls: 'chip blue hidden' }) +
      R.I('dk-c-rp-web', 296, 70, '<div class="hd">web</div><div class="field"><i>待ち受け</i><b>:' + RP_CT + '</b></div>' +
        '<div class="field"><i>状態</i><b id="dk-c-rp-ws">Up</b></div>', { w: 210, cls: 'card green hidden' }) +
      R.I('dk-c-rp-no', 296, 190, '-p なし：ホストからコンテナのポートに届かない', { w: 210, cls: 'dk-c-tip red hidden' }) +
      R.I('dk-c-rp-bind', 540, 70, '<div class="hd">バインドマウント</div><div class="field"><i>ホスト</i><b>./src</b></div><div class="field"><i>コンテナ</i><b>/app/src</b></div>',
        { w: 220, cls: 'card purple hidden' }) +
      R.I('dk-c-rp-db', 296, 236, '<div class="hd">db · <span id="dk-c-rp-id">' + RP_IDS[0] + '</span></div>' +
        '<div class="field"><i>env</i><b>POSTGRES_PASSWORD</b></div><div class="field" id="dk-c-rp-wl"><i>自身のレイヤー内の注文</i><b>' + comma(RP_ROWS) + '</b></div>',
        { w: 210, cls: 'card blue hidden' }) +
      R.I('dk-c-rp-lost', 296, 236, '<b>db を削除</b><span>' + comma(RP_ROWS) + ' 件の注文が書き込み可能レイヤーと共に消失</span>', { w: 210, h: 96, cls: 'dk-c-stat red hidden' }) +
      R.I('dk-c-rp-vol', 540, 236, '<div class="hd">ボリューム kumo-data</div><div class="field"><i>注文</i><b id="dk-c-rp-vr">0</b></div><small class="dk-c-vs">どのコンテナの外にもある</small>',
        { w: 220, cls: 'card amber hidden' }) +
      R.moral('dk-c-rp-moral', 'ポートで通信を入れ、ボリュームでデータをコンテナより長く残す');
    var web = 'dk-c-rp-cl dk-c-rp-host dk-c-rp-web';
    var pub = join(web, 'dk-c-rp-hp');
    var paint = function (a, shown, drawn, id, rows, inLayer) {
      R.paint(a, shown, drawn);
      a.text('dk-c-rp-id', RP_IDS[id || 0]);
      a.text('dk-c-rp-vr', comma(rows || 0));
      if (inLayer) a.show('dk-c-rp-wl'); else a.hide('dk-c-rp-wl');
    };
    S.push({
      level: 'core', id: 'run-ports-volumes', title: '実行・ポート・ボリューム', pillar: '実行', file: 'run.sh', lang: 'shell',
      tag: '<b>docker run</b> はコンテナを起動します。<b>-p</b> はポートを公開して通信を届くようにし、<b>-v</b> はボリュームをマウントしてコンテナを削除してもデータが残るようにします。',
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
        { line: [0], say: '<b>docker run -d</b> はイメージからコンテナを作り、バックグラウンドで起動します。<b>--name web</b> で、後のコマンドで使える名前を付けます。', run: function (a) {
          paint(a, web);
          a.flash('dk-c-rp-web');
        }, wait: 3200 },
        { line: [1], say: 'アプリはポート ' + RP_CT + 'で待ち受けますが、コンテナには<b>専用のネットワーク</b>があります。ポートを公開しないと、ホストからのリクエストは届きません。', run: function (a) {
          paint(a, join(web, 'dk-c-rp-no'));
          a.send('dk-c-rp-cl', 'dk-c-rp-host', 'GET /', 'bad');
        }, wait: 3600 },
        { line: [2, 3, 4], say: '<b>-p ' + RP_HOST + ':' + RP_CT + '</b> で公開します。<b>ホスト側ポート</b>が先、<b>コンテナ側ポート</b>が後です。localhost:' + RP_HOST + ' への通信がアプリに転送されます。', run: function (a) {
          paint(a, pub, 'dk-c-rp-w0 dk-c-rp-w1');
          a.send('dk-c-rp-cl', 'dk-c-rp-web', 'GET /health', 'ok');
        }, wait: 3600 },
        { line: [5], say: 'データベースを起動します。<b>-e</b> は実行時に設定を環境変数として渡すので、同じイメージがどこでも使えます。注文がたまっていきます：<b>' + comma(RP_ROWS) + '</b> 行。', run: function (a) {
          paint(a, join(pub, 'dk-c-rp-db'), 'dk-c-rp-w0 dk-c-rp-w1', 0, 0, true);
          a.flash('dk-c-rp-db');
        }, wait: 3600 },
        { line: [6], say: 'ボリュームがないと、行はコンテナの<b>書き込み可能レイヤー</b>にあります。コンテナを削除すると ' + comma(RP_ROWS) + ' 件の注文がすべて<b>消えます</b>。', run: function (a) {
          paint(a, join(pub, 'dk-c-rp-lost'), 'dk-c-rp-w0 dk-c-rp-w1');
          a.flash('dk-c-rp-lost', 'shake');
        }, wait: 3600 },
        { line: [7, 8, 9], say: '<b>名前付きボリューム</b>は、Docker がどのコンテナの<b>外</b>で管理するストレージです。<b>-v kumo-data:/var/lib/postgresql/data</b> で、Postgres がファイルを置く場所にマウントします。', run: function (a) {
          paint(a, join(pub, 'dk-c-rp-db dk-c-rp-vol'), 'dk-c-rp-w0 dk-c-rp-w1 dk-c-rp-wv', 1, RP_ROWS);
          a.flash('dk-c-rp-vol');
        }, wait: 3800 },
        { line: [10], say: 'コンテナを削除してもう一度実行すると、<b>新しいコンテナ</b>（新しい ID）が同じボリュームをマウントし、<b>' + comma(RP_ROWS) + '</b> 件の注文はすべて残っています。', run: function (a) {
          paint(a, join(pub, 'dk-c-rp-db dk-c-rp-vol'), 'dk-c-rp-w0 dk-c-rp-w1 dk-c-rp-wv', 2, RP_ROWS);
          a.flash('dk-c-rp-id');
        }, wait: 3600 },
        { line: [11, 12], say: '開発では、<b>バインドマウント</b>でノート PC のフォルダーをコンテナにつなぎます。./src のファイルを編集すると、再ビルドなしでアプリにすぐ反映されます。', run: function (a) {
          paint(a, join(pub, 'dk-c-rp-db dk-c-rp-vol dk-c-rp-bind'), 'dk-c-rp-w0 dk-c-rp-w1 dk-c-rp-wv', 2, RP_ROWS);
          a.flash('dk-c-rp-bind');
        }, wait: 3600 },
        { line: [3, 9], say: 'コンテナは<b>使い捨て</b>として扱います。残すべきものは<b>ボリューム</b>へ、ユーザーが到達すべきものは<b>公開ポート</b>経由にします。', run: function (a) {
          paint(a, join(pub, 'dk-c-rp-db dk-c-rp-vol dk-c-rp-bind dk-c-rp-moral'), 'dk-c-rp-w0 dk-c-rp-w1 dk-c-rp-wv', 2, RP_ROWS);
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'containers-vs-vms': {
      facts: [
        ['コンテナ', 'イメージから起動され、カーネルで隔離された普通のプロセス'],
        ['Namespaces', 'プロセスに PID・ネットワーク・マウント・ホスト名・ユーザーの専用の見え方を与える'],
        ['cgroups', 'プロセスのグループが使える CPU・メモリ・I/O を制限し、計測する'],
        ['ハイパーバイザー', '仮想マシンを動かすソフトウェア。各 VM が専用のゲストカーネルを持つ'],
        ['OCI', 'Open Container Initiative：イメージ形式とランタイムのオープン標準。ツール同士が連携できる']
      ],
      pitfalls: [
        'コンテナを小さな VM だと思うこと：ゲストカーネルはないので、Linux コンテナの下には Linux カーネルが必要です。',
        'コンテナそのものを強いセキュリティ境界として扱うこと。信頼できないコードには VM やサンドボックス型ランタイムを加えます。',
        'コンテナの中に状態を保存し、再起動や新しいデプロイの後も残ると期待すること。'
      ],
      uses: [
        '各サービスを正確な依存関係ごとパッケージ化し、「自分のマシンでは動く」をどこでも動くようにする。',
        '少数のクラウド VM 上に、小さなサービスを何十個も高密度で動かす。',
        '数秒で起動する、CI 用の使い捨てビルド・テスト環境。'
      ],
      interview: [
        { q: 'コンテナと仮想マシンの主な違いは何ですか？', a: 'VM はハードウェアを仮想化し、独自のゲスト OS カーネルを動かします。コンテナはホストのカーネルを共有する、隔離されたプロセスです。コンテナは軽く起動も速く、VM はより強い隔離の境界を提供します。' },
        { q: 'コンテナを可能にしているカーネル機能はどれですか？', a: 'プロセスから見えるもの（PID、ネットワーク、マウント、ユーザー）を隔離する namespaces と、使えるもの（CPU、メモリ、I/O）を制限する cgroups です。さらに seccomp や capabilities がシステムコールと権限を制限します。' }
      ]
    },
    'images-layers': {
      facts: [
        ['イメージ', '読み取り専用のレイヤーの積み重ねと設定（entrypoint、env、user、ports）'],
        ['レイヤー', '1 つのビルドステップによるファイルの変更。圧縮アーカイブとして保存されます'],
        ['ダイジェスト', '内容の sha256 ハッシュ。同じ内容なら常に同じ digest になります'],
        ['コピーオンライト', 'コンテナは、ファイルを変更するときだけ書き込み可能レイヤーにコピーします'],
        ['タグ', '1 つのイメージ digest を指す、付け替え可能で分かりやすい名前（api:1.4）']
      ],
      pitfalls: [
        '後の RUN ステップでファイルを削除すること。見えなくなるだけで、前のレイヤーに残ったまま配布されます。',
        'シークレットをレイヤーに入れて後で消すこと。イメージを持つ人なら誰でも古いレイヤーを読めます。',
        'タグは変わらないと思い込むこと。厳密に固定したいときは digest で指定します。'
      ],
      uses: [
        'docker history で、どのステップがイメージを大きくしたかを確認する。',
        '多くのサービスで 1 つのベースイメージを共有し、サーバーのダウンロードを 1 回で済ませる。',
        '高速なデプロイ：変更された上のレイヤーだけが各サーバーに送られる。'
      ],
      interview: [
        { q: '同じイメージから作った 2 つ目のコンテナが、ほとんど追加のディスクを使わないのはなぜですか？', a: 'イメージのレイヤーは読み取り専用で共有されます。各コンテナは、作成・変更するファイル用の薄い書き込み可能レイヤーを足すだけです。' },
        { q: '後の RUN ステップで 300 MB のファイルを削除しても、イメージが大きいままです。なぜですか？', a: '各ステップは独立したレイヤーです。ファイルは前のレイヤーに残っており、削除は隠すだけです。作成したのと同じ RUN ステップで削除するか、マルチステージビルドを使います。' }
      ]
    },
    'first-dockerfile': {
      facts: [
        ['ビルドコンテキスト', 'ビルダーに送られるフォルダー。COPY はこの中のファイルしか見えません'],
        ['.dockerignore', 'ビルドコンテキストから除外するパターン（node_modules、.env、.git）'],
        ['CMD vs ENTRYPOINT', 'ENTRYPOINT は固定のプログラム、CMD は上書きできるデフォルト引数です'],
        ['EXPOSE', 'ポートを記録するだけ。公開には実行時の -p が必要です'],
        ['USER', '以降のステップとコンテナを、root ではなくそのユーザーで実行します']
      ],
      pitfalls: [
        'FROM some-image:latest：ベースが更新されると、ビルドが知らないうちに変わります。',
        '依存関係のインストール前に COPY . . を置くと、コードを変えるたびに全部を再インストールします。',
        'シェル形式の CMD（CMD node server.js）：アプリが /bin/sh の下で動き、停止シグナルを受け取れないことがあります。',
        '.dockerignore がない：.env のシークレットがイメージに入ってしまいます。'
      ],
      uses: [
        'リポジトリの各サービスには、コードの隣に Dockerfile を置く。',
        'CI がマージのたびにイメージをビルドし、レジストリに push する。',
        '新しいメンバーが、セットアップ手順書の代わりにコマンド 1 つでアプリを動かせる。'
      ],
      interview: [
        { q: 'CMD と ENTRYPOINT の違いは何ですか？', a: 'ENTRYPOINT は必ず実行される実行ファイルを決めます。CMD はデフォルトの引数（ENTRYPOINT がなければコマンド全体）を与えます。docker run でイメージ名の後に書いた引数は CMD を置き換えます。' },
        { q: 'EXPOSE 8080 でアプリに到達できるようになりますか？', a: 'いいえ。ポートを記録するメタデータです。コンテナ実行時に -p host:container で公開します（またはオーケストレーターにルーティングさせます）。' }
      ]
    },
    'run-ports-volumes': {
      facts: [
        ['-d', 'バックグラウンドで実行（detached）'],
        ['-p 3000:8080', '公開：ホストのポート 3000 をコンテナのポート 8080 へ転送'],
        ['-e KEY=value', '実行時に環境変数を設定'],
        ['名前付きボリューム', 'コンテナより長く残る、Docker 管理のストレージ（-v name:/path）'],
        ['バインドマウント', 'ホストのフォルダーをコンテナに対応付けたもの（-v ./src:/app/src）。開発で便利です']
      ],
      pitfalls: [
        '-p の順番を逆にすること。常にホストが先、コンテナが後です。',
        'ボリュームなしでデータベースを動かし、次の docker rm でデータを失うこと。',
        '共有マシンで本物のパスワードを -e で渡すこと。docker inspect に表示されます。本番ではシークレットを使います。',
        'うっかり全インターフェースに公開すること。ポートをローカルに留めるには -p 127.0.0.1:3000:8080 を使います。'
      ],
      uses: [
        '日々のデバッグに docker logs -f web と docker exec -it web sh を使う。',
        '開発用のローカル Postgres や Redis。データは名前付きボリュームに保存する。',
        '開発中にソースコードをバインドマウントしてライブリロードする。'
      ],
      interview: [
        { q: 'コンテナ内に書き込まれたデータは、コンテナを削除するとどうなりますか？', a: 'コンテナの書き込み可能レイヤーと一緒に削除されます。残すべきデータはボリューム（または外部のデータベース）に置きます。' },
        { q: '名前付きボリュームよりバインドマウントを選ぶのはどんなときですか？', a: 'バインドマウントは開発向けで、ホストのファイル（ソースコードや設定）をコンテナにそのまま反映したいときに使います。名前付きボリュームは本番データ向けです。保存場所を Docker が管理し、ホストのフォルダー構成に依存しないからです。' }
      ]
    }
  });
})();
