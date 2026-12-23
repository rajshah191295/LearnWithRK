/* AI Governance track — Advanced lessons (level 'adv'): Japan's approach, privacy rules and AI, AI management systems.
 * General education, not legal advice. Laws and standards are described at the level of structure, as of 2026.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: advanced.css (every class and id prefixed agv-b-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('ai-governance advanced: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var FIG = '<svg class="agv-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="agv-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="agv-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="agv-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="agv-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="agv-b-mo agv-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="agv-b-mo agv-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="agv-b-mo agv-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'agv-b-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'agv-b-hap agv-b-sad'); if (m) a.add(id, 'agv-b-' + m); };
  var li = function (text, kind) { return '<div class="agv-b-li' + (kind ? ' agv-b-' + kind : '') + '">' + text + '</div>'; };
  var jp = function (j, r) { return '<span class="agv-b-jp">' + j + '</span><span class="agv-b-ro">' + r + '</span>'; };
  var NOTICE = 'General education, not legal advice';

  var S = [];

  /* ======================= 1. Japan's approach to AI ======================= */
  var jaCode = [
    '# Japan’s approach to AI · as of 2026',
    NOTICE,
    '',
    '# Soft law first',
    '- Guidelines, not one strict AI rulebook',
    '- AI Guidelines for Business (AI事業者ガイドライン)',
    '- Three roles: developer, provider, user',
    '- Existing laws apply: APPI, copyright, …',
    '',
    '# A basic AI law',
    '- Promotes AI research, development and use',
    '- Sets up a government AI strategy body',
    '- A national AI plan; few direct penalties',
    '',
    '# Agile governance',
    '- Assess → design → operate → evaluate',
    '- Guidelines are living documents, updated',
    '',
    '# Compared with the EU AI Act',
    '- EU: binding duties by risk tier',
    '- Japan: guidance + promotion; self-checks',
    '',
    '# What a team in Japan does',
    '- Follow the guidelines for its role',
    '- Check APPI, copyright, sector rules',
    '- Record decisions; be ready to explain'
  ];
  var jaAt = finder(jaCode);
  /* the soft ↔ hard spectrum: bar from x0, width w; pins are 120 px wide */
  var JA_BAR = { x0: 90, w: 620, y: 132 };
  var JA_POS = { jp: 0.2, jpLaw: 0.34, eu: 0.84 };
  var jaPinX = function (f) { return JA_BAR.x0 + Math.round(f * JA_BAR.w) - 60; };
  if (!(jaPinX(JA_POS.jpLaw) + 120 < jaPinX(JA_POS.eu)) || jaPinX(JA_POS.jp) < 20) throw new Error('japan-approach: spectrum data');
  var JA_ROLES = [
    ['dev', 'Developer', 'builds AI models', 'safe data, testing, records', 'blue'],
    ['prov', 'Provider', 'puts AI into a service', 'explain it, monitor it, fix issues', 'purple'],
    ['user', 'Business user', 'uses AI at work', 'follow use rules, check outputs', 'green']
  ];
  var JA_LAWS = [
    ['APPI', 'personal data', 'blue'],
    ['Copyright Act', 'training data and outputs', 'purple'],
    ['Consumer rules', 'no misleading claims', 'amber'],
    ['Labour rules', 'fair hiring and work', 'green'],
    ['Sector rules', 'finance, health, …', 'gray']
  ];
  var JA_CYCLE = [
    ['Assess', 'risks, goals, who is affected', 'blue'],
    ['Design', 'rules and controls', 'purple'],
    ['Operate', 'run it, monitor it', 'green'],
    ['Evaluate', 'what worked? update', 'amber']
  ];
  /* Hikari Retail (fictional): a Tokyo shop using a support chatbot, i.e. an AI business user. 1 = done */
  var JA_CHECK = [
    ['Role named: business user of a chatbot', 1],
    ['Staff use rules based on the guidelines', 1],
    ['APPI: purpose of use covers chat logs', 1],
    ['Copyright check for generated images', 0],
    ['Customers told they are chatting with AI', 1],
    ['Decision log and a yearly review', 0]
  ];
  var JA_DONE = JA_CHECK.filter(function (c) { return c[1]; }).length;
  if (JA_DONE !== 4 || JA_CHECK.length !== 6) throw new Error('japan-approach: checklist data');
  var JA_SPEC = 'agv-b-j-bar agv-b-j-soft agv-b-j-hard agv-b-j-jp agv-b-j-eu';
  var JA_ALL = ['agv-b-j-hd', 'agv-b-j-doc', 'agv-b-j-side', 'agv-b-j-laws', 'agv-b-j-same', 'agv-b-j-law', 'agv-b-j-eu2', 'agv-b-j-jp2',
    'agv-b-j-chk', 'agv-b-j-cnt', 'agv-b-j-moral', 'agv-b-j-loop']
    .concat(JA_SPEC.split(' '), ids('agv-b-j-r', 3), ids('agv-b-j-rt', 3), ids('agv-b-j-c', 4));
  var jaHd = function (a, t, s) { a.text('agv-b-j-hd', t + (s ? '<small>' + s + '</small>' : '')); };
  var jaPins = function (a, law) {
    a.move('agv-b-j-jp', jaPinX(law ? JA_POS.jpLaw : JA_POS.jp), 76);
    a.move('agv-b-j-eu', jaPinX(JA_POS.eu), 76);
    a.text('agv-b-j-jp', 'Japan<small>' + (law ? 'guidelines + basic AI law' : 'guidelines') + '</small>');
  };
  var jaWires = function (a, on) { if (on) a.draw('agv-b-j-w0 agv-b-j-w1 agv-b-j-w2 agv-b-j-wb'); else a.rm('agv-b-j-w0 agv-b-j-w1 agv-b-j-w2 agv-b-j-wb', 'drawn'); };
  var jaCycle = function (a, k) { range(4).forEach(function (j) { a.rm('agv-b-j-c' + j, 'agv-b-on'); }); if (k >= 0) a.add('agv-b-j-c' + k, 'agv-b-on'); };
  S.push({
    level: 'adv', id: 'japan-approach', title: 'Japan’s Approach to AI', pillar: 'Regulation', file: 'japan-approach.md',
    tag: 'Japan leans on <b>soft law</b> — business guidelines plus a basic law that promotes AI — rather than one strict rulebook.',
    code: jaCode.join('\n'),
    html: svg(
      JA_CYCLE.map(function (c, k) { return k < 3 ? wire('agv-b-j-w' + k, 'M ' + (200 + k * 190) + ' 262 L ' + (226 + k * 190) + ' 262', {}) : ''; }).join('') +
      wire('agv-b-j-wb', 'M 690 304 L 690 334 L 120 334 L 120 308', {})) +
      I('agv-b-j-hd', 40, 10, '', { w: 600, cls: 'agv-b-strip purple hidden' }) +
      I('agv-b-j-bar', JA_BAR.x0, JA_BAR.y, '', { w: JA_BAR.w, cls: 'agv-b-bar hidden' }) +
      I('agv-b-j-soft', JA_BAR.x0, JA_BAR.y + 22, '◀ soft law · guidance', { cls: 'agv-b-end hidden' }) +
      I('agv-b-j-hard', JA_BAR.x0 + JA_BAR.w - 190, JA_BAR.y + 22, 'hard law · binding duties ▶', { w: 190, cls: 'agv-b-end hidden', style: 'text-align:right' }) +
      I('agv-b-j-jp', jaPinX(JA_POS.jp), 76, '', { w: 120, cls: 'agv-b-pin green hidden' }) +
      I('agv-b-j-eu', jaPinX(JA_POS.eu), 76, 'EU<small>AI Act</small>', { w: 120, cls: 'agv-b-pin red hidden' }) +
      I('agv-b-j-doc', 40, 196, '<div class="hd">AI Guidelines for Business</div>' +
        '<div>' + jp('AI事業者ガイドライン', 'AI jigyōsha gaidorain') + '</div>' +
        li('Issued by two ministries: <b>METI</b> and <b>MIC</b>') +
        li('Voluntary: no fines for skipping them') +
        li('First issued in 2024; updated over time'), { w: 350, cls: 'card green hidden' }) +
      I('agv-b-j-side', 420, 196, '', { w: 340, cls: 'card gray hidden' }) +
      JA_ROLES.map(function (r, k) {
        return fig('agv-b-j-r' + k, 140 + k * 240, 190, r[1], r[2], r[4]) +
          I('agv-b-j-rt' + k, 62 + k * 240, 300, '<b>' + r[1] + '</b> · ' + r[3], { w: 220, cls: 'agv-b-tag agv-b-sq ' + r[4] + ' hidden' });
      }).join('') +
      I('agv-b-j-laws', 30, 196, JA_LAWS.map(function (l) {
        return '<span class="chip ' + l[2] + '"><b>' + l[0] + '</b> ' + l[1] + '</span>';
      }).join(''), { w: 740, cls: 'agv-b-row hidden' }) +
      I('agv-b-j-same', 130, 262, '<div class="hd">No AI exemption</div><div class="agv-b-p">If something is unlawful without AI, it is still unlawful with AI. ' +
        'The guidelines sit <b>on top of</b> the laws that already apply.</div>', { w: 540, cls: 'card amber hidden' }) +
      I('agv-b-j-law', 40, 196, '<div class="hd">A basic AI law <small>as of 2026</small></div>' +
        '<div>' + jp('AI推進法', 'AI suishin-hō · common short name') + '</div>' +
        li('Promotes AI research, development and use') +
        li('Creates an AI strategy body in the Cabinet') +
        li('A national AI basic plan; government can study misuse and give guidance'), { w: 360, cls: 'card blue hidden' }) +
      JA_CYCLE.map(function (c, k) {
        return I('agv-b-j-c' + k, 40 + k * 190, 222, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 160, h: 82, cls: 'agv-b-box ' + c[2] + ' hidden' });
      }).join('') +
      I('agv-b-j-loop', 250, 342, '↻ repeat as technology and society change', { w: 300, cls: 'agv-b-tag gray hidden' }) +
      I('agv-b-j-eu2', 40, 196, '<div class="hd">EU · AI Act</div>' +
        li('A regulation: binding in every EU country') +
        li('Duties depend on the <b>risk tier</b>') +
        li('Some uses banned; high-risk uses need checks') +
        li('Fines for breaking the rules'), { w: 350, cls: 'card red hidden' }) +
      I('agv-b-j-jp2', 410, 196, '<div class="hd">Japan</div>' +
        li('Guidelines for developers, providers, users') +
        li('A basic law that <b>promotes</b> AI') +
        li('Companies self-check and explain') +
        li('Existing laws (APPI, copyright, …) apply'), { w: 350, cls: 'card green hidden' }) +
      I('agv-b-j-chk', 130, 70, '<div class="hd">Hikari Retail · chatbot governance check</div>' + JA_CHECK.map(function (c) {
        return li(c[0], c[1] ? 'ok' : 'part');
      }).join(''), { w: 420, cls: 'card blue hidden' }) +
      I('agv-b-j-cnt', 580, 150, '<div class="agv-b-cap">done</div><div class="agv-b-big">' + JA_DONE + ' / ' + JA_CHECK.length + '</div><div class="agv-b-note">2 items open → owner + date</div>', { w: 170, cls: 'card amber hidden' }) +
      moral('agv-b-j-moral', 'Soft law is not no law: follow the guidelines, obey existing laws, keep records'),
    steps: [
      { line: jaAt('# Japan’s approach', NOTICE), say: 'Countries govern AI on a spectrum: soft guidance at one end, binding rules at the other. As of 2026, Japan leans <b>soft</b>; the EU leans <b>hard</b>.', run: function (a) {
        jaHd(a, 'Two ways to govern AI', 'general education, not legal advice');
        jaPins(a, false); jaWires(a, false);
        paint(a, JA_ALL, 'agv-b-j-hd ' + JA_SPEC);
      }, wait: 3800 },
      { line: jaAt('- Guidelines, not', '- AI Guidelines'), say: 'Japan’s main tool is guidance: the government’s <b>AI Guidelines for Business</b>. They are voluntary, but customers and partners expect them.', run: function (a) {
        jaHd(a, 'Soft law first', 'guidance that companies choose to follow');
        jaPins(a, false); jaWires(a, false);
        a.text('agv-b-j-side', '<div class="hd">Why soft law?</div>' + li('AI changes fast; rules can lag') + li('Encourage use and innovation') + li('Firms adapt the guidance to their own risk'));
        paint(a, JA_ALL, 'agv-b-j-hd agv-b-j-doc agv-b-j-side ' + JA_SPEC);
      }, wait: 4000 },
      { line: jaAt('- Three roles'), say: 'The guidelines speak to <b>three roles</b>: those who develop AI, those who provide it in a service, and businesses that use it.', run: function (a) {
        jaHd(a, 'Who does what', 'one company can hold more than one role');
        jaWires(a, false);
        paint(a, JA_ALL, 'agv-b-j-hd ' + ids('agv-b-j-r', 3).join(' ') + ' ' + ids('agv-b-j-rt', 3).join(' '));
      }, wait: 3800 },
      { line: jaAt('- Existing laws'), say: 'Soft law sits on top of hard law: <b>APPI</b>, copyright, consumer, labour and sector rules all still apply to AI.', run: function (a) {
        jaHd(a, 'Existing laws still apply', 'AI is not a way around them');
        jaWires(a, false);
        paint(a, JA_ALL, 'agv-b-j-hd agv-b-j-laws agv-b-j-same');
      }, wait: 3800 },
      { line: jaAt('# A basic AI law', '- Promotes AI', '- Sets up', '- A national AI'), say: 'As of 2026, Japan also has a <b>basic AI law</b>. It mainly <b>promotes</b> AI and sets up a strategy body and a national plan — few direct penalties.', run: function (a) {
        jaHd(a, 'A basic AI law', 'moves Japan a little along the spectrum');
        jaPins(a, true); jaWires(a, false);
        a.text('agv-b-j-side', '<div class="hd">What it does not do</div>' + li('No EU-style risk tiers with fines') + li('No licence needed to build AI') + li('Details still come from guidance'));
        paint(a, JA_ALL, 'agv-b-j-hd agv-b-j-law agv-b-j-side ' + JA_SPEC);
      }, wait: 4200 },
      { line: jaAt('# Agile governance', '- Assess →', '- Guidelines are'), say: '<b>Agile governance</b>: assess, design, operate, evaluate — then go round again. The guidelines themselves are updated as AI changes.', run: function (a) {
        jaHd(a, 'Agile governance', 'a loop, not a one-time rule');
        jaCycle(a, -1);
        jaWires(a, true);
        paint(a, JA_ALL, 'agv-b-j-hd agv-b-j-loop ' + ids('agv-b-j-c', 4).join(' '));
        range(4).forEach(function (k) { a.later(300 + k * 550, function () { jaCycle(a, k); }); });
      }, wait: 4000 },
      { line: jaAt('# Compared with', '- EU: binding', '- Japan: guidance'), say: 'Side by side: the EU sets <b>binding duties by risk tier</b>; Japan offers <b>guidance and promotion</b> and expects self-checks.', run: function (a) {
        jaHd(a, 'EU and Japan, side by side', 'a company selling in both must meet the stricter one there');
        jaCycle(a, -1);
        jaWires(a, false);
        paint(a, JA_ALL, 'agv-b-j-hd agv-b-j-eu2 agv-b-j-jp2');
      }, wait: 4000 },
      { line: jaAt('# What a team', '- Follow the guidelines', '- Check APPI', '- Record decisions'), say: 'In practice: Hikari Retail names its role, writes use rules, checks APPI and copyright, tells customers — and has <b>' + JA_DONE + ' of ' + JA_CHECK.length + '</b> items done.', run: function (a) {
        jaWires(a, false);
        paint(a, JA_ALL, 'agv-b-j-chk agv-b-j-cnt');
      }, wait: 4400 },
      { say: 'Lighter rules do not mean no rules. Follow the guidance, obey the laws that already apply, and <b>keep records</b> so you can explain.', run: function (a) {
        jaWires(a, false);
        paint(a, JA_ALL, 'agv-b-j-chk agv-b-j-cnt agv-b-j-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Privacy rules and AI ======================= */
  var pvCode = [
    '# Privacy rules meet AI',
    NOTICE,
    '',
    '# Shared principles (GDPR · APPI)',
    '- A clear purpose, told to people',
    '- GDPR: a lawful basis for each use',
    '- APPI: state the purpose of use',
    '- Minimise: only the data you need',
    '- Accurate, secure, not kept forever',
    '- Rights: access, correct, delete, object',
    '- Cross-border transfers need care',
    '',
    '# Where AI adds risk',
    '- Training sets can hold personal data',
    '- Models can memorise and repeat it',
    '- Inferences about people are personal too',
    '- Automated decisions about people',
    '',
    '# Controls',
    '- Map data flows; write down the purpose',
    '- Mask or drop fields you don’t need',
    '- Impact assessment (DPIA) for high risk',
    '- A process for rights requests',
    '- Check transfers and vendor terms'
  ];
  var pvAt = finder(pvCode);
  var PV_PIPE = [['Collect', 'support tickets', 'blue'], ['Store', 'ticket database', 'purple'], ['Train', 'summary model', 'amber'], ['Use', 'summaries for staff', 'green']];
  /* fields in a ticket: [name, why, keep?] — purpose: help staff answer tickets faster */
  var PV_FIELDS = [
    ['name', 'not needed for a summary', 0],
    ['email', 'not needed', 0],
    ['account_no', 'not needed; high risk', 0],
    ['phone', 'not needed', 0],
    ['message', 'needed · names masked', 1],
    ['product', 'needed for routing', 1]
  ];
  var PV_KEEP = PV_FIELDS.filter(function (f) { return f[2]; }).length;
  if (PV_KEEP !== 2 || PV_FIELDS.length !== 6) throw new Error('privacy-ai: field data');
  var PV_ALL = ['agv-b-p-hd', 'agv-b-p-side', 'agv-b-p-gdpr', 'agv-b-p-appi', 'agv-b-p-purp', 'agv-b-p-flds', 'agv-b-p-kept', 'agv-b-p-store',
    'agv-b-p-aiko', 'agv-b-p-bub', 'agv-b-p-req', 'agv-b-p-mem', 'agv-b-p-inf', 'agv-b-p-a0', 'agv-b-p-a1', 'agv-b-p-a2', 'agv-b-p-adm',
    'agv-b-p-tok', 'agv-b-p-eu', 'agv-b-p-ven', 'agv-b-p-xb', 'agv-b-p-ctl', 'agv-b-p-moral']
    .concat(ids('agv-b-p-s', 4), ids('agv-b-p-t', 4));
  var PV_PIPEIDS = ids('agv-b-p-s', 4).join(' ');
  var pvHd = function (a, t) { a.text('agv-b-p-hd', t); };
  var pvOn = function (a, k) { range(4).forEach(function (j) { a.rm('agv-b-p-s' + j, 'agv-b-on agv-b-dim'); if (k >= 0 && j !== k) a.add('agv-b-p-s' + j, 'agv-b-dim'); }); if (k >= 0) a.add('agv-b-p-s' + k, 'agv-b-on'); };
  var pvFields = function (a, cut) { PV_FIELDS.forEach(function (f, k) { a.rm('agv-b-p-f' + k, 'agv-b-cut'); if (cut && !f[2]) a.add('agv-b-p-f' + k, 'agv-b-cut'); }); };
  var pvTags = function (a, on, texts, tones) {
    range(4).forEach(function (k) { if (texts[k]) { a.text('agv-b-p-t' + k, texts[k]); tone(a, 'agv-b-p-t' + k, tones[k]); } });
    return on;
  };
  var pvArrows = function (a, on) { if (on) a.draw('agv-b-p-w0 agv-b-p-w1 agv-b-p-w2'); else a.rm('agv-b-p-w0 agv-b-p-w1 agv-b-p-w2', 'drawn'); };
  var pvMap = function (a, on) { if (on) a.draw('agv-b-p-x0 agv-b-p-x1'); else a.rm('agv-b-p-x0 agv-b-p-x1', 'drawn'); };
  var pvAdm = function (a, on) { if (on) a.draw('agv-b-p-d0 agv-b-p-d1'); else a.rm('agv-b-p-d0 agv-b-p-d1', 'drawn'); };
  S.push({
    level: 'adv', id: 'privacy-ai', title: 'Privacy Rules and AI (GDPR, APPI)', pillar: 'Privacy', file: 'privacy-ai.md',
    tag: 'Follow personal data through an AI system and apply the <b>shared principles</b> of GDPR and Japan’s APPI at each stage.',
    code: pvCode.join('\n'),
    html: svg(
      range(3).map(function (k) { return wire('agv-b-p-w' + k, 'M ' + (190 + k * 190) + ' 98 L ' + (226 + k * 190) + ' 98', {}); }).join('') +
      wire('agv-b-p-x0', 'M 200 272 L 326 216', {}) + wire('agv-b-p-x1', 'M 200 286 L 326 330', {}) +
      wire('agv-b-p-d0', 'M 200 262 L 286 262', {}) + wire('agv-b-p-d1', 'M 446 262 L 532 262', {})) +
      I('agv-b-p-hd', 40, 10, '', { w: 600, cls: 'agv-b-strip blue hidden' }) +
      PV_PIPE.map(function (p, k) {
        return I('agv-b-p-s' + k, 40 + k * 190, 66, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 150, h: 64, cls: 'agv-b-box ' + p[2] + ' hidden' }) +
          I('agv-b-p-t' + k, 40 + k * 190, 138, '', { w: 150, cls: 'agv-b-tag gray hidden' });
      }).join('') +
      I('agv-b-p-side', 130, 186, '<div class="hd">Sora Bank (fictional)</div><div class="agv-b-p">Builds an AI that <b>summarises support tickets</b> for staff. ' +
        'Customers write from <b>Japan</b> (APPI applies) and the <b>EU</b> (GDPR applies).</div>' +
        '<div class="agv-b-note">Two laws, many shared ideas: purpose, minimisation, security, rights, transfers.</div>', { w: 540, cls: 'card gray hidden' }) +
      I('agv-b-p-gdpr', 40, 180, '<div class="hd">GDPR · EU</div>' +
        li('A <b>lawful basis</b> for each use: consent, contract, legal duty, vital interests, public task or legitimate interests') +
        li('Tell people in a privacy notice'), { w: 350, cls: 'card blue hidden' }) +
      I('agv-b-p-appi', 410, 180, '<div class="hd">APPI · Japan</div>' +
        '<div>' + jp('利用目的', 'riyō mokuteki · purpose of use') + '</div>' +
        li('State the purpose as clearly as you can; tell people or publish it') +
        li('Sharing with third parties usually needs consent'), { w: 350, cls: 'card purple hidden' }) +
      I('agv-b-p-purp', 150, 344, 'Sora Bank purpose: “help staff answer tickets faster”', { w: 500, cls: 'agv-b-tag green hidden' }) +
      I('agv-b-p-flds', 130, 186, '<div class="hd">Ticket fields · keep only what the purpose needs</div><div class="agv-b-fields">' +
        PV_FIELDS.map(function (f, k) { return '<div id="agv-b-p-f' + k + '" class="agv-b-fld ' + (f[2] ? 'green' : 'gray') + '">' + f[0] + '<small>' + f[1] + '</small></div>'; }).join('') +
        '</div>', { w: 540, cls: 'card gray hidden' }) +
      I('agv-b-p-kept', 250, 344, 'kept ' + PV_KEEP + ' of ' + PV_FIELDS.length + ' fields', { w: 300, cls: 'agv-b-tag green hidden' }) +
      I('agv-b-p-store', 130, 186, '<div class="hd"><span class="agv-b-lock">🔒</span> Storing it</div>' +
        li('<b>Secure</b>: encrypted, access by role, access logged') +
        li('<b>Accurate</b>: fix data when a customer corrects it') +
        li('<b>Not forever</b>: Sora Bank deletes raw tickets after 24 months (its own rule)') +
        '<div class="agv-b-note">APPI and GDPR both expect security measures and a way to fix wrong data.</div>', { w: 540, cls: 'card purple hidden' }) +
      fig('agv-b-p-aiko', 70, 262, 'Aiko', 'customer', 'blue') +
      I('agv-b-p-bub', 30, 186, '“Please delete my data.”', { w: 220, cls: 'agv-b-bub agv-b-bl blue hidden' }) +
      I('agv-b-p-req', 290, 180, '<div class="hd">Handling the request</div>' +
        li('Ticket store: 3 tickets found → deleted', 'ok') +
        li('Training set: found → removed before the next training run', 'ok') +
        li('Model v3: you cannot edit weights → retrain on schedule, filter outputs', 'part') +
        '<div class="agv-b-note">Answer within the time the law sets (GDPR: usually one month).</div>', { w: 470, cls: 'card blue hidden' }) +
      I('agv-b-p-mem', 40, 186, '<div class="hd">Memorisation</div><div class="agv-b-p">A summary repeats a customer’s account number word for word.</div>' +
        li('Mask numbers before training') + li('Filter outputs for IDs'), { w: 350, cls: 'card red hidden' }) +
      I('agv-b-p-inf', 410, 186, '<div class="hd">Inference</div><div class="agv-b-p">The model adds: “customer may be in money trouble”. A guess about a person is personal data too.</div>' +
        li('Don’t generate it unless the purpose needs it'), { w: 350, cls: 'card amber hidden' }) +
      I('agv-b-p-a0', 60, 226, '<b>AI suggests</b><small>“close this account”</small>', { w: 140, h: 72, cls: 'agv-b-box amber hidden' }) +
      I('agv-b-p-a1', 290, 226, '<b>Person reviews</b><small>real check, can overrule</small>', { w: 156, h: 72, cls: 'agv-b-box green hidden' }) +
      I('agv-b-p-a2', 536, 226, '<b>Decision</b><small>customer can ask why</small>', { w: 150, h: 72, cls: 'agv-b-box blue hidden' }) +
      I('agv-b-p-adm', 110, 318, 'GDPR has special rules for decisions made <b>only</b> by a machine that seriously affect people', { w: 580, cls: 'agv-b-tag agv-b-sq amber hidden' }) +
      I('agv-b-p-tok', 50, 248, '<b>Tokyo</b><small>Sora Bank · tickets</small>', { w: 150, h: 64, cls: 'agv-b-box purple hidden' }) +
      I('agv-b-p-eu', 330, 186, '<b>EU office</b><small>EU ⇄ Japan: mutual adequacy</small>', { w: 190, h: 60, cls: 'agv-b-box blue hidden' }) +
      I('agv-b-p-ven', 330, 300, '<b>Cloud AI vendor</b><small>servers in another country</small>', { w: 190, h: 60, cls: 'agv-b-box amber hidden' }) +
      I('agv-b-p-xb', 544, 186, '<div class="hd">Before a transfer</div>' +
        li('Where will it be stored and processed?') +
        li('APPI: foreign transfers need consent or equivalent safeguards') +
        li('GDPR: adequacy or safeguards such as standard contract clauses'), { w: 226, cls: 'card gray hidden' }) +
      I('agv-b-p-ctl', 130, 176, '<div class="hd">Sora Bank’s privacy controls for the AI</div>' +
        li('Data flow map + written purpose', 'ok') + li('Fields minimised and masked', 'ok') +
        li('DPIA done: high-risk use (many customers, AI)', 'ok') + li('Rights-request process reaches the training data', 'ok') +
        li('Transfers and vendor terms checked', 'ok'), { w: 540, cls: 'card green hidden' }) +
      moral('agv-b-p-moral', 'Same principles, every stage: purpose, minimum data, security, rights, transfers'),
    steps: [
      { line: pvAt('# Privacy rules meet AI', NOTICE), say: 'Personal data moves through an AI system: <b>collect → store → train → use</b>. Privacy rules apply at every stage.', run: function (a) {
        pvHd(a, 'Follow the data through the AI system');
        pvOn(a, -1); pvArrows(a, true); pvMap(a, false); pvAdm(a, false);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-side ' + PV_PIPEIDS);
        a.send('agv-b-p-s0', 'agv-b-p-s1', 'tickets');
        a.later(800, function () { a.send('agv-b-p-s1', 'agv-b-p-s2', 'data'); });
        a.later(1600, function () { a.send('agv-b-p-s2', 'agv-b-p-s3', 'summary'); });
      }, wait: 4200 },
      { line: pvAt('# Shared principles', '- A clear purpose', '- GDPR: a lawful', '- APPI: state'), say: 'Before collecting: a <b>clear purpose</b>. GDPR also needs a <b>lawful basis</b>; APPI asks you to state the <b>purpose of use</b> and tell people.', run: function (a) {
        pvHd(a, 'Collect · purpose first');
        pvOn(a, 0); pvArrows(a, true); pvMap(a, false); pvAdm(a, false);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-gdpr agv-b-p-appi agv-b-p-purp ' + PV_PIPEIDS);
      }, wait: 4400 },
      { line: pvAt('- Minimise', '- Mask or drop'), say: '<b>Minimise</b>: a summary does not need name, email, account or phone. Keep ' + PV_KEEP + ' of ' + PV_FIELDS.length + ' fields and mask names inside the text.', run: function (a) {
        pvHd(a, 'Collect · only what the purpose needs');
        pvOn(a, 0); pvArrows(a, true); pvMap(a, false); pvAdm(a, false); pvFields(a, false);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-flds ' + PV_PIPEIDS);
        a.later(900, function () { pvFields(a, true); a.show('agv-b-p-kept'); });
      }, wait: 4200 },
      { line: pvAt('- Accurate, secure'), say: 'While stored: keep it <b>secure</b>, keep it <b>accurate</b>, and <b>don’t keep it forever</b> — set a retention period and follow it.', run: function (a) {
        pvHd(a, 'Store · secure, accurate, time-limited');
        pvOn(a, 1); pvArrows(a, true); pvMap(a, false); pvAdm(a, false); pvFields(a, true);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-store ' + PV_PIPEIDS);
      }, wait: 4000 },
      { line: pvAt('- Rights:', '- A process for rights'), say: 'People have <b>rights</b>: access, correction, deletion, objection. With AI, the request must reach the <b>training data</b> too.', run: function (a) {
        pvHd(a, 'Rights · the request must reach every copy');
        pvOn(a, -1); pvArrows(a, true); pvMap(a, false); pvAdm(a, false);
        pvTags(a, 1, ['', 'found ✓', 'found ✓', 'filter outputs'], ['', 'green', 'green', 'amber']);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-aiko agv-b-p-bub agv-b-p-req agv-b-p-t1 agv-b-p-t2 agv-b-p-t3 ' + PV_PIPEIDS);
      }, wait: 4600 },
      { line: pvAt('# Where AI adds risk', '- Training sets', '- Models can', '- Inferences'), say: 'AI adds new risks: a model can <b>memorise</b> and repeat personal data, and its <b>guesses about people</b> are personal data too.', run: function (a) {
        pvHd(a, 'Train and use · new AI risks');
        pvOn(a, 2); pvArrows(a, true); pvMap(a, false); pvAdm(a, false);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-mem agv-b-p-inf ' + PV_PIPEIDS);
      }, wait: 4400 },
      { line: pvAt('- Automated decisions'), say: 'If AI output feeds a <b>decision about a person</b>, keep a real human review — GDPR has special rules for decisions made only by a machine.', run: function (a) {
        pvHd(a, 'Use · decisions about people');
        pvOn(a, 3); pvArrows(a, true); pvMap(a, false); pvAdm(a, true);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-a0 agv-b-p-a1 agv-b-p-a2 agv-b-p-adm ' + PV_PIPEIDS);
      }, wait: 4200 },
      { line: pvAt('- Cross-border', '- Check transfers'), say: 'Data leaving the country needs care. The EU and Japan recognise each other as <b>adequate</b>; other transfers need consent or safeguards.', run: function (a) {
        pvHd(a, 'Transfers · where does the data go?');
        pvOn(a, -1); pvArrows(a, false); pvMap(a, true); pvAdm(a, false);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-tok agv-b-p-eu agv-b-p-ven agv-b-p-xb');
      }, wait: 4400 },
      { line: pvAt('# Controls', '- Map data flows', '- Impact assessment'), say: 'Put it together: map the flow, minimise, run a <b>DPIA</b> for high-risk use, make rights requests work, check transfers.', run: function (a) {
        pvHd(a, 'Controls · one checklist for both laws');
        pvOn(a, -1); pvArrows(a, false); pvMap(a, false); pvAdm(a, false);
        paint(a, PV_ALL, 'agv-b-p-hd agv-b-p-ctl agv-b-p-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. AI management systems (ISO/IEC 42001) ======================= */
  var amCode = [
    '# AI management system (AIMS)',
    'ISO/IEC 42001 · published 2023',
    NOTICE,
    '',
    '# What it is',
    '- A way to run all your AI well, every year',
    '- Not a test of one model',
    '- Same shape as ISO 9001 and ISO/IEC 27001',
    '- Can be certified by an audit body',
    '',
    '# Plan',
    '- Scope: which AI systems, which roles',
    '- Leadership: AI policy, roles, resources',
    '- AI risk and impact assessments',
    '- Objectives you can measure',
    '',
    '# Do',
    '- Controls: data, lifecycle, suppliers',
    '- Competence, training, documents',
    '',
    '# Check',
    '- Monitor; internal audit',
    '- Management review',
    '',
    '# Act',
    '- Fix nonconformities; improve; repeat'
  ];
  var amAt = finder(amCode);
  var AM_PDCA = [['Plan', 'scope, policy, risks', 'blue', 40, 90], ['Do', 'controls, training', 'green', 220, 90], ['Check', 'monitor, audit', 'amber', 220, 230], ['Act', 'fix, improve', 'purple', 40, 230]];
  var AM_CLAUSES = ['Context', 'Leadership', 'Planning', 'Support', 'Operation', 'Evaluation', 'Improvement'];
  /* Nimbus Insurance (fictional): AI systems and whether they are in the first scope */
  var AM_SYS = [['Claims triage model', 1], ['Customer chatbot', 1], ['Fraud alerts', 1], ['Internal writing assistant', 0], ['HR CV screener (paused)', 0]];
  var AM_SCOPE = AM_SYS.filter(function (s) { return s[1]; }).length;
  var AM_TRAIN = { done: 42, staff: 45 };
  var AM_AUDIT = { checks: 20, nc: 3, after: 1 };
  var pct = function (n, d) { return Math.round(100 * n / d); };
  var AM_TP = pct(AM_TRAIN.done, AM_TRAIN.staff), AM_A1 = pct(AM_AUDIT.checks - AM_AUDIT.nc, AM_AUDIT.checks), AM_A2 = pct(AM_AUDIT.checks - AM_AUDIT.after, AM_AUDIT.checks);
  if (AM_SCOPE !== 3 || AM_TP !== 93 || AM_A1 !== 85 || AM_A2 !== 95) throw new Error('ai-management-system: data');
  var AM_WHEEL = 'agv-b-m-hub ' + ids('agv-b-m-q', 4).join(' ');
  var AM_ALL = ['agv-b-m-hd', 'agv-b-m-hub', 'agv-b-m-r', 'agv-b-m-one', 'agv-b-m-sys', 'agv-b-m-moral', 'agv-b-m-cert', 'agv-b-m-ceo', 'agv-b-m-own']
    .concat(ids('agv-b-m-q', 4));
  var amHd = function (a, t, s) { a.text('agv-b-m-hd', t + (s ? '<small>' + s + '</small>' : '')); };
  var amQ = function (a, k) {
    range(4).forEach(function (j) { a.rm('agv-b-m-q' + j, 'agv-b-on agv-b-dim'); if (k >= 0 && j !== k) a.add('agv-b-m-q' + j, 'agv-b-dim'); });
    if (k >= 0) a.add('agv-b-m-q' + k, 'agv-b-on');
    if (k >= 0) a.draw('agv-b-m-a0 agv-b-m-a1 agv-b-m-a2 agv-b-m-a3'); else a.rm('agv-b-m-a0 agv-b-m-a1 agv-b-m-a2 agv-b-m-a3', 'drawn');
  };
  var amR = function (a, html, t) { a.text('agv-b-m-r', html); tone(a, 'agv-b-m-r', t); };
  var meter = function (v, t) { return '<div class="agv-b-meter ' + (t || 'green') + '"><i style="width:' + v + '%"></i></div>'; };
  var kv = function (k, v, t) { return '<div class="agv-b-kv ' + (t || '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; };
  S.push({
    level: 'adv', id: 'ai-management-system', title: 'AI Management Systems (ISO/IEC 42001)', pillar: 'Standards', file: 'aims.md',
    tag: 'An <b>AI management system</b> turns governance into a yearly plan–do–check–act loop that an auditor can verify.',
    code: amCode.join('\n'),
    html: svg(
      wire('agv-b-m-a0', 'M 160 130 L 216 130', {}) + wire('agv-b-m-a1', 'M 280 170 L 280 226', {}) +
      wire('agv-b-m-a2', 'M 220 270 L 164 270', {}) + wire('agv-b-m-a3', 'M 100 230 L 100 174', {})) +
      I('agv-b-m-hd', 40, 10, '', { w: 600, cls: 'agv-b-strip purple hidden' }) +
      AM_PDCA.map(function (q, k) {
        return I('agv-b-m-q' + k, q[3], q[4], '<b>' + q[0] + '</b><small>' + q[1] + '</small>', { w: 120, h: 80, cls: 'agv-b-box ' + q[2] + ' hidden' });
      }).join('') +
      I('agv-b-m-hub', 156, 166, 'AIMS<small>42001</small>', { w: 68, h: 68, cls: 'agv-b-hub hidden' }) +
      I('agv-b-m-r', 380, 70, '', { w: 390, cls: 'card gray hidden' }) +
      I('agv-b-m-one', 40, 330, '<span class="chip red">one-off review: one model, one day</span><span class="chip green">management system: all AI, every year</span>', { w: 730, cls: 'agv-b-row hidden' }) +
      I('agv-b-m-sys', 40, 330, '', { w: 730, cls: 'agv-b-row hidden' }) +
      fig('agv-b-m-ceo', 70, 318, 'Hana', 'CEO · signs AI policy', 'purple') +
      fig('agv-b-m-own', 240, 318, 'Leo', 'AIMS manager', 'blue') +
      I('agv-b-m-cert', 420, 262, '<div class="agv-b-cap">certificate (illustration)</div><b>Nimbus Insurance</b><small>AI management system · ISO/IEC 42001<br>scope: claims triage, chatbot, fraud alerts</small>', { w: 330, cls: 'agv-b-cert hidden' }) +
      moral('agv-b-m-moral', 'Governance that repeats every year — and leaves evidence each time'),
    steps: [
      { line: amAt('# AI management system', 'ISO/IEC 42001', NOTICE), say: 'A one-off review checks one model once. An <b>AI management system</b> (AIMS) runs governance for <b>all</b> your AI, in a loop, every year.', run: function (a) {
        amHd(a, 'From one-off reviews to a system', 'ISO/IEC 42001 · general education, not legal advice');
        amQ(a, -1);
        amR(a, '<div class="hd">Nimbus Insurance (fictional)</div><div class="agv-b-p">Uses AI for claims, chat and fraud alerts. Customers ask: “How do you <b>control</b> your AI?” A pile of one-off reviews is hard to show; a <b>system</b> is easier to prove.</div>', 'gray');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r agv-b-m-one ' + AM_WHEEL);
      }, wait: 4200 },
      { line: amAt('- A way to run', '- Not a test', '- Same shape'), say: 'ISO/IEC 42001 has the <b>same shape</b> as ISO 9001 (quality) and ISO/IEC 27001 (security), so it fits beside systems many firms already run.', run: function (a) {
        amHd(a, 'The same skeleton as other ISO systems', 'context → leadership → … → improvement');
        amQ(a, -1);
        a.text('agv-b-m-sys', AM_CLAUSES.map(function (c, k) { return '<span class="chip ' + ['blue', 'purple', 'blue', 'green', 'green', 'amber', 'purple'][k] + '">' + (k + 1) + ' ' + c + '</span>'; }).join(''));
        amR(a, '<div class="hd">One family, three topics</div>' + li('<b>ISO 9001</b> · quality management') + li('<b>ISO/IEC 27001</b> · information security') + li('<b>ISO/IEC 42001</b> · AI management') +
          '<div class="agv-b-note">Shared structure: one audit team can often check them together.</div>', 'blue');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r agv-b-m-sys ' + AM_WHEEL);
      }, wait: 4200 },
      { line: amAt('# Plan', '- Scope:'), say: '<b>Plan</b> starts with scope: Nimbus puts ' + AM_SCOPE + ' of its ' + AM_SYS.length + ' AI systems in the first scope and says why the others are out.', run: function (a) {
        amHd(a, 'Plan · scope');
        amQ(a, 0);
        amR(a, '<div class="hd">Nimbus AI systems <small>first scope</small></div>' + AM_SYS.map(function (s) { return li(s[0] + (s[1] ? '' : ' — later'), s[1] ? 'ok' : 'part'); }).join('') +
          kv('in scope', AM_SCOPE + ' / ' + AM_SYS.length, 'blue'), 'blue');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r ' + AM_WHEEL);
      }, wait: 4200 },
      { line: amAt('- Leadership'), say: '<b>Leadership</b>: top management signs an AI policy, names roles and gives the work time and budget.', run: function (a) {
        amHd(a, 'Plan · leadership');
        amQ(a, 0);
        amR(a, '<div class="hd">Who owns it</div>' + li('<b>AI policy</b> signed by the CEO') + li('<b>AIMS manager</b> runs the system') + li('An <b>owner</b> for each AI system') + li('Time and budget agreed for the year'), 'purple');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r agv-b-m-ceo agv-b-m-own ' + AM_WHEEL);
      }, wait: 4000 },
      { line: amAt('- AI risk and impact', '- Objectives'), say: 'Then <b>risk and impact assessments</b> for each system, and <b>objectives</b> you can measure.', run: function (a) {
        amHd(a, 'Plan · risks and objectives');
        amQ(a, 0);
        amR(a, '<div class="hd">Risks → controls → objectives</div>' + li('Claims triage: unfair outcomes → fairness tests', 'part') + li('Chatbot: wrong answers → human handover', 'part') +
          '<div class="agv-b-cap" style="margin-top:8px">objectives</div>' + li('100% of in-scope systems assessed') + li('Every model change approved before release'), 'blue');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r ' + AM_WHEEL);
      }, wait: 4200 },
      { line: amAt('# Do', '- Controls:', '- Competence'), say: '<b>Do</b>: run the controls — data quality, lifecycle approvals, supplier checks — and train people. ' + AM_TRAIN.done + ' of ' + AM_TRAIN.staff + ' staff trained = ' + AM_TP + '%.', run: function (a) {
        amHd(a, 'Do · controls and competence');
        amQ(a, 1);
        amR(a, '<div class="hd">Running the controls</div>' + li('Data: source, quality, personal data checked', 'ok') + li('Lifecycle: approve, release, monitor, retire', 'ok') + li('Suppliers: AI vendors assessed', 'ok') +
          kv('staff trained', AM_TRAIN.done + ' / ' + AM_TRAIN.staff + ' = ' + AM_TP + '%', 'green') + meter(AM_TP, 'green'), 'green');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r ' + AM_WHEEL);
      }, wait: 4400 },
      { line: amAt('# Check', '- Monitor', '- Management review'), say: '<b>Check</b>: an internal audit runs ' + AM_AUDIT.checks + ' checks and finds ' + AM_AUDIT.nc + ' <b>nonconformities</b> — ' + AM_A1 + '% conform. Leaders review the results.', run: function (a) {
        amHd(a, 'Check · internal audit and management review');
        amQ(a, 2);
        amR(a, '<div class="hd">Internal audit <small>' + AM_AUDIT.checks + ' checks</small></div>' + li('Chatbot model changed without approval', 'no') + li('Fraud model: monitoring alerts not reviewed', 'no') + li('3 staff missed training', 'no') +
          kv('conform', (AM_AUDIT.checks - AM_AUDIT.nc) + ' / ' + AM_AUDIT.checks + ' = ' + AM_A1 + '%', 'amber') + meter(AM_A1, 'amber'), 'amber');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r ' + AM_WHEEL);
      }, wait: 4400 },
      { line: amAt('# Act', '- Fix nonconformities'), say: '<b>Act</b>: fix the <b>cause</b>, not just the symptom. A re-check finds ' + AM_AUDIT.after + ' open item — ' + AM_A2 + '%. Then the loop starts again.', run: function (a) {
        amHd(a, 'Act · corrective actions, then repeat');
        amQ(a, 3);
        amR(a, '<div class="hd">Corrective actions</div>' + li('Release pipeline now blocks unapproved models', 'ok') + li('Weekly alert review added to the owner’s routine', 'ok') + li('Training: 2 of 3 done, 1 booked', 'part') +
          kv('conform', (AM_AUDIT.checks - AM_AUDIT.after) + ' / ' + AM_AUDIT.checks + ' = ' + AM_A2 + '%', 'green') + meter(AM_A2, 'green'), 'purple');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r ' + AM_WHEEL);
      }, wait: 4400 },
      { line: amAt('- Can be certified'), say: 'An accredited body can <b>certify</b> the system; certificates usually run on a multi-year cycle with yearly check-up audits.', run: function (a) {
        amHd(a, 'Certification (optional)', 'proof for customers — not a guarantee every model is perfect');
        amQ(a, -1);
        amR(a, '<div class="hd">External audit</div>' + li('Auditor checks the system and its records') + li('Certificate covers the stated scope only') + li('Surveillance audits keep it valid'), 'green');
        paint(a, AM_ALL, 'agv-b-m-hd agv-b-m-r agv-b-m-cert agv-b-m-moral ' + AM_WHEEL);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-approach': {
      facts: [
        ['Status', 'General education, not legal advice. Described as of 2026; check the current official texts before acting'],
        ['AI Guidelines for Business', 'Japan’s government guidance for AI developers, providers and business users (AI事業者ガイドライン), issued by METI and MIC; voluntary and updated over time'],
        ['Basic AI law', 'a law that promotes AI research, development and use, creates a government AI strategy body and a national plan, with few direct penalties'],
        ['Agile governance', 'a cycle of assessing, designing, operating and evaluating, repeated as technology changes — instead of fixed one-time rules'],
        ['Hiroshima AI Process', 'a G7 initiative launched under Japan’s 2023 presidency that produced international guiding principles and a code of conduct for organisations building advanced AI']
      ],
      pitfalls: [
        'Reading “soft law” as “no rules” — APPI, copyright, consumer and labour laws still apply.',
        'Assuming one company has one role: a firm that fine-tunes a model and sells a service is both developer and provider.',
        'Copying an EU compliance pack unchanged: the duties and the vocabulary differ.',
        'Not keeping records: under soft law, being able to explain your choices is your main defence.'
      ],
      uses: [
        'A Japanese retailer writing staff rules for a customer chatbot from the business-user part of the guidelines.',
        'A Japanese software company selling to the EU: Japanese guidelines at home, EU AI Act duties for EU customers.',
        'Using the guidelines’ checklists as the first draft of an internal AI review form.'
      ],
      interview: [
        { q: 'How would you describe Japan’s approach to AI regulation?', a: 'Mainly soft law: government guidelines for AI developers, providers and business users, plus (as of 2026) a basic law that promotes AI and sets up a strategy body. Existing laws such as APPI and copyright still apply. It is general education, not legal advice.' },
        { q: 'How is that different from the EU?', a: 'The EU AI Act is binding regulation with duties that depend on the risk tier and fines for breaches. Japan relies more on guidance, promotion and companies’ self-checks.' }
      ]
    },

    'privacy-ai': {
      facts: [
        ['Status', 'General education, not legal advice; privacy laws differ by country and change over time'],
        ['GDPR', 'the EU’s data protection regulation; each use of personal data needs a lawful basis, and people have rights such as access, correction, erasure and objection'],
        ['APPI', 'Japan’s Act on the Protection of Personal Information (個人情報保護法), overseen by the Personal Information Protection Commission (PPC); businesses state a purpose of use and handle data within it'],
        ['Shared principles', 'clear purpose, data minimisation, accuracy, security, limited retention, individual rights, care with transfers'],
        ['EU ⇄ Japan', 'the EU and Japan have recognised each other’s data protection as adequate since 2019, which eases transfers between them'],
        ['DPIA', 'a data protection impact assessment, expected under GDPR for high-risk processing; a good habit for any AI that uses personal data']
      ],
      pitfalls: [
        'Collecting “everything, just in case” for a future model.',
        'Deleting a customer from the database but not from the next training set.',
        'Forgetting that inferences (guesses about a person) can be personal data.',
        'Sending data to an AI vendor abroad without checking where it is stored and what the contract says.'
      ],
      uses: [
        'Masking names and numbers in support tickets before training a summariser.',
        'A rights-request runbook that lists every copy: database, backups, training sets, logs.',
        'A DPIA before launching an AI feature that profiles customers.'
      ],
      interview: [
        { q: 'A customer asks you to delete their data, and it was used to train a model. What do you do?', a: 'Delete it from stores and logs, remove it from training data before the next run, consider whether retraining or output filtering is needed, record what was done, and reply within the time the law sets.' },
        { q: 'Name three principles GDPR and APPI share.', a: 'A clear, stated purpose; using only the data you need; keeping it secure — plus people’s rights and care with cross-border transfers.' }
      ]
    },

    'ai-management-system': {
      facts: [
        ['ISO/IEC 42001', 'an international standard (published 2023) for an AI management system: requirements for how an organisation governs its AI'],
        ['Management system', 'policy, roles, risk assessment, controls, monitoring, audit and improvement, run as a cycle'],
        ['PDCA', 'plan–do–check–act: the improvement loop behind ISO management systems'],
        ['Harmonised structure', 'the same clause layout as ISO 9001 and ISO/IEC 27001 (context, leadership, planning, support, operation, performance evaluation, improvement)'],
        ['Certification', 'an accredited certification body can audit and certify the system for a stated scope; surveillance audits keep it valid']
      ],
      pitfalls: [
        'Treating the standard as a document set to write once rather than a loop to run.',
        'A scope so wide the first year fails — or so narrow it says nothing useful.',
        'Fixing audit findings on paper without fixing the process that caused them.',
        'Reading a certificate as proof that every model is safe; it shows the system is run.'
      ],
      uses: [
        'An insurer answering customer due-diligence questions with one certified system instead of many ad-hoc reviews.',
        'A company with ISO/IEC 27001 adding AI controls to the same management system.',
        'Using the PDCA loop internally even without certification.'
      ],
      interview: [
        { q: 'What is ISO/IEC 42001?', a: 'An international standard for an AI management system: how an organisation sets AI policy, roles, risk and impact assessments, controls, monitoring, audits and improvement. It can be certified.' },
        { q: 'How is a management system different from a model review?', a: 'A review checks one model at one time. A management system covers all in-scope AI and repeats plan–do–check–act every year, leaving evidence each time.' }
      ]
    }
  });
})();
