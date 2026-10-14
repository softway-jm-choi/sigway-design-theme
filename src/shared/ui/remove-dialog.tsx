'use client'

import { Trash2 } from 'lucide-react'
import { useState, type ReactElement } from 'react'

import { COMMON_MESSAGES } from '@/shared/messages/common'
import { Button } from './button'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from './context-menu'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './dialog'
import { IconButton } from './icon-button'

const CANCEL = COMMON_MESSAGES.cancel

type RemoveText = { title: string; warning: string; confirm: string }

type RemoveDialogProps = {
  // 묻는 말 · 무엇이 함께 지워지는지(또는 지울 조건) · 지우기 버튼 이름
  text: RemoveText
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

/** 지우기 확인 (폴더·프로젝트·피드백·의견): 무엇이 함께 지워지는지 알리고 한 번 더 묻는다. 버튼(RemoveButton)·우클릭 메뉴(RemoveMenu)가 함께 쓴다 */
export function RemoveDialog({ text, open, onOpenChange, onConfirm }: RemoveDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="rounded-xl bg-menu sm:max-w-sm">
        <DialogHeader>
          {/* 묻는 말에 긴 이름(폴더·문서)이 끼어도 창 밖으로 넘치지 않게 아무 데서나 줄을 바꾼다 */}
          <DialogTitle className="text-base leading-snug wrap-anywhere">{text.title}</DialogTitle>
          <DialogDescription className="text-sm wrap-anywhere text-fg-2">
            {text.warning}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" size="sm">
              {CANCEL}
            </Button>
          </DialogClose>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => {
              onOpenChange(false)
              onConfirm()
            }}
          >
            {text.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

type RemoveButtonProps = {
  // 버튼 이름(툴팁) · 확인 창 글
  text: RemoveText & { label: string }
  onConfirm: () => void
}

/** 지우기 아이콘 버튼: 누르면 확인 창을 띄우고, 확인해야 지운다 */
export function RemoveButton({ text, onConfirm }: RemoveButtonProps) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <IconButton
        label={text.label}
        icon={Trash2}
        onClick={() => {
          setOpen(true)
        }}
      />
      <RemoveDialog text={text} open={open} onOpenChange={setOpen} onConfirm={onConfirm} />
    </>
  )
}

type RemoveMenuProps = RemoveButtonProps & {
  // false면 메뉴 없이 줄만 그린다 (권한이 없을 때)
  enabled: boolean
  // 우클릭할 줄 (ref를 받는 요소 하나)
  children: ReactElement
}

/** 줄 우클릭 메뉴의 지우기: 고르면 확인 창을 띄우고, 확인해야 지운다 */
export function RemoveMenu({ text, onConfirm, enabled, children }: RemoveMenuProps) {
  const [open, setOpen] = useState(false)
  if (!enabled) return children
  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
        <ContextMenuContent className="w-40">
          <ContextMenuItem
            variant="destructive"
            onSelect={() => {
              setOpen(true)
            }}
          >
            <Trash2 aria-hidden />
            {text.label}
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <RemoveDialog text={text} open={open} onOpenChange={setOpen} onConfirm={onConfirm} />
    </>
  )
}
