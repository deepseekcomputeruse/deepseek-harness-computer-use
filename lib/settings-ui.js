// Bundled into the Harness client by scripts/build-settings-ui.mjs.
export function createComputerUseSettings(React) {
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
