/* Infrastructure as Code track: Real-world lessons (level 'pro'). Uses the stage kit window.IAK from core.js.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`, found by text with K.finder.
 * Every frame paints its full end state (K.lesson), so a jump lands on the same picture as playback.
 * Every class and id starts with iak- (CSS: core.css, realworld.css).
 * People, companies and figures are fictional examples. Laws, programmes and prices change: check official sources. */
(function () {
  'use strict';
  var K = window.IAK, box = K.box, chip = K.chip, note = K.note, F = K.field;
  var S = [];

  /* ======================= 1. DR drill: rebuild Tokyo in Osaka ======================= */
  var DR = [['network', 12], ['platform', 35], ['data restore', 95], ['apps', 20], ['DNS switch', 5]];
  var RTO = 240;
  var DR_TOTAL = DR.reduce(function (t, d) { return t + d[1]; }, 0);
  if (DR_TOTAL !== 167 || DR_TOTAL >= RTO) throw new Error('dr-osaka: data drifted');
  var C1 = { code: { src: [
    '# Hoshi Mart DR drill: Tokyo (ap-northeast-1) -> Osaka (ap-northeast-3)',
    '# target: back online within ' + RTO + ' min (RTO)',
    '',
    'variable "region" { default = "ap-northeast-1" }',
    'provider "aws" { region = var.region }',
    '',
    '# found in the drill:',
    '# 1) hard-coded AMI id only exists in Tokyo',
    'data "aws_ami" "web" {',
    '  most_recent = true',
    '  owners      = ["self"]',
    '  filter {',
    '    name   = "name"',
    '    values = ["hoshi-web-*"]',
    '  }',
    '}',
    '# 2) S3 bucket names are global: add the region to the name',
    '# 3) service quotas in Osaka were lower: request in advance',
    '# 4) IaC rebuilds infrastructure, not data: restore backups',
    '',
    '$ terraform apply -var region=ap-northeast-3 -var-file=dr.tfvars'
  ].join('\n') } };
  var L1 = K.finder(C1.code.src);
  var SCALE = 3, BX = [], bx = 20;
  DR.forEach(function (d) { BX.push(bx); bx += d[1] * SCALE; });
  if (bx - 20 !== 501) throw new Error('dr-osaka: scale drifted');
  var barHtml = DR.map(function (d, i) {
    var tone = i === 2 ? 'amber' : 'blue', w = d[1] * SCALE - 2;
    return LL.item('iak-o-t' + i, BX[i], 300, w >= 24 ? String(d[1]) : '', { w: w, cls: 'iak-tlbar ' + tone + ' hidden' });
  }).join('');
  var LEGEND = DR.map(function (d) { return d[0] + ' ' + d[1]; }).join(' · ');
  S.push(K.lesson({
    level: 'pro', id: 'dr-osaka', title: 'DR Drill: Rebuilding Tokyo in Osaka', pillar: 'Resilience', file: 'dr.tf', lang: 'hcl',
    tag: 'If the code is good, a region is <b>rebuildable</b>. A drill finds the hidden assumptions, such as region-bound IDs, global names, quotas and data, before a real outage does.',
    code: C1.code.src,
    ids: 'iak-o-tk iak-o-os iak-o-w iak-o-i0 iak-o-i1 iak-o-i2 iak-o-i3 iak-o-t0 iak-o-t1 iak-o-t2 iak-o-t3 iak-o-t4 iak-o-lg iak-o-sum iak-o-moral',
    html:
      K.svg(K.wire('iak-o-w', 'M 300 80 L 476 80')) +
      box('iak-o-tk', 20, 30, 280, '<div class="hd">Tokyo · ap-northeast-1</div><div class="iak-sub" id="iak-o-tks">primary · serving customers</div>', 'blue') +
      box('iak-o-os', 480, 30, 300, '<div class="hd">Osaka · ap-northeast-3</div><div class="iak-sub" id="iak-o-oss">empty · DR region</div>', 'gray') +
      note('iak-o-i0', 20, 130, 370, '<b>1</b> AMI id exists only in Tokyo → look it up with a data source', 'red') +
      note('iak-o-i1', 410, 130, 370, '<b>2</b> Bucket names are global → add the region to the name', 'red') +
      note('iak-o-i2', 20, 196, 370, '<b>3</b> Lower quotas in Osaka → request increases in advance', 'amber') +
      note('iak-o-i3', 410, 196, 370, '<b>4</b> Terraform rebuilds infrastructure, not data → restore backups', 'amber') +
      barHtml +
      chip('iak-o-sum', 20, 340, '', 'green') +
      K.lab('iak-o-lg', 20, 272, LEGEND + ' (min)') +
      K.moral('iak-o-moral', 'Practise the rebuild; the drill is cheaper than the outage'),
    frames: [
      { line: L1('# Hoshi Mart DR', '# target'), say: 'Hoshi Mart runs in <b>Tokyo</b>. The board asks: if Tokyo is down, can we serve from <b>Osaka</b> within ' + RTO + ' minutes?',
        on: 'iak-o-tk iak-o-os', flash: 'iak-o-os' },
      { line: L1('variable "region"', 'provider "aws"'), say: 'Because everything is code, the region is just a <b>variable</b>. In theory, one apply with a different region builds a copy.',
        plus: 'iak-o-w', cls: { 'iak-o-w': 'iak-wblue' } },
      { line: L1('# 1)', '}'), say: 'The first drill apply fails: an <b>AMI ID</b> is hard-coded, and AMI IDs differ per region. The fix is a data source that finds the image by name.',
        plus: 'iak-o-i0', cls: { 'iak-o-w': 'iak-wbad' }, tone: { 'iak-o-os': 'red' }, text: { 'iak-o-oss': 'apply failed' }, flash: 'iak-o-i0', wait: 4200 },
      { line: L1('# 2)'), say: 'Next: an S3 bucket name clashes. Bucket names are <b>global</b> across all regions, so the name must include the region.',
        plus: 'iak-o-i1', flash: 'iak-o-i1' },
      { line: L1('# 3)'), say: 'Then a <b>quota</b>: the Osaka account allows fewer instances than Tokyo. Quota increases take time, so request them before you need them.',
        plus: 'iak-o-i2', flash: 'iak-o-i2' },
      { line: L1('# 4)'), say: 'Most important: Terraform rebuilds <b>infrastructure, not data</b>. Databases come back from cross-region backups, and that is the slow part.',
        plus: 'iak-o-i3', flash: 'iak-o-i3', wait: 4200 },
      { line: L1('$ terraform apply -var region'), say: 'All four are handled, and the second drill works. Timed per layer: network, platform, then the <b>' + DR[2][1] + '-minute</b> data restore, apps and DNS.',
        tone: { 'iak-o-i0': 'green', 'iak-o-i1': 'green', 'iak-o-i2': 'green', 'iak-o-i3': 'green', 'iak-o-os': 'amber' }, plus: 'iak-o-t0 iak-o-t1 iak-o-t2 iak-o-t3 iak-o-t4 iak-o-lg', text: { 'iak-o-oss': 'rebuilding…' }, cls: { 'iak-o-w': 'iak-wblue', 'iak-o-t2': 'iak-hot' } },
      { line: L1('# target'), say: 'Total: <b>' + DR_TOTAL + ' minutes</b>, inside the ' + RTO + '-minute target. The data restore is ' + Math.round(DR[2][1] / DR_TOTAL * 100) + '% of it, so that is where to improve next.',
        plus: 'iak-o-sum', tone: { 'iak-o-os': 'green' }, text: { 'iak-o-oss': 'serving · drill passed', 'iak-o-sum': DR.map(function (d) { return d[1]; }).join(' + ') + ' = ' + DR_TOTAL + ' min ≤ ' + RTO + ' min' },
        cls: { 'iak-o-w': 'iak-wok', 'iak-o-t2': 'iak-hot' }, flash: 'iak-o-sum', wait: 4400 },
      { line: L1('# found in the drill'), say: 'Write the findings into code and the runbook, then run the drill again every half year.', plus: 'iak-o-moral', cls: { 'iak-o-t2': '' }, wait: 3600 }
    ]
  }));

  /* ======================= 2. A client project in Japan ======================= */
  var CORE_ACC = ['management', 'log-archive', 'audit', 'network'];
  var SYSTEMS = ['pos', 'ec', 'member'], STAGES = ['stg', 'prod'];
  var ACCOUNTS = CORE_ACC.length + SYSTEMS.length * STAGES.length;
  if (ACCOUNTS !== 10) throw new Error('jp-client: data drifted');
  var C2 = { code: { src: [
    '# Kaede Retail (fictional): AWS landing zone, built by an SI partner',
    '# accounts: ' + CORE_ACC.join(', '),
    '#           + ' + SYSTEMS.join(', ') + ' x ' + STAGES.join(', ') + ' = ' + ACCOUNTS + ' accounts',
    '',
    'module "account_ec_prod" {',
    '  source = "./modules/account"',
    '  name   = "kaede-ec-prod"',
    '  ou     = "workloads/prod"',
    '  region = "ap-northeast-1"',
    '}',
    '',
    '# change request (henko shinsei): PR link + plan output attached',
    '# approval: team lead -> client IT dept -> apply in the window',
    '# freeze: year-end and New Year period, no prod changes',
    '',
    '# parameter sheet generated from code, not typed by hand',
    '$ terraform show -json > state.json',
    '$ python make_param_sheet.py state.json   # -> Excel for the client',
    '',
    '# handover: README, module docs, runbook, who owns which state'
  ].join('\n') } };
  var L2 = K.finder(C2.code.src);
  var acc = function (id, x, y, name, tone) { return chip(id, x, y, name, tone); };
  var accHtml = CORE_ACC.map(function (a, i) { return acc('iak-j-a' + i, 20 + i * 130, 30, a, 'purple'); }).join('') +
    SYSTEMS.map(function (s, i) {
      return STAGES.map(function (st, j) { return acc('iak-j-s' + i + j, 20 + (i * 2 + j) * 126, 78, s + '-' + st, j ? 'blue' : 'gray'); }).join('');
    }).join('');
  var accIds = CORE_ACC.map(function (a, i) { return 'iak-j-a' + i; }).concat([].concat.apply([], SYSTEMS.map(function (s, i) { return STAGES.map(function (st, j) { return 'iak-j-s' + i + j; }); }))).join(' ');
  var FLOW = ['PR + plan', 'Team lead', 'Client IT', 'Apply window'];
  var flowHtml = FLOW.map(function (f, i) { return chip('iak-j-f' + i, 20 + i * 150, 176, (i + 1) + '. ' + f, 'gray'); }).join('');
  var flowIds = FLOW.map(function (f, i) { return 'iak-j-f' + i; }).join(' ');
  var flowTone = function (n) { var o = {}; FLOW.forEach(function (f, i) { o['iak-j-f' + i] = i < n ? 'green' : 'gray'; }); return o; };
  S.push(K.lesson({
    level: 'pro', id: 'jp-client', title: 'A Client Project in Japan', pillar: 'Client work', file: 'landing-zone.tf', lang: 'hcl',
    tag: 'In a Japanese SI project, IaC has to fit the client\'s way of working: <b>formal approvals</b>, <b>change freezes</b>, <b>parameter sheets</b> and a clean <b>handover</b>.',
    code: C2.code.src,
    ids: accIds + ' ' + flowIds + ' iak-j-cnt iak-j-fz iak-j-ps iak-j-ho iak-j-moral',
    html: accHtml + flowHtml +
      chip('iak-j-cnt', 20, 126, ACCOUNTS + ' accounts', 'blue') +
      box('iak-j-fz', 620, 124, 160, '<div class="hd">Freeze</div><div class="iak-sub">Year-end / New Year: no prod changes</div>', 'red') +
      box('iak-j-ps', 20, 226, 370, '<div class="hd">Parameter sheet</div>' + F('iak-j-p0', 'Source', 'terraform show -json') + F('iak-j-p1', 'Output', 'Excel, one row per setting') + F('iak-j-p2', 'Typed by hand', 'never'), 'amber') +
      box('iak-j-ho', 410, 226, 370, '<div class="hd">Handover pack</div>' + F('iak-j-h0', 'Code + module docs', 'Git') + F('iak-j-h1', 'Runbook', 'how to plan, apply, restore') + F('iak-j-h2', 'Owners', 'one team per state'), 'green') +
      K.moral('iak-j-moral', 'Fit IaC to the client\'s process: approvals, freezes, documents'),
    frames: [
      { line: L2('# Kaede Retail', '# accounts'), say: 'Kaede Retail, a fictional retailer, hires an SI partner to build its AWS foundation. First, shared accounts: management, log archive, audit and network.',
        on: CORE_ACC.map(function (a, i) { return 'iak-j-a' + i; }).join(' ') },
      { line: L2('#           +'), say: 'Then one account per system and stage: POS, EC and membership, each in stg and prod. ' + CORE_ACC.length + ' + ' + (SYSTEMS.length * STAGES.length) + ' = <b>' + ACCOUNTS + ' accounts</b>.',
        on: accIds + ' iak-j-cnt', flash: 'iak-j-cnt' },
      { line: L2('module "account_ec_prod"', '}'), say: 'Every account is a call of the same <b>account module</b>, with guardrails, logging and budgets built in. A new system is one more module block.',
        cls: { 'iak-j-s11': 'iak-hot' } },
      { line: L2('# change request'), say: 'Changes follow the client\'s <b>change request</b> process. The PR link and the plan output are attached as evidence.',
        plus: flowIds, tone: flowTone(1), cls: { 'iak-j-s11': '' } },
      { line: L2('# approval'), say: 'Approvals go up the chain: the team lead, then the client\'s IT department. Only then is apply allowed, in the agreed <b>window</b>.',
        tone: flowTone(4), flash: 'iak-j-f3', wait: 4200 },
      { line: L2('# freeze'), say: 'Retail clients often <b>freeze</b> production around year-end and New Year, their busiest season. Plan the roadmap around it; the pipeline can enforce it.',
        plus: 'iak-j-fz', flash: 'iak-j-fz' },
      { line: L2('# parameter sheet', 'make_param_sheet'), say: 'Japanese clients often expect a <b>parameter sheet</b>: every setting in a spreadsheet. Generate it from the code, so it is never out of date.',
        plus: 'iak-j-ps', cls: { 'iak-j-p2': 'iak-ok' }, flash: 'iak-j-ps', wait: 4200 },
      { line: L2('# handover'), say: 'At the end comes <b>handover</b>: code, module docs, a runbook and clear owners for each state, so the client\'s team can run it alone.',
        plus: 'iak-j-ho', flash: 'iak-j-ho' },
      { line: L2('# change request'), say: 'The code is the same anywhere; the process around it is local. Respect the process and use IaC to make it lighter.', plus: 'iak-j-moral', wait: 3800 }
    ]
  }));

  /* ======================= 3. From ClickOps to IaC: a migration plan ======================= */
  var INV = [['network', 40, 'high'], ['IAM', 70, 'high'], ['databases', 30, 'high'], ['compute', 120, 'mid'], ['storage', 80, 'low']];
  var FOUND = INV.reduce(function (t, r) { return t + r[1]; }, 0);
  var PER_WEEK = 60, WEEKS = Math.ceil(FOUND / PER_WEEK);
  var cum = []; INV.reduce(function (t, r) { cum.push(t + r[1]); return t + r[1]; }, 0);
  if (FOUND !== 340 || WEEKS !== 6 || cum[2] !== 140) throw new Error('clickops-migration: data drifted');
  var pct = function (n) { return Math.round(n / FOUND * 100); };
  var C3 = { code: { src: [
    '# Sakura Logistics (fictional): ' + FOUND + ' resources made by hand',
    '# week 0: inventory with tags, the billing report and an API scan',
    '#   network 40 · IAM 70 · databases 30 · compute 120 · storage 80',
    '# order: highest risk first (network, IAM, databases)',
    '',
    'import {',
    '  for_each = var.legacy_subnets          # Terraform 1.7+',
    '  to = aws_subnet.legacy[each.key]',
    '  id = each.value',
    '}',
    '',
    '# goal per batch: plan shows only imports, 0 to change',
    '# pace: about ' + PER_WEEK + ' resources a week -> ' + WEEKS + ' weeks',
    '',
    '# after the last batch: lock the console',
    '#   people: read-only; changes only through the pipeline',
    '#   break-glass role for emergencies, with an alert'
  ].join('\n'), pl: 'Plan: 40 to import, 0 to add, 0 to change, 0 to destroy.' } };
  var L3 = K.finder(C3.code.src);
  var invRow = function (k) { var r = INV[k]; return F('iak-g-r' + k, r[0] + ' · ' + r[2] + ' risk', String(r[1])); };
  S.push(K.lesson({
    level: 'pro', id: 'clickops-migration', title: 'From ClickOps to IaC: A Migration Plan', pillar: 'Adoption', file: 'migration.tf', lang: 'hcl',
    tag: 'An existing estate cannot be rewritten overnight. <b>Inventory</b> it, <b>import</b> in risk order with plans that show no changes, then <b>lock the console</b>.',
    code: C3.code.src,
    ids: 'iak-g-inv iak-g-imp iak-g-cov iak-g-n iak-g-lock iak-g-moral',
    html:
      box('iak-g-inv', 20, 30, 360, '<div class="hd">Inventory · ' + FOUND + ' resources</div>' + INV.map(function (r, k) { return invRow(k); }).join(''), 'gray') +
      box('iak-g-imp', 400, 30, 380, '<div class="hd">import { for_each }</div>' + K.code(C3.code.pl), 'purple') +
      K.bar('iak-g-cov', 400, 150, 380, 'Managed by Terraform: 0%', 'green') +
      note('iak-g-n', 400, 210, 380, '', 'blue') +
      box('iak-g-lock', 20, 290, 760, '<div class="hd">After the last batch</div>' + F('iak-g-l0', 'People', 'read-only in the console') +
        F('iak-g-l1', 'Changes', 'only through the pipeline') + F('iak-g-l2', 'Emergencies', 'break-glass role + alert'), 'blue') +
      K.moral('iak-g-moral', 'Inventory, import by risk, then close the side door'),
    frames: [
      { line: L3('# Sakura Logistics'), say: 'Sakura Logistics, a fictional company, built everything by hand. The new platform team wants it all in Terraform without breaking anything.',
        on: 'iak-g-inv', flash: 'iak-g-inv' },
      { line: L3('# week 0', '#   network'), say: 'Week 0 is an <b>inventory</b>: tags, the billing report and an API scan find ' + FOUND + ' resources in five groups.',
        cls: { 'iak-g-r0': 'iak-hot', 'iak-g-r1': 'iak-hot', 'iak-g-r2': 'iak-hot', 'iak-g-r3': 'iak-hot', 'iak-g-r4': 'iak-hot' } },
      { line: L3('# order'), say: 'Import in <b>risk order</b>: network, IAM and databases first, because a surprise there hurts most.',
        cls: { 'iak-g-r0': 'iak-bad', 'iak-g-r1': 'iak-bad', 'iak-g-r2': 'iak-bad' } },
      { line: L3('import {', '}'), say: 'Import blocks with <code>for_each</code> bring in many similar resources at once, as reviewed code.',
        plus: 'iak-g-imp', flash: 'iak-g-imp' },
      { line: L3('# goal per batch'), say: 'The rule for every batch: the plan shows <b>only imports</b> and 0 changes. Any change means the code does not yet match reality.',
        plus: 'iak-g-n', text: { 'iak-g-n': 'Batch rule: <b>0 to change</b>. If not, fix the code, not the cloud.' } },
      { line: L3('# pace'), say: 'High-risk groups done: ' + cum[2] + ' of ' + FOUND + ' resources, <b>' + pct(cum[2]) + '%</b> managed.',
        plus: 'iak-g-cov', css: { 'iak-g-covi': ['--w', pct(cum[2]) + '%'] }, text: { 'iak-g-covl': 'Managed by Terraform: ' + pct(cum[2]) + '%' },
        cls: { 'iak-g-r0': 'iak-ok', 'iak-g-r1': 'iak-ok', 'iak-g-r2': 'iak-ok' } },
      { line: L3('# pace'), say: 'At about ' + PER_WEEK + ' a week, ' + FOUND + ' resources take <b>' + WEEKS + ' weeks</b>. Compute and storage follow, and coverage reaches 100%.',
        css: { 'iak-g-covi': ['--w', '100%'] }, text: { 'iak-g-covl': 'Managed by Terraform: 100% · ' + WEEKS + ' weeks' },
        cls: { 'iak-g-r0': 'iak-ok', 'iak-g-r1': 'iak-ok', 'iak-g-r2': 'iak-ok', 'iak-g-r3': 'iak-ok', 'iak-g-r4': 'iak-ok' } },
      { line: L3('# after the last batch', 'break-glass'), say: 'Last, <b>close the side door</b>: console access becomes read-only, and a break-glass role covers real emergencies with an alert.',
        minus: 'iak-g-n', plus: 'iak-g-lock', flash: 'iak-g-lock', wait: 4200 },
      { line: L3('# Sakura Logistics'), say: 'Without that last step, drift starts again the next day.', plus: 'iak-g-moral', wait: 3400 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dr-osaka': {
      facts: [['RTO', 'Recovery time objective: how fast service must be back'], ['RPO', 'Recovery point objective: how much data loss is acceptable'], ['ap-northeast-3', 'The AWS Osaka region; ap-northeast-1 is Tokyo'], ['Region-bound IDs', 'AMI, KMS key and snapshot IDs differ per region'], ['Service quotas', 'Per-account, per-region limits; increases are requested in advance']],
      pitfalls: ['Assuming "it is all in code" means DR works, without ever running a drill.', 'Forgetting that data must be replicated or backed up across regions.', 'Hard-coded region names, ARNs and IDs inside modules.'],
      uses: ['Yearly or half-yearly DR drills for regulated or high-traffic systems.', 'Pilot-light setups: network and data ready in the DR region, compute created on demand.', 'Using drills to prove recovery times to auditors and management.'],
      interview: [{ q: 'How does IaC help disaster recovery?', a: 'Infrastructure can be rebuilt in another region from the same code, quickly and identically. Data still needs replication or backups, and the plan must be tested with drills.' }, { q: 'What usually breaks when you apply in a new region?', a: 'Hard-coded AMI or key IDs, globally unique names such as S3 buckets, lower service quotas, and services or instance types not offered there.' }]
    },
    'jp-client': {
      facts: [['Landing zone', 'A multi-account foundation with shared logging, security and network'], ['SIer', 'System integrator: a company that builds systems for clients, very common in Japan'], ['Change request (変更申請)', 'A formal request with evidence and approvals before production changes'], ['Parameter sheet (パラメータシート)', 'A spreadsheet listing every configuration value, often a delivery document'], ['Change freeze', 'A period with no production changes, e.g. year-end for retail']],
      pitfalls: ['Writing the parameter sheet by hand, so it drifts from reality after the first change.', 'Treating the approval process as an obstacle instead of designing the pipeline to produce its evidence.', 'Handing over code without runbooks or owners.'],
      uses: ['Attaching plan output and PR links to change requests.', 'Generating design documents and parameter sheets from state or code.', 'Pipeline rules that block applies during agreed freeze periods.'],
      interview: [{ q: 'How would you introduce Terraform at a client with a strict approval process?', a: 'Keep the process but feed it better evidence: each change request links a PR and its plan; apply runs from the pipeline only after recorded approvals, inside the agreed window.' }, { q: 'Why generate documents from code?', a: 'Hand-written documents go stale. Generated ones always match what is deployed, and they cost nothing to refresh after every change.' }]
    },
    'clickops-migration': {
      facts: [['Inventory', 'A full list of existing resources, from tags, billing and API scans'], ['import block with for_each', 'Imports many resources from a map (Terraform 1.7+)'], ['Zero-change plan', 'Proof that code matches reality after import'], ['Break-glass access', 'Emergency write access that is logged and alerted'], ['Service control policy (SCP)', 'An AWS Organizations policy that limits what accounts can do']],
      pitfalls: ['Importing everything in one big bang.', 'Changing resources during import "while we are at it".', 'Never removing console write access, so drift returns.'],
      uses: ['Adopting legacy accounts after a merger.', 'Moving a team from ClickOps to pull-request-based changes.', 'Proving coverage (managed / total) to management each week.'],
      interview: [{ q: 'How do you move an existing cloud estate into Terraform?', a: 'Inventory it, import in batches ordered by risk, require each batch to plan with zero changes, track coverage, then restrict console writes and keep a break-glass path.' }, { q: 'Why insist on zero-change plans during import?', a: 'Import should record reality, not change it. Any proposed change means the code is wrong, and applying it could break production.' }]
    }
  });
})();
