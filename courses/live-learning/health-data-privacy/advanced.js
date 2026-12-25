/* Healthcare Data & Privacy track: Advanced lessons (level 'adv'):
 * Japan's rules for health data (APPI, processed information, the Next-Generation Medical Infrastructure Act,
 * security guidelines), ransomware and breach response, and AI on health data.
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below).
 * Every step paints its full end state. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Shared stage kit: core.css (hdp-*); this level: hdp3-* (advanced.css).
 * People, companies and figures are fictional examples. General education, not legal advice; facts as of 2026. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var o = []; for (var k = 0; k < n; k++) o.push(k); return o; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* fill {name} placeholders, so every sentence stays one translatable string */
  var fmt = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="hdp-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var side = function (id, y, w) { return I(id, 800 - 16 - (w || 288), y || 16, '', { w: w || 288, cls: 'card gray hdp-side hidden' }); };
  var tag = function (id, x, y, text, t, w) { return I(id, x, y, text, { w: w, cls: 'hdp-tag ' + (t || 'gray') + ' hidden' }); };
  var node = function (id, x, y, w, ico, title, sub, t, h) {
    return I(id, x, y, '<i class="hdp-ico">' + ico + '</i><b id="' + id + '-b">' + title + '</b>' + (sub !== undefined ? '<small id="' + id + '-s">' + sub + '</small>' : ''),
      { w: w, h: h, cls: 'card hdp-node ' + (t || 'gray') + ' hidden' });
  };
  /* a table: widths[] per column, head[] and rows[][]; cell ids <id>-<row>-<col>, header <id>-h-<col>, row <id>-r<row> */
  var table = function (id, x, y, widths, head, rows) {
    var w = sum(widths) + 3;
    var cell = function (rid, k, v) { return '<span id="' + rid + '-' + k + '" style="width:' + widths[k] + 'px">' + v + '</span>'; };
    return I(id, x, y, '<div class="hdp-tr hdp-th" id="' + id + '-rh">' + head.map(function (v, k) { return cell(id + '-h', k, v); }).join('') + '</div>' +
      rows.map(function (r, i) { return '<div class="hdp-tr" id="' + id + '-r' + i + '">' + r.map(function (v, k) { return cell(id + '-' + i, k, v); }).join('') + '</div>'; }).join(''),
      { w: w, cls: 'hdp-tbl hidden' });
  };
  /* notes panel: rows of [key, text]; at('key', ...) -> line index (or array) */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var list = function (v) { return Array.isArray(v) ? v : v.split(/\s+/).filter(Boolean); };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {}, o = list(on);
    o.forEach(function (k) { keep[k] = 1; });
    var off = list(all).filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (o.length) a.show(o);
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    list(all).forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    list(all).forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Japan's Rules for Health Data ======================= */
  var N1 = notes('hdp-japan-rules', [
    ['h1', '# APPI: health data is 要配慮個人情報'],
    ['p1', '- Collecting it needs prior consent (with exceptions)'],
    ['p2', '- No opt-out route for giving it to third parties'],
    ['', ''],
    ['h2', '# Leaks must be reported'],
    ['p3', '- Even one patient: report to the PPC, tell the patient'],
    ['p4', '- Preliminary report promptly, final within 30 days'],
    ['', ''],
    ['h3', '# Two processed forms'],
    ['p5', '- 仮名加工情報: pseudonymised, in-house analysis'],
    ['p6', '- 匿名加工情報: anonymised, can be shared'],
    ['', ''],
    ['h4', '# Next-Generation Medical Infrastructure Act'],
    ['p7', '- Certified producers make anonymised medical data'],
    ['p8', '- Patients are told first and can refuse'],
    ['', ''],
    ['h5', '# Security guidelines'],
    ['p9', '- MHLW guideline for medical information systems'],
    ['p10', '- METI and MIC guideline for system vendors']
  ]);
  /* breach timeline: [day, label, tone] ; x = AX0 + day * AXS */
  var AX0 = 40, AXS = 13;
  var BT = [[0, 'Day 0 · leak found', 'red'], [4, 'Promptly · preliminary report', 'amber'], [30, 'Day 30 · final report', 'green']];
  var FINAL = BT[2][0], FINAL_BAD = 60;
  if (FINAL !== 30 || AX0 + FINAL * AXS !== 430) throw new Error('hdp-japan-rules: data drifted');
  /* Next-Gen Act flow: [icon, name, sub, x, y, w, tone] */
  var NG = [['🧑', 'Patients', 'told first', 16, 40, 120, 'blue'], ['🏥', 'Hospitals', 'send records', 16, 190, 120, 'blue'],
    ['🏛️', 'Certified producer', 'government-certified', 172, 190, 150, 'purple'], ['🎓', 'University', 'research', 358, 120, 120, 'green'], ['🏭', 'Pharma', 'drug safety', 358, 260, 120, 'green']];
  var NGW = ['M 76 104 L 76 188', 'M 136 222 L 170 222', 'M 322 214 C 340 214 340 152 356 152', 'M 322 230 C 340 230 340 292 356 292'];
  var SUMH = ['Form', 'Share outside?', 'Patient consent?', 'Re-identify?'];
  var SUMR = [['Personal data (要配慮)', 'Only with consent or an exception', 'Yes, to collect and to share', '—'],
    ['仮名加工情報', 'No, in principle', 'Not for new in-house uses', 'Forbidden'],
    ['匿名加工情報', 'Yes, with the items published', 'Not needed', 'Forbidden'],
    ['Next-Gen Act data', 'Through certified producers', 'Notice, with a right to refuse', 'Forbidden']];
  if (NG.length !== 5 || NGW.length !== 4 || SUMR.length !== 4) throw new Error('hdp-japan-rules: data drifted');
  var A_N = range(NG.length).map(function (k) { return 'hdp3-a-n' + k; });
  var A_NW = range(NGW.length).map(function (k) { return 'hdp3-a-nw' + k; });
  var A_BT = range(BT.length).map(function (k) { return 'hdp3-a-b' + k; });
  var A_BD = range(BT.length).map(function (k) { return 'hdp3-a-bd' + k; });
  var A_ALL = A_N.concat(A_BT, A_BD, ['hdp3-a-cat', 'hdp3-a-acq', 'hdp3-a-rt', 'hdp3-a-who', 'hdp3-a-ps', 'hdp3-a-an', 'hdp3-a-gl', 'hdp3-a-sum', 'hdp3-a-side', 'hdp3-a-moral']);
  var aSide = function (a, html) { a.text('hdp3-a-side', html); };
  var aW = function (a, on) { wires(a, A_NW.concat(['hdp3-a-ax']), on); };
  S.push({
    level: 'adv', id: 'hdp-japan-rules', title: 'Japan’s Rules for Health Data', pillar: 'Regulation', file: 'japan-rules.md',
    tag: 'Under the <b>APPI</b>, health data needs consent, leaks are reported even for one patient, and special forms and laws allow safe sharing.',
    code: N1.code,
    html: svg(wire('hdp3-a-ax', 'M ' + AX0 + ' 120 L ' + (AX0 + FINAL * AXS + 30) + ' 120', { marker: 'none' }) +
        NGW.map(function (d, k) { return wire('hdp3-a-nw' + k, d, { cls: k ? 'hdp-ok' : 'dashed', marker: k ? undefined : 'none' }); }).join('')) +
      I('hdp3-a-cat', 16, 16, hd('要配慮個人情報 · examples') +
        li('<b>Medical history</b> (病歴)') + li('<b>Health check results</b>') + li('<b>Treatment and dispensing</b> by doctors and pharmacists') +
        li('Also outside health: race, creed, criminal record'), { w: 462, cls: 'card purple hidden' }) +
      I('hdp3-a-acq', 16, 16, hd('Collecting it') +
        li('Hana tells her doctor about her symptoms: she is giving it for her care, so this counts as consent.', 'hdp-yes') +
        li('A clinic buys a list of diagnoses from a broker without the patients’ consent: not allowed.', 'hdp-no'), { w: 462, cls: 'card blue hidden' }) +
      I('hdp3-a-rt', 16, 16, hd('Giving it to a third party') +
        li('<b>Consent</b> of the patient', 'hdp-yes') + li('<b>Opt-out</b> (share unless they object): not allowed for 要配慮', 'hdp-no') +
        li('<b>Exceptions</b>: required by law; protecting life when consent is hard to get; public health; academic research under conditions'),
        { w: 462, cls: 'card amber hidden' }) +
      BT.map(function (b, k) {
        var x = AX0 + b[0] * AXS;
        return I('hdp3-a-bd' + k, x - 7, 113, '', { w: 14, h: 14, cls: 'hdp3-dot ' + b[2] + ' hidden' }) +
          tag('hdp3-a-b' + k, Math.min(Math.max(16, x - 100), 278), k === 1 ? 148 : 76, b[1], b[2], 200);
      }).join('') +
      I('hdp3-a-who', 16, 200, hd('What to report') + li('What leaked, how many people, the cause, harm, and what you are doing.') +
        li(fmt('If an attacker or other wrongful act caused it, the final report may take up to {d} days.', { d: FINAL_BAD })), { w: 462, cls: 'card gray hidden' }) +
      I('hdp3-a-ps', 16, 16, hd('仮名加工情報 · pseudonymised') + '<div class="hdp-cap">Hana Mori, 1985-05-12<br>→ PT-4821, 1985</div>' +
        li('New purposes inside the company, such as analysis', 'hdp-yes') + li('No giving it to third parties, in principle', 'hdp-no') + li('No trying to re-identify', 'hdp-no'),
        { w: 226, cls: 'card amber hidden' }) +
      I('hdp3-a-an', 252, 16, hd('匿名加工情報 · anonymised') + '<div class="hdp-cap">Hana Mori, 1985-05-12<br>→ F, 40s, Tokyo</div>' +
        li('Can be given to others without consent', 'hdp-yes') + li('Publish what items it contains', 'hdp-yes') + li('Must not be restorable; no re-identifying', 'hdp-no'),
        { w: 226, cls: 'card green hidden' }) +
      NG.map(function (n, k) { return node('hdp3-a-n' + k, n[3], n[4], n[5], n[0], n[1], n[2], n[6], 64); }).join('') +
      I('hdp3-a-gl', 16, 16, hd('Security guidelines (3省2ガイドライン)') +
        li('<b>MHLW</b>: guidelines for the security of medical information systems, for hospitals and clinics') +
        li('<b>METI and MIC</b>: guidelines for vendors that run systems handling medical information') +
        li('Topics: risk assessment, access control, logs, backups, outsourcing, incident response'), { w: 462, cls: 'card blue hidden' }) +
      table('hdp3-a-sum', 16, 16, [118, 114, 120, 106], SUMH, SUMR).replace('hdp-tbl', 'hdp-tbl hdp-wrap') +
      side('hdp3-a-side', 16, 290) +
      moral('hdp3-a-moral', 'Know which form your data is in: each one has its own rules for sharing'),
    steps: [
      { line: N1.at('h1'), say: 'Japan’s <b>APPI</b> puts health data in a special category: <b>要配慮個人情報</b>, special care-required personal information.', run: function (a) {
        aSide(a, hd('The special category') + li('It covers health facts and some other sensitive data.') + li('Stricter rules apply to collecting and sharing it.'));
        paint(a, A_ALL, 'hdp3-a-cat hdp3-a-side'); aW(a, '');
      }, wait: 3600 },
      { line: N1.at('p1'), say: 'Collecting it needs the person’s <b>prior consent</b>. A patient who tells the doctor their symptoms is giving it for care.', run: function (a) {
        aSide(a, hd('Prior consent') + li('Exceptions exist, for example where a law requires it or to protect someone’s life.') + li('Buying health data without consent is not one of them.', 'hdp-no'));
        paint(a, A_ALL, 'hdp3-a-acq hdp3-a-side'); aW(a, '');
      }, wait: 3800 },
      { line: N1.at('p2'), say: 'To give it to a third party you need consent or an exception. The APPI <b>opt-out</b> route is <b>not allowed</b> for this data.', run: function (a) {
        aSide(a, hd('Opt-out') + li('For ordinary personal data, a business can register with the PPC and share unless people object.') + li('Health data is excluded from this route.', 'hdp-no'));
        paint(a, A_ALL, 'hdp3-a-rt hdp3-a-side'); aW(a, '');
      }, wait: 3800 },
      { line: N1.at('h2', 'p3', 'p4'), say: fmt('If health data leaks, or may have leaked, report to the <b>PPC</b> and tell the patient, even for <b>one person</b>. The final report is due within {d} days.', { d: FINAL }), run: function (a) {
        aSide(a, hd('Breach reporting') + li('Required since the 2022 APPI amendments took effect.') + li('PPC guidelines describe “promptly” as roughly 3 to 5 days for the preliminary report.'));
        paint(a, A_ALL, A_BT.concat(A_BD, ['hdp3-a-who', 'hdp3-a-side'])); aW(a, 'hdp3-a-ax');
      }, wait: 4200 },
      { line: N1.at('h3', 'p5'), say: '<b>仮名加工情報</b> (pseudonymised information) lets a company analyse data for <b>new purposes in-house</b>, but not give it away.', run: function (a) {
        aSide(a, hd('Pseudonymised information') + li('Names and numbers are removed or replaced.') + li('It is still personal data inside the company.') + li('Useful for internal analysis and model building.'));
        paint(a, A_ALL, 'hdp3-a-ps hdp3-a-side'); aW(a, '');
      }, wait: 3800 },
      { line: N1.at('p6'), say: '<b>匿名加工情報</b> (anonymised information) is processed so no one can be identified or restored. It <b>can be shared</b> without consent.', run: function (a) {
        aSide(a, hd('Anonymised information') + li('Strict processing rules: remove identifiers, coarsen, delete rare values.') + li('Less detail, so less useful for some research.'));
        paint(a, A_ALL, 'hdp3-a-ps hdp3-a-an hdp3-a-side'); aW(a, '');
      }, wait: 3800 },
      { line: N1.at('h4', 'p7', 'p8'), say: 'The <b>Next-Generation Medical Infrastructure Act</b> lets hospitals send records to <b>certified producers</b>, who make anonymised medical data for research.', run: function (a) {
        aSide(a, hd('次世代医療基盤法') + li('Patients are told in advance and can refuse.') + li('Producers are certified by the government and checked.') + li('Since the 2024 amendment, pseudonymised medical data is also possible for certified users.'));
        paint(a, A_ALL, A_N.concat(['hdp3-a-side'])); aW(a, A_NW);
        a.send('hdp3-a-n1', 'hdp3-a-n2', '▪');
      }, wait: 4200 },
      { line: N1.at('h5', 'p9', 'p10'), say: 'Security rules come from <b>guidelines</b>: one from the health ministry for providers, one from METI and MIC for vendors.', run: function (a) {
        aSide(a, hd('Why it matters for vendors') + li('Hospitals ask vendors to show they follow the guidelines.') + li('Cloud and SaaS contracts often list which items each side covers.'));
        paint(a, A_ALL, 'hdp3-a-gl hdp3-a-side'); aW(a, '');
      }, wait: 3800 },
      { line: N1.at('h1', 'h3', 'h4'), say: 'Before any project, ask: <b>which form is this data in</b>? Each form has its own rules for sharing and re-identification.', run: function (a) {
        aSide(a, hd('Remember') + li('Personal data: consent or an exception.') + li('Pseudonymised: in-house only.') + li('Anonymised or Next-Gen Act data: can be shared, never re-identified.'));
        paint(a, A_ALL, 'hdp3-a-sum hdp3-a-side hdp3-a-moral'); aW(a, '');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Ransomware and Breach Response ======================= */
  var N2 = notes('hdp-ransomware', [
    ['h1', '# How attacks usually start'],
    ['p1', '- An unpatched VPN or remote-access box'],
    ['p2', '- Stolen passwords, phishing'],
    ['', ''],
    ['h2', '# Hour 0: contain'],
    ['p3', '- Isolate networks, keep the evidence'],
    ['p4', '- Switch to paper: downtime procedures'],
    ['', ''],
    ['h3', '# Days 1–5: assess and report'],
    ['p5', '- What data, how many patients, was it copied?'],
    ['p6', '- Preliminary report to the PPC'],
    ['', ''],
    ['h4', '# Recover'],
    ['p7', '- Restore from offline backups'],
    ['p8', '- Reset passwords, patch, rebuild'],
    ['', ''],
    ['h5', '# Day 30: final report, tell patients'],
    ['p9', '- Clear letter, call centre, what to watch for'],
    ['', ''],
    ['h6', '# Prevent the next one'],
    ['p10', '- Patch, MFA, offline backups, drills']
  ]);
  /* systems of Midori General Hospital (fictional): [icon, name, restored on day] */
  var SYS = [['🏥', 'EHR', 6], ['🧪', 'Lab', 4], ['💊', 'Pharmacy', 5], ['🩻', 'Imaging', 9], ['🧾', 'Billing', 12]];
  var ALL_BACK = Math.max.apply(null, SYS.map(function (s) { return s[2]; }));
  var BY_D7 = SYS.filter(function (s) { return s[2] <= 7; }).length;
  var PATIENTS = 48200, GB = 3.2;
  /* timeline: [day, label, tone, row] ; x = TX0 + day * TXS */
  var TX0 = 30, TXS = 14;
  var TL = [[0, 'Day 0 · contain', 'red', 0], [3, 'Day 3 · first report', 'amber', 1], [ALL_BACK, 'Day 12 · systems back', 'green', 2], [30, 'Day 30 · final report', 'blue', 1]];
  if (ALL_BACK !== 12 || BY_D7 !== 3 || TX0 + 30 * TXS !== 450) throw new Error('hdp-ransomware: data drifted');
  var B_S = range(SYS.length).map(function (k) { return 'hdp3-b-s' + k; });
  var B_T = range(TL.length).map(function (k) { return 'hdp3-b-t' + k; });
  var B_D = range(TL.length).map(function (k) { return 'hdp3-b-d' + k; });
  var B_ALL = B_S.concat(B_T, B_D, ['hdp3-b-atk', 'hdp3-b-vpn', 'hdp3-b-note', 'hdp3-b-exf', 'hdp3-b-chk', 'hdp3-b-side', 'hdp3-b-moral']);
  var B_W = ['hdp3-b-w0', 'hdp3-b-w1', 'hdp3-b-ax'];
  var bSide = function (a, html) { a.text('hdp3-b-side', html); };
  /* state of systems on a given day: -1 = before the attack (all fine) */
  var bSys = function (a, day) {
    SYS.forEach(function (s, k) {
      var ok = day < 0 || day >= s[2];
      tone(a, B_S[k], ok ? (day < 0 ? 'gray' : 'green') : 'red');
      a.text(B_S[k] + '-s', day < 0 ? 'running' : ok ? fmt('back day {d}', { d: s[2] }) : 'encrypted');
    });
  };
  S.push({
    level: 'adv', id: 'hdp-ransomware', title: 'Ransomware and Breach Response', pillar: 'Risk', file: 'ransomware.md',
    tag: 'When ransomware hits a hospital: <b>contain</b> in hours, <b>report</b> in days, <b>recover</b> from offline backups, and fix the entry point.',
    code: N2.code,
    html: svg(wire('hdp3-b-ax', 'M ' + TX0 + ' 40 L ' + (TX0 + 30 * TXS + 10) + ' 40', { marker: 'none' }) +
        wire('hdp3-b-w0', 'M 126 331 L 148 331', { cls: 'hdp-bad' }) + wire('hdp3-b-w1', 'M 208 298 C 208 270 232 262 232 240', { cls: 'hdp-bad' })) +
      TL.map(function (t, k) {
        var x = TX0 + t[0] * TXS;
        return I('hdp3-b-d' + k, x - 6, 34, '', { w: 12, h: 12, cls: 'hdp3-dot ' + t[2] + ' hidden' }) +
          tag('hdp3-b-t' + k, Math.min(Math.max(16, x - 95), 288), 56 + t[3] * 34, t[1], t[2], 190);
      }).join('') +
      SYS.map(function (s, k) { return node('hdp3-b-s' + k, 16 + k * 93, 174, 90, s[0], s[1], 'running', 'gray', 64); }).join('') +
      node('hdp3-b-atk', 16, 300, 110, '🕵️', 'Attacker', 'from abroad', 'red', 62) +
      node('hdp3-b-vpn', 150, 300, 118, '🛜', 'VPN box', 'not patched', 'amber', 62) +
      I('hdp3-b-note', 290, 300, '🔒 <b>Your files are encrypted.</b> Pay in 72 hours or we publish patient data.', { w: 188, cls: 'card red hdp3-note hidden' }) +
      I('hdp3-b-exf', 290, 300, fmt('<b>{g} GB copied out</b><br>{p} patients’ records', { g: GB, p: PATIENTS.toLocaleString('en-US') }), { w: 188, cls: 'card red hdp3-note hidden' }) +
      I('hdp3-b-chk', 16, 250, hd('Prevent the next one') + '<div class="row hdp3-chips"><span class="chip green">Patch VPN boxes</span><span class="chip green">MFA everywhere</span>' +
        '<span class="chip green">Offline backups</span><span class="chip green">Downtime drills</span><span class="chip green">Vendor access list</span></div>', { w: 462, cls: 'card green hidden' }) +
      side('hdp3-b-side', 16, 290) +
      moral('hdp3-b-moral', 'Assume it will happen: offline backups, practised paper drills and a ready report'),
    steps: [
      { line: N2.at('h1', 'p1', 'p2'), say: 'Midori General Hospital (fictional). The attacker gets in through a <b>VPN box that was never patched</b>, a common entry point.', run: function (a) {
        bSys(a, -1);
        bSide(a, hd('Ways in') + li('Remote-access devices used by vendors for maintenance.') + li('Stolen or weak passwords without MFA.') + li('Phishing emails to staff.'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-atk', 'hdp3-b-vpn', 'hdp3-b-side'])); wires(a, B_W, 'hdp3-b-w0 hdp3-b-w1');
        a.send('hdp3-b-atk', 'hdp3-b-vpn', '☠');
      }, wait: 3800 },
      { line: N2.at('h1'), say: 'Over a weekend the ransomware <b>encrypts</b> every system and leaves a note: pay, or patient data is published.', run: function (a) {
        bSys(a, 0);
        bSide(a, hd('Double extortion') + li('Attackers encrypt the systems <b>and</b> copy data out first.') + li('So it is a care crisis and a data breach at once.', 'hdp-no'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-atk', 'hdp3-b-vpn', 'hdp3-b-note', 'hdp3-b-side'])); wires(a, B_W, 'hdp3-b-w0 hdp3-b-w1');
        a.flash(B_S.join(' '));
      }, wait: 3800 },
      { line: N2.at('h2', 'p3', 'p4'), say: 'Hour 0: <b>contain</b>. Cut the networks, keep logs as evidence, and switch to <b>paper</b> so care continues.', run: function (a) {
        bSys(a, 0);
        bSide(a, hd('Downtime') + li('Paper charts and order forms, practised in advance.') + li('Some emergency patients may be sent to other hospitals.') + li('Do not wipe machines yet: the evidence is needed.'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-vpn', 'hdp3-b-side', 'hdp3-b-t0', 'hdp3-b-d0'])); wires(a, B_W, 'hdp3-b-ax');
      }, wait: 3800 },
      { line: N2.at('h3', 'p5'), say: fmt('Assess: logs show <b>{g} GB</b> copied out, covering about <b>{p}</b> patients.', { g: GB, p: PATIENTS.toLocaleString('en-US') }), run: function (a) {
        bSys(a, 0);
        bSide(a, hd('Questions to answer') + li('Which data? How many people? Was it copied or only encrypted?') + li('Bring in forensic experts and your cyber insurer early.'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-exf', 'hdp3-b-side', 'hdp3-b-t0', 'hdp3-b-d0'])); wires(a, B_W, 'hdp3-b-ax');
      }, wait: 3800 },
      { line: N2.at('p6'), say: 'It is health data, so it must be reported. A <b>preliminary report</b> goes to the PPC within days, before every fact is known.', run: function (a) {
        bSys(a, 2);
        bSide(a, hd('Report early') + li('“May have leaked” is enough to report.') + li('Also tell the health ministry and the police, and follow your own hospital’s rules.'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-exf', 'hdp3-b-side']).concat(B_T.slice(0, 2), B_D.slice(0, 2))); wires(a, B_W, 'hdp3-b-ax');
      }, wait: 3800 },
      { line: N2.at('h4', 'p7', 'p8'), say: fmt('Recover from <b>offline backups</b> the attacker could not reach. {n} of {t} systems are back within a week; all by day {d}.', { n: BY_D7, t: SYS.length, d: ALL_BACK }), run: function (a) {
        bSys(a, ALL_BACK);
        bSide(a, hd('Restore safely') + li('Rebuild clean, reset all passwords, patch the entry point first.') + li('Hospitals without usable backups have taken months to recover.', 'hdp-no'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-side']).concat(B_T.slice(0, 3), B_D.slice(0, 3))); wires(a, B_W, 'hdp3-b-ax');
        a.flash(B_S.join(' '));
      }, wait: 4000 },
      { line: N2.at('h5', 'p9'), say: 'By day 30, send the <b>final report</b> and tell patients clearly what happened and what to watch for.', run: function (a) {
        bSys(a, ALL_BACK);
        bSide(a, hd('Telling patients') + li('Plain words: what data, what risk, what you are doing.') + li('A call centre and a web page, in plain Japanese.') + li('Silence or delay destroys trust faster than the attack.', 'hdp-no'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-side']).concat(B_T, B_D)); wires(a, B_W, 'hdp3-b-ax');
      }, wait: 4000 },
      { line: N2.at('h2', 'h4'), say: 'Paying the ransom gives <b>no guarantee</b> of working keys or deleted data, and it funds the next attack. Authorities advise against it.', run: function (a) {
        bSys(a, 0);
        bSide(a, hd('To pay or not') + li('Many decryption tools fail or are slow.') + li('Copied data can be sold anyway.') + li('Backups and drills are what really shorten the outage.', 'hdp-yes'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-note', 'hdp3-b-side'])); wires(a, B_W, '');
      }, wait: 3800 },
      { line: N2.at('h6', 'p10'), say: '<b>Prevent</b> the next one: patch remote-access devices, MFA everywhere, offline backups and regular downtime drills.', run: function (a) {
        bSys(a, ALL_BACK);
        bSide(a, hd('The basics stop most attacks') + li('Keep a list of every vendor connection.') + li('Test a full restore, not just the backup job.'));
        paint(a, B_ALL, B_S.concat(['hdp3-b-chk', 'hdp3-b-side', 'hdp3-b-moral'])); wires(a, B_W, '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. AI on Health Data ======================= */
  var N3 = notes('hdp-ai-safeguards', [
    ['h1', '# Where AI meets health data'],
    ['p1', '- Training models, staff chatbots, AI scribes'],
    ['', ''],
    ['h2', '# Risk 1: data leaves to a tool'],
    ['p2', '- A nurse pastes notes into a public chatbot'],
    ['', ''],
    ['h3', '# Risk 2: the model remembers'],
    ['p3', '- Rare cases memorised; “was she in the data?”'],
    ['', ''],
    ['h4', '# Risk 3: unfair results'],
    ['p4', '- Few examples of a group → worse accuracy'],
    ['', ''],
    ['h5', '# Safeguards for training'],
    ['p5', '- Minimum data, de-identified, secure workspace'],
    ['p6', '- Federated learning: the model travels, not the data'],
    ['p7', '- Differential privacy and synthetic data'],
    ['', ''],
    ['h6', '# Safeguards for tools'],
    ['p8', '- Approved tools; inputs not used for training'],
    ['p9', '- A clinician checks every output']
  ]);
  var USES = [['🧠', 'Train a model', 'on past records'], ['💬', 'Staff chatbot', 'answers questions'], ['🎙️', 'AI scribe', 'writes the visit note']];
  /* accuracy test by group: [group, correct, total] */
  var ACC = [['Group A', 460, 500], ['Group B', 78, 100]];
  var accP = function (g) { return Math.round(100 * g[1] / g[2]); };
  var BAR_MAX = 290;
  /* differential privacy: a count query answered three times with noise */
  var DP_TRUE = 37, DP_NOISE = [2, -1, 3];
  var DP_ANS = DP_NOISE.map(function (n) { return DP_TRUE + n; });
  /* federated learning: [icon, name, x, y] */
  var FL = [['🏥', 'Hospital A', 16, 260], ['🏥', 'Hospital B', 184, 260], ['🏥', 'Hospital C', 352, 260]];
  if (accP(ACC[0]) !== 92 || accP(ACC[1]) !== 78 || DP_ANS.join(',') !== '39,36,40' || USES.length !== 3) throw new Error('hdp-ai-safeguards: data drifted');
  var C_U = range(USES.length).map(function (k) { return 'hdp3-c-u' + k; });
  var C_F = range(FL.length).map(function (k) { return 'hdp3-c-f' + k; });
  var C_FW = range(FL.length).map(function (k) { return 'hdp3-c-fw' + k; });
  var C_B = ['hdp3-c-b0', 'hdp3-c-b1', 'hdp3-c-l0', 'hdp3-c-l1'];
  var C_ALL = C_U.concat(C_F, C_B, ['hdp3-c-nurse', 'hdp3-c-bot', 'hdp3-c-ok', 'hdp3-c-model', 'hdp3-c-ask', 'hdp3-c-min', 'hdp3-c-srv', 'hdp3-c-dp', 'hdp3-c-tool', 'hdp3-c-sum', 'hdp3-c-side', 'hdp3-c-moral']);
  var C_W = C_FW.concat(['hdp3-c-w0', 'hdp3-c-w1']);
  var cSide = function (a, html) { a.text('hdp3-c-side', html); };
  var SUMH3 = ['Technique', 'Protects against', 'Cost'];
  var SUMR3 = [['De-identify + secure workspace', 'Copies spreading, linking', 'Less detail'], ['Federated learning', 'Moving data between hospitals', 'Harder to build'],
    ['Differential privacy', 'Learning about one patient', 'Some accuracy'], ['Synthetic data', 'Exposing real records in tests', 'May miss rare cases'], ['Approved tools + review', 'Leaks to chatbots, unsafe output', 'Process and training']];
  S.push({
    level: 'adv', id: 'hdp-ai-safeguards', title: 'AI on Health Data: Risks and Safeguards', pillar: 'AI', file: 'ai-safeguards.md',
    tag: 'AI adds new ways to leak or misuse health data: through <b>tools</b>, through <b>models</b> that remember, and through <b>unfair</b> results.',
    code: N3.code,
    html: svg(FL.map(function (f, k) { return wire('hdp3-c-fw' + k, 'M 245 112 C 245 180 ' + (f[2] + 55) + ' 190 ' + (f[2] + 55) + ' 258', { cls: 'hdp-ok' }); }).join('') +
        wire('hdp3-c-w0', 'M 136 92 L 300 92', { cls: 'hdp-bad' }) + wire('hdp3-c-w1', 'M 136 112 C 200 150 250 190 300 214', { cls: 'hdp-ok' })) +
      USES.map(function (u, k) { return node('hdp3-c-u' + k, 16 + k * 156, 60, 150, u[0], u[1], u[2], 'blue', 72); }).join('') +
      node('hdp3-c-nurse', 16, 70, 120, '👩‍⚕️', 'Nurse', 'busy shift', 'blue', 64) +
      node('hdp3-c-bot', 300, 60, 178, '🌐', 'Public chatbot', 'inputs may be kept', 'red', 64) +
      node('hdp3-c-ok', 300, 186, 178, '✅', 'Approved tool', 'contract: no training', 'green', 64) +
      node('hdp3-c-model', 16, 60, 160, '🧠', 'Trained model', 'learned from records', 'purple', 70) +
      I('hdp3-c-ask', 200, 60, hd('Attacker asks the model') + li('“Was an 81-year-old woman with a rare disease in your training data?”') +
        li('A model that memorised rare cases can give her away.', 'hdp-no'), { w: 278, cls: 'card red hidden' }) +
      I('hdp3-c-l0', 16, 140, ACC[0][0] + '<small>' + fmt('{c} of {t}', { c: ACC[0][1], t: ACC[0][2] }) + '</small>', { w: 110, h: 40, cls: 'hdp-blab hdp3-lab hidden' }) +
      I('hdp3-c-l1', 16, 210, ACC[1][0] + '<small>' + fmt('{c} of {t}', { c: ACC[1][1], t: ACC[1][2] }) + '</small>', { w: 110, h: 40, cls: 'hdp-blab hdp3-lab hidden' }) +
      I('hdp3-c-b0', 140, 140, '<span>' + accP(ACC[0]) + '%</span>', { w: Math.round(BAR_MAX * accP(ACC[0]) / 100), h: 40, cls: 'hdp-bar green hidden' }) +
      I('hdp3-c-b1', 140, 210, '<span>' + accP(ACC[1]) + '%</span>', { w: Math.round(BAR_MAX * accP(ACC[1]) / 100), h: 40, cls: 'hdp-bar red hidden' }) +
      I('hdp3-c-min', 16, 40, hd('Before training') + li('Only the fields the model needs', 'hdp-yes') + li('Pseudonymised or de-identified', 'hdp-yes') +
        li('Training runs inside the secure workspace', 'hdp-yes') + li('A legal basis for this purpose, checked first', 'hdp-yes'), { w: 462, cls: 'card green hidden' }) +
      node('hdp3-c-srv', 180, 40, 130, '🧠', 'Model server', 'shares the model', 'purple', 72) +
      FL.map(function (f, k) { return node('hdp3-c-f' + k, f[2], f[3], 110, f[0], f[1], 'data stays', 'blue', 64); }).join('') +
      I('hdp3-c-dp', 16, 40, hd('Differential privacy') + '<div class="hdp-cap">How many patients in ward 3 have HIV?</div>' +
        '<div class="row hdp3-chips">' + DP_ANS.map(function (v) { return '<span class="chip amber">' + v + '</span>'; }).join('') + '</div>' +
        li('Each answer has a little random noise added.') + li('Trends stay useful; no single patient changes the answer in a visible way.'), { w: 462, cls: 'card amber hidden' }) +
      I('hdp3-c-tool', 16, 40, hd('Rules for AI tools') + li('Use only tools the hospital has approved and contracted.') + li('Inputs are not used to train the vendor’s models.') +
        li('Know where data is processed and stored.') + li('A clinician reviews every AI-written note before it enters the record.'), { w: 462, cls: 'card blue hidden' }) +
      table('hdp3-c-sum', 16, 16, [168, 170, 120], SUMH3, SUMR3).replace('hdp-tbl', 'hdp-tbl hdp-wrap') +
      side('hdp3-c-side', 16, 290) +
      moral('hdp3-c-moral', 'Use AI where it helps, with minimum data, approved tools and a human check'),
    steps: [
      { line: N3.at('h1', 'p1'), say: 'AI meets health data in three common ways: <b>training</b> models, staff <b>chatbots</b>, and <b>AI scribes</b> that write visit notes.', run: function (a) {
        cSide(a, hd('Each brings new risks') + li('Data flowing to outside tools.') + li('Models that remember.') + li('Results that are worse for some patients.'));
        paint(a, C_ALL, C_U.concat(['hdp3-c-side'])); wires(a, C_W, '');
      }, wait: 3600 },
      { line: N3.at('h2', 'p2'), say: 'Risk 1: a busy nurse pastes a patient note into a <b>public chatbot</b>. The data has left the hospital.', run: function (a) {
        cSide(a, hd('Shadow AI') + li('Public tools may keep inputs, use them for training, or store them abroad.', 'hdp-no') + li('The fix is not a ban alone: give staff an <b>approved tool</b> that does the job.', 'hdp-yes'));
        paint(a, C_ALL, 'hdp3-c-nurse hdp3-c-bot hdp3-c-ok hdp3-c-side'); wires(a, C_W, 'hdp3-c-w0 hdp3-c-w1');
        a.send('hdp3-c-nurse', 'hdp3-c-bot', '📄');
      }, wait: 3800 },
      { line: N3.at('h3', 'p3'), say: 'Risk 2: models can <b>memorise</b> rare records. An attacker may test whether a person was in the training data.', run: function (a) {
        cSide(a, hd('Membership inference') + li('Knowing someone was in an HIV clinic’s training set already reveals something.') + li('Rare cases and small datasets are most at risk.', 'hdp-no'));
        paint(a, C_ALL, 'hdp3-c-model hdp3-c-ask hdp3-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: N3.at('h4', 'p4'), say: fmt('Risk 3: with few examples of a group, the model is worse for them: <b>{a}%</b> correct for group A but only <b>{b}%</b> for group B.', { a: accP(ACC[0]), b: accP(ACC[1]) }), run: function (a) {
        cSide(a, hd('Fairness is a privacy topic too') + li('Groups that are under-recorded get worse care from the model.') + li('Test accuracy per group before launch, and keep testing.'));
        paint(a, C_ALL, C_B.concat(['hdp3-c-side'])); wires(a, C_W, '');
      }, wait: 4000 },
      { line: N3.at('h5', 'p5'), say: 'Safeguards for training start with the basics: <b>minimum data</b>, de-identified, inside the <b>secure workspace</b>, with a checked legal basis.', run: function (a) {
        cSide(a, hd('Ask first') + li('Does the model really need birth dates, or only age bands?') + li('Is training AI covered by the purpose and consent?'));
        paint(a, C_ALL, 'hdp3-c-min hdp3-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: N3.at('p6'), say: '<b>Federated learning</b>: the model travels to each hospital and learns there. Only model updates come back, not records.', run: function (a) {
        cSide(a, hd('The model travels') + li('Useful when hospitals cannot share data.') + li('Updates can still leak a little, so it is often combined with other safeguards.'));
        paint(a, C_ALL, C_F.concat(['hdp3-c-srv', 'hdp3-c-side'])); wires(a, C_W, C_FW);
        C_F.forEach(function (f, k) { a.later(k * 300, function () { a.send('hdp3-c-srv', f, '🧠'); }); });
      }, wait: 4000 },
      { line: N3.at('p7'), say: fmt('<b>Differential privacy</b> adds a little noise to each answer: the true count is {t}, but the system answers {x}, {y} or {z}.', { t: DP_TRUE, x: DP_ANS[0], y: DP_ANS[1], z: DP_ANS[2] }), run: function (a) {
        cSide(a, hd('Two more tools') + li('<b>Differential privacy</b>: a maths guarantee that one person barely changes any result.') + li('<b>Synthetic data</b>: made-up records with similar patterns, good for testing systems.'));
        paint(a, C_ALL, 'hdp3-c-dp hdp3-c-side'); wires(a, C_W, '');
      }, wait: 4000 },
      { line: N3.at('h6', 'p8', 'p9'), say: 'Safeguards for tools: <b>approved</b> services with contracts, inputs not used for training, and a <b>clinician check</b> on every output.', run: function (a) {
        cSide(a, hd('AI scribes') + li('Tell patients the visit is being recorded and why.') + li('Delete audio once the note is approved.') + li('The doctor stays responsible for the record.'));
        paint(a, C_ALL, 'hdp3-c-tool hdp3-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: N3.at('h5', 'h6'), say: 'No single technique fixes everything. <b>Combine</b> them, and accept each one’s cost.', run: function (a) {
        cSide(a, hd('Choosing') + li('Start with minimum data and secure workspaces.') + li('Add federated learning or differential privacy when data cannot move or results are public.'));
        paint(a, C_ALL, 'hdp3-c-sum hdp3-c-side hdp3-c-moral'); wires(a, C_W, '');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hdp-japan-rules': {
      facts: [
        ['APPI', 'Act on the Protection of Personal Information (個人情報保護法), Japan’s main privacy law'],
        ['要配慮個人情報', 'special care-required personal information; includes medical history and health check results; collecting it needs prior consent'],
        ['仮名加工情報', 'pseudonymously processed information: usable for new purposes in-house, not given to third parties in principle'],
        ['匿名加工情報', 'anonymously processed information: cannot identify or be restored; can be shared, with the items published'],
        ['次世代医療基盤法', 'Next-Generation Medical Infrastructure Act: certified producers make anonymised (and, since 2024, pseudonymised) medical data'],
        ['3省2ガイドライン', 'the MHLW guideline for providers plus the METI/MIC guideline for vendors on medical information security']
      ],
      pitfalls: [
        'Using the APPI opt-out route for health data: it is not allowed.',
        'Waiting for every fact before the preliminary report to the PPC.',
        'Treating pseudonymised data as if it could be sold or shared freely.',
        'Copying an EU or US rule into a Japanese project without checking the APPI.'
      ],
      uses: [
        'Choosing the legal route for a hospital–pharma data project.',
        'Writing the incident response plan’s reporting section.',
        'Answering a hospital’s vendor security checklist based on the guidelines.'
      ],
      interview: [
        { q: 'What is the difference between 仮名加工情報 and 匿名加工情報?', a: 'Pseudonymised information still links back with extra information and is used in-house, including for new purposes; it is not given to third parties in principle. Anonymised information cannot identify anyone or be restored, and can be shared if the items are published.' },
        { q: 'A clinic leaks one patient’s test result. Must it report?', a: 'Yes. Leaks, or possible leaks, of special care-required personal information must be reported to the PPC and the person told, regardless of the number of people.' }
      ]
    },
    'hdp-ransomware': {
      facts: [
        ['Ransomware', 'malware that encrypts systems and demands payment for the key'],
        ['Double extortion', 'attackers copy data out before encrypting, then threaten to publish it'],
        ['Downtime procedures', 'practised paper processes that keep care going while systems are down'],
        ['Offline (immutable) backup', 'a copy the attacker cannot reach or change, kept off the network'],
        ['Preliminary / final report', 'APPI reports to the PPC: one promptly, the final one within 30 days (60 for wrongful acts)']
      ],
      pitfalls: [
        'Backups on the same network, encrypted together with everything else.',
        'Never testing a full restore.',
        'Wiping machines before collecting evidence.',
        'Forgetting vendor remote-access devices when patching.'
      ],
      uses: [
        'Writing a hospital incident response runbook.',
        'Running a tabletop exercise with doctors, IT and management.',
        'Reviewing a vendor’s remote maintenance connection.'
      ],
      interview: [
        { q: 'What are your first three actions when ransomware hits a hospital?', a: 'Contain by isolating networks, keep the evidence, and switch to downtime procedures so care continues. Then assess what data was affected and prepare the report.' },
        { q: 'Why are offline backups so important?', a: 'Attackers try to encrypt or delete online backups too. A copy they cannot reach is what lets a hospital recover in days instead of months, without paying.' }
      ]
    },
    'hdp-ai-safeguards': {
      facts: [
        ['Shadow AI', 'staff using unapproved AI tools for work data'],
        ['Membership inference', 'an attack that tests whether a person’s record was in a model’s training data'],
        ['Federated learning', 'training a shared model at each site, sending updates instead of data'],
        ['Differential privacy', 'adding calibrated noise so one person barely changes any result'],
        ['Synthetic data', 'artificial records that copy patterns of real data, used for testing and development']
      ],
      pitfalls: [
        'Banning AI without offering an approved tool, so staff use public ones anyway.',
        'Training on full records when a few fields would do.',
        'Calling synthetic data risk-free without checking it does not copy real rare cases.',
        'Launching a model without measuring accuracy for each patient group.'
      ],
      uses: [
        'Writing a hospital policy for generative AI tools.',
        'Reviewing a vendor’s AI scribe contract and data flows.',
        'Designing a multi-hospital model without moving records.'
      ],
      interview: [
        { q: 'How can a trained model leak patient data?', a: 'It can memorise rare records and reveal them in outputs, or let an attacker infer whether a person was in the training data. Minimum data, de-identification and differential privacy reduce this.' },
        { q: 'A clinic wants to use a generative AI scribe. What do you check?', a: 'An approved contract, that inputs are not used for training, where data is processed and stored, patient notice, deleting audio after approval, and a clinician reviewing every note.' }
      ]
    }
  });
})();
