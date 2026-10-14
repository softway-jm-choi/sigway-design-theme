// 리렌더 회귀 테스트용: 컴포넌트가 실제로 다시 그려진 횟수를 센다 (react.md §2).
// Profiler는 자식이 bailout해도 onRender를 부르므로 쓸 수 없다. 그래서 React DevTools가 쓰는 전역 훅으로
// 커밋마다 파이버 트리를 보고 "이번 커밋에 렌더 함수가 돈" 컴포넌트만 센다.
// react-dom보다 먼저 설치돼야 하므로 setup.ts가 맨 처음 import한다

type ComponentType = { name?: string; displayName?: string; render?: ComponentType }
type Fiber = {
  tag: number
  type: ComponentType | string | null
  flags: number
  alternate: Fiber | null
  child: Fiber | null
  sibling: Fiber | null
}
type FiberRoot = { current: Fiber }
type DevtoolsHook = {
  supportsFiber: boolean
  isDisabled: boolean
  renderers: Map<number, object>
  inject: () => number
  onCommitFiberRoot: (rendererId: number, root: FiberRoot) => void
  onCommitFiberUnmount: () => void
  onPostCommitFiberRoot: () => void
  setStrictMode: () => void
  checkDCE: () => void
}

declare global {
  var __REACT_DEVTOOLS_GLOBAL_HOOK__: DevtoolsHook | undefined
}

// React 파이버 종류: 함수 · 클래스 · forwardRef · 비교 없는 memo
const COMPONENT_TAGS = new Set([0, 1, 11, 15])
// 이번 렌더에서 렌더 함수를 실제로 부른 파이버 표시 (bailout하면 붙지 않는다)
const PERFORMED_WORK = 1
const RENDERER_ID = 1

const roots = new Set<FiberRoot>()
// 지난 커밋의 트리에 있던 파이버. 그대로 남은(이번에 손대지 않은) 파이버는 이전 표시를 들고 있어 빼야 한다
const seen = new WeakMap<FiberRoot, Set<Fiber>>()
const counters = new Map<string, number>()

function nameOf(fiber: Fiber): string | undefined {
  const { type } = fiber
  if (type === null || typeof type === 'string') return undefined
  return type.displayName ?? type.name ?? type.render?.displayName ?? type.render?.name
}

function fibersOf(root: FiberRoot): Fiber[] {
  const out: Fiber[] = []
  const stack = [root.current]
  for (let fiber = stack.pop(); fiber !== undefined; fiber = stack.pop()) {
    out.push(fiber)
    if (fiber.sibling !== null) stack.push(fiber.sibling)
    if (fiber.child !== null) stack.push(fiber.child)
  }
  return out
}

function onCommit(root: FiberRoot): void {
  roots.add(root)
  if (counters.size === 0) return
  const before = seen.get(root) ?? new Set()
  const fibers = fibersOf(root)
  for (const fiber of fibers) {
    if (before.has(fiber) || !COMPONENT_TAGS.has(fiber.tag)) continue
    const rendered = fiber.alternate === null || (fiber.flags & PERFORMED_WORK) === PERFORMED_WORK
    const name = nameOf(fiber)
    if (!rendered || name === undefined) continue
    const count = counters.get(name)
    if (count !== undefined) counters.set(name, count + 1)
  }
  seen.set(root, new Set(fibers))
}

globalThis.__REACT_DEVTOOLS_GLOBAL_HOOK__ ??= {
  supportsFiber: true,
  isDisabled: false,
  renderers: new Map(),
  inject: () => RENDERER_ID,
  onCommitFiberRoot: (_rendererId, root) => {
    onCommit(root)
  },
  onCommitFiberUnmount: () => undefined,
  onPostCommitFiberRoot: () => undefined,
  setStrictMode: () => undefined,
  checkDCE: () => undefined,
}

/**
 * 지금부터 name 컴포넌트(함수 이름·displayName)가 다시 그려진 횟수를 센다. 처음 그리는 것(mount)도 센다.
 * const renders = countRenders('LoadMoreLine'); …; expect(renders()).toBe(0)
 */
export function countRenders(name: string): () => number {
  if (counters.size === 0) for (const root of roots) seen.set(root, new Set(fibersOf(root)))
  counters.set(name, 0)
  return () => counters.get(name) ?? 0
}

/** 테스트가 끝나면 세던 것을 비운다 (setup.ts afterEach) */
export function resetRenderCounts(): void {
  counters.clear()
  roots.clear()
}
