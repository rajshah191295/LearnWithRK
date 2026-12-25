/* Infrastructure as Code track: Intermediate lessons (level 'mid'). Uses the stage kit window.IAK from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`, found by text with K.finder.
 * Every frame paints its full end state (K.lesson), so a jump lands on the same picture as playback.
 * Every class and id starts with iak- (CSS: core.css, intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.IAK, box = K.box, chip = K.chip, note = K.note, pl = K.pl, F = K.field;
  var S = [];

  /* ======================= 1. Remote state and locking ======================= */
  var V = { start: 41 };
  V.aoi = V.start + 1; V.ben = V.aoi + 1;
  if (V.aoi !== 42 || V.ben !== 43) throw new Error('remote-state: data drifted');
  var C1 = { code: { src: [
    'terraform {',
    '  backend "s3" {',
    '    bucket       = "hoshi-tfstate-prod"',
    '    key          = "network/terraform.tfstate"',
    '    region       = "ap-northeast-1"',
    '    encrypt      = true',
    '    use_lockfile = true   # lock file in S3 (Terraform 1.11+)',
    '  }',
    '}',
    '# state bucket: versioning on, public access blocked',
    '',
    '$ terraform init -migrate-state',
    '',
    '# Aoi: terraform apply   -> lock acquired',
    '# Ben: terraform apply',
    '#   Error acquiring the state lock',
    '#   Lock Info: Who: aoi@laptop  Operation: OperationTypeApply',
    '# Aoi done -> lock released; Ben plans again on fresh state',
    '',
    '# stuck lock after a crash (check nobody is running first!):',
    '$ terraform force-unlock <LOCK_ID>'
  ].join('\n'), err: 'Error acquiring the state lock', who: 'Who: aoi@laptop', bucket: 'hoshi-tfstate-prod',
    key: 'network/terraform.tfstate', fu: '$ terraform force-unlock <LOCK_ID>' } };
  var L1 = K.finder(C1.code.src);
  var lap = function (id, y, who, tone) {
    return box(id, 20, y, 230, '<div class="hd">' + who + '</div>' + F(id + 'a', 'Local state', 'v1') + F(id + 'b', 'Run', 'idle'), tone);
  };
  S.push(K.lesson({
    level: 'mid', id: 'remote-state', title: 'Remote State and Locking', pillar: 'State', file: 'backend.tf', lang: 'hcl',
    tag: 'A team keeps one <b>remote state</b> in a shared, encrypted, versioned bucket, and a <b>lock</b> stops two applies from running at once.',
    code: C1.code.src,
    ids: 'iak-r-aoi iak-r-ben iak-r-bk iak-r-w0 iak-r-w1 iak-r-lock iak-r-err iak-r-n iak-r-moral',
    html:
      K.svg(K.wire('iak-r-w0', 'M 250 110 L 470 160') + K.wire('iak-r-w1', 'M 250 290 L 470 220')) +
      lap('iak-r-aoi', 40, 'Aoi · laptop', 'purple') + lap('iak-r-ben', 230, 'Ben · laptop', 'purple') +
      box('iak-r-bk', 474, 110, 300, '<div class="iak-hd">s3://' + C1.code.bucket + '</div><div class="iak-sub">' + C1.code.key + '</div>' +
        F('iak-r-bk1', 'State version', 'v' + V.start) + F('iak-r-bk2', 'Encrypted', 'yes') + F('iak-r-bk3', 'Versioning', 'on'), 'blue') +
      chip('iak-r-lock', 560, 62, '', 'amber') +
      note('iak-r-err', 270, 330, 500, '', 'red') +
      note('iak-r-n', 270, 20, 270, '', 'red') +
      K.moral('iak-r-moral', 'One shared state, locked while it changes'),
    frames: [
      { line: L1('# Aoi'), say: 'Aoi and Ben each keep state on their <b>own laptop</b>. Each file tells a different story about the same cloud.',
        on: 'iak-r-aoi iak-r-ben iak-r-n', text: { 'iak-r-bena': 'v1 (old)', 'iak-r-n': 'Two state files, two truths' }, cls: { 'iak-r-aoia': 'iak-bad', 'iak-r-bena': 'iak-bad' } },
      { line: L1('backend "s3"', '}'), say: 'A <b>backend</b> block moves state to one shared place: here an S3 bucket in Tokyo, with a key per component.',
        minus: 'iak-r-n', plus: 'iak-r-bk iak-r-w0 iak-r-w1', cls: { 'iak-r-aoia': '', 'iak-r-bena': '' },
        text: { 'iak-r-aoia': 'remote', 'iak-r-bena': 'remote' }, flash: 'iak-r-bk' },
      { line: L1('terraform init -migrate-state'), say: '<code>terraform init -migrate-state</code> copies the local state into the bucket. From now on, everyone reads and writes the same file.',
        cls: { 'iak-r-w0': 'iak-wblue', 'iak-r-w1': 'iak-wblue' }, fx: function (a) { a.send('iak-r-aoi', 'iak-r-bk', 'state'); } },
      { line: L1('encrypt', 'versioning on'), say: 'The bucket is <b>encrypted</b>, <b>versioned</b> and closed to the public, because state can hold secrets and is precious.',
        cls: { 'iak-r-bk2': 'iak-ok', 'iak-r-bk3': 'iak-ok' } },
      { line: L1('# Aoi: terraform apply'), say: 'Aoi runs apply. Terraform first takes the <b>lock</b> on this state, so nobody else can write to it.',
        plus: 'iak-r-lock', text: { 'iak-r-lock': 'LOCKED · aoi@laptop', 'iak-r-aoib': 'applying' }, cls: { 'iak-r-bk2': '', 'iak-r-bk3': '', 'iak-r-w0': 'iak-wok', 'iak-r-aoib': 'iak-hot' }, flash: 'iak-r-lock' },
      { line: L1('# Ben: terraform apply', 'Lock Info'), say: 'Ben runs apply at the same moment. He gets <b>Error acquiring the state lock</b>, with who holds it. Without a lock, the two runs could corrupt state.',
        plus: 'iak-r-err', text: { 'iak-r-benb': 'blocked', 'iak-r-err': K.code(C1.code.err + '\n' + C1.code.who) },
        cls: { 'iak-r-w1': 'iak-wbad', 'iak-r-benb': 'iak-bad' }, flash: 'iak-r-err', wait: 4200 },
      { line: L1('# Aoi done'), say: 'Aoi finishes. State becomes <b>v' + V.aoi + '</b> and the lock is released.',
        minus: 'iak-r-lock iak-r-err', text: { 'iak-r-bk1v': 'v' + V.aoi, 'iak-r-aoib': 'done', 'iak-r-benb': 'idle' },
        cls: { 'iak-r-w1': 'iak-wblue', 'iak-r-aoib': 'iak-ok', 'iak-r-benb': '' }, flash: 'iak-r-bk1' },
      { line: L1('Ben plans again'), say: 'Ben plans again on the <b>fresh</b> state, so his plan already includes Aoi\'s change. Then he applies: state <b>v' + V.ben + '</b>.',
        plus: 'iak-r-lock', text: { 'iak-r-lock': 'LOCKED · ben@laptop', 'iak-r-benb': 'applying', 'iak-r-aoib': 'idle', 'iak-r-bk1v': 'v' + V.ben },
        cls: { 'iak-r-aoib': '', 'iak-r-benb': 'iak-hot', 'iak-r-w0': 'iak-wblue', 'iak-r-w1': 'iak-wok' } },
      { line: L1('stuck lock', 'force-unlock'), say: 'If a run crashes, the lock can stay behind. <code>force-unlock</code> removes it, but only after you are <b>sure</b> nobody is still running.',
        minus: 'iak-r-lock', plus: 'iak-r-err', tone: { 'iak-r-err': 'amber' }, text: { 'iak-r-benb': 'done', 'iak-r-err': K.code(C1.code.fu) + 'Check first: is a run still going?' },
        cls: { 'iak-r-benb': 'iak-ok', 'iak-r-w1': 'iak-wblue' } },
      { line: L1('backend "s3"'), say: 'Versioning also lets you roll back to an older state if a file is ever damaged.', minus: 'iak-r-err', plus: 'iak-r-moral', wait: 3600 }
    ]
  }));

  /* ======================= 2. Variables, locals and outputs ======================= */
  var ENV = [['dev', 1, 't3.micro'], ['stg', 2, 't3.small'], ['prod', 4, 't3.medium']];
  var MAX = 6, BAD = 9;
  var TOTAL = ENV.reduce(function (t, e) { return t + e[1]; }, 0);
  if (TOTAL !== 7 || BAD <= MAX) throw new Error('variables-envs: data drifted');
  var C2 = { code: { src: [
    'variable "env" { type = string }',
    'variable "instance_type" { type = string }',
    'variable "instance_count" {',
    '  type    = number',
    '  default = 1',
    '  validation {',
    '    condition     = var.instance_count <= ' + MAX,
    '    error_message = "At most ' + MAX + ' web servers."',
    '  }',
    '}',
    '',
    'locals {',
    '  name = "hoshi-${var.env}"',
    '  tags = { Env = var.env, Owner = "platform" }',
    '}',
    '',
    'resource "aws_instance" "web" {',
    '  count         = var.instance_count',
    '  instance_type = var.instance_type',
    '  tags = merge(local.tags,',
    '    { Name = "${local.name}-web-${count.index}" })',
    '}',
    '',
    'output "web_ids" { value = aws_instance.web[*].id }',
    '',
    '# dev.tfvars:  env = "dev"  instance_count = 1  instance_type = "t3.micro"',
    '# stg.tfvars:  env = "stg"  instance_count = 2  instance_type = "t3.small"',
    '# prod.tfvars: env = "prod" instance_count = 4  instance_type = "t3.medium"',
    '$ terraform plan -var-file=prod.tfvars',
    '$ terraform plan -var-file=prod.tfvars -var instance_count=' + BAD
  ].join('\n'), err: 'Error: Invalid value for variable\n  At most ' + MAX + ' web servers.', name: 'hoshi-prod-web-0',
    out: 'web_ids = ["i-01..", "i-02..", "i-03..", "i-04.."]' } };
  var L2 = K.finder(C2.code.src);
  var envBox = function (k) {
    var e = ENV[k], sq = '';
    for (var i = 0; i < 4; i++) sq += '<span class="iak-vm' + (i < e[1] ? '' : ' iak-vm-off') + '" id="iak-v-e' + k + 's' + i + '"></span>';
    return box('iak-v-e' + k, 548, 44 + k * 104, 212, '<div class="hd">' + e[0] + '</div><div class="iak-vms">' + sq + '</div><div class="iak-sub">' + e[1] + ' × ' + e[2] + '</div>', 'green');
  };
  S.push(K.lesson({
    level: 'mid', id: 'variables-envs', title: 'Variables, Locals and Outputs', pillar: 'HCL', file: 'main.tf', lang: 'hcl',
    tag: 'One set of code, many environments: <b>variables</b> are the inputs, <b>locals</b> name repeated values, <b>outputs</b> hand results on.',
    code: C2.code.src,
    ids: 'iak-v-code iak-v-f0 iak-v-f1 iak-v-f2 iak-v-e0 iak-v-e1 iak-v-e2 iak-v-w0 iak-v-w1 iak-v-w2 iak-v-loc iak-v-err iak-v-out iak-v-tot iak-v-moral',
    html:
      K.svg(K.wire('iak-v-w0', 'M 500 120 L 544 84') + K.wire('iak-v-w1', 'M 500 160 L 544 186') + K.wire('iak-v-w2', 'M 500 200 L 544 290')) +
      chip('iak-v-f0', 20, 60, 'dev.tfvars', 'gray') + chip('iak-v-f1', 20, 150, 'stg.tfvars', 'gray') + chip('iak-v-f2', 20, 240, 'prod.tfvars', 'gray') +
      box('iak-v-code', 200, 80, 300, '<div class="hd">main.tf · one code base</div>' + F('iak-v-c0', 'var.env', '?') + F('iak-v-c1', 'var.instance_count', '?') + F('iak-v-c2', 'var.instance_type', '?'), 'blue') +
      envBox(0) + envBox(1) + envBox(2) +
      note('iak-v-loc', 200, 254, 300, '', 'purple') +
      note('iak-v-err', 20, 330, 480, '', 'red') +
      note('iak-v-out', 20, 330, 480, '', 'blue') +
      chip('iak-v-tot', 548, 360, 'Total: ' + TOTAL + ' servers', 'blue') +
      K.moral('iak-v-moral', 'Same code, different inputs: environments that differ only where you say'),
    frames: [
      { line: L2('variable "env"', '}'), say: '<b>Variables</b> are the inputs of your code. Each has a type; <code>instance_count</code> also has a default of 1.',
        on: 'iak-v-code', flash: 'iak-v-code' },
      { line: L2('validation {', 'error_message'), say: 'A <b>validation</b> rule rejects bad input before anything is planned: never more than ' + MAX + ' web servers.',
        plus: 'iak-v-loc', text: { 'iak-v-loc': 'Rule: instance_count ≤ ' + MAX }, flash: 'iak-v-loc' },
      { line: L2('# dev.tfvars'), say: 'A <b>.tfvars</b> file holds the values for one environment. With dev.tfvars you get 1 small server.',
        minus: 'iak-v-loc', plus: 'iak-v-f0 iak-v-w0 iak-v-e0', tone: { 'iak-v-f0': 'green' },
        text: { 'iak-v-c0v': ENV[0][0], 'iak-v-c1v': String(ENV[0][1]), 'iak-v-c2v': ENV[0][2] }, flash: 'iak-v-e0' },
      { line: L2('# stg.tfvars'), say: 'The <b>same code</b> with stg.tfvars gives 2 servers of a bigger size.',
        plus: 'iak-v-f1 iak-v-w1 iak-v-e1', tone: { 'iak-v-f0': 'gray', 'iak-v-f1': 'green' },
        text: { 'iak-v-c0v': ENV[1][0], 'iak-v-c1v': String(ENV[1][1]), 'iak-v-c2v': ENV[1][2] }, flash: 'iak-v-e1' },
      { line: L2('# prod.tfvars', 'plan -var-file=prod.tfvars'), say: 'And prod.tfvars gives 4. Environments differ <b>only</b> where the variables say, so total is ' + TOTAL + ' servers.',
        plus: 'iak-v-f2 iak-v-w2 iak-v-e2 iak-v-tot', tone: { 'iak-v-f1': 'gray', 'iak-v-f2': 'green' },
        text: { 'iak-v-c0v': ENV[2][0], 'iak-v-c1v': String(ENV[2][1]), 'iak-v-c2v': ENV[2][2] }, flash: 'iak-v-e2' },
      { line: L2('locals {', '}'), say: '<b>Locals</b> name a value once and reuse it: the name prefix and the common tags for cost reports.',
        plus: 'iak-v-loc', text: { 'iak-v-loc': 'local.name = "hoshi-prod"<br>local.tags = { Env, Owner }' } },
      { line: L2('tags = merge', 'Name = '), say: '<code>count.index</code> numbers each copy, so the first prod server is tagged <b>' + C2.code.name + '</b>.',
        text: { 'iak-v-loc': 'Name tag → <b>' + C2.code.name + '</b>' }, cls: { 'iak-v-e2s0': 'iak-hot' } },
      { line: L2('-var instance_count=' + BAD), say: 'Someone types <code>instance_count=' + BAD + '</code> on the command line. The validation stops the plan with a clear message.',
        plus: 'iak-v-err', text: { 'iak-v-err': K.code(C2.code.err), 'iak-v-c1v': String(BAD) }, cls: { 'iak-v-e2s0': '', 'iak-v-c1': 'iak-bad' }, flash: 'iak-v-err' },
      { line: L2('output "web_ids"'), say: 'An <b>output</b> prints results after apply and lets other code or scripts read them, like the server IDs.',
        minus: 'iak-v-err', plus: 'iak-v-out', cls: { 'iak-v-c1': '' }, text: { 'iak-v-c1v': String(ENV[2][1]), 'iak-v-out': K.code(C2.code.out) } },
      { line: L2('variable "env"'), say: 'Keep secrets out of .tfvars in Git: pass them from a secret store, and mark them <code>sensitive</code>.',
        minus: 'iak-v-out', plus: 'iak-v-moral', wait: 3600 }
    ]
  }));

  /* ======================= 3. Modules ======================= */
  var MODRES = ['security group', 'launch template', 'auto scaling group', 'load balancer'];
  var CALLS = [['shop_api', 2], ['points_api', 1]];
  var PLAN_ADD = MODRES.length * CALLS.length;
  if (PLAN_ADD !== 8) throw new Error('modules: data drifted');
  var C3 = { code: { src: [
    '# modules/web-service/  variables.tf  main.tf  outputs.tf',
    '',
    'module "shop_api" {',
    '  source         = "git::https://git.example.com/platform/tf-modules.git//web-service?ref=v1.4.0"',
    '  name           = "shop-api"',
    '  instance_count = 2',
    '}',
    '',
    'module "points_api" {',
    '  source         = "git::https://git.example.com/platform/tf-modules.git//web-service?ref=v1.4.0"',
    '  name           = "points-api"',
    '  instance_count = 1',
    '}',
    '',
    'output "shop_api_url" { value = module.shop_api.url }',
    '',
    '# registry modules: version = "~> 5.0"   (>= 5.0, < 6.0)',
    '# v2.0.0 renames an input -> breaking: upgrade one caller at a time',
    '$ terraform init -upgrade',
    '$ terraform plan',
    '  Plan: ' + PLAN_ADD + ' to add, 0 to change, 0 to destroy.'
  ].join('\n'), sum: 'Plan: ' + PLAN_ADD + ' to add, 0 to change, 0 to destroy.', url: 'module.shop_api.url' } };
  var L3 = K.finder(C3.code.src);
  var call = function (k, y) {
    var c = CALLS[k];
    return box('iak-m-c' + k, 450, y, 330, '<div class="hd">module.' + c[0] + '</div>' +
      '<div class="iak-row">' + MODRES.map(function (r, i) { return '<span class="iak-mini" id="iak-m-c' + k + 'r' + i + '">' + r + '</span>'; }).join('') + '</div>' +
      '<div class="iak-sub" id="iak-m-c' + k + 's">instance_count = ' + c[1] + ' · ref v1.4.0</div>', 'green');
  };
  S.push(K.lesson({
    level: 'mid', id: 'modules', title: 'Modules: Reusable Building Blocks', pillar: 'Reuse', file: 'services.tf', lang: 'hcl',
    tag: 'A <b>module</b> is a folder of Terraform with inputs and outputs. Call it many times instead of copying code, and <b>pin its version</b>.',
    code: C3.code.src,
    ids: 'iak-m-cp0 iak-m-cp1 iak-m-mod iak-m-c0 iak-m-c1 iak-m-w0 iak-m-w1 iak-m-n iak-m-ver iak-m-moral',
    html:
      K.svg(K.wire('iak-m-w0', 'M 300 120 L 446 90') + K.wire('iak-m-w1', 'M 300 160 L 446 250')) +
      box('iak-m-cp0', 20, 30, 200, '<div class="hd">shop-api/</div><div class="iak-sub">copied folder · fix applied</div>', 'gray') +
      box('iak-m-cp1', 240, 30, 200, '<div class="hd">points-api/</div><div class="iak-sub">copied folder · fix missing</div>', 'red') +
      box('iak-m-mod', 20, 60, 280, '<div class="hd">modules/web-service</div>' + F('iak-m-in', 'Inputs', 'name, instance_count') +
        MODRES.map(function (r, i) { return F('iak-m-r' + i, 'Resource', r); }).join('') + F('iak-m-out', 'Output', 'url'), 'purple') +
      call(0, 30) + call(1, 196) +
      note('iak-m-n', 20, 324, 420, '', 'blue') +
      chip('iak-m-ver', 450, 344, '', 'blue') +
      K.moral('iak-m-moral', 'Write it once, call it many times, upgrade on purpose'),
    frames: [
      { line: L3('# modules/web-service'), say: 'Two teams <b>copied</b> the same web-service folder. A security fix landed in one copy and was forgotten in the other.',
        on: 'iak-m-cp0 iak-m-cp1', flash: 'iak-m-cp1' },
      { line: L3('# modules/web-service'), say: 'A <b>module</b> is that code written once: <b>inputs</b> (variables), the resources, and <b>outputs</b>. Think of it as a function.',
        on: 'iak-m-mod', flash: 'iak-m-mod' },
      { line: L3('module "shop_api"', '}'), say: 'A <b>module block</b> calls it with values. shop_api gets the module\'s ' + MODRES.length + ' resources, sized for 2 servers.',
        plus: 'iak-m-c0 iak-m-w0', flash: 'iak-m-c0' },
      { line: L3('module "points_api"', 'instance_count = 1'), say: 'points_api calls the <b>same module</b> with different inputs. A fix in the module reaches both on their next upgrade.',
        plus: 'iak-m-c1 iak-m-w1', flash: 'iak-m-c1' },
      { line: L3('$ terraform plan', 'Plan:'), say: 'Each call creates its own copy: ' + MODRES.length + ' resources × ' + CALLS.length + ' calls = <b>' + PLAN_ADD + ' to add</b>.',
        plus: 'iak-m-n', text: { 'iak-m-n': K.code(C3.code.sum) } },
      { line: L3('output "shop_api_url"'), say: 'The caller reads results through outputs, like <code>' + C3.code.url + '</code>. The module\'s inside stays private.',
        text: { 'iak-m-n': 'Read outputs: <code>' + C3.code.url + '</code>' }, cls: { 'iak-m-out': 'iak-hot' } },
      { line: L3('?ref=v1.4.0'), say: 'The source is <b>pinned</b> to a tag, <code>ref=v1.4.0</code>. Without a pin, a module change could reach production in someone else\'s plan.',
        plus: 'iak-m-ver', text: { 'iak-m-ver': 'Pinned: v1.4.0' }, cls: { 'iak-m-out': '' }, flash: 'iak-m-ver' },
      { line: L3('# registry modules'), say: 'For registry modules, <code>version = "~> 5.0"</code> allows 5.x updates but never 6.0, the next major version.',
        text: { 'iak-m-n': '<code>~> 5.0</code> means ≥ 5.0 and &lt; 6.0' } },
      { line: L3('# v2.0.0', 'init -upgrade'), say: 'v2.0.0 renames an input: a <b>breaking</b> change. Upgrade one caller, read its plan, then the next.',
        tone: { 'iak-m-ver': 'amber' }, text: { 'iak-m-ver': 'points_api → v2.0.0 first', 'iak-m-c1s': 'instance_count = 1 · ref v2.0.0', 'iak-m-n': 'Upgrade one caller at a time; read each plan.' },
        cls: { 'iak-m-c1': 'iak-hot' } },
      { line: L3('module "shop_api"'), say: 'Small, focused modules with clear inputs are easier to reuse than one giant module with fifty switches.',
        minus: 'iak-m-n', plus: 'iak-m-moral', wait: 3600 }
    ]
  }));

  /* ======================= 4. IaC in a CI/CD pipeline ======================= */
  var STG = ['PR', 'fmt', 'validate', 'lint', 'plan', 'review', 'merge', 'apply'];
  if (STG.length !== 8) throw new Error('iac-pipeline: data drifted');
  var C4 = { code: { src: [
    '# .github/workflows/terraform.yml (simplified)',
    'on:',
    '  pull_request:',
    '  push:',
    '    branches: [main]',
    'permissions:',
    '  id-token: write        # OIDC: no stored AWS keys',
    '  contents: read',
    '  pull-requests: write   # post the plan as a comment',
    'jobs:',
    '  plan:',
    '    runs-on: ubuntu-latest',
    '    steps:',
    '      - uses: actions/checkout@v4',
    '      - uses: aws-actions/configure-aws-credentials@v4',
    '        with:',
    '          role-to-assume: arn:aws:iam::111122223333:role/tf-plan',
    '          aws-region: ap-northeast-1',
    '      - run: terraform init -input=false',
    '      - run: terraform fmt -check',
    '      - run: terraform validate',
    '      - run: tflint',
    '      - run: terraform plan -input=false -out=tfplan',
    '  apply:',
    '    if: github.ref == \'refs/heads/main\'',
    '    needs: plan',
    '    environment: production   # a reviewer must approve',
    '    # assumes role/tf-apply, then: terraform apply tfplan'
  ].join('\n'), fmt: 'main.tf: not formatted (fmt -check exit 3)', plan: 'Plan: 1 to add, 0 to change, 0 to destroy.',
    rp: 'role/tf-plan', ra: 'role/tf-apply' } };
  var L4 = K.finder(C4.code.src);
  var SX = [20, 116, 212, 308, 404, 500, 596, 692];
  var stHtml = STG.map(function (s, i) { return chip('iak-c-s' + i, SX[i], 56, s, 'gray'); }).join('');
  var stIds = STG.map(function (s, i) { return 'iak-c-s' + i; }).join(' ');
  var green = function (n) { var o = {}; for (var i = 0; i < STG.length; i++) o['iak-c-s' + i] = i < n ? 'green' : 'gray'; return o; };
  S.push(K.lesson({
    level: 'mid', id: 'iac-pipeline', title: 'IaC in a CI/CD Pipeline', pillar: 'Workflow', file: 'terraform.yml', lang: 'yaml',
    tag: 'Changes go through a pipeline: checks and a <b>plan on every pull request</b>, a human review, then <b>apply from CI</b>, never from a laptop.',
    code: C4.code.src,
    ids: stIds + ' iak-c-pr iak-c-err iak-c-com iak-c-oidc iak-c-rp iak-c-ra iak-c-n iak-c-moral',
    html: stHtml +
      box('iak-c-pr', 20, 112, 300, '<div class="hd">PR #87 · add logs bucket</div><div class="iak-sub">by Mei · 1 file changed</div>', 'purple') +
      note('iak-c-err', 340, 112, 440, '', 'red') +
      box('iak-c-com', 340, 112, 440, '<div class="hd">github-actions commented</div>' + K.code(C4.code.plan) + '<div class="iak-sub" id="iak-c-coms">+ aws_s3_bucket.logs</div>', 'blue') +
      box('iak-c-oidc', 20, 222, 300, '<div class="hd">OIDC token</div><div class="iak-sub">short-lived, per run · no stored keys</div>', 'amber') +
      box('iak-c-rp', 340, 232, 210, '<div class="iak-hd">' + C4.code.rp + '</div><div class="iak-sub">read-only: for plans on PRs</div>', 'blue') +
      box('iak-c-ra', 570, 232, 210, '<div class="iak-hd">' + C4.code.ra + '</div><div class="iak-sub">can change things: main only</div>', 'red') +
      note('iak-c-n', 20, 330, 760, '', 'blue') +
      K.moral('iak-c-moral', 'Every change: checked, planned, reviewed, applied by the pipeline'),
    frames: [
      { line: L4('on:', 'branches: [main]'), say: 'The pipeline runs on every <b>pull request</b>, and again when the change is merged to <b>main</b>.',
        on: stIds + ' iak-c-pr', tone: green(1), flash: 'iak-c-pr' },
      { line: L4('run: terraform fmt -check'), say: 'The first check fails: the file is not formatted. Cheap checks run first, so problems show up in seconds.',
        plus: 'iak-c-err', tone: { 'iak-c-s1': 'red' }, text: { 'iak-c-err': K.code(C4.code.fmt) }, flash: 'iak-c-err' },
      { line: L4('run: terraform validate', 'run: tflint'), say: 'Mei runs <code>terraform fmt</code> and pushes. Now fmt, <b>validate</b> and the <b>linter</b> pass.',
        minus: 'iak-c-err', tone: green(4) },
      { line: L4('permissions:', 'aws-region'), say: 'To talk to AWS, the job gets a short-lived <b>OIDC token</b> and assumes a role. No long-lived access keys are stored in the repository.',
        plus: 'iak-c-oidc iak-c-rp', flash: 'iak-c-oidc', wait: 4000 },
      { line: L4('run: terraform plan'), say: 'The plan role is <b>read-only</b>: enough to plan, unable to change anything, even if a PR is malicious.',
        tone: green(5), cls: { 'iak-c-rp': 'iak-ok' } },
      { line: L4('pull-requests: write'), say: 'The plan is posted as a <b>comment</b> on the PR, so reviewers read the real diff of the cloud, not just the code diff.',
        plus: 'iak-c-com', cls: { 'iak-c-rp': '' }, flash: 'iak-c-com' },
      { line: L4('environment: production'), say: 'A teammate reviews code and plan and approves. The <b>production</b> environment requires that approval before apply.',
        tone: green(6), plus: 'iak-c-n', text: { 'iak-c-n': 'Review checklist: any <b>-/+</b> or <b>-</b>? Expected counts? Secrets in the diff?' } },
      { line: L4('apply:', 'terraform apply tfplan'), say: 'After merge, CI assumes the <b>apply role</b> and applies the saved plan. Laptops never hold production write access.',
        tone: green(8), plus: 'iak-c-ra', text: { 'iak-c-n': 'Apply runs only from main, only from CI, only after review.' }, cls: { 'iak-c-ra': 'iak-hot' } },
      { line: L4('# .github/workflows'), say: 'The same idea works in GitLab CI, Jenkins or HCP Terraform: checks, plan, review, apply.',
        minus: 'iak-c-n', plus: 'iak-c-moral', cls: { 'iak-c-ra': '' }, wait: 3600 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'remote-state': {
      facts: [['Backend', 'Where state is stored: local, S3, Azure Storage, GCS, HCP Terraform, …'], ['State locking', 'Only one operation may write state at a time'], ['use_lockfile', 'S3 backend option that locks with a lock file in the bucket (Terraform 1.11+); older setups used a DynamoDB table'], ['terraform force-unlock', 'Removes a stuck lock by its ID; dangerous if a run is still active'], ['terraform init -migrate-state', 'Copies existing state to a newly configured backend']],
      pitfalls: ['One giant state for everything: every plan is slow and every lock blocks the whole team.', 'force-unlock while a colleague\'s apply is still running.', 'A state bucket without versioning, so a damaged state cannot be restored.'],
      uses: ['A state key per component and environment (network/prod, app/prod).', 'Cross-account state buckets owned by a platform team.', 'Read-only access to state for audit.'],
      interview: [{ q: 'Why do teams need remote state with locking?', a: 'So everyone works from the same, current state, and two applies never write at the same time and corrupt it.' }, { q: 'What would you do with a stuck lock?', a: 'Check the lock info (who, when, operation), confirm the run is really dead, then force-unlock with the ID and re-run plan.' }]
    },
    'variables-envs': {
      facts: [['variable', 'An input with a type, optional default, validation and sensitive flag'], ['.tfvars', 'A file of variable values, often one per environment'], ['locals', 'Named expressions inside the module'], ['output', 'A value shown after apply and readable by callers'], ['Precedence', 'Command-line -var / -var-file values override tfvars files, environment variables and defaults']],
      pitfalls: ['Putting passwords in .tfvars committed to Git.', 'So many variables that every environment is a different design.', 'Using workspaces as the only separation for prod and dev, sharing one backend and one set of credentials.'],
      uses: ['dev/stg/prod differing only in size and count.', 'Validation rules that block unsafe values early.', 'Outputs feeding other stacks or deployment scripts.'],
      interview: [{ q: 'How do you manage several environments with Terraform?', a: 'One set of modules, a small root per environment (or tfvars per environment) with its own backend key and credentials, so a mistake in dev cannot touch prod.' }, { q: 'What does sensitive = true do?', a: 'It hides the value in plan and output. The value is still stored in state, so state still needs protection.' }]
    },
    'modules': {
      facts: [['Root module', 'The folder where you run terraform'], ['Child module', 'A module called with a module block'], ['source', 'Where the module comes from: local path, Git, registry'], ['version / ref', 'Pins a registry version or a Git tag'], ['~> 5.0', 'Allows 5.x, blocks 6.0']],
      pitfalls: ['Unpinned module sources that change under you.', 'Huge "do everything" modules with dozens of flags.', 'Modules that hide provider configuration, making them hard to reuse across regions.'],
      uses: ['Platform teams publishing approved network, database and service modules.', 'Public registry modules for common patterns (VPC, EKS).', 'Internal module versions with a changelog.'],
      interview: [{ q: 'When should you write a module?', a: 'When the same group of resources appears more than once with small differences, or when a team wants a safe, approved pattern. Not for a single resource with no logic.' }, { q: 'How do you roll out a breaking module version?', a: 'Release it as a new major version, upgrade callers one at a time, read each plan, and keep the old version until every caller has moved.' }]
    },
    'iac-pipeline': {
      facts: [['fmt / validate', 'Style and syntax checks, no cloud access'], ['tflint', 'A linter for Terraform (provider-specific rules)'], ['Checkov / Trivy', 'Scanners for insecure settings in IaC'], ['OIDC federation', 'CI gets short-lived cloud credentials without stored keys'], ['Environment protection', 'A required approval before a job can deploy']],
      pitfalls: ['Long-lived admin keys stored as CI secrets.', 'Applying from laptops "just this once".', 'Approving a PR without opening the plan output.'],
      uses: ['GitHub Actions, GitLab CI or Jenkins running plan on PRs.', 'HCP Terraform or Atlantis managing plan and apply from pull requests.', 'Policy checks (OPA/Conftest, Sentinel) as a pipeline gate.'],
      interview: [{ q: 'Describe a safe Terraform pipeline.', a: 'On PR: fmt, validate, lint, security scan, plan with a read-only role, post the plan. After review and merge: apply the saved plan with a separate write role, behind an approval gate.' }, { q: 'Why separate plan and apply roles?', a: 'Plans run on untrusted branches; a read-only role means a bad PR cannot change infrastructure. Only reviewed code on main can use the write role.' }]
    }
  });
})();
