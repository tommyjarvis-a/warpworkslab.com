/* Shared canvas theme. Adjust the tokens in wwl-theme.css. */
(function () {
  'use strict';
  const css = getComputedStyle(document.documentElement);
  const cache = Object.create(null);
  function get(name) {
    if (!(name in cache)) cache[name] = css.getPropertyValue('--' + name).trim();
    return cache[name];
  }
  function num(name) { return parseFloat(get(name)); }
  function color(value) {
    value = value.trim();
    if (value.startsWith('#')) {
      let hex = value.slice(1);
      if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
      return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).concat([1]);
    }
    const m = value.match(/^rgba?\((.*)\)$/);
    if (!m) throw new Error('Unsupported theme color: ' + value);
    const c = m[1].split(',').map(Number);
    return [c[0] / 255, c[1] / 255, c[2] / 255, c.length > 3 ? c[3] : 1];
  }
  function rgb(value) { return color(value).slice(0, 3); }
  const count = [1, 2, 3, 4, 5, 6, 7];
  const parts = count.map(i => rgb(get('part-' + i)));
  function part(index) { return parts[((index % parts.length) + parts.length) % parts.length]; }
  function rgba(name, alpha) {
    const c = color(get(name));
    if (alpha !== undefined) c[3] = alpha;
    return c;
  }
  function luminance(c) {
    const l = c.slice(0, 3).map(x => x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4));
    return .2126 * l[0] + .7152 * l[1] + .0722 * l[2];
  }
  const inkLum = luminance(rgb(get('viewer-edge-light-model')));
  const paperLum = luminance(rgb(get('viewer-edge-dark-model')));
  function ratio(a, b) { return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }
  function isDark(c) {
    const l = luminance(c === parts[3] ? shaded(c, num('viewer-light-max')) : c);
    return ratio(l, paperLum) > ratio(l, inkLum);
  }
  function faded(name, alpha) { const c = color(get(name)); c[3] *= alpha; return c; }
  function shade(value) {
    const min = num('viewer-light-min'), max = num('viewer-light-max');
    return min + (max - min) * Math.max(0, Math.min(1, value));
  }
  function shaded(c, f) {
    const ink = rgb(get('ink'));
    return c.slice(0, 3).map((v, i) => v * f + ink[i] * (1 - f));
  }
  function background(ctx, w, h, grid) {
    ctx.fillStyle = get('dxf-bg');
    ctx.fillRect(0, 0, w, h);
    if (grid) {
      ctx.save();
      ctx.lineWidth = 1;
      for (let major = 0; major < 2; major++) {
        ctx.beginPath();
        ctx.strokeStyle = get(major ? 'canvas-grid-major' : 'canvas-grid-minor');
        for (let x = 0; x <= w; x += 20) {
          if ((x % 100 === 0) === !!major) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, h); }
        }
        for (let y = 0; y <= h; y += 20) {
          if ((y % 100 === 0) === !!major) { ctx.moveTo(0, y + .5); ctx.lineTo(w, y + .5); }
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  function layer(name) {
    if (name === 'OUTLINES') return get('dxf-trace');
    const text = String(name);
    const m = text.match(/^COLOR_(\d+)_/);
    if (m) return get('dxf-layer-' + ((Number(m[1]) - 1) % 4 + 1));
    const i = Array.from(text).reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 0);
    return get('dxf-layer-' + (i % 4 + 1));
  }
  const dxfStates = new WeakMap();
  let activeDXF = null;
  function dxfState(canvas) {
    if (!dxfStates.has(canvas)) dxfStates.set(canvas, { panes: [], selected: null, hovered: null });
    return dxfStates.get(canvas);
  }
  function registerTraces(canvas, paths, transform, offset, paneWidth) {
    const st = dxfState(canvas);
    if (offset === 0) st.panes = [];
    st.panes.push({ paths: paths, transform: { scale: transform.scale, x: transform.x, y: transform.y }, offset, paneWidth });
  }
  function distance(px, py, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = dx * dx + dy * dy;
    const t = len ? Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / len)) : 0;
    return Math.hypot(px - a.x - t * dx, py - a.y - t * dy);
  }
  function notify() { document.dispatchEvent(new Event('wwl-suite-update')); }
  function registerDXF(canvas, transform, image, view, redraw) {
    const st = dxfState(canvas);
    st.ref = transform; st.transform = transform.current; st.image = image; st.view = view; st.redraw = redraw;
    activeDXF = st;
    if (!window.WWLCanvasTheme.dxf) {
      const current = () => activeDXF;
      window.WWLCanvasTheme.dxf = {
        fit() {
          const s = current(); if (!s || !s.canvas.isConnected) return;
          const rect = s.canvas.getBoundingClientRect(), panes = s.view === 'side' ? 2 : 1;
          const w = rect.width / panes, h = rect.height;
          const scale = Math.min((w - 56) / s.image.width, (h - 56) / s.image.height);
          s.transform = { scale, x: (w - s.image.width * scale) / 2, y: (h - s.image.height * scale) / 2 };
          s.ref.current = s.transform;
          s.redraw(); notify();
        },
        reset() { this.fit(); const s=current(); if(s){s.selected=null;s.hovered=null;s.redraw();notify();} },
        zoom() {
          const s=current(); if(!s || !s.fitted) return 100;
          return Math.round(s.transform.scale / s.fitted * 100);
        },
        selected() { const s=current();return s && s.canvas.isConnected && s.selected ? s.selected.layer : ''; },
        openCount() {
          const s=current();if(!s || !s.canvas.isConnected || !s.panes.length)return 0;
          return Array.from(s.panes[0].paths).filter(t=>!!t.warning).length;
        }
      };
    }
    const rect=canvas.getBoundingClientRect();
    const panes=view==='side'?2:1;
    st.fitted=Math.min((rect.width/panes-56)/image.width,(rect.height-56)/image.height);
    if (st.bound) return;
    st.bound=true; st.canvas=canvas;

    function hit(e) {
      const r=canvas.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
      let best=null, bestD=8;
      for(const pane of st.panes) {
        if(x<pane.offset || x>pane.offset+pane.paneWidth)continue;
        const tr=pane.transform, px=(x-pane.offset-tr.x)/tr.scale, py=(y-tr.y)/tr.scale;
        for(const t of pane.paths) {
          const pts=t.samples||[];
          for(let k=1;k<pts.length;k++) {
            const dist=distance(px,py,pts[k-1],pts[k])*tr.scale;
            if(dist<bestD){bestD=dist;best=t;}
          }
          if(t.closed && pts.length>1) {
            const dist=distance(px,py,pts[pts.length-1],pts[0])*tr.scale;
            if(dist<bestD){bestD=dist;best=t;}
          }
        }
      }
      return best;
    }
    function highlight() {
      document.querySelectorAll('.layers label').forEach(label=>{
        const name=label.querySelector('.layer-name');
        label.classList.toggle('ww-layer-hover',!!(st.hovered && name && name.textContent===st.hovered.layer));
      });
    }
    let down=null;
    canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};});
    canvas.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch')return;
      const next=e.buttons?null:hit(e);
      if(next!==st.hovered){st.hovered=next;st.redraw();highlight();}
    });
    canvas.addEventListener('pointerleave',()=>{
      if(st.hovered){st.hovered=null;st.redraw();highlight();}
    });
    canvas.addEventListener('pointerup',e=>{
      if(down && Math.hypot(e.clientX-down.x,e.clientY-down.y)<5) {
        st.selected=hit(e);st.redraw();notify();
      }
      down=null;
    });
    canvas.addEventListener('pointercancel',()=>{down=null;});
    canvas.addEventListener('wheel',()=>setTimeout(notify,0),{passive:true});
  }

  function traces(ctx, paths, scale, transform, offset, paneWidth) {
    if (transform && ctx.canvas) registerTraces(ctx.canvas, paths, transform, offset || 0, paneWidth);
    const halo = num('dxf-halo-width');
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const usable = Array.from(paths).filter(t => !(t.samples.length < 2)).map(t => {
      if (!ctx.canvas) return t;
      const state = dxfStates.get(ctx.canvas) || {};
      return Object.assign({}, t, {
        selected: !!t.selected || state.selected === t,
        hovered: !!t.hovered || state.hovered === t,
        warning: !!t.warning
      });
    });
    const normal = usable.filter(t => !t.selected);
    const selected = usable.filter(t => !!t.selected);
    function stroke(t, width, fill, dashed) {
      ctx.lineWidth = width / scale;
      ctx.strokeStyle = fill;
      ctx.setLineDash(dashed ? [6 / scale, 4 / scale] : []);
      ctx.beginPath(); ctx.moveTo(t.samples[0].x, t.samples[0].y);
      for (let i = 1; i < t.samples.length; i++) ctx.lineTo(t.samples[i].x, t.samples[i].y);
      if (t.closed) ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const groups = [normal.filter(t => !t.warning), normal.filter(t => !!t.warning), selected];
    for (const group of groups) {
      const width = t => t.selected ? num('dxf-selected-width') : t.warning ? num('dxf-warning-width') :
        t.hovered ? num('dxf-hover-width') : num('dxf-trace-width');
      for (const t of group) stroke(t, width(t) + (t.selected ? 4 : 2) * halo, get('dxf-halo'));
      for (const t of group) if (t.selected) stroke(t, width(t) + 2 * halo, get('dxf-selected-halo'));
      for (const t of group) stroke(t, width(t),
        t.selected ? get('dxf-selected') : t.warning ? get('dxf-warning') : t.hovered ? get('dxf-hover') : layer(t.layer), !!t.warning && !t.selected);
    }
    // Mark the beginning of each open path.
    for (const t of usable) {
      if (!t.warning || t.selected) continue;
      const p = t.samples[0], radius = 7 / scale;
      ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = get('paper'); ctx.fill();
      ctx.lineWidth = 1 / scale; ctx.strokeStyle = get('dxf-warning'); ctx.stroke();
      ctx.save();
      ctx.translate(p.x, p.y); ctx.scale(1 / scale, 1 / scale);
      ctx.fillStyle = get('dxf-warning'); ctx.font = 'bold 11px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', 0, 0);
      ctx.restore();
    }
  }
  function crop(ctx, x, y, w, h, handles) {
    ctx.save();
    const width = num('dxf-crop-width'), halo = num('dxf-halo-width');
    ctx.strokeStyle = get('dxf-halo'); ctx.lineWidth = width + 2 * halo;
    ctx.strokeRect(x, y, w, h);
    ctx.strokeStyle = get('dxf-crop'); ctx.lineWidth = width;
    ctx.strokeRect(x, y, w, h);
    for (const [hx, hy] of handles) {
      ctx.fillStyle = get('dxf-halo'); ctx.fillRect(hx - 6, hy - 6, 12, 12);
      ctx.fillStyle = get('dxf-node-border'); ctx.fillRect(hx - 5, hy - 5, 10, 10);
      ctx.fillStyle = get('dxf-node-selected'); ctx.fillRect(hx - 3, hy - 3, 6, 6);
    }
    ctx.restore();
  }
  window.WWLCanvasTheme = { hoveredPart: -1, dxf: null, get, num, rgb, rgba, parts, part, background, layer, isDark, faded, shade, shaded, traces, crop, registerDXF };
})();
