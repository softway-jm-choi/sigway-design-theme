import Link from 'next/link'

import { ROUTES } from '@/shared/config/routes'
import { COMMON_MESSAGES } from '@/shared/messages/common'
import { Button } from '@/shared/ui/button'

const TEXT = COMMON_MESSAGES.notFound

export function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">{TEXT.title}</h1>
      <p className="text-muted-foreground">{TEXT.description}</p>
      <Button asChild>
        <Link href={ROUTES.home}>{TEXT.action}</Link>
      </Button>
    </main>
  )
}
