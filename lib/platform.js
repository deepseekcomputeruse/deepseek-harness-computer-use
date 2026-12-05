/** Platform selection is explicit: an unsupported OS must never fall back to input. */
export function desktopPlatform(platform = process.platform) {
  if (platform === 'win32') return 'windows';
  if (platform === 'darwin') return 'macos';
  throw new Error('Computer Use supports Windows and macOS only');
}
export function selectionModifier(platform = process.platform) {
  return desktopPlatform(platform) === 'macos' ? 'Command' : 'Control_L';
}
export function cleanNativeEnvironment(extra = {}, base = process.env) {
  const blocked = /^(?:NODE_OPTIONS|ELECTRON_RUN_AS_NODE|ELECTRON_NO_ATTACH_CONSOLE|VSCODE_INSPECTOR_OPTIONS|DYLD_.*)$/i;
  return Object.fromEntries(Object.entries({...base,...extra}).filter(([key]) => !blocked.test(key)));
}
