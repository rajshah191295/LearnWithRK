/* Industrial IoT & Smart Factory track: Intermediate lessons (level 'mid'): industrial protocols, edge vs cloud
 * with a reference architecture, historians and time-series data, OEE computed from machine signals.
 * Uses window.SMF from core.js. Classes and ids start with smf5- … smf8- (CSS: intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var SMF = window.SMF;
  var tone = SMF.tone, moral = SMF.moral, node = SMF.node, num = SMF.num, pct = SMF.pct, near = SMF.near;
  var S = [];

  /* ======================= 5. Modbus, OPC UA and MQTT ======================= */
  var prL = [
    '# Modbus, OPC UA and MQTT',
    'Three common ways to get data off the shop floor',
    '',
    '# Modbus (since 1979)',
    '- The client polls a device: "send me registers 40001–40004"',
    '- Only numbers: a register map says 40001 = temperature × 10',
    '- Simple and everywhere; classic Modbus has no security',
    '',
    '# OPC UA',
    '- Client–server (and publish–subscribe) with an information model',
    '- Press1 › Temperature = 72.5 °C, with unit, quality and timestamp',
    '- Built-in security: certificates, signing, encryption',
    '',
    '# MQTT',
    '- Devices publish to a broker; apps subscribe to topics',
    '- Topic: kitaura/plant1/press1/temperature',
    '- Light, good on poor networks; the payload format is up to you',
    '',
    '# How they fit together',
    '- Modbus at the machine → OPC UA at the edge → MQTT to the cloud',
    '- Polling 100 tags a second = 100 reads; MQTT on change = 12 messages'
  ];
  var prAt = SMF.finder(prL, 'smf-protocols');
  var REG = 725, SCALE = 10, TAGS = 100, CHANGED = 0.12;
  var MSGS = Math.round(TAGS * CHANGED);
  if (REG / SCALE !== 72.5 || MSGS !== 12) throw new Error('smf-protocols: data drifted');
  var REGS = [['40001', '725'], ['40002', '1'], ['40003', '1834'], ['40004', '0']];
  S.push({
    level: 'mid', id: 'smf-protocols', title: 'Modbus, OPC UA and MQTT', pillar: 'Connectivity', file: 'protocols.md',
    tag: 'Modbus moves <b>raw numbers</b>, OPC UA moves <b>meaning</b>, MQTT moves messages to <b>many listeners</b>.',
    code: prL.join('\n'),
    html:
      svg(wire('smf5-w0', 'M170 335 L200 335', { cls: 'smf-blue', marker: 'm-arrow' }) + wire('smf5-w1', 'M350 335 L380 335', { cls: 'smf-blue', marker: 'm-arrow' })) +
      I('smf5-mb', 20, 10, '<div class="hd">Modbus</div><div class="smf5-pair"><span class="chip" id="smf5-mbc">Client</span><span class="chip" id="smf5-mbp">PLC</span></div>' +
        '<div class="smf-cap hidden" id="smf5-mbq">Read 40001–40004</div>' +
        '<div class="smf5-regs hidden" id="smf5-mbt">' + REGS.map(function (r) { return '<span>' + r[0] + '</span><b>' + r[1] + '</b>'; }).join('') + '</div>' +
        '<div class="field hidden" id="smf5-mbm"><i>40001 ÷ 10</i><b>72.5 °C</b></div>' +
        '<div class="smf-chips hidden" id="smf5-mbs"><span class="chip red">No built-in security</span></div>', { w: 240, cls: 'card gray hidden' }) +
      I('smf5-ua', 280, 10, '<div class="hd">OPC UA</div><div class="smf5-pair"><span class="chip" id="smf5-uac">Client</span><span class="chip" id="smf5-uas">Server</span></div>' +
        '<div class="smf5-tree hidden" id="smf5-uat"><div>Press1</div><div class="smf5-t1">Temperature <b>72.5 °C</b></div>' +
        '<div class="smf5-t2">Unit: °C · Quality: Good</div><div class="smf5-t2">Time: 09:00:01</div><div class="smf5-t1">State <b>Running</b></div></div>' +
        '<div class="smf-chips hidden" id="smf5-uasec"><span class="chip green">Certificates, signing, encryption</span></div>', { w: 240, cls: 'card blue hidden' }) +
      I('smf5-mq', 540, 10, '<div class="hd">MQTT</div><div class="smf5-pair"><span class="chip" id="smf5-mqp">Sensor</span><span class="chip amber" id="smf5-mqb">Broker</span></div>' +
        '<div class="smf5-subs hidden" id="smf5-mqs"><span class="chip" id="smf5-mqs0">Dashboard</span><span class="chip" id="smf5-mqs1">Historian</span><span class="chip" id="smf5-mqs2">AI model</span></div>' +
        '<div class="smf5-topic hidden" id="smf5-mqt">kitaura/plant1/press1/temperature</div>' +
        '<div class="smf-chips hidden" id="smf5-mqc"><span class="chip amber">Light; you choose the payload</span></div>', { w: 240, cls: 'card amber hidden' }) +
      node('smf5-n0', 20, 310, 'Machine', 'Modbus', 150, 'gray') + node('smf5-n1', 200, 310, 'Edge', 'OPC UA', 150, 'blue') +
      node('smf5-n2', 380, 310, 'Cloud', 'MQTT', 150, 'amber') +
      I('smf5-cmp', 550, 300, '<div class="hd">100 tags, every second</div>' + SMF.bar('smf5-b0', 'Polling', 'gray', 78) + SMF.bar('smf5-b1', 'On change', 'amber', 78),
        { w: 230, cls: 'card gray hidden' }) +
      moral('smf5-moral', 'Modbus: numbers · OPC UA: meaning · MQTT: reach'),
    steps: [
      { line: prAt('# Modbus, OPC UA and MQTT', 'Three common ways to get data off the shop floor'),
        say: 'Machines speak many protocols. Three matter most for IIoT: <b>Modbus</b>, <b>OPC UA</b> and <b>MQTT</b>.',
        run: function (a) { a.show('smf5-mb smf5-ua smf5-mq'); }, wait: 3200 },
      { line: prAt('# Modbus (since 1979)', '- The client polls a device: "send me registers 40001–40004"'),
        say: 'Modbus is old and everywhere. A client <b>polls</b>: “send me registers 40001 to 40004”, and the PLC answers with four numbers.',
        run: function (a) {
          a.show('smf5-mbq'); a.send('smf5-mbc', 'smf5-mbp', 'read', '');
          a.later(800, function () { a.send('smf5-mbp', 'smf5-mbc', '725, 1…', 'ok'); a.show('smf5-mbt'); });
        }, wait: 3800 },
      { line: prAt('- Only numbers: a register map says 40001 = temperature × 10'),
        say: 'The answer is just <b>725</b>. Only a separate register map tells you it means temperature × 10, so <b>72.5 °C</b>.',
        run: function (a) { a.show('smf5-mbm'); a.flash('smf5-mbm'); }, wait: 3800 },
      { line: prAt('- Simple and everywhere; classic Modbus has no security'),
        say: 'Classic Modbus has <b>no login and no encryption</b>: anyone on the network can read or even write registers.',
        run: function (a) { a.show('smf5-mbs'); }, wait: 3400 },
      { line: prAt('# OPC UA', '- Client–server (and publish–subscribe) with an information model', '- Press1 › Temperature = 72.5 °C, with unit, quality and timestamp'),
        say: 'OPC UA sends <b>meaning</b>, not just numbers: a browsable model where Press1 › Temperature is 72.5 °C, with unit, quality and time.',
        run: function (a) { a.show('smf5-uat'); a.send('smf5-uac', 'smf5-uas', 'browse', ''); }, wait: 4000 },
      { line: prAt('- Built-in security: certificates, signing, encryption'),
        say: 'OPC UA has <b>security built in</b>: each side proves who it is with certificates, and messages can be signed and encrypted.',
        run: function (a) { a.show('smf5-uasec'); }, wait: 3400 },
      { line: prAt('# MQTT', '- Devices publish to a broker; apps subscribe to topics', '- Topic: kitaura/plant1/press1/temperature'),
        say: 'MQTT is <b>publish–subscribe</b>. The sensor publishes once to a broker; every app subscribed to the topic gets a copy.',
        run: function (a) {
          a.show('smf5-mqs smf5-mqt'); a.send('smf5-mqp', 'smf5-mqb', '72.5', 'ok');
          [0, 1, 2].forEach(function (k) { a.later(800 + 150 * k, function () { a.send('smf5-mqb', 'smf5-mqs' + k, '72.5', 'ok'); }); });
        }, wait: 4000 },
      { line: prAt('- Light, good on poor networks; the payload format is up to you'),
        say: 'MQTT is light and copes with poor networks. But it does not say what the payload means: teams must <b>agree a format</b>.',
        run: function (a) { a.show('smf5-mqc'); }, wait: 3600 },
      { line: prAt('# How they fit together', '- Modbus at the machine → OPC UA at the edge → MQTT to the cloud', '- Polling 100 tags a second = 100 reads; MQTT on change = 12 messages'),
        say: 'They work <b>together</b>: Modbus at the machine, OPC UA at the edge, MQTT to the cloud. Sending only changes cut 100 reads to 12 messages.',
        run: function (a) {
          a.show('smf5-n0 smf5-n1 smf5-n2 smf5-cmp'); a.draw('smf5-w0 smf5-w1');
          a.css('smf5-b0-f', 'width', '100%'); a.text('smf5-b0-v', TAGS + '/s');
          a.css('smf5-b1-f', 'width', (CHANGED * 100) + '%'); a.text('smf5-b1-v', MSGS + '/s');
        }, wait: 4200 },
      { line: prAt('# How they fit together'),
        say: 'Choose by the job: <b>numbers</b> from old devices, <b>meaning</b> at the edge, <b>reach</b> to many consumers.',
        run: function (a) { a.show('smf5-moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 6. Edge, Cloud and a Reference Architecture ======================= */
  var ecL = [
    '# Edge, Cloud and a Reference Architecture',
    'Kitaura Plant 1: 8 presses, 1,200 tags',
    '',
    '# Edge: close to the machines',
    '- Fast decisions (under 100 ms), keeps working when the internet is down',
    '- Filters and summarizes before sending',
    '',
    '# The numbers',
    '- Raw: 1,200 tags × 10 a second = 12,000 values a second',
    '- Edge sends 1-minute averages: 1,200 values a minute',
    '- That is 600 times less data to send',
    '',
    '# Reference architecture',
    '- Machines → PLCs → edge gateway (OPC UA client)',
    '- Edge → site historian, and → MQTT broker → cloud data lake',
    '- A DMZ between OT and IT; connections start from the OT side',
    '- MES and dashboards read the historian, not the PLCs',
    '',
    '# Cloud: far away, very big',
    '- Analytics across plants, AI model training, years of storage',
    '',
    '# When the link fails',
    '- The edge buffers data and sends it later (store and forward)',
    '',
    '# Rule of thumb',
    '- Control stays at the edge; learning happens in the cloud'
  ];
  var ecAt = SMF.finder(ecL, 'smf-edge-cloud');
  var ETAGS = 1200, EHZ = 10, RAWS = ETAGS * EHZ, RAWMIN = RAWS * 60, SENT = ETAGS, RATIO = RAWMIN / SENT;
  if (RAWS !== 12000 || RATIO !== 600) throw new Error('smf-edge-cloud: data drifted');
  var region = function (id, x, w, label) {
    return I(id, x, 14, '<span class="region-l">' + label + '</span>', { w: w, h: 246, cls: 'region hidden' });
  };
  S.push({
    level: 'mid', id: 'smf-edge-cloud', title: 'Edge, Cloud and a Reference Architecture', pillar: 'Architecture', file: 'edge-cloud.md',
    tag: 'The <b>edge</b> acts fast and filters; the <b>cloud</b> learns across plants. A DMZ sits between them.',
    code: ecL.join('\n'),
    html:
      region('smf6-zot', 10, 400, 'OT · plant floor') + region('smf6-zdmz', 418, 94, 'DMZ') + region('smf6-zit', 520, 270, 'IT and cloud') +
      svg(
        wire('smf6-w0', 'M128 72 L150 72', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf6-w1', 'M253 72 L278 72', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf6-loop', 'M278 92 L253 92', { cls: 'smf-green', marker: 'm-arrow' }) +
        wire('smf6-w2', 'M335 102 L335 156', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf6-w3', 'M278 186 L253 186', { cls: 'smf-purple', marker: 'm-arrow' }) +
        wire('smf6-w4', 'M393 80 L428 80', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf6-w5', 'M504 80 L533 80', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf6-w6', 'M645 72 L665 72', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf6-w7', 'M590 102 L640 156', { cls: 'smf-blue', marker: 'm-arrow' })) +
      node('smf6-press', 22, 46, 'Presses ×8', '1,200 tags', 106, 'gray') +
      node('smf6-plc', 150, 46, 'PLCs', 'Level 1', 103, 'gray') +
      node('smf6-edge', 278, 46, 'Edge gateway', 'OPC UA client', 115, 'blue') +
      node('smf6-hist', 278, 158, 'Site historian', 'Time-series', 115, 'purple') +
      node('smf6-mes', 120, 158, 'MES, dashboards', 'Read the historian', 133, 'purple') +
      node('smf6-fw', 428, 54, 'Firewall', 'Out only', 76, 'red') +
      node('smf6-brk', 533, 46, 'MQTT broker', 'Cloud', 112, 'amber') +
      node('smf6-lake', 665, 46, 'Data lake', 'Years of data', 115, 'green') +
      node('smf6-ai', 590, 158, 'Analytics, AI', 'Across plants', 140, 'green') +
      I('smf6-num', 20, 276, '<div class="hd">Data volume</div>' +
        '<div class="field"><i>Raw: 1,200 tags × 10 a second</i><b id="smf6-raw"></b></div>' +
        '<div class="field hidden" id="smf6-sentf"><i>Sent: 1-minute averages</i><b id="smf6-sent"></b></div>' +
        '<div class="field hidden" id="smf6-ratf"><i>Less data to send</i><b id="smf6-rat"></b></div>', { w: 390, cls: 'card blue hidden' }) +
      I('smf6-buf', 430, 276, '<div class="hd">Internet down</div><div class="smf-txt">The edge keeps control running and <b>buffers</b> data; it sends it when the link returns.</div>',
        { w: 350, cls: 'card red hidden' }) +
      moral('smf6-moral', 'Control at the edge, learning in the cloud'),
    steps: [
      { line: ecAt('# Edge, Cloud and a Reference Architecture', 'Kitaura Plant 1: 8 presses, 1,200 tags'),
        say: 'Kitaura Plant 1 has 8 presses with <b>1,200 tags</b> (named signals) in their PLCs. Where should that data go?',
        run: function (a) { a.show('smf6-zot smf6-press smf6-plc'); a.draw('smf6-w0'); }, wait: 3400 },
      { line: ecAt('# Edge: close to the machines', '- Fast decisions (under 100 ms), keeps working when the internet is down'),
        say: 'An <b>edge gateway</b> is a small computer next to the machines. It answers in under 100 ms and does not need the internet.',
        run: function (a) { a.show('smf6-edge'); a.draw('smf6-w1 smf6-loop'); }, wait: 3600 },
      { line: ecAt('# The numbers', '- Raw: 1,200 tags × 10 a second = 12,000 values a second'),
        say: 'Read 10 times a second, 1,200 tags make <b>12,000 values a second</b>. Sending all of it to the cloud is slow and costly.',
        run: function (a) { a.show('smf6-num'); a.set('smf6-raw', num(RAWS) + '/s'); }, wait: 3600 },
      { line: ecAt('- Filters and summarizes before sending', '- Edge sends 1-minute averages: 1,200 values a minute', '- That is 600 times less data to send'),
        say: 'The edge <b>summarizes</b>: one average per tag per minute, 1,200 values instead of 720,000. That is <b>600 times</b> less.',
        run: function (a) {
          a.show('smf6-sentf smf6-ratf'); a.set('smf6-sent', num(SENT) + '/min'); a.set('smf6-rat', RATIO + '×');
        }, wait: 4000 },
      { line: ecAt('# Reference architecture', '- Machines → PLCs → edge gateway (OPC UA client)', '- Edge → site historian, and → MQTT broker → cloud data lake'),
        say: 'The full picture: the edge writes to a <b>site historian</b> in the plant, and publishes summaries over MQTT to the cloud.',
        run: function (a) {
          a.show('smf6-hist smf6-zit smf6-brk smf6-lake'); a.draw('smf6-w2 smf6-w6');
          a.show('smf6-zdmz'); a.draw('smf6-w4 smf6-w5');
        }, wait: 4000 },
      { line: ecAt('- A DMZ between OT and IT; connections start from the OT side'),
        say: 'A <b>DMZ</b> and firewall sit between OT and IT. Connections start from the plant side, so nobody outside can reach a PLC directly.',
        run: function (a) { a.show('smf6-fw'); a.flash('smf6-fw'); a.send('smf6-edge', 'smf6-brk', 'out', 'ok'); }, wait: 4000 },
      { line: ecAt('- MES and dashboards read the historian, not the PLCs'),
        say: 'The MES and dashboards read the <b>historian</b>, not the PLCs, so a busy report never slows down machine control.',
        run: function (a) { a.show('smf6-mes'); a.draw('smf6-w3'); }, wait: 3600 },
      { line: ecAt('# Cloud: far away, very big', '- Analytics across plants, AI model training, years of storage'),
        say: 'The <b>cloud</b> is big but far away: compare plants, train AI models on years of data, then send the models back to the edge.',
        run: function (a) { a.show('smf6-ai'); a.draw('smf6-w7'); }, wait: 3800 },
      { line: ecAt('# When the link fails', '- The edge buffers data and sends it later (store and forward)'),
        say: 'The internet link fails. Control carries on at the edge, which <b>buffers</b> the data and sends it when the link is back.',
        run: function (a) { a.show('smf6-buf'); a.rm('smf6-w5', 'smf-blue'); a.add('smf6-w5', 'smf-red'); tone(a, 'smf6-edge', 'green'); }, wait: 3800 },
      { line: ecAt('# Rule of thumb', '- Control stays at the edge; learning happens in the cloud'),
        say: 'The rule of thumb: anything that must be <b>fast or safe</b> stays at the edge; anything that needs <b>scale</b> goes to the cloud.',
        run: function (a) { a.hide('smf6-buf'); a.rm('smf6-w5', 'smf-red'); a.add('smf6-w5', 'smf-blue'); a.show('smf6-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 7. Historians and Time-Series Data ======================= */
  var hsL = [
    '# Historians and Time-Series Data',
    'Tag P3.OilTemp on press 3, read every second',
    '',
    '# One record',
    '- Tag, timestamp, value, quality',
    '- P3.OilTemp · 09:00:01 · 60.2 °C · Good',
    '',
    '# Volume',
    '- 1 reading a second = 86,400 a day for one tag',
    '- 1,200 tags = 103,680,000 rows a day',
    '',
    '# Deadband compression',
    '- Store a value only when it moves more than 0.5 °C',
    '- This minute: 6 of 60 readings stored',
    '- A quiet day: 86,400 → 2,160 stored (97.5% saved)',
    '',
    '# Reading it back',
    '- Draw straight lines between stored points',
    '- Summaries: min, max and average per minute or per shift',
    '',
    '# Quality flags matter',
    '- A broken sensor sent 0.0 with quality Bad',
    '- Counted in, it drags the average from 62.2 to 61.2 °C'
  ];
  var hsAt = SMF.finder(hsL, 'smf-historian');
  var NZ = [0, 0.15, -0.1, 0.2, -0.15, 0.05, 0.1, -0.2, 0.15, -0.05], BAD = 45, DB = 0.5;
  var V = []; for (var k = 0; k < 60; k++) V.push(Math.round((60 + 0.05 * k + (k >= 30 ? 1.5 : 0) + NZ[k % 10]) * 10) / 10);
  var KEPT = [0], lastV = V[0];
  for (k = 1; k < 60; k++) { if (k === BAD) continue; if (Math.abs(V[k] - lastV) > DB + 1e-9) { KEPT.push(k); lastV = V[k]; } }
  var GOODV = V.filter(function (v, i) { return i !== BAD; });
  var AVG = GOODV.reduce(function (s, v) { return s + v; }, 0) / GOODV.length;
  var AVGB = (GOODV.reduce(function (s, v) { return s + v; }, 0) + 0) / V.length;
  var MINV = Math.min.apply(null, GOODV), MAXV = Math.max.apply(null, GOODV);
  var DAYP = 86400, DAYK = 2160;
  if (KEPT.length !== 6 || AVG.toFixed(1) !== '62.2' || AVGB.toFixed(1) !== '61.2' || MINV !== 60 || MAXV !== 64.6 ||
      1200 * DAYP !== 103680000 || (1 - DAYK / DAYP) !== 0.975 || V[1] !== 60.2) throw new Error('smf-historian: data drifted');
  /* chart: 60 points, x 40..512, y for 59..65 °C over 190..10 */
  var CX = function (i) { return 40 + i * 8; }, CY = function (v) { return 190 - (v - 59) / 6 * 180; };
  var chartSvg = '<svg class="smf-chart" width="500" height="216" viewBox="0 0 500 216">' +
    [59, 61, 63, 65].map(function (t) { return '<line class="smf-grid" x1="36" x2="520" y1="' + CY(t) + '" y2="' + CY(t) + '"/><text x="6" y="' + (CY(t) + 4) + '">' + t + '</text>'; }).join('') +
    '<path class="smf-ax" d="M36 6 L36 200 L520 200"/><text x="440" y="214">60 s</text>' +
    '<polyline id="smf7-trend" class="smf7-trend smf-off" points="' + KEPT.map(function (i) { return CX(i) + ',' + CY(V[i]); }).join(' ') + ' ' + CX(59) + ',' + CY(V[KEPT[KEPT.length - 1]]) + '"/>' +
    V.map(function (v, i) {
      if (i === BAD) return '<circle id="smf7-bad" class="smf7-pt smf7-badpt smf-off" cx="' + CX(i) + '" cy="200" r="4.5"/>';
      return '<circle id="smf7-p' + i + '" class="smf7-pt smf-off' + (KEPT.indexOf(i) >= 0 ? ' smf7-k' : '') + '" cx="' + CX(i) + '" cy="' + CY(v) + '" r="2.6"/>';
    }).join('') + '</svg>';
  var allPts = V.map(function (v, i) { return i === BAD ? 'smf7-bad' : 'smf7-p' + i; }).filter(function (id) { return id !== 'smf7-bad'; });
  S.push({
    level: 'mid', id: 'smf-historian', title: 'Historians and Time-Series Data', pillar: 'Data', file: 'historian.md',
    tag: 'A historian stores <b>tag, time, value and quality</b> for years, and compresses what does not change.',
    code: hsL.join('\n'),
    html:
      I('smf7-rec', 20, 10, '<div class="smf7-row"><span><i>Tag</i>P3.OilTemp</span><span><i>Timestamp</i>09:00:01</span>' +
        '<span><i>Value</i>60.2 °C</span><span><i>Quality</i>Good</span></div>', { w: 760, cls: 'card purple hidden' }) +
      I('smf7-chart', 20, 82, '<div class="hd">P3.OilTemp · one minute</div>' + chartSvg +
        '<div class="smf-cap" id="smf7-cap">60 readings</div>', { w: 520, cls: 'card gray hidden' }) +
      I('smf7-vol', 560, 82, '<div class="hd">Volume</div><div class="field"><i>One tag, one day</i><b>' + num(DAYP) + '</b></div>' +
        '<div class="field"><i>1,200 tags, one day</i><b>' + num(1200 * DAYP) + '</b></div>', { w: 220, cls: 'card blue hidden' }) +
      I('smf7-cmp', 560, 212, '<div class="hd">Deadband ±0.5 °C</div><div class="field"><i>A quiet day</i><b>' + num(DAYK) + '</b></div>' +
        '<div class="field"><i>Saved</i><b>' + pct(1 - DAYK / DAYP) + '</b></div>', { w: 220, cls: 'card amber hidden' }) +
      I('smf7-agg', 560, 212, '<div class="hd">This minute</div><div class="field"><i>Min · max</i><b>' + MINV.toFixed(1) + ' · ' + MAXV.toFixed(1) + '</b></div>' +
        '<div class="field"><i>Average (Good only)</i><b id="smf7-avg">' + AVG.toFixed(1) + ' °C</b></div>' +
        '<div class="field hidden" id="smf7-avgbf"><i>With the Bad value</i><b class="smf7-redv">' + AVGB.toFixed(1) + ' °C</b></div>', { w: 220, cls: 'card green hidden' }) +
      I('smf7-badl', 400, 280, '0.0 · Bad', { cls: 'smf-tag red hidden' }) +
      moral('smf7-moral', 'Store less, keep the meaning, trust the quality flag'),
    steps: [
      { line: hsAt('# Historians and Time-Series Data', '# One record', '- Tag, timestamp, value, quality', '- P3.OilTemp · 09:00:01 · 60.2 °C · Good'),
        say: 'A <b>historian</b> is a database for machine signals. Every record has four parts: tag, timestamp, value and quality.',
        run: function (a) { a.show('smf7-rec'); }, wait: 3600 },
      { line: hsAt('Tag P3.OilTemp on press 3, read every second'),
        say: 'Here is one minute of oil temperature on press 3, read <b>every second</b>: 60 readings, slowly rising, with a step at 30 s.',
        run: function (a) { a.show('smf7-chart'); a.rm(allPts, 'smf-off'); }, wait: 3600 },
      { line: hsAt('# Volume', '- 1 reading a second = 86,400 a day for one tag', '- 1,200 tags = 103,680,000 rows a day'),
        say: 'One tag makes <b>86,400</b> readings a day. A plant with 1,200 tags makes over <b>100 million</b> rows a day.',
        run: function (a) { a.show('smf7-vol'); }, wait: 3600 },
      { line: hsAt('# Deadband compression', '- Store a value only when it moves more than 0.5 °C', '- This minute: 6 of 60 readings stored'),
        say: 'So historians <b>compress</b>. With a deadband of 0.5 °C, a reading is stored only if it moved more than that: here 6 of 60.',
        run: function (a) {
          a.add(allPts, 'smf7-dim'); a.rm(KEPT.map(function (i) { return 'smf7-p' + i; }), 'smf7-dim');
          a.text('smf7-cap', KEPT.length + ' of 60 stored');
        }, wait: 4000 },
      { line: hsAt('- A quiet day: 86,400 → 2,160 stored (97.5% saved)'),
        say: 'On a quiet day the same rule keeps <b>2,160</b> of 86,400 readings: 97.5% less storage, almost no lost information.',
        run: function (a) { a.show('smf7-cmp'); }, wait: 3600 },
      { line: hsAt('# Reading it back', '- Draw straight lines between stored points'),
        say: 'To read it back, the historian draws <b>straight lines</b> between stored points. Every skipped reading lies within 0.5 °C of the line.',
        run: function (a) { a.rm('smf7-trend', 'smf-off'); }, wait: 3800 },
      { line: hsAt('- Summaries: min, max and average per minute or per shift'),
        say: 'Reports rarely want raw points. They ask for <b>summaries</b>: min, max and average per minute, per shift or per batch.',
        run: function (a) { a.hide('smf7-cmp'); a.show('smf7-agg'); }, wait: 3600 },
      { line: hsAt('# Quality flags matter', '- A broken sensor sent 0.0 with quality Bad', '- Counted in, it drags the average from 62.2 to 61.2 °C'),
        say: 'At 45 s a loose cable sent <b>0.0, quality Bad</b>. Count it in and the average drops a full degree. Filter by quality first.',
        run: function (a) { a.rm('smf7-bad', 'smf-off'); a.show('smf7-badl smf7-avgbf'); }, wait: 4000 },
      { line: hsAt('# Quality flags matter'),
        say: 'A good historian setup: <b>compress wisely</b>, summarize for reports, and never ignore the quality flag.',
        run: function (a) { a.show('smf7-moral'); }, wait: 3400 }
    ]
  });

  /* ======================= 8. OEE from Machine Signals ======================= */
  var oeL = [
    '# OEE from Machine Signals',
    'Press 3, one shift, data straight from the PLC',
    '',
    '# Four signals are enough to start',
    '- Running (on/off), Fault (on/off), PartCount, RejectCount',
    '',
    '# Turn signals into states',
    '- Stopped 5 min or more = downtime; shorter = minor stop',
    '- Planned 450 min, down 50 min → run time 400 min',
    '',
    '# Availability = run ÷ planned',
    '- 400 ÷ 450 = 88.9%',
    '# Performance = ideal cycle × count ÷ run',
    '- 0.5 min × 720 = 360 ÷ 400 = 90%',
    '- The missing 40 min = 80 minor stops of 30 s',
    '# Quality = good ÷ count',
    '- (720 − 18) ÷ 720 = 97.5%',
    '# OEE',
    '- 88.9% × 90% × 97.5% = 78%',
    '- Check: 702 good × 0.5 min ÷ 450 min = 78%',
    '',
    '# The paper log said 86.7%',
    '- It recorded the long stops but not the minor ones'
  ];
  var oeAt = SMF.finder(oeL, 'smf-oee-signals');
  var PLAN = 450, DOWNS = [[120, 30], [300, 20]], CYC = 0.5, COUNT = 720, REJ = 18, MICRO = 80, MICROS = 0.5;
  var DOWN = DOWNS.reduce(function (s, d) { return s + d[1]; }, 0), RUN = PLAN - DOWN, GOOD = COUNT - REJ;
  var AV = RUN / PLAN, PF = CYC * COUNT / RUN, QL = GOOD / COUNT, OEE = AV * PF * QL, PAPER = AV * QL;
  if (DOWN !== 50 || RUN !== 400 || !near(PF, 0.9) || !near(QL, 0.975) || !near(OEE, 0.78) || !near(GOOD * CYC / PLAN, 0.78) ||
      MICRO * MICROS !== RUN - CYC * COUNT || pct(AV) !== '88.9%' || pct(PAPER) !== '86.7%') throw new Error('smf-oee-signals: data drifted');
  /* timeline 1 px per minute; minor stops every 5 run-minutes */
  var runToClock = function (r) { var t = r; DOWNS.forEach(function (d) { if (t >= d[0]) t += d[1]; }); return t; };
  var ticks = ''; for (var m = 0; m < MICRO; m++) ticks += '<i style="left:' + runToClock(2.5 + m * 5).toFixed(1) + 'px"></i>';
  var sig = function (k, label, val) { return '<div class="field"><i>' + label + '</i><b id="smf8-s' + k + '">' + val + '</b></div>'; };
  S.push({
    level: 'mid', id: 'smf-oee-signals', title: 'OEE from Machine Signals', pillar: 'KPIs', file: 'oee-signals.md',
    tag: 'Four PLC signals give an honest <b>OEE</b>, including the minor stops that paper logs miss.',
    code: oeL.join('\n'),
    html:
      I('smf8-sig', 20, 10, '<div class="hd">PLC signals · press 3</div>' + sig(0, 'Running', '1') + sig(1, 'Fault', '0') +
        sig(2, 'PartCount', num(COUNT)) + sig(3, 'RejectCount', REJ), { w: 240, cls: 'card gray hidden' }) +
      I('smf8-tl', 280, 10, '<div class="hd">Shift timeline · 450 min</div><div class="smf8-bar" id="smf8-bar">' +
        DOWNS.map(function (d, k) { return '<b class="smf8-down" id="smf8-d' + k + '" style="left:' + d[0] + 'px;width:' + d[1] + 'px"></b>'; }).join('') +
        '<span class="smf8-ticks" id="smf8-ticks">' + ticks + '</span></div>' +
        '<div class="smf8-key"><span class="smf8-kr">Run</span><span class="smf8-kd">Down ≥ 5 min</span><span class="smf8-km">Minor stop</span></div>',
        { w: 500, cls: 'card blue hidden' }) +
      I('smf8-g', 20, 176, '<div class="hd">OEE, computed</div>' + SMF.bar('smf8-a', 'Availability', 'blue', 104) + SMF.bar('smf8-p', 'Performance', 'purple', 104) +
        SMF.bar('smf8-q', 'Quality', 'green', 104) + SMF.bar('smf8-o', 'OEE', 'amber', 104), { w: 470, cls: 'card gray hidden' }) +
      I('smf8-paper', 510, 176, '<div class="hd">Paper log vs PLC</div><div class="field"><i>Paper (no minor stops)</i><b>' + pct(PAPER) + '</b></div>' +
        '<div class="field"><i>From signals</i><b>' + pct(OEE) + '</b></div><div class="smf-txt">The 40 min gap hid in 80 stops of 30 s.</div>',
        { w: 270, cls: 'card red hidden' }) +
      moral('smf8-moral', 'Measure from signals, not from memory'),
    steps: [
      { line: oeAt('# OEE from Machine Signals', '# Four signals are enough to start', '- Running (on/off), Fault (on/off), PartCount, RejectCount'),
        say: 'OEE (overall equipment effectiveness) can come straight from the PLC. <b>Four signals</b> are enough: running, fault and two counters.',
        run: function (a) { a.show('smf8-sig'); }, wait: 3600 },
      { line: oeAt('Press 3, one shift, data straight from the PLC'),
        say: 'The Running signal draws the shift as a <b>timeline</b>: 450 planned minutes on one bar, one pixel per minute.',
        run: function (a) { a.show('smf8-tl'); }, wait: 3400 },
      { line: oeAt('# Turn signals into states', '- Stopped 5 min or more = downtime; shorter = minor stop', '- Planned 450 min, down 50 min → run time 400 min'),
        say: 'A rule turns signals into <b>states</b>: a stop of 5 min or more is downtime. Two stops add up to 50 min, leaving 400 min of run time.',
        run: function (a) { a.add('smf8-bar', 'smf8-show-down'); a.text('smf8-s0', '0'); a.text('smf8-s1', '1'); }, wait: 4000 },
      { line: oeAt('# Availability = run ÷ planned', '- 400 ÷ 450 = 88.9%'),
        say: '<b>Availability</b> = run time ÷ planned time = 400 ÷ 450 = <b>88.9%</b>.',
        run: function (a) {
          a.text('smf8-s0', '1'); a.text('smf8-s1', '0');
          a.show('smf8-g'); a.css('smf8-a-f', 'width', pct(AV)); a.text('smf8-a-v', pct(AV));
        }, wait: 3400 },
      { line: oeAt('# Performance = ideal cycle × count ÷ run', '- 0.5 min × 720 = 360 ÷ 400 = 90%', '- The missing 40 min = 80 minor stops of 30 s'),
        say: '720 parts at the ideal 0.5 min need 360 min, but the press ran 400. <b>Performance 90%</b>. The signals show why: 80 short stops.',
        run: function (a) { a.add('smf8-bar', 'smf8-show-ticks'); a.css('smf8-p-f', 'width', pct(PF)); a.text('smf8-p-v', pct(PF)); }, wait: 4200 },
      { line: oeAt('# Quality = good ÷ count', '- (720 − 18) ÷ 720 = 97.5%'),
        say: 'The reject counter says 18 of 720 were bad. <b>Quality</b> = 702 ÷ 720 = <b>97.5%</b>.',
        run: function (a) { a.css('smf8-q-f', 'width', pct(QL)); a.text('smf8-q-v', pct(QL)); a.flash('smf8-s3'); }, wait: 3400 },
      { line: oeAt('# OEE', '- 88.9% × 90% × 97.5% = 78%', '- Check: 702 good × 0.5 min ÷ 450 min = 78%'),
        say: '<b>OEE</b> = 88.9% × 90% × 97.5% = <b>78%</b>. Check: 702 good parts × 0.5 min is 351 useful minutes out of 450.',
        run: function (a) { a.css('smf8-o-f', 'width', pct(OEE)); a.text('smf8-o-v', pct(OEE)); a.flash('smf8-o'); }, wait: 4000 },
      { line: oeAt('# The paper log said 86.7%', '- It recorded the long stops but not the minor ones'),
        say: 'The operator’s paper log said <b>86.7%</b>: it caught the long stops but not 80 stops of 30 s. Nobody writes those down.',
        run: function (a) { a.show('smf8-paper'); }, wait: 4000 },
      { line: oeAt('- The missing 40 min = 80 minor stops of 30 s'),
        say: 'Automatic OEE is less flattering but <b>true</b>, and it points straight at the biggest hidden loss: minor stops.',
        run: function (a) { a.show('smf8-moral'); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'smf-protocols': {
      facts: [
        ['Modbus RTU / TCP', 'Modbus over serial lines or over Ethernet; registers and coils, polled by a client'],
        ['OPC UA (IEC 62541)', 'Platform-independent standard with an information model and built-in security'],
        ['MQTT', 'OASIS standard publish–subscribe protocol; current versions 3.1.1 and 5'],
        ['Sparkplug B', 'An open specification that defines MQTT topics and payloads for industrial data'],
        ['Fieldbus / industrial Ethernet', 'Vendor families such as PROFINET, EtherNet/IP and EtherCAT, used inside machines']
      ],
      pitfalls: [
        'Reading Modbus registers without the register map: the numbers mean nothing.',
        'Exposing Modbus or an unsecured OPC UA server on a network that IT users can reach.',
        'Every team inventing its own MQTT topic names and payloads.'
      ],
      uses: [
        'Reading an old power meter or temperature controller with Modbus TCP.',
        'An edge gateway browsing a PLC’s OPC UA server for its tags.',
        'Publishing machine states over MQTT to dashboards, a historian and an AI service at once.'
      ],
      interview: [
        { q: 'Polling or publish–subscribe: which would you use for 5,000 sensors over a cellular link?', a: 'Publish–subscribe (MQTT): devices send only on change to one broker, which uses far less bandwidth than polling each device, and many apps can subscribe.' },
        { q: 'What does OPC UA add over Modbus?', a: 'Meaning and security: named, typed variables with units, quality and timestamps in a browsable model, plus authentication and encryption.' }
      ]
    },
    'smf-edge-cloud': {
      facts: [
        ['Edge gateway', 'An industrial PC near the machines that collects, filters and forwards data'],
        ['Store and forward', 'Buffering data locally during an outage and sending it later'],
        ['DMZ', 'A network zone between OT and IT where shared services (for example a historian copy) sit'],
        ['Data lake', 'Cheap, large storage for raw and summarized data from many sources'],
        ['Latency', 'Delay between an event and the reaction; control loops need milliseconds']
      ],
      pitfalls: [
        'Sending only averages: short peaks and faults vanish. Also send min, max and events.',
        'Putting a control decision in the cloud: a network outage then stops the line.',
        'Opening inbound connections from the internet into the OT network.'
      ],
      uses: [
        'Running a trained anomaly model on the edge gateway, retraining it in the cloud.',
        'Comparing OEE across five plants in one cloud dashboard.',
        'Keeping a plant running during an internet outage with local HMIs and a site historian.'
      ],
      interview: [
        { q: 'What belongs at the edge and what in the cloud?', a: 'Edge: anything fast, safety-related or that must work offline, plus filtering. Cloud: heavy analytics, model training, long-term storage and cross-plant views.' },
        { q: '1,200 tags at 10 Hz is too much to send. What do you do?', a: 'Summarize at the edge (for example 1-minute min/max/average), send changes only, and keep full resolution in the site historian for investigations.' }
      ]
    },
    'smf-historian': {
      facts: [
        ['Historian', 'A time-series database built for plant signals: fast writes, compression, years of storage'],
        ['Tag', 'A named signal such as P3.OilTemp; the key of every record'],
        ['Deadband', 'Store a new value only when it changes by more than a set amount'],
        ['Swinging door', 'A common historian compression that keeps points so the line between them stays within a tolerance'],
        ['Quality code', 'Good, Bad or Uncertain, sent with each value by the source']
      ],
      pitfalls: [
        'A deadband so wide that real changes are thrown away; set it per tag from the sensor’s accuracy.',
        'Averaging values whose quality is Bad or Uncertain.',
        'Mixing time zones or clocks that drift: align every source to one time server.'
      ],
      uses: [
        'Investigating a defect by replaying all press signals around the time it was made.',
        'Feeding shift reports and OEE with per-minute summaries.',
        'Providing clean training data for predictive maintenance models.'
      ],
      interview: [
        { q: 'Why not store plant data in a normal relational database?', a: 'You can at small scale, but historians are built for millions of writes per second, compression and time-based queries such as interpolation and per-interval summaries.' },
        { q: 'How do you choose a deadband?', a: 'Start from the sensor’s accuracy and what the process engineers need to see; a value smaller than the sensor noise wastes space, a value much larger hides real changes.' }
      ]
    },
    'smf-oee-signals': {
      facts: [
        ['OEE', 'Availability × performance × quality = good count × ideal cycle time ÷ planned time'],
        ['Ideal cycle time', 'The fastest proven time for one part; choose it once and keep it fixed'],
        ['Minor stop', 'A short stop, often under a few minutes, usually counted as a performance loss'],
        ['State model', 'Rules that turn raw signals into states such as running, down, minor stop or idle'],
        ['TEEP', 'OEE measured against all calendar time, not only planned time']
      ],
      pitfalls: [
        'Using a slow “standard” cycle time instead of the ideal one, which makes performance look perfect.',
        'Changing the downtime threshold between plants and then comparing their OEE.',
        'Counting rejects from a separate system with different time windows.'
      ],
      uses: [
        'Automatic OEE on the line screen, refreshed every minute.',
        'Ranking losses by minutes to choose the next kaizen project.',
        'Checking whether an improvement really changed performance, not just the paperwork.'
      ],
      interview: [
        { q: 'Manual OEE is 87% and automatic OEE is 78%. Which do you trust?', a: 'The automatic one, after checking the state rules and ideal cycle time. Manual logs usually miss minor stops and round counts, so they overstate performance.' },
        { q: 'Which PLC signals do you need for OEE?', a: 'A running state, a fault or stop reason, a total part counter and a reject (or good) counter, plus the planned schedule from the MES.' }
      ]
    }
  });
})();
