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
      F('iak-w-e' + k + 'a', 'HTTPS 443', 'open') + F('iak-w-e' + k + 'b', 'SSH 22', 'closed') + F('iak-w-e' + k + 'c', 'Built in', W.MANUAL + ' min'), 'amber');
  };
  S.push(K.lesson({
    level: 'core', id: 'why-iac', title: 'Why Infrastructure as Code?', pillar: 'Basics', file: 'main.tf', lang: 'hcl',
    tag: 'Instead of clicking servers into being, you <b>write the end state down</b> in files, and a tool builds it the same way every time.',
    code: C1.code.src,
    ids: 'iak-w-who iak-w-e0 iak-w-e1 iak-w-e2 iak-w-code iak-w-pr iak-w-note iak-w-t1 iak-w-t2 iak-w-moral',
    html:
      chip('iak-w-who', 20, 0, 'Built by hand in the console', 'amber') +
      envCard(0, 20) + envCard(1, 280) + envCard(2, 540) +
      box('iak-w-code', 20, 196, 300, '<div class="hd">main.tf</div>' + K.code('resource "aws_security_group" "web"\n  ingress 443 from anywhere') + '<div class="iak-sub">One file, kept in Git</div>', 'blue') +
      box('iak-w-pr', 340, 196, 200, '<div class="hd">PR #12</div>' + F('iak-w-pr1', 'Diff', '+3 lines') + F('iak-w-pr2', 'Review', 'approved'), 'purple') +
      note('iak-w-note', 560, 196, 220, '', 'red') +
      chip('iak-w-t1', 20, 340, '', 'amber') + chip('iak-w-t2', 330, 340, '', 'green') +
      K.moral('iak-w-moral', 'Write it down once; let the tool build it the same way every time'),
    frames: [
      { line: L1('ClickOps', 'dev  ->'), say: 'Hoshi Mart builds its <b>dev</b> environment by clicking through the cloud console: ' + W.SETTINGS + ' settings, ' + W.MANUAL + ' minutes.',
        on: 'iak-w-who iak-w-e0', flash: 'iak-w-e0' },
      { line: L1('stg  ->', 'prod ->'), say: 'Then <b>stg</b> and <b>prod</b> the same way. Three environments cost ' + W_HAND + ' minutes of careful clicking.',
        plus: 'iak-w-e1 iak-w-e2 iak-w-t1', text: { 'iak-w-t1': 'By hand: ' + W.ENVS + ' × ' + W.MANUAL + ' = ' + W_HAND + ' min' }, flash: 'iak-w-t1' },
      { line: L1('stg  ->'), say: 'One click was missed: in stg, <b>SSH port 22 is open</b>. Three copies, one different, and nobody can say which is right.',
        plus: 'iak-w-note', text: { 'iak-w-e1bv': 'open!', 'iak-w-note': 'Three copies, one different. Which one is right? Nobody knows.' }, cls: { 'iak-w-e1b': 'iak-bad' }, flash: 'iak-w-e1b' },
      { line: L1('Infrastructure as Code', '}'), say: 'With <b>Infrastructure as Code</b>, the wanted end state is written once, in a file that lives in Git.',
        minus: 'iak-w-who', plus: 'iak-w-code', tone: { 'iak-w-note': 'blue' }, text: { 'iak-w-note': 'The file is the single source of truth.' }, flash: 'iak-w-code' },
      { line: L1('terraform apply'), say: 'The tool applies that file to each environment. All three come out <b>identical</b>, in ' + W.CODE + ' minutes each.',
        plus: 'iak-w-t2', tone: { 'iak-w-e0': 'green', 'iak-w-e1': 'green', 'iak-w-e2': 'green' }, cls: { 'iak-w-e1b': '' },
        text: { 'iak-w-e1bv': 'closed', 'iak-w-e0cv': W.CODE + ' min', 'iak-w-e1cv': W.CODE + ' min', 'iak-w-e2cv': W.CODE + ' min',
          'iak-w-t2': 'With code: ' + W.ENVS + ' × ' + W.CODE + ' = ' + W_AUTO + ' min' },
        fx: function (a) { [0, 1, 2].forEach(function (k) { a.send('iak-w-code', 'iak-w-e' + k, 'apply'); }); } },
      { line: L1('ingress {', '}'), say: 'A change is now a <b>pull request</b>: a small diff that a teammate reads and approves before anything happens.',
        plus: 'iak-w-pr', text: { 'iak-w-note': 'Every change is reviewed, logged and easy to undo.' }, flash: 'iak-w-pr' },
      { line: L1('same code'), say: 'If prod is lost, you do not rebuild from memory. Run the same code again and prod is back, <b>exactly as before</b>.',
        text: { 'iak-w-note': 'Lost an environment? Apply the same code again.' }, flash: 'iak-w-e2',
        fx: function (a) { if (a.instant) return; a.add('iak-w-e2', 'iak-dim'); a.later(900, function () { a.rm('iak-w-e2', 'iak-dim'); }); } },
      { line: L1('resource "aws_security_group"'), say: 'This style is <b>declarative</b>: you describe <b>what</b> should exist, and the tool works out <b>how</b> and in what order.',
        text: { 'iak-w-note': 'Declarative: say <b>what</b>, not <b>how</b>.' }, tone: { 'iak-w-note': 'purple' } },
      { line: L1('# same code'), say: 'Faster, repeatable, reviewed and recoverable: that is why teams keep their infrastructure in code.',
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
    level: 'core', id: 'hcl-graph', title: 'Resources and the Dependency Graph', pillar: 'HCL', file: 'network.tf', lang: 'hcl',
    tag: 'Each <b>resource block</b> declares one thing. When one block <b>references</b> another, Terraform learns the order to build them in.',
    code: C2.code.src,
    ids: 'iak-g-prov iak-g-vpc iak-g-sub iak-g-sg iak-g-ec2 iak-g-w1 iak-g-w2 iak-g-w3 iak-g-w4 iak-g-anat iak-g-c0 iak-g-c1 iak-g-c2 iak-g-c3 iak-g-moral',
    html:
      K.svg(K.wire('iak-g-w1', 'M 240 190 L 300 125') + K.wire('iak-g-w2', 'M 240 195 L 300 305') +
        K.wire('iak-g-w3', 'M 500 125 L 560 185') + K.wire('iak-g-w4', 'M 500 305 L 560 200')) +
      chip('iak-g-prov', 20, 8, 'provider aws · ap-northeast-1 (Tokyo)', 'purple') +
      node('iak-g-vpc', 40, 150, C2.code.vpc, '10.0.0.0/16', 'blue') +
      node('iak-g-sub', 300, 86, C2.code.sub, '10.0.1.0/24', 'blue') +
      node('iak-g-sg', 300, 266, C2.code.sg, 'Firewall rules', 'blue') +
      node('iak-g-ec2', 560, 150, C2.code.ec2, 't3.micro', 'blue') +
      note('iak-g-anat', 20, 286, 260, K.code(C2.code.anat), 'purple') +
      chip('iak-g-c0', 40, 244, 'Wave 1', 'green') + chip('iak-g-c1', 300, 176, 'Wave 2', 'green') +
      chip('iak-g-c2', 300, 356, 'Wave 2', 'green') + chip('iak-g-c3', 560, 244, 'Wave 3', 'green') +
      K.moral('iak-g-moral', 'References draw the graph; the graph sets the order'),
    frames: [
      { line: L2('provider "aws"', '}'), say: 'The <b>provider</b> block says which cloud API to talk to and where: AWS, in the Tokyo region.', on: 'iak-g-prov', flash: 'iak-g-prov' },
      { line: L2('resource "aws_vpc"'), say: 'A <b>resource</b> block has a <b>type</b> and a local <b>name</b>. Together they make its address: <code>aws_vpc.main</code>.',
        plus: 'iak-g-vpc iak-g-anat', flash: 'iak-g-vpc' },
      { line: L2('cidr_block = "10.0.0.0/16"'), say: 'Inside are <b>arguments</b>. A /16 network holds ' + fmt(VPC_IPS) + ' addresses.',
        minus: 'iak-g-anat', text: { 'iak-g-vpcs': '10.0.0.0/16 · ' + fmt(VPC_IPS) + ' IPs' }, flash: 'iak-g-vpc' },
      { line: L2('resource "aws_subnet"', 'cidr_block = "10.0.1.0/24"'), say: 'The subnet uses <code>aws_vpc.main.id</code>. That <b>reference</b> means: the VPC must exist first. A /24 has ' + SUB_IPS + ' addresses; AWS keeps ' + CIDR.reserved + ', so ' + SUB_USE + ' are usable.',
        plus: 'iak-g-sub iak-g-w1', text: { 'iak-g-subs': '10.0.1.0/24 · ' + SUB_USE + ' usable' }, flash: 'iak-g-sub', wait: 4200 },
      { line: L2('resource "aws_security_group"', 'vpc_id = aws_vpc.main.id'), say: 'The security group also points at the VPC: a second arrow out of the same node.',
        plus: 'iak-g-sg iak-g-w2', flash: 'iak-g-sg' },
      { line: L2('resource "aws_instance"', '}'), say: 'The server needs both the subnet and the security group, so it has <b>two</b> incoming arrows.',
        plus: 'iak-g-ec2 iak-g-w3 iak-g-w4', flash: 'iak-g-ec2' },
      { line: L2('vpc_id     = aws_vpc.main.id'), say: 'From these arrows Terraform builds a <b>dependency graph</b> and creates in waves: VPC, then subnet and security group <b>in parallel</b>, then the server.',
        plus: 'iak-g-c0 iak-g-c1 iak-g-c2 iak-g-c3', text: { 'iak-g-c0': 'Wave 1', 'iak-g-c1': 'Wave 2', 'iak-g-c2': 'Wave 2', 'iak-g-c3': 'Wave 3' },
        cls: { 'iak-g-w1': 'iak-wok', 'iak-g-w2': 'iak-wok', 'iak-g-w3': 'iak-wok', 'iak-g-w4': 'iak-wok' }, wait: 4200 },
      { line: L2('resource "aws_instance"'), say: '<b>Destroy</b> runs the graph in reverse: the server goes first, the VPC last.',
        text: { 'iak-g-c0': 'Destroy 3', 'iak-g-c1': 'Destroy 2', 'iak-g-c2': 'Destroy 2', 'iak-g-c3': 'Destroy 1' },
        tone: { 'iak-g-c0': 'red', 'iak-g-c1': 'red', 'iak-g-c2': 'red', 'iak-g-c3': 'red' },
        cls: { 'iak-g-w1': 'iak-wbad', 'iak-g-w2': 'iak-wbad', 'iak-g-w3': 'iak-wbad', 'iak-g-w4': 'iak-wbad' } },
      { line: L2('subnet_id', 'vpc_security_group_ids'), say: 'The order of blocks in the file does not matter. <b>References</b> decide the order, so write them instead of hard-coding IDs.',
        plus: 'iak-g-moral', text: { 'iak-g-c0': 'Wave 1', 'iak-g-c1': 'Wave 2', 'iak-g-c2': 'Wave 2', 'iak-g-c3': 'Wave 3' },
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
    level: 'core', id: 'plan-apply', title: 'Plan, Then Apply', pillar: 'Workflow', file: 'terminal', lang: 'shell',
    tag: '<code>plan</code> shows exactly what would change, <b>without changing anything</b>. <code>apply</code> carries out the plan you read.',
    code: C3.code.src,
    ids: 'iak-p-c0 iak-p-c1 iak-p-c2 iak-p-c3 iak-p-c4 iak-p-prov iak-p-t iak-p-g iak-p-n iak-p-sum iak-p-moral',
    html:
      chip('iak-p-c0', 20, 14, 'init', 'gray') + chip('iak-p-c1', 100, 14, 'fmt', 'gray') + chip('iak-p-c2', 170, 14, 'validate', 'gray') +
      chip('iak-p-c3', 280, 14, 'plan', 'gray') + chip('iak-p-c4', 360, 14, 'apply', 'gray') +
      box('iak-p-prov', 560, 6, 220, '<div class="iak-hd">hashicorp/aws</div><div class="iak-sub">Provider plugin downloaded</div>', 'purple') +
      K.term('iak-p-t', 20, 76, 500, 6) +
      box('iak-p-g', 540, 96, 240, '<div class="hd">Symbols</div>' + lg(0, '+', 'create') + lg(1, '~', 'update in place') + lg(2, '-/+', 'replace') + lg(3, '-', 'destroy'), 'gray') +
      note('iak-p-n', 20, 262, 500, '', 'red') +
      box('iak-p-sum', 540, 290, 240, F('iak-p-s0', 'add', String(cnt3.add)) + F('iak-p-s1', 'change', String(cnt3.change)) + F('iak-p-s2', 'destroy', String(cnt3.destroy)), 'blue') +
      K.moral('iak-p-moral', 'Read every plan; apply only the plan you read'),
    frames: [
      { line: L3('terraform init'), say: '<code>terraform init</code> downloads the <b>provider plugins</b> the code needs and connects to where state is kept.',
        on: 'iak-p-c0 iak-p-c1 iak-p-c2 iak-p-c3 iak-p-c4 iak-p-prov', tone: { 'iak-p-c0': 'green' }, flash: 'iak-p-prov' },
      { line: L3('fmt -check', 'validate'), say: '<code>fmt</code> and <code>validate</code> check style, syntax and types. They never call the cloud, so they are cheap and safe.',
        tone: { 'iak-p-c1': 'green', 'iak-p-c2': 'green' }, flash: 'iak-p-c1 iak-p-c2' },
      { line: L3('plan -out', 'will be destroyed'), say: '<code>plan</code> compares the code with the state and the real cloud, and lists every difference. <b>Nothing changes yet.</b>',
        plus: 'iak-p-t iak-p-g', tone: { 'iak-p-c3': 'blue' }, text: T3, flash: 'iak-p-t' },
      { line: L3('+ aws_s3_bucket'), say: '<b>+</b> means create: the logs bucket is in the code but does not exist yet.',
        cls: { 'iak-p-g0': 'iak-hot', 'iak-p-t0': 'iak-hot' } },
      { line: L3('~ aws_instance'), say: '<b>~</b> means update in place: the server keeps running, and one setting changes.',
        cls: { 'iak-p-g0': '', 'iak-p-t0': '', 'iak-p-g1': 'iak-hot', 'iak-p-t1': 'iak-hot' } },
      { line: L3('-/+ aws_db'), say: '<b>-/+</b> means replace: some settings cannot change in place, so the old database is <b>destroyed</b> and a new, empty one is created.',
        plus: 'iak-p-n', cls: { 'iak-p-g1': '', 'iak-p-t1': '', 'iak-p-g2': 'iak-bad', 'iak-p-t2': 'iak-bad' },
        text: { 'iak-p-n': 'Replace on a database = <b>data loss</b> unless you planned for it. This is the line to look for.' }, wait: 4200 },
      { line: L3('- aws_eip'), say: '<b>-</b> means destroy: the old IP address is no longer in the code, so it will be released.',
        minus: 'iak-p-n', cls: { 'iak-p-g2': '', 'iak-p-t2': '', 'iak-p-g3': 'iak-hot', 'iak-p-t3': 'iak-hot' } },
      { line: L3('Plan: '), say: 'The summary counts a replace twice: once as <b>add</b>, once as <b>destroy</b>. So 1 create + 1 replace gives ' + cnt3.add + ' to add.',
        plus: 'iak-p-sum iak-p-n', tone: { 'iak-p-n': 'blue' }, cls: { 'iak-p-g3': '', 'iak-p-t3': '' },
        text: { 'iak-p-n': '+1 create, ~1 update, -/+1 replace, -1 destroy → ' + cnt3.add + ' add, ' + cnt3.change + ' change, ' + cnt3.destroy + ' destroy' }, flash: 'iak-p-sum', wait: 4200 },
      { line: L3('apply tfplan', 'Apply complete'), say: '<code>apply tfplan</code> runs the <b>saved plan</b>: exactly what you reviewed, nothing that appeared since.',
        minus: 'iak-p-n', tone: { 'iak-p-c3': 'green', 'iak-p-c4': 'green' },
        text: { 'iak-p-th': C3.code.ahead, 'iak-p-t5': '<span class="iak-okc">' + C3.code.done + '</span>' }, flash: 'iak-p-t5' },
      { line: L3('plan -out'), say: 'Plan is your safety net. A plan nobody reads protects nothing.', plus: 'iak-p-moral', wait: 3600 }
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
    level: 'core', id: 'state-basics', title: "State: Terraform's Memory", pillar: 'State', file: 'terraform.tfstate', lang: 'hcl',
    tag: 'The <b>state file</b> links each address in your code to a real resource ID. Without it, Terraform does not know what it already built.',
    code: C4.code.src,
    ids: 'iak-s-l0 iak-s-l1 iak-s-l2 iak-s-c0 iak-s-c1 iak-s-s0 iak-s-s1 iak-s-r0 iak-s-r1 iak-s-w0 iak-s-w1 iak-s-w2 iak-s-w3 iak-s-t iak-s-n iak-s-moral',
    html:
      K.svg(K.wire('iak-s-w0', 'M 240 100 L 286 100') + K.wire('iak-s-w1', 'M 240 164 L 286 164') +
        K.wire('iak-s-w2', 'M 520 100 L 556 100') + K.wire('iak-s-w3', 'M 520 164 L 556 164')) +
      K.lab('iak-s-l0', 20, 44, 'Code') + K.lab('iak-s-l1', 290, 44, 'State') + K.lab('iak-s-l2', 560, 44, 'Real cloud') +
      box('iak-s-c0', 20, 76, 220, '<div class="iak-hd">' + C4.code.a0 + '</div>', 'purple') +
      box('iak-s-c1', 20, 140, 220, '<div class="iak-hd">' + C4.code.a1 + '</div>', 'purple') +
      box('iak-s-s0', 290, 76, 230, '<div class="iak-hd">' + C4.code.m0 + '</div>', 'amber') +
      box('iak-s-s1', 290, 140, 230, '<div class="iak-hd">' + C4.code.m1 + '</div>', 'amber') +
      K.res('iak-s-r0', 560, 76, 220, 'VPC', C4.code.i0, 'blue') +
      K.res('iak-s-r1', 560, 140, 220, 'EC2 instance', C4.code.i1, 'blue') +
      K.term('iak-s-t', 20, 222, 500, 1) +
      note('iak-s-n', 540, 222, 240, '', 'red') +
      K.moral('iak-s-moral', 'State links code to real resources: protect it like a database'),
    frames: [
      { line: L4('aws_vpc', 'aws_instance'), say: 'Three worlds: the <b>code</b> you write, the <b>real cloud</b>, and between them the <b>state</b> that remembers which is which.',
        on: 'iak-s-l0 iak-s-l1 iak-s-l2 iak-s-c0 iak-s-c1 iak-s-r0 iak-s-r1' },
      { line: L4('"type": "aws_vpc"', '"id": "' + R4[0][1]), say: 'After an apply, state records that <code>aws_vpc.main</code> is the real VPC <b>' + R4[0][1] + '</b>.',
        plus: 'iak-s-s0 iak-s-w0 iak-s-w2', flash: 'iak-s-s0' },
      { line: L4('"type": "aws_instance"', '"id": "' + R4[1][1]), say: 'And that <code>aws_instance.web</code> is <b>' + R4[1][1] + '</b>. Each address maps to exactly one real object.',
        plus: 'iak-s-s1 iak-s-w1 iak-s-w3', flash: 'iak-s-s1' },
      { line: L4('$ terraform plan', 'No changes'), say: 'On every plan, Terraform <b>refreshes</b> state from the cloud and diffs it with the code. Everything matches: <b>no changes</b>.',
        plus: 'iak-s-t', text: { 'iak-s-th': C4.code.head, 'iak-s-t0': '<span class="iak-okc">' + C4.code.ok + '</span>' },
        cls: { 'iak-s-w0': 'iak-wok', 'iak-s-w1': 'iak-wok', 'iak-s-w2': 'iak-wok', 'iak-s-w3': 'iak-wok' } },
      { line: L4('state list', 'state show'), say: '<code>terraform state list</code> and <code>state show</code> let you look inside safely. Never edit the file by hand.',
        plus: 'iak-s-n', tone: { 'iak-s-n': 'blue' }, text: { 'iak-s-n': 'Look with <code>state list</code> and <code>state show</code>; change with commands, not a text editor.' } },
      { line: L4('# terraform.tfstate'), say: 'Now the state file is <b>lost</b> (a laptop wiped). The cloud still has both resources, but Terraform has forgotten them.',
        minus: 'iak-s-s0 iak-s-s1 iak-s-w0 iak-s-w1 iak-s-w2 iak-s-w3 iak-s-t', tone: { 'iak-s-n': 'red', 'iak-s-l1': '' },
        text: { 'iak-s-n': 'State file: <b>gone</b>. The real VPC and server are still running.' }, flash: 'iak-s-r0 iak-s-r1' },
      { line: L4('$ terraform plan'), say: 'The next plan wants to create <b>2 new</b> resources: duplicates, name clashes and a double bill.',
        plus: 'iak-s-t', text: { 'iak-s-th': C4.code.head, 'iak-s-t0': '<span class="iak-badc">' + C4.code.add + '</span>',
          'iak-s-n': 'Terraform thinks nothing exists, so it would build <b>everything again</b>.' }, flash: 'iak-s-t' },
      { line: L4('never edit by hand'), say: 'State can also hold <b>secrets in plain text</b>, such as a database password. Treat it as sensitive data.',
        plus: 'iak-s-s0 iak-s-s1 iak-s-w0 iak-s-w1 iak-s-w2 iak-s-w3', minus: 'iak-s-t', tone: { 'iak-s-n': 'amber' },
        text: { 'iak-s-n': K.code(C4.code.pw) + 'Encrypt it, limit who can read it, never commit it to Git.' } },
      { line: L4('# terraform.tfstate'), say: 'So teams keep state <b>remote</b>, encrypted, versioned and locked. That is the next level.',
        plus: 'iak-s-moral', minus: 'iak-s-n', wait: 3600 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-iac': {
      facts: [['Infrastructure as Code (IaC)', 'Servers, networks and permissions described in files and created by a tool'], ['ClickOps', 'Building infrastructure by hand in a web console'], ['Declarative', 'You describe the end state; the tool works out the steps'], ['Terraform / OpenTofu', 'Multi-cloud IaC tools using HCL; OpenTofu is the open-source fork made after Terraform changed its licence in 2023'], ['AWS CDK, CloudFormation', 'AWS-native IaC: CDK code is turned into CloudFormation templates']],
      pitfalls: ['Keeping the code but still making "quick fixes" in the console, so code and reality drift apart.', 'Treating IaC as a one-time script instead of the only way changes happen.', 'Copying one environment folder per environment and letting them diverge.'],
      uses: ['Creating identical dev, staging and production environments.', 'Rebuilding a whole region after a disaster from the same code.', 'Reviewing infrastructure changes in pull requests, like application code.'],
      interview: [{ q: 'Why use Infrastructure as Code instead of the console?', a: 'Repeatable environments, code review before changes, a history of who changed what, and fast recovery. The console is fine for exploring; production changes go through code.' }, { q: 'Declarative versus imperative?', a: 'Imperative scripts list steps ("create, then attach"). Declarative code states the result ("this exists"), and the tool compares it with reality to decide the steps.' }]
    },
    'hcl-graph': {
      facts: [['Provider', 'Plugin that talks to one API (AWS, Azure, Google Cloud, GitHub, …)'], ['Resource address', 'TYPE.NAME, for example aws_vpc.main'], ['Reference', 'Using another resource\'s attribute, e.g. aws_vpc.main.id; it creates an implicit dependency'], ['depends_on', 'An explicit dependency, only for links Terraform cannot see'], ['Data source', 'A data block reads something that already exists, without managing it']],
      pitfalls: ['Hard-coding an ID ("vpc-0a12") instead of a reference: the order is lost and the code breaks in a new account.', 'Adding depends_on everywhere "to be safe": it slows plans and hides the real design.', 'Forgetting that AWS reserves 5 addresses in every subnet when sizing small subnets.'],
      uses: ['Network foundations: VPC, subnets, routes, security groups.', 'Reading shared values (an AMI, an existing VPC) with data sources.', 'terraform graph to draw the dependency graph when debugging order problems.'],
      interview: [{ q: 'How does Terraform decide creation order?', a: 'It builds a dependency graph from references between resources, creates independent resources in parallel, and destroys in reverse order.' }, { q: 'When do you need depends_on?', a: 'Only when a dependency is not visible in references, for example a policy that must exist before a service starts using it. Prefer references.' }]
    },
    'plan-apply': {
      facts: [['terraform init', 'Downloads providers and modules, configures the backend'], ['terraform plan -out=FILE', 'Saves a plan so apply runs exactly that plan'], ['-/+ (replace)', 'Destroy and create; counted as one add and one destroy'], ['Forces replacement', 'Plan marks the attribute that cannot change in place'], ['.terraform.lock.hcl', 'Lock file pinning provider versions; commit it']],
      pitfalls: ['Running apply without a saved plan, so it re-plans and may include changes nobody reviewed.', 'Reading only the summary line and missing a -/+ on a database.', 'Using -auto-approve on production from a laptop.'],
      uses: ['Posting plan output in pull requests for review.', 'Saving the plan file as change evidence.', 'Using terraform plan -destroy to preview a teardown.'],
      interview: [{ q: 'What does "-/+" mean in a plan and why does it matter?', a: 'The resource must be replaced: destroyed and created again. For stateful resources such as databases this can mean data loss or downtime, so it needs a deliberate decision.' }, { q: 'Why apply a saved plan file?', a: 'It guarantees that what runs is exactly what was reviewed, even if code or the cloud changed after the review.' }]
    },
    'state-basics': {
      facts: [['terraform.tfstate', 'JSON file mapping addresses to real IDs and attributes'], ['Refresh', 'Reading real resource values before planning'], ['terraform state list / show', 'Read-only views of state'], ['terraform state mv / rm', 'Move or forget an address without touching the real resource'], ['Sensitive values', 'Marked values are hidden in output but still stored in state']],
      pitfalls: ['Committing terraform.tfstate to Git: secrets leak and team members overwrite each other.', 'Editing state JSON by hand and corrupting it.', 'Keeping state only on one laptop.'],
      uses: ['Remote backends (S3, Azure Storage, GCS, HCP Terraform) for shared state.', 'Backing up and versioning state for recovery.', 'Splitting state per environment and per component.'],
      interview: [{ q: 'What happens if state is lost?', a: 'Terraform no longer knows the resources it created. A plan proposes creating everything again. You recover from a state backup or re-import the existing resources.' }, { q: 'Why is state sensitive?', a: 'It stores resource attributes, which can include passwords, keys and connection strings in plain text. Encrypt it and restrict access.' }]
    }
  });
})();
