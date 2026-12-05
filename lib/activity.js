/** Keep the visible activity indicator alive while a turn is using the desktop. */
export class ActivityLease {
  #timer;
  #stopped = false;
  #renew;
  #interval;
  #onError;
  constructor(renew, { intervalMs = 2000, onError = () => {} } = {}) {
    this.#renew = renew;
    this.#interval = intervalMs;
    this.#onError = onError;
  }
  start() {
    if (this.#stopped || this.#timer) return;
    this.#timer = setTimeout(async () => {
      this.#timer = undefined;
      if (this.#stopped) return;
      try { await this.#renew(); }
      catch (error) { this.stop(); this.#onError(error); return; }
      this.start();
    }, this.#interval);
    this.#timer.unref?.();
  }
  stop() {
    this.#stopped = true;
    clearTimeout(this.#timer);
    this.#timer = undefined;
  }
}
