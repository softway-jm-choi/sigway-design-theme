// jsdom에는 IntersectionObserver가 없다. 지켜보는 요소를 모아 두고 intersectAll()로 화면에 들어온 것처럼 알린다
const observers = new Set<FakeObserver>()

class FakeObserver {
  readonly root = null
  readonly rootMargin = ''
  readonly scrollMargin = ''
  readonly thresholds = []
  private readonly targets = new Set<Element>()

  constructor(private readonly callback: IntersectionObserverCallback) {
    observers.add(this)
  }

  observe(target: Element) {
    this.targets.add(target)
  }

  unobserve(target: Element) {
    this.targets.delete(target)
  }

  disconnect() {
    this.targets.clear()
    observers.delete(this)
  }

  takeRecords() {
    return []
  }

  fire() {
    const entries = [...this.targets].map((target) => ({
      target,
      isIntersecting: true,
      intersectionRatio: 1,
      time: 0,
      boundingClientRect: target.getBoundingClientRect(),
      intersectionRect: target.getBoundingClientRect(),
      rootBounds: null,
    }))
    if (entries.length > 0) this.callback(entries, this)
  }
}

export function installObserver(): void {
  globalThis.IntersectionObserver = FakeObserver
}

export function intersectAll(): void {
  for (const observer of observers) observer.fire()
}
