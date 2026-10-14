import type { ComponentProps } from 'react'

type ExternalLinkProps = Omit<ComponentProps<'a'>, 'target' | 'rel'>

/** 바깥 사이트 링크는 이것 하나로 만든다: 새 창 + 우리 창·주소를 넘기지 않음 (security.md H5) */
export function ExternalLink(props: ExternalLinkProps) {
  return <a {...props} target="_blank" rel="noopener noreferrer" />
}
