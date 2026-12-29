/* Shared suite interface. Adapters reuse each tool's existing processing and controls. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const icons = {
    open: ['M3 7h6l2 2h10v10H3z', 'M3 7V5h7l2 2'],
    export: ['M12 15V3', 'M7 8l5-5 5 5', 'M4 14v6h16v-6'],
    fit: ['M8 3H3v5', 'M16 3h5v5', 'M21 16v5h-5', 'M8 21H3v-5'],
    reset: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5'],
    close: ['M6 6l12 12', 'M18 6L6 18'],
    info: ['M12 11v6', 'M12 7h.01', 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0'],
    warning: ['M12 3L2 21h20z', 'M12 9v5', 'M12 17h.01'],
    more: ['M5 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2', 'M12 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2', 'M19 11a1 1 0 1 0 0 2a1 1 0 1 0 0-2']
  };
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function text(e, value) { if (e && e.textContent !== String(value)) e.textContent = String(value); }
  function icon(name) {
    const svg = document.createElementNS(NS, 'svg');
    const attrs = { viewBox: '0 0 24 24', width: '20', height: '20', fill: 'none', stroke: 'currentColor',
      'stroke-width': '1.75', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false', class: 'ww-icon' };
    for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, v);
    for (const d of icons[name]) {
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); svg.append(p);
    }
    return svg;
  }
  function decorate(button, name, label, accessible) {
    if (!button) return;
    button.replaceChildren(icon(name));
    if (label) button.append(el('span', 'ww-button-label', label));
    else {
      button.setAttribute('aria-label', accessible);
      button.title = accessible;
    }
  }
  function button(name, label, action, role) {
    const b = el('button', 'ww-btn');
    b.type = 'button';
    if (name) decorate(b, name, label, label || role);
    else b.textContent = label;
    if (action) b.addEventListener('click', action);
    if (role) b.dataset.ww = role;
    return b;
  }
  function section(parent, title) {
    const s = el('section', 'ww-section');
    s.append(el('h2', 'ww-section-title', title));
    parent.append(s);
    return s;
  }
  function toolbar(existing) {
    const bar = existing || el('div');
    bar.classList.add('ww-suite-toolbar');
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'Toolbar');
    return bar;
  }
  function statusbar() {
    const s = el('div', 'ww-suite-status');
    const left = el('span', 'ww-status-text');
    left.setAttribute('role', 'status');
    left.setAttribute('aria-live', 'polite');
    const right = el('span', 'ww-status-readout');
    s.append(left, right);
    document.body.append(s);
    return { s, left, right };
  }
  function dropzone(description, input) {
    const z = el('div', 'ww-dropzone');
    const p = el('p', null, description);
    z.append(p);
    z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('ww-dragging'); });
    z.addEventListener('dragleave', () => z.classList.remove('ww-dragging'));
    z.addEventListener('drop', e => {
      e.preventDefault(); z.classList.remove('ww-dragging');
      if (location.pathname.includes('/pdf-3d-extractor/')) return;
      e.stopPropagation();
      const files = e.dataTransfer && e.dataTransfer.files;
      const target = input();
      if (!target || !files || !files.length) return;
      const dt = new DataTransfer(); dt.items.add(files[0]);
      target.files = dt.files;
      target.dispatchEvent(new Event('change', { bubbles: true }));
    });
    return { z, p };
  }
  function collapse(workspace, panel) {
    const b = el('button', 'ww-panel-toggle', 'Settings and ' + (location.pathname.includes('/pdf-3d-extractor/') ? 'parts' : 'layers'));
    b.type = 'button';
    b.setAttribute('aria-expanded', 'false');
    workspace.append(b);
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open));
      workspace.classList.toggle('ww-panel-open', open);
    });
    panel.classList.add('ww-suite-panel');
  }
  window.WWLSuite = { $: $, $$: $$, el, text, icon, decorate, button, section, toolbar, statusbar, collapse };
  const theme = window.WWLCanvasTheme;
  const mobile = matchMedia('(max-width: 760px)');

  function buildPDF() {
    const top = $('.sm-topbar'), pill = $('.sm-pill'), bench = $('.workbench'), stage = $('.stage-pane');
    if (!top || !pill || !bench || !stage) return false;
    const open = $('.sm-btn-open'), exp = $('.xf-btn');
    if (!open || !exp) return false;

    document.body.dataset.tool = 'pdf';
    document.body.classList.add('ww-suite');
    const buttons = $$('.sm-pill > button');
    const find = name => buttons.find(b => b.textContent.trim().startsWith(name));
    const partsBtn = $('#smSheetParts') && buttons[0];
    const display = buttons.find(b => $('.sm-pill-k', b));
    const view = find('View'), fit = find('Fit'), reset = find('Reset'), more = buttons.find(b => b.textContent.trim().startsWith('More') && b !== partsBtn);
    const info = find('Info');
    const moreActions = $('.sm-actions .sm-iconbtn');

    const bar = toolbar(pill);
    $$('.sm-pill-sep', bar).forEach(e => e.remove());
    decorate(open, 'open', 'Open');
    decorate(exp, 'export', 'Export');
    exp.append(el('span', 'ww-caret', '▾'));
    fit && decorate(fit, 'fit', '', 'Fit');
    reset && decorate(reset, 'reset', '', 'Reset');
    if (info) decorate(info, 'info', '', 'Info');
    if (moreActions) decorate(moreActions, 'more', '', 'More actions');
    if (display) {
      const label = $('.sm-pill-v', display);
      display.setAttribute('aria-label', 'Display');
      display.classList.add('ww-display');
      if (label) label.classList.add('ww-display-label');
    }
    const spacer = el('span', 'ww-spacer');
    bar.replaceChildren(...[open, display, partsBtn, view, more, info, moreActions, spacer, fit, reset, exp].filter(Boolean));
    open.classList.add('ww-open');
    exp.classList.add('ww-export', 'ww-primary');

    const status = statusbar();
    const originalDoc = $('.sm-doc', top);
    // Keep the original status nodes for the application, but present a compact shared status bar.
    if (originalDoc) {
      originalDoc.classList.add('ww-original-doc');
      const damaged = $('.sm-damaged', originalDoc);
      status.s.prepend(originalDoc);
      if (damaged) status.s.append(damaged);
    }

    const work = bench;
    work.classList.add('ww-suite-workspace');
    stage.classList.add('ww-suite-stage');
    const panel = el('aside', 'ww-suite-panel');
    panel.setAttribute('aria-label', 'Source, settings and parts');
    work.prepend(panel);

    const input = $('#fileInput');
    const source = section(panel, 'Source');
    const dz = dropzone('Drop a 3D PDF, U3D or PRC file', () => input);
    const choose = button('open', 'Choose file', () => input.click());
    dz.z.append(choose);
    const filename = el('p', 'ww-filename');
    dz.z.append(filename);
    source.append(dz.z);
    const sample = button(null, 'Load sample', () => window.CAD3DExtractor.loadSample());
    sample.classList.add('ww-link');
    source.append(sample);

    const settings = section(panel, 'Display');
    const gridLabel = el('label', 'ww-check');
    const grid = el('input'); grid.type = 'checkbox'; grid.id = 'ww-grid';
    gridLabel.htmlFor = grid.id;
    gridLabel.append(grid, el('span', null, 'Show grid'));
    grid.addEventListener('change', () => window.PDF3DView.set('grid', grid.checked));
    settings.append(gridLabel);

    const partSection = section(panel, 'Parts');
    const partTitle = $('h2', partSection);
    const list = el('ul', 'ww-list');
    partSection.append(list);
    collapse(work, panel);

    bench.before(bar);
    top.classList.add('ww-unused-topbar');
    top.hidden = true;

    const emptyCard = $('.sm-empty > div');
    if (emptyCard) {
      const b = button('open', 'Open', () => input.click());
      emptyCard.append(b);
    }
    // Original sheet close controls use the shared icon.
    $$('.sm-close').forEach(b => {
      const label = b.getAttribute('aria-label') || 'Close';
      decorate(b, 'close', '', label);
    });

    let signature = '';
    function sync() {
      const st = window.CAD3DExtractor.getState();
      const parts = st.parts || [];
      grid.checked = !!window.PDF3DView.get().grid;
      text(filename, st.fileName || '');
      filename.hidden = !st.fileName;
      text(partTitle, 'Parts' + (parts.length ? ' · ' + parts.length : ''));
      const sig = JSON.stringify(parts.map(p => [p.name, p.visible !== false]));
      if (sig !== signature) {
        signature = sig;
        list.replaceChildren();
        if (!parts.length) list.append(el('li', 'ww-list-empty', 'No parts loaded.'));
        parts.forEach((p, i) => {
          const li = el('li', 'ww-list-row');
          const sw = el('span', 'swatch ww-swatch');
          sw.style.background = theme.get('part-' + (i % 7 + 1));
          const select = el('button', 'ww-list-select', p.name || ('Part ' + (i + 1)));
          select.type = 'button';
          select.title = p.name || '';
          select.addEventListener('click', () => {
            const current = window.CAD3DExtractor.getState().selectedPartIdx;
            window.CAD3DExtractor.selectPart(current === i ? -1 : i);
            sync();
          });
          const vis = el('input', 'ww-visibility');
          vis.type = 'checkbox'; vis.checked = p.visible !== false;
          vis.setAttribute('aria-label', 'Show ' + (p.name || ('Part ' + (i + 1))));
          vis.title = 'Show or hide ' + (p.name || ('Part ' + (i + 1)));
          vis.addEventListener('change', () => window.CAD3DExtractor.setPartVisible(i, vis.checked));
          li.prepend(sw, select);
          const visLabel = el('label', 'ww-visibility-label');
          visLabel.title = vis.title;
          visLabel.append(vis);
          li.append(visLabel);
          list.append(li);
        });
      }
      $$('.ww-list-row', list).forEach((li, i) => {
        const selected = st.selectedPartIdx === i;
        li.classList.toggle('ww-selected', selected);
        const b = $('.ww-list-select', li);
        if (b.getAttribute('aria-pressed') !== String(selected)) b.setAttribute('aria-pressed', String(selected));
      });
      const selected = parts[st.selectedPartIdx];
      let left = selected ? 'Selected: ' + selected.name : st.fileName ? 'File loaded: ' + st.fileName + ' | Bodies Detected: ' + parts.length : 'No file loaded';
      if (st.status && typeof st.status === 'object' && st.status.text) {
        const t = String(st.status.text);
        if (/error|failed|could not|unsupported|opening|loading/i.test(t)) left = t;
      } else if (typeof st.status === 'string' && /error|failed|could not|unsupported|opening|loading/i.test(st.status)) {
        left = st.status;
      }
      text(status.left, left);
      text(status.right, parts.length ? parts.length + ' parts · ' + Math.round(((st.camera && st.camera.zoom) || 1) * 100) + '%' : '');
    }

    const canvas = $('#viewportCanvas');
    let pending = null, frame = 0;
    canvas.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      if (e.buttons) { setHover(-1); return; }
      pending = [e.clientX, e.clientY];
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        if (pending) setHover(window.CAD3DExtractor.pickPartAt(pending[0], pending[1]));
      });
    });
    canvas.addEventListener('pointerleave', () => {
      pending = null;
      setHover(-1);
    });
    function setHover(i) {
      if (theme.hoveredPart === i) return;
      theme.hoveredPart = i;
      window.PDF3DView.redraw();
    }
    sync();
    return sync;
  }

  function findButton(root, predicate) {
    return root ? $$('button', root).find(predicate) : null;
  }

  function buildDXF() {
    const root = $('#root'), app = $('#root .app');
    if (!app || !$('.workspace', app)) return false;
    document.body.dataset.tool = 'dxf';
    document.body.classList.add('ww-suite');
    const bar = toolbar();
    const input = () => $('#root input[type=file]');
    const open = button('open', 'Open', () => { const i = input(); if (i) i.click(); });
    open.classList.add('ww-open');
    open.title = 'Open a PNG, JPG or WebP image';
    const display = el('select', 'ww-display');
    display.setAttribute('aria-label', 'Display');
    for (const [v, label] of [['Vectors Only', 'Vectors only'], ['Overlay on Source', 'Overlay on source'], ['Side-by-Side', 'Side by side']]) {
      const o = el('option', null, label); o.value = v; display.append(o);
    }
    display.value = 'Overlay on Source';
    display.addEventListener('change', () => {
      const b = $$('.seg.compact button', root).find(x => x.textContent.trim() === display.value);
      if (b) b.click();
    });
    const spacer = el('span', 'ww-spacer');
    const fit = button('fit', '', () => { if (theme.dxf && theme.dxf.fit) theme.dxf.fit(); }, 'Fit');
    decorate(fit, 'fit', '', 'Fit');
    const reset = button('reset', '', () => { if (theme.dxf && theme.dxf.reset) theme.dxf.reset(); }, 'Reset');
    decorate(reset, 'reset', '', 'Reset');
    const exp = button('export', 'Export', () => {
      const b = findButton(root, x => x.textContent.trim() === 'Download .dxf');
      if (b && !b.disabled) b.click();
    });
    exp.classList.add('ww-export', 'ww-primary');
    bar.append(open, display, spacer, fit, reset, exp);
    root.before(bar);
    const status = statusbar();
    let chosenFile = '';
    let wasCropping = false;
    document.addEventListener('change', e => {
      if (e.target.matches && e.target.matches('#root input[type=file]') && e.target.files[0]) chosenFile = e.target.files[0].name;
    }, true);
    document.addEventListener('drop', e => {
      if (e.dataTransfer && e.dataTransfer.files[0]) chosenFile = e.dataTransfer.files[0].name;
    }, true);

    function sync() {
      const workspace = $('.workspace', root);
      const panel = $('.panel', root);
      if (workspace && panel) {
        workspace.classList.add('ww-suite-workspace');
        if (!$('.ww-panel-toggle', workspace)) collapse(workspace, panel);
        $$('h2', panel).forEach(h => h.classList.add('ww-section-title'));
      }
      const stage = $('.stage', root);
      if (stage) stage.classList.add('ww-suite-stage');
      const empty = $('.stage .empty', root);
      if (empty && !$('.ww-empty-open', empty)) {
        const b = button('open', 'Open', () => { const i = input(); if (i) i.click(); });
        b.classList.add('ww-empty-open');
        empty.append(b);
      }
      const views = $$('.seg.compact button', root);
      const active = views.find(b => b.classList.contains('on'));
      if (active && display.value !== active.textContent.trim()) display.value = active.textContent.trim();
      if (display.disabled !== !views.length) display.disabled = !views.length;
      const ready = !!theme.dxf && $('#root canvas.viewport') && !!views.length;
      if (fit.disabled !== !ready) fit.disabled = !ready;
      if (reset.disabled !== !ready) reset.disabled = !ready;
      const download = findButton(root, x => x.textContent.trim() === 'Download .dxf');
      const disabled = !download || download.disabled;
      if (exp.disabled !== disabled) exp.disabled = disabled;

      const error = $('.error', root);
      const busy = $('.busy', root);
      const crop = findButton(root, x => x.textContent.trim() === 'Trace crop');
      const toggle = $('.ww-panel-toggle', root);
      if (!!crop !== wasCropping) {
        wasCropping = !!crop;
        if (toggle && mobile.matches) {
          const openPanel = !!crop;
          toggle.setAttribute('aria-expanded', String(openPanel));
          $('.workspace', root).classList.toggle('ww-panel-open', openPanel);
        }
      }
      let left = 'No image loaded';
      if (error && error.textContent.trim()) left = 'Error: ' + error.textContent.trim();
      else if (busy) left = busy.textContent.trim() || 'Tracing image…';
      else if (crop) left = (chosenFile ? chosenFile + ' · ' : '') + 'Adjust crop, then trace';
      else if (views.length) left = chosenFile ? 'File loaded: ' + chosenFile : 'Image loaded';
      if (ready && theme.dxf.selected()) left = 'Selected: ' + theme.dxf.selected();
      text(status.left, left);
      const counts = $$('.counts span', root).map(x => x.textContent.trim());
      if (ready) {
        const openCount = theme.dxf.openCount();
        if (openCount) counts.push('! ' + openCount + ' open path' + (openCount === 1 ? '' : 's'));
        counts.push(theme.dxf.zoom() + '%');
      }
      text(status.right, counts.join(' · '));
      status.right.classList.toggle('ww-has-warning', !!(ready && theme.dxf.openCount()));
    }
    sync();
    return sync;
  }

  function init() {
    const menu = $('.wwl-tools-menu');
    if (menu) {
      const narrow = matchMedia('(max-width: 1240px)');
      const updateMenu = () => { menu.open = !narrow.matches; };
      updateMenu();
      narrow.addEventListener('change', updateMenu);
      menu.addEventListener('keydown', e => {
        if (e.key === 'Escape' && narrow.matches) {
          menu.open = false;
          $('summary', menu).focus();
        }
      });
      document.addEventListener('pointerdown', e => {
        if (narrow.matches && menu.open && !menu.contains(e.target)) menu.open = false;
      });
    }

    if ($('#cgmCanvas')) return;
    const pdf = !!$('#viewportCanvas');
    let sync = null, timer = 0;
    function run() {
      timer = 0;
      if (!sync) {
        sync = pdf ? buildPDF() : buildDXF();
        if (sync) {
          window.dispatchEvent(new Event('resize'));
          decorateSheets();
        }
      } else sync();
    }
    function decorateSheets() {
      $$('.sm-close').forEach(b => {
        if (!$('.ww-icon', b)) decorate(b, 'close', '', b.getAttribute('aria-label') || 'Close');
      });
    }
    function schedule() { if (!timer) timer = setTimeout(run, 60); }
    const observer = new MutationObserver(records => {
      const relevant = records.some(r => {
        const t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
        if (!t) return false;
        if (t.closest('.ww-suite-status,.ww-suite-panel:not(.panel)')) return false;
        if (t.closest('.ww-suite-toolbar')) return false;
        return true;
      });
      if (relevant) schedule();
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'hidden', 'class'] });
    for (const event of ['pdf3d:viewprefs', 'pdf3d:viewchange', 'pdf3d:status', 'pdf3d:lastload', 'wwl-suite-update']) document.addEventListener(event, schedule);
    $('#viewportCanvas')?.addEventListener('wheel', schedule, { passive: true });
    document.addEventListener('pointerup', () => { if (pdf) schedule(); });
    run();

    // Keep numeric PDF readouts current without rebuilding the interface.
    if (pdf) setInterval(() => { if (sync && !document.hidden) sync(); }, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
