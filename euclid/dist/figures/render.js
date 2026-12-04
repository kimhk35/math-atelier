/* Proposition figures for the Korean reading edition of the Elements.
 * Geometry credit and source revisions are in ATTRIBUTION.md.
 * The same SVG is used in the browser and the printable book.
 */
(function installEuclidFigures(root) {
  'use strict';

  const DATA = root.EuclidGeometryData;
  if (!DATA) throw new Error('Load figures/data.js before figures/render.js.');
  const DATA_REV = '81580bef6ef5899f1af7494deb8b82e6a460eb6b';
  const LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';
  const FAMILY = { plane: '평면도형', magnitude: '크기와 수', solid: '입체도형의 투영', mixed: '도형과 크기' };
  const EDITION_NOTES = {
    '11.31': '두 번째 경우의 N과 O는 히스 영어판의 표기에 맞추었다.',
    '12.17': '수선의 발은 히스 영어판에 따라 Z로 표기했다. 도형 자료에서 이 점의 이름은 Y이다.'
  };
  // Each entry records the first paragraph of a separately illustrated lemma in
  // the bundled Heath text. Enunciation is paragraph zero. The named lemmas
  // end at the end of their proposition or immediately before the next lemma.
  const ATTACHED_FIGURES = {
    '10.13': {length:14, starts:[6], ids:['13-lem']},
    '10.16': {length:23, starts:[19], ids:['16-lem']},
    '10.21': {length:13, starts:[7], ids:['21-lem']},
    '10.28': {length:42, starts:[12,22], ids:['28-lemI','28-lemII']},
    '10.32': {length:22, starts:[13], ids:['32-lem']},
    '10.41': {length:19, starts:[11], ids:['41-lem']},
    '10.53': {length:31, starts:[20], ids:['53-lem']},
    '10.59': {length:15, starts:[10], ids:['59-lem']},
    '11.23': {length:42, starts:[34], ids:['23-lem']},
    '13.13': {length:30, starts:[24], ids:['13-lem']},
    '13.18': {length:55, starts:[50], ids:['18-lem']}
  };

  function atStep(book, proposition, englishParagraphs, stepIndex) {
    const key = keyOf(book,proposition);
    const main = /^\d+$/.test(String(proposition)) ? Number(proposition) : proposition;
    const map = ATTACHED_FIGURES[key];
    if (!map || !Array.isArray(englishParagraphs) || !Number.isInteger(stepIndex) || stepIndex < 0) return main;
    const limit = Math.min(stepIndex,englishParagraphs.length-1);
    // Heading lookup also follows editions in which paragraphs are joined or split.
    let seen = -1;
    for (let i=0; i<=limit; i++) {
      if (/^\s*\[?\s*lemma(?:\s+(?:I{1,2}|[12]))?\s*[.:\]]/i.test(englishParagraphs[i])) seen++;
    }
    if (seen >= 0) return map.ids[Math.min(seen,map.ids.length-1)];
    // When headings have been stripped but paragraph segmentation is intact
    // the collated indices above retain their meaning.
    if (englishParagraphs.length === map.length) {
      for (let i=map.starts.length-1; i>=0; i--) if (limit>=map.starts[i]) return map.ids[i];
    }
    return main;
  }
  function figureName(key) {
    const [book,part] = key.split('.');
    const [n,lemma] = part.split('-');
    const label = lemma === 'lemI' ? ' 보조정리 1' : lemma === 'lemII' ? ' 보조정리 2' : lemma ? ' 보조정리' : '';
    return '제'+book+'권 명제 '+n+label;
  }
  const PAPER = '#F7F7F0';
  const INK = '#305449';
  const SOFT = '#789084';
  const LIGHT = '#AEBAB0';
  const ACCENT = '#A4482D';
  const AREA = '#E4A780';
  const TAU = 2 * Math.PI;
  const prepared = new WeakMap();

  function escapeXml(value) {
    return String(value).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
    })[c]);
  }

  function fmt(number) {
    return Number.isFinite(number) ? String(Math.round(number * 100) / 100) : '0';
  }
  function coord(point) { return fmt(point[0]) + ' ' + fmt(point[1]); }
  function distance(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function hasPoint(point) { return Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1]); }
  function keyOf(book, proposition) {
    return proposition === undefined ? String(book) : String(book) + '.' + String(proposition);
  }
  function geometryKind(panel) {
    if (panel.mags && panel.shapes) return 'mixed';
    if (panel.mags) return 'magnitude';
    const depth = Object.values(panel.points || {}).filter(p => p.length === 3).map(p => p[2]);
    return depth.length && Math.max(...depth) - Math.min(...depth) > 0.01 ? 'solid' : 'plane';
  }

  function metadata(book, proposition) {
    const key = keyOf(book, proposition);
    const record = DATA[key];
    if (!record) return null;
    const num = key.split('.')[0];
    const kind = geometryKind(record.panels[0]);
    const file = 'book-' + num.padStart(2, '0') + '.json';
    return {
      kind, kindLabel: FAMILY[kind], figureName:figureName(key), auxiliary:key.includes('-lem'), author: 'İbrahim Sağıroğlu', licenseUrl: LICENSE_URL,
      source: 'https://github.com/ibrahimsag/elements-data/blob/' + DATA_REV + '/data/' + file + '#L' + record.line,
      workUrl: 'https://elements.ratherthanpaper.com/' + key,
      labelNote: EDITION_NOTES[key] || '', caseCount: record.panels.length,
      caseLabels: (record.cases || []).slice()
    };
  }

  function arcInfo(center, a, b) {
    const start = Math.atan2(a[1] - center[1], a[0] - center[0]);
    const end = Math.atan2(b[1] - center[1], b[0] - center[0]);
    return { radius: distance(center, a), start, sweep: (end - start + TAU) % TAU };
  }
  function arcPath(center, a, b) {
    const {radius, sweep} = arcInfo(center, a, b);
    if (radius < 0.001 || sweep < 0.0001) return '';
    return 'M' + coord(a) + ' A' + fmt(radius) + ' ' + fmt(radius) + ' 0 ' + (sweep > Math.PI ? 1 : 0) + ' 1 ' + coord(b);
  }
  function curvePath(points) {
    if (!points.length) return '';
    let d = 'M' + coord(points[0]);
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[Math.max(0, i - 1)], b = points[i], c = points[i + 1], e = points[Math.min(points.length - 1, i + 2)];
      const b1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
      const c1 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
      d += ' C' + coord(b1) + ' ' + coord(c1) + ' ' + coord(c);
    }
    return d;
  }

  function extent(shapes, letters, points) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    function extend(p) {
      if (!hasPoint(p)) return;
      x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
    }
    for (const name of Object.keys(letters)) extend(points[name]);
    for (const [type, a, b, c] of shapes) {
      if (type === 'polygon' || type === 'curve') {
        for (const p of a) extend(p);
      } else if (type === 'circle') {
        extend([a[0] - b / 2, a[1] - b / 2]); extend([a[0] + b / 2, a[1] + b / 2]);
      } else if (type === 'arc' || type === 'gnomon') {
        const {radius, start, sweep} = arcInfo(a,b,c);
        extend(b); extend(c);
        for (let n = 0; n < 4; n++) {
          const t = Math.PI * n / 2;
          if ((t - start + TAU) % TAU <= sweep + 0.001) extend([a[0] + radius * Math.cos(t), a[1] + radius * Math.sin(t)]);
        }
      } else {
        extend(a); extend(b);
      }
    }
    if (!Number.isFinite(x0)) return [0,0,1,1];
    return [x0, y0, Math.max(1, x1-x0), Math.max(1, y1-y0)];
  }

  function prepare(panel) {
    if (prepared.has(panel)) return prepared.get(panel);
    const shapes = [...(panel.shapes || [])];
    const points = {...panel.points}, letters = {...panel.letters};
    const magnitudes = {}, measuredPoints = new Set();
    let row = [0,0], pos = [0,0];
    for (const m of panel.mags || []) {
      if (m.p || m.v) {
        row = m.p || [row[0],row[1] + m.v];
        pos = row.slice();
        shapes.push(['tick', pos]);
      }
      const start = pos;
      points[m.l] = start;
      letters[m.l] = m.p || m.v ? [3,1.1] : [1,1.1];
      measuredPoints.add(m.l);
      for (let i = 0; m.m && i < (m.n || 1); i++) {
        const end = [pos[0] + m.m,pos[1]];
        shapes.push(['line',pos,end],['tick',end]);
        pos = end;
      }
      if (m.m) magnitudes[m.l] = [start, pos];
    }
    const model = {shapes, points, letters, magnitudes, measuredPoints, given:panel.given || {},
      polygonl:panel.polygonl || {}, small:panel.small || '', tags:panel.tags || {},
      bounds:extent(shapes,letters,points)};
    prepared.set(panel, model);
    return model;
  }

  function stripRefs(text) {
    return String(text || '').replace(/<[^>]*>/g, ' ').replace(/\[[^\]]*\]/g, ' ')
      .replace(/\bQ\s*\.?\s*E\s*\.?\s*[DF]\s*\.?/gi, ' ').replace(/\bQED\b|\bQEF\b/g, ' ');
  }

  function activeCase(record, passage) {
    if (!record.caseKeys || !passage) return 0;
    const words = stripRefs(passage).toLowerCase().match(/[a-z]+/g) || [];
    const keys = new Set();
    for (let i = 0; i + 4 < words.length; i++) {
      let hash = 2166136261;
      for (const c of words.slice(i, i + 5).join(' ')) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619) >>> 0;
      keys.add(hash);
    }
    const scores = record.caseKeys.map(hashes => hashes.reduce((n,h) => n + (keys.has(h) ? 1 : 0), 0));
    const highest = Math.max(...scores);
    return highest && scores.filter(s => s === highest).length === 1 ? scores.indexOf(highest) + 1 : 0;
  }

  const nounKinds = {
    circle:'circle', semicircle:'arc', arc:'arc', circumference:'arc', quadrant:'arc',
    triangle:'polygon', square:'polygon', rectangle:'polygon', polygon:'polygon',
    parallelogram:'polygon', quadrilateral:'polygon', pentagon:'polygon', hexagon:'polygon',
    plane:'polygon', angle:'angle', point:'point', centre:'point', center:'point', vertex:'point',
    line:'line', side:'line', chord:'line', diameter:'line', radius:'line', perpendicular:'line',
    magnitude:'magnitude', number:'magnitude', solid:'given', pyramid:'given', cube:'given', gnomon:'given'
  };
  const nounPattern = new RegExp('\\b(' + Object.keys(nounKinds).join('|') + ')s?\\b', 'gi');
  function contextKind(context) {
    const words = [...context.matchAll(nounPattern)];
    if (!words.length) return '';
    const nearest = words[words.length - 1];
    const tail = context.slice(nearest.index + nearest[0].length);
    // A token after another full clause must not inherit the earlier geometric noun.
    return /^(?:(?:at|the|on|of|and|or|to|is|equal|with|also|as|one|another)\b|[A-Z]{1,8}\b|[ ,\t\n])*$/.test(tail) ?
      nounKinds[nearest[1].toLowerCase()] : '';
  }
  function tokenRequest(model, raw) {
    const text = stripRefs(raw);
    const result = [];
    const seen = new Set();
    for (const m of text.matchAll(/\b[A-Za-z]+\b/g)) {
      const name = m[0];
      if (!(/^[A-Z]+$/.test(name) || /^(?=.*[A-Z])[A-Za-z]+$/.test(name) && model.tags[name] || name.length === 1 && model.letters[name])) continue;
      if (name === 'I' && /^(?:\s+say|\s+mean|\s+shall|\s+assert|\s+claim)/i.test(text.slice(m.index + 1))) continue;
      const next = text.slice(m.index + name.length);
      if (name === 'A' && (m.index === 0 || /[.!?]\s*$/.test(text.slice(0,m.index))) && /^\s+(?!is\b|was\b|has\b|measures\b|will\b|equals\b|to\b|also\b)(?:[a-z]+)/.test(next)) continue;
      if (/^[a-z]$/.test(name) && !/^\s*[,.;)]/.test(next)) continue;
      if (![...name].every(l => hasPoint(model.points[l]))) continue;
      const context = text.slice(Math.max(0,m.index-85), m.index);
      let hint = contextKind(context);
      // A square on a single side can be identified exactly in some figures.
      if (/\bsquares?\s+on\s+(?:(?:the|side|and|or)\s+|[A-Z]{2},?\s*){0,4}$/i.test(context)) hint = 'squareOn';
      const id = name + ':' + hint;
      if (seen.has(id)) continue;
      seen.add(id);
      result.push({name,hint});
    }
    return result;
  }

  function squareOn(model, a, b) {
    for (const [type, ps] of model.shapes) {
      if (type !== 'polygon' || ps.length !== 4) continue;
      if (!ps.some((p,i) => (distance(p,a) < 0.02 && distance(ps[(i+1)%4],b)<0.02) || (distance(p,b)<0.02 && distance(ps[(i+1)%4],a)<0.02))) continue;
      const sides = ps.map((p,i) => distance(p, ps[(i+1)%4]));
      if (Math.max(...sides) - Math.min(...sides) < Math.max(...sides)*0.005 && Math.abs(distance(ps[0],ps[2])-distance(ps[1],ps[3])) < sides[0]*0.01) return ps;
    }
    return null;
  }

  function highlights(model, request) {
    const {name,hint} = request;
    const chars = [...name], pts = chars.map(c => model.points[c]);
    const a = pts[0], b = pts[pts.length-1], reversed = chars.slice().reverse().join('');
    const direct = model.tags[name] || [];
    const alternate = model.tags[reversed] || [];
    const choices = direct.length ? direct : alternate;
    const exactGiven = model.given[name] || model.given[reversed];
    if (hint === 'squareOn' && pts.length === 2) {
      const sq = squareOn(model, a, b);
      if (sq) return [['polygon',sq]];
    }
    let selected = choices.find(x => x.split(' ')[0] === hint);
    if (!selected && hint === 'arc') selected = choices.find(x => /^arcc?\b/.test(x));
    if (!selected && exactGiven && ['given','circle','arc','polygon','angle'].includes(hint)) selected = 'given';
    if (!selected && choices.length === 1) selected = choices[0];
    if (!selected && hint === 'angle' && pts.length === 3) selected = 'angle';
    if (!selected && hint === 'polygon' && pts.length > 2) selected = 'polygon';
    if (!selected && exactGiven) selected = 'given';
    if (!selected && chars.every(c => model.measuredPoints.has(c))) selected = 'magnitude';
    if (!selected && chars.length === 2) selected = 'line';
    if (!selected) selected = chars.length === 1 ? 'point' : '';
    const [typ, centerName] = selected.split(' ');
    if (typ === 'given' && exactGiven) return exactGiven;
    if (typ === 'magnitude') {
      const pair = pts.length === 1 ? model.magnitudes[name] : [a,b];
      if (pair && Math.abs(pair[0][1]-pair[1][1])<0.05) return [['line',...pair],['tick',pair[0]],['tick',pair[1]]];
    }
    if (typ === 'line' && pts.length >= 2) return [['line',a,b]];
    if (typ === 'polygon') {
      let corners = pts;
      if (chars.length === 2) {
        const map = model.polygonl[name] || model.polygonl[reversed];
        corners = typeof map === 'string' ? [...map].map(l => model.points[l]) : map;
      }
      if (corners && corners.length >= 3 && corners.every(hasPoint)) return [['polygon',corners]];
    }
    if (typ === 'angle' && pts.length === 3) return [['line',pts[1],a], ['line',pts[1],b], ['anglecurve',a,pts[1],b]];
    const center = model.points[centerName];
    if (hasPoint(center)) {
      if (typ === 'circle') return [['circle',center,2*distance(center,a)]];
      if (typ === 'arc' || typ === 'arcc') {
        const reverseDirection = (typ === 'arcc') !== (!direct.length && alternate.length > 0);
        return [['arc',center,reverseDirection ? b : a, reverseDirection ? a : b]];
      }
    }
    return pts.map(p => ['focusDot',p]);
  }

  function drawShape(shape, stroke, width, factor, options = {}) {
    const [typ,a,b,c] = shape;
    const props = shape[shape.length-1];
    const dashed = options.dashed || typ === 'gnomon' || props?.dashed;
    const attrs = ' fill="' + (options.fill || 'none') + '" stroke="' + stroke + '" stroke-width="' + fmt(width/factor) +
      '" stroke-linecap="round" stroke-linejoin="round"' + (dashed ? ' stroke-dasharray="' + fmt(5/factor) + ' ' + fmt(4/factor) + '"' : '') +
      (options.fill ? ' fill-opacity="' + fmt(options.opacity || 0.13) + '"' : '');
    if (typ === 'circle') return '<circle cx="'+fmt(a[0])+'" cy="'+fmt(a[1])+'" r="'+fmt(Math.abs(b)/2)+'"'+attrs+'/>';
    if (typ === 'polygon') return '<polygon points="'+a.map(coord).join(' ')+'"'+attrs+'/>';
    if (typ === 'focusDot') return '<circle cx="'+fmt(a[0])+'" cy="'+fmt(a[1])+'" r="'+fmt(4.5/factor)+'" fill="'+stroke+'" stroke="'+PAPER+'" stroke-width="'+fmt(1.5/factor)+'"/>';
    let d;
    if (typ === 'line') d = 'M' + coord(a) + ' L' + coord(b);
    else if (typ === 'curve') d = curvePath(a);
    else if (typ === 'arc' || typ === 'gnomon') d = arcPath(a,b,c);
    else if (typ === 'tick') d = 'M' + fmt(a[0]) + ' ' + fmt(a[1]-5/factor) + ' v' + fmt(10/factor);
    else if (typ === 'anglecurve') {
      const u = [a[0]-b[0],a[1]-b[1]], v = [c[0]-b[0],c[1]-b[1]];
      const lu = Math.hypot(...u), lv = Math.hypot(...v);
      if (!(lu && lv)) return '';
      const r = Math.min(21/factor, lu*0.33,lv*0.33);
      const start = [b[0]+r*u[0]/lu,b[1]+r*u[1]/lu], end = [b[0]+r*v[0]/lv,b[1]+r*v[1]/lv];
      d = u[0]*v[1]-u[1]*v[0] >= 0 ? arcPath(b,start,end) : arcPath(b,end,start);
    } else return '';
    return d ? '<path d="'+d+'"'+attrs+'/>' : '';
  }

  function panelDrawing(model, key, passage, layout, showLabels) {
    const [x,y,w,h] = layout;
    const [bx,by,bw,bh] = model.bounds;
    const compact = w < 400;
    const padX = Math.min(w*0.105,35);
    const padY = Math.min(h*0.11,31);
    const factor = Math.min((w-2*padX)/Math.max(12,bw), (h-2*padY)/Math.max(12,bh));
    const ox = x + (w - bw*factor)/2 - bx*factor;
    const oy = y + (h - bh*factor)/2 - by*factor;
    const requests = tokenRequest(model, passage);
    const tokens = [...new Set(requests.map(r => r.name))];
    const lit = new Set(tokens.join(''));
    const accentShapes = new Map();
    for (const req of requests) {
      for (const shape of highlights(model,req)) accentShapes.set(JSON.stringify(shape), shape);
    }
    const focused = accentShapes.size > 0;
    const output = [];
    const width = compact ? 1.55 : 2;
    const neutral = focused ? SOFT : INK;
    function inkShape(s,color,lineWidth,options) { return drawShape(s,color,lineWidth,factor,options); }
    if (key === '1.1') {
      // The two compass circles are auxiliary. The three joins enclose the constructed figure.
      output.push(inkShape(['polygon',[model.points.A,model.points.B,model.points.C]], 'none', 0, {fill:'#71A487',opacity:focused ? .11:.2}));
    }
    for (const [index,shape] of model.shapes.entries()) {
      if (shape[0] !== 'polygon') continue;
      const color = key === '1.47' ? ['#74A181','#D2A36F','#7B9EAD'][index] : '#8EAF98';
      output.push(inkShape(shape,'none',0,{fill:color || '#8EAF98',opacity: key === '1.47' ? .22 : .10}));
    }
    for (const shape of model.shapes) {
      const low = shape[shape.length-1]?.layer === 'low';
      const compass = key === '1.1' && shape[0] === 'circle';
      output.push(inkShape(shape, low || compass ? (focused ? LIGHT : SOFT) : neutral, low || compass ? width*.75 : width, {dashed:compass}));
    }
    if (focused) {
      for (const s of accentShapes.values()) if (s[0] === 'polygon') output.push(inkShape(s,'none',0,{fill:AREA,opacity:.20}));
      for (const s of accentShapes.values()) output.push(inkShape(s,ACCENT,compact ? 2.55 : 3.1));
    }
    const font = (compact ? 13 : 18.5)/factor;
    for (const [name,placement] of Object.entries(model.letters)) {
      const p = model.points[name];
      if (!hasPoint(p)) continue;
      const isLit = lit.has(name);
      if (!model.measuredPoints.has(name) && (isLit || !compact)) {
        const radius = (isLit ? 3.4 : 1.9)/factor;
        const color = isLit ? ACCENT : neutral;
        output.push('<circle cx="'+fmt(p[0])+'" cy="'+fmt(p[1])+'" r="'+fmt(radius)+'" fill="'+color+'"/>');
      }
      if (!showLabels) continue;
      const direction = (placement[0]-1)*Math.PI/4;
      const off = Math.min(2.1, Math.max(.82, .75 + .26*(placement[1] || 1)));
      const sm = model.small.includes(name) ? .84 : 1;
      const fs = font*sm;
      const tx = p[0] - Math.sin(direction)*fs*off*.83;
      const ty = p[1] - Math.cos(direction)*fs*off*.80 + fs*.32;
      const labelAttrs = ' x="'+fmt(tx)+'" y="'+fmt(ty)+'" text-anchor="middle" font-family="Georgia, DejaVu Serif, serif" font-style="italic" font-size="'+fmt(fs)+'" font-weight="'+(isLit ? 700 : 500)+'"';
      // Drawing a separate halo also works in PDF engines which ignore SVG paint-order.
      output.push('<text'+labelAttrs+' fill="none" stroke="'+PAPER+'" stroke-width="'+fmt(2.9/factor)+'" stroke-linejoin="round" aria-hidden="true">'+escapeXml(name)+'</text>');
      output.push('<text'+labelAttrs+' fill="'+(isLit ? ACCENT : INK)+'">'+escapeXml(name)+'</text>');
    }
    return {svg:'<g transform="translate('+fmt(ox)+' '+fmt(oy)+') scale('+factor.toFixed(6)+')">'+output.join('')+'</g>', tokens};
  }

  function build(book, proposition, passage, options = {}) {
    const key = keyOf(book, proposition);
    const record = DATA[key];
    const meta = metadata(book, proposition);
    if (!record || !meta) throw new RangeError('Unknown Euclid figure ' + key);
    const inferred = activeCase(record, passage);
    const choice = Number(options.caseNumber);
    const caseNumber = Number.isInteger(choice) && choice >= 0 && choice <= record.panels.length ? choice : inferred;
    const indices = caseNumber > 0 ? [caseNumber-1] : record.panels.map((_,i)=>i);
    const W = 640, H = 382;
    const tokens = new Set();
    const groups = [];
    const multi = indices.length > 1;
    const title = figureName(key) + '의 도형';
    let i = 0;
    for (const index of indices) {
      const panel = prepare(record.panels[index]);
      // The two stereometric constructions have many labels. Give each its full width.
      const vertical = multi && (key === '11.31' || key === '11.34');
      const cw = vertical ? W : W/indices.length;
      const ch = vertical ? H/indices.length : H;
      const x = vertical ? 0 : cw*i, y = vertical ? ch*i : 0;
      const caption = multi ? 24 : 0;
      if (multi) {
        if (i > 0) {
          groups.push(vertical
            ? '<path d="M18 '+fmt(y)+' H622" fill="none" stroke="#DEE3D8" stroke-width="1"/>'
            : '<path d="M'+fmt(x)+' 48 V338" fill="none" stroke="#DEE3D8" stroke-width="1"/>');
        }
        groups.push('<text x="'+fmt(x+cw/2)+'" y="'+fmt(y+20)+'" text-anchor="middle" font-family="sans-serif" font-size="13" fill="'+INK+'">'+escapeXml(record.cases?.[index] || '경우 '+(index+1))+'</text>');
      }
      const result = panelDrawing(panel,key,passage,[x+2,y+caption+2,cw-4,ch-caption-4],options.showLabels!==false);
      groups.push(result.svg);
      result.tokens.forEach(t=>tokens.add(t));
      i++;
    }
    const names = [...tokens];
    const description = (meta.caseCount>1 && caseNumber>0 ? meta.caseLabels[caseNumber-1]+'. ' : '') +
      (names.length ? '이 단계의 표기 ' + names.join(' / ') : meta.kindLabel + '의 전체 모습');
    const output = '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+escapeXml(title+'. '+description)+'">' +
      '<title>'+escapeXml(title)+'</title><desc>'+escapeXml(description)+'</desc>'+groups.join('')+'</svg>';
    return {svg:output, kind:meta.kind, kindLabel:meta.kindLabel, highlighted:names.length, tokens:names,
      labelNote:meta.labelNote, caseNumber, caseCount:meta.caseCount, caseLabels:meta.caseLabels};
  }

  function render(container, book, proposition, englishStep = '', options = {}) {
    const result = build(book,proposition,englishStep,options);
    container.replaceChildren();
    const figure = container.ownerDocument.createElement('div');
    figure.className = 'euclid-geometry-sheet';
    figure.style.cssText = 'width:100%;min-width:0;display:flex;align-items:center;justify-content:center;flex:1 1 auto;min-height:0;align-self:stretch';
    figure.innerHTML = result.svg;
    const svg = figure.firstElementChild;
    svg.style.cssText = 'display:block;width:100%;height:100%;max-height:100%;max-width:100%;margin:auto';
    container.appendChild(figure);
    if (result.caseCount > 1) {
      const nav = container.ownerDocument.createElement('div');
      nav.setAttribute('role','group');
      nav.setAttribute('aria-label','경우별 도형 선택');
      nav.className = 'euclid-geometry-cases';
      nav.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-items:center;padding:4px 6px 8px;position:relative;z-index:1';
      ['모든 경우',...result.caseLabels].forEach((label, index) => {
        const btn = container.ownerDocument.createElement('button');
        btn.type = 'button'; btn.textContent = label;
        const current = index === result.caseNumber;
        btn.setAttribute('aria-pressed',String(current));
        btn.style.cssText = 'font:inherit;font-size:13px;line-height:1.45;border:1px solid #A6B4A7;border-radius:5px;padding:4px 8px;cursor:pointer;color:'+(current?'#FFFFFF':'#254C3E')+';background:'+(current?'#315846':'#F9FAF3');
        btn.onclick = () => {
          render(container,book,proposition,englishStep,{...options,caseNumber:index});
          container.querySelector('button[aria-pressed="true"]')?.focus({preventScroll:true});
        };
        nav.appendChild(btn);
      });
      container.appendChild(nav);
    }
    const {svg:unused, ...state} = result;
    return state;
  }

  const api = Object.freeze({
    render, metadata, atStep,
    source:(book,n) => metadata(book,n)?.source || '',
    svg:(book,n,englishStep = '',options = {}) => build(book,n,englishStep,options).svg,
    analyze:(book,n,englishStep = '',options = {}) => {
      const {svg:unused,...stats} = build(book,n,englishStep,options);
      return stats;
    },
    keys:() => Object.keys(DATA)
  });
  root.EuclidFigures = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);
