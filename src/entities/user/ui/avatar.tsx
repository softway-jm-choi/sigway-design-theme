import { UserRound } from 'lucide-react'

import { cn } from '@/shared/lib/cn'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/ui/avatar'

// iconClassName: 사진이 없을 때 보이는 사람 아이콘 크기 (큰 아바타에서 키운다)
type UserAvatarProps = {
  name: string
  avatarUrl?: string | null
  className?: string
  iconClassName?: string
}

// 프로필 사진이 있으면 사진, 없거나 읽지 못하면 작은 사람 아이콘
export function UserAvatar({ name, avatarUrl = null, className, iconClassName }: UserAvatarProps) {
  return (
    <Avatar className={cn('size-8', className)}>
      {avatarUrl === null ? null : <AvatarImage src={avatarUrl} alt={name} />}
      <AvatarFallback role="img" aria-label={name} className="bg-muted text-fg-2">
        <UserRound aria-hidden className={cn('size-4', iconClassName)} />
      </AvatarFallback>
    </Avatar>
  )
}
