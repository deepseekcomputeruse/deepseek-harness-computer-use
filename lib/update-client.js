// Generated: shared optional update controls; edit the original client templates.
(function(){
/* DSH workbench UI v1. MIT. Canonical source: dsh-suite/ui/workbench-ui.js.
 * Vendored into each plugin: no Suite or extra runtime dependency is required.
 * Styles are scoped to .dshw and never replace the host chrome or theme.
 */
function createWorkbenchUI(React) {
  const h = React.createElement;
  const { useEffect, useId, useRef } = React;
  const cx = (...values) => values.filter(Boolean).join(' ');
  const paths = {
    book: ['M4 4h6a3 3 0 0 1 2 2v15a4 4 0 0 0-4-2H4z', 'M20 4h-6a3 3 0 0 0-2 2v15a4 4 0 0 1 4-2h4z'],
    calendar: ['M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2Z', 'M7 3v4M17 3v4M3 10h18'],
    mail: ['M3 5h18v14H3z', 'm3 6 9 7 9-7'],
    rss: ['M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16', 'M4 19h.01'],
    slides: ['M3 4h18v13H3z', 'M12 17v4M8 21h8'],
    shield: ['m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6z', 'm8 12 3 3 5-6'],
    layers: ['M5 3h16v16H5z', 'M2 7v15h15'],
    play: ['m9 6 9 6-9 6Z'],
    video: ['M3 5h12v14H3z', 'm15 10 6-4v12l-6-4'],
    search: ['M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Z', 'm16 16 5 5'],
    plus: ['M12 5v14M5 12h14'],
    refresh: ['M20 7a9 9 0 1 0 1 8', 'M20 2v5h-5'],
    settings: ['m9 3-.7 2.4-2 .9L4 5.8 2.5 8.4l1.7 1.8v2.3L2.5 14 4 17l2.5-.4 1.9 1L9 20h3l.8-2.4 2-1 2.5.4 1.5-2.7-1.7-1.9v-2.2l1.7-1.8-1.5-2.6-2.5.4-2-1L12 3Z', 'M14 11.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z'],
    close: ['m6 6 12 12M18 6 6 18'],
    left: ['m14 5-7 7 7 7'],
    right: ['m10 5 7 7-7 7'],
    down: ['m5 9 7 7 7-7'],
    filter: ['M4 5h16M7 12h10M10 19h4'],
    download: ['M12 3v12m-5-5 5 5 5-5', 'M4 16v5h16v-5'],
    upload: ['M12 16V4m-5 5 5-5 5 5', 'M4 16v5h16v-5'],
    copy: ['M8 8h13v13H8z', 'M16 8V3H3v13h5'],
    external: ['M14 3h7v7m0-7L10 14', 'M10 3H3v18h18v-7'],
    file: ['M4 3h10l6 6v12H4z', 'M14 3v6h6M8 13h8M8 17h6'],
    folder: ['M3 5h7l2 3h9v12H3z'],
    edit: ['m15 4 5 5-10 10-6 1 1-6Z', 'm13 6 5 5'],
    trash: ['M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7'],
    more: ['M5 12h.01M12 12h.01M19 12h.01'],
    info: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M12 11v6M12 7h.01'],
    check: ['m5 12 4 4L19 6'],
    quote: ['M4 12h6v7H3v-7c0-4 2-6 5-7M15 12h6v7h-7v-7c0-4 2-6 5-7'],
    star: ['m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z'],
    reply: ['m9 5-7 7 7 7v-5h6c3 0 5 2 6 5 0-8-4-11-12-11Z'],
    link: ['m10 13 4-4M8 16l-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0', 'm14 8 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0'],
  };
  function Icon({ name = 'file', size = 20, ...props }) {
    return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false, ...props },
      (paths[name] || paths.file).map((d, index) => h('path', { key: index, d })));
  }
  function Button({ children, icon, variant, className, ...props }) {
    return h('button', { type: 'button', ...props, className: cx('w-button', variant && 'w-' + variant, className) }, icon ? h(Icon, { name: icon, size: 18 }) : null, children);
  }
  function IconButton({ label, icon, ...props }) {
    return h(Button, { ...props, icon, className: cx('w-icon-button', props.className), 'aria-label': label, title: label });
  }
  function Page({ title, subtitle, actions, children, workbench = false, className, rootRef, ...props }) {
    return h('section', { ...props, ref: rootRef, className: cx('dshw', 'w-page', className), 'data-main': workbench ? 'true' : 'false' },
      h(Styles, { key: 'styles' }),
      h('header', { className: 'w-page-header' }, h('div', { className: 'w-heading' }, h('h1', null, title), subtitle ? h('p', { className: 'w-subtitle' }, subtitle) : null), actions ? h('div', { className: 'w-header-actions' }, actions) : null),
      h('div', { className: 'w-body' }, children));
  }
  function Tabs({ items, value, onChange, label, children }) {
    const id = useId();
    const active = items.some(item => item.id === value) ? value : items[0]?.id;
    function keys(event, index) {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
      const node = event.currentTarget.parentElement?.querySelectorAll('[role=tab]')[next];
      if (node) { onChange(items[next].id); node.focus(); }
    }
    return h('div', { className: 'w-tabs-layout' },
      h('div', { className: 'w-tabs', role: 'tablist', 'aria-label': label }, items.map((item, index) => h('button', {
        type: 'button', role: 'tab', key: item.id, id: id + '-' + item.id, 'aria-controls': id + '-panel', 'aria-selected': active === item.id, tabIndex: active === item.id ? 0 : -1,
        onClick: () => onChange(item.id), onKeyDown: event => keys(event, index),
      }, item.label, item.count !== undefined ? h('span', { className: 'w-count' }, item.count) : null))),
      h('div', { className: 'w-tab-panel', id: id + '-panel', role: 'tabpanel', 'aria-labelledby': id + '-' + active }, children));
  }
  function Status({ children, tone = 'info', className }) {
    if (!children) return null;
    return h('div', { className: cx('dshw', 'w-status', 'w-status-' + tone, className), role: tone === 'error' ? 'alert' : 'status', 'aria-live': tone === 'error' ? 'assertive' : 'polite' }, h(Icon, { name: tone === 'success' ? 'check' : 'info', size: 18 }), h('div', null, children));
  }
  function Empty({ title, children, action, icon = 'file' }) {
    return h('div', { className: 'dshw w-empty' }, h(Styles, { key: 'styles' }), h(Icon, { name: icon, size: 32 }), h('h2', null, title), children ? h('div', { className: 'w-muted' }, children) : null, action ? h('div', { className: 'w-toolbar' }, action) : null);
  }
  function Split({ list, detail, selected, onBack, backLabel, className, listWidth = 360 }) {
    const ref = useRef(null);
    useEffect(() => {
      if (!selected || !ref.current || ref.current.clientWidth > 760) return;
      const heading = ref.current.querySelector('.w-detail h2');
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    }, [selected]);
    return h('div', { ref, className: cx('w-split', className), 'data-selected': selected ? 'true' : 'false', style: { '--w-list-width': listWidth + 'px' } },
      h('div', { className: 'w-master' }, list),
      h('div', { className: 'w-detail' }, selected ? h(Button, { className: 'w-back', icon: 'left', variant: 'ghost', onClick: onBack }, backLabel) : null, detail));
  }
  function Row({ title, meta, description, active, onClick, children, status, className, disabled }) {
    return h('div', { className: cx('w-row', active && 'w-selected', className) },
      children ? h('div', { className: 'w-row-select' }, children) : null,
      h('button', { type: 'button', className: 'w-row-button', onClick, disabled, 'aria-pressed': !!active },
        h('span', { className: 'w-row-head' }, h('strong', null, title), status ? h('span', { className: 'w-tag' }, status) : null),
        meta ? h('span', { className: 'w-row-meta' }, meta) : null,
        description ? h('span', { className: 'w-row-description' }, description) : null));
  }
  function Search({ label, value, onChange, ...props }) {
    const id = useId();
    return h('div', { className: 'w-search' }, h(Icon, { name: 'search', size: 18 }), h('input', { type: 'search', id, 'aria-label': label, placeholder: label, value, onChange, ...props }));
  }
  function Switch({ label, checked, onChange, disabled }) {
    return h('label', { className: 'w-switch-label' }, h('span', null, label), h('input', { type: 'checkbox', role: 'switch', checked, disabled, onChange, 'aria-label': label }), h('span', { className: 'w-switch-track', 'aria-hidden': true }));
  }
  function Dialog({ title, children, onClose, closeLabel, className, busy = false }) {
    const id = useId(), panel = useRef(null);
    useEffect(() => {
      const previous = document.activeElement;
      panel.current?.querySelector('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]')?.focus();
      return () => { if (previous?.isConnected) previous.focus({ preventScroll: true }); };
    }, []);
    function keydown(event) {
      if (event.key === 'Escape' && !event.isComposing) { event.preventDefault(); event.stopPropagation(); if (!busy) onClose(); return; }
      if (event.key !== 'Tab') return;
      const controls = [...panel.current.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]')].filter(node => node.getClientRects().length);
      const first = controls[0], last = controls.at(-1);
      if (!controls.length) { event.preventDefault(); panel.current.focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    return h('div', { className: 'dshw w-overlay', onClick: event => { if (!busy && event.target === event.currentTarget) onClose(); } },
      h(Styles, { key: 'styles' }),
      h('section', { ref: panel, className: cx('w-dialog', className), role: 'dialog', 'aria-modal': true, 'aria-labelledby': id, tabIndex: -1, onKeyDown: keydown },
        h('header', { className: 'w-dialog-header' }, h('h2', { id }, title), h(IconButton, { icon: 'close', label: closeLabel, disabled: busy, onClick: onClose })), h('div', { className: 'w-dialog-body' }, children)));
  }
  function register(ctx, { id, label, icon, component, inject, order = 50 }) {
    // The two slots are optional. Existing settings and manual tools still load
    // in hosts without a workbench, while RC.3 owns navigation/pinning itself.
    ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: id, inject: () => ({ ...(inject?.() || {}), workbench: true }) }, component));
    ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id, order, label }, function WorkbenchIcon({ size }) { return h(Icon, { name: icon, size }); }));
  }
  const styles = `
.dshw{--w-bg:var(--dsw-alias-bg-layer-1,#fff);--w-soft:var(--dsw-alias-bg-layer-2,#f7f8fa);--w-text:var(--dsw-alias-label-primary,#18202c);--w-muted:var(--dsw-alias-label-secondary,#667085);--w-border:var(--dsw-alias-border-l3,#e7e9ef);--w-accent:var(--dsh-plugin-workbench-accent,#4f6bdb);--w-selected:color-mix(in srgb,var(--w-accent) 10%,var(--w-bg));--w-primary:var(--w-text);--w-on-primary:var(--w-bg);container-type:inline-size;container-name:dsh-workbench;color:var(--w-text);font:14px/1.65 var(--dsh-font-family-content,system-ui,-apple-system,"Segoe UI","Microsoft YaHei",sans-serif);min-width:0;max-width:100%;box-sizing:border-box;text-align:start;color-scheme:inherit}
.dshw *,.dshw *:before,.dshw *:after{box-sizing:border-box}.dshw h1,.dshw h2,.dshw h3,.dshw h4,.dshw p{margin:0}.dshw h1{font-size:30px;line-height:1.25;letter-spacing:-.025em;font-weight:650}.dshw h2{font-size:24px;line-height:1.35;font-weight:650;letter-spacing:-.015em;overflow-wrap:anywhere}.dshw h3,.dshw h4{font-size:16px;line-height:1.4;font-weight:600}.dshw a{color:var(--w-accent);text-underline-offset:3px;overflow-wrap:anywhere}.dshw button,.dshw input,.dshw select,.dshw textarea{font:inherit;color:inherit;max-width:100%}.dshw input:not([type=checkbox]):not([type=radio]):not([type=file]),.dshw select,.dshw textarea{background:var(--dsw-specific-input-major,var(--w-bg));border:1px solid var(--w-border);border-radius:8px;padding:8px 11px;min-width:0;line-height:1.5}.dshw input:not([type=checkbox]):not([type=radio]):not([type=file]),.dshw select{min-height:38px}.dshw textarea{resize:vertical}.dshw input[type=checkbox],.dshw input[type=radio]{width:16px;height:16px;flex-shrink:0;accent-color:var(--w-accent)}.dshw :focus-visible{outline:2px solid var(--w-accent);outline-offset:3px}.dshw button:disabled,.dshw input:disabled,.dshw select:disabled,.dshw textarea:disabled{opacity:.5;cursor:not-allowed}.dshw label{font-size:13px}.dshw fieldset{min-width:0;border:1px solid var(--w-border);border-radius:8px}.dshw summary{cursor:pointer;font-weight:550;list-style:none;display:flex;align-items:center;gap:8px}.dshw summary::-webkit-details-marker{display:none}.dshw summary:after{content:'';display:block;margin-inline-start:auto;width:7px;height:7px;border-inline-end:1.75px solid currentColor;border-bottom:1.75px solid currentColor;transform:rotate(45deg);flex-shrink:0}.dshw details[open]>summary:after{transform:rotate(225deg)}.dshw details>summary+*{margin-top:12px}.dshw pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.7 ui-monospace,SFMono-Regular,Consolas,monospace;max-width:100%;background:var(--w-soft);border-radius:6px;padding:14px}.dshw img,.dshw video,.dshw iframe{max-width:100%}
.w-page{display:flex;flex-direction:column;position:relative;padding:0;min-height:540px;gap:0}.w-page[data-main=true]{height:100%;min-height:0;padding:calc(24px + var(--dsh-frame-top-clearance,0px)) 28px 0 max(28px,var(--dsh-frame-leading-clearance,0px));overflow:auto}.dshw[data-main=true]{background:var(--w-bg)}.dshw.w-page,.dshw .w-body,.dshw .w-tab-panel{overflow-x:clip}.w-page-header{display:flex;justify-content:space-between;gap:24px;align-items:flex-start;padding-bottom:22px;flex-shrink:0}.w-heading{min-width:0}.w-subtitle{margin-top:8px!important;font-size:14px;color:var(--w-muted);line-height:1.6}.w-header-actions,.w-toolbar,.w-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px;min-width:0}.w-header-actions{justify-content:flex-end}.w-body,.w-tabs-layout{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0}.w-body{overflow:auto}.w-tab-panel{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;overflow:auto}.w-tabs{display:flex;align-items:stretch;gap:20px;border-bottom:1px solid var(--w-border);flex-shrink:0;overflow-x:auto;scrollbar-width:thin}.dshw .w-tabs>button{border:0;border-bottom:2px solid transparent;background:transparent;padding:11px 8px 13px;white-space:nowrap;font-size:14px;font-weight:550;cursor:pointer;color:var(--w-muted);display:flex;align-items:center;gap:7px}.dshw .w-tabs>button[aria-selected=true]{border-bottom-color:var(--w-accent);color:var(--w-accent)}.w-count,.w-tag{font-size:12px;line-height:1.5;display:inline-flex;align-items:center;flex-shrink:0;background:var(--w-soft);border-radius:5px;padding:1px 6px;color:var(--w-muted)}.w-tabs [aria-selected=true] .w-count,.w-selected .w-tag{color:var(--w-accent);background:var(--w-selected)}
.dshw .w-button{display:inline-flex;justify-content:center;align-items:center;gap:7px;background:var(--w-bg);border:1px solid var(--w-border);border-radius:8px;padding:8px 12px;min-height:36px;line-height:1.4;font-size:14px;font-weight:500;cursor:pointer;text-decoration:none;white-space:normal}.dshw .w-button:not(:disabled):hover{background:var(--w-soft)}.dshw .w-primary{background:var(--w-primary);border-color:var(--w-primary);color:var(--w-on-primary)}.dshw .w-primary:not(:disabled):hover{background:var(--w-primary);opacity:.9}.dshw .w-ghost{background:transparent;border-color:transparent}.dshw .w-danger{color:var(--dsw-alias-state-error-primary,#b43c3c)}.dshw .w-icon-button{width:36px;min-width:36px;padding:8px}.dshw .w-button svg{flex-shrink:0}.w-muted{color:var(--w-muted);font-size:12px;line-height:1.6}.w-section{padding:24px 0;border-bottom:1px solid var(--w-border);min-width:0}.w-section>h3{margin-bottom:12px}.w-section>p+p{margin-top:8px}.w-fields{display:grid;gap:16px;min-width:0}.w-field{display:grid;gap:6px;min-width:0}.w-field>input,.w-field>select,.w-field>textarea{width:100%}.w-status{display:flex;align-items:flex-start;gap:8px;padding:11px 13px;margin:12px 0;border:1px solid var(--w-border);border-radius:8px;background:var(--w-soft);font-size:13px;overflow-wrap:anywhere;flex-shrink:0}.w-status>svg{flex-shrink:0;margin-top:2px}.w-status-error{color:var(--dsw-alias-state-error-primary,#ad3636)}.w-status-success{color:var(--dsw-alias-state-success-primary,#24794a)}.w-status-warn{color:var(--dsw-alias-state-warning-primary,#8a5a00)}.w-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;width:100%;max-width:580px;padding:48px 24px;margin:auto;min-height:280px;overflow-wrap:anywhere}.w-empty>svg{color:var(--w-muted)}.w-empty h2{font-size:20px}.w-empty .w-muted{font-size:14px}.w-empty .w-toolbar{justify-content:center}
.w-split{display:grid;grid-template-columns:minmax(240px,var(--w-list-width)) minmax(0,1fr);min-height:460px;flex:1;min-width:0}.w-master{min-width:0;border-inline-end:1px solid var(--w-border);overflow:auto;padding-bottom:24px}.w-detail{min-width:0;padding:26px 28px;overflow:auto;overflow-wrap:anywhere;display:flex;flex-direction:column}.w-master-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:20px 16px}.w-search{display:flex;align-items:center;gap:8px;border:1px solid var(--w-border);border-radius:8px;padding:0 10px;min-width:0;flex:1;background:var(--w-bg)}.w-search>svg{color:var(--w-muted);flex-shrink:0}.dshw .w-search>input{border:0!important;background:transparent!important;padding:8px 0!important;width:100%;outline-offset:0}.w-row{display:flex;gap:0;min-width:0;position:relative;border-bottom:1px solid var(--w-border);border-inline-start:3px solid transparent}.w-row-select{display:flex;align-items:flex-start;padding:21px 0 0 14px}.dshw .w-row-button{display:flex;flex-direction:column;align-items:stretch;gap:7px;text-align:start;width:100%;padding:18px 18px 18px 16px;border:0;background:transparent;color:inherit;min-width:0;cursor:pointer;line-height:1.5}.dshw .w-row-button:hover{background:var(--w-soft)}.w-row-head{display:flex;align-items:flex-start;gap:10px;justify-content:space-between;min-width:0}.w-row-head>strong{font-size:14px;line-height:1.5;font-weight:600;overflow-wrap:anywhere}.w-row-meta,.w-row-description{color:var(--w-muted);font-size:12px;line-height:1.6;overflow-wrap:anywhere}.w-row-description{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.w-selected{background:var(--w-selected);border-inline-start-color:var(--w-accent)}.w-back{display:none!important}.w-detail-title{margin-bottom:12px!important}.w-detail-meta{color:var(--w-muted);font-size:13px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.w-detail-footer{padding:24px 0;display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:auto;border-top:1px solid var(--w-border)}.w-detail-footer .w-muted{flex:1;min-width:160px}.w-definition{display:grid;grid-template-columns:minmax(80px,120px) minmax(0,1fr);gap:8px 16px;font-size:14px;margin:20px 0}.w-definition dt{color:var(--w-muted)}.w-definition dd{margin:0;min-width:0;overflow-wrap:anywhere}
.w-switch-label{display:inline-flex;align-items:center;gap:8px;font-size:13px;position:relative;cursor:pointer}.w-switch-label>input{position:absolute;opacity:0;inset-inline-end:0;width:36px!important;height:22px!important;margin:0;cursor:pointer}.w-switch-track{width:36px;height:22px;border-radius:12px;display:block;background:var(--w-border);border:1px solid var(--w-border);pointer-events:none;padding:2px;transition:background .15s}.w-switch-track:before{content:'';display:block;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px #0002;transition:transform .15s}.w-switch-label>input:checked+.w-switch-track{background:var(--w-accent);border-color:var(--w-accent)}.w-switch-label>input:checked+.w-switch-track:before{transform:translateX(14px)}.w-switch-label>input:focus-visible+.w-switch-track{outline:2px solid var(--w-accent);outline-offset:3px}.w-switch-label:has(>input:disabled){opacity:.5;cursor:not-allowed}
.w-overlay{position:fixed;inset:0;background:#0005;display:flex;justify-content:flex-end;z-index:1000;padding:12px;overflow:auto}.w-dialog{width:min(620px,100%);max-height:100%;display:flex;flex-direction:column;min-height:0;background:var(--w-bg);color:var(--w-text);border:1px solid var(--w-border);border-radius:12px;box-shadow:0 18px 70px #0003}.w-dialog-header{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:20px 24px;border-bottom:1px solid var(--w-border);flex-shrink:0}.w-dialog-header>h2{font-size:20px}.w-dialog-body{overflow:auto;padding:20px 24px;min-height:0}.w-editor-grid{display:grid;grid-template-columns:210px minmax(0,1fr) 300px;min-height:500px;flex:1}.w-editor-list{padding:20px 12px;border-inline-end:1px solid var(--w-border);min-width:0}.w-editor-canvas{background:var(--w-soft);padding:20px;min-width:0;display:flex;flex-direction:column;gap:14px}.w-editor-inspector{padding:24px;border-inline-start:1px solid var(--w-border);min-width:0;overflow:auto}.w-editor-inspector h3{margin-bottom:18px}.w-preview-empty{display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:12px;aspect-ratio:16/9;min-height:180px;background:var(--w-soft);border:1px solid var(--w-border);border-radius:8px;padding:24px;color:var(--w-muted)}.w-content-pad{padding:24px 0}.w-stack{display:flex;flex-direction:column;gap:16px;min-width:0}.w-scroll-x{overflow:auto;max-width:100%}
@container dsh-workbench (max-width:1000px){.w-editor-grid{grid-template-columns:160px minmax(0,1fr)}.w-editor-inspector{grid-column:1/-1;border-inline-start:0;border-top:1px solid var(--w-border)}.w-header-actions{max-width:60%}.w-split{grid-template-columns:minmax(240px,32%) minmax(0,1fr)}}
@container dsh-workbench (max-width:760px){.w-page-header{gap:14px;flex-wrap:wrap;padding-bottom:18px}.w-heading{flex:1;min-width:170px}.dshw h1{font-size:24px}.w-header-actions{max-width:100%;justify-content:flex-start}.w-subtitle{font-size:13px}.w-tabs{gap:12px}.dshw .w-tabs>button{padding:10px 4px 12px}.w-split{display:block;min-height:360px}.w-split[data-selected=false]>.w-detail{display:none}.w-split[data-selected=true]>.w-master{display:none}.w-master{border-inline-end:0}.w-detail{padding:20px 0}.w-back{display:inline-flex!important;align-self:flex-start;margin:0 0 16px!important}.w-detail h2{font-size:22px}.w-master-toolbar{padding:16px 0}.dshw .w-row-button{padding:16px 10px}.w-detail-footer{position:static}.w-detail-footer .w-muted{flex-basis:100%}.w-editor-grid{display:flex;flex-direction:column}.w-editor-list{border-inline-end:0;border-bottom:1px solid var(--w-border);padding:16px 0}.w-editor-canvas{padding:16px 0;background:var(--w-bg)}.w-editor-inspector{padding:20px 0}.w-dialog-header,.w-dialog-body{padding:16px}.w-button{min-height:40px}.w-definition{grid-template-columns:80px minmax(0,1fr)}}
@media(max-width:700px){.w-page[data-main=true]{padding:calc(16px + var(--dsh-frame-top-clearance,0px)) 16px 0 max(16px,var(--dsh-frame-leading-clearance,0px))}.w-overlay{padding:8px}.w-dialog{width:100%}}
@media(prefers-reduced-motion:reduce){.dshw *,.dshw *:before{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
`;
  function Styles() { return h('style', null, styles); }
  return { Icon, Button, IconButton, Page, Tabs, Status, Empty, Split, Row, Search, Switch, Dialog, Styles, register, styles };
}

/* One update control per plugin. Only transport, idle guards and installation
 * coordination are shared; no global update page or update-all action exists. */
function __stardustUpdatesGuards() {
  const key = Symbol.for('stardustlc.plugin-updates.guards.v1');
  return globalThis[key] ||= { values: new Map(), listeners: new Set(), viewListeners: new Set(), clients: new Set() };
}
function __stardustUpdatesGuard(React, name, { dirty = false, busy = false, retainOnClose = false } = {}) {
  const token = React.useRef(null);
  if (!token.current) token.current = {};
  React.useLayoutEffect(() => {
    const pool = __stardustUpdatesGuards();
    if (!dirty && !busy) for (const [key, value] of pool.values) if (value.name === name && value.orphan) pool.values.delete(key);
    pool.values.set(token.current, { name, dirty: !!dirty, busy: !!busy, retainOnClose, orphan: false });
    for (const listener of pool.listeners) listener();
  }, [name, !!dirty, !!busy, retainOnClose]);
  React.useEffect(() => () => {
    const pool = __stardustUpdatesGuards(), value = pool.values.get(token.current);
    if (value?.retainOnClose && (value.dirty || value.busy)) value.orphan = true;
    else pool.values.delete(token.current);
    for (const listener of pool.listeners) listener();
  }, []);
}
function __StardustPluginUpdatesFooter({ React, name }) {
  const [, render] = React.useState(0), pool = __stardustUpdatesGuards();
  React.useEffect(() => { const fn = () => render(value => value + 1); pool.viewListeners.add(fn); return () => pool.viewListeners.delete(fn); }, []);
  const client = [...pool.clients].find(client => typeof client.Footer === 'function' && client.has(name));
  if (!client) return null;
  return React.createElement(client.Footer, { name });
}
function __stardustUpdatesFooter(React, name) {
  return React.createElement(__StardustPluginUpdatesFooter, { key: 'plugin-updates', React, name });
}
function __stardustUpdatesInlinePage(React, element, name) {
  return React.cloneElement(element, null, element.props.children, __stardustUpdatesFooter(React, name));
}
function __stardustUpdatesDetailName(subject, rows) {
  if (!subject || !['bundle', 'row'].includes(subject.kind)) return null;
  if (subject.kind === 'row' && subject.pkg?.name === '@stardustlc/dsh-suite') {
    const component = rows.find(row => row.bundledBy === subject.pkg.name && (subject.row?.moduleName === row.name || subject.row?.moduleName?.startsWith(row.name + '/')));
    if (component) return component.name;
  }
  return rows.some(row => row.name === subject.pkg?.name) ? subject.pkg.name : null;
}
function __stardustUpdatesNativeFormState(document) {
  let dirty = false, busy = false;
  for (const scope of document.querySelectorAll('[data-plugin-detail],[data-plugin-row-detail]')) for (const button of scope.querySelectorAll('button')) {
    if (!button.getClientRects().length || button.closest('.plugin-updates-footer')) continue;
    const label = (button.getAttribute('aria-label') || button.textContent || '').trim();
    if (/^(?:正在保存|保存中|Saving)(?:[.…\s]|$)/i.test(label) || button.getAttribute('aria-busy') === 'true') busy = true;
    if (!button.disabled && button.getAttribute('aria-disabled') !== 'true' && /^(?:保存(?:更改|设置|配置)?|Save(?: changes| settings| configuration)?)(?:\s+(?:Ctrl|⌘|Enter|↵).*)?$/i.test(label)) dirty = true;
  }
  return { dirty, busy };
}
function __stardustUpdatesDisplayRows(next, known) {
  for (const row of next.rows) known.set(row.name, row);
  if (!['verifying', 'installing', 'cancelling', 'unknown', 'restore-failed'].includes(next.job?.state)) return next;
  const rows = [...next.rows];
  for (const row of known.values()) if ((row.name === next.job.name || row.bundledBy === next.job.name) && !rows.some(item => item.name === row.name)) rows.push({ ...row, updating: true });
  return { ...next, rows };
}
function __stardustUpdatesSuiteRows(next, participants) {
  // The official manager lists top-level dependencies, not Suite's transitive
  // components. Project active, build-identified clients for display only.
  // Installation and preferences still use the real Suite row from the host.
  const suiteUpdating = next.job?.name === '@stardustlc/dsh-suite' && ['verifying', 'installing', 'cancelling', 'unknown', 'restore-failed'].includes(next.job?.state);
  const suite = next.rows.find(row => row.name === '@stardustlc/dsh-suite' && (row.enabled || suiteUpdating));
  if (!suite) return next;
  const rows = [...next.rows], names = new Set(rows.map(row => row.name));
  for (const item of participants) if (item.suiteComponent && item.packageVersion && item.label && !names.has(item.name)) {
    names.add(item.name);
    rows.push({ name: item.name, version: item.packageVersion, enabled: true, sourceKind: 'suite', loadError: false, label: item.label, labelEn: item.labelEn, bundledBy: suite.name });
  }
  return { ...next, rows };
}
function __stardustUpdatesWrap(definition, participant) {
  // This private development build keeps its workbench but never joins the
  // upstream update coordinator or offers installation of an unrelated release.
  return { ...definition, id: 'dsh-computer-use-local' };
}
function __stardustUpdatesJoin(host, React, require, participant) {
  const uiRevision = 12;
  const key = Symbol.for('stardustlc.plugin-updates.client.v1'), pools = globalThis[key] ||= new WeakMap(), root = host.root || host;
  if (typeof root.plugin !== 'function') return;
  let record = pools.get(root);
  if (!record) {
    record = { refs: new Map(), timer: null, version: participant.version, alive: true, hold: false, uiRevision, migration: Promise.resolve() };
    pools.set(root, record);
    __stardustUpdatesActivate(record, pools, root, React, require);
  } else if ((record.uiRevision || 0) < uiRevision && (record.requestedUiRevision || 0) < uiRevision) {
    // An earlier loaded participant may still own an older client revision. Keep
    // its references and draft guards, wait for any admitted install, then
    // replace that one client fiber instead of running two window heartbeats.
    const shared = record;
    const previousMigration = record.migration;
    shared.requestedUiRevision = uiRevision;
    record.upgrading = record.migration = Promise.resolve(previousMigration).then(async () => {
      while (shared.alive && shared.hold) await new Promise(resolve => setTimeout(resolve, 500));
      if (!shared.alive || !shared.refs.size) return;
      await shared.fiber?.dispose?.();
      if (!shared.refs.size) return;
      shared.alive = true; shared.uiRevision = uiRevision; pools.set(root, shared);
      __stardustUpdatesActivate(shared, pools, root, React, require);
    }).catch(() => { /* The original page remains usable if host disposal fails. */ }).finally(() => {
      if (shared.requestedUiRevision === uiRevision) { shared.requestedUiRevision = 0; shared.upgrading = null; }
    });
  }
  clearTimeout(record.timer);
  const ref = {}; record.refs.set(ref, participant);
  host.effect(() => () => {
    record.refs.delete(ref);
    const stop = () => {
      if (record.refs.size || !record.alive) return;
      if (record.hold) { record.timer = setTimeout(stop, 1000); return; }
      record.alive = false; Promise.resolve(record.fiber?.dispose?.()).catch(() => {});
    };
    if (!record.refs.size) record.timer = setTimeout(stop, 1000);
  });
}
function __stardustUpdatesActivate(shared, pools, root, React, require) {
  shared.fiber = root.plugin({ name: 'stardustlc-plugin-updates-client', inject: ['slots', 'locale', 'remote', 'remote.pluginManager'], apply(ctx) {
    const client = __stardustUpdatesClient(ctx, React, require, shared);
    ctx.effect(() => () => { shared.alive = false; client.dispose(); if (pools.get(root) === shared) pools.delete(root); });
  } });
  Promise.resolve(shared.fiber).catch(() => { shared.alive = false; if (pools.get(root) === shared) pools.delete(root); });
}
function __stardustUpdatesClient(ctx, React, require, shared) {
  const h = React.createElement, W = createWorkbenchUI(React), route = new URL('api/stardustlc/plugin-updates', document.baseURI);
  const { useState, useEffect, useRef } = React, id = crypto.randomUUID(), listeners = new Set(), pool = __stardustUpdatesGuards(), requests = new Set(), knownRows = new Map();
  let alive = true, registered = false, state = null, lastInteraction = Date.now(), inPoll = false, manualOperation = false;
  const language = () => String(ctx.locale?.getSnapshot?.().active || '').startsWith('en') ? 'en' : 'zh';
  const t = (zh, en) => language() === 'en' ? en : zh;
  const REPOS = { 'dsh-blender-studio': 'dsh-blender-studio', 'dsh-calendar': 'dsh-calendar', 'dsh-cite': 'dsh-cite', 'dsh-code-security': 'dsh-code-security', 'dsh-codex-port': 'dsh-codex-port', 'deepseek-computer-use': 'deepseek-computer-use', 'dsh-dingtalk': 'dsh-dingtalk', '@stardustlc/dsh-docker': 'dsh-docker', '@stardustlc/dsh-dream': 'dsh-dream', 'dsh-email': 'dsh-email', 'dsh-ffmpeg': 'dsh-ffmpeg', 'dsh-flakefinder': 'dsh-flakefinder', 'dsh-hyperframes': 'dsh-hyperframes', 'dsh-minimal-ptc': 'dsh-minimal-ptc', 'dsh-ppt': 'dsh-ppt', 'dsh-remotion': 'dsh-remotion', '@stardustlc/dsh-review': 'dsh-review', 'dsh-rss': 'dsh-rss', 'dsh-slack': 'dsh-slack', 'dsh-sql': 'dsh-sql', '@stardustlc/dsh-suite': 'dsh-suite', 'dsh-voice': 'dsh-voice' };
  const repoUrl = pkg => Object.hasOwn(REPOS, pkg) ? 'https://github.com/STARDUSTLC666/' + REPOS[pkg] : null;
  const preferences = name => state?.preferences.packages[name] || { checkEnabled: true, autoInstall: false, autoScope: 'compatible', deferredUntil: 0, ignoredVersion: null };
  const originalRow = name => state?.rows.find(row => row.name === name);
  const rowFor = name => { const row = originalRow(name); return row?.bundledBy ? originalRow(row.bundledBy) : row; };
  const activeJob = () => ['verifying', 'installing', 'cancelling'].includes(state?.job?.state);
  function notify() { shared.hold = manualOperation || activeJob(); for (const listener of listeners) listener(); for (const listener of pool.viewListeners) listener(); }
  async function api(body = { action: 'state' }) {
    const controller = new AbortController(); requests.add(controller);
    const timeout = setTimeout(() => controller.abort(), body.action === 'check' ? 95000 : 45000);
    try {
      const response = await fetch(route, { method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: controller.signal, headers: { 'content-type': 'application/json', 'x-stardustlc-updates': '1' }, body: JSON.stringify(body) });
      let data; try { data = await response.json(); } catch { throw new Error('service-unavailable'); }
      if (!response.ok || !data.ok) throw new Error(response.status === 403 ? 'owner-required' : data.code || 'service-unavailable');
      return data.value;
    } catch (error) { if (error?.name === 'AbortError') throw new Error('service-unavailable'); throw error; }
    finally { clearTimeout(timeout); requests.delete(controller); }
  }
  function pageState(manual = manualOperation) {
    const values = [...pool.values.values()], nativeForm = __stardustUpdatesNativeFormState(document);
    const dialog = [...document.querySelectorAll('[role="dialog"],dialog[open]')].some(node => node.getClientRects().length && !(manual && (node.closest('.plugin-updates-footer') || node.querySelector('.plugin-updates-footer'))));
    return { action: 'heartbeat', id, dirty: nativeForm.dirty || values.some(value => value.dirty), busy: nativeForm.busy || values.some(value => value.busy) || dialog, idleForMs: Math.min(86400000, Math.max(0, Date.now() - lastInteraction)) };
  }
  const heartbeat = () => api(pageState());
  function interaction() { lastInteraction = Date.now(); if (registered && alive) void heartbeat().catch(() => {}); }
  const guardChanged = () => { if (registered && alive) void heartbeat().catch(() => {}); };
  for (const event of ['pointerdown', 'keydown', 'input']) document.addEventListener(event, interaction, { capture: true, passive: true });
  pool.listeners.add(guardChanged);
  const close = () => { void fetch(route, { method: 'POST', credentials: 'same-origin', keepalive: true, headers: { 'content-type': 'application/json', 'x-stardustlc-updates': '1' }, body: JSON.stringify({ action: 'client-close', id }) }).catch(() => {}); };
  window.addEventListener('pagehide', close);
  let issuedSnapshot = 0, appliedSnapshot = 0;
  async function refresh() {
    const request = ++issuedSnapshot;
    const next = await api();
    if (alive && request > appliedSnapshot) {
      appliedSnapshot = request;
      state = __stardustUpdatesDisplayRows(__stardustUpdatesSuiteRows(next, shared.refs.values()), knownRows);
      notify();
    }
    return next;
  }
  const STALE_CHECK_MS = 30 * 60 * 1000, STALE_RETRY_MS = 5 * 60 * 1000, staleChecks = new Map(), staleInFlight = new Set();
  function refreshIfStale(row) {
    if (!alive || !row || row.sourceKind !== 'registry' || row.bundledBy || !row.available || row.updating) return;
    const now = Date.now();
    if (row.checkedAt && now - row.checkedAt <= STALE_CHECK_MS) return;
    if (staleInFlight.has(row.name) || now - (staleChecks.get(row.name) ?? -Infinity) < STALE_RETRY_MS) return;
    staleChecks.set(row.name, now);
    staleInFlight.add(row.name);
    void (async () => {
      try { await api({ action: 'check', name: row.name }); await refresh(); }
      catch { /* Offline or transient errors stay silent and throttled by staleChecks. */ }
      finally { staleInFlight.delete(row.name); }
    })();
  }
  function useSnapshot() {
    const [, render] = useState(0);
    useEffect(() => { const fn = () => render(value => value + 1); listeners.add(fn); const stop = ctx.locale?.subscribe?.(fn); return () => { listeners.delete(fn); stop?.(); }; }, []);
    return state;
  }
  function message(code) {
    return ({
      'page-dirty': t('有未保存的修改。请先保存或放弃修改，再更新。', 'Save or discard unsaved changes before updating.'),
      'page-busy': t('有页面操作或对话框尚未结束，请完成后再试。', 'Finish the active page operation or close its dialog, then retry.'),
      'page-not-ready': t('还有窗口状态未确认，或旧版插件尚未提供状态保护。请刷新相关窗口，必要时先手动更新旧版插件。', 'A window state is unknown or an older plugin lacks state protection. Refresh the affected windows and manually update legacy plugins if needed.'),
      busy: t('DSH 正在执行任务或安装，请等操作结束。', 'DSH is running a task or installation. Wait for it to finish.'),
      'activity-unknown': t('无法确认任务是否空闲，已暂停安装。', 'Installation paused because task activity is unknown.'),
      'restart-required': t('更新服务需要重启后继续。请在方便时手动重启 DSH。', 'The updater needs a restart. Restart DSH manually when convenient.'),
      'operation-unconfirmed': t('上次安装未确认或恢复失败。请在官方插件管理中检查并修复，之后手动重启 DSH。', 'The last installation is unconfirmed or recovery failed. Check and repair it in native plugin management, then restart DSH manually.'),
      'check-first': t('检查结果已过期，请重新检查。', 'This check expired. Check again.'),
      'release-changed': t('发现更新的发布版本（或发布信息已更新），已刷新至最新状态，请再次确认安装。', 'A newer release or updated metadata was found and refreshed; confirm again to install.'),
      'preferences-conflict': t('另一个窗口修改了偏好，已刷新，请重试。', 'Preferences changed in another window. They have been refreshed; retry.'),
      'preferences-unreadable': t('更新偏好文件无法读取，自动安装已关闭。请检查当前 profile 的 stardustlc-plugin-updates.json。', 'Preferences could not be read. Automatic installation is off. Check stardustlc-plugin-updates.json in this profile.'),
      'no-update': t('版本已变化或暂不兼容，请重新检查。', 'The version changed or is incompatible. Check again.'),
      'source-not-registry': t('本地源码、Git 等安装，请通过原安装方式更新。', 'Update local, Git and other external sources through their original installation method.'),
      'managed-by-suite': t('这个插件随 Suite 安装，通过 Suite 更新。', 'This plugin was installed through Suite and is updated through Suite.'),
      'owner-required': t('只有 profile 拥有者能管理更新。', 'Only the profile owner can manage updates.'),
      'version-mismatch': t('宿主装入的版本与目标不同。请重新检查版本和软件源策略。', 'The installed version differs from the target. Check the release and registry policy.'),
      'unexpected-package': t('宿主装入的包或版本与目标不同。请检查版本和软件源策略。', 'The installed package or version differed from the target. Check the release and registry policy.'),
      'version-unconfirmed': t('尚未确认新版已加载，请在插件详情中检查当前版本。', 'The new version could not be confirmed. Check the installed version in plugin details.'),
      'build-blocked': t('构建脚本等待批准。请查看原生插件管理中的安装提示。', 'Build scripts await approval. Review the install details in native plugin management.'),
      'bundle-in-use': t('宿主暂时无法热卸载旧版（通常因本轮刚更新过其他共用底层依赖的插件，内存路径待刷新；或同时启用了包含此组件的组合包）：直接手动重启一次 DSH 即可继续更新，无需逐个停用插件。', 'The host cannot hot-unload the previous version right now (usually because another plugin sharing dependencies was updated earlier in this session, or a bundle containing this component is also active): restart DSH once and retry without disabling plugins one by one.'),
      'already-installed': t('该包已在当前配置中，请刷新或重启 DSH 后查看当前版本。', 'This package is already present in the profile; refresh or restart DSH to inspect its version.'),
      'incompatible-version': t('目标版本与当前运行的 DSH 版本不兼容。', 'The target version is incompatible with the running DSH version.'),
      'stop-profile': t('当前配置未启用热重载，需关闭 DSH 后再通过命令行更新。', 'This profile runs without hot reload; stop DSH and update via CLI.'),
      'not-removable': t('此内置或受保护插件不支持在此处移除替换。', 'This built-in or protected bundle cannot be replaced here.'),
      'pkg-network': t('连接 npm 源时网络中断，请稍后重试。', 'Network error reaching the package registry. Retry shortly.'),
      'pkg-timeout': t('包管理器请求超时，请检查网络后重试。', 'Package manager request timed out. Check your connection and retry.'),
      'pkg-not-found': t('未找到目标版本或已被源撤回，请重新检查更新。', 'Target release was not found on the registry. Check again.'),
      'pkg-no-matching-version': t('没有匹配当前兼容性要求的已发布版本。', 'No published version matches the compatibility constraints.'),
      'pkg-integrity': t('下载包的完整性校验未通过，已放弃安装，请重试。', 'Package integrity verification failed. Installation aborted; retry.'),
      'pkg-disk-full': t('磁盘空间不足，请清理后重试。', 'Disk space is full. Free disk space and retry.'),
      'pkg-permission': t('无权写入当前 profile 目录，请检查文件权限。', 'Permission denied writing to this profile directory.'),
      'pkg-pnpm-missing': t('未检测到可用的 pnpm，请在环境或宿主插件设置中检查。', 'pnpm is unavailable to the host package manager.'),
      'operation-error': t('宿主包管理器未能完成操作，可在原生「插件」详情页点击更新查看完整日志。', 'Host package manager did not complete the operation. Retry from native plugin details to inspect logs.'),
    })[code] || t('操作未完成，请刷新后重试。DSH 不会因此自动重启。', 'The operation could not be completed. Refresh and retry. DSH will not restart automatically.');
  }
  function reasonOf(job) {
    if (!job) return null;
    if (job.reason) return job.reason;
    const res = job.outcome?.result;
    if (res?.pendingBuilds || res?.failureKind === 'build-blocked') return 'build-blocked';
    if (res?.failureKind && ['network', 'timeout', 'not-found', 'no-matching-version', 'integrity', 'pnpm-missing', 'disk-full', 'permission'].includes(res.failureKind)) return 'pkg-' + res.failureKind;
    return res?.error?.code || null;
  }
  // releaseOf() keeps the failing engine/peer range check as a stable code; say which
  // environment has to change instead of only reporting that the release is incompatible.
  function requirement(release) {
    return ({
      'dsh-version': t('需要换成与该版本匹配的 DSH 本体', 'it needs a different DSH version'),
      'node-version': t('需要换成与该版本匹配的 Node.js', 'it needs a different Node.js version'),
      deprecated: t('作者已把这个版本标记为弃用', 'the author marked this release as deprecated'),
      'not-bundle': t('这个版本不是可加载的 DSH 插件包', 'this release is not a loadable DSH plugin bundle'),
    })[release?.reason] || t('发布元数据的兼容范围与当前环境不符', 'its published compatibility range does not match this environment');
  }
  function jobLabel(job) {
    if (job.state === 'installing') {
      const phase = ({
        checking: t('宿主正在检查版本', 'Host checking release'),
        removing: t('正在卸载旧版', 'Unloading the previous version'),
        applying: t('正在加载新版', 'Loading the new version'),
        restoring: t('正在恢复旧版', 'Restoring the previous version'),
      })[job.phase];
      if (phase) return phase;
    }
    return ({ verifying: t('正在核对版本', 'Verifying release'), installing: t('正在安装', 'Installing'), cancelling: t('正在请求取消', 'Requesting cancellation'), complete: t('已更新', 'Updated'), 'restart-required': t('已安装，等待你手动重启', 'Installed; manual restart needed'), restored: t('更新未成功，已恢复原版本', 'Update failed; previous version restored'), 'restore-failed': t('恢复未成功，请检查官方插件管理', 'Recovery failed; check native plugin management'), unknown: t('结果未确认，请检查官方插件管理', 'Result unconfirmed; check native plugin management'), cancelled: t('已取消', 'Cancelled'), failed: t('更新未成功', 'Update failed') })[job.state] || job.state;
  }
  const FOOTER_CSS = '.plugin-updates-footer{box-sizing:border-box;flex-shrink:0;margin-top:16px;padding-top:14px;border-top:var(--dsh-control-border-width,0.5px) solid var(--dsw-alias-border-l2,var(--dsw-alias-border-l3,#e5e7eb));min-width:0;max-width:100%;color:var(--dsw-alias-label-primary,#202124)}'
    + '.dshw.plugin-updates-footer.is-inline{display:block!important;width:100%!important;max-width:100%!important;margin-block:auto 0!important;margin-inline:0!important;padding:6px 14px!important;border-top:var(--dsh-control-border-width,0.5px) solid var(--dsw-alias-border-l2,var(--dsw-alias-border-l3,#e5e7eb));background:var(--dsw-alias-bg-layer-1,var(--w-soft,#f7f8fa));font-size:12px;line-height:1.45}'
    + '.plugin-updates-footer .updates-bar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 12px;min-block-size:28px;min-width:0}'
    + '.plugin-updates-footer .updates-bar-info,.plugin-updates-footer .updates-bar-actions,.plugin-updates-footer .updates-head-actions,.plugin-updates-footer .updates-title-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px 8px;min-width:0}'
    + '.plugin-updates-footer .updates-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px 12px}'
    + '.plugin-updates-footer .updates-compact-bar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px 12px}'
    + '.plugin-updates-footer .updates-compact-bar>.updates-options{margin-top:0;min-width:0}'
    + '.plugin-updates-footer .updates-compact-bar>.updates-options[open]{flex:1 1 100%}'
    + '.plugin-updates-footer h2{font-size:13.5px;line-height:1.4;margin:0;font-weight:600}'
    + '.plugin-updates-footer .updates-pill{display:inline-flex;align-items:center;padding:1px 7px;border-radius:999px;font-size:11px;font-weight:600;line-height:1.5;background:var(--dsw-alias-bg-layer-2,var(--w-soft,#eef1f6));color:var(--dsw-alias-label-secondary,#657080)}'
    + '.plugin-updates-footer .updates-pill.is-accent{background:color-mix(in srgb,var(--w-accent,#4f6bdb) 14%,transparent);color:var(--w-accent,#4f6bdb)}'
    + '.plugin-updates-footer .updates-pill.is-error{background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#ad3636) 14%,transparent);color:var(--dsw-alias-state-error-primary,#ad3636)}'
    + '.plugin-updates-footer .updates-mono,.plugin-updates-footer .updates-subtitle,.plugin-updates-footer .updates-version{font:12px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;overflow-wrap:anywhere;margin:0}'
    + '.plugin-updates-footer .updates-badge{padding:1px 6px;border-radius:5px;background:var(--dsw-alias-bg-layer-2,var(--w-soft,#eef1f6));color:var(--dsw-alias-label-secondary,#657080)}'
    + '.plugin-updates-footer .updates-meta-line,.plugin-updates-footer .updates-note{margin:3px 0 0;font-size:12px;line-height:1.55}'
    + '.plugin-updates-footer .updates-inline-msg.is-error{color:var(--dsw-alias-state-error-primary,#ad3636);font-size:12px}'
    + '.plugin-updates-footer .w-button.is-sm{min-block-size:26px;min-inline-size:26px;min-height:26px;padding:3px 9px;font-size:12px;gap:5px;border-radius:6px}'
    + '.plugin-updates-footer .updates-options{margin-top:8px}'
    + '.plugin-updates-footer .updates-options>summary{cursor:pointer;display:inline-flex;align-items:center;gap:0.55ch;min-block-size:24px;font-size:12px;line-height:1.5;font-weight:500;color:var(--dsw-alias-label-secondary,#657080);list-style:none}'
    + '.plugin-updates-footer .updates-options>summary:after{display:none}'
    + '.plugin-updates-footer .updates-options>summary::before{content:"";inline-size:6px;block-size:6px;flex-shrink:0;border-inline-end:1.5px solid currentColor;border-block-end:1.5px solid currentColor;rotate:-45deg}'
    + '.plugin-updates-footer .updates-options>summary:dir(rtl)::before{rotate:135deg}'
    + '.plugin-updates-footer .updates-options[open]>summary::before{rotate:45deg}'
    + '.plugin-updates-footer .updates-options>summary:focus-visible{outline:2px solid var(--dsw-focus-ring-color,#6b79df);outline-offset:3px;border-radius:4px}'
    + '.plugin-updates-footer details::details-content{interpolate-size:allow-keywords;overflow:clip;contain:layout}'
    + '.plugin-updates-footer details:not([open])::details-content{block-size:0}'
    + '.plugin-updates-footer .updates-settings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:14px;padding:10px 0 2px}'
    + '.plugin-updates-footer>.w-section{margin:8px 0 0;padding:0;border:0}'
    + '.plugin-updates-footer .w-toolbar{margin-top:8px!important}'
    + '.plugin-updates-footer .w-switch-label{max-width:100%;gap:12px;align-items:flex-start}'
    + '.plugin-updates-footer .w-switch-track{flex-shrink:0}'
    + '.plugin-updates-footer .updates-notes{margin-top:8px;padding:10px 12px;border:1px solid var(--dsw-alias-border-l3,#e5e7eb);border-radius:8px;background:var(--dsw-alias-bg-base,var(--w-bg,#fff))}'
    + '.plugin-updates-footer .updates-notes pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:220px;overflow:auto;margin:6px 0;padding:10px;font:12px/1.65 ui-monospace,monospace}'
    + '.plugin-updates-footer .updates-notes pre code{font:inherit;background:transparent;padding:0}'
    + '.plugin-updates-footer .updates-links{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;margin-top:10px;padding-top:8px;border-top:1px dashed var(--dsw-alias-border-l3,#e5e7eb);font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary,#657080)}'
    + '.plugin-updates-footer .updates-links a{color:inherit;text-decoration:none;display:inline-flex;align-items:center;min-block-size:24px;gap:4px}'
    + '.plugin-updates-footer .updates-links a:hover{color:var(--dsw-alias-label-primary,#202124);text-decoration:underline}'
    + '.plugin-updates-footer .updates-links a:focus-visible{outline:2px solid var(--dsw-focus-ring-color,#6b79df);outline-offset:3px;border-radius:4px}'
    + '.plugin-updates-footer .w-overlay{z-index:1002}'
    + '.plugin-updates-footer .updates-auto-nudge{display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;margin-top:6px;font-size:12px;color:var(--dsw-alias-label-secondary,#657080)}'
    + '@media(pointer:coarse){.plugin-updates-footer .w-button.is-sm{min-block-size:32px;min-height:32px;padding:5px 11px}}'
    + '@media(prefers-reduced-motion:no-preference){.plugin-updates-footer .updates-options>summary::before{transition:rotate .18s ease}.plugin-updates-footer details::details-content{transition:block-size .22s ease,content-visibility .22s ease allow-discrete}}'
    + '@media(max-width:600px){.plugin-updates-footer .updates-head{gap:8px}.plugin-updates-footer .w-toolbar{gap:6px;flex-wrap:wrap}.plugin-updates-footer .w-button{max-width:100%}}';
  function FooterFrame({ name, label, inline = false, supplement = false, head, children }) {
    return h('section', { className: 'dshw plugin-updates-footer' + (inline ? ' is-inline' : ''), 'data-plugin-update-footer': name, 'aria-label': label + (supplement ? t(' · 自动更新与反馈', ' · Auto-update and feedback') : t(' · 版本与更新', ' · Version and updates')) },
      h('style', null, W.styles),
      h('style', null, FOOTER_CSS),
      head, children);
  }
  function Panel({ name, inline = false }) {
    const snapshot = useSnapshot(), [error, setError] = useState(''), [working, setWorking] = useState(false), [checking, setChecking] = useState(false), [dialog, setDialog] = useState(null), [selectedVersion, setSelectedVersion] = useState(null), [notes, setNotes] = useState(null), [notesOpen, setNotesOpen] = useState(false), [loadingNotes, setLoadingNotes] = useState(false), [dismissedJobId, setDismissedJobId] = useState(null);
    const seenActiveJob = useRef ? useRef(null) : { current: null };
    const row = rowFor(name), original = originalRow(name), target = row?.name || name, prefs = preferences(target), job = snapshot?.job?.name === target ? snapshot.job : null;
    if (job && ['verifying', 'installing', 'cancelling'].includes(job.state)) seenActiveJob.current = job.id;
    const panelStaleTarget = !!snapshot && !!row && !!original && (!inline || (row.sourceKind === 'registry' && row.available && prefs.deferredUntil <= Date.now() && prefs.ignoredVersion !== row.release?.version));
    useEffect(() => { if (panelStaleTarget && !activeJob()) refreshIfStale(row); }, [panelStaleTarget, row?.name, row?.available, row?.checkedAt]);
    async function perform(callback) { setError(''); setWorking(true); try { await callback(); await refresh(); } catch (error) { setError(error.message); await refresh().catch(() => {}); } finally { setWorking(false); } }
    async function save(changes, consent) { await api({ action: 'preferences', name: target, revision: state.preferences.revision, changes, consent }); }
    async function check() { setError(''); setChecking(true); try { staleChecks.set(target, Date.now()); await api({ action: 'check', name: target }); await refresh(); } catch (error) { setError(error.message); } finally { setChecking(false); } }
    async function runOperation(request) {
      setDialog(null); manualOperation = true; notify();
      setError(''); setWorking(true);
      try {
        try {
          await heartbeat();
          const started = await api(request);
          seenActiveJob.current = started.id;
          while (alive) {
            await new Promise(resolve => setTimeout(resolve, 800)); await heartbeat(); await refresh();
            if (state.job?.id !== started.id) throw new Error('operation-unconfirmed');
            if (!activeJob()) break;
          }
          await refresh();
        } finally { manualOperation = false; notify(); }
      } catch (err) {
        setError(err.message);
        if (request.action === 'install' && ['check-first', 'release-changed'].includes(err?.message)) {
          staleChecks.set(target, Date.now());
          await api({ action: 'check', name: target }).catch(() => {});
        }
        await refresh().catch(() => {});
      } finally { setWorking(false); }
    }
    async function showNotes() {
      if (notesOpen) { setNotesOpen(false); return; }
      setNotesOpen(true); setNotes(null); setLoadingNotes(true); setError('');
      try { setNotes(await api({ action: 'notes', name: target, version: row.release.version })); } catch (error) { setError(error.message); } finally { setLoadingNotes(false); }
    }
    if (inline && (!snapshot || !row || !original)) return null;
    if (!snapshot) return h('p', { className: 'dshw w-muted' }, t('正在读取更新状态…', 'Loading update status…'));
    if (!row || !original) return h(W.Status, null, t('此插件尚未安装或已从当前 profile 移除。', 'This plugin is not installed in the current profile.'));
    const title = language() === 'en' ? original.labelEn : original.label;
    const ownPage = pageState(true), unconfirmed = ['unknown', 'restore-failed'].includes(snapshot.job?.state);
    const staleWindows = (snapshot.pages.clients || []).some(client => !client.fresh);
    const pageBusy = ownPage.busy || (snapshot.pages.clients || []).some(client => client.id !== id && client.busy);
    const installLocked = working || activeJob() || unconfirmed || snapshot.updaterRestart || snapshot.preferenceError || !snapshot.activity.known
      || snapshot.activity.busy || snapshot.pages.dirty || ownPage.dirty || pageBusy || !snapshot.pages.known;
    const checkingThis = checking || snapshot.checkingNames?.includes(target);
    const managed = row.sourceKind === 'registry';
    const showUpdate = managed && row.available;
    const deferred = prefs.deferredUntil > Date.now();
    const ignored = !!row.release?.version && prefs.ignoredVersion === row.release.version;
    const actionableUpdate = showUpdate && !deferred && !ignored;
    const canConfirm = showUpdate && row.release?.version === selectedVersion && !installLocked && !row.loadError;
    const isSuite = target === '@stardustlc/dsh-suite';
    const jobResult = job?.outcome?.result;
    const jobReason = reasonOf(job);
    const jobActiveThis = !!job && ['verifying', 'installing', 'cancelling'].includes(job.state);
    const canCancel = jobActiveThis && !['applying', 'restoring'].includes(job.phase);
    const jobAttentionThis = !!job && ['restart-required', 'restored', 'restore-failed', 'unknown', 'failed'].includes(job.state) && (unconfirmed || dismissedJobId !== job.id);
    const jobJustCompleted = !!job && job.state === 'complete' && seenActiveJob.current === job.id && dismissedJobId !== job.id;
    const canSuggestAuto = !!job && job.state === 'complete' && !jobReason && job.mode !== 'automatic' && (!prefs.autoInstall || prefs.autoScope !== 'compatible') && managed && !snapshot.preferenceError && dismissedJobId !== job.id;
    const inlineJobVisible = jobActiveThis || jobAttentionThis || jobJustCompleted;
    if (inline && !actionableUpdate && !inlineJobVisible && !working && !checking && !error && !dialog && !notesOpen) return null;
    const notesSection = notesOpen && h('section', { className: 'updates-notes', 'aria-label': t('更新记录', 'Release notes') },
      h('strong', null, target + ' · ' + (notes?.version || row.release?.version || '')),
      loadingNotes ? h('p', { className: 'w-muted updates-note' }, t('正在读取…', 'Loading…'))
        : notes?.text ? h('pre', { tabIndex: 0, role: 'region', 'aria-label': t('更新记录内容', 'Release notes content') }, h('code', null, notes.text))
        : h('p', { className: 'w-muted updates-note' }, t('未找到此版本的独立更新记录。', 'No separate notes were found for this version.')),
      notes?.url && h('a', { href: notes.url, target: '_blank', rel: 'noreferrer noopener' }, t('查看仓库更新记录', 'View repository changelog')));
    const windowsDialog = dialog === 'windows' && h(W.Dialog, { title: t('断开的窗口都已关闭？', 'Are the disconnected windows closed?'), closeLabel: t('关闭', 'Close'), onClose: () => setDialog(null) },
      h('div', { className: 'w-stack' }, h('p', null, t('只清除超过 45 秒未回应的其他窗口记录。请先确认它们已经关闭；仍在使用的窗口请保存修改并刷新。当前或仍在回应的窗口保护会保留。', 'Only other windows silent for over 45 seconds are cleared. Confirm that they are closed; save and refresh windows still in use. Current and responsive windows remain protected.')), h('div', { className: 'w-toolbar' }, h(W.Button, { onClick: () => setDialog(null) }, t('取消', 'Cancel')), h(W.Button, { onClick: () => { setDialog(null); void perform(() => api({ ...pageState(true), action: 'reconfirm-windows', confirmation: 'other-stale-windows-are-closed' })); } }, t('已关闭，重新确认状态', 'They are closed; reconfirm')))));
    const confirmDialog = ['automatic', 'install'].includes(dialog) && h(W.Dialog, { title: dialog === 'automatic' ? (isSuite ? t('允许 Suite 空闲时自动热更新？', 'Allow idle automatic updates for Suite?') : t('允许这个插件空闲时自动热更新？', 'Allow idle automatic updates for this plugin?')) : (isSuite ? t('确认更新 Suite 整包', 'Confirm Suite bundle update') : t('确认更新此插件', 'Confirm this plugin update')), closeLabel: t('关闭', 'Close'), onClose: () => setDialog(null) },
      dialog === 'automatic' ? h('div', { className: 'w-stack' }, h('p', null, (language() === 'en' ? row.labelEn : row.label) + ' · ' + target), isSuite && h('p', null, t('此处设置作用于 Suite 整包（包含 18 个组件）。独立安装的其他插件不受影响。', 'This setting applies to the whole Suite (including its 18 components). Other independently installed plugins are unaffected.')), h('p', null, t('你正在主动启用自动安装。只处理通过当前 DSH 与 Node 兼容性校验的稳定版本（含功能小版本与补丁，跨主版本仍需手动确认）；有任务、未保存修改、未知窗口或等待重启时暂停。', 'You are explicitly enabling automatic installation for compatible stable releases (minor and patch updates matching this DSH and Node runtime; major upgrades still require manual confirmation). Running tasks, unsaved changes, unknown windows or a pending restart pause it.')), h('p', null, t('支持热更新时原地重载，不会自动重启 DSH；其他插件不会跟着开启，可随时关闭。', 'Hot-reloads in place when supported and never restarts DSH automatically. Other plugins remain unchanged; turn it off anytime.')), h('div', { className: 'w-toolbar' }, h(W.Button, { onClick: () => setDialog(null) }, t('保持关闭', 'Keep off')), h(W.Button, { variant: 'primary', onClick: () => { setDialog(null); void perform(() => save({ checkEnabled: true, autoInstall: true, autoScope: 'compatible' }, 'enable-idle-compatible-updates')); } }, t('允许空闲自动热更新', 'Allow idle automatic updates')))) :
      h('div', { className: 'w-stack' },
        isSuite && h('p', null, t('此处操作的是 Suite 整包，包含 18 个组件。独立安装的其他插件不受影响。', 'This action applies to the whole Suite, including its 18 components. Other independently installed plugins are unaffected.')),
        h('p', { className: 'updates-version' }, target + ' · ' + row.version + ' → ' + selectedVersion),
        h('p', null, selectedVersion === row.release?.version ? t('Harness 会热更新并重新加载；需要手动重启时，更新区会显示宿主结果，停用状态会保留。', 'Harness hot-updates and reloads in place. If a manual restart is needed, it appears in the update result; disabled status is preserved.') : (showUpdate && row.release?.version ? message('release-changed') : message('check-first'))),
        h('div', { className: 'w-toolbar' }, h(W.Button, { onClick: () => setDialog(null) }, t('取消', 'Cancel')),
          showUpdate && row.release?.version && row.release.version !== selectedVersion
            ? h(W.Button, { variant: 'primary', disabled: installLocked || row.loadError, onClick: () => { setError(''); setSelectedVersion(row.release.version); } }, t('更新为 v', 'Use v') + row.release.version)
            : h(W.Button, { variant: 'primary', disabled: !canConfirm, onClick: () => runOperation({ action: 'install', name: target, version: selectedVersion, confirmation: 'update-installed-plugin' }) }, t('安装此版本', 'Install this version')))));
    const checkButton = variant => h(W.Button, { variant, className: 'is-sm', icon: 'refresh', disabled: checkingThis || !managed, onClick: check }, checkingThis ? t('正在检查…', 'Checking…') : isSuite ? t('检查整包更新', 'Check Suite updates') : t('检查更新', 'Check for updates'));
    const recheckButton = variant => h(W.Button, { variant, className: 'is-sm', icon: 'refresh', disabled: checkingThis || !managed, onClick: check }, checkingThis ? t('正在检查…', 'Checking…') : t('重新检查', 'Check again'));
    const primary = showUpdate
      ? h(W.Button, { variant: 'primary', className: 'is-sm', icon: 'download', disabled: installLocked || row.loadError, onClick: () => { setError(''); if (job && !jobActiveThis && !unconfirmed) setDismissedJobId(job.id); setSelectedVersion(row.release.version); setDialog('install'); } }, (isSuite ? t('更新 Suite 至 v', 'Update Suite to v') : t('更新至 v', 'Update to v')) + row.release.version)
      : managed ? checkButton() : null;
    if (inline) {
      const lockHint = unconfirmed ? message('operation-unconfirmed')
        : snapshot.updaterRestart ? message('restart-required')
        : snapshot.preferenceError ? message('preferences-unreadable')
        : (snapshot.pages.dirty || ownPage.dirty) ? t('请先保存修改后再更新', 'Save changes before updating')
        : (snapshot.activity.busy || pageBusy) ? t('当前任务或对话框结束后可更新', 'Finish active task or dialog to update')
        : (!snapshot.activity.known || !snapshot.pages.known) ? t('等待窗口状态确认', 'Waiting for window confirmation')
        : '';
      return h(FooterFrame, { name, label: title, inline: true, head: h('div', { className: 'updates-bar' },
        h('div', { className: 'updates-bar-info' },
          inlineJobVisible
            ? h(React.Fragment, null,
              h('span', { className: 'updates-pill' + (jobActiveThis ? ' is-accent' : ['failed', 'restore-failed', 'unknown', 'restored'].includes(job.state) ? ' is-error' : '') }, jobLabel(job)),
              job.to && h('span', { className: 'updates-mono' }, (isSuite ? 'dsh-suite ' : '') + job.from + ' → ' + job.to),
              jobReason && h('span', { className: 'updates-inline-msg is-error' }, message(jobReason)))
            : actionableUpdate ? h(React.Fragment, null,
              h('span', { className: 'updates-pill is-accent' }, isSuite ? t('Suite 新版本', 'Suite update') : t('有新版本', 'Update available')),
              h('span', { className: 'updates-mono' }, (isSuite ? 'dsh-suite ' : '') + 'v' + row.version + ' → v' + row.release.version),
              lockHint && h('span', { className: 'w-muted' }, '· ' + lockHint)) : null,
          error && h('span', { className: 'updates-inline-msg is-error', role: 'alert' }, message(error))),
        h('div', { className: 'updates-bar-actions' },
          staleWindows && actionableUpdate && h(W.Button, { variant: 'ghost', className: 'is-sm', onClick: () => setDialog('windows') }, t('确认已关闭窗口', 'Confirm closed windows')),
          canCancel && h(W.Button, { className: 'is-sm', disabled: job?.state === 'cancelling', onClick: () => perform(() => api({ action: 'cancel', id: job.id })) }, t('取消更新', 'Cancel update')),
          !jobActiveThis && error === 'check-first' && managed && recheckButton(actionableUpdate ? 'ghost' : 'primary'),
          !jobActiveThis && actionableUpdate && row.release && h(W.Button, { variant: 'ghost', className: 'is-sm', onClick: showNotes, 'aria-expanded': notesOpen }, t('更新记录', 'Release notes')),
          !jobActiveThis && actionableUpdate && h(W.Button, { variant: 'ghost', className: 'is-sm', disabled: working, onClick: () => perform(() => api({ action: 'later', name: target, revision: state.preferences.revision })) }, t('明天再提醒', 'Remind me tomorrow')),
          !jobActiveThis && actionableUpdate && h(W.Button, { variant: 'ghost', className: 'is-sm', disabled: working, onClick: () => perform(() => api({ action: 'ignore', name: target, revision: state.preferences.revision, version: row.release.version })) }, t('忽略此版', 'Ignore')),
          !jobActiveThis && actionableUpdate && primary,
          !jobActiveThis && !actionableUpdate && canSuggestAuto && h(W.Button, { variant: 'primary', className: 'is-sm', disabled: working, onClick: () => { setError(''); setDialog('automatic'); } }, t('开启空闲自动热更新', 'Enable idle auto-updates')),
          !jobActiveThis && !actionableUpdate && !unconfirmed && h(W.Button, { variant: 'ghost', className: 'is-sm', onClick: () => { setError(''); setNotesOpen(false); if (job) setDismissedJobId(job.id); } }, t('关闭', 'Dismiss')))) },
        notesSection, windowsDialog, confirmDialog);
    }
    function progress() {
      if (!job || (!jobActiveThis && !unconfirmed && dismissedJobId === job.id)) return null;
      if (job.state === 'complete' && !jobReason) {
        return job.to ? h('div', null,
          h('p', { className: 'w-muted updates-note' }, '✓ ' + jobLabel(job) + ' · ' + job.from + ' → ' + job.to + (job.mode === 'automatic' ? t(' · 自动更新', ' · Automatic update') : '')),
          canSuggestAuto && h('div', { className: 'updates-auto-nudge' },
            h('span', null, t('以后有兼容新版本时，需要空闲自动热更新吗？', 'Auto-install future compatible updates while idle?')),
            h(W.Button, { variant: 'ghost', className: 'is-sm', disabled: working, onClick: () => { setError(''); setDialog('automatic'); } }, t('开启空闲自动热更新', 'Enable idle auto-updates')),
            h(W.Button, { variant: 'ghost', className: 'is-sm', onClick: () => setDismissedJobId(job.id) }, t('关闭', 'Dismiss')))) : null;
      }
      return h('section', { className: 'w-section', role: 'status', 'aria-label': t('更新进度', 'Update progress') },
        h('h3', null, jobLabel(job)),
        job.to && h('p', { className: 'w-muted' }, job.from + ' → ' + job.to + (job.mode === 'automatic' ? t(' · 自动更新', ' · Automatic update') : '')),
        job.state === 'restart-required' && jobResult?.restartReason === 'package-moved' && h('p', { className: 'w-muted updates-note' }, t('新版已就绪；因多个独立插件共用底层依赖，请先手动重启一次 DSH 生效后再继续更新其他插件。', 'Installed; because standalone plugins share dependencies, restart DSH once before updating additional plugins.')),
        jobReason && h(W.Status, { tone: 'error' }, message(jobReason)),
        h('div', { className: 'updates-bar-actions', style: { marginTop: '6px' } },
          canCancel && h(W.Button, { className: 'is-sm', disabled: job.state === 'cancelling', onClick: () => perform(() => api({ action: 'cancel', id: job.id })) }, t('取消更新', 'Cancel update')),
          !jobActiveThis && !unconfirmed && h(W.Button, { variant: 'ghost', className: 'is-sm', onClick: () => setDismissedJobId(job.id) }, t('关闭提示', 'Dismiss'))));
    }
    function windowControls() {
      if (!staleWindows) return null;
      return h(W.Status, null, h('p', null, t('有窗口已断开，无法确认是否还有未保存修改。仍在使用的窗口请先保存并刷新；已关闭的窗口可以手动重新确认。', 'A disconnected window may contain unsaved changes. Save and refresh windows still in use. If they are closed, you can confirm that manually.')), h(W.Button, { className: 'is-sm', onClick: () => setDialog('windows') }, t('重新确认已关闭的窗口', 'Confirm closed windows')));
    }
    const incompatibleText = row.release && !row.release.compatible ? t('新版本暂不兼容当前环境：', 'Latest release is incompatible with this environment: ') + requirement(row.release) + (row.release.required ? ' (' + row.release.required + ')' : '') : '';
    const optionsSection = h('details', { className: 'updates-options' },
      h('summary', null, !original.bundledBy ? t('自动更新与提醒', 'Auto-update & reminders') : t('更新选项', 'Update options'), ' · ', prefs.checkEnabled ? t('自动检查：开', 'Checks: on') : t('自动检查：关', 'Checks: off'), ' · ', prefs.autoInstall ? (prefs.autoScope === 'compatible' ? t('空闲自动热更新：兼容版', 'Idle auto-update: compatible') : t('空闲自动热更新：仅补丁', 'Idle auto-update: patches')) : t('空闲自动热更新：关', 'Idle auto-update: off')),
      h('section', { className: 'updates-settings', 'aria-label': t('这个插件的更新偏好', 'Update preferences for this plugin') },
        h('div', null, h(W.Switch, { label: isSuite ? t('自动检查 Suite 整包更新', 'Automatically check Suite updates') : t('自动检查这个插件的更新', 'Automatically check this plugin'), checked: prefs.checkEnabled, disabled: working || !!snapshot.preferenceError || !managed, onChange: event => perform(() => save({ checkEnabled: event.target.checked })) }), h('p', { className: 'w-muted updates-note' }, t('默认开启，每 6 小时最多一次。只影响这个安装包，关闭后仍可手动检查。', 'On by default, at most every 6 hours. This affects only this bundle; manual checks remain available.'))),
        h('div', null, h(W.Switch, { label: isSuite ? t('空闲时自动热更新 Suite 兼容版本', 'Auto-install compatible Suite updates while idle') : t('空闲时自动热更新兼容版本', 'Auto-install compatible updates while idle'), checked: prefs.autoInstall, disabled: working || !!snapshot.preferenceError || !managed, onChange: event => event.target.checked ? (setError(''), setDialog('automatic')) : perform(() => save({ autoInstall: false })) }), h('p', { className: 'w-muted updates-note' }, t('默认关闭。明确开启后，仅在空闲且无未保存修改时热更新兼容稳定版（含功能小版本与补丁，不含跨主版本）。其他插件的开关不变。', 'Off by default. Explicitly enable compatible stable updates (minor and patch, excluding major) while idle with no unsaved changes. Other plugins’ settings stay unchanged.')), prefs.autoInstall && prefs.autoScope !== 'compatible' && h(W.Button, { variant: 'ghost', className: 'is-sm', disabled: working, onClick: () => { setError(''); setDialog('automatic'); } }, t('升级为包含兼容功能小版本', 'Include compatible minor updates')))));
    const errorStatus = error && h(W.Status, { tone: 'error' }, error === 'check-first' && managed ? h('div', { className: 'updates-bar-actions' }, h('span', null, message(error)), recheckButton('ghost')) : message(error));
    const linksNav = (() => {
      const ownRepo = repoUrl(original.name), suiteRepo = repoUrl('@stardustlc/dsh-suite'), starRepo = isSuite ? suiteRepo : ownRepo;
      if (!ownRepo && !starRepo) return null;
      return h('nav', { className: 'updates-links', 'aria-label': t('开源仓库与反馈', 'Repository and feedback') },
        starRepo && h('a', { href: starRepo, target: '_blank', rel: 'noreferrer noopener' }, isSuite ? t('★ 觉得好用？在 GitHub 给 dsh-suite 点个 Star', '★ Useful? Star dsh-suite on GitHub') : t('★ 觉得好用？在 GitHub 点个 Star', '★ Useful? Star on GitHub')),
        ownRepo && h('a', { href: ownRepo + '/issues', target: '_blank', rel: 'noreferrer noopener' }, t('提交建议 / 问题反馈', 'Feedback & issues')),
        isSuite && original.name !== '@stardustlc/dsh-suite' && ownRepo && h('a', { href: ownRepo, target: '_blank', rel: 'noreferrer noopener' }, t('组件仓库', 'Component repo')),
        !isSuite && suiteRepo && h('a', { href: suiteRepo, target: '_blank', rel: 'noreferrer noopener' }, t('了解 dsh-suite（18 合 1 组合包）', 'Explore dsh-suite (18-in-1 bundle)')));
    })();
    if (!original.bundledBy) {
      // Native bundle detail pages in DSH already render their own Version & Source sections
      // ("重新检查", version list & "更新" button). Keep only non-duplicative auto-update preferences,
      // inline changelog notes, compatibility/error diagnostics, and GitHub feedback links here.
      return h(FooterFrame, { name, label: title, supplement: true, head: h('div', { className: 'updates-compact-bar' },
        optionsSection,
        (row.release || (showUpdate && (!deferred || !ignored))) && h('div', { className: 'updates-head-actions' },
          row.release && h(W.Button, { variant: 'ghost', className: 'is-sm', onClick: showNotes, 'aria-expanded': notesOpen }, t('更新记录', 'Release notes')),
          showUpdate && !deferred && h(W.Button, { variant: 'ghost', className: 'is-sm', disabled: working, onClick: () => perform(() => api({ action: 'later', name: target, revision: state.preferences.revision })) }, t('推迟提醒 24h', 'Snooze 24h')),
          showUpdate && !ignored && h(W.Button, { variant: 'ghost', className: 'is-sm', disabled: working, onClick: () => perform(() => api({ action: 'ignore', name: target, revision: state.preferences.revision, version: row.release.version })) }, t('忽略此版提醒', 'Mute reminder')))) },
        notesSection,
        incompatibleText && h(W.Status, null, incompatibleText),
        errorStatus, snapshot.preferenceError && h(W.Status, { tone: 'error' }, message('preferences-unreadable')),
        snapshot.pendingRestart && h(W.Status, null, snapshot.updaterRestart ? message('restart-required') : t('已有插件更新等待手动重启后生效；空闲自动热更新已暂停，建议先重启一次 DSH 再继续更新其他共用依赖的插件。', 'An update awaits a manual restart; idle auto-updates are paused. Restart DSH once before updating other plugins that share dependencies.')),
        prefs.autoInstall && snapshot.autoReady === false && h(W.Status, null, message('page-not-ready')),
        (prefs.autoInstall || jobActiveThis) && windowControls(),
        jobActiveThis && (snapshot.pages.dirty || ownPage.dirty) && h(W.Status, null, message('page-dirty')),
        jobActiveThis && (snapshot.activity.busy || pageBusy) && h(W.Status, null, message(snapshot.activity.busy ? 'busy' : 'page-busy')),
        deferred && h('p', { className: 'w-muted updates-note' }, t('已推迟此插件的工作台更新提示 24 小时。', 'Workbench update notices for this plugin are snoozed for 24 hours.')),
        unconfirmed && h(W.Status, { tone: 'error' }, message('operation-unconfirmed')),
        progress(),
        linksNav,
        windowsDialog, confirmDialog
      );
    }
    const status = !managed ? t('本地 / 外部来源，保留原安装方式', 'Local / external source; keep original install method') : row.loadError ? t('加载异常，请先检查原生插件管理', 'Loading error; check native plugin management') : row.error ? t('检查失败，可以重试', 'Check failed; retry available') : incompatibleText || (row.available ? (ignored ? t('已忽略提醒，仍可手动更新', 'Reminder ignored; manual update available') : t('有兼容的新版本', 'Compatible update available')) : row.checkedAt ? t('当前已是最新稳定版', 'Latest stable version') : t('尚未检查', 'Not checked yet'));
    return h(FooterFrame, { name, label: title, head: h('div', { className: 'updates-head' },
      h('div', null,
        h('div', { className: 'updates-title-row' }, h('h2', null, t('随 Suite 整包管理', 'Managed via Suite bundle')), h('span', { className: 'updates-mono updates-badge' }, original.name + ' · v' + original.version)),
        h('p', { className: 'w-muted updates-meta-line' }, status, row.checkedAt ? ' · ' + t('上次检查：', 'Last checked: ') + new Date(row.checkedAt).toLocaleString(language() === 'en' ? 'en-US' : 'zh-CN') : ''),
        h('p', { className: 'updates-version updates-note' }, target + ' · v' + row.version, row.release?.version && row.release.version !== row.version ? ' → v' + row.release.version : '')),
      h('div', { className: 'updates-head-actions' },
        showUpdate && checkButton('ghost'),
        row.release && h(W.Button, { variant: 'ghost', className: 'is-sm', onClick: showNotes, 'aria-expanded': notesOpen }, t('更新记录', 'Release notes')),
        showUpdate && !deferred && h(W.Button, { variant: 'ghost', className: 'is-sm', disabled: working, onClick: () => perform(() => api({ action: 'later', name: target, revision: state.preferences.revision })) }, t('明天再提醒', 'Remind me tomorrow')),
        showUpdate && !ignored && h(W.Button, { variant: 'ghost', className: 'is-sm', disabled: working, onClick: () => perform(() => api({ action: 'ignore', name: target, revision: state.preferences.revision, version: row.release.version })) }, t('忽略此版本提醒', 'Ignore this reminder')),
        primary)) },
      notesSection,
      optionsSection,
      errorStatus, snapshot.preferenceError && h(W.Status, { tone: 'error' }, message('preferences-unreadable')),
      snapshot.pendingRestart && h(W.Status, null, snapshot.updaterRestart ? message('restart-required') : t('已有插件更新等待手动重启后生效；空闲自动热更新已暂停。', 'An update awaits a manual restart; idle auto-updates are paused.')),
      prefs.autoInstall && snapshot.autoReady === false && h(W.Status, null, message('page-not-ready')),
      windowControls(),
      (showUpdate || jobActiveThis) && (snapshot.pages.dirty || ownPage.dirty) && h(W.Status, null, message('page-dirty')),
      (showUpdate || jobActiveThis) && (snapshot.activity.busy || pageBusy) && h(W.Status, null, message(snapshot.activity.busy ? 'busy' : 'page-busy')),
      deferred && h(W.Status, null, t('已推迟 Suite 提醒和自动安装 24 小时，仍可手动更新。', 'Suite reminders and automatic installation are deferred for 24 hours. Manual updates remain available.')),
      unconfirmed && h(W.Status, { tone: 'error' }, message('operation-unconfirmed')),
      progress(),
      linksNav,
      windowsDialog, confirmDialog
    );
  }
  function InlineFooter({ name }) { return h(Panel, { name, inline: true }); }
  function NativeFooter({ subject }) {
    const snapshot = useSnapshot(), name = __stardustUpdatesDetailName(subject, snapshot?.rows || []);
    return name ? h(Panel, { name, inline: false }) : null;
  }
  function register() {
    if (!alive) return;
    if (!registered) {
      registered = true; pool.clients.add(client);
      ctx.slots.inject('plugins.detail.section', () => ctx.slots.register({ name: 'plugins.detail.section', id: 'stardustlc.plugin-update-footer', order: 1000 }, NativeFooter));
      notify();
    }
  }
  async function poll() {
    if (inPoll || !alive || !shared.refs.size) return;
    inPoll = true;
    try { await refresh(); register(); await heartbeat(); }
    catch { /* Owner-only controls stay absent for guests and unsupported hosts. */ }
    finally { inPoll = false; }
  }
  const timer = setInterval(() => { void poll(); }, 15000), first = setTimeout(() => { void poll(); }, 100);
  const client = { t, Footer: InlineFooter, NativeFooter, Button: W.Button, open(name) { const footer = [...document.querySelectorAll('[data-plugin-update-footer]')].find(node => node.getAttribute('data-plugin-update-footer') === name); if (!footer) return false; footer.scrollIntoView({ block: 'end', behavior: 'smooth' }); return true; }, has: name => registered && !!originalRow(name), row: rowFor, dispose() {
    close(); alive = false; clearTimeout(first); clearInterval(timer); pool.clients.delete(client);
    pool.listeners.delete(guardChanged); listeners.clear();
    for (const event of ['pointerdown', 'keydown', 'input']) document.removeEventListener(event, interaction, true);
    window.removeEventListener('pagehide', close);
    for (const controller of requests) controller.abort();
    for (const listener of pool.viewListeners) listener();
  } };
  return client;
}


















/* LOCAL_COMPUTER_USE_SETTINGS_START */
// Bundled into the Harness client by scripts/build-settings-ui.mjs.
function createComputerUseSettings(React) {
  const h = React.createElement;
  const rows = [
    ['chrome', 'Google Chrome', 'Allow desktop control of Google Chrome', 'browser'],
    ['edge', 'Microsoft Edge', 'Allow desktop control of Microsoft Edge', 'browser'],
    ['excel', 'Microsoft Excel', 'Allow desktop control of Microsoft Excel', 'sheet'],
    ['word', 'Microsoft Word', 'Allow desktop control of Microsoft Word', 'document'],
    ['explorer', 'File Explorer / Finder and files', 'Browse folders and use the plugin’s file tools anywhere your user account can access', 'document'],
    ['other', 'Unlisted apps', 'Default for apps without an individual rule. Turn off to allow only specifically selected apps.', 'pointer'],
  ];
  const css = `.cu-settings .cu-app-image{width:40px;height:40px;object-fit:contain}.cu-settings .cu-row[data-control-disabled=true] .cu-copy,.cu-settings .cu-row[data-control-disabled=true] .cu-name,.cu-settings .cu-row[data-control-disabled=true] .cu-description{color:#969da6}.cu-settings .cu-row[data-control-disabled=true] .cu-icon{filter:grayscale(1);opacity:.5}[data-plugin-detail="dsh-computer-use-local"] div:has(>.cu-settings){display:flex;flex-direction:column}[data-plugin-detail="dsh-computer-use-local"] .cu-settings{order:-1}.cu-settings{max-width:960px;padding:32px 0 40px;color:inherit;font:inherit}.cu-settings h2{font-size:30px;font-weight:600;letter-spacing:-.7px;margin:0 0 8px}.cu-settings .cu-subtitle{color:#64748b;margin:0 0 48px;line-height:1.6}.cu-settings h3{font-size:16px;font-weight:600;margin:36px 0 18px}.cu-settings .cu-empty{padding:28px;text-align:center;color:#64748b;border-top:1px solid #d9dfe6}.cu-settings .cu-row{display:flex;align-items:center;gap:16px;min-height:92px;border-top:1px solid #d9dfe6;padding:16px 0}.cu-settings .cu-copy{flex:1;min-width:0}.cu-settings .cu-name{font-weight:600;font-size:15px}.cu-settings .cu-description{color:#64748b;font-size:14px;margin-top:7px;line-height:1.5}.cu-settings .cu-icon{width:44px;height:44px;flex:0 0 44px;border-radius:11px;display:grid;place-items:center;background:#eaf3ff;color:#176bd1}.cu-settings .cu-icon[data-kind=excel]{color:#147d4b;background:#e9f7ef}.cu-settings .cu-icon[data-kind=word]{color:#1763bc}.cu-settings .cu-toggle{width:40px;height:24px;flex-shrink:0;border:0;border-radius:20px;padding:3px;background:#9aa3af;cursor:pointer}.cu-settings .cu-toggle[aria-checked=true]{background:#111827}.cu-settings .cu-toggle span{display:block;width:18px;height:18px;border-radius:50%;background:white;box-shadow:0 1px 3px #0003;transform:translateX(0);transition:transform .15s}.cu-settings .cu-toggle[aria-checked=true] span{transform:translateX(16px)}.cu-settings button:focus-visible{outline:3px solid #5ba6ff;outline-offset:4px}.cu-settings button:disabled{opacity:.5;cursor:wait}.cu-settings .cu-action{border:0;border-radius:12px;background:#f1f3f5;color:inherit;padding:9px 14px;cursor:pointer}.cu-settings .cu-error{color:#b91c1c;line-height:1.5}.cu-settings .cu-note{font-size:13px;line-height:1.7;color:#64748b;margin-top:22px}.cu-settings .cu-status{font-size:13px;color:#147d4b;min-height:20px}.cu-settings .cu-grant-image{width:40px;height:40px;object-fit:contain}.cu-settings .cu-toolbar{display:flex;justify-content:space-between;gap:16px;align-items:start}.cu-settings .cu-integrations{margin-top:20px;padding:16px;background:color-mix(in srgb,currentColor 4%,transparent);border-radius:12px}@media(prefers-color-scheme:dark){.cu-settings .cu-description,.cu-settings .cu-subtitle,.cu-settings .cu-empty,.cu-settings .cu-note{color:#a7b3c6}.cu-settings .cu-row,.cu-settings .cu-empty{border-color:#3c4553}.cu-settings .cu-action{background:#333d4a}.cu-settings .cu-error{color:#fca5a5}}`;
  async function api(action, fields = {}, signal) {
    const response = await fetch(new URL('api/deepseek-computer-use/workbench', document.baseURI), {
      method: 'POST', credentials: 'same-origin', signal,
      headers: { 'content-type': 'application/json', 'x-deepseek-computer-use': '1' },
      body: JSON.stringify({ action, ...fields }),
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error || 'Computer-use settings are unavailable');
    return result.value;
  }
  function Icon({ type }) {
    const attrs = { viewBox: '0 0 24 24', width: 28, height: 28, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
    if (type === 'browser') return h('svg', attrs, h('circle', { cx: 12, cy: 12, r: 9 }), h('circle', { cx: 12, cy: 12, r: 3.3 }), h('path', { d: 'M12 3 7 10m13-2h-8m-2 13 4-8' }));
    if (type === 'sheet') return h('svg', attrs, h('rect', { x: 4, y: 3, width: 16, height: 18, rx: 2 }), h('path', { d: 'M9 8h8M9 12h8M9 16h8M8 6v12m5-12v12' }));
    if (type === 'document') return h('svg', attrs, h('path', { d: 'M5 3h10l4 4v14H5ZM15 3v5h4M8 12h8m-8 4h8' }));
    return h('svg', attrs, h('path', { d: 'M6 3v16l4-4 4 7 3-2-4-7h7Z' }));
  }
  function SettingsPanel() {
    const [state, setState] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState('');
    const [status, setStatus] = React.useState('');
    const [pairing, setPairing] = React.useState(null);
    const [catalog, setCatalog] = React.useState([]);
    const [appId, setAppId] = React.useState('');
    const [localSetup,setLocalSetup]=React.useState({});
    const [activeLocal,setActiveLocal]=React.useState(null);
    React.useEffect(() => {
      const controller = new AbortController();
      api('settings', {}, controller.signal).then(setState).catch(e => { if (!controller.signal.aborted) setError(e.message); });
      return () => controller.abort();
    }, []);
    React.useEffect(()=>{
      const controller=new AbortController();
      const timer=setInterval(()=>api('browserSetupStatus',{},controller.signal).then(browserSetup=>setState(old=>old?{...old,browserSetup}:old)).catch(()=>{}),3000);
      return ()=>{clearInterval(timer);controller.abort();};
    },[]);
    async function setupBrowser(kind,local=false){
      if(local)setActiveLocal(kind);
      setBusy(true);setError('');setStatus('Preparing browser connection…');
      try{const result=await api(local?'setupBrowserLocal':'setupBrowser',{kind});if(local)setLocalSetup(old=>({...old,[kind]:result}));setStatus(result.next);setState(await api('settings'));}
      catch(e){setError(e.message);setStatus('');}finally{setBusy(false);}
    }
    async function openLocalBrowser(kind){
      setBusy(true);setError('');
      try{await api('openBrowserExtensions',{kind});setStatus('Extensions page opened. Choose Load unpacked and select the folder shown in this dialog.');}
      catch(e){setError(e.message);}finally{setBusy(false);}
    }
    async function checkLocalConnection(){
      setBusy(true);setError('');
      try{const browserSetup=await api('browserSetupStatus');setState(old=>({...old,browserSetup}));setStatus(browserSetup[activeLocal]?.localConnected?'Local extension connected.':'Not connected yet. Load the local extension in the browser, then check again.');}
      catch(e){setError(e.message);}finally{setBusy(false);}
    }
    async function update(action, fields, message) {
      setBusy(true); setError(''); setStatus('');
      try { await api(action, fields); setState(await api('settings')); setStatus(message); }
      catch (e) { setError(e.message); }
      finally { setBusy(false); }
    }
    async function connect() {
      setBusy(true); setError('');
      try { setPairing(await api('integrationSetup')); setState(await api('settings')); }
      catch(e) { setError(e.message); }
      finally { setBusy(false); }
    }
    async function discover() {
      setBusy(true);setError('');
      try {setCatalog(await api('listControlApps'));setStatus('Open apps loaded. Add a closed app by its executable path or app ID.');}
      catch(e){setError(e.message);}finally{setBusy(false);}
    }
    return h('section', { className: 'cu-settings', 'aria-label': 'Computer use settings' },
      h('style', null, css),
      h('div', { className: 'cu-toolbar' }, h('div', null, h('h2', null, 'Computer use'), h('p', { className: 'cu-subtitle' }, 'Manage how DeepSeek uses applications on your computer')),
        h('button', { className: 'cu-action', disabled: busy, onClick: () => update('settings', {}, 'Settings refreshed') }, 'Refresh')),
      error && h('p', { className: 'cu-error', role: 'alert' }, error),
      h('div', { className: 'cu-status', role: 'status' }, status),
      activeLocal&&h('div',{role:'dialog','aria-modal':true,'aria-label':'Local browser extension setup',style:{position:'fixed',inset:0,zIndex:10000,background:'#0006',display:'grid',placeItems:'center',padding:24}},
        h('section',{style:{background:'Canvas',color:'CanvasText',borderRadius:16,padding:28,maxWidth:660,width:'100%',boxSizing:'border-box',maxHeight:'90vh',overflowY:'auto',boxShadow:'0 12px 60px #0004'}},
          h('h2',null,(activeLocal==='chrome'?'Chrome':'Edge')+' local extension setup'),
          error&&h('p',{className:'cu-error',role:'alert'},error),
          h('p',{role:'status'},state?.browserSetup?.[activeLocal]?.localConnected?'Connected — the local extension is ready.':localSetup[activeLocal]?'Prepared, not installed yet. Finish these browser steps once.':busy?'Preparing the local package and automatic connection…':'Setup could not be prepared. Close this dialog and try again.'),
          localSetup[activeLocal]&&h(React.Fragment,null,
            h('ol',null,h('li',null,'Copy the folder below.'),h('li',null,'Open the browser’s Extensions page using the button below.'),h('li',null,'If needed, enable Developer mode. Click Load unpacked, paste the folder path into the folder picker, and select it. Use Reload if this local copy is already installed.'),h('li',null,'Approve any browser permission prompt. The extension connects automatically; no pairing key is needed.')),
            h('input',{readOnly:true,value:localSetup[activeLocal].extensionDirectory,'aria-label':'Local extension folder',onFocus:e=>e.target.select(),style:{width:'100%',boxSizing:'border-box',padding:10}}),
            h('div',{style:{display:'flex',gap:8,flexWrap:'wrap',marginTop:12}},
              h('button',{className:'cu-action',onClick:async()=>{try{await navigator.clipboard.writeText(localSetup[activeLocal].extensionDirectory);setStatus('Local folder copied.');}catch{setError('Select the folder field and press Ctrl+C.');}}},'Copy folder'),
              h('button',{className:'cu-action',disabled:busy,onClick:()=>openLocalBrowser(activeLocal)},'Open '+(activeLocal==='chrome'?'Chrome':'Edge')+' extensions'),
              h('button',{className:'cu-action',disabled:busy,onClick:checkLocalConnection},'Check connection')),
            h('p',{className:'cu-note'},'If you loaded an older copy, disable it manually to avoid duplicates. If automatic connection fails, open the new extension and choose Connect automatically.')),
          status&&h('p',{role:'status'},status),
          h('button',{className:'cu-action',onClick:()=>setActiveLocal(null)},'Close setup'))),
      !state ? h('p', null, error ? 'Settings could not be loaded.' : 'Loading settings…') : h(React.Fragment, null,
        h('div', { role:'radiogroup','aria-label':'Computer access mode' },
        h('div', { className: 'cu-row' },
          h('span', { className:'cu-icon' }, h(Icon,{type:'pointer'})),
          h('div', {className:'cu-copy'}, h('div',{className:'cu-name'},'Allow Full Use Of Computer'),
            h('div',{className:'cu-description'},'Access apps, folders, and files across your computer using your user account. Overrides per-app choices. Escape, password handoffs, and sensitive-action safeguards stay active.')),
          h('button',{type:'button',role:'radio',className:'cu-toggle','aria-label':'Allow Full Use Of Computer','aria-checked':state.mode==='full',disabled:busy,
            onClick:()=>update('setMode',{mode:'full'},'Allow Full Use Of Computer selected')},h('span'))),
        h('div',{className:'cu-row'},h('span',{className:'cu-icon'},h(Icon,{type:'document'})),
          h('div',{className:'cu-copy'},h('div',{className:'cu-name'},'Control Per App'),h('div',{className:'cu-description'},'App switch on authorizes control; off blocks it. Disable Unlisted apps to allow only your selected applications. Sensitive actions still require confirmation.')),
          h('button',{type:'button',role:'radio',className:'cu-toggle','aria-label':'Control Per App','aria-checked':state.mode==='perApp',disabled:busy,onClick:()=>update('setMode',{mode:'perApp'},'Control Per App selected')},h('span')))),
        h('p',{className:'cu-note'},'These modes govern this plugin’s desktop, connected-app, and file tools. They do not grant administrator rights or change DSH’s independent shell/file-tool permissions.'),
        h('h3', null, 'Apps in Control Per App'),
        state.mode==='full'&&h('p',{className:'cu-note'},'Full mode is active. Per-app choices are saved below and apply when you select Control Per App.'),
        ...rows.map(([key, title, description, icon]) => h('div', { className: 'cu-row', key, 'data-control-disabled':state.mode==='full' },
          h('span', { className: 'cu-icon', 'data-kind': key }, state.appIcons?.[key]?h('img',{className:'cu-app-image',src:state.appIcons[key],alt:''}):h(Icon, { type: icon })),
          h('div', { className: 'cu-copy' }, h('div', { className: 'cu-name' }, title), h('div', { className: 'cu-description' }, description),
            ['chrome','edge','excel','word'].includes(key) && h('div',{className:'cu-description'},(state.integrations.connections??[]).filter(c=>c.kind===key).map(c=>'Connected: '+c.label).join(' · ') || (key==='excel'||key==='word'?'Office add-in not connected':'Browser extension not connected'))),
          h('button', { type: 'button', role: 'switch', className: 'cu-toggle', 'aria-label': title + ' computer control', 'aria-checked': state.mode==='full'||state.controls[key], disabled: busy||state.mode==='full',
            onClick: () => update('setControl', { group: key, enabled: !state.controls[key] }, title + ' control ' + (state.controls[key] ? 'disabled' : 'enabled')) }, h('span')))),
        ...Object.values(Object.fromEntries([...(state.appChoices??[]),...catalog].map(app=>[app.id,app]))).map(app=>h('div',{className:'cu-row',key:app.id,'data-control-disabled':state.mode==='full'},
          h('span',{className:'cu-icon'},(app.icon||state.appIcons?.[app.id])?h('img',{className:'cu-app-image',src:app.icon||state.appIcons[app.id],alt:''}):h(Icon,{type:'pointer'})),h('div',{className:'cu-copy'},h('div',{className:'cu-name'},app.name),h('div',{className:'cu-description',style:{overflowWrap:'anywhere'}},app.id)),
          h('button',{type:'button',role:'switch',className:'cu-toggle','aria-label':app.name+' computer control','aria-checked':state.mode==='full'||(state.appRules?.[app.id]??state.controls.other),disabled:busy||state.mode==='full',onClick:()=>update('setAppControl',{id:app.id,enabled:!(state.appRules?.[app.id]??state.controls.other)},'App control updated')},h('span')))),
        h('button',{className:'cu-action',disabled:busy||state.mode==='full',onClick:discover},'Find open apps'),
        h('div',{className:'cu-row'},h('div',{className:'cu-copy'},h('label',null,'Add another app',h('input',{value:appId,onChange:e=>setAppId(e.target.value),placeholder:'Full executable path or app ID','aria-label':'App executable path or app ID',disabled:busy||state.mode==='full',style:{display:'block',width:'100%',boxSizing:'border-box',padding:10,marginTop:8}}))),h('button',{className:'cu-action',disabled:busy||state.mode==='full'||!appId.trim(),onClick:()=>update('setAppControl',{id:appId.trim(),enabled:true},'Application added')},'Allow app')),
        h('div',{className:'cu-integrations'},h('h3',null,'Browser and Office connections'),
          h('p',{className:'cu-note'},'Set up each browser profile once. Approve the extension in your browser; connection is automatic afterwards. No pairing key is needed.'),
          ...['chrome','edge'].map(kind=>{
            const browser=state.browserSetup?.[kind];const name=kind==='chrome'?'Chrome':'Edge';
            return h('div',{className:'cu-row',key:'setup-'+kind},
              h('span',{className:'cu-icon'},state.appIcons?.[kind]?h('img',{className:'cu-grant-image',src:state.appIcons[kind],alt:''}):h(Icon,{type:'browser'})),
              h('div',{className:'cu-copy'},h('div',{className:'cu-name'},name+' extension'),h('div',{className:'cu-description',role:'status'},browser?.connected?'Connected'+(!browser.published?' · Store setup becomes available after publication.':''):!browser?.published?'Store listing is not published yet.':!browser.installed?name+' is not installed.':'Ready to set up. Browser approval is required once.'),
                localSetup[kind]&&h('div',null,h('p',{className:'cu-note'},localSetup[kind].next),h('code',{style:{display:'block',overflowWrap:'anywhere'}},localSetup[kind].extensionDirectory),h('button',{className:'cu-action',onClick:async()=>{try{await navigator.clipboard.writeText(localSetup[kind].extensionDirectory);setStatus('Local extension folder copied');}catch{setError('Select and copy the folder path manually.');}}},'Copy local folder'),h('p',{className:'cu-note'},'Use this browser-specific local copy. If you previously loaded another copy, disable it manually to avoid duplicate connections.'))),
              h('div',{style:{display:'flex',flexDirection:'column',gap:8}},
                h('button',{className:'cu-action',disabled:busy||!browser?.published||!browser?.installed,onClick:()=>setupBrowser(kind)},'Set up '+name),
                h('button',{className:'cu-action',disabled:busy||!browser?.installed,onClick:()=>setupBrowser(kind,true)},'Set up '+name+' (local install)')));
          }),
          h('details',null,h('summary',null,'Office and manual setup'),
          h('p',{className:'cu-note'},'Office task panes and development extensions can still use manual pairing.'),
          h('button',{className:'cu-action',disabled:busy,onClick:connect},'Show manual pairing'),
          pairing && h('div',null,
            h('p',{className:'cu-note'},'Pairing key — paste into your extension or Office task pane. Keep it private.'),
            h('input',{type:'password',readOnly:true,value:pairing.token,'aria-label':'Integration pairing key',style:{width:'100%',boxSizing:'border-box',padding:10}}),
            h('button',{className:'cu-action',onClick:async()=>{try{await navigator.clipboard.writeText(pairing.token);setStatus('Pairing key copied');}catch{setError('Select the pairing key field and copy it manually.');}}},'Copy pairing key'),
            h('p',{className:'cu-note'},'Chrome: chrome://extensions · Edge: edge://extensions → Developer mode → Load unpacked. Choose: '+pairing.extensionDirectory),
            h('p',{className:'cu-note'},'Label the connection with the browser profile name, then paste the pairing key and Connect.'),
            h('p',{className:'cu-note'},pairing.officeHttpsReady?'Office HTTPS is ready at '+pairing.officeUrl+'. Sideload excel-manifest.xml or word-manifest.xml from integrations/office, then connect the task pane.':'Office setup needs a trusted localhost development certificate. Follow integrations/README.md in the plugin folder, then restart DSH.')))),
        !state.persistenceAvailable && h('p', { className: 'cu-note' }, 'These control preferences are available for this session only.')));
  }
  return function PluginSettingsSection({ subject }) {
    if (!subject || subject.pkg?.name !== 'dsh-computer-use-local') return null;
    return h(SettingsPanel);
  };
}

/* LOCAL_COMPUTER_USE_SETTINGS_END */
/* STARDUSTLC_UPDATE_CLIENT_BODY_START */
window.__ModuleLoader__.load(__stardustUpdatesWrap({
  id: 'deepseek-computer-use',
  factory(require) {
    const React = require('react');
    const primitives = require('@deepseek-ai/dsh-client-ui-primitives');
    const clsx = (() => {
      const module = { exports: {} };
      function r(e){var o,t,f="";if("string"==typeof e||"number"==typeof e)f+=e;else if("object"==typeof e)if(Array.isArray(e)){var n=e.length;for(o=0;o<n;o++)e[o]&&(t=r(e[o]))&&(f&&(f+=" "),f+=t)}else for(t in e)e[t]&&(f&&(f+=" "),f+=t);return f}function e(){for(var e,o,t=0,f="",n=arguments.length;t<n;t++)(e=arguments[t])&&(o=r(e))&&(f&&(f+=" "),f+=o);return f}module.exports=e,module.exports.clsx=e;
      return module.exports;
    })();
    /* The build injects the CSS module, clsx, and Harness client primitives. */
function createConsoleWorkbench(React, primitives, clsx, css, stylesheet, release) {
  const { createElement: h, useState, useEffect, useRef, useMemo, useCallback, useId } = React;
  const { Button, Input, Switch, MenuSurface } = primitives;
  const W = { Page: ({ children, ...props }) => h('section', props, children) };
  const skinKey = 'dsh-suite-ui-style';
  const skinEvent = 'dsh-suite-ui-style-change';
  const skins = [
    ['dsh-native', 'DSH 原生', 'DSH Native'], ['mac-island', 'Arc 浮岛', 'Arc Islands'],
    ['raycast', 'Raycast 聚光', 'Raycast'], ['bento', 'Bento 矩阵', 'Bento'],
  ];
  const gateNames = ['Hard Deny', 'Reachability', 'App Consent', 'Action Approval', 'Redact', 'Foreground Proof', 'Snapshot TTL'];
  const chineseGates = ['硬拒绝', '可达性', '应用授权', '敏感动作审批', '隐私遮罩', '前台焦点证明', '快照 TTL'];
  const neutralApps = { savedGrants: [], sessionGrants: [], refusedApplications: [], redactedApplications: [] };
  const noElements = [];
  const read = (key, fallback) => {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* privacy mode */ } };
  const readSkin = () => {
    const value = read(skinKey, 'dsh-native');
    return skins.some(([id]) => id === value) ? value : 'dsh-native';
  };
  const dimension = (side, fallback) => Math.min(440, Math.max(200, Number(read('deepseek-computer-use:' + side, fallback)) || fallback));
  const endpoint = () => new URL('api/deepseek-computer-use/workbench', document.baseURI);

  async function api(action, fields = {}, signal) {
    const response = await fetch(endpoint(), {
      method: 'POST', credentials: 'same-origin', signal,
      headers: { 'content-type': 'application/json', 'x-deepseek-computer-use': '1' },
      body: JSON.stringify({ action, ...fields }),
    });
    if (action === 'image' && response.ok) return response.blob();
    if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Workbench service unavailable (HTTP ' + response.status + ')');
    const result = await response.json();
    if (!result.ok) throw new Error(result.error ?? result.code);
    return result.value;
  }

  function useSkin() {
    const [skin, setSkin] = useState(readSkin);
    useEffect(() => {
      const update = event => {
        if (event.type === 'storage' && event.key && event.key !== skinKey) return;
        const value = event.detail?.style;
        setSkin(skins.some(([id]) => id === value) ? value : readSkin());
      };
      window.addEventListener('storage', update);
      window.addEventListener(skinEvent, update);
      window.addEventListener(skinKey, update);
      return () => {
        window.removeEventListener('storage', update);
        window.removeEventListener(skinEvent, update);
        window.removeEventListener(skinKey, update);
      };
    }, []);
    return [skin, value => {
      write(skinKey, value);
      setSkin(value);
      window.dispatchEvent(new CustomEvent(skinEvent, { detail: { style: value } }));
    }];
  }

  function useShot(snapshotId, shotId) {
    const [image, setImage] = useState(null);
    useEffect(() => {
      if (!snapshotId || !shotId) return;
      const controller = new AbortController();
      let url;
      api('image', { snapshotId, id: shotId }, controller.signal).then(blob => {
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(blob);
        setImage({ snapshotId, shotId, url });
      }).catch(() => {});
      return () => { controller.abort(); if (url) URL.revokeObjectURL(url); };
    }, [snapshotId, shotId]);
    return image && image.snapshotId === snapshotId && image.shotId === shotId ? image.url : null;
  }

  function useRefresh(windowKey) {
    const [state, setState] = useState(null);
    const [error, setError] = useState('');
    const request = useRef(null);
    const refresh = useCallback(async () => {
      request.current?.abort();
      const controller = new AbortController();
      request.current = controller;
      try {
        const next = await api('state', { windowKey }, controller.signal);
        if (!controller.signal.aborted) { setState(next); setError(''); }
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause.message);
      }
    }, [windowKey]);
    useEffect(() => {
      const system = new AbortController();
      const update = () => { if (!document.hidden) void refresh(); };
      const systemStatus = () => {
        if (!document.hidden) api('system', {}, system.signal).then(update, () => {});
      };
      void refresh();
      systemStatus();
      const interval = setInterval(update, 2200);
      const systemInterval = setInterval(systemStatus, 12000);
      return () => { clearInterval(interval); clearInterval(systemInterval); request.current?.abort(); system.abort(); };
    }, [refresh]);
    return { state, error, refresh };
  }

  function Tabs({ items, selected, onSelect, label }) {
    return h('div', { className: css.tabs, role: 'group', 'aria-label': label },
      ...items.map(([id, text]) => h(Button, { key: id, size: 'sm', 'aria-pressed': selected === id, onClick: () => onSelect(id) }, text)));
  }

  function Stat({ tone = 'neutral', children }) {
    return h('span', { className: css.stat, 'data-tone': tone }, h('i', { 'aria-hidden': true }), children);
  }

  const pointSpotlight = event => {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--spot-x', event.clientX - rect.left + 'px');
    card.style.setProperty('--spot-y', event.clientY - rect.top + 'px');
  };

  function Permissions({ apps, icons, compact, onFold, onAction, onSelectApp, appId, busy, t }) {
    const [tab, setTab] = useState('all');
    const [query, setQuery] = useState('');
    const grants = [...apps.savedGrants, ...apps.sessionGrants];
    const all = tab === 'all' ? [...grants, ...apps.refusedApplications] : tab === 'grants' ? grants : tab === 'refused' ? apps.refusedApplications
      : apps.redactedApplications.map(id => [...grants, ...apps.refusedApplications].find(row => row.id === id) ?? { id, displayName: id });
    const search = query.trim().toLowerCase();
    const rows = all.filter(row => [row.displayName, row.id, row.executablePath].some(field => field?.toLowerCase().includes(search)));
    return h('aside', { className: clsx(css.pane, css.rail), 'data-folded': compact },
      h('header', { className: css.paneHeader }, h('h2', null, t('应用授权与脱敏矩阵', 'App access and redaction'), h('code', null, 'ctx.cuaAccess')),
        h(Button, { size: 'sm', onClick: onFold, 'aria-expanded': !compact }, compact ? t('展开', 'Expand') : t('收起', 'Collapse'))),
      !compact && h(React.Fragment, null,
        h(Tabs, { items: [
          ['all', t('全部', 'All') + ' ' + (grants.length + apps.refusedApplications.length)],
          ['grants', t('已授权', 'Granted') + ' ' + grants.length], ['refused', t('已拒绝', 'Refused') + ' ' + apps.refusedApplications.length],
          ['redact', t('隐私遮罩', 'Redaction') + ' ' + apps.redactedApplications.length],
        ], selected: tab, onSelect: setTab, label: t('授权类型', 'Permission category') }),
        h('div', { className: css.filters }, h(Input, { type: 'search', value: query, onChange: e => setQuery(e.target.value),
          'aria-label': t('搜索应用', 'Search apps'), placeholder: t('应用名或可执行文件路径', 'App name or executable path') })),
        h('div', { className: css.scroll },
          ...rows.map(row => {
            const icon = icons[row.executablePath];
            const refused = row.decision === 'refused';
            const decision = row.decision === 'always' ? t('始终允许', 'Always allow')
              : row.decision === 'session' ? t('本会话', 'This session') : refused ? t('已拒绝', 'Refused') : null;
            return h('article', { className: clsx(css.appRow, css.spotlight), key: row.id, onPointerMove: pointSpotlight,
              'data-selected': appId === row.id, 'data-decision': row.decision,
              title: t('后台 UIA 操作可读取控件。系统指针操作需要证明目标窗口在前台。', 'Background UIA can read controls. Pointer input requires the target in the foreground.') },
              h('div', { className: css.appIdentity }, h('div', { className: css.icon },
                icon ? h('img', { src: icon, alt: '', width: 36, height: 36 }) : Array.from(row.displayName || row.id)[0]?.toUpperCase()),
              h('div', { className: css.appText },
                h('strong', null, row.displayName || row.id, decision && h('span', { className: css.label }, decision)),
                h('small', { title: row.id }, row.aumid ?? row.id),
                Number.isInteger(row.generation) && h('code', null, 'revocationGen: #' + row.generation))),
              tab !== 'redact' && h('div', { className: css.rowActions },
                h(Button, { size: 'sm', variant: 'outline', disabled: busy, onClick: () => onSelectApp(row.id) }, t('选窗', 'Window')),
                !apps.redactedApplications.includes(row.id) && h(Button, { size: 'sm', disabled: busy, onClick: () => onAction('redact', { id: row.id }) },
                  t('脱敏', 'Redact')),
                h(Button, { size: 'sm', disabled: busy, onClick: () => onAction(refused ? 'retry' : 'revoke', { id: row.id }) },
                  refused ? t('允许再次询问', 'Allow asking again') : t('撤销', 'Revoke'))));
          }),
          rows.length === 0 && h('p', { className: css.empty }, search ? t('没有符合条件的应用', 'No matching apps') : t('此列表暂无应用', 'No apps in this list')))));
  }

  function Splitter({ side, value, update, t }) {
    const drag = useRef(null);
    const label = side === 'left' ? t('调整授权栏宽度', 'Resize permissions panel') : t('调整检查器宽度', 'Resize inspector');
    return h('div', { className: css.resize, 'data-side': side, role: 'separator', tabIndex: 0, 'aria-label': label,
      'aria-orientation': 'vertical', 'aria-valuemin': 200, 'aria-valuemax': 440, 'aria-valuenow': value,
      onPointerDown(event) {
        drag.current = { x: event.clientX, value };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove(event) {
        if (drag.current) update(drag.current.value + (event.clientX - drag.current.x) * (side === 'left' ? 1 : -1));
      },
      onLostPointerCapture() { drag.current = null; },
      onKeyDown(event) {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        update(value + (event.key === 'ArrowRight' ? 12 : -12) * (side === 'left' ? 1 : -1));
      },
    });
  }

  function Screenshot({ view, windows, selectWindow, focus, onFocus, onSelect, details, onAction, busy, cursorSuppressed, t }) {
    const [boxes, setBoxes] = useState(true);
    const [relative, setRelative] = useState(false);
    const [shotIndex, setShotIndex] = useState(0);
    const [crop, setCrop] = useState(false);
    const [region, setRegion] = useState({ x: 0, y: 0, width: 320, height: 240 });
    const shot = view?.screenshots?.[shotIndex] ?? view?.screenshots?.[0];
    const url = useShot(view?.id, shot?.id);
    const coords = useRef(null);
    const sx = shot?.scaleX || 1, sy = shot?.scaleY || 1;
    const overlays = useMemo(() => {
      if (!shot || !boxes) return [];
      return (view?.accessibility?.elements ?? noElements).filter(element => element.width > 0 && element.height > 0
        && (element.valueWritable || element.actions?.length || ['Edit', 'Button', 'MenuItem', 'ComboBox', 'Document'].includes(element.role))).flatMap(element => {
        const x = (element.x - shot.originX) / sx;
        const y = (element.y - shot.originY) / sy;
        const w = element.width / sx, height = element.height / sy;
        if (x >= shot.width || y >= shot.height || x + w <= 0 || y + height <= 0) return [];
        return [{ id: element.index, x, y, w, height }];
      });
    }, [view?.accessibility, shot, boxes, sx, sy]);
    const onPointerMove = event => {
      if (!coords.current || !shot) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const x = Math.floor((event.clientX - rect.left) / rect.width * shot.width);
      const y = Math.floor((event.clientY - rect.top) / rect.height * shot.height);
      if (relative) {
        const client = view.clientBounds ?? view.bounds;
        const unit = value => Math.min(999, Math.max(0, Math.round(value * 1000)));
        coords.current.textContent = client
          ? unit((x * sx + shot.originX - client.x) / client.width) + ', ' + unit((y * sy + shot.originY - client.y) / client.height)
          : '—';
      } else coords.current.textContent = x + ', ' + y + ' px';
    };
    const point = view?.point && shot ? [(view.point[0] - shot.originX) / sx, (view.point[1] - shot.originY) / sy] : null;
    return h('section', { className: clsx(css.pane, css.stage) },
      h('header', { className: clsx(css.paneHeader, css.observation) },
        h('label', { className: css.windowSelect }, t('观测窗口', 'Window'),
          h('select', { value: view?.windowKey ?? '', 'aria-label': t('观测窗口', 'Window to observe'),
            onChange: event => { selectWindow(event.target.value); setShotIndex(0); setCrop(false); } },
          windows.length === 0 && h('option', { value: '' }, t('暂无窗口快照', 'No window observations')),
          ...windows.map(window => h('option', { key: window.windowKey, value: window.windowKey }, window.title)))),
        h(Button, { size: 'sm', variant: 'outline', disabled: busy || !view?.active,
          onClick: () => onAction('observe', { snapshotId: view.id, ...details }) }, t('重新观测', 'Observe again'))),
      h('div', { className: css.stageToolbar },
        h(Button, { size: 'sm', variant: 'outline', 'aria-pressed': relative, onClick: () => { setRelative(!relative); if (coords.current) coords.current.textContent = '—'; } },
          relative ? t('坐标 · 千分比 0–999', 'Coordinates · 0–999') : t('坐标 · 截图像素', 'Coordinates · Pixels')),
        h(Button, { size: 'sm', variant: 'outline', 'aria-pressed': crop, disabled: !view?.active || view.redacted,
          onClick: () => {
            if (!crop && view.bounds) setRegion({ x: 0, y: 0, width: Math.min(320, view.bounds.width), height: Math.min(240, view.bounds.height) });
            setCrop(!crop);
          } }, t('区域裁剪', 'Crop region')),
        h(Button, { size: 'sm', variant: 'outline', 'aria-pressed': boxes, onClick: () => setBoxes(!boxes) }, t('控件框', 'Element boxes'))),
      crop && view?.active && h('form', { className: css.cropForm, onSubmit: event => {
        event.preventDefault();
        void onAction('observe', { snapshotId: view.id, ...details, region });
      } }, ...[['x', 'X'], ['y', 'Y'], ['width', t('宽', 'Width')], ['height', t('高', 'Height')]].map(([key, label]) =>
        h('label', { key }, label, h(Input, { type: 'number', required: true, value: region[key], min: key.length === 1 ? 0 : 1,
          onChange: event => setRegion({ ...region, [key]: Number(event.target.value) }) }))),
      h(Button, { size: 'sm', variant: 'primary', type: 'submit', disabled: busy }, t('截取区域', 'Capture crop'))),
      h('div', { className: css.viewport, onPointerMove: pointSpotlight },
        h('div', { className: css.displayFrame, 'data-image': Boolean(url), 'data-active': cursorSuppressed },
        view?.redacted ? h('div', { className: css.stageEmpty }, h('b', null, t('已遮罩截图', 'Screenshot redacted')),
          h('span', null, t('此应用的截图受隐私策略保护。', 'The app has screenshot redaction enabled.')))
          : !shot ? h('div', { className: css.stageEmpty },
            h('svg', { viewBox: '0 0 24 24', width: 38, height: 38, fill: 'none', stroke: 'currentColor', strokeWidth: 1.25, 'aria-hidden': true },
              h('rect', { x: 2, y: 4, width: 20, height: 14, rx: 2 }), h('path', { d: 'M8 22h8m-4-4v4' })),
            h('b', null, t('等待窗口截图', 'Waiting for a window screenshot')),
            h('span', null, t('在会话中调用 get_window_state，工作台会显示观测结果。', 'Call get_window_state in a session to see its observation here.')))
          : !url ? h('div', { className: css.stageEmpty, role: 'status' }, t('读取窗口截图…', 'Loading window screenshot…'))
          : h('div', { className: css.shot, style: { '--shot-width': shot.width + 'px', '--shot-ratio': shot.width / shot.height },
            onPointerMove, onPointerLeave: () => { if (coords.current) coords.current.textContent = '—'; } },
            h('img', { src: url, alt: view.title || t('当前窗口截图', 'Current window screenshot'), width: shot.width, height: shot.height, draggable: false }),
            h('svg', { className: css.boxes, viewBox: '0 0 ' + shot.width + ' ' + shot.height, 'aria-hidden': true },
              ...overlays.map(item => h('g', { key: item.id, className: css.box, 'data-highlight': focus === item.id,
                onPointerEnter: () => onFocus(item.id), onPointerLeave: () => onFocus(null), onClick: () => onSelect(item.id) },
              h('rect', { x: item.x, y: item.y, width: item.w, height: item.height, rx: 3, vectorEffect: 'non-scaling-stroke' }),
              h('text', { x: item.x + 4, y: Math.max(13, item.y + 12) }, '[' + item.id + ']'))),
              point && h('path', { className: css.crosshair, vectorEffect: 'non-scaling-stroke',
                d: 'M' + (point[0] - 10) + ' ' + point[1] + 'h20 M' + point[0] + ' ' + (point[1] - 10) + 'v20' }))))),
      h('div', { className: css.stageFooter },
        h('span', null, shot ? shot.width + ' × ' + shot.height : t('截图', 'Screenshot')),
        view?.dpiScale && h('code', null, Math.round(view.dpiScale * 100) + '% DPI'),
        view?.screenshots?.length > 1 && h('select', { value: Math.min(shotIndex, view.screenshots.length - 1),
          'aria-label': t('截图图层', 'Screenshot layer'), onChange: e => setShotIndex(Number(e.target.value)) },
        ...view.screenshots.map((item, index) => h('option', { key: item.id, value: index },
          index === 0 ? t('主窗口', 'Main window') : t('图层 ', 'Layer ') + index))),
        h('output', { ref: coords }, '—')),
      ...(view?.notices ?? []).map(notice => h('p', { key: notice, className: css.notice }, notice)));
  }

  function Audit({ entries, t }) {
    const timing = entries.find(entry => entry.timing)?.timing?.stages;
    const phases = timing && [
      [t('校验', 'Geometry'), timing.geometryCheckMs], [timing.backend || t('抓屏', 'Capture'), timing.captureMs],
      ['PNG', timing.encodePngMs], [t('附件', 'Attachment'), timing.attachmentAdmitMs],
    ];
    const hints = {
      WINDOW_CHANGED: t('窗口尺寸或 DPI 改变后，请重新观测。', 'Observe again after a window resize or DPI change.'),
      MODEL_DOES_NOT_SUPPORT_IMAGES: t('关闭 include_screenshot 并打开 include_text。', 'Turn off include_screenshot and turn on include_text.'),
      APP_ACCESS_REVOKED: t('重新选择应用以发起授权。', 'Select the app again to request access.'),
      fresh_observation_required: t('重新获取窗口状态后再操作。', 'Refresh window state before acting.'),
      screen_locked: t('解锁 Windows 桌面后继续。', 'Unlock the Windows desktop to continue.'),
    };
    return h('div', { className: css.scroll },
      phases && h('div', { className: clsx(css.timing, css.spotlight), onPointerMove: pointSpotlight },
        h('strong', null, '[cua-screenshot]'), h('div', { className: css.bar },
          ...phases.map(([label, ms]) => h('span', { key: label, style: { flexGrow: Math.max(1, ms ?? 0) } }))),
        h('div', { className: css.barLegend }, ...phases.map(([label, ms]) => h('span', { key: label }, label + ' ' + (ms ?? '—') + ' ms')))),
      entries.length === 0 && h('p', { className: css.empty }, t('暂无动作可审计', 'No actions to audit')),
      ...entries.map(entry => h('article', { className: css.auditRow, key: entry.id },
        h('div', { className: css.auditTitle }, h('code', null, entry.name), h('time', null, new Date(entry.at).toLocaleTimeString())),
        entry.code && h('code', { className: css.failure }, entry.code),
        entry.code && hints[entry.code] && h('small', null, hints[entry.code]),
        h('div', { className: css.auditGates }, ...entry.gates.map((gate, index) => h('span', {
          key: gate.gate, title: gate.gate + ' · ' + gate.state, 'data-state': gate.state,
        }, t(chineseGates[index], gate.gate)))))));
  }

  function Inspector({ view, entries, focus, selected, onFocus, onSelect, details, setDetails, onAction, busy, ptc, t }) {
    const [tab, setTab] = useState('tree');
    const [query, setQuery] = useState('');
    const [writable, setWritable] = useState(false);
    const [edit, setEdit] = useState(null);
    const [code, setCode] = useState(null);
    const [programOutput, setProgramOutput] = useState(null);
    __stardustUpdatesGuard(React, 'deepseek-computer-use', { dirty: code !== null, busy });
    const items = view?.accessibility?.elements ?? noElements;
    const search = query.trim().toLowerCase();
    const filtered = useMemo(() => items.filter(element => (!writable || element.valueWritable)
      && [element.name, element.role, String(element.index), element.automationId].some(value => value?.toLowerCase().includes(search))),
    [items, search, writable]);
    const chosen = items.find(item => item.index === selected);
    const selector = view?.appId ? JSON.stringify(view.appId) : '(await cua.listApps())[0].id';
    const script = code ?? "const app = await cua.getApp(" + selector + ");\nconst [window] = await app.getWindows();\nconst win = await app.getWindow(window.id);\nawait inspect((await win.getAccessibilityTree()).tree);";
    const select = element => { setTab('tree'); onSelect(element); setEdit(null); };
    useEffect(() => { if (selected !== null) setTab('tree'); }, [selected]);
    return h('aside', { className: clsx(css.pane, css.inspector) },
      h('header', { className: css.paneHeader }, h('h2', null, t('观测树 · 阶段耗时与 PTC 桥接', 'Observation, timing and PTC')),
        view?.accessibility && h('span', { className: css.label }, items.length + ' UIA')),
      h(Tabs, { label: t('检查器视图', 'Inspector view'), items: [
        ['tree', t('无障碍树 (UIA)', 'UIA tree')], ['audit', t('审计流和耗时', 'Audit and timing')], ['ptc', 'PTC (cua_run_code)'],
      ], selected: tab, onSelect: setTab }),
      tab === 'audit' ? h(Audit, { entries, t })
        : tab === 'ptc' ? h('div', { className: clsx(css.scroll, css.program) },
          h('strong', null, 'cua_run_code'), h('p', null, ptc?.persistent ? t('保留对象运行时已启用。', 'The runtime retains CUA objects.')
            : t('已配置的 Harness PTC 运行时决定是否跨调用保留对象。', 'The configured Harness PTC runtime controls object retention.')),
          h('textarea', { className: css.editor, rows: 8, value: script, onChange: event => setCode(event.target.value),
            spellCheck: false, 'aria-label': t('PTC 脚本', 'PTC script') }),
          h('div', { className: css.fieldRow },
            h(Button, { size: 'sm', variant: 'primary', disabled: !view?.active || !ptc?.available || busy, onClick: async () => {
              setProgramOutput(null);
              const output = await onAction('program', { snapshotId: view.id, code: script });
              if (output) setProgramOutput(output);
            } }, t('执行 PTC', 'Run PTC')),
            h(Button, { size: 'sm', variant: 'outline', onClick: () => navigator.clipboard?.writeText(script).catch(() => {}) }, t('复制脚本', 'Copy code')),
            code !== null && h(Button, { size: 'sm', onClick: () => setCode(null) }, t('恢复示例', 'Reset example'))),
          programOutput && h('pre', { role: 'status' }, [...(programOutput.logs ?? []), ...(programOutput.display ?? []).map(value =>
            typeof value === 'string' ? value : value.attachmentId), programOutput.result === undefined ? '' : JSON.stringify(programOutput.result, null, 2)].join('\n')))
        : h(React.Fragment, null,
          h('div', { className: css.filters },
            h(Input, { type: 'search', value: query, onChange: e => setQuery(e.target.value),
              'aria-label': t('过滤控件', 'Filter elements'), placeholder: t('搜索编号、名称或角色', 'Search index, name, or role') }),
            h('div', { className: css.fieldRow },
              h('label', null, h('input', { type: 'checkbox', checked: writable, onChange: e => setWritable(e.target.checked) }), t('仅可写', 'Writable')),
              h('label', null, h('input', { type: 'checkbox', checked: details.includeMenus, onChange: e => setDetails({ ...details, includeMenus: e.target.checked }) }), t('菜单', 'Menus')),
              h('label', null, h('input', { type: 'checkbox', checked: details.details, onChange: e => setDetails({ ...details, details: e.target.checked }) }), t('详细字段', 'Details')))),
          h('div', { className: css.scroll },
            view?.accessibility?.hasUnreadableElements && h('p', { className: css.notice }, t('部分控件无法读取。', 'Some controls could not be read.')),
            filtered.length === 0 && h('p', { className: css.empty }, items.length ? t('没有匹配的控件', 'No matching controls') : t('等待 include_text 观测', 'Waiting for an include_text observation')),
            ...filtered.map(element => h('article', { key: element.index, className: clsx(css.elementCard, css.spotlight),
              'data-highlight': focus === element.index || selected === element.index, onPointerMove: pointSpotlight,
              onPointerEnter: () => onFocus(element.index), onPointerLeave: () => onFocus(null) },
            h('button', { type: 'button', className: css.element, 'aria-pressed': selected === element.index,
              style: { '--depth': Math.min(4, element.depth ?? 0) }, onClick: () => select(element.index),
              onFocus: () => onFocus(element.index), onBlur: () => onFocus(null) },
            h('code', null, '#' + element.index), h('span', { className: css.role }, element.role),
            h('span', { className: css.elementName, title: element.name }, element.name || '—')),
            h('div', { className: css.elementDetail },
              [element.focused && 'focused', element.valueWritable && 'valueWritable', element.selected && 'selected'].filter(Boolean).map(flag =>
                h('span', { key: flag, className: css.label }, flag)),
              element.automationId && h('code', { title: t('自动化 ID', 'Automation ID') }, 'aid=' + element.automationId),
              Number.isFinite(element.x) && h('code', null, 'rect=[' + [element.x, element.y, element.width, element.height].join(', ') + ']'),
              element.actions?.length > 0 && h('code', null, element.actions.join(' · ')))))),
          chosen && h('div', { className: css.selection },
            h('div', { className: css.fieldRow },
              h(Button, { size: 'sm', onClick: () => navigator.clipboard?.writeText(String(chosen.index)).catch(() => {}) }, t('复制编号', 'Copy index')),
              chosen.actions?.includes('Invoke') && h(Button, { size: 'sm', disabled: busy || !view.active, onClick: () => onAction('invoke', { snapshotId: view.id, element: chosen.index }) }, 'Invoke'),
              chosen.valueWritable && h(Button, { size: 'sm', disabled: busy || !view.active, onClick: () => setEdit({ snapshotId: view.id, element: chosen.index, value: '' }) }, 'set_value')),
            edit?.snapshotId === view.id && edit.element === chosen.index && h('form', { className: css.fieldRow, onSubmit: event => {
              event.preventDefault(); void onAction('setValue', edit); setEdit(null);
            } }, h(Input, { value: edit.value, 'aria-label': t('新值', 'New value'), onChange: event => setEdit({ ...edit, value: event.target.value }) }),
            h(Button, { type: 'submit', size: 'sm', variant: 'primary', disabled: busy }, t('写入', 'Set'))))));
  }

  function CommandPalette({ close, onAction, dryRun, t }) {
    const dialog = useRef(null);
    const [filter, setFilter] = useState('');
    const title = useId();
    useEffect(() => { dialog.current?.showModal(); }, []);
    const commands = [
      [t('停止助手并恢复光标', 'Stop helper and restore cursor'), 'stop', {}, 'Esc'],
      [t('恢复系统光标', 'Restore system cursor'), 'restore', {}],
      [t('切换演练模式', 'Toggle dry run'), 'dryRun', { enabled: !dryRun }],
      [t('撤销会话授权', 'Revoke session grants'), 'revokeSessions', {}],
      [t('运行自检', 'Run diagnostics'), 'health', {}],
    ].filter(([label]) => label.toLowerCase().includes(filter.trim().toLowerCase()));
    return h('dialog', { ref: dialog, className: css.dialog, 'aria-labelledby': title,
      onCancel: event => { event.preventDefault(); close(); }, onClick: event => { if (event.target === dialog.current) close(); } },
      h(MenuSurface, { className: css.palette },
        h('header', { className: css.paneHeader }, h('h2', { id: title }, t('命令面板', 'Command palette')),
          h(Button, { size: 'sm', onClick: close }, t('关闭', 'Close'))),
        h('div', { className: css.filters }, h(Input, { autoFocus: true, type: 'search', value: filter,
          onChange: event => setFilter(event.target.value), 'aria-label': t('搜索命令', 'Search commands'), placeholder: t('搜索命令…', 'Search commands…') })),
        ...commands.map(([label, action, params, key]) => h(Button, { key: action, className: css.command,
          onClick: () => { close(); void onAction(action, params); } }, label, key && h('kbd', null, key))),
        commands.length === 0 && h('p', { className: css.empty }, t('没有匹配的命令', 'No matching commands'))));
  }

  return function ConsoleWorkbench({ locale, theme, watchTheme }) {
    const [lang, setLang] = useState(() => locale?.getSnapshot?.().active ?? document.documentElement.lang);
    const t = useCallback((zh, en) => String(lang).startsWith('en') ? en : zh, [lang]);
    useEffect(() => locale?.subscribe?.(() => setLang(locale.getSnapshot().active)), [locale]);
    const [hostDark, setHostDark] = useState(() => theme?.getTheme?.()?.active?.colorScheme === 'dark');
    const [paletteMode, setPaletteMode] = useState(() => read('deepseek-computer-use:theme', 'auto'));
    useEffect(() => watchTheme?.(state => setHostDark(state.active.colorScheme === 'dark')), [watchTheme]);
    const dark = paletteMode === 'dark' || (paletteMode === 'auto' && hostDark);
    const toggleTheme = () => {
      const next = dark ? 'light' : 'dark';
      setPaletteMode(next);
      write('deepseek-computer-use:theme', next);
    };
    const [windowKey, selectWindow] = useState('');
    const { state, error, refresh } = useRefresh(windowKey);
    const [skin, setSkin] = useSkin();
    const [left, setLeft] = useState(() => dimension('left', 310));
    const [right, setRight] = useState(() => dimension('right', 407));
    const [folded, setFolded] = useState(() => read('deepseek-computer-use:folded', '') === 'true');
    const [palette, setPalette] = useState(false);
    const [icons, setIcons] = useState({});
    const [busy, setBusy] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [registries, setRegistries] = useState([]);
    const [focus, setFocus] = useState(null);
    const [selected, setSelected] = useState(null);
    const [details, setDetails] = useState({ includeMenus: false, details: true });
    const apps = state?.applications ?? neutralApps;
    const view = state?.snapshot ?? null;
    const entries = state?.audit ?? [];
    const runtime = state?.runtime;
    const dryRun = state?.dryRun === true;
    const iconsKey = JSON.stringify([...apps.savedGrants, ...apps.sessionGrants, ...apps.refusedApplications].map(row => row.executablePath));
    const activeOps = useRef(new Set());

    useEffect(() => {
      if (iconsKey === '[]') { setIcons({}); return; }
      const controller = new AbortController();
      api('icons', {}, controller.signal).then(setIcons, () => {});
      return () => controller.abort();
    }, [iconsKey]);
    useEffect(() => { setFocus(null); setSelected(null); }, [view?.id]);
    useEffect(() => () => { for (const operation of activeOps.current) operation.abort(); }, []);

    const action = useCallback(async (name, params = {}) => {
      // The emergency stop is independent of an in-flight consent or control edit.
      if (activeOps.current.size && name !== 'stop') return;
      const operation = new AbortController();
      activeOps.current.add(operation);
      setBusy(true);
      setFeedback('');
      try {
        const result = await api(name, params, operation.signal);
        if (name === 'registries') setRegistries(result);
        if (name === 'stop') setFeedback(t('助手已停止，系统光标已恢复。', 'Helper stopped and system cursor restored.'));
        else if (name === 'health') setFeedback(t('自检完成 · ', 'Diagnostics complete · ') + (result?.protocolVersion ? 'Helper v' + result.protocolVersion : result?.platform ?? 'Windows'));
        else setFeedback(t('操作完成', 'Done'));
        await refresh();
        return result;
      } catch (cause) {
        if (!operation.signal.aborted) setFeedback(cause.message);
      } finally {
        activeOps.current.delete(operation);
        if (!operation.signal.aborted) setBusy(activeOps.current.size > 0);
      }
    }, [refresh, t]);

    useEffect(() => {
      const shortcut = event => {
        if (event.isComposing || event.repeat) return;
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault();
          event.stopPropagation();
          setPalette(open => !open);
        } else if (event.key === 'Escape' && !palette) {
          event.preventDefault();
          void action('stop');
        }
      };
      window.addEventListener('keydown', shortcut, true);
      return () => window.removeEventListener('keydown', shortcut, true);
    }, [palette, action]);

    const resize = (side, update) => value => {
      const width = Math.round(Math.max(200, Math.min(440, value)));
      update(width);
      write('deepseek-computer-use:' + side, width);
    };
    const last = entries[0];
    const capture = entries.find(entry => entry.timing)?.timing?.stages?.backend;
    const localizedDesktop = runtime?.sessionLocked == null ? t('桌面待检测', 'Desktop pending')
      : runtime.sessionLocked ? t('桌面已锁定', 'Desktop locked') : t('桌面已解锁', 'Desktop unlocked');
    return __stardustUpdatesInlinePage(React,h(W.Page, { className: css.shell, 'data-skin': skin, 'data-theme': dark ? 'dark' : 'light', 'data-rail-folded': folded,
      style: { '--rail-width': left + 'px', '--inspector-width': right + 'px' }, 'aria-label': 'Computer Use' },
      h('style', null, stylesheet),
      h('header', { className: css.top },
        h('div', { className: css.brand }, h('div', { className: css.emblem, 'aria-hidden': true },
          h('svg', { width: 21, height: 21, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.65, strokeLinecap: 'round' },
            h('rect', { x: 2, y: 3, width: 20, height: 14, rx: 2.5 }), h('path', { d: 'M8 21h8m-4-4v4' }), h('circle', { cx: 12, cy: 10, r: 2.5 }))),
        h('div', { className: css.heading }, h('h1', null, 'deepseek-computer-use', h('small', null, 'v' + release)),
          h('p', null, t('DSH 清透原生工作台 · UIA + SendInput + WGC (.NET 4.8)', 'DSH workbench · UIA + SendInput + WGC (.NET 4.8)')))),
        h('div', { className: css.actions },
          h(Tabs, { label: t('工作台皮肤', 'Workbench style'), items: skins.map(([id, zh, en]) => [id, t(zh, en)]), selected: skin, onSelect: setSkin }),
          h('div', { className: css.dry }, h(Switch, { label: t('演练模式', 'Dry run'), checked: dryRun, disabled: busy || !state,
            onChange: enabled => action('dryRun', { enabled }) }), h('code', null, 'dryRun: ' + (dryRun ? 'ON' : 'OFF'))),
          h(Button, { size: 'sm', variant: 'outline', onClick: toggleTheme }, dark ? t('浅色', 'Light') : t('柔和暗色', 'Dark')),
          h(Button, { size: 'sm', variant: 'outline', onClick: () => setPalette(true) }, t('命令', 'Commands'), h('kbd', null, 'Ctrl K')),
          h(Button, { className: css.danger, size: 'sm', variant: 'outline', onClick: () => action('stop') },
            t('急停 & 恢复光标', 'Stop & restore cursor'), h('kbd', null, 'Esc'))),
        h('div', { className: css.runtime },
          h(Stat, { tone: runtime ? 'accent' : 'neutral' }, runtime?.protocolVersion
            ? (runtime.providerRegistered ? 'ctx.computerUse · v' : 'Helper v') + runtime.protocolVersion : t('助手待检测', 'Helper pending')),
          h(Stat, { tone: runtime ? 'good' : 'neutral' }, capture || runtime
            ? t('抓屏 · ', 'Capture · ') + (capture === 'wgc' || (!capture && runtime.captureAvailable) ? 'WGC' : capture ?? 'PrintWindow / BitBlt')
            : t('抓屏待检测', 'Capture pending')),
          h(Stat, { tone: runtime?.sessionLocked ? 'bad' : runtime ? 'good' : 'neutral' }, localizedDesktop),
          h(Stat, { tone: runtime?.cursorSuppressed ? 'accent' : 'neutral' }, runtime?.cursorSuppressed ? t('虚拟光标', 'Virtual cursor') : t('系统光标', 'System cursor')),
          h(Stat, { tone: runtime?.audioEnabled && runtime.audioAvailable ? 'good' : 'neutral' },
            runtime?.audioEnabled && runtime.audioAvailable ? 'WASAPI On' : 'WASAPI Off'))),
      h('section', { className: css.gates, 'aria-label': t('安全闸门', 'Safety gates') },
        h('div', { className: css.gateList }, h('strong', null, t('安全闸门', 'Safety gates')),
          ...gateNames.flatMap((gate, index) => [
            ...(index > 0 ? [h('span', { key: gate + '-arrow', className: css.gateArrow, 'aria-hidden': true }, '→')] : []),
            h('span', { key: gate, className: css.gate,
              'data-state': last?.gates.find(item => item.gate === gate)?.state ?? 'skipped', title: gate }, t(chineseGates[index], gate)),
          ])),
        h(Button, { size: 'sm', variant: 'outline', disabled: busy, onClick: () => action('health') }, t('自检', 'Diagnostics'))),
      (error || feedback) && h('div', { className: clsx(css.feedback, error && css.failure), role: error ? 'alert' : 'status' },
        error || feedback, h(Button, { size: 'sm', onClick: error ? refresh : () => setFeedback('') }, error ? t('重试', 'Retry') : t('关闭', 'Dismiss'))),
      h('div', { className: css.workspace },
        h(Permissions, { apps, icons, appId: view?.appId, compact: folded, onAction: action, busy, t,
          onSelectApp: id => {
            const item = state?.windows?.find(window => window.appId === id);
            if (item) selectWindow(item.windowKey);
            else setFeedback(t('此应用暂无窗口观测。', 'No observation for this application.'));
          },
          onFold: () => {
          write('deepseek-computer-use:folded', String(!folded)); setFolded(!folded);
        } }),
        !folded && h(Splitter, { side: 'left', value: left, update: resize('left', setLeft), t }),
        h(Screenshot, { view, windows: state?.windows ?? [], selectWindow, focus: focus ?? selected, cursorSuppressed: runtime?.cursorSuppressed === true,
          onFocus: setFocus, onSelect: setSelected, details, onAction: action, busy, t }),
        h(Splitter, { side: 'right', value: right, update: resize('right', setRight), t }),
        h(Inspector, { view, entries, focus, selected, onFocus: setFocus, onSelect: setSelected,
          details, setDetails, onAction: action, busy, ptc: state?.ptc, t })),
      h('div', { className: css.registry },
        h(Button, { size: 'sm', disabled: busy, onClick: () => action('registries') }, t('探测 npm 源', 'Probe npm registries')),
        ...registries.map(result => h('span', { key: result.registry },
          result.registry + ' · ' + (result.version ? 'v' + result.version : t('不可用', 'Unavailable')) + ' · ' + result.elapsedMs + ' ms'))),
      palette && h(CommandPalette, { close: () => setPalette(false), onAction: action, dryRun, t })),"deepseek-computer-use");
  };
}

    const ConsoleWorkbench = createConsoleWorkbench(React, primitives, clsx, {"shell":"dsh-cu__shell","top":"dsh-cu__top","brand":"dsh-cu__brand","emblem":"dsh-cu__emblem","heading":"dsh-cu__heading","label":"dsh-cu__label","actions":"dsh-cu__actions","runtime":"dsh-cu__runtime","gates":"dsh-cu__gates","gateList":"dsh-cu__gateList","tabs":"dsh-cu__tabs","fieldRow":"dsh-cu__fieldRow","rowActions":"dsh-cu__rowActions","stageToolbar":"dsh-cu__stageToolbar","stageFooter":"dsh-cu__stageFooter","stat":"dsh-cu__stat","dry":"dsh-cu__dry","danger":"dsh-cu__danger","paneHeader":"dsh-cu__paneHeader","gate":"dsh-cu__gate","auditGates":"dsh-cu__auditGates","gateArrow":"dsh-cu__gateArrow","feedback":"dsh-cu__feedback","workspace":"dsh-cu__workspace","pane":"dsh-cu__pane","rail":"dsh-cu__rail","stage":"dsh-cu__stage","inspector":"dsh-cu__inspector","resize":"dsh-cu__resize","filters":"dsh-cu__filters","scroll":"dsh-cu__scroll","appRow":"dsh-cu__appRow","auditRow":"dsh-cu__auditRow","elementCard":"dsh-cu__elementCard","spotlight":"dsh-cu__spotlight","appIdentity":"dsh-cu__appIdentity","appText":"dsh-cu__appText","icon":"dsh-cu__icon","empty":"dsh-cu__empty","observation":"dsh-cu__observation","windowSelect":"dsh-cu__windowSelect","cropForm":"dsh-cu__cropForm","viewport":"dsh-cu__viewport","displayFrame":"dsh-cu__displayFrame","overlayBreathe":"dsh-cu__overlayBreathe","stageEmpty":"dsh-cu__stageEmpty","shot":"dsh-cu__shot","boxes":"dsh-cu__boxes","box":"dsh-cu__box","crosshair":"dsh-cu__crosshair","notice":"dsh-cu__notice","element":"dsh-cu__element","elementName":"dsh-cu__elementName","role":"dsh-cu__role","elementDetail":"dsh-cu__elementDetail","selection":"dsh-cu__selection","timing":"dsh-cu__timing","bar":"dsh-cu__bar","barLegend":"dsh-cu__barLegend","auditTitle":"dsh-cu__auditTitle","failure":"dsh-cu__failure","program":"dsh-cu__program","editor":"dsh-cu__editor","dialog":"dsh-cu__dialog","palette":"dsh-cu__palette","command":"dsh-cu__command","registry":"dsh-cu__registry"}, "/* Color tokens from the supplied v0.3.0 reference, scoped to the plugin workbench. */\n.dsh-cu__shell {\n  --dsw-alias-bg-canvas: #f2f5fa;\n  --dsw-alias-bg-primary: #ffffff;\n  --dsw-alias-bg-layer-1: #f8fafd;\n  --dsw-alias-bg-layer-2: #eff4fb;\n  --dsw-alias-bg-layer-3: #e2e8f3;\n  --dsw-alias-bg-glass: rgba(255, 255, 255, 0.88);\n  --dsw-alias-text-primary: #0f172a;\n  --dsw-alias-text-secondary: #475569;\n  --dsw-alias-text-tertiary: #64748b;\n  --dsw-alias-border-l1: rgba(15, 23, 42, 0.13);\n  --dsw-alias-border-l2: rgba(15, 23, 42, 0.08);\n  --dsw-alias-border-l3: rgba(15, 23, 42, 0.05);\n  --dsw-alias-accent-primary: #2563eb;\n  --dsw-alias-accent-secondary: #0ea5e9;\n  --dsw-alias-accent-soft: rgba(37, 99, 235, 0.09);\n  --dsw-alias-primary-btn-bg: #2563eb;\n  --dsw-alias-primary-btn-fg: #ffffff;\n  --dsw-alias-success: #059669;\n  --dsw-alias-success-soft: rgba(5, 150, 105, 0.10);\n  --dsw-alias-warning: #d97706;\n  --dsw-alias-warning-soft: rgba(217, 119, 6, 0.11);\n  --dsw-alias-danger: #e11d48;\n  --dsw-alias-danger-soft: rgba(225, 29, 72, 0.10);\n  --dsw-spotlight: rgba(37, 99, 235, 0.07);\n  --dsw-shadow-sm: 0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.03);\n  --dsw-shadow-elevated: 0 10px 30px -4px rgba(15, 23, 42, 0.08), 0 4px 12px -2px rgba(15, 23, 42, 0.04);\n  --dsw-stage-backdrop: radial-gradient(circle at 50% 35%, #e0edff 0%, #edf2fa 60%, #e4ebf5 100%);\n  --dsw-alias-label-primary: var(--dsw-alias-text-primary);\n  --dsw-alias-label-secondary: var(--dsw-alias-text-secondary);\n  --dsw-alias-label-tertiary: var(--dsw-alias-text-tertiary);\n  --dsw-alias-brand-primary: var(--dsw-alias-accent-primary);\n  --cu-bg: var(--dsw-alias-bg-layer-1);\n  --cu-pane: var(--dsw-alias-bg-primary);\n  --cu-subtle: var(--dsw-alias-bg-layer-2);\n  --cu-fg: var(--dsw-alias-text-primary);\n  --cu-muted: var(--dsw-alias-text-secondary);\n  --cu-dim: var(--dsw-alias-text-tertiary);\n  --cu-line: var(--dsw-alias-border-l2);\n  --cu-line-soft: var(--dsw-alias-border-l3);\n  --cu-line-strong: var(--dsw-alias-border-l1);\n  --cu-accent: var(--dsw-alias-accent-primary);\n  --cu-accent-bg: var(--dsw-alias-accent-soft);\n  --cu-positive: var(--dsw-alias-success);\n  --cu-danger: var(--dsw-alias-danger);\n  --cu-island: linear-gradient(135deg, #dbeafe 0%, #ede9fe 50%, #d1fae5 100%);\n  --cu-rule: .5px solid var(--cu-line);\n  --cu-motion: cubic-bezier(.22, 1, .36, 1);\n  container: cu-workbench / inline-size;\n  box-sizing: border-box;\n  height: 100%;\n  min-width: 0;\n  overflow: auto;\n  display: flex;\n  flex-direction: column;\n  background: var(--cu-pane);\n  color: var(--cu-fg);\n  color-scheme: light;\n  font: 13px/1.48 var(--dsw-font-family-sans, Inter, \"Segoe UI\", \"Microsoft YaHei\", system-ui, sans-serif);\n  padding: var(--dsh-frame-top-clearance, 0) 0 0 var(--dsh-frame-leading-clearance, 0);\n  transition: background .32s var(--cu-motion), gap .32s var(--cu-motion);\n}\n\n.dsh-cu__shell[data-theme=\"dark\"] {\n  color-scheme: dark;\n  --dsw-alias-bg-canvas: #161b26;\n  --dsw-alias-bg-primary: #1e2433;\n  --dsw-alias-bg-layer-1: #252c3d;\n  --dsw-alias-bg-layer-2: #2d364a;\n  --dsw-alias-bg-layer-3: #38435a;\n  --dsw-alias-bg-glass: rgba(30, 36, 51, 0.88);\n  --dsw-alias-text-primary: #f1f5f9;\n  --dsw-alias-text-secondary: #cbd5e1;\n  --dsw-alias-text-tertiary: #94a3b8;\n  --dsw-alias-border-l1: rgba(255, 255, 255, 0.16);\n  --dsw-alias-border-l2: rgba(255, 255, 255, 0.10);\n  --dsw-alias-border-l3: rgba(255, 255, 255, 0.06);\n  --dsw-alias-accent-primary: #38bdf8;\n  --dsw-alias-accent-secondary: #60a5fa;\n  --dsw-alias-accent-soft: rgba(56, 189, 248, 0.15);\n  --dsw-alias-primary-btn-bg: #f8fafc;\n  --dsw-alias-primary-btn-fg: #0f172a;\n  --dsw-alias-success: #34d399;\n  --dsw-alias-success-soft: rgba(52, 211, 153, 0.15);\n  --dsw-alias-warning: #fbbf24;\n  --dsw-alias-warning-soft: rgba(251, 191, 36, 0.16);\n  --dsw-alias-danger: #fb7185;\n  --dsw-alias-danger-soft: rgba(251, 113, 133, 0.16);\n  --dsw-spotlight: rgba(56, 189, 248, 0.10);\n  --dsw-shadow-sm: 0 2px 6px rgba(0, 0, 0, 0.20);\n  --dsw-shadow-elevated: 0 14px 34px rgba(0, 0, 0, 0.32);\n  --dsw-stage-backdrop: radial-gradient(circle at 50% 35%, #263147 0%, #1a2030 70%, #151a26 100%);\n  --cu-island: linear-gradient(135deg, #1e293b 0%, #1e1b4b 50%, #132a2e 100%);\n}\n.dsh-cu__shell *, .dsh-cu__shell *::before, .dsh-cu__shell *::after { box-sizing: border-box; }\n.dsh-cu__shell h1, .dsh-cu__shell h2, .dsh-cu__shell p { margin: 0; }\n.dsh-cu__shell h2 { font-size: 13px; font-weight: 650; }\n.dsh-cu__shell code, .dsh-cu__shell kbd, .dsh-cu__shell output, .dsh-cu__shell pre { font-family: var(--dsw-font-family-mono, \"Cascadia Mono\", Consolas, monospace); }\n.dsh-cu__shell :focus-visible { outline: 2px solid var(--cu-accent); outline-offset: 2px; }\n.dsh-cu__top {\n  display: grid;\n  grid-template-columns: minmax(270px, max-content) minmax(0, 1fr);\n  grid-template-areas: \"brand runtime\" \"actions actions\";\n  align-items: center;\n  gap: 12px 22px;\n  padding: 11px 16px 10px;\n  background: var(--cu-pane);\n  border-bottom: var(--cu-rule);\n}\n.dsh-cu__shell[data-skin=\"dsh-native\"] .dsh-cu__top { border-top: 2.5px solid var(--cu-accent); }\n.dsh-cu__brand { grid-area: brand; display: flex; gap: 11px; align-items: center; min-width: 0; }\n.dsh-cu__emblem {\n  display: grid;\n  place-items: center;\n  width: 34px;\n  height: 34px;\n  flex: 0 0 auto;\n  border-radius: 10px;\n  background: linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%);\n  color: white;\n  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);\n}\n.dsh-cu__heading { min-width: 0; }\n.dsh-cu__heading h1 {\n  font-size: 14px;\n  line-height: 1.18;\n  font-weight: 700;\n  letter-spacing: -.015em;\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n}\n.dsh-cu__heading h1 small, .dsh-cu__label {\n  color: var(--cu-accent);\n  background: var(--cu-accent-bg);\n  padding: 2px 6px;\n  border-radius: 5px;\n  font-size: 10px;\n  font-weight: 600;\n  white-space: nowrap;\n  letter-spacing: 0;\n}\n.dsh-cu__heading p { margin-top: 3px; color: var(--cu-dim); font-size: 11.5px; }\n.dsh-cu__actions, .dsh-cu__runtime, .dsh-cu__gates, .dsh-cu__gateList, .dsh-cu__tabs, .dsh-cu__fieldRow, .dsh-cu__rowActions, .dsh-cu__stageToolbar, .dsh-cu__stageFooter {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n}\n.dsh-cu__actions { grid-area: actions; justify-content: flex-start; }\n.dsh-cu__runtime { grid-area: runtime; }\n.dsh-cu__stat {\n  border: var(--cu-rule);\n  color: var(--cu-muted);\n  padding: 4px 8px;\n  background: var(--cu-bg);\n  border-radius: 999px;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 11px;\n  line-height: 1.15;\n  white-space: nowrap;\n}\n.dsh-cu__stat i { border-radius: 50%; width: 6px; height: 6px; background: var(--cu-dim); }\n.dsh-cu__stat[data-tone=\"good\"] i { background: var(--cu-positive); box-shadow: 0 0 0 2px var(--dsw-alias-success-soft); }\n.dsh-cu__stat[data-tone=\"bad\"] i { background: var(--cu-danger); }\n.dsh-cu__stat[data-tone=\"accent\"] { color: var(--cu-accent); background: var(--cu-accent-bg); border-color: color-mix(in srgb, var(--cu-accent) 25%, transparent); }\n.dsh-cu__stat[data-tone=\"accent\"] i { background: var(--cu-positive); }\n.dsh-cu__dry {\n  display: inline-flex; flex: 0 0 auto; align-items: center; gap: 5px; padding: 3px 8px;\n  color: var(--cu-muted); border: .5px solid var(--cu-line-strong); border-radius: 7px; background: var(--cu-pane);\n}\n.dsh-cu__dry code { font-size: 11px; }\n.dsh-cu__shell kbd {\n  font-size: 10px;\n  padding: 1px 4px;\n  border: .5px solid var(--cu-line-strong);\n  border-radius: 5px;\n  background: var(--cu-subtle);\n  color: var(--cu-muted);\n  opacity: .8;\n  white-space: nowrap;\n  margin-inline-start: 4px;\n}\n.dsh-cu__shell .dsh-cu__actions .dsh-cu__danger {\n  background: var(--dsw-alias-danger-soft);\n  color: var(--cu-danger);\n  border-color: color-mix(in srgb, var(--cu-danger) 32%, transparent);\n  font-weight: 650;\n}\n.dsh-cu__shell .dsh-cu__actions .dsh-cu__danger:hover { background: var(--cu-danger); color: white; }\n.dsh-cu__actions .dsh-cu__tabs {\n  gap: 2px;\n  border: var(--cu-rule);\n  border-radius: 9px;\n  background: var(--cu-subtle);\n  padding: 2px;\n}\n.dsh-cu__actions .dsh-cu__tabs button { white-space: nowrap; border-radius: 7px; padding-inline: 7px; font-size: 11px; min-height: 25px; }\n.dsh-cu__tabs button[aria-pressed=\"true\"], .dsh-cu__stageToolbar button[aria-pressed=\"true\"] {\n  background: var(--cu-pane);\n  color: var(--cu-accent);\n  font-weight: 650;\n  box-shadow: var(--dsw-shadow-sm);\n}\n.dsh-cu__shell :where(.dsh-cu__actions, .dsh-cu__rowActions, .dsh-cu__stageToolbar, .dsh-cu__paneHeader, .dsh-cu__gates) :where(button:not([role=\"switch\"])) {\n  color: var(--cu-fg);\n  min-height: 23px;\n  padding: 2px 8px;\n  background: var(--cu-pane);\n  border: .5px solid var(--cu-line-strong);\n  border-radius: 6px;\n  line-height: 1.45;\n  font-size: 11px;\n  box-shadow: var(--dsw-shadow-sm);\n}\n.dsh-cu__shell .dsh-cu__actions .dsh-cu__tabs button:not([aria-pressed=\"true\"]) {\n  border-color: transparent;\n  background: transparent;\n  box-shadow: none;\n  color: var(--cu-muted);\n}\n.dsh-cu__gates {\n  justify-content: space-between;\n  background: var(--cu-bg);\n  border-bottom: var(--cu-rule);\n  padding: 8px 20px;\n}\n.dsh-cu__gateList { flex: 1; gap: 7px; }\n.dsh-cu__gateList strong { font-size: 11px; color: var(--cu-muted); white-space: nowrap; }\n.dsh-cu__gate, .dsh-cu__auditGates span {\n  color: var(--cu-dim);\n  font-size: 10.5px;\n  border: .5px solid var(--cu-line-soft);\n  border-radius: 5px;\n  padding: 3px 6px;\n  background: var(--cu-pane);\n}\n.dsh-cu__gate[data-state=\"passed\"], .dsh-cu__auditGates [data-state=\"passed\"] { color: var(--cu-positive); border-color: color-mix(in srgb, var(--cu-positive) 28%, transparent); background: var(--dsw-alias-success-soft); }\n.dsh-cu__gate[data-state=\"blocked\"], .dsh-cu__auditGates [data-state=\"blocked\"] { color: var(--cu-danger); border-color: color-mix(in srgb, var(--cu-danger) 45%, transparent); background: var(--dsw-alias-danger-soft); }\n.dsh-cu__gateArrow { color: var(--cu-dim); font-size: 11px; }\n.dsh-cu__feedback {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 4px 18px;\n  color: var(--cu-muted);\n  border-bottom: var(--cu-rule);\n  background: var(--cu-pane);\n  overflow-wrap: anywhere;\n}\n.dsh-cu__workspace {\n  display: grid;\n  --cu-rail: clamp(185px, calc(min(310px, 22cqw) + var(--rail-width) - 310px), 440px);\n  --cu-inspector: clamp(235px, calc(min(407px, 29.5cqw) + var(--inspector-width) - 407px), 440px);\n  grid-template-columns: var(--cu-rail) 5px minmax(250px, 1fr) 5px var(--cu-inspector);\n  grid-template-areas: \"rail resize-left stage resize-right inspector\";\n  flex: 1 0 auto;\n  min-height: 410px;\n}\n.dsh-cu__shell[data-rail-folded=\"true\"] .dsh-cu__workspace {\n  grid-template-columns: 62px minmax(250px, 1fr) 5px var(--cu-inspector);\n  grid-template-areas: \"rail stage resize-right inspector\";\n}\n.dsh-cu__pane { min-width: 0; min-height: 0; display: flex; flex-direction: column; background: var(--cu-pane); }\n.dsh-cu__rail { grid-area: rail; border-inline-end: var(--cu-rule); background: var(--cu-bg); }\n.dsh-cu__stage { grid-area: stage; }\n.dsh-cu__inspector { grid-area: inspector; border-inline-start: var(--cu-rule); background: var(--cu-bg); }\n.dsh-cu__paneHeader {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  min-height: 42px;\n  gap: 8px;\n  padding: 5px 12px;\n  border-bottom: var(--cu-rule);\n  background: var(--cu-pane);\n}\n.dsh-cu__paneHeader h2 code { margin-inline-start: 6px; color: var(--cu-dim); font-size: 10px; font-weight: 450; }\n.dsh-cu__paneHeader > button { flex-shrink: 0; white-space: nowrap; }\n.dsh-cu__rail[data-folded=\"true\"] .dsh-cu__paneHeader { justify-content: center; }\n.dsh-cu__rail[data-folded=\"true\"] h2 { display: none; }\n.dsh-cu__pane > .dsh-cu__tabs { padding: 7px 9px; border-bottom: var(--cu-rule); gap: 2px; }\n.dsh-cu__rail > .dsh-cu__tabs { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: thin; }\n.dsh-cu__rail > .dsh-cu__tabs button { flex: 0 0 auto; font-size: 11px; padding-inline: 5px; }\n.dsh-cu__pane > .dsh-cu__tabs button, .dsh-cu__stageToolbar button { padding-inline: 7px; }\n.dsh-cu__resize { grid-area: resize-left; cursor: col-resize; background: var(--cu-subtle); touch-action: none; }\n.dsh-cu__resize[data-side=\"right\"] { grid-area: resize-right; }\n.dsh-cu__resize:hover, .dsh-cu__resize:active, .dsh-cu__resize:focus-visible { background: var(--cu-accent); }\n.dsh-cu__filters { padding: 9px 12px; border-bottom: var(--cu-rule); display: grid; gap: 7px; }\n.dsh-cu__filters input[type=\"search\"] { width: 100%; min-width: 0; }\n.dsh-cu__filters input[type=\"search\"]::placeholder { color: var(--cu-dim); opacity: 1; }\n.dsh-cu__scroll { overflow: auto; min-height: 0; max-height: min(60vh, 680px); scrollbar-width: thin; }\n.dsh-cu__appRow, .dsh-cu__auditRow {\n  padding: 10px 11px;\n  border-bottom: var(--cu-rule);\n  transition: background .22s var(--cu-motion);\n}\n.dsh-cu__appRow, .dsh-cu__elementCard {\n  margin: 8px 10px;\n  border: .5px solid var(--cu-line);\n  border-radius: 10px;\n  background-color: var(--cu-pane);\n  box-shadow: var(--dsw-shadow-sm);\n}\n.dsh-cu__appRow[data-selected=\"true\"], .dsh-cu__elementCard[data-highlight=\"true\"] {\n  border-color: var(--cu-accent);\n  background-color: var(--cu-accent-bg);\n}\n.dsh-cu__appRow[data-selected=\"true\"] { box-shadow: 0 0 0 2px var(--cu-accent-bg), var(--dsw-shadow-sm); }\n.dsh-cu__spotlight { --spot: transparent; background: radial-gradient(130px circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--spot), transparent 100%); }\n.dsh-cu__spotlight:hover { --spot: color-mix(in srgb, var(--cu-accent) 12%, transparent); }\n.dsh-cu__appIdentity { display: flex; align-items: center; gap: 8px; min-width: 0; }\n.dsh-cu__appText { flex: 1; display: grid; gap: 2px; min-width: 0; }\n.dsh-cu__appText strong { font-size: 12px; }\n.dsh-cu__appText strong .dsh-cu__label { float: inline-end; margin-inline-start: 5px; }\n.dsh-cu__appText code { color: var(--cu-muted); font-size: 10px; }\n.dsh-cu__appRow[data-decision=\"always\"] .dsh-cu__label { color: var(--cu-positive); }\n.dsh-cu__appRow[data-decision=\"refused\"] .dsh-cu__label { color: var(--cu-danger); }\n.dsh-cu__appText small, .dsh-cu__appText strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.dsh-cu__appText small { color: var(--cu-dim); font-size: 10px; }\n.dsh-cu__rowActions { justify-content: flex-end; margin: 5px 0 -2px; }\n.dsh-cu__rowActions button:first-child { margin-inline-end: auto; }\n.dsh-cu__icon {\n  width: 36px; height: 36px; flex: 0 0 auto; display: grid; place-items: center;\n  border-radius: 10px; border: .5px solid color-mix(in srgb, var(--dsw-alias-accent-secondary) 38%, transparent);\n  color: var(--cu-accent); background: color-mix(in srgb, var(--dsw-alias-accent-secondary) 16%, var(--cu-pane));\n  font-size: 16px; font-weight: 650;\n}\n.dsh-cu__icon img { object-fit: contain; padding: 2px; }\n.dsh-cu__empty { color: var(--cu-dim); font-size: 12px; padding: 16px 13px; }\n.dsh-cu__stageToolbar { padding: 5px 10px; border-bottom: var(--cu-rule); }\n.dsh-cu__observation { justify-content: flex-start; flex-wrap: wrap; }\n.dsh-cu__windowSelect { display: flex; align-items: center; gap: 7px; flex: 1; max-width: 410px; min-width: 140px; font-size: 11px; color: var(--cu-muted); }\n.dsh-cu__windowSelect select { flex: 1; min-width: 0; color: var(--cu-fg); background: var(--cu-subtle); border: var(--cu-rule); border-radius: 6px; padding: 4px 8px; }\n.dsh-cu__cropForm { display: flex; gap: 7px; flex-wrap: wrap; align-items: center; padding: 6px 10px; border-bottom: var(--cu-rule); }\n.dsh-cu__cropForm label { display: flex; align-items: center; gap: 3px; font-size: 11px; color: var(--cu-muted); }\n.dsh-cu__cropForm label input { width: 54px; }\n.dsh-cu__viewport {\n  flex: 1 1 auto;\n  min-height: 310px;\n  padding: 20px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  background: var(--dsw-stage-backdrop);\n  overflow: hidden;\n}\n.dsh-cu__displayFrame {\n  container-type: size;\n  width: 100%;\n  max-width: 690px;\n  min-width: 0;\n  min-height: 190px;\n  aspect-ratio: 16 / 10;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 13px;\n  border: 1.5px solid color-mix(in srgb, var(--cu-accent) 25%, transparent);\n  border-radius: 16px;\n  background:\n    linear-gradient(148deg, transparent 57%, color-mix(in srgb, var(--dsw-alias-accent-secondary) 8%, var(--cu-subtle)) 57.2%),\n    radial-gradient(70% 76% at 88% 8%, var(--cu-accent-bg), transparent),\n    var(--dsw-stage-backdrop);\n  box-shadow: 0 20px 50px -10px rgba(15, 23, 42, 0.16), 0 4px 16px rgba(15, 23, 42, 0.06);\n  transition: box-shadow .28s var(--cu-motion);\n}\n.dsh-cu__displayFrame[data-image=\"true\"] {\n  box-shadow: 0 0 0 2px var(--cu-accent), 0 0 0 6px var(--cu-accent-bg), 0 20px 48px -8px rgba(37, 99, 235, 0.22);\n}\n.dsh-cu__displayFrame[data-active=\"true\"] { animation: dsh-cu__overlayBreathe 3.2s ease-in-out infinite; }\n@keyframes dsh-cu__overlayBreathe {\n  0%, 100% { box-shadow: 0 0 0 2px #2563eb, 0 0 0 5px rgba(59, 130, 246, 0.14), 0 18px 42px -8px rgba(37, 99, 235, 0.18); }\n  50% { box-shadow: 0 0 0 2.5px #0ea5e9, 0 0 0 9px rgba(14, 165, 233, 0.24), 0 22px 52px -6px rgba(14, 165, 233, 0.28); }\n}\n.dsh-cu__stageEmpty { display: grid; padding: 26px; max-width: 360px; justify-items: center; gap: 7px; text-align: center; color: var(--cu-muted); }\n.dsh-cu__stageEmpty svg { color: var(--cu-accent); margin-bottom: 3px; }\n.dsh-cu__stageEmpty b { color: var(--cu-fg); font-size: 14px; }\n.dsh-cu__stageEmpty span { font-size: 12px; }\n.dsh-cu__shot {\n  position: relative;\n  width: min(var(--shot-width), 100cqw, calc(100cqh * var(--shot-ratio)));\n  aspect-ratio: var(--shot-ratio);\n  border-radius: 9px;\n  overflow: hidden;\n  background: var(--cu-pane);\n  box-shadow: 0 12px 36px #131c3429;\n}\n.dsh-cu__shot img { display: block; width: 100%; height: 100%; }\n.dsh-cu__boxes { width: 100%; height: 100%; position: absolute; inset: 0; overflow: hidden; pointer-events: none; }\n.dsh-cu__box rect { stroke: var(--cu-accent); stroke-width: 1; stroke-dasharray: 4 2; fill: transparent; pointer-events: auto; cursor: pointer; }\n.dsh-cu__box[data-highlight=\"true\"] rect { stroke-width: 2; stroke-dasharray: none; stroke: var(--cu-positive); fill: var(--dsw-alias-success-soft); }\n.dsh-cu__box text { fill: var(--cu-accent); stroke: var(--cu-pane); stroke-width: 2px; paint-order: stroke; font-size: 12px; font-weight: 700; }\n.dsh-cu__box[data-highlight=\"true\"] text { font-size: 15px; }\n.dsh-cu__crosshair { stroke: var(--cu-danger); stroke-width: 2; }\n.dsh-cu__stageFooter { padding: 7px 11px; border-top: var(--cu-rule); justify-content: space-between; color: var(--cu-muted); font-size: 11px; }\n.dsh-cu__stageFooter select { color: inherit; background: var(--cu-pane); border: var(--cu-rule); padding: 2px 4px; border-radius: 4px; }\n.dsh-cu__notice { padding: 8px 10px; color: var(--cu-muted); font-size: 11px; }\n.dsh-cu__fieldRow { gap: 8px; color: var(--cu-muted); font-size: 11px; }\n.dsh-cu__fieldRow label { display: flex; gap: 3px; align-items: center; }\n.dsh-cu__fieldRow input[type=\"checkbox\"] { accent-color: var(--cu-accent); }\n.dsh-cu__elementCard { overflow: hidden; transition: background-color .22s var(--cu-motion), border-color .22s var(--cu-motion); }\n.dsh-cu__element {\n  display: grid; width: 100%; align-items: center; gap: 5px;\n  grid-template-columns: 32px minmax(30px, 52px) minmax(0, 1fr) auto;\n  padding: 7px 8px 7px calc(8px + var(--depth) * 5px);\n  border: 0; text-align: start;\n  color: var(--cu-fg); background: transparent; cursor: pointer;\n  font: inherit; font-size: 11px;\n}\n.dsh-cu__element:hover, .dsh-cu__element[data-highlight=\"true\"] { background: var(--cu-accent-bg); }\n.dsh-cu__element code { color: white; background: var(--cu-accent); border-radius: 4px; text-align: center; }\n.dsh-cu__elementName, .dsh-cu__role { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.dsh-cu__role { color: var(--cu-muted); }\n.dsh-cu__elementDetail { display: flex; flex-wrap: wrap; gap: 3px 7px; padding: 0 8px 7px; color: var(--cu-muted); font-size: 10.5px; overflow-wrap: anywhere; }\n.dsh-cu__selection { margin-top: auto; padding: 8px 10px; border-top: var(--cu-rule); }\n.dsh-cu__selection form { margin-top: 6px; flex-wrap: nowrap; }\n.dsh-cu__selection form input { min-width: 0; flex: 1; }\n.dsh-cu__timing { margin: 10px; padding: 9px; border: var(--cu-rule); border-radius: 8px; font-size: 11px; }\n.dsh-cu__bar { display: flex; overflow: hidden; height: 6px; border-radius: 8px; margin: 9px 0 6px; gap: 2px; }\n.dsh-cu__bar span { background: var(--cu-accent); }\n.dsh-cu__bar span:nth-child(2) { background: color-mix(in srgb, var(--cu-accent) 67%, #2bbecb); }\n.dsh-cu__bar span:nth-child(3) { background: var(--cu-positive); }\n.dsh-cu__bar span:nth-child(4) { background: color-mix(in srgb, var(--cu-accent) 25%, #b87d1a); }\n.dsh-cu__barLegend { display: flex; flex-wrap: wrap; gap: 3px 8px; color: var(--cu-dim); font-size: 10.5px; }\n.dsh-cu__auditTitle { display: flex; justify-content: space-between; gap: 5px; font-size: 11px; }\n.dsh-cu__auditTitle time { color: var(--cu-muted); }\n.dsh-cu__auditGates { display: flex; flex-wrap: wrap; gap: 3px; margin-top: 5px; }\n.dsh-cu__auditRow small { display: block; color: var(--cu-muted); margin-top: 2px; }\n.dsh-cu__failure { color: var(--cu-danger); }\n.dsh-cu__program { padding: 13px; }\n.dsh-cu__program p { color: var(--cu-muted); margin-top: 4px; }\n.dsh-cu__program pre, .dsh-cu__editor { white-space: pre-wrap; overflow-wrap: anywhere; border: var(--cu-rule); border-radius: 8px; padding: 9px; font-size: 11px; background: var(--cu-subtle); }\n.dsh-cu__editor { width: 100%; resize: vertical; color: var(--cu-fg); margin-block: 9px; font-family: var(--dsw-font-family-mono, Consolas, monospace); }\n.dsh-cu__dialog { padding: 0; border: 0; border-radius: 13px; background: transparent; color: var(--cu-fg); width: min(440px, 93vw); }\n.dsh-cu__dialog::backdrop { background: #161f3b55; }\n.dsh-cu__palette { background: var(--cu-pane); border: var(--cu-rule); padding: 4px; border-radius: 13px; }\n.dsh-cu__palette .dsh-cu__command { width: calc(100% - 12px); margin: 3px 6px; display: flex; justify-content: space-between; text-align: start; }\n.dsh-cu__registry {\n  display: flex; align-items: center; flex-wrap: wrap; gap: 4px 10px;\n  padding: 4px 12px; color: var(--cu-muted); border-top: var(--cu-rule); font-size: 11px;\n}\n.dsh-cu__shell > .plugin-updates-footer {\n  margin: 0; padding: 12px 20px;\n  border-top: var(--cu-rule);\n  background: var(--cu-pane);\n}\n\n.dsh-cu__shell[data-skin=\"mac-island\"] {\n  background: var(--cu-island);\n  padding: calc(12px + var(--dsh-frame-top-clearance, 0px)) 12px 12px;\n  gap: 10px;\n}\n.dsh-cu__shell[data-skin=\"mac-island\"] .dsh-cu__workspace { gap: 5px; }\n.dsh-cu__shell[data-skin=\"mac-island\"] :is(.dsh-cu__pane, .dsh-cu__top, .dsh-cu__gates, .plugin-updates-footer) {\n  border: .5px solid var(--cu-line-strong); border-radius: 16px; overflow: hidden;\n  background: var(--dsw-alias-bg-glass);\n  box-shadow: var(--dsw-shadow-elevated);\n  backdrop-filter: blur(20px);\n}\n.dsh-cu__shell[data-skin=\"mac-island\"] .dsh-cu__resize, .dsh-cu__shell[data-skin=\"bento\"] .dsh-cu__resize { border-radius: 999px; }\n.dsh-cu__shell[data-skin=\"raycast\"] { background: var(--dsw-alias-bg-canvas); padding: calc(8px + var(--dsh-frame-top-clearance, 0px)) 14px 8px; gap: 8px; }\n.dsh-cu__shell[data-skin=\"raycast\"] .dsh-cu__top {\n  grid-template-columns: minmax(0, 1fr); grid-template-areas: \"actions\" \"brand\" \"runtime\"; gap: 8px;\n  border: 1.5px solid var(--cu-accent); border-radius: 12px; box-shadow: 0 4px 18px rgba(37, 99, 235, .10);\n}\n.dsh-cu__shell[data-skin=\"raycast\"] :is(.dsh-cu__pane, .dsh-cu__gates, .plugin-updates-footer) {\n  border: .5px solid var(--cu-line-strong); border-radius: 10px; box-shadow: var(--dsw-shadow-sm); overflow: hidden;\n}\n.dsh-cu__shell[data-skin=\"raycast\"] .dsh-cu__brand, .dsh-cu__shell[data-skin=\"raycast\"] .dsh-cu__actions, .dsh-cu__shell[data-skin=\"raycast\"] .dsh-cu__runtime {\n  justify-content: center; padding-inline: 0;\n}\n.dsh-cu__shell[data-skin=\"raycast\"] .dsh-cu__paneHeader, .dsh-cu__shell[data-skin=\"raycast\"] .dsh-cu__stageToolbar { min-height: 34px; padding-block: 3px; }\n.dsh-cu__shell[data-skin=\"raycast\"] .dsh-cu__element { padding-block: 4px; }\n.dsh-cu__shell[data-skin=\"raycast\"] .dsh-cu__stat i { background: var(--cu-fg); }\n.dsh-cu__shell[data-skin=\"bento\"] { background: var(--dsw-alias-bg-canvas); padding: calc(16px + var(--dsh-frame-top-clearance, 0px)) 16px 16px; gap: 14px; }\n.dsh-cu__shell[data-skin=\"bento\"] .dsh-cu__workspace { gap: 7px; }\n.dsh-cu__shell[data-skin=\"bento\"] :is(.dsh-cu__pane, .dsh-cu__top, .dsh-cu__gates, .plugin-updates-footer) {\n  border: var(--cu-rule); border-radius: 20px; background: var(--cu-pane); box-shadow: var(--dsw-shadow-elevated); overflow: hidden;\n}\n.dsh-cu__shell[data-skin=\"bento\"] .dsh-cu__appRow { border: var(--cu-rule); border-radius: 8px; margin: 8px; }\n\n@container cu-workbench (max-width: 1120px) {\n  .dsh-cu__top { grid-template-columns: 1fr; grid-template-areas: \"brand\" \"runtime\" \"actions\"; gap: 8px; }\n  .dsh-cu__actions, .dsh-cu__runtime { justify-content: flex-start; padding-inline: 0; }\n  .dsh-cu__workspace { grid-template-columns: minmax(150px, min(var(--rail-width), 24cqw)) 5px minmax(190px, 1fr) 5px minmax(215px, min(var(--inspector-width), 31cqw)); }\n  .dsh-cu__shell[data-rail-folded=\"true\"] .dsh-cu__workspace { grid-template-columns: 62px minmax(190px, 1fr) 5px minmax(215px, min(var(--inspector-width), 31cqw)); }\n}\n@container cu-workbench (max-width: 725px) {\n  .dsh-cu__workspace, .dsh-cu__shell[data-rail-folded=\"true\"] .dsh-cu__workspace {\n    grid-template-columns: minmax(0, 1fr);\n    grid-template-areas: \"stage\" \"inspector\" \"rail\";\n  }\n  .dsh-cu__resize { display: none; }\n  .dsh-cu__top, .dsh-cu__gates { padding-inline: 12px; }\n  .dsh-cu__pane { border-inline: 0; border-bottom: var(--cu-rule); }\n  .dsh-cu__viewport { min-height: 230px; padding: 8px; }\n  .dsh-cu__shell > .plugin-updates-footer { padding-inline: 12px; }\n}\n@media (prefers-reduced-motion: reduce) {\n  .dsh-cu__shell *, .dsh-cu__shell *::before, .dsh-cu__shell *::after { transition: none; animation: none; }\n}\n", "0.3.4");
    return {
      inject: ['slots'],
      apply(ctx) {
        const ComputerUseSettingsSection = createComputerUseSettings(React);
        ctx.slots.inject('plugins.detail.section', () => ctx.slots.register({ name: 'plugins.detail.section', id: 'local-computer-use-settings', order: 10 }, ComputerUseSettingsSection));
        const label = () => String(ctx.get?.('locale')?.getSnapshot?.().active ?? document.documentElement.lang).startsWith('en')
          ? 'Computer Use (Local)' : '电脑操作 (Local)';
        const watchTheme = listener => ctx.on('theme/change', listener);
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'deepseek-computer-use',
          inject: () => ({ locale: ctx.get?.('locale'), theme: ctx.get?.('theme'), watchTheme }) }, ConsoleWorkbench));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist',
          id: 'deepseek-computer-use', order: 56, label: label }, function ComputerUseIcon({ size = 16 }) {
          return React.createElement('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
            stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', 'aria-hidden': true },
          React.createElement('rect', { x: 2, y: 3, width: 20, height: 14, rx: 2.5 }),
          React.createElement('path', { d: 'M8 21h8m-4-4v4' }), React.createElement('path', { d: 'M13 8v11l3-3 2 4 2-1-2-4h5Z', fill: 'currentColor', stroke: 'var(--dsw-alias-bg-primary, white)', strokeWidth: 0.8 }));
        }));
      },
    };
  },
},{"name":"deepseek-computer-use","version":"0.1.0","hasWorkbench":true,"packageVersion":"0.3.4","label":"电脑操作","labelEn":"Computer Use","suiteComponent":false,"sectionIds":[],"iconData":"data:image/png;base64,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"}));
/* STARDUSTLC_UPDATE_CLIENT_BODY_END */
})();
