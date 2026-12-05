// Private local builds never install an upstream release over workspace changes.
export async function probeRegistries() {
  return [{ registry: 'local-workspace', version: '0.1.0', elapsedMs: 0 }];
}
export function registerPluginUpdater() {}
