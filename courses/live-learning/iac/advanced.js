/* Infrastructure as Code track: Advanced lessons (level 'adv'). Uses the stage kit window.IAK from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`, found by text with K.finder.
 * Every frame paints its full end state (K.lesson), so a jump lands on the same picture as playback.
 * Every class and id starts with iak- (CSS: core.css, advanced.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.IAK, box = K.box, chip = K.chip, note = K.note, pl = K.pl, F = K.field;
  var S = [];

  /* ======================= 1. Drift and import ======================= */
  var NIGHT = { stacks: 12, drifted: 2 };
  NIGHT.clean = NIGHT.stacks - NIGHT.drifted;
  if (NIGHT.clean !== 10) throw new Error('drift-import: data drifted');
  var C1 = { code: { src: [
    '# 1) someone opened port 22 in the console: drift',
    '$ terraform plan -refresh-only',
    '  ~ aws_security_group.web  (changed outside of Terraform)',
    '      + ingress 22 from 0.0.0.0/0',
    '# decide: revert (code wins) or adopt (update the code)',
    '$ terraform apply      # code wins: port 22 closed again',
    '',
    '# 2) a bucket made by hand, never in Terraform',
    'import {',
    '  to = aws_s3_bucket.reports',
    '  id = "hoshi-reports-2024"',
    '}',
    '$ terraform plan -generate-config-out=generated.tf',
    '  Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.',
    '# review generated.tf, tidy it, then apply',
    '',
    '# 3) nightly drift check on every stack',
    '$ terraform plan -detailed-exitcode',
    '#   exit 0 = no changes  1 = error  2 = changes present'
  ].join('\n'), sg: 'aws_security_group.web', bk: 'aws_s3_bucket.reports', bid: 'hoshi-reports-2024',
    imp: 'Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.', ref: '~ ingress 22 from 0.0.0.0/0  (outside Terraform)',
    gen: 'generated.tf: resource "aws_s3_bucket" "reports"' } };
  var L1 = K.finder(C1.code.src);
  S.push(K.lesson({
    level: 'adv', id: 'drift-import', title: 'Drift and Import', pillar: 'Operations', file: 'drift.tf', lang: 'hcl',
    tag: '<b>Drift</b> is when the real cloud no longer matches the code. Detect it, then either <b>revert</b> it or <b>adopt</b> it; bring hand-made resources in with <b>import</b>.',
    code: C1.code.src,
    ids: 'iak-d-l0 iak-d-l1 iak-d-code iak-d-real iak-d-rv iak-d-ad iak-d-t iak-d-bk iak-d-imp iak-d-st iak-d-ng iak-d-moral',
    html:
      K.lab('iak-d-l0', 20, 20, 'Code') + K.lab('iak-d-l1', 420, 20, 'Real cloud') +
      box('iak-d-code', 20, 44, 360, '<div class="iak-hd">' + C1.code.sg + '</div>' + F('iak-d-c0', 'ingress', '443 · 0.0.0.0/0'), 'purple') +
      box('iak-d-real', 420, 44, 360, '<div class="iak-hd">sg-0d41 (real)</div>' + F('iak-d-r0', 'ingress', '443 · 0.0.0.0/0') + F('iak-d-r1', 'ingress', '22 · 0.0.0.0/0'), 'blue') +
      chip('iak-d-rv', 20, 160, 'Revert: code wins', 'green') + chip('iak-d-ad', 220, 160, 'Adopt: update the code', 'amber') +
      K.term('iak-d-t', 20, 204, 760, 2) +
      box('iak-d-bk', 420, 160, 360, '<div class="iak-hd">s3://' + C1.code.bid + '</div><div class="iak-sub" id="iak-d-bks">made by hand · not in state</div>', 'gray') +
      box('iak-d-imp', 20, 160, 380, '<div class="hd">import { }</div>' + F('iak-d-i0', 'to', C1.code.bk) + F('iak-d-i1', 'id', C1.code.bid), 'purple') +
      box('iak-d-st', 20, 290, 380, '<div class="hd">state</div>' + F('iak-d-s0', C1.code.bk, '?'), 'amber') +
      box('iak-d-ng', 420, 290, 360, '<div class="hd">Nightly drift check</div>' + F('iak-d-n0', 'Stacks checked', String(NIGHT.stacks)) +
        F('iak-d-n1', 'exit 0 · clean', String(NIGHT.clean)) + F('iak-d-n2', 'exit 2 · drift', String(NIGHT.drifted)), 'blue') +
      K.moral('iak-d-moral', 'Detect drift early, decide on purpose, and keep code the source of truth'),
    frames: [
      { line: L1('# 1)'), say: 'The code says the security group allows only HTTPS. During an incident, someone opened <b>SSH 22</b> in the console "for five minutes" and forgot it.',
        on: 'iak-d-l0 iak-d-l1 iak-d-code iak-d-real', cls: { 'iak-d-r1': 'iak-bad' }, flash: 'iak-d-r1', wait: 4200 },
      { line: L1('plan -refresh-only', '+ ingress 22'), say: '<code>plan -refresh-only</code> reads the real cloud and reports what changed <b>outside Terraform</b>, without proposing to change the cloud.',
        plus: 'iak-d-t', text: { 'iak-d-th': '$ terraform plan -refresh-only', 'iak-d-t0': pl('~', C1.code.ref, 'chg') }, flash: 'iak-d-t' },
      { line: L1('# decide'), say: 'Now a <b>decision</b>: was it a mistake (revert), or a change we want to keep (adopt it into the code)?',
        plus: 'iak-d-rv iak-d-ad' },
      { line: L1('terraform apply      #'), say: 'Here it is a mistake. A normal apply makes reality match the code again: <b>port 22 closed</b>.',
        tone: { 'iak-d-ad': 'gray' }, cls: { 'iak-d-rv': 'glow', 'iak-d-r1': 'iak-strike' },
        text: { 'iak-d-th': '$ terraform apply', 'iak-d-t0': pl('~', C1.code.sg + '  - ingress 22', 'chg'), 'iak-d-t1': '<span class="iak-okc">Apply complete! Resources: 0 added, 1 changed, 0 destroyed.</span>' } },
      { line: L1('# 2)'), say: 'A second problem: a reports bucket was created by hand years ago. Terraform does not know it, so it is <b>unmanaged</b>.',
        on: 'iak-d-bk', flash: 'iak-d-bk' },
      { line: L1('import {', '}'), say: 'An <b>import block</b> (Terraform 1.5+) says: this real ID belongs at this address. It is code, so it is reviewed like any change.',
        plus: 'iak-d-imp', flash: 'iak-d-imp' },
      { line: L1('generate-config-out', 'Plan: 1 to import'), say: '<code>-generate-config-out</code> writes a first draft of the resource block. The plan shows <b>1 to import</b> and nothing else.',
        plus: 'iak-d-t', move: { 'iak-d-t': [20, 290] }, text: { 'iak-d-th': '$ terraform plan -generate-config-out=generated.tf', 'iak-d-t0': '<span class="iak-mute">' + C1.code.gen + '</span>', 'iak-d-t1': C1.code.imp } },
      { line: L1('# review generated.tf'), say: 'After apply, the bucket is in <b>state</b> and in code. From now on, changes to it go through review like everything else.',
        minus: 'iak-d-t', plus: 'iak-d-st', tone: { 'iak-d-bk': 'blue' }, text: { 'iak-d-s0v': C1.code.bid, 'iak-d-bks': 'managed by Terraform' }, cls: { 'iak-d-s0': 'iak-ok' }, flash: 'iak-d-st' },
      { line: L1('# 3)', 'exit 0'), say: 'A nightly job runs <code>plan -detailed-exitcode</code> on all ' + NIGHT.stacks + ' stacks. Exit code <b>2</b> means changes: ' + NIGHT.drifted + ' stacks drifted, and the team is told in the morning.',
        plus: 'iak-d-ng', cls: { 'iak-d-n2': 'iak-hot', 'iak-d-s0': 'iak-ok' }, flash: 'iak-d-ng', wait: 4400 },
      { line: L1('# decide'), say: 'Fewer console write permissions mean less drift to chase.', plus: 'iak-d-moral', wait: 3400 }
    ]
  }));

  /* ======================= 2. Refactoring safely: moved and lifecycle ======================= */
  var C2 = { code: { src: [
    '# rename aws_s3_bucket.logs -> aws_s3_bucket.audit_logs',
    'resource "aws_s3_bucket" "audit_logs" {',
    '  bucket = "hoshi-audit-logs"',
    '}',
    '# plan WITHOUT moved:  - logs (destroy)   + audit_logs (create)',
    '',
    'moved {',
    '  from = aws_s3_bucket.logs',
    '  to   = aws_s3_bucket.audit_logs',
    '}',
    '# plan WITH moved: 0 to add, 0 to change, 0 to destroy (1 moved)',
    '',
    'resource "aws_db_instance" "main" {',
    '  # ... engine, size, credentials ...',
    '  storage_encrypted   = true    # was false: forces replacement',
    '  deletion_protection = true',
    '  lifecycle {',
    '    prevent_destroy = true',
    '    ignore_changes  = [tags["LastBackup"]]   # set by a backup tool',
    '  }',
    '}',
    '# Error: Instance cannot be destroyed  (prevent_destroy)',
    '',
    '# create_before_destroy = true: new copy first, then delete old',
    '#   (certificates, launch templates; needs unique names)'
  ].join('\n'), old: 'aws_s3_bucket.logs', nw: 'aws_s3_bucket.audit_logs', db: 'aws_db_instance.main',
    p0: 'Plan: 1 to add, 0 to change, 1 to destroy.', p1: 'Plan: 0 to add, 0 to change, 0 to destroy.',
    rp: 'aws_db_instance.main must be replaced', enc: 'storage_encrypted: false → true (forces replacement)',
    err: 'Error: Instance cannot be destroyed' } };
  var L2 = K.finder(C2.code.src);
  S.push(K.lesson({
    level: 'adv', id: 'refactor-lifecycle', title: 'Refactoring Safely: moved and lifecycle', pillar: 'Safety', file: 'refactor.tf', lang: 'hcl',
    tag: 'Renaming an address looks harmless but plans a <b>destroy and create</b>. <code>moved</code> blocks and <code>lifecycle</code> rules keep real resources safe.',
    code: C2.code.src,
    ids: 'iak-f-st iak-f-cd iak-f-w iak-f-mv iak-f-t iak-f-db iak-f-sh iak-f-lc iak-f-moral',
    html:
      K.svg(K.wire('iak-f-w', 'M 300 82 L 476 82')) +
      box('iak-f-st', 20, 40, 280, '<div class="hd">In state</div>' + F('iak-f-s0', 'address', C2.code.old), 'amber') +
      box('iak-f-cd', 480, 40, 300, '<div class="hd">In code</div>' + F('iak-f-c0', 'address', C2.code.nw), 'purple') +
      chip('iak-f-mv', 300, 112, 'moved { from → to }', 'green') +
      K.term('iak-f-t', 20, 160, 760, 2) +
      box('iak-f-db', 20, 40, 380, '<div class="iak-hd">' + C2.code.db + '</div><div class="iak-sub">prod orders database · 380 GB</div>' +
        F('iak-f-d0', 'storage_encrypted', 'false'), 'blue') +
      box('iak-f-sh', 420, 40, 360, '<div class="hd">Guards</div>' + F('iak-f-g0', 'prevent_destroy', 'on') + F('iak-f-g1', 'deletion_protection', 'on'), 'green') +
      box('iak-f-lc', 20, 252, 760, '<div class="hd">lifecycle options</div>' +
        F('iak-f-o0', 'prevent_destroy', 'plan fails if it would destroy') +
        F('iak-f-o1', 'create_before_destroy', 'new copy first, then remove old') +
        F('iak-f-o2', 'ignore_changes', 'skip attributes another tool sets'), 'gray') +
      K.moral('iak-f-moral', 'Refactor addresses with moved; guard data with lifecycle'),
    frames: [
      { line: L2('# rename', '}'), say: 'Mei renames the bucket block from <b>logs</b> to <b>audit_logs</b> to make the code clearer. The real bucket should not change at all.',
        on: 'iak-f-st iak-f-cd', flash: 'iak-f-cd' },
      { line: L2('# plan WITHOUT moved'), say: 'But Terraform tracks resources by <b>address</b>. Old address gone, new address unknown: the plan wants to <b>destroy</b> the bucket and create an empty one.',
        plus: 'iak-f-t', text: { 'iak-f-th': '$ terraform plan', 'iak-f-t0': pl('-', C2.code.old, 'del') + '   ' + pl('+', C2.code.nw, 'add'), 'iak-f-t1': '<span class="iak-badc">' + C2.code.p0 + '</span>' },
        cls: { 'iak-f-s0': 'iak-bad' }, flash: 'iak-f-t', wait: 4200 },
      { line: L2('moved {', '}'), say: 'A <b>moved</b> block tells Terraform the object simply has a new address. It is code, so every environment gets the same refactor.',
        plus: 'iak-f-mv iak-f-w', cls: { 'iak-f-s0': '', 'iak-f-w': 'iak-wok' }, flash: 'iak-f-mv' },
      { line: L2('# plan WITH moved'), say: 'Now the plan is <b>0 to add, 0 to destroy</b>, with 1 move. State follows the new name; the bucket is untouched.',
        text: { 'iak-f-t0': '<span class="iak-mute">' + C2.code.old + ' has moved to ' + C2.code.nw + '</span>', 'iak-f-t1': '<span class="iak-okc">' + C2.code.p1 + '</span>', 'iak-f-s0v': C2.code.nw },
        cls: { 'iak-f-s0': 'iak-ok', 'iak-f-w': 'iak-wok' } },
      { line: L2('resource "aws_db_instance"', 'storage_encrypted'), say: 'A harder case: an auditor asks for an <b>encrypted</b> database. Setting <code>storage_encrypted = true</code> on an existing instance cannot be done in place.',
        on: 'iak-f-db', text: { 'iak-f-d0v': 'true' }, cls: { 'iak-f-d0': 'iak-hot' }, flash: 'iak-f-db' },
      { line: L2('storage_encrypted'), say: 'The plan shows <b>-/+ must be replaced</b>: delete the production database and make a new, empty one.',
        plus: 'iak-f-t', move: { 'iak-f-t': [20, 160] }, cls: { 'iak-f-d0': 'iak-bad' },
        text: { 'iak-f-t0': pl('-/+', C2.code.rp, 'rep'), 'iak-f-t1': '<span class="iak-mute">' + C2.code.enc + '</span>' }, wait: 4200 },
      { line: L2('lifecycle {', 'prevent_destroy'), say: 'This is why the block has <code>prevent_destroy</code>. The plan <b>fails</b> instead of deleting data, and the cloud keeps <code>deletion_protection</code> as a second guard.',
        plus: 'iak-f-sh', text: { 'iak-f-t0': '<span class="iak-badc">' + C2.code.err + '</span>', 'iak-f-t1': '<span class="iak-mute">lifecycle.prevent_destroy is set on ' + C2.code.db + '</span>' },
        cls: { 'iak-f-g0': 'iak-ok', 'iak-f-g1': 'iak-ok' }, wait: 4200 },
      { line: L2('ignore_changes'), say: 'The safe path is a planned migration: snapshot, restore an encrypted copy, switch over in a maintenance window. <code>ignore_changes</code> stops noise from tags another tool sets.',
        minus: 'iak-f-t', plus: 'iak-f-lc', cls: { 'iak-f-o2': 'iak-hot' } },
      { line: L2('# create_before_destroy', '#   (certificates'), say: '<code>create_before_destroy</code> flips the order for things that must never be missing, like a TLS certificate: new one first, then delete the old.',
        cls: { 'iak-f-o1': 'iak-hot' } },
      { line: L2('lifecycle {'), say: 'Before any refactor, read the plan for one word: <b>destroy</b>.', plus: 'iak-f-moral', wait: 3400 }
    ]
  }));

  /* ======================= 3. AWS CDK: infrastructure in TypeScript ======================= */
  var CFN = ['AWS::S3::Bucket', 'AWS::IAM::Role', 'AWS::IAM::Policy', 'AWS::Lambda::Function'];
  var STACKS = ['ShopStack-dev', 'ShopStack-prod'];
  if (CFN.length !== 4 || STACKS.length !== 2 || STACKS[0] !== 'ShopStack-dev') throw new Error('aws-cdk: data drifted');
  var C3 = { code: { src: [
    '// lib/shop-stack.ts (AWS CDK v2)',
    "import { App, Stack, StackProps, RemovalPolicy } from 'aws-cdk-lib';",
    "import * as s3 from 'aws-cdk-lib/aws-s3';",
    "import * as lambda from 'aws-cdk-lib/aws-lambda';",
    "import { Construct } from 'constructs';",
    '',
    'export class ShopStack extends Stack {',
    '  constructor(scope: Construct, id: string, props?: StackProps) {',
    '    super(scope, id, props);',
    "    const bucket = new s3.Bucket(this, 'Receipts', {",
    '      encryption: s3.BucketEncryption.S3_MANAGED,',
    '      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,',
    '      removalPolicy: RemovalPolicy.RETAIN,',
    '    });',
    "    const fn = new lambda.Function(this, 'MakeReceipt', {",
    '      runtime: lambda.Runtime.NODEJS_20_X,',
    "      handler: 'index.handler',",
    "      code: lambda.Code.fromAsset('lambda'),",
    '    });',
    '    bucket.grantWrite(fn);   // writes the IAM policy for you',
    '  }',
    '}',
    'const app = new App();',
    "new ShopStack(app, 'ShopStack-dev', { env: { region: 'ap-northeast-1' } });",
    "new ShopStack(app, 'ShopStack-prod', { env: { region: 'ap-northeast-1' } });",
    '// $ cdk bootstrap   (once per account and region)',
    '// $ cdk synth       -> cdk.out/ShopStack-dev.template.json',
    '// $ cdk diff        -> like terraform plan',
    '// $ cdk deploy ShopStack-dev'
  ].join('\n'), ts: 'new s3.Bucket(...)\nnew lambda.Function(...)\nbucket.grantWrite(fn)', tpl: 'ShopStack-dev.template.json',
    diff: '[+] AWS::S3::Bucket Receipts\n[+] AWS::Lambda::Function MakeReceipt', ok: 'CREATE_COMPLETE', rb: 'UPDATE_ROLLBACK_COMPLETE' } };
  var L3 = K.finder(C3.code.src);
  S.push(K.lesson({
    level: 'adv', id: 'aws-cdk', title: 'AWS CDK: Infrastructure in TypeScript', pillar: 'CDK', file: 'shop-stack.ts', lang: 'typescript',
    tag: 'With the <b>AWS CDK</b> you write classes in a real programming language. <code>cdk synth</code> turns them into a <b>CloudFormation template</b>, and CloudFormation deploys it.',
    code: C3.code.src,
    ids: 'iak-k-ts iak-k-w0 iak-k-tpl iak-k-w1 iak-k-cf iak-k-lv iak-k-n iak-k-cmp iak-k-moral',
    html:
      K.svg(K.wire('iak-k-w0', 'M 220 110 L 246 110') + K.wire('iak-k-w1', 'M 480 110 L 516 110')) +
      box('iak-k-ts', 20, 40, 200, '<div class="hd">shop-stack.ts</div>' + K.code(C3.code.ts), 'blue') +
      box('iak-k-tpl', 250, 40, 230, '<div class="hd">CloudFormation</div>' + CFN.map(function (r, i) { return F('iak-k-r' + i, '', r); }).join(''), 'amber') +
      box('iak-k-cf', 520, 40, 260, '<div class="hd">ShopStack-*</div>' + F('iak-k-s0', 'dev', '…') + F('iak-k-s1', 'prod', '…'), 'green') +
      box('iak-k-lv', 20, 250, 500, '<div class="hd">Construct levels</div>' + F('iak-k-l1', 'L1 · CfnBucket', '1:1 with CloudFormation') +
        F('iak-k-l2', 'L2 · s3.Bucket', 'safe defaults, grant methods') + F('iak-k-l3', 'L3 · patterns', 'whole architectures'), 'purple') +
      note('iak-k-n', 540, 250, 240, '', 'blue') +
      box('iak-k-cmp', 20, 250, 760, '<div class="hd">Terraform vs CDK</div>' + F('iak-k-m0', 'Language', 'HCL · TypeScript, Python, Java, C#, Go') +
        F('iak-k-m1', 'Clouds', 'any provider · AWS (CloudFormation)') + F('iak-k-m2', 'State', 'state file you store · kept by CloudFormation'), 'gray') +
      K.moral('iak-k-moral', 'CDK is code that writes templates; review the diff, not just the code'),
    frames: [
      { line: L3('export class ShopStack', 'super('), say: 'In CDK, a <b>Stack</b> is a class. Everything inside it is one CloudFormation stack.',
        on: 'iak-k-ts', flash: 'iak-k-ts' },
      { line: L3("new s3.Bucket", '});'), say: '<code>new s3.Bucket</code> is an <b>L2 construct</b>: a few lines with sensible settings for encryption, public access and what happens on delete.',
        plus: 'iak-k-lv', cls: { 'iak-k-l2': 'iak-hot' } },
      { line: L3('new lambda.Function', 'grantWrite'), say: 'A Lambda function, then <code>bucket.grantWrite(fn)</code>. CDK writes the IAM role and a <b>least-privilege policy</b> for you.',
        cls: { 'iak-k-l2': 'iak-hot' }, flash: 'iak-k-ts' },
      { line: L3('cdk synth'), say: '<code>cdk synth</code> runs the program and writes a <b>CloudFormation template</b>: ' + CFN.length + ' main resources, including the role and policy you never typed.',
        minus: 'iak-k-lv', plus: 'iak-k-w0 iak-k-tpl', cls: { 'iak-k-r1': 'iak-hot', 'iak-k-r2': 'iak-hot' }, flash: 'iak-k-tpl', wait: 4200 },
      { line: L3('cdk diff'), say: '<code>cdk diff</code> compares that template with the deployed stack: the CDK version of a plan. Read it in every review.',
        plus: 'iak-k-n', text: { 'iak-k-n': K.code(C3.code.diff) }, cls: { 'iak-k-r1': '', 'iak-k-r2': '' } },
      { line: L3('cdk bootstrap', 'cdk deploy'), say: '<code>cdk deploy</code> hands the template to <b>CloudFormation</b>. (<code>cdk bootstrap</code> prepares each account and region once.)',
        plus: 'iak-k-w1 iak-k-cf', minus: 'iak-k-n', text: { 'iak-k-s0v': C3.code.ok }, cls: { 'iak-k-s0': 'iak-ok' }, flash: 'iak-k-cf' },
      { line: L3("new ShopStack(app, 'ShopStack-dev'", "new ShopStack(app, 'ShopStack-prod'"), say: 'Because it is a class, dev and prod are just <b>two instances</b> of ShopStack with different settings.',
        text: { 'iak-k-s1v': C3.code.ok }, cls: { 'iak-k-s0': 'iak-ok', 'iak-k-s1': 'iak-ok' } },
      { line: L3('removalPolicy'), say: 'If an update fails halfway, CloudFormation <b>rolls back</b> to the last good state by itself. <code>RETAIN</code> keeps the bucket even if the stack is deleted.',
        plus: 'iak-k-n', tone: { 'iak-k-n': 'amber' }, text: { 'iak-k-s0v': C3.code.rb, 'iak-k-n': 'Failed update → automatic rollback' }, cls: { 'iak-k-s0': 'iak-hot', 'iak-k-s1': '' } },
      { line: L3('// lib/shop-stack.ts'), say: 'Terraform or CDK? Terraform covers many providers with one language; CDK fits AWS teams who want loops, classes and tests in their own language.',
        minus: 'iak-k-n', plus: 'iak-k-cmp', text: { 'iak-k-s0v': C3.code.ok }, cls: { 'iak-k-s0': 'iak-ok', 'iak-k-s1': 'iak-ok' }, wait: 4200 },
      { line: L3('cdk diff'), say: 'Same rules as Terraform: small changes, a diff in every review, deploy from the pipeline.', plus: 'iak-k-moral', wait: 3400 }
    ]
  }));

  /* ======================= 4. Blast radius: layers and policy as code ======================= */
  var LAYERS = [['network', 80, 'rarely'], ['data', 120, 'careful'], ['platform', 300, 'weekly'], ['apps', 700, 'daily']];
  var SEC_PER_RES = 0.45;
  var MONO = LAYERS.reduce(function (t, l) { return t + l[1]; }, 0);
  var secs = function (n) { return Math.round(n * SEC_PER_RES); };
  if (MONO !== 1200 || secs(MONO) !== 540 || secs(700) !== 315) throw new Error('blast-radius: data drifted');
  var C4 = { code: { src: [
    '# before: one state, ' + MONO + ' resources, every plan reads everything',
    '# after: layers, each with its own state, role and owners',
    '#   network/    80 resources   (changes rarely)',
    '#   data/      120 resources   (databases: careful)',
    '#   platform/  300 resources   (clusters, IAM)',
    '#   apps/      700 resources   (changes daily)',
    '',
    '# apps reads values that network publishes as outputs',
    'data "terraform_remote_state" "network" {',
    '  backend = "s3"',
    '  config = {',
    '    bucket = "hoshi-tfstate-prod"',
    '    key    = "network/terraform.tfstate"',
    '    region = "ap-northeast-1"',
    '  }',
    '}',
    '# subnet_id = data.terraform_remote_state.network.outputs.app_subnet_id',
    '',
    '# policy as code: check the plan JSON before apply',
    '$ terraform show -json tfplan > plan.json',
    '$ conftest test plan.json',
    '#   deny: aws_db_instance deleted or replaced',
    '#   deny: security group opens 22 to 0.0.0.0/0'
  ].join('\n'), rs: 'data.terraform_remote_state.network', out: 'outputs.app_subnet_id',
    deny: 'FAIL - plan.json - main - aws_db_instance.orders would be replaced' } };
  var L4 = K.finder(C4.code.src);
  var mins = function (s) { var m = Math.floor(s / 60), r = s % 60; return (m ? m + ' min' : '') + (m && r ? ' ' : '') + (r ? r + ' s' : ''); };
  var layerBox = function (k) {
    var l = LAYERS[k], y = 300 - k * 76;
    return box('iak-b-y' + k, 400, y, 380, '<div class="iak-lrow"><b>' + l[0] + '/</b><span>' + l[1] + ' resources</span><span id="iak-b-y' + k + 't">plan ' + mins(secs(l[1])) + '</span></div>', k === 1 ? 'amber' : 'blue');
  };
  S.push(K.lesson({
    level: 'adv', id: 'blast-radius', title: 'Blast Radius: Layers and Policy as Code', pillar: 'Scale', file: 'layers.tf', lang: 'hcl',
    tag: 'One huge state makes every change slow and risky. Split it into <b>layers</b> with their own state, and let <b>policy checks</b> block dangerous plans automatically.',
    code: C4.code.src,
    ids: 'iak-b-mono iak-b-q iak-b-y0 iak-b-y1 iak-b-y2 iak-b-y3 iak-b-w iak-b-pol iak-b-n iak-b-moral',
    html:
      K.svg(K.wire('iak-b-w', 'M 396 82 C 330 120, 330 300, 396 330')) +
      box('iak-b-mono', 20, 40, 340, '<div class="hd">one state · everything</div>' + F('iak-b-m0', 'Resources', String(MONO)) +
        F('iak-b-m1', 'Every plan', mins(secs(MONO))) + F('iak-b-m2', 'Lock', 'whole company waits'), 'red') +
      note('iak-b-q', 20, 200, 340, '', 'red') +
      layerBox(0) + layerBox(1) + layerBox(2) + layerBox(3) +
      box('iak-b-pol', 20, 200, 340, '<div class="hd">Policy gate (conftest)</div>' + F('iak-b-p0', 'DB delete / replace', 'deny') + F('iak-b-p1', 'SSH 22 from anywhere', 'deny'), 'purple') +
      note('iak-b-n', 20, 330, 360, '', 'blue') +
      K.moral('iak-b-moral', 'Small states, clear owners, and machines checking every plan'),
    frames: [
      { line: L4('# before'), say: 'Hoshi Mart\'s Terraform grew into <b>one state</b> with ' + MONO + ' resources. Every plan refreshes all of them: about ' + mins(secs(MONO)) + ' (example figures).',
        on: 'iak-b-mono', flash: 'iak-b-mono' },
      { line: L4('# before'), say: 'Worse, a typo in an app change sits in the same plan as the core network. The <b>blast radius</b> of any mistake is everything.',
        plus: 'iak-b-q', text: { 'iak-b-q': 'An app tweak and the core network in one plan: one mistake can hit both.' }, cls: { 'iak-b-m2': 'iak-bad' } },
      { line: L4('# after', '#   network/'), say: 'Split by <b>how often things change</b> and who owns them. The network layer changes rarely and has its own state.',
        minus: 'iak-b-q', plus: 'iak-b-y0', cls: { 'iak-b-mono': 'iak-dim' }, flash: 'iak-b-y0' },
      { line: L4('#   data/', '#   apps/'), say: 'Data, platform and apps get their own states too. The apps layer, which changes daily, now plans in about ' + mins(secs(700)) + ' instead of ' + mins(secs(MONO)) + '.',
        plus: 'iak-b-y1 iak-b-y2 iak-b-y3', cls: { 'iak-b-mono': 'iak-dim', 'iak-b-y3': 'iak-hot' }, wait: 4200 },
      { line: L4('data "terraform_remote_state"', '}'), say: 'Layers still share values: the network layer publishes <b>outputs</b>, and apps read them with a remote state data source (read-only).',
        minus: 'iak-b-mono', plus: 'iak-b-w', cls: { 'iak-b-mono': '', 'iak-b-w': 'iak-wblue', 'iak-b-y3': '' } },
      { line: L4('# subnet_id'), say: 'Keep that contract small: a few named outputs. Apps must not know how the network is built inside.',
        plus: 'iak-b-n', text: { 'iak-b-n': 'apps uses <code>' + C4.code.out + '</code> only' } },
      { line: L4('# policy as code', 'conftest test'), say: 'Next, <b>policy as code</b>: the plan is exported as JSON and checked by rules before anyone can apply.',
        plus: 'iak-b-pol', minus: 'iak-b-n', flash: 'iak-b-pol' },
      { line: L4('#   deny: aws_db_instance'), say: 'A plan that would replace the orders database <b>fails the gate</b>, even if a tired reviewer clicks approve.',
        plus: 'iak-b-n', tone: { 'iak-b-n': 'red' }, text: { 'iak-b-n': K.code(C4.code.deny) }, cls: { 'iak-b-p0': 'iak-bad', 'iak-b-y1': 'iak-bad' }, wait: 4200 },
      { line: L4('#   deny: security group'), say: 'The same gate blocks open SSH. Humans review intent; machines check the rules that must <b>never</b> break.',
        minus: 'iak-b-n', cls: { 'iak-b-p1': 'iak-hot' } },
      { line: L4('# after'), say: 'Smaller states, clear owners, automatic guardrails.', plus: 'iak-b-moral', wait: 3400 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'drift-import': {
      facts: [['Drift', 'Real resources differ from code and state'], ['plan -refresh-only', 'Shows outside changes and can update state to match, without changing the cloud'], ['import block', 'Declares that an existing resource belongs at an address (Terraform 1.5+)'], ['-generate-config-out', 'Writes draft configuration for imported resources'], ['-detailed-exitcode', 'Exit 0 no changes, 1 error, 2 changes present']],
      pitfalls: ['Running apply to "fix" drift without asking why it happened: you may undo an emergency fix.', 'Accepting generated config as-is, full of defaults and hard-coded values.', 'Broad console write access for everyone, so drift never stops.'],
      uses: ['Nightly drift detection that opens a ticket.', 'Adopting legacy, hand-built resources into Terraform.', 'Break-glass console access with an alert and a follow-up PR.'],
      interview: [{ q: 'How do you handle drift?', a: 'Detect it (scheduled plans), find out why, then either revert by applying the code or adopt the change into code through a PR. Reduce console write access to prevent it.' }, { q: 'How do you bring existing resources into Terraform?', a: 'Write import blocks (or use terraform import), generate or write the configuration, check that the plan shows only imports and no changes, then apply.' }]
    },
    'refactor-lifecycle': {
      facts: [['moved block', 'Records an address change so state follows without destroy/create (Terraform 1.1+)'], ['removed block', 'Stops managing a resource without destroying it (Terraform 1.7+)'], ['prevent_destroy', 'Plan fails if the resource would be destroyed'], ['create_before_destroy', 'Creates the replacement before deleting the old object'], ['ignore_changes', 'Ignores differences in listed attributes']],
      pitfalls: ['Renaming resources or module calls without moved blocks.', 'ignore_changes = all, which hides real drift.', 'Relying only on prevent_destroy: deleting the block from code removes the protection too.'],
      uses: ['Splitting a big file into modules without touching real resources.', 'Protecting databases, state buckets and DNS zones.', 'Zero-downtime certificate rotation.'],
      interview: [{ q: 'How do you rename a Terraform resource safely?', a: 'Rename it and add a moved block from the old to the new address; the plan should show the move and no add or destroy.' }, { q: 'What protects a production database from an accidental replace?', a: 'Several layers: lifecycle prevent_destroy, the provider\'s deletion_protection, a policy check that denies replacement, and reviewers who read every -/+.' }]
    },
    'aws-cdk': {
      facts: [['Construct', 'A building block in CDK: L1 (raw CloudFormation), L2 (curated), L3 (patterns)'], ['cdk synth', 'Produces CloudFormation templates in cdk.out'], ['cdk diff', 'Compares the synthesized template with the deployed stack'], ['cdk bootstrap', 'Creates the resources CDK needs in an account and region'], ['CDK for Terraform', 'A related project that generates Terraform from code; check its current status before adopting']],
      pitfalls: ['Changing a construct id, which changes the logical ID and can replace the resource.', 'Clever abstractions nobody else can read.', 'Skipping cdk diff because "it is just TypeScript".'],
      uses: ['AWS-focused teams that want tests, loops and types in infrastructure.', 'Reusable internal construct libraries.', 'Serverless apps where code and infrastructure live together.'],
      interview: [{ q: 'How does the CDK deploy resources?', a: 'Your program is run to synthesize CloudFormation templates; CloudFormation then creates or updates the stack and rolls back on failure.' }, { q: 'CDK or Terraform?', a: 'Terraform for multi-cloud or SaaS providers and a large module ecosystem; CDK for AWS-only teams who want a general-purpose language. Both need diffs, reviews and pipelines.' }]
    },
    'blast-radius': {
      facts: [['Blast radius', 'How much can break from one change'], ['Layered states', 'Separate states for network, data, platform and apps'], ['terraform_remote_state', 'Reads another state\'s outputs (read-only)'], ['Policy as code', 'Rules checked automatically on plans: OPA/Conftest, Sentinel, Checkov'], ['terraform show -json', 'Machine-readable plan for tools']],
      pitfalls: ['Splitting too much, so a simple change needs five applies in the right order.', 'Exposing all outputs and coupling layers tightly.', 'Policies so strict that teams learn to bypass them.'],
      uses: ['Platform teams owning network and IAM; product teams owning apps layers.', 'Denying public buckets, open SSH and database replacement in CI.', 'Separate cloud accounts per layer or environment.'],
      interview: [{ q: 'How would you split a large Terraform state?', a: 'By rate of change and ownership: network, data, platform, apps, per environment. Connect them through a small set of outputs, and move resources with moved blocks or state commands.' }, { q: 'What is policy as code good for?', a: 'Rules that must never break are checked by machines on every plan, consistently, with clear messages, instead of relying on reviewers to notice.' }]
    }
  });
})();
