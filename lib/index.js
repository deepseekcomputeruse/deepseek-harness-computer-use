/**
 * deepseek-computer-use - Windows Computer Use for DeepSeek Harness.
 *
 * Registers the Codex window2 tool surface on top of a native Windows driver
 * (UI Automation + SendInput + PrintWindow). The heavy lifting lives in a
 * long-lived C# helper so element indexes stay valid across calls; this module
 * owns the DSH seams: tool registration, image attachment, approval gating and
 * config.
 *
 * @module deepseek-computer-use
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HelperBridge } from './bridge.js';
import { resolveConfig } from './config.js';
import { BIN_DIR, ensurePrepared, findCompiler } from './prepare-platform.mjs';
import { buildTools, fixedScreenshotTarget } from './tools.js';
import { assertTurnOpen, PolicyError, service, turnTokenOf } from './safety.js';
import { appKey, createAccess } from './access.js';
import { installCua } from './cua-host.js';
import { createWorkbench, WORKBENCH_ROUTE } from './workbench.js';
import { registerPluginUpdater } from './updater.js';
import { PROTOCOL_VERSION } from './win32-env.js';
import { setTimeout as delay } from 'node:timers/promises';
import { ActivityLease } from './activity.js';
import { createPlaygroundPreview } from './playground-preview.js';
import { createControlSettings } from './control-settings.js';
import { createIntegrationHub } from './integration-hub.js';
import {createBrowserSetup} from './browser-setup.js';
import { buildIntegrationTools } from './integration-tools.js';
import { buildFileTools } from './file-tools.js';
import { createPermissionFixtureAudit } from './audit-fixture.js';
import { createInteractTool } from './interact.js';
import { createTimings } from './timing.js';
import { createBrowserFixtureAudit } from './browser-fixture.js';
import { createVisibleBrowser } from './visible-browser.js';

export const name = 'dsh-computer-use-local';
// Cordis treats every inject key as required. Optional seams use ctx.get()
// and late-mounted Connection services are scoped with ctx.inject().
export const inject = ['tools'];

const here = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(here, '..', 'skills', process.platform==='darwin'?'computer-use-macos':'computer-use');

function readSkill() {
  try {
    const text = fs.readFileSync(path.join(SKILL_DIR, 'SKILL.md'), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const match = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*\n?/.exec(text);
    if (match === null) return null;
    let skillName = '';
    let description = '';
    for (const rawLine of match[1].split('\n')) {
      const keyMatch = /^([A-Za-z][A-Za-z0-9_-]*):[ \t]*(.*)$/.exec(rawLine.trim());
      if (keyMatch === null) continue;
      if (keyMatch[1] === 'name') skillName = keyMatch[2].replace(/^["']|["']$/g, '').trim();
      if (keyMatch[1] === 'description') description = keyMatch[2].replace(/^["']|["']$/g, '').trim();
    }
    const content = text.slice(match[0].length).trimStart();
    if (skillName === '' || description === '' || content.length === 0) return null;
    return { name: skillName, description, content };
  } catch {
    return null;
  }
}

export function apply(ctx, rawConfig = {}) {
  const config = resolveConfig(rawConfig);
  const controls = createControlSettings(ctx);
  const integrations = createIntegrationHub(ctx);
  const browserSetup=createBrowserSetup({integrations,directory:path.join(service(ctx,'profileContext')?.dir??process.cwd(),'data','deepseek-computer-use')});
  const timings=createTimings(service(ctx,'profileContext')?.dir?path.join(service(ctx,'profileContext').dir,'data','deepseek-computer-use'):null);
  const warn = message => {
    try { ctx.logger?.warn?.(message); } catch { /* logger is optional */ }
  };
  const registry = service(ctx, 'computerUse');
  let releaseSlot;
  try { releaseSlot = registry?.register?.(name); }
  catch (error) {
    warn('[dsh-computer-use] Computer-use slot already occupied by ' + (registry.providerName ?? error.message));
    return;
  }

  const runtimes = new Map();
  const releases = new Map();
  const defaultSession = Symbol('unscoped');
  const controlSession = Symbol('operator');
  const turns = new Map();
  const life = new AbortController();
  let draining = false;
  let buildPromise;
  let prepared;
  let closure;
  let scopeApi;
  let workbench;
  let cua;
  let privatePtc;
  let preparingPtc;
  const disposers = [];
  const remember = dispose => { if (typeof dispose === 'function') disposers.push(dispose); };
  const ptcRuntime = () => privatePtc ?? service(ctx, 'ptcRuntime');

  function preparePtc() {
    const ambient = ptcRuntime();
    const loader = service(ctx, 'loader');
    if (ambient?.retainsState || ambient?.language !== 'typescript' || !ctx.isolate || !loader?.import) return Promise.resolve(ambient);
    preparingPtc ??= (async () => {
      try {
        const { default: Runtime } = await loader.import('@deepseek-ai/dsh-ptc-runtime-node');
        check();
        const isolated = ctx.isolate('ptcRuntime');
        const fiber = isolated.plugin(Runtime, { executionMode: 'persistent-in-memory', scriptPersistence: false });
        remember(() => fiber.dispose());
        await fiber.await();
        check();
        privatePtc = service(isolated, 'ptcRuntime');
        return ptcRuntime();
      } catch (error) {
        if (!draining) warn('[dsh-computer-use] persistent PTC: ' + error.message);
        return ambient;
      }
    })();
    return preparingPtc;
  }

  function check(signal) {
    if (draining) throw new PolicyError('PROVIDER_SHUTTING_DOWN', 'Computer Use provider is shutting down');
    signal?.throwIfAborted();
  }

  async function startBridge(signal) {
    if (!config.helperPath) {
      buildPromise ??= ensurePrepared({ log: warn }).then(result => { prepared = result; return result; })
        .catch(error => { buildPromise = undefined; throw error; });
      await buildPromise;
    }
    check(signal);
    return new HelperBridge({
      exe: config.helperPath ?? prepared.helperPath,
      timeoutMs: config.timeoutMs, log: warn, minProtocol: config.helperPath ? 2 : PROTOCOL_VERSION,
      env: { DSH_CU_COMPONENT_DIR: BIN_DIR },
    });
  }

  function turnState(key, token) {
    let turn = turns.get(key);
    if (!turn || token !== turn.token) {
      turn = { token, controller: new AbortController() };
      turns.set(key, turn);
    }
    return turn;
  }

  function scopeSignal(exec) {
    const turn = turnState(exec?.agent?.session ?? defaultSession, turnTokenOf(exec));
    return AbortSignal.any([turn.controller.signal, life.signal, ...(exec?.signal ? [exec.signal] : [])]);
  }

  function assertNotStopped(key, token) {
    const turn = turns.get(key);
    if (turn && token !== undefined && token === turn.token) turn.controller.signal.throwIfAborted();
  }

  const v3 = new Set(['get_system_status', 'get_app_icons', 'revoke_app', 'show_window', 'mouse_move']);
  async function request(method, params = {}, opts = {}) {
    check(opts.signal);
    const key = opts.session ?? defaultSession;
    await releases.get(key);
    check(opts.signal);
    assertNotStopped(key, opts.turnToken);
    let runtime = runtimes.get(key);
    if (!runtime) {
      runtime = { bridge: null, tail: Promise.resolve(), closing: false, lastToken: null, approved: new Set() };
      runtimes.set(key, runtime);
    }
    const run = async () => {
      const signal = opts.signal ? AbortSignal.any([opts.signal, life.signal]) : life.signal;
      check(signal);
      if (runtime.closing) throw new PolicyError('PROVIDER_SHUTTING_DOWN', 'Computer Use session is closing');
      if (opts.session && typeof opts.session === 'object') assertTurnOpen({ agent: { session: opts.session } });
      assertNotStopped(key, opts.turnToken);
      const active = runtime.bridge ??= await startBridge(signal);
      check(signal);
      if (runtime.closing) throw new PolicyError('PROVIDER_SHUTTING_DOWN', 'Computer Use session is closing');
      assertNotStopped(key, opts.turnToken);
      if (!active.running) {
        runtime.activity?.stop();
        runtime.activity = null;
        runtime.approved.clear();
        try {
          await active.request('configure', { requireAppApproval: config.appConsent !== 'never', maxClickHoldMs: config.maxClickHoldMs },
            { timeoutMs: config.timeoutMs, signal, turnToken: opts.turnToken });
        } catch (error) {
          await active.dispose();
          runtime.bridge = null;
          throw error;
        }
      }
      if (opts.turnToken !== undefined && opts.turnToken !== runtime.lastToken) {
        runtime.activity?.stop();
        runtime.activity = null;
        if (runtime.lastToken !== null) await active.request('end_turn', { endingTurn: runtime.lastToken }, { timeoutMs: 5000, signal });
        runtime.lastToken = opts.turnToken;
      }
      const visibleMethods = new Set(['get_window_state', 'click', 'press_key', 'type_text', 'scroll',
        'drag', 'set_value', 'perform_secondary_action', 'activate_window', 'mouse_move', 'launch_app']);
      if (visibleMethods.has(method)) {
        const activitySignal = AbortSignal.any([life.signal, turnState(key, opts.turnToken).controller.signal]);
        const renew = () => active.request('overlay_show', { ttlMs: 15000,
          text: 'DeepSeek is using your computer', hint: 'Esc to stop' },
        { timeoutMs: 3000, signal: activitySignal, turnToken: opts.turnToken });
        await renew();
        if (!runtime.activity) {
          runtime.activity = new ActivityLease(renew, { onError: error => warn('[computer-use indicator] ' + error.message) });
          runtime.activity.start();
        }
      }
      if (active.protocolVersion < PROTOCOL_VERSION && (v3.has(method) || params.relative || params.region || params.holdMs || params.modifiers?.length)) {
        throw new PolicyError('protocol_mismatch', 'This operation requires a version 3 Windows helper');
      }
      const timeoutMs = opts.timeoutMs ?? (method === 'launch_app' ? config.launchTimeoutMs
        : method === 'click' && params.holdMs ? Math.max(config.timeoutMs, params.holdMs * (params.click_count ?? 1) + 3000) : config.timeoutMs);
      try {
        check(signal);
        if (runtime.closing) throw new PolicyError('PROVIDER_SHUTTING_DOWN', 'Computer Use session is closing');
        assertNotStopped(key, opts.turnToken);
        const result = await active.request(method, params, { ...opts, signal, timeoutMs });
        if (method === 'approve_app') runtime.approved.add(appKey(params.app));
        return result;
      } catch (error) {
        if (active.running && !draining && !signal.aborted && !['approve_app', 'invalidate_state'].includes(method)) {
          try { await active.request('invalidate_state', {}, { timeoutMs: 2000 }); } catch { /* bridge handles transport failure */ }
        }
        throw error;
      }
    };
    const operation = runtime.tail.then(run, run);
    runtime.tail = operation.catch(() => {});
    return operation;
  }

  const control = (method, params) => request(method, params, { session: controlSession });
  const describeHelper = () => {
    const exe = config.helperPath ?? prepared?.helperPath;
    return {
      path: exe ?? null, buildHash: prepared?.buildHash ?? null, exists: Boolean(exe && fs.existsSync(exe)),
      providerRegistered: typeof releaseSlot === 'function',
      fresh: Boolean(prepared), compiler: findCompiler(), overlay: Boolean(prepared && fs.existsSync(prepared.overlayPath)),
      platform: process.platform, pids: [...runtimes.values()].map(runtime => runtime.bridge?.pid).filter(Number.isInteger),
    };
  };

  function releaseSession(session) {
    const key = session ?? defaultSession;
    if (releases.has(key)) return releases.get(key);
    const runtime = runtimes.get(key);
    turns.get(key)?.controller.abort(new PolicyError('turn_stopped', 'The Computer Use session ended'));
    turns.delete(key);
    access.forget(session);
    scopeApi?.release(session);
    workbench?.forget(session);
    if (!runtime) return Promise.resolve();
    runtime.closing = true;
    runtime.activity?.stop();
    const closing = (async () => {
      await runtime.bridge?.dispose();
      await runtime.tail;
      await runtime.bridge?.dispose();
      if (runtimes.get(key) === runtime) runtimes.delete(key);
    })().finally(() => releases.delete(key));
    releases.set(key, closing);
    return closing;
  }

  function stopSession(session) {
    const key = session ?? defaultSession;
    const token = turnTokenOf({ agent: { session } });
    turnState(key, token).controller.abort(new PolicyError('turn_stopped', 'Computer Use was stopped; start a new turn to continue'));
    runtimes.get(key)?.activity?.stop();
    if (runtimes.has(key)) runtimes.get(key).activity = null;
    workbench?.forget(session);
    return runtimes.get(key)?.bridge?.stopTurn(token);
  }

  async function revokeNative(id) {
    workbench?.clearApp(id);
    const key = appKey(id);
    const targets = [...runtimes.entries()].filter(([, runtime]) => runtime.approved.has(key));
    await Promise.all(targets.map(async ([session, runtime]) => {
      await runtime.tail;
      if (!runtime.bridge?.running) return;
      try { await runtime.bridge.request('revoke_app', { app: id }, { timeoutMs: 2000 }); }
      catch { await releaseSession(session === defaultSession ? undefined : session); }
      finally { runtime.approved.delete(key); }
    }));
  }

  const access = createAccess(ctx, config, { control, revokeNative, ptcRuntime, authorizeApp: app => controls.assertAllowed(app), fullAccess: () => controls.fullAccess(),
    onRevoke:async id=>{
      if(await controls.fullAccess())throw new PolicyError('FULL_MODE_ACTIVE','Select Control Per App before disabling an individual app');
      await controls.setApp(id,false);
    },onRedact: id => workbench?.clearApp(id) });
  const mapped = new Map();
  const tools = new Map();
  const execute = (base, args, exec) => {
    const definition = tools.get(config.toolPrefix + base);
    if (!definition) throw new PolicyError('unknown_tool', 'Unknown Computer Use operation');
    return definition.execute(args, exec);
  };
  const programControl = {
    release: agent => cua?.release(agent),
    screenshotRequestTarget: image => mapped.get(image?.attachmentId) ?? fixedScreenshotTarget(config.screenshotTarget, image),
  };
  const rememberScreenshot = (ref, coordinates) => {
    mapped.set(ref.attachmentId, coordinates);
    if (mapped.size > 256) mapped.delete(mapped.keys().next().value);
  };

  function shutdown() {
    if (closure) return closure;
    draining = true;
    const closingIntegrations = integrations.close();
    for (const runtime of runtimes.values()) runtime.activity?.stop();
    const closingAccess = access.dispose();
    const closingPrograms = cua?.dispose();
    closure = (async () => {
      const ready = Promise.allSettled([closingAccess, closingPrograms, closingIntegrations, ...[...runtimes.values()].map(runtime => runtime.tail)]);
      await Promise.race([ready, delay(2000, undefined, { ref: false })]);
      life.abort(new PolicyError('PROVIDER_SHUTTING_DOWN', 'Computer Use provider is shutting down'));
      const results = await Promise.allSettled([...runtimes.values()].map(runtime => runtime.bridge?.dispose()));
      const failure = results.find(result => result.status === 'rejected');
      if (failure) throw failure.reason;
      runtimes.clear();
      turns.clear();
      await timings.flush();
      for (const dispose of disposers.reverse()) {
        try { await dispose(); } catch (error) { warn('[dsh-computer-use] cleanup: ' + error.message); }
      }
      await releaseSlot?.();
    })();
    return closure;
  }

  try {
    const defs = buildTools(config, { request, ctx, log: warn, access, controls, describeHelper,
      draining: () => draining, scopeSignal, onScopeApi: api => { scopeApi = api; },
      onShowWindow: definition => tools.set(definition.name, definition),
      record: event => workbench?.record(event),
      mapScreenshot: rememberScreenshot,
      screenshotTrace: report => {
        try { ctx.logger?.debug?.('[cua-screenshot] ' + JSON.stringify(report).slice(0, 8192)); } catch { /* optional */ }
      },
    });
    const integrationDefs = buildIntegrationTools(config, { ctx, hub: integrations, access, controls, scopeSignal, request, visibleBrowser:createVisibleBrowser(execute),draining: () => draining });
    for (const definition of integrationDefs) remember(ctx.tools.register(timings.wrap(definition)));
    for (const definition of buildFileTools(config,{ctx,controls,scopeSignal,access,request,draining:()=>draining})) remember(ctx.tools.register(timings.wrap(definition)));
    const profileDir = service(ctx, 'profileContext')?.dir;
    if (profileDir && fs.existsSync(path.join(profileDir, 'data', 'deepseek-computer-use', 'integration-token'))) {
      void integrations.start().catch(error => warn('[computer-use integrations] ' + error.message));
    }
    for (const definition of defs) tools.set(definition.name, timings.wrap(definition));
    workbench = createWorkbench(ctx, config, {
      access, controls, integrations, browserSetup, listControlApps:()=>control('list_apps',{}), execute, helper: describeHelper, draining: () => draining, restore: () => control('restore_cursor', {}),
      runProgram: (args, exec) => {
        if (!cua?.runtimeAvailable()) throw new PolicyError('PTC_UNAVAILABLE', 'No TypeScript PTC runtime is mounted');
        return cua.program.execute(args, exec);
      },
      stop: () => {
        integrations.cancelAll();
        return Promise.all([...new Set([...turns.keys(), ...runtimes.keys()])].filter(key => key !== controlSession)
          .map(key => stopSession(key === defaultSession ? undefined : key)));
      },
    });
    if (config.exposeMode !== 'cua') {
      for (const definition of defs) remember(ctx.tools.register(tools.get(definition.name)));
      remember(ctx.tools.register(timings.wrap(createInteractTool(execute,config.toolPrefix))));
    }
    remember(ctx.tools.register({name:config.toolPrefix+'computer_use_timing',description:'Read recent computer-use timing metadata: execution, queue, native RPC, settle, browser transport and approval durations. No page or typed content is recorded.',parameters:{type:'object',properties:{},additionalProperties:false},isConcurrencySafe:()=>true,output:{schema:{type:'object',additionalProperties:true},render:(_a,v)=>[{type:'text',text:JSON.stringify(v)}]},execute:async()=>timings.snapshot()}));
    if (config.developerPreview && config.auditFixtures) remember(ctx.tools.register(createPlaygroundPreview(execute, scopeSignal)));
    if (config.developerPreview && config.auditFixtures) remember(ctx.tools.register(createPermissionFixtureAudit(execute,scopeSignal)));
    if(config.developerPreview && config.auditFixtures)remember(ctx.tools.register(timings.wrap(createBrowserFixtureAudit((args,exec)=>timings.wrap(integrationDefs[0]).execute(args,exec)))));
    if (config.exposeMode !== 'tools') {
      cua = installCua(ctx, { config, access, execute, releaseSession, scopeSignal, ptcRuntime, preparePtc, draining: () => draining });
      remember(ctx.tools.register(cua.raw));
      if (cua.runtimeAvailable()) {
        remember(ctx.tools.register(cua.program));
        void preparePtc();
      } else if (ctx.inject) {
        const ptc = ctx.inject(['ptcRuntime'], host => {
          if (!draining && cua.runtimeAvailable()) {
            host.effect(() => host.tools.register(cua.program));
            void preparePtc();
          }
        });
        if (ptc?.dispose) remember(() => ptc.dispose());
      }
      const prompt = service(ctx, 'systemPrompt');
      if (prompt?.section) remember(prompt.section({
        name: 'computer-use:deepseek-computer-use',
        order: prompt.getSectionOrder?.('TOOL_COMPUTER_USE') ?? 0,
        text: () => cua.prompt,
      }));
      if (!service(ctx, 'cuaPrograms') && ctx.provide) remember(ctx.provide('cuaPrograms', programControl));
    }
    if (!service(ctx, 'cuaAccess') && ctx.provide) remember(ctx.provide('cuaAccess', {
      systemStatus: access.systemStatus, applications: access.applications, applicationIcons: access.applicationIcons,
      revoke: access.revoke, retryApproval: access.retryApproval, ptcConfiguration: access.ptcConfiguration,
    }));

    const commands = service(ctx, 'commands');
    if (commands?.register) remember(commands.register({
      name: 'cu', description: 'Computer Use status, stop, restore-cursor, or revoke an application.',
      input: { hint: 'status | stop | restore-cursor | revoke <app>' },
      async handler({ rawInput, agent }) {
        check();
        const [verb = 'status', ...rest] = (rawInput ?? '').trim().split(/\s+/).filter(Boolean);
        const session = agent?.session;
        if (verb === 'status') {
          const status = await workbench.checkRuntime();
          const apps = await access.applications();
          return { kind: 'success', text: JSON.stringify({
            buildHash: status.buildHash, protocolVersion: status.protocolVersion, capture: status.captureAvailable ? 'WGC' : 'PrintWindow / BitBlt',
            granted: apps.savedGrants.length + apps.sessionGrants.length, snapshots: scopeApi.snapshotCount(session),
            cursor: status.cursorSuppressed ? 'virtual' : 'normal', sessionLocked: status.sessionLocked,
          }) };
        }
        if (verb === 'stop') { await stopSession(session); await control('restore_cursor', {}); return { kind: 'success', text: 'Computer Use stopped for this turn.' }; }
        if (verb === 'restore-cursor') { await control('restore_cursor', {}); return { kind: 'success', text: 'System cursor restored.' }; }
        if (verb === 'revoke' && rest.length) {
          const needle = appKey(rest.join(' '));
          const state = await access.applications();
          const records = [...state.savedGrants, ...state.sessionGrants, ...state.refusedApplications];
          const exact = records.find(app => appKey(app.id) === needle);
          const matches = exact ? [exact] : records.filter(app => appKey(app.id).includes(needle) || appKey(app.displayName).includes(needle));
          await Promise.all(matches.map(app => access.revoke(app.id)));
          return { kind: matches.length ? 'success' : 'error', text: matches.length ? 'Revoked ' + matches.length + ' application grant(s).' : 'No matching application.' };
        }
        return { kind: 'error', text: 'Usage: /cu status | stop | restore-cursor | revoke <app>' };
      },
    }));
    const mount = connection => connection.fetch?.register?.({
      path: WORKBENCH_ROUTE, methods: ['POST'], requestBody: 'streaming', fetch: workbench.fetch,
    });
    const connection = service(ctx, 'connection');
    if (connection?.fetch) remember(mount(connection));
    else if (ctx.inject) {
      const routes = ctx.inject(['connection'], host => host.effect(() => mount(host.connection)));
      if (routes?.dispose) remember(() => routes.dispose());
    }
    if (!registry && ctx.inject) {
      // A provider service can be enabled after this plugin has already loaded.
      const watcher = ctx.inject(['computerUse'], host => {
        if (draining || releaseSlot) return;
        try { releaseSlot = host.computerUse.register(name); }
        catch (error) {
          warn('[dsh-computer-use] Computer-use slot already occupied by ' + (host.computerUse.providerName ?? error.message));
          void shutdown().catch(failure => warn(failure.message));
        }
      });
      if (watcher?.dispose) remember(() => watcher.dispose());
    }

    const skills = service(ctx, 'skills');
    const systemPrompt=service(ctx,'systemPrompt');
    if(systemPrompt?.section)remember(systemPrompt.section({name:'computer-use:typed-browse',order:systemPrompt.getSectionOrder?.('TOOL_COMPUTER_USE')??0,text:()=>`For opening a website and searching it, prefer ${config.toolPrefix}computer_use_browse({connectionId,url,query}) after listing connections. Example: url="https://www.newegg.com", query="2TB NVMe SSD PCIe 3.0". URL and query are different fields: never search for the website address. This tool performs real visible mouse/keyboard input.`}));
    if(systemPrompt?.section)remember(systemPrompt.section({name:'computer-use:visible-sequences',order:systemPrompt.getSectionOrder?.('TOOL_COMPUTER_USE')??0,text:()=>`For browser navigation followed by website search, prefer computer_use_browse with separate url and query fields. Derive the actual query words from the user's request; never type example placeholders. This guarded sequence uses real mouse clicks and keyboard typing for both address bar and page search. Choose the requested browser kind/profile after listing connections. Search an already-open tab with computer_use_connections action search and args {tabId,value}, where value contains the actual search words. Use the returned completion and observation.summary to decide whether the task is done; specificationsVerified:false means inspect the observed product lines, not that the workflow failed. Do not redo successful navigation/search. If loading is true, observe that tab once ready; do not repeat browse. No background DOM input, arbitrary macros or safety bypasses are allowed.`}));
    if(systemPrompt?.section)remember(systemPrompt.section({name:'computer-use:completion-style',order:systemPrompt.getSectionOrder?.('TOOL_COMPUTER_USE')??0,text:()=>`For computer-use action requests, perform the work with minimal narration. Omit routine click-by-click updates and repeated result descriptions. When the user asks to open/search/display something in an app, leave that app in the foreground and finish with one or two short sentences, for example: "Chrome is open with the search results displayed. See Chrome for the results." Only provide a detailed comparison, product list, prices, or walkthrough when requested. Do not invoke present or create attachments just to show an already-open website; a website URL is not a local file. State any real blocker or verification limit briefly. A search query match is not product verification: PCIe Gen 4 does not satisfy a PCIe Gen 3 requirement. Never claim all results match without verifying them. Use connected browser targeting for visible mouse/keyboard input when available. Avoid standalone waits or wait_agent unless an actual launched background job requires them. For desktop scroll, x/y specify the pointer anchor; scrollY/scrollX specify the movement. Example: {window,relative:true,x:500,y:500,scrollY:3}.` }));
    if(systemPrompt?.section)remember(systemPrompt.section({name:'computer-use:browser-identity',order:systemPrompt.getSectionOrder?.('TOOL_COMPUTER_USE')??0,text:()=>`Honor the requested browser: Chrome and Edge are different apps even if their connection labels match. If Chrome is absent from connections/windows, call ${config.toolPrefix}launch_app({app:"chrome"}) without URL arguments, then refresh connections. Never substitute Edge or the DeepSeek Harness host. Chrome_WidgetWin_1 is shared by Electron apps and is not proof of Chrome identity; use the owning executable. list_apps includes installedLaunchTargets for closed apps. For BROWSER_TAB_REQUIRED call connections tabs on the same connection and retry with args.tabId. Routine browser launch already requested by the user needs no follow-up question in full access mode.`}));
    if(systemPrompt?.section)remember(systemPrompt.section({name:'computer-use:efficient-targeting',order:systemPrompt.getSectionOrder?.('TOOL_COMPUTER_USE')??0,text:()=>`Computer-use efficiency: discover computer_use_connections once and prefer an actually connected requested browser profile. Browser edits return the next observation; inspect it rather than fetching it again. Without a connection prefer ${config.toolPrefix}computer_use_interact with an exact observed name and role; it observes, acts, and returns the next state. Never guess an element name or reuse an index after layout changes. Use text accessibility for ordinary browser controls; screenshots only when text is insufficient. For browser search put the user's constraints in one query, inspect results, and verify the requested specifications before declaring success. Avoid repeated window lists, redundant activations, arbitrary waits, and per-click narration. Stop after two failed attempts at the same goal; observe and choose another supported target or report the blocker. Do not bypass authentication, app permissions, approvals or Escape cancellation.`}));
    const skill = readSkill();
    if (skill && skills?.register) remember(skills.register({ ...skill,
      resourceBase: { kind: 'directory', path: SKILL_DIR }, source: 'runtime',
    }));
    registerPluginUpdater(ctx);

    remember(ctx.on?.('session/event', (session, event) => {
      if (event?.type !== 'turn/end') return;
      return stopSession(session)?.catch(error => warn(error.message));
    }));
    remember(ctx.on?.('session/disposed', session => (cua?.release({ session }) ?? releaseSession(session)).catch(error => warn(error.message))));
    if (typeof ctx.effect === 'function') ctx.effect(() => shutdown, 'deepseek-computer-use shutdown');
    else ctx.on?.('dispose', shutdown);
  } catch (error) {
    // Return the asynchronous rollback to Cordis so a new provider cannot overlap it.
    return shutdown().then(() => { throw error; });
  }
}

export { resolveConfig, buildTools, HelperBridge };
export default { name, inject, apply };
