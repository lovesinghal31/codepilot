export class Stopwatch {
  private readonly start = performance.now()
  stop() {
    return Math.round(performance.now() - this.start)
  }
}
