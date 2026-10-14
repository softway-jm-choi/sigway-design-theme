import { ReadableStream, TransformStream, WritableStream } from 'node:stream/web'

// jsdom의 VM에는 일부 Web Streams 전역이 없다. MSW를 불러오기 전에 Node 구현으로 채운다.
for (const [name, value] of Object.entries({ ReadableStream, TransformStream, WritableStream })) {
  if (!(name in globalThis)) {
    Object.defineProperty(globalThis, name, { value, writable: true, configurable: true })
  }
}
