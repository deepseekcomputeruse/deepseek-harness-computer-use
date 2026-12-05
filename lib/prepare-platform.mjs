import {ensurePrepared as windowsPrepared, BIN_DIR, findCompiler} from './build-helper.mjs';
import {ensureMacPrepared} from './build-macos.mjs';
export {BIN_DIR, findCompiler};
export function ensurePrepared(options = {}) {
  if (process.platform === 'darwin') return ensureMacPrepared(options);
  return windowsPrepared(options);
}
