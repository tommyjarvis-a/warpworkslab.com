/* PDF to CGM adapter for the shared Warp Works Lab tools interface. */
(function () {
  'use strict';
  function init() {
    const { $, $$, el, text, icon, decorate, button, section, toolbar, statusbar, collapse } = window.WWLSuite;
    const api = window.WWLCGM;
    const input = $('#fileInput');
    const bench = $('.workbench');
    const panes = $$('.workbench > .pane');
    const mobile = matchMedia('(max-width: 760px)');
    let view = mobile.matches ? 'cgm' : 'split';
    let zoom = 'fit';
    let mode = new URLSearchParams(location.search).get('ui') === 'advanced' ? 'advanced' : 'simple';
    let request = false;

    const paths = {
      previous: ['M15 18l-6-6 6-6'],
      next: ['M9 18l6-6-6-6'],
      down: ['M6 9l6 6 6-6']
    };
    function addIcon(b, name) {
      const svg = icon('fit');
      svg.replaceChildren();
      paths[name].forEach(d => {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', d);
        svg.append(p);
      });
      b.replaceChildren(svg);
    }

    const bar = toolbar();
    const open = button('open', 'Open', () => input.click());
    open.classList.add('ww-open');
    const display = el('select', 'ww-display');
    display.id = 'cgm-display';
    display.setAttribute('aria-label', 'Display');
    [['split','Side by side'],['cgm','CGM output only'],['pdf','Source PDF only']].forEach(([v,l]) => {
      const o = el('option', null, l); o.value = v; display.append(o);
    });
    display.value = view;

    const dialog = el('dialog', 'cgm-info');
    dialog.setAttribute('aria-labelledby', 'cgm-info-title');
    const infoHead = el('div', 'cgm-info-head');
    const infoTitle = el('h2', null, 'PDF to CGM information');
    infoTitle.id = 'cgm-info-title';
    const close = button('close', '', () => dialog.close(), 'Close');
    close.setAttribute('aria-label', 'Close');
    close.title = 'Close';
    infoHead.append(infoTitle, close);
    dialog.append(infoHead);
    const legend = $('.legend-row');
    if (legend) legend.remove();

    function showInfo() {
      closeMenus();
      if (!dialog.open) dialog.showModal();
    }
    const fit = button('fit', '', () => setZoom('fit'), 'Fit');
    const reset = button('reset', '', () => setZoom('fit'), 'Reset');
    const info = button('info', '', showInfo, 'Info');

    const exportGroup = el('div', 'cgm-export-group');
    const exp = button('export', 'Export', () => api.download());
    exp.classList.add('ww-export', 'ww-primary');
    const menuButton = el('button', 'ww-btn ww-primary cgm-export-toggle');
    menuButton.type = 'button';
    addIcon(menuButton, 'down');
    menuButton.setAttribute('aria-label', 'Export formats');
    menuButton.title = 'Export formats';
    menuButton.setAttribute('aria-haspopup', 'menu');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-controls', 'cgm-export-menu');
    const menu = el('div', 'cgm-menu');
    menu.id = 'cgm-export-menu';
    menu.setAttribute('role', 'menu');
    menu.hidden = true;
    const menuItems = [];
    [['selected','Selected output format'],['binary','Binary CGM'],['cleartext','Clear-text CGM']].forEach(([format,label]) => {
      const b = el('button', null, label);
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.addEventListener('click', () => {
        closeMenus();
        api.download(format === 'selected' ? undefined : format);
      });
      menu.append(b);
      menuItems.push(b);
    });
    exportGroup.append(exp, menuButton, menu);
    const spacer = el('span', 'ww-spacer');
    bar.append(open, display, spacer, fit, reset, info, exportGroup);
    bench.before(bar);

    function closeMenus() {
      menu.hidden = true;
      menuButton.setAttribute('aria-expanded', 'false');
    }
    menuButton.addEventListener('click', () => {
      if (!menu.hidden) { closeMenus(); return; }
      menu.hidden = false;
      menuButton.setAttribute('aria-expanded', 'true');
      menuItems[0].focus();
    });
    menu.addEventListener('keydown', e => {
      const i = menuItems.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        menuItems[(i + (e.key === 'ArrowDown' ? 1 : menuItems.length - 1)) % menuItems.length].focus();
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        menuItems[e.key === 'Home' ? 0 : menuItems.length - 1].focus();
      } else if (e.key === 'Tab') closeMenus();
    });
    document.addEventListener('pointerdown', e => { if (!exportGroup.contains(e.target)) closeMenus(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !menu.hidden) { closeMenus(); menuButton.focus(); }
    });

    // Keep the original page structure's workbench as the outer workspace.
    bench.classList.add('ww-suite-workspace');
    const panel = el('aside', 'ww-suite-panel');
    panel.id = 'cgm-settings';
    panel.setAttribute('aria-label', 'Source and settings');
    const stage = el('div', 'ww-suite-stage cgm-stage');
    bench.append(panel, stage);

    const modeSection = section(panel, 'Interface');
    const modes = el('div', 'cgm-modes');
    modes.setAttribute('role', 'group');
    modes.setAttribute('aria-label', 'Interface');
    const simple = button(null, 'Simple', () => setMode('simple'));
    const advanced = button(null, 'Advanced', () => setMode('advanced'));

    modes.append(simple, advanced);
    const collapseSide = button(null, 'Hide sidebar', () => {
      const hidden = bench.classList.toggle('cgm-sidebar-hidden');
      collapseSide.textContent = hidden ? 'Show sidebar' : 'Hide sidebar';
      stageToggle.hidden = !hidden;
      collapseSide.setAttribute('aria-expanded', String(!hidden));
      stageToggle.setAttribute('aria-expanded', String(!hidden));
      requestAnimationFrame(layout);
    });
    collapseSide.classList.add('cgm-hide-sidebar');
    collapseSide.setAttribute('aria-controls', panel.id);
    modeSection.append(modes);

    const stageToggle = button(null, 'Show sidebar', () => collapseSide.click());
    stageToggle.classList.add('cgm-show-sidebar');
    stageToggle.setAttribute('aria-controls', panel.id);
    stageToggle.hidden = true;
    modeSection.append(collapseSide);

    const source = section(panel, 'Source');
    const z = el('div', 'ww-dropzone');
    const dropText = el('p', null, 'Drop a PDF here');
    const choose = button('open', 'Choose file', () => input.click());
    const actions = el('div', 'cgm-actions');
    const sample = button(null, 'Load sample drawing', () => $('#btnLoadSample').click());
    actions.append(choose, sample);
    const fileName = el('p', 'ww-filename');
    const fileMeta = $('#fileMetaLabel');
    z.append(dropText, actions, fileName, fileMeta, input);
    source.append(z);
    const privacy = el('p', 'cgm-hint', 'PDFs stay in this browser. Nothing is uploaded.');
    source.append(privacy);

    const conversion = section(panel, 'Conversion settings');
    const advancedControls = [];
    ['selProfile','selScope','selMode','selTextMode','selTolerance','inpTargetWidth'].forEach(id => {
      const control = document.getElementById(id);
      const group = control.closest('.opt-group');
      group.classList.add('cgm-field');
      conversion.append(group);
      if (['selTextMode','selTolerance','inpTargetWidth'].includes(id)) advancedControls.push(group);
    });
    const widthError = el('p', 'cgm-error', 'Error: Enter a width greater than zero, or leave it empty for Auto.');
    widthError.id = 'cgm-width-error';
    widthError.setAttribute('role', 'alert');
    widthError.hidden = true;
    $('#inpTargetWidth').setAttribute('aria-describedby', widthError.id);
    $('#inpTargetWidth').parentElement.append(widthError);

    const displaySection = section(panel, 'Display');
    const brand = $('#chkBlueprint').closest('label');
    const nodes = $('#chkNodes').closest('label');
    [brand,nodes].forEach(l => { l.removeAttribute('style'); l.className = 'ww-check'; displaySection.append(l); });
    const zoomField = el('div', 'cgm-field');
    const zoomLabel = el('label', 'opt-label', 'Zoom');
    zoomLabel.htmlFor = 'cgm-zoom';
    const zoomSelect = el('select');
    zoomSelect.id = 'cgm-zoom';
    [['fit','Fit page'],['width','Fit width'],['actual','Actual pixels']].forEach(([v,l]) => {
      const o=el('option',null,l);o.value=v;zoomSelect.append(o);
    });
    zoomField.append(zoomLabel,zoomSelect);
    displaySection.append(zoomField);

    const notices = el('div', 'cgm-notices');
    const errorNotice = el('div', 'cgm-notice cgm-error');
    errorNotice.setAttribute('role','alert');
    const errorText = el('span');
    errorNotice.append(errorText,button(null,'Open another PDF',()=>input.click()));
    const modeNotice = el('div','cgm-notice');
    notices.append(errorNotice,modeNotice);
    const pair = el('div','cgm-pair');
    panes.forEach(p => {
      $$('.dot',p).forEach(d=>d.remove());
      pair.append(p);
      const head=p.querySelector('.pane-head');
      head.setAttribute('role','heading');
      head.setAttribute('aria-level','2');
    });
    panes[0].id='cgm-source-pane';
    panes[1].id='cgm-output-pane';
    const updating=el('span','cgm-updating','Updating…');
    updating.hidden=true;
    panes[1].querySelector('.pane-tools').append(updating);

    const empty=el('div','cgm-empty');
    empty.append(el('h2',null,'Convert a PDF to CGM'),el('p',null,'Open a PDF to compare the source drawing with its converted CGM.'));
    const emptyActions=el('div','cgm-actions');
    emptyActions.append(
      button('open','Open PDF',()=>input.click()),
      button(null,'Load sample drawing',()=>$('#btnLoadSample').click())
    );
    empty.append(emptyActions);
    stage.append(stageToggle,notices,pair,empty);
    bench.append(panel,stage);
    collapse(bench,panel);
    const toggle=$('.ww-panel-toggle',bench);
    toggle.textContent='Settings and display';
    toggle.setAttribute('aria-controls',panel.id);

    const status=statusbar();
    const pages=el('div','cgm-pages');
    const previous=$('#btnPrevPage'), next=$('#btnNextPage');
    addIcon(previous,'previous');addIcon(next,'next');
    previous.setAttribute('aria-label','Previous page');previous.title='Previous page';
    next.setAttribute('aria-label','Next page');next.title='Next page';
    const pageSelect=el('select','cgm-page-select');
    pageSelect.setAttribute('aria-label','Page');
    pageSelect.addEventListener('change',()=>api.goTo(pageSelect.value));
    const pageCount=el('span',null,'/ 0');
    pages.append(previous,pageSelect,pageCount,next);
    const stateBadge=el('span','cgm-state');
    stateBadge.setAttribute('role','status');
    stateBadge.setAttribute('aria-live','polite');
    const warningInfo=button(null,'Info',showInfo,'warning');
    warningInfo.classList.add('cgm-inline-link');
    warningInfo.hidden=true;
    const modeLabel=el('span','cgm-mode-label');
    status.s.insertBefore(pages,status.right);
    status.s.insertBefore(stateBadge,status.right);
    status.s.insertBefore(warningInfo,status.right);
    status.s.insertBefore(modeLabel,status.right);
    const pdfCoords=$('#pdfCoordBadge'), cgmCoords=$('#cgmCoordBadge');
    pdfCoords.classList.remove('coord-badge');cgmCoords.classList.remove('coord-badge');
    const zoomReadout=el('span');
    status.right.append(zoomReadout,pdfCoords,cgmCoords);

    // Both coordinates update together, whichever preview the pointer is over.
    const pdfCanvas=$('#pdfCanvas'),cgmCanvas=$('#cgmCanvas');
    [pdfCanvas,cgmCanvas].forEach(c=>{
      c.tabIndex=0;
      c.setAttribute('role','img');
      c.setAttribute('aria-label',c===pdfCanvas?'Source PDF preview':'Decoded CGM output preview');
      c.addEventListener('mousemove',e=>{
        const other=c===pdfCanvas?cgmCanvas:pdfCanvas;
        if(e.isTrusted){
          const a=c.getBoundingClientRect(),b=other.getBoundingClientRect();
          other.dispatchEvent(new MouseEvent('mousemove',{
            clientX:b.left+(e.clientX-a.left)/a.width*b.width,
            clientY:b.top+(e.clientY-a.top)/a.height*b.height
          }));
        }
      });
    });

    const about=el('p',null,'Compare the source PDF with the decoded CGM. The default CGM preview uses the converted file’s colors. Brand preview changes only the display.');
    dialog.append(about,$('.stat-pills'),$('.inspector'));
    document.body.append(dialog);
    $$('.drop-strip,.stats-strip').forEach(e=>e.remove());
    dialog.addEventListener('close',()=>info.focus());

    const tabs=$$('.inspector .tab',dialog);
    const tabList=$('.inspector .tabs',dialog);
    tabList.setAttribute('role','tablist');
    $('#inspectorContent').setAttribute('role','tabpanel');
    $('#inspectorContent').tabIndex=0;
    tabs.forEach((t,i)=>{
      t.setAttribute('role','tab');
      t.setAttribute('aria-controls','inspectorContent');
      t.setAttribute('aria-selected',String(t.classList.contains('active')));
      t.addEventListener('click',()=>{
        tabs.forEach(x=>x.setAttribute('aria-selected',String(x===t)));
        $('#inspectorContent').setAttribute('aria-labelledby',t.id);
      });
      t.addEventListener('keydown',e=>{
        if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
          e.preventDefault();
          const n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];
          n.click();n.focus();
        }
      });
    });

    function setMode(value) {
      mode=value;
      simple.setAttribute('aria-pressed',String(mode==='simple'));
      advanced.setAttribute('aria-pressed',String(mode==='advanced'));
      advancedControls.forEach(g=>{g.hidden=mode!=='advanced';});
      if(api.state().widthInvalid) $('#inpTargetWidth').parentElement.hidden=false;
    }
    function layout() {
      const st=api.state();
      const visible=st.hasDocument || st.loading;
      empty.hidden=visible || !!st.error;
      pair.hidden=!visible && !st.error;
      if(st.error && !st.hasDocument) pair.hidden=true;
      panes[0].hidden=view==='cgm';
      panes[1].hidden=view==='pdf';
      pair.dataset.view=view;
      const active=panes.filter(p=>!p.hidden);
      if(!active.length)return;
      const wraps=active.map(p=>$('.canvas-wrap',p));
      const sizes=wraps.map(w=>({w:Math.max(1,w.clientWidth-24),h:Math.max(1,w.clientHeight-24)}));
      const cw=pdfCanvas.width,ch=pdfCanvas.height;
      let scale;
      if(zoom==='actual') scale=1;
      else if(zoom==='width') scale=Math.min(...sizes.map(s=>s.w/cw));
      else scale=Math.min(...sizes.map(s=>Math.min(s.w/cw,s.h/ch)));
      [pdfCanvas,cgmCanvas].forEach(c=>{
        c.style.width=Math.max(1,Math.floor(cw*scale))+'px';
        c.style.height=Math.max(1,Math.floor(ch*scale))+'px';
        c.hidden=!st.hasDocument || (st.loading && !st.hasOutput);
      });
      cgmCanvas.hidden=!st.hasDocument || !st.hasOutput;
      text(zoomReadout,Math.round(scale*100)+'%');
    }
    function setZoom(value) {
      zoom=value;zoomSelect.value=value;
      $$('.canvas-wrap',bench).forEach(w=>{w.scrollTop=0;w.scrollLeft=0;});
      layout();
      if($('#chkNodes').checked)requestAnimationFrame(api.redraw);
    }
    display.addEventListener('change',()=>{
      view=display.value;layout();
      if($('#chkNodes').checked)requestAnimationFrame(api.redraw);
    });
    zoomSelect.addEventListener('change',()=>setZoom(zoomSelect.value));

    let lastPages=-1;
    function sync() {
      const st=api.state();
      const width=$('#inpTargetWidth');
      width.setAttribute('aria-invalid',String(st.widthInvalid));
      widthError.hidden=!st.widthInvalid;
      if(st.widthInvalid)width.parentElement.hidden=false;

      text(status.left,st.hasDocument||st.loading||st.error ? st.fileName : 'No file loaded');
      if(!st.hasDocument&&!st.loading&&!st.error){
        text(fileName,'');
      }else text(fileName,st.fileName);
      fileName.hidden=!fileName.textContent;
      fileMeta.hidden=!fileMeta.textContent;

      const available=st.hasOutput&&!st.busy&&!st.widthInvalid;
      exp.disabled=!available;menuButton.disabled=!available;
      menuItems.forEach(b=>b.disabled=!available);
      if(!available)closeMenus();
      exp.title=$('#selProfile').value==='cleartext'?'Download clear-text CGM':'Download binary CGM';

      panes[1].setAttribute('aria-busy',String(st.busy));
      updating.hidden=!st.busy;
      warningInfo.hidden=true;
      stateBadge.className='cgm-state';
      if(st.loading)text(stateBadge,'Opening file…');
      else if(st.busy)text(stateBadge,'Converting…');
      else if(st.error){
        text(stateBadge,'Error: Could not open or convert this PDF.');
        stateBadge.classList.add('cgm-error');
      }else if(st.hasOutput){
        if(st.valid){
          text(stateBadge,'✓ Valid CGM · '+st.pictures+(st.pictures===1?' picture':' pictures'));
          stateBadge.classList.add('cgm-success');
        }else{
          text(stateBadge,'! Warning: Check encoding');
          stateBadge.classList.add('cgm-error');
          warningInfo.hidden=false;
        }
      }else text(stateBadge,'');
      errorNotice.hidden=!st.error;
      text(errorText,st.error?'Error: Could not open or convert this PDF. '+st.error:'');

      modeLabel.hidden=st.mode==='vector';
      text(modeLabel,st.mode==='hybrid'?'Hybrid':st.mode==='raster'?'Full page raster':'');
      let notice='';
      if(st.mode==='raster')notice='Full page raster: the output is an image rather than editable vectors.';
      else if(st.mode==='vector'&&st.omittedRaster)notice='! Warning: Vector conversion omits images or gradients. Use Hybrid mode to include them.';
      text(modeNotice,notice);
      modeNotice.hidden=!notice||!st.hasDocument;
      modeNotice.classList.toggle('cgm-error',st.mode==='vector'&&!!st.omittedRaster);
      let rasterHint=$('#cgm-raster-hint');
      if(!rasterHint){
        rasterHint=el('p','cgm-hint','Full page raster output is an image rather than editable vectors.');
        rasterHint.id='cgm-raster-hint';
        $('#selMode').parentElement.append(rasterHint);
      }
      rasterHint.hidden=st.mode!=='raster';

      const count=st.hasDocument?st.pages:0;
      if(count!==lastPages){
        pageSelect.replaceChildren();
        for(let i=1;i<=count;i++){const o=el('option',null,String(i));o.value=String(i);pageSelect.append(o);}
        if(!count){const o=el('option',null,'—');o.value='';pageSelect.append(o);}
        lastPages=count;
      }
      if(count)pageSelect.value=String(st.page);
      text(pageCount,'/ '+(count||'—'));
      pageSelect.disabled=!count||st.loading;
      previous.disabled=!count||st.loading||st.page<=1;
      next.disabled=!count||st.loading||st.page>=count;
      if(!st.hasOutput&&!st.loading){
        text(pdfCoords,'Cursor: — mm');
        text(cgmCoords,'VDC: —');
      }
      $('#pdfDimLabel').hidden=!st.hasDocument;
      layout();
    }

    let dragDepth=0;
    function hasFiles(e){return e.dataTransfer&&Array.from(e.dataTransfer.types||[]).includes('Files');}
    function dragState(on){
      z.classList.toggle('ww-dragging',on);
      text(dropText,on?'Drop to open PDF':'Drop a PDF here');
      stage.classList.toggle('cgm-dragging',on);
    }
    window.addEventListener('dragenter',e=>{if(hasFiles(e)){e.preventDefault();dragDepth++;dragState(true);}});
    window.addEventListener('dragover',e=>{if(hasFiles(e))e.preventDefault();});
    window.addEventListener('dragleave',e=>{if(hasFiles(e)){dragDepth=Math.max(0,dragDepth-1);if(!dragDepth)dragState(false);}});
    window.addEventListener('drop',e=>{
      if(!hasFiles(e))return;
      e.preventDefault();dragDepth=0;dragState(false);
      const file=e.dataTransfer.files[0];
      if(file)api.openFile(file);
    });

    document.addEventListener('wwl-cgm-state',()=>{
      if(!request){request=true;requestAnimationFrame(()=>{request=false;sync();});}
      // Disable exports immediately when conversion begins.
      if(api.state().busy){exp.disabled=true;menuButton.disabled=true;}
    });
    $('#inpTargetWidth').addEventListener('input',sync);
    ['selMode'].forEach(id=>document.getElementById(id).addEventListener('change',sync));

    // Synchronize scrolling when the zoomed drawings are larger than their panes.
    let syncing=false;
    const wraps=panes.map(p=>$('.canvas-wrap',p));
    wraps.forEach((w,i)=>w.addEventListener('scroll',()=>{
      if(syncing)return;
      syncing=true;
      const other=wraps[1-i];
      const x=w.scrollWidth-w.clientWidth,y=w.scrollHeight-w.clientHeight;
      other.scrollLeft=x>0?w.scrollLeft/x*(other.scrollWidth-other.clientWidth):0;
      other.scrollTop=y>0?w.scrollTop/y*(other.scrollHeight-other.clientHeight):0;
      requestAnimationFrame(()=>{syncing=false;});
    }));
    const observer=new ResizeObserver(()=>layout());
    wraps.forEach(w=>observer.observe(w));
    setMode(mode);
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
  else init();
})();
