import { assertArguments } from './parameters.js';
import { setTimeout as delay } from 'node:timers/promises';

/** Development-only acceptance fixture. Every step uses the normal tool gates. */
export function createPlaygroundPreview(execute, scopeSignal) {
  const parameters = { type: 'object', required: ['window'], properties: {
    window: { type: 'object', required: ['id'], properties: { id: { type: 'integer' } }, additionalProperties: true },
    durationSeconds: { type: 'integer', minimum: 1, maximum: 90 },
  } };
  return {
    name: 'computer_use_playground_preview',
    description: 'Development acceptance test only. For the local Computer Use Playground in Chrome, visibly alternate harmless Start test / Test text clicks for up to 90 seconds, until the user physically presses Escape. Uses normal tool authorization and cancellation. Never injects Escape. After userStopped=true, stop all computer use for this turn.',
    parameters,
    isConcurrencySafe: () => false,
    output: { schema: { type: 'object', additionalProperties: true }, render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }] },
    async execute(args, exec) {
      assertArguments(parameters, args);
      const seconds = args.durationSeconds ?? 60;
      if (!Number.isInteger(seconds) || seconds < 1 || seconds > 90) throw new Error('durationSeconds must be 1..90');
      const signal = scopeSignal(exec);
      const started = Date.now();
      let clicks = 0, lastActionAt = null;
      try {
        while (Date.now() - started < seconds * 1000) {
          signal?.throwIfAborted();
          const state = await execute('get_window_state', { window: args.window, include_text: true, include_screenshot: false }, exec);
          if (!/Computer Use Playground/.test(state.window?.title || '') ||
              !/chrome/i.test(JSON.stringify(state.window?.app || ''))) throw new Error('Preview is restricted to the Chrome playground fixture');
          const elements = state.accessibility?.elements || [];
          const start = elements.find(e => e.name === 'Start test' && /button/i.test(e.role));
          const input = elements.find(e => e.name === 'Test text' && /edit/i.test(e.role));
          if (!start || !input) throw new Error('Playground controls are not visible; return to the top of the fixture first');
          const target = clicks % 2 === 0 ? start : input;
          await execute('click', { window: state.window, element_index: target.index }, exec);
          clicks++;
          lastActionAt = new Date().toISOString();
          await delay(350, undefined, { signal });
        }
        return { userStopped: false, timedOut: true, clicks, lastActionAt, elapsedMs: Date.now() - started };
      } catch (error) {
        if (['cancelled_by_user', 'turn_stopped'].includes(error.code) && /physical Escape/i.test(error.message)) {
          return { userStopped: true, reason: 'physical_escape', clicks, lastActionAt,
            cancellationObservedAt: new Date().toISOString(), elapsedMs: Date.now() - started,
            instruction: 'Stop all computer use in this turn. Do not retry.' };
        }
        if (['focus_failed', 'pointer_intercepted_by_foreign_window'].includes(error.code)) {
          return { userStopped: false, interrupted: true, reason: error.code, clicks, lastActionAt,
            instruction: 'The operator or another window changed focus or the pointer. Stop this preview; do not retry without a new user request.' };
        }
        throw error;
      }
    },
  };
}
