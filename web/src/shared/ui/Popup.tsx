/**
 * @component Popup, PopupAction
 * @module shared/ui
 * @purpose Figma checkout popup: 520px card, radius 16, padding 30, burgundy title, text and actions at the end.
 * @rules Overlay is --b-overlay at 49%. `onClose` runs on Esc / outside click.
 *        Opens and closes with the shared dialog motion (m-overlay / m-dialog).
 * @used-by CheckoutPopups, MergeCartDialog
 * @spec Figma «إتمام طلب مناسبة» popups (تغيير الأسعار، خارج مكان الخدمة، الموعد غير متاح)
 */
import "@/shared/styles/b-tokens.css"
import "@/shared/styles/motion.css"
import type { ComponentProps, ReactNode } from "react"
import { Dialog } from "radix-ui"
import { cn } from "@/lib/utils"

type PopupProps = {
  open: boolean
  title: string
  description: ReactNode
  actions: ReactNode
  onClose: () => void
}

export function Popup({ open, title, description, actions, onClose }: PopupProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="m-overlay fixed inset-0 z-50 bg-(--b-overlay)/49" />
        <Dialog.Content className="fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100%-2rem)] w-[520px] max-w-[calc(100%-2rem)] flex-col gap-4 overflow-y-auto rounded-[16px] bg-(--b-surface) p-6 shadow-[0_20px_60px_rgb(0_0_0/0.35)] outline-none m-dialog sm:p-[30px] sm:pt-10">
          <Dialog.Title className="text-xl leading-tight font-bold text-brand-burgundy">{title}</Dialog.Title>
          <Dialog.Description className="text-base leading-[22px] font-light text-(--b-text-soft)">
            {description}
          </Dialog.Description>
          <div className="mt-4 flex flex-wrap justify-end gap-2.5">{actions}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

type PopupActionProps = ComponentProps<"button"> & { variant?: "primary" | "outline" }

export function PopupAction({ variant = "primary", className, ...props }: PopupActionProps) {
  return (
    <button
      type="button"
      className={cn(
        "h-10 min-w-[133px] rounded-[10px] px-5 text-base leading-none transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange",
        variant === "primary"
          ? "bg-brand-burgundy text-(--b-on-primary)"
          : "border border-brand-burgundy bg-brand-cream text-brand-ink",
        className,
      )}
      {...props}
    />
  )
}
