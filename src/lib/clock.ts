// Count active milliseconds only. Keep fractions between pauses within this page.
export class ActiveClock {
  constructor(private readonly duration = 180) {}
  private last: number | null = null;
  private remainder = 0;
  start(now: number) {
    this.last = now;
  }
  stop() {
    this.last = null;
  }
  read(now: number) {
    if (this.last === null || now <= this.last) return 0;
    const elapsed = this.remainder + now - this.last;
    this.last = now;
    this.remainder = elapsed % 1000;
    return Math.min(this.duration, Math.floor(elapsed / 1000));
  }
}
