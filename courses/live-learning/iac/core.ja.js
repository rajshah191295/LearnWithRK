/* Infrastructure as Code track: Foundations lessons (level 'core') + the small stage kit (window.IAK) every level uses.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with K.finder).
 * Each lesson lists its frames; frame k is merged with the frames before it, and K.lesson paints the complete
 * picture of frame k (what is shown, every text, tone, class and position), so a jump or deep link lands on
 * exactly the same picture as playback. Terminal output and code shown on stage live under a `code` key, so they
 * stay in English in Japanese. Every class and id starts with iak- (CSS: core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var TONES = 'gray blue green red amber purple';
  var TOG = 'iak-hot iak-bad iak-ok iak-dim iak-strike glow iak-wok iak-wbad iak-wblue';
  var split = function (s) { return String(s || '').trim() ? String(s).trim().split(/\s+/) : []; };
  var assign = function () {
    var o = {};
    for (var i = 0; i < arguments.length; i++) { var src = arguments[i] || {}; for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k)) o[k] = src[k]; }
    return o;
  };
  var item = function (id, x, y, html, o) {
    o = o || {};
    var h = LL.item(id, x, y, html, { w: o.w, h: o.h, cls: o.cls, style: o.style });
    return o.tone ? h.replace('<div id="' + id + '"', '<div id="' + id + '" data-tone="' + o.tone + '"') : h;
  };
  var K = window.IAK = {
    svg: LL.svg, wire: LL.wire,
    box: function (id, x, y, w, html, tone) { return item(id, x, y, html, { w: w, cls: 'card ' + (tone || 'gray') + ' hidden', tone: tone || 'gray' }); },
    chip: function (id, x, y, html, tone) { return item(id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden', tone: tone || 'gray' }); },
    note: function (id, x, y, w, html, tone) { return item(id, x, y, html, { w: w, cls: 'iak-note ' + (tone || 'amber') + ' hidden', tone: tone || 'amber' }); },
    lab: function (id, x, y, html) { return item(id, x, y, html, { cls: 'iak-lab hidden' }); },
    res: function (id, x, y, w, type, name, tone) {
      return item(id, x, y, '<div class="iak-rt">' + type + '</div><div class="iak-rn" id="' + id + 'n">' + name + '</div>',
        { w: w, cls: 'card iak-res ' + (tone || 'blue') + ' hidden', tone: tone || 'blue' });
    },
    term: function (id, x, y, w, n) {
      var h = '<div class="iak-th" id="' + id + 'h"></div>';
      for (var i = 0; i < n; i++) h += '<div class="iak-tl" id="' + id + i + '"></div>';
      return item(id, x, y, h, { w: w, cls: 'iak-term hidden' });
    },
    bar: function (id, x, y, w, label, tone) {
      return item(id, x, y, '<div class="iak-sub" id="' + id + 'l">' + label + '</div><div class="iak-bar"><i id="' + id + 'i"></i></div>',
        { w: w, cls: (tone || 'blue') + ' hidden', tone: tone || 'blue' });
    },
    moral: function (id, text) { return item(id, 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    code: function (s, id) { return '<div class="iak-code"' + (id ? ' id="' + id + '"' : '') + '>' + String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</div>'; },
    field: function (id, l, r) { return '<div class="field" id="' + id + '"><i id="' + id + 'l">' + l + '</i><b id="' + id + 'v">' + r + '</b></div>'; },
    /* a terminal line: symbol (+ ~ -/+ -) coloured by kind (add chg rep del okc badc mute) and its text */
    pl: function (sym, txt, kind) { return '<span class="iak-s iak-' + kind + '">' + sym + '</span>' + txt; },
    /* line finder: L('text') -> index of the first line containing text; L('a', 'b') -> every line from a to b */
    finder: function (code) {
      var lines = code.split('\n');
      var at = function (t, from) {
        for (var i = from || 0; i < lines.length; i++) if (lines[i].indexOf(t) >= 0) return i;
        throw new Error('iac: no code line with ' + t);
      };
      return function (a, b) {
        var i = at(a);
        if (b === undefined) return i;
        var j = at(b, i), out = [];
        for (var k = i; k <= j; k++) out.push(k);
        return out;
      };
    },
    /* build a scene: o.ids = every managed id; o.frames = [{ line, say, wait, on | plus | minus, tone, text, move, cls, css, flash, fx }] */
    lesson: function (o) {
      var all = split(o.ids), states = [], cur = { on: [], tone: {}, text: {}, move: {}, cls: {}, css: {} };
      var textIds = {}, extra = {};
      o.frames.forEach(function (f) {
        var on = f.on !== undefined ? split(f.on) : cur.on.slice();
        split(f.plus).forEach(function (id) { if (on.indexOf(id) < 0) on.push(id); });
        var minus = split(f.minus);
        on = on.filter(function (id) { return minus.indexOf(id) < 0; });
        on.forEach(function (id) { if (all.indexOf(id) < 0) throw new Error('iac ' + o.id + ': unmanaged id ' + id); });
        cur = { on: on, tone: assign(cur.tone, f.tone), text: assign(cur.text, f.text), move: assign(cur.move, f.move), cls: assign(cur.cls, f.cls), css: assign(cur.css, f.css) };
        Object.keys(f.text || {}).forEach(function (id) { textIds[id] = 1; });
        Object.keys(f.cls || {}).concat(Object.keys(f.tone || {})).forEach(function (id) { if (all.indexOf(id) < 0) extra[id] = 1; });
        states.push(cur);
      });
      var paint = function (a, k) {
        var s = states[k];
        Object.keys(textIds).forEach(function (id) {
          var e = a.el(id);
          if (!e) return;
          if (e.getAttribute('data-orig') === null) e.setAttribute('data-orig', e.innerHTML);
          a.text(id, s.text[id] !== undefined ? s.text[id] : e.getAttribute('data-orig'));
        });
        all.forEach(function (id) {
          var e = a.el(id);
          if (!e) return;
          var vis = s.on.indexOf(id) >= 0, path = e.tagName.toLowerCase() === 'path';
          if (path) { if (vis) a.add(id, 'drawn'); else a.rm(id, 'drawn'); }
          else if (vis) a.show(id); else a.hide(id);
          var t = s.tone[id] || e.getAttribute('data-tone');
          if (t) { a.rm(id, TONES); a.add(id, t); }
          a.rm(id, TOG);
          if (s.cls[id]) a.add(id, s.cls[id]);
          if (e.getAttribute('data-x') !== null) {
            var m = s.move[id];
            a.move(id, m ? m[0] : +e.getAttribute('data-x'), m ? m[1] : +e.getAttribute('data-y'));
          }
        });
        Object.keys(extra).forEach(function (id) {
          var e = a.el(id);
          if (!e) return;
          var t = s.tone[id] || e.getAttribute('data-tone');
          if (t) { a.rm(id, TONES); a.add(id, t); }
          a.rm(id, TOG);
          if (s.cls[id]) a.add(id, s.cls[id]);
        });
        Object.keys(s.css).forEach(function (id) { a.css(id, s.css[id][0], s.css[id][1]); });
      };
      return {
        level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, lang: o.lang, tag: o.tag, code: o.code, html: o.html,
        steps: o.frames.map(function (f, k) {
          return { line: f.line, say: f.say, wait: f.wait || 3600, run: function (a) { paint(a, k); if (f.flash) a.flash(f.flash); if (f.fx) f.fx(a); } };
        })
      };
    }
  };

  var S = [];
  var box = K.box, chip = K.chip, note = K.note, pl = K.pl, F = K.field;

  /* ======================= 1. Why Infrastructure as Code ======================= */
  var W = { MANUAL: 40, CODE: 4, ENVS: 3, SETTINGS: 14 };
  var W_HAND = W.MANUAL * W.ENVS, W_AUTO = W.CODE * W.ENVS;
  if (W_HAND !== 120 || W_AUTO !== 12) throw new Error('why-iac: data drifted');
  var C1 = { code: { src: [
    '# Hoshi Mart (fictional shop): 3 environments',
    '# ClickOps: every environment built by hand',
    '#   dev  -> ' + W.SETTINGS + ' settings, ' + W.MANUAL + ' min',
    '#   stg  -> ' + W.SETTINGS + ' settings, ' + W.MANUAL + ' min  (SSH 22 left open!)',
    '#   prod -> ' + W.SETTINGS + ' settings, ' + W.MANUAL + ' min',
    '',
    '# Infrastructure as Code: one file, kept in Git',
    'variable "env" { type = string }',
    '',
    'resource "aws_security_group" "web" {',
    '  name = "web-${var.env}"',
    '  ingress {',
    '    from_port   = 443',
    '    to_port     = 443',
    '    protocol    = "tcp"',
    '    cidr_blocks = ["0.0.0.0/0"]',
    '  }',
    '}',
    '',
    '# terraform apply -var env=dev    (then stg, prod)',
    '# same code -> same result, every time'
  ].join('\n') } };
  var L1 = K.finder(C1.code.src);
  var ENV1 = ['dev', 'stg', 'prod'];
  var envCard = function (k, x) {
    return box('iak-w-e' + k, x, 34, 240, '<div class="hd">' + ENV1[k] + '</div>' +
      F('iak-w-e' + k + 'a', 'HTTPS 443', '開放') + F('iak-w-e' + k + 'b', 'SSH 22', '閉鎖') + F('iak-w-e' + k + 'c', '構築時間', W.MANUAL + ' 分'), 'amber');
  };
  S.push(K.lesson({
    level: 'core', id: 'why-iac', title: 'なぜ Infrastructure as Code？', pillar: '基礎', file: 'main.tf', lang: 'hcl',
    tag: 'サーバーをクリックで作る代わりに、<b>最終的な状態をファイルに書き出し</b>ます。ツールが毎回同じ方法でそれを構築します。',
    code: C1.code.src,
    ids: 'iak-w-who iak-w-e0 iak-w-e1 iak-w-e2 iak-w-code iak-w-pr iak-w-note iak-w-t1 iak-w-t2 iak-w-moral',
    html:
      chip('iak-w-who', 20, 0, 'コンソールで手作業で構築', 'amber') +
      envCard(0, 20) + envCard(1, 280) + envCard(2, 540) +
      box('iak-w-code', 20, 196, 300, '<div class="hd">main.tf</div>' + K.code('resource "aws_security_group" "web"\n  ingress 443 from anywhere') + '<div class="iak-sub">1 つのファイルを Git で管理</div>', 'blue') +
      box('iak-w-pr', 340, 196, 200, '<div class="hd">PR #12</div>' + F('iak-w-pr1', '差分', '+3 行') + F('iak-w-pr2', 'レビュー', '承認済み'), 'purple') +
      note('iak-w-note', 560, 196, 220, '', 'red') +
      chip('iak-w-t1', 20, 340, '', 'amber') + chip('iak-w-t2', 330, 340, '', 'green') +
      K.moral('iak-w-moral', '一度書けば、ツールが毎回同じように構築する'),
    frames: [
      { line: L1('ClickOps', 'dev  ->'), say: 'ほしマートは<b>dev</b> 環境をクラウドコンソールのクリックで作ります。設定は ' + W.SETTINGS + ' 項目、所要 ' + W.MANUAL + ' 分です。',
        on: 'iak-w-who iak-w-e0', flash: 'iak-w-e0' },
      { line: L1('stg  ->', 'prod ->'), say: '続いて<b>stg</b> と<b>prod</b> も同じように作ります。3 環境で ' + W_HAND + ' 分の慎重なクリック作業です。',
        plus: 'iak-w-e1 iak-w-e2 iak-w-t1', text: { 'iak-w-t1': '手作業： ' + W.ENVS + ' × ' + W.MANUAL + ' = ' + W_HAND + ' 分' }, flash: 'iak-w-t1' },
      { line: L1('stg  ->'), say: 'クリックを 1 つ忘れました。stg では<b>SSH ポート 22 が開いています</b>。3 つのコピーのうち 1 つだけが違い、どれが正しいのか誰にも分かりません。',
        plus: 'iak-w-note', text: { 'iak-w-e1bv': '開いている！', 'iak-w-note': '3 つのコピーのうち 1 つが違う。どれが正しい？誰にも分かりません。' }, cls: { 'iak-w-e1b': 'iak-bad' }, flash: 'iak-w-e1b' },
      { line: L1('Infrastructure as Code', '}'), say: '<b>Infrastructure as Code</b> では、目指す最終状態を一度だけ、Git に置いたファイルに書きます。',
        minus: 'iak-w-who', plus: 'iak-w-code', tone: { 'iak-w-note': 'blue' }, text: { 'iak-w-note': 'そのファイルが唯一の正しい情報源です。' }, flash: 'iak-w-code' },
      { line: L1('terraform apply'), say: 'ツールはそのファイルを各環境に適用します。3 つとも<b>同じ</b>に仕上がり、所要時間は各 ' + W.CODE + ' 分です。',
        plus: 'iak-w-t2', tone: { 'iak-w-e0': 'green', 'iak-w-e1': 'green', 'iak-w-e2': 'green' }, cls: { 'iak-w-e1b': '' },
        text: { 'iak-w-e1bv': '閉鎖', 'iak-w-e0cv': W.CODE + ' 分', 'iak-w-e1cv': W.CODE + ' 分', 'iak-w-e2cv': W.CODE + ' 分',
          'iak-w-t2': 'コード： ' + W.ENVS + ' × ' + W.CODE + ' = ' + W_AUTO + ' 分' },
        fx: function (a) { [0, 1, 2].forEach(function (k) { a.send('iak-w-code', 'iak-w-e' + k, 'apply'); }); } },
      { line: L1('ingress {', '}'), say: '変更は<b>プルリクエスト</b>になります。何かが起きる前に、チームメイトが小さな差分を読んで承認します。',
        plus: 'iak-w-pr', text: { 'iak-w-note': 'すべての変更がレビューされ、記録され、簡単に元に戻せます。' }, flash: 'iak-w-pr' },
      { line: L1('same code'), say: 'prod を失っても、記憶から作り直す必要はありません。同じコードをもう一度実行すれば、prod は<b>以前とまったく同じ</b>に戻ります。',
        text: { 'iak-w-note': '環境を失った？同じコードをもう一度 apply します。' }, flash: 'iak-w-e2',
        fx: function (a) { if (a.instant) return; a.add('iak-w-e2', 'iak-dim'); a.later(900, function () { a.rm('iak-w-e2', 'iak-dim'); }); } },
      { line: L1('resource "aws_security_group"'), say: 'このやり方は<b>宣言的</b>です。<b>何が</b>存在すべきかを書けば、<b>どうやって</b>、どの順序で作るかはツールが考えます。',
        text: { 'iak-w-note': '宣言的：<b>何を</b>を書き、<b>どうやって</b>は書かない。' }, tone: { 'iak-w-note': 'purple' } },
      { line: L1('# same code'), say: '速く、繰り返せて、レビューされ、復旧できる。だからチームはインフラをコードで管理します。',
        plus: 'iak-w-moral', wait: 3800 }
    ]
  }));

  /* ======================= 2. Resources and the dependency graph ======================= */
  var CIDR = { vpc: 16, subnet: 24, reserved: 5 };
  var IPS = function (p) { return Math.pow(2, 32 - p); };
  var VPC_IPS = IPS(CIDR.vpc), SUB_IPS = IPS(CIDR.subnet), SUB_USE = SUB_IPS - CIDR.reserved;
  if (VPC_IPS !== 65536 || SUB_IPS !== 256 || SUB_USE !== 251) throw new Error('hcl-graph: data drifted');
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var C2 = { code: { src: [
    'provider "aws" {',
    '  region = "ap-northeast-1"   # Tokyo',
    '}',
    '',
    'resource "aws_vpc" "main" {',
    '  cidr_block = "10.0.0.0/16"',
    '}',
    '',
    'resource "aws_subnet" "app" {',
    '  vpc_id     = aws_vpc.main.id',
    '  cidr_block = "10.0.1.0/24"',
    '}',
    '',
    'resource "aws_security_group" "web" {',
    '  vpc_id = aws_vpc.main.id',
    '}',
    '',
    'resource "aws_instance" "web" {',
    '  ami                    = "ami-0abc1234"  # example id',
    '  instance_type          = "t3.micro"',
    '  subnet_id              = aws_subnet.app.id',
    '  vpc_security_group_ids = [aws_security_group.web.id]',
    '}'
  ].join('\n'), vpc: 'aws_vpc.main', sub: 'aws_subnet.app', sg: 'aws_security_group.web', ec2: 'aws_instance.web',
    anat: 'resource "aws_vpc" "main"\n         TYPE      NAME\naddress: aws_vpc.main' } };
  var L2 = K.finder(C2.code.src);
  var node = function (id, x, y, hd, sub, tone) {
    return box(id, x, y, 200, '<div class="iak-hd">' + hd + '</div><div class="iak-sub" id="' + id + 's">' + sub + '</div>', tone);
  };
  S.push(K.lesson({
    level: 'core', id: 'hcl-graph', title: 'リソースと依存関係グラフ', pillar: 'HCL', file: 'network.tf', lang: 'hcl',
    tag: '<b>resource ブロック</b>は 1 つのものを宣言します。あるブロックが別のブロックを<b>参照</b>すると、Terraform は作る順序を知ります。',
    code: C2.code.src,
    ids: 'iak-g-prov iak-g-vpc iak-g-sub iak-g-sg iak-g-ec2 iak-g-w1 iak-g-w2 iak-g-w3 iak-g-w4 iak-g-anat iak-g-c0 iak-g-c1 iak-g-c2 iak-g-c3 iak-g-moral',
    html:
      K.svg(K.wire('iak-g-w1', 'M 240 190 L 300 125') + K.wire('iak-g-w2', 'M 240 195 L 300 305') +
        K.wire('iak-g-w3', 'M 500 125 L 560 185') + K.wire('iak-g-w4', 'M 500 305 L 560 200')) +
      chip('iak-g-prov', 20, 8, 'provider aws · ap-northeast-1（東京）', 'purple') +
      node('iak-g-vpc', 40, 150, C2.code.vpc, '10.0.0.0/16', 'blue') +
      node('iak-g-sub', 300, 86, C2.code.sub, '10.0.1.0/24', 'blue') +
      node('iak-g-sg', 300, 266, C2.code.sg, 'ファイアウォールのルール', 'blue') +
      node('iak-g-ec2', 560, 150, C2.code.ec2, 't3.micro', 'blue') +
      note('iak-g-anat', 20, 286, 260, K.code(C2.code.anat), 'purple') +
      chip('iak-g-c0', 40, 244, '第 1 波', 'green') + chip('iak-g-c1', 300, 176, '第 2 波', 'green') +
      chip('iak-g-c2', 300, 356, '第 2 波', 'green') + chip('iak-g-c3', 560, 244, '第 3 波', 'green') +
      K.moral('iak-g-moral', '参照がグラフを描き、グラフが順序を決める'),
    frames: [
      { line: L2('provider "aws"', '}'), say: '<b>provider</b> ブロックは、どのクラウド API とどこで話すかを示します。ここでは AWS の東京リージョンです。', on: 'iak-g-prov', flash: 'iak-g-prov' },
      { line: L2('resource "aws_vpc"'), say: '<b>resource</b> ブロックには<b>タイプ</b>とローカルの<b>名前</b>があります。2 つを合わせたものがアドレス <code>aws_vpc.main</code> です。',
        plus: 'iak-g-vpc iak-g-anat', flash: 'iak-g-vpc' },
      { line: L2('cidr_block = "10.0.0.0/16"'), say: '中身は<b>引数</b>です。/16 のネットワークには ' + fmt(VPC_IPS) + ' 個のアドレスがあります。',
        minus: 'iak-g-anat', text: { 'iak-g-vpcs': '10.0.0.0/16 · ' + fmt(VPC_IPS) + ' 個の IP' }, flash: 'iak-g-vpc' },
      { line: L2('resource "aws_subnet"', 'cidr_block = "10.0.1.0/24"'), say: 'サブネットは <code>aws_vpc.main.id</code> を使います。この<b>参照</b>は「先に VPC が必要」という意味です。/24 には ' + SUB_IPS + ' 個のアドレスがあり、AWS が ' + CIDR.reserved + '個を予約するので、 ' + SUB_USE + ' 個が使えます。',
        plus: 'iak-g-sub iak-g-w1', text: { 'iak-g-subs': '10.0.1.0/24 · ' + SUB_USE + ' 個が使用可能' }, flash: 'iak-g-sub', wait: 4200 },
      { line: L2('resource "aws_security_group"', 'vpc_id = aws_vpc.main.id'), say: 'セキュリティグループも VPC を指しています。同じノードから出る 2 本目の矢印です。',
        plus: 'iak-g-sg iak-g-w2', flash: 'iak-g-sg' },
      { line: L2('resource "aws_instance"', '}'), say: 'サーバーはサブネットとセキュリティグループの両方が必要なので、入ってくる矢印が<b>2 本</b>あります。',
        plus: 'iak-g-ec2 iak-g-w3 iak-g-w4', flash: 'iak-g-ec2' },
      { line: L2('vpc_id     = aws_vpc.main.id'), say: 'この矢印から Terraform は<b>依存関係グラフ</b>を作り、波のように作成します。まず VPC、次にサブネットとセキュリティグループを<b>並行して</b>、最後にサーバーです。',
        plus: 'iak-g-c0 iak-g-c1 iak-g-c2 iak-g-c3', text: { 'iak-g-c0': '第 1 波', 'iak-g-c1': '第 2 波', 'iak-g-c2': '第 2 波', 'iak-g-c3': '第 3 波' },
        cls: { 'iak-g-w1': 'iak-wok', 'iak-g-w2': 'iak-wok', 'iak-g-w3': 'iak-wok', 'iak-g-w4': 'iak-wok' }, wait: 4200 },
      { line: L2('resource "aws_instance"'), say: '<b>削除</b>はグラフを逆にたどります。サーバーが最初、VPC が最後です。',
        text: { 'iak-g-c0': '削除 3', 'iak-g-c1': '削除 2', 'iak-g-c2': '削除 2', 'iak-g-c3': '削除 1' },
        tone: { 'iak-g-c0': 'red', 'iak-g-c1': 'red', 'iak-g-c2': 'red', 'iak-g-c3': 'red' },
        cls: { 'iak-g-w1': 'iak-wbad', 'iak-g-w2': 'iak-wbad', 'iak-g-w3': 'iak-wbad', 'iak-g-w4': 'iak-wbad' } },
      { line: L2('subnet_id', 'vpc_security_group_ids'), say: 'ファイル内のブロックの順番は関係ありません。順序を決めるのは<b>参照</b>なので、ID をハードコードせずに参照を書きましょう。',
        plus: 'iak-g-moral', text: { 'iak-g-c0': '第 1 波', 'iak-g-c1': '第 2 波', 'iak-g-c2': '第 2 波', 'iak-g-c3': '第 3 波' },
        tone: { 'iak-g-c0': 'green', 'iak-g-c1': 'green', 'iak-g-c2': 'green', 'iak-g-c3': 'green' },
        cls: { 'iak-g-w1': 'iak-wok', 'iak-g-w2': 'iak-wok', 'iak-g-w3': 'iak-wok', 'iak-g-w4': 'iak-wok' }, wait: 3800 }
    ]
  }));

  /* ======================= 3. Plan, then apply ======================= */
  var P3 = [['+', 'aws_s3_bucket.logs', 'create'], ['~', 'aws_instance.web', 'update'], ['-/+', 'aws_db_instance.main', 'replace'], ['-', 'aws_eip.old', 'delete']];
  var cnt3 = { add: 0, change: 0, destroy: 0 };
  P3.forEach(function (r) {
    if (r[2] === 'create') cnt3.add++;
    if (r[2] === 'update') cnt3.change++;
    if (r[2] === 'delete') cnt3.destroy++;
    if (r[2] === 'replace') { cnt3.add++; cnt3.destroy++; }
  });
  if (cnt3.add !== 2 || cnt3.change !== 1 || cnt3.destroy !== 2) throw new Error('plan-apply: data drifted');
  var SUM3 = 'Plan: ' + cnt3.add + ' to add, ' + cnt3.change + ' to change, ' + cnt3.destroy + ' to destroy.';
  var C3 = { code: { src: [
    '$ terraform init         # download providers, set up the backend',
    '$ terraform fmt -check   # consistent style',
    '$ terraform validate     # syntax and types, no cloud calls',
    '$ terraform plan -out=tfplan',
    '    + aws_s3_bucket.logs      will be created',
    '    ~ aws_instance.web        will be updated in-place',
    '  -/+ aws_db_instance.main    must be replaced',
    '    - aws_eip.old             will be destroyed',
    '  ' + SUM3,
    '$ terraform apply tfplan',
    '  Apply complete! Resources: ' + cnt3.add + ' added, ' + cnt3.change + ' changed, ' + cnt3.destroy + ' destroyed.'
  ].join('\n'), head: '$ terraform plan -out=tfplan', ahead: '$ terraform apply tfplan', sum: SUM3,
    done: 'Apply complete! Resources: ' + cnt3.add + ' added, ' + cnt3.change + ' changed, ' + cnt3.destroy + ' destroyed.',
    l0: P3[0][1], l1: P3[1][1], l2: P3[2][1], l3: P3[3][1] } };
  var L3 = K.finder(C3.code.src);
  var T3 = {
    'iak-p-th': C3.code.head, 'iak-p-t0': pl('+', C3.code.l0, 'add'), 'iak-p-t1': pl('~', C3.code.l1, 'chg'),
    'iak-p-t2': pl('-/+', C3.code.l2, 'rep'), 'iak-p-t3': pl('-', C3.code.l3, 'del'), 'iak-p-t4': '<span class="iak-mute">' + C3.code.sum + '</span>'
  };
  var lg = function (k, sym, txt) { return F('iak-p-g' + k, '<span class="iak-s">' + sym + '</span>', txt); };
  S.push(K.lesson({
    level: 'core', id: 'plan-apply', title: 'まず plan、それから apply', pillar: 'ワークフロー', file: 'terminal', lang: 'shell',
    tag: '<code>plan</code> は何が変わるかを正確に示し、<b>何も変更しません</b>。<code>apply</code> は読んだとおりの plan を実行します。',
    code: C3.code.src,
    ids: 'iak-p-c0 iak-p-c1 iak-p-c2 iak-p-c3 iak-p-c4 iak-p-prov iak-p-t iak-p-g iak-p-n iak-p-sum iak-p-moral',
    html:
      chip('iak-p-c0', 20, 14, 'init', 'gray') + chip('iak-p-c1', 100, 14, 'fmt', 'gray') + chip('iak-p-c2', 170, 14, 'validate', 'gray') +
      chip('iak-p-c3', 280, 14, 'plan', 'gray') + chip('iak-p-c4', 360, 14, 'apply', 'gray') +
      box('iak-p-prov', 560, 6, 220, '<div class="iak-hd">hashicorp/aws</div><div class="iak-sub">プロバイダーのプラグインをダウンロード</div>', 'purple') +
      K.term('iak-p-t', 20, 76, 500, 6) +
      box('iak-p-g', 540, 96, 240, '<div class="hd">記号</div>' + lg(0, '+', 'create') + lg(1, '~', 'その場で更新') + lg(2, '-/+', 'replace') + lg(3, '-', 'destroy'), 'gray') +
      note('iak-p-n', 20, 262, 500, '', 'red') +
      box('iak-p-sum', 540, 290, 240, F('iak-p-s0', 'add', String(cnt3.add)) + F('iak-p-s1', 'change', String(cnt3.change)) + F('iak-p-s2', 'destroy', String(cnt3.destroy)), 'blue') +
      K.moral('iak-p-moral', 'すべての plan を読み、読んだ plan だけを apply する'),
    frames: [
      { line: L3('terraform init'), say: '<code>terraform init</code> はコードに必要な<b>プロバイダーのプラグイン</b>をダウンロードし、state の保存先に接続します。',
        on: 'iak-p-c0 iak-p-c1 iak-p-c2 iak-p-c3 iak-p-c4 iak-p-prov', tone: { 'iak-p-c0': 'green' }, flash: 'iak-p-prov' },
      { line: L3('fmt -check', 'validate'), say: '<code>fmt</code> と <code>validate</code> はスタイル、構文、型をチェックします。クラウドを呼ばないので、安くて安全です。',
        tone: { 'iak-p-c1': 'green', 'iak-p-c2': 'green' }, flash: 'iak-p-c1 iak-p-c2' },
      { line: L3('plan -out', 'will be destroyed'), say: '<code>plan</code> はコードを state と実際のクラウドと比べ、違いをすべて一覧にします。<b>まだ何も変わりません。</b>',
        plus: 'iak-p-t iak-p-g', tone: { 'iak-p-c3': 'blue' }, text: T3, flash: 'iak-p-t' },
      { line: L3('+ aws_s3_bucket'), say: '<b>+</b> は作成です。logs バケットはコードにありますが、まだ存在しません。',
        cls: { 'iak-p-g0': 'iak-hot', 'iak-p-t0': 'iak-hot' } },
      { line: L3('~ aws_instance'), say: '<b>~</b> はその場での更新です。サーバーは動いたまま、設定が 1 つ変わります。',
        cls: { 'iak-p-g0': '', 'iak-p-t0': '', 'iak-p-g1': 'iak-hot', 'iak-p-t1': 'iak-hot' } },
      { line: L3('-/+ aws_db'), say: '<b>-/+</b> は置き換えです。その場で変えられない設定があるので、古いデータベースは<b>削除</b>され、空の新しいものが作られます。',
        plus: 'iak-p-n', cls: { 'iak-p-g1': '', 'iak-p-t1': '', 'iak-p-g2': 'iak-bad', 'iak-p-t2': 'iak-bad' },
        text: { 'iak-p-n': 'データベースの置き換え = 計画していなければ<b>データ消失</b>。探すべきはこの行です。' }, wait: 4200 },
      { line: L3('- aws_eip'), say: '<b>-</b> は削除です。古い IP アドレスはもうコードにないので、解放されます。',
        minus: 'iak-p-n', cls: { 'iak-p-g2': '', 'iak-p-t2': '', 'iak-p-g3': 'iak-hot', 'iak-p-t3': 'iak-hot' } },
      { line: L3('Plan: '), say: '要約は置き換えを 2 回数えます。<b>add</b> として 1 回、<b>destroy</b> として 1 回です。つまり作成 1 + 置き換え 1 で ' + cnt3.add + ' to add になります。',
        plus: 'iak-p-sum iak-p-n', tone: { 'iak-p-n': 'blue' }, cls: { 'iak-p-g3': '', 'iak-p-t3': '' },
        text: { 'iak-p-n': '+1 作成、~1 更新、-/+1 置き換え、-1 削除 → ' + cnt3.add + ' add, ' + cnt3.change + ' change, ' + cnt3.destroy + ' destroy' }, flash: 'iak-p-sum', wait: 4200 },
      { line: L3('apply tfplan', 'Apply complete'), say: '<code>apply tfplan</code> は<b>保存した plan</b> を実行します。レビューしたものそのままで、その後に出てきたものは含みません。',
        minus: 'iak-p-n', tone: { 'iak-p-c3': 'green', 'iak-p-c4': 'green' },
        text: { 'iak-p-th': C3.code.ahead, 'iak-p-t5': '<span class="iak-okc">' + C3.code.done + '</span>' }, flash: 'iak-p-t5' },
      { line: L3('plan -out'), say: 'plan は安全網です。誰も読まない plan は何も守りません。', plus: 'iak-p-moral', wait: 3600 }
    ]
  }));

  /* ======================= 4. State: Terraform's memory ======================= */
  var R4 = [['aws_vpc.main', 'vpc-0a12'], ['aws_instance.web', 'i-07f3']];
  if (R4.length !== 2) throw new Error('state-basics: data drifted');
  var C4 = { code: { src: [
    '# terraform.tfstate (simplified)',
    '{',
    '  "resources": [',
    '    { "type": "aws_vpc", "name": "main",',
    '      "id": "' + R4[0][1] + '" },',
    '    { "type": "aws_instance", "name": "web",',
    '      "id": "' + R4[1][1] + '" }',
    '  ]',
    '}',
    '# never edit by hand; may hold secrets in plain text',
    '',
    '$ terraform state list',
    R4[1][0],
    R4[0][0],
    '$ terraform state show aws_instance.web',
    '$ terraform plan',
    '  No changes. Your infrastructure matches the configuration.'
  ].join('\n'), a0: R4[0][0], a1: R4[1][0], i0: R4[0][1], i1: R4[1][1],
    m0: R4[0][0] + ' → ' + R4[0][1], m1: R4[1][0] + ' → ' + R4[1][1],
    ok: 'No changes. Your infrastructure matches the configuration.', add: 'Plan: 2 to add, 0 to change, 0 to destroy.',
    pw: '"password": "Kumo-2026-secret"', head: '$ terraform plan' } };
  var L4 = K.finder(C4.code.src);
  S.push(K.lesson({
    level: 'core', id: 'state-basics', title: "state：Terraform の記憶", pillar: 'state', file: 'terraform.tfstate', lang: 'hcl',
    tag: '<b>state ファイル</b>は、コード内の各アドレスを実際のリソース ID に結び付けます。これがないと、Terraform は自分がすでに何を作ったかを知りません。',
    code: C4.code.src,
    ids: 'iak-s-l0 iak-s-l1 iak-s-l2 iak-s-c0 iak-s-c1 iak-s-s0 iak-s-s1 iak-s-r0 iak-s-r1 iak-s-w0 iak-s-w1 iak-s-w2 iak-s-w3 iak-s-t iak-s-n iak-s-moral',
    html:
      K.svg(K.wire('iak-s-w0', 'M 240 100 L 286 100') + K.wire('iak-s-w1', 'M 240 164 L 286 164') +
        K.wire('iak-s-w2', 'M 520 100 L 556 100') + K.wire('iak-s-w3', 'M 520 164 L 556 164')) +
      K.lab('iak-s-l0', 20, 44, 'コード') + K.lab('iak-s-l1', 290, 44, 'state') + K.lab('iak-s-l2', 560, 44, '実際のクラウド') +
      box('iak-s-c0', 20, 76, 220, '<div class="iak-hd">' + C4.code.a0 + '</div>', 'purple') +
      box('iak-s-c1', 20, 140, 220, '<div class="iak-hd">' + C4.code.a1 + '</div>', 'purple') +
      box('iak-s-s0', 290, 76, 230, '<div class="iak-hd">' + C4.code.m0 + '</div>', 'amber') +
      box('iak-s-s1', 290, 140, 230, '<div class="iak-hd">' + C4.code.m1 + '</div>', 'amber') +
      K.res('iak-s-r0', 560, 76, 220, 'VPC', C4.code.i0, 'blue') +
      K.res('iak-s-r1', 560, 140, 220, 'EC2 インスタンス', C4.code.i1, 'blue') +
      K.term('iak-s-t', 20, 222, 500, 1) +
      note('iak-s-n', 540, 222, 240, '', 'red') +
      K.moral('iak-s-moral', 'state はコードと実際のリソースをつなぐ。データベースのように守る'),
    frames: [
      { line: L4('aws_vpc', 'aws_instance'), say: '3 つの世界があります。自分が書く<b>コード</b>、<b>実際のクラウド</b>、そしてその間で対応を覚えている<b>state</b> です。',
        on: 'iak-s-l0 iak-s-l1 iak-s-l2 iak-s-c0 iak-s-c1 iak-s-r0 iak-s-r1' },
      { line: L4('"type": "aws_vpc"', '"id": "' + R4[0][1]), say: 'apply の後、state にはこう記録されます：<code>aws_vpc.main</code> = 実物の VPC <b>' + R4[0][1] + '</b>.',
        plus: 'iak-s-s0 iak-s-w0 iak-s-w2', flash: 'iak-s-s0' },
      { line: L4('"type": "aws_instance"', '"id": "' + R4[1][1]), say: 'さらに <code>aws_instance.web</code> = <b>' + R4[1][1] + '</b>。各アドレスはちょうど 1 つの実物に対応します。',
        plus: 'iak-s-s1 iak-s-w1 iak-s-w3', flash: 'iak-s-s1' },
      { line: L4('$ terraform plan', 'No changes'), say: 'plan のたびに、Terraform はクラウドから state を<b>リフレッシュ</b>し、コードと比べます。すべて一致：<b>変更なし</b>です。',
        plus: 'iak-s-t', text: { 'iak-s-th': C4.code.head, 'iak-s-t0': '<span class="iak-okc">' + C4.code.ok + '</span>' },
        cls: { 'iak-s-w0': 'iak-wok', 'iak-s-w1': 'iak-wok', 'iak-s-w2': 'iak-wok', 'iak-s-w3': 'iak-wok' } },
      { line: L4('state list', 'state show'), say: '<code>terraform state list</code> と <code>state show</code> で安全に中を見られます。ファイルを手で編集してはいけません。',
        plus: 'iak-s-n', tone: { 'iak-s-n': 'blue' }, text: { 'iak-s-n': '<code>state list</code> と <code>state show</code> で見る。変更はテキストエディタではなくコマンドで。' } },
      { line: L4('# terraform.tfstate'), say: 'ここで state ファイルが<b>失われました</b>（ノート PC の初期化）。クラウドには両方のリソースが残っていますが、Terraform はそれを忘れています。',
        minus: 'iak-s-s0 iak-s-s1 iak-s-w0 iak-s-w1 iak-s-w2 iak-s-w3 iak-s-t', tone: { 'iak-s-n': 'red', 'iak-s-l1': '' },
        text: { 'iak-s-n': 'state ファイル：<b>消失</b>。実物の VPC とサーバーはまだ動いています。' }, flash: 'iak-s-r0 iak-s-r1' },
      { line: L4('$ terraform plan'), say: '次の plan は<b>2 つの新しい</b>リソースを作ろうとします。重複、名前の衝突、二重の請求です。',
        plus: 'iak-s-t', text: { 'iak-s-th': C4.code.head, 'iak-s-t0': '<span class="iak-badc">' + C4.code.add + '</span>',
          'iak-s-n': 'Terraform は何も存在しないと思っているので、<b>すべてをもう一度</b>作ろうとします。' }, flash: 'iak-s-t' },
      { line: L4('never edit by hand'), say: 'state には、データベースのパスワードのような<b>平文の秘密情報</b>が入ることもあります。機密データとして扱いましょう。',
        plus: 'iak-s-s0 iak-s-s1 iak-s-w0 iak-s-w1 iak-s-w2 iak-s-w3', minus: 'iak-s-t', tone: { 'iak-s-n': 'amber' },
        text: { 'iak-s-n': K.code(C4.code.pw) + '暗号化し、読める人を限定し、Git には絶対にコミットしない。' } },
      { line: L4('# terraform.tfstate'), say: 'だからチームは state を<b>リモート</b>に置き、暗号化し、バージョン管理し、ロックします。それが次のレベルです。',
        plus: 'iak-s-moral', minus: 'iak-s-n', wait: 3600 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-iac': {
      facts: [['Infrastructure as Code (IaC)', 'サーバー、ネットワーク、権限をファイルに記述し、ツールで作成すること'], ['ClickOps', 'Web コンソールで手作業でインフラを作ること'], ['宣言的', '最終状態を記述し、手順はツールが考える'], ['Terraform / OpenTofu', 'HCL を使うマルチクラウドの IaC ツール。OpenTofu は、2023 年に Terraform がライセンスを変更した後に作られたオープンソースのフォーク'], ['AWS CDK, CloudFormation', 'AWS ネイティブの IaC。CDK のコードは CloudFormation テンプレートに変換される']],
      pitfalls: ['コードはあるのに、コンソールで「ちょっとした修正」を続け、コードと実物がずれていくこと。', 'IaC を、変更の唯一の方法ではなく一度きりのスクリプトとして扱うこと。', '環境ごとにフォルダーをコピーし、それぞれがばらばらになるのを放置すること。'],
      uses: ['同一の dev、ステージング、本番環境を作る。', '災害の後、同じコードからリージョン全体を作り直す。', 'アプリケーションのコードと同じように、インフラの変更をプルリクエストでレビューする。'],
      interview: [{ q: 'なぜコンソールではなく Infrastructure as Code を使うのですか？', a: '繰り返し作れる環境、変更前のコードレビュー、誰が何を変えたかの履歴、そして速い復旧のためです。探索にはコンソールで十分ですが、本番の変更はコードを通します。' }, { q: '宣言的と命令的の違いは？', a: '命令的なスクリプトは手順を並べます（「作成して、次に接続」）。宣言的なコードは結果を述べ（「これが存在する」）、ツールが実物と比べて手順を決めます。' }]
    },
    'hcl-graph': {
      facts: [['プロバイダー', '1 つの API と話すプラグイン（AWS、Azure、Google Cloud、GitHub など）'], ['リソースのアドレス', 'TYPE.NAME。例：aws_vpc.main'], ['参照', '別のリソースの属性を使うこと。例：aws_vpc.main.id。暗黙の依存関係が生まれる'], ['depends_on', '明示的な依存関係。Terraform から見えないつながりにだけ使う'], ['データソース', 'data ブロックは、管理はせずに既存のものを読み取る']],
      pitfalls: ['参照ではなく ID（"vpc-0a12"）をハードコードすること。順序の情報が失われ、新しいアカウントではコードが動きません。', '「念のため」あちこちに depends_on を足すこと。plan が遅くなり、本来の設計が見えなくなります。', '小さなサブネットを設計するとき、AWS が各サブネットで 5 個のアドレスを予約することを忘れること。'],
      uses: ['ネットワークの基盤：VPC、サブネット、ルート、セキュリティグループ。', '共有の値（AMI、既存の VPC）をデータソースで読む。', '順序の問題を調べるときに terraform graph で依存関係グラフを描く。'],
      interview: [{ q: 'Terraform は作成の順序をどう決めますか？', a: 'リソース間の参照から依存関係グラフを作り、独立したリソースは並行して作成し、削除は逆の順序で行います。' }, { q: 'depends_on が必要なのはどんなときですか？', a: '参照に現れない依存関係があるときだけです。たとえば、サービスが使い始める前に存在しなければならないポリシーです。参照を優先しましょう。' }]
    },
    'plan-apply': {
      facts: [['terraform init', 'プロバイダーとモジュールをダウンロードし、バックエンドを設定する'], ['terraform plan -out=FILE', 'plan を保存し、apply がその plan どおりに実行されるようにする'], ['-/+（置き換え）', '削除して作成。add 1 件と destroy 1 件として数える'], ['Forces replacement（置き換えの強制）', 'その場で変更できない属性を plan が示す'], ['.terraform.lock.hcl', 'プロバイダーのバージョンを固定するロックファイル。コミットする']],
      pitfalls: ['保存した plan なしで apply すること。plan し直すので、誰もレビューしていない変更が入るかもしれません。', '要約の行だけを読み、データベースの -/+ を見落とすこと。', 'ノート PC から本番に -auto-approve を使うこと。'],
      uses: ['レビューのためにプルリクエストに plan の出力を載せる。', '変更の証跡として plan ファイルを保存する。', 'terraform plan -destroy で削除の内容を事前に確認する。'],
      interview: [{ q: 'plan の「-/+」は何を意味し、なぜ重要ですか？', a: 'リソースを置き換える、つまり削除して作り直すという意味です。データベースのような状態を持つリソースでは、データ消失や停止につながるので、意図した判断が必要です。' }, { q: 'なぜ保存した plan ファイルを apply するのですか？', a: 'レビューの後にコードやクラウドが変わっても、実行されるのがレビューしたものそのものであることを保証するためです。' }]
    },
    'state-basics': {
      facts: [['terraform.tfstate', 'アドレスと実際の ID や属性を対応付ける JSON ファイル'], ['リフレッシュ', 'plan の前に実際のリソースの値を読むこと'], ['terraform state list / show', 'state の読み取り専用の表示'], ['terraform state mv / rm', '実際のリソースに触れずにアドレスを移動したり忘れたりする'], ['機密の値', 'マークした値は出力では隠れるが、state には保存される']],
      pitfalls: ['terraform.tfstate を Git にコミットすること。秘密情報が漏れ、チームメンバー同士で上書きし合います。', 'state の JSON を手で編集して壊すこと。', 'state を 1 台のノート PC にしか置かないこと。'],
      uses: ['共有 state のためのリモートバックエンド（S3、Azure Storage、GCS、HCP Terraform）。', '復旧のための state のバックアップとバージョン管理。', '環境ごと、コンポーネントごとに state を分ける。'],
      interview: [{ q: 'state を失うとどうなりますか？', a: 'Terraform は自分が作ったリソースを知らなくなり、plan はすべてをもう一度作ろうとします。state のバックアップから復旧するか、既存のリソースを再インポートします。' }, { q: 'なぜ state は機密なのですか？', a: 'リソースの属性が保存され、その中にはパスワード、鍵、接続文字列が平文で含まれることがあるからです。暗号化し、アクセスを制限します。' }]
    }
  });
})();
