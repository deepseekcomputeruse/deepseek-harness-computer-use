// Evaluation boundary only. Never register a vendor's input/evaluate tools in DSH.
const fields = {
  vionix: {
    chrome_status: [], chrome_list_tabs: [],
    chrome_read_page: ['tabId', 'viewportOnly', 'includeText', 'maxElements', 'maxTextLength'],
    chrome_find_elements: ['tabId', 'query', 'role', 'limit'],
  },
  'dsh-chrome-use': {
    tabs: [], claim: ['tabId'], release: ['tabId'],
    snapshot: ['tabId', 'format', 'maxElements'],
    find: ['tabId', 'name', 'role', 'maxResults'],
  },
};

export function guardReadCall(vendor, method, args = {}, signal) {
  signal?.throwIfAborted();
  const keys = fields[vendor]?.[method];
  if (!keys || !args || typeof args !== 'object' || Array.isArray(args) ||
      Object.keys(args).some(k => !keys.includes(k))) throw new Error('OBSERVATION_ONLY: vendor input and arbitrary evaluation are disabled');
  if (keys.includes('tabId') && (!Number.isSafeInteger(args.tabId) || args.tabId < 1)) throw new Error('EXPLICIT_TAB_REQUIRED');
  return structuredClone(args);
}

export function readOnlyCaller(vendor, transport) {
  return async (method, args = {}, signal) => {
    const safe = guardReadCall(vendor, method, args, signal);
    const result = await transport(method, safe, signal);
    signal?.throwIfAborted();
    return result;
  };
}
