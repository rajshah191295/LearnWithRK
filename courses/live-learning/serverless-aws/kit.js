/* Serverless on AWS track: small lesson builder shared by the four level files (holds no visible text).
 * A lesson lists, per step, which stage items are shown and which texts, tones and CSS values they have.
 * The builder carries these values forward, so every step paints its full end state and a jump
 * (#lesson/5) lands on exactly the same picture as playback.
 * Step `line` may be a number or a piece of text found in the code (first line that contains it).
 * Every class and id starts with svl-. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var K = (window.SVL = {});

  /* ---------- markup helpers ---------- */
  K.node = function (id, x, y, w, head, body, tone, extra) {
    return I(id, x, y, '<div class="hd">' + head + '</div>' +
      (body == null ? '' : '<div class="svl-b" id="' + id + 'b">' + body + '</div>'),
      { w: w, cls: 'card svl-n ' + (tone || 'gray') + ' hidden' + (extra ? ' ' + extra : '') });
  };
  K.chip = function (id, x, y, html, tone) { return I(id, x, y, html, { cls: 'chip ' + (tone || 'gray') + ' hidden' }); };
  K.label = function (id, x, y, html, w) { return I(id, x, y, html, { w: w, cls: 'label svl-l hidden' }); };
  K.region = function (id, x, y, w, h, title) {
    return I(id, x, y, '<span class="region-l">' + title + '</span>', { w: w, h: h, cls: 'region svl-rg hidden' });
  };
  K.moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  K.bar = function (id, x, y, w, label, tone) {
    return I(id, x, y, '<span class="svl-bl">' + label + '</span><span class="svl-bt"><i id="' + id + 'f"></i></span>' +
      '<b class="svl-bv" id="' + id + 'v"></b>', { w: w, cls: 'svl-bar ' + (tone || 'blue') + ' hidden' });
  };
  K.field = function (label, value, id) {
    return '<div class="field"><i>' + label + '</i><b' + (id ? ' id="' + id + '"' : '') + '>' + value + '</b></div>';
  };
  K.cell = function (w, html, cls, id) {
    return '<span class="svl-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + html + '</span>';
  };
  K.row = function (id, x, y, w, cells, tone) { return I(id, x, y, cells, { w: w, cls: 'svl-row ' + (tone || 'gray') + ' hidden' }); };
  K.wire = function (id, d, cls) { return LL.wire(id, d, { cls: cls || '' }); };
  K.range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  K.ids = function (p, n) { return K.range(n).map(function (k) { return p + k; }).join(' '); };
  K.comma = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  K.usd = function (v, d) { return '$' + K.comma(v.toFixed(d || 0)); };
  K.yen = function (v) { return '¥' + K.comma(Math.round(v)); };
  K.pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };

  /* ---------- the lesson builder ---------- */
  K.lesson = function (d) {
    var lines = d.code.split('\n');
    var find = function (t) {
      if (typeof t === 'number') return t;
      for (var i = 0; i < lines.length; i++) if (lines[i].indexOf(t) >= 0) return i;
      throw new Error(d.id + ': no code line with ' + t);
    };
    var all = [], base = {};
    d.html.replace(/id="([^"]+)" class="(item|wire)\b([^"]*)"/g, function (m, id, kind, cls) {
      all.push([id, kind]);
      var t = cls.split(/\s+/).filter(function (c) { return TONES.indexOf(c) >= 0 && c; });
      base[id] = t.length ? t[t.length - 1] : '';
    });
    var seen = {};
    d.html.replace(/id="([^"]+)"/g, function (m, id) {
      if (seen[id]) throw new Error(d.id + ': duplicate id ' + id);
      seen[id] = 1;
    });
    var init = d.init || {};
    var keys = { set: {}, tone: {}, css: {} };
    d.steps.forEach(function (s) {
      ['set', 'tone', 'css'].forEach(function (k) { Object.keys(s[k] || {}).forEach(function (x) { keys[k][x] = 1; }); });
    });
    var snap = { set: Object.assign({}, init.set), tone: {}, css: Object.assign({}, init.css) };
    var shown = [];
    var steps = d.steps.map(function (s, n) {
      ['set', 'tone', 'css'].forEach(function (k) { snap[k] = Object.assign({}, snap[k], s[k] || {}); });
      var st = { set: snap.set, tone: snap.tone, css: snap.css };
      var list = String(s.show || '').trim().split(/\s+/).filter(Boolean);
      if (list[0] === '+') shown = shown.concat(list.slice(1)); else shown = list;
      if (s.drop) { var dr = s.drop.split(/\s+/); shown = shown.filter(function (x) { return dr.indexOf(x) < 0; }); }
      var on = shown.slice();
      var known = Object.keys(base).length > 0; // no ids = stubbed drawing (catalog sandbox)
      on.forEach(function (id) { if (known && !(id in base)) throw new Error(d.id + ': step ' + (n + 1) + ' shows unknown ' + id); });
      var out = {
        say: s.say, wait: s.wait || 3600,
        run: function (a) {
          all.forEach(function (p) {
            var vis = on.indexOf(p[0]) >= 0;
            if (vis) { a.show(p[0]); if (p[1] === 'wire') a.add(p[0], 'drawn'); } else { a.hide(p[0]); if (p[1] === 'wire') a.rm(p[0], 'drawn'); }
          });
          Object.keys(keys.set).forEach(function (id) { a.text(id, st.set[id] == null ? '' : st.set[id]); });
          Object.keys(keys.tone).forEach(function (id) { a.rm(id, TONES); var t = st.tone[id] || base[id]; if (t) a.add(id, t); });
          Object.keys(keys.css).forEach(function (k) { var p = k.split('|'); a.css(p[0], p[1], st.css[k] == null ? '' : st.css[k]); });
          if (s.flash) a.flash(s.flash);
          (s.send || []).forEach(function (x, i) { a.later(i * 280, function () { a.send(x[0], x[1], x[2], x[3]); }); });
          if (s.fx) s.fx(a);
        }
      };
      if (s.line != null) out.line = [].concat(s.line).map(find);
      return out;
    });
    return {
      level: d.level, id: d.id, title: d.title, pillar: d.pillar, file: d.file, lang: d.lang || 'python',
      tag: d.tag, code: d.code, html: d.html, steps: steps
    };
  };
})();
