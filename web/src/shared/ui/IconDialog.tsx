/**
 * @component IconDialog, DialogButton
 * @module shared/ui
 * @purpose Figma account dialog: cream card (radius 22, 1px --b-stroke), close X at the end, icon circle, centered title.
 * @rules Overlay --b-overlay at 49%. The X is DialogCloseButton (shared with OrderPlacedDialog). Scrolls inside the viewport. `tone` colors the icon circle (burgundy tint / sand /
 *        olive = success, title included). `confirm` = the confirmation layout: roomier padding and 50px bold buttons.
 *        Opens and closes with the shared dialog motion (m-overlay / m-dialog, exit included).
 * @used-by CancelOrderDialog, ReviewDialog, account dialogs, LogoutDialog, CancelSubscriptionDialog
 * @spec Figma «Dialog» (إلغاء الطلب 440، تقييم المنتجات 520، تسجيل الخروج / طلب إلغاء الاشتراك / تم إرسال الطلب 440)
 */
import "@/shared/styles/b-tokens.css"
import "@/shared/styles/motion.css"
import type { ComponentProps, ComponentType, ReactNode, SVGProps } from "react"
import { LoaderCircle, X } from "lucide-react"
import { Dialog } from "radix-ui"
import { cn } from "@/lib/utils"

type IconDialogProps = {
  open: boolean
  onClose: () => void
  icon: ComponentType<SVGProps<SVGSVGElement>>
  tone?: "burgundy" | "sand" | "olive"
  title: string
  description?: ReactNode
  wide?: boolean
  confirm?: boolean
  children: ReactNode
}

export function IconDialog({ open, onClose, icon: Icon, tone = "sand", title, description, wide, confirm, children }: IconDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="m-overlay fixed inset-0 z-50 bg-(--b-overlay)/49" />
        <Dialog.Content
          aria-describedby={description ? undefined : ""}
          className={cn(
            "fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100%-2rem)] max-w-[calc(100%-2rem)] flex-col items-center overflow-y-auto rounded-[22px] border border-(--b-stroke) bg-brand-cream p-4 shadow-[0_16px_55px_rgb(83_60_37/0.125)] outline-none m-dialog sm:p-6",
            wide ? "w-[520px]" : "w-[440px]",
            confirm && "p-5 sm:px-7 sm:pt-[38px] sm:pb-7",
          )}
        >
          <DialogCloseButton />
          <span
            className={cn(
              "grid shrink-0 place-items-center rounded-full",
              confirm ? "size-[78px]" : "size-[72px]",
              tone === "olive" ? "bg-brand-olive/18 text-brand-olive" : "text-brand-burgundy",
              tone === "burgundy" && "bg-brand-burgundy/10",
              tone === "sand" && "bg-brand-sand",
            )}
          >
            <Icon className="size-9" strokeWidth={1.6} aria-hidden="true" />
          </span>
          <Dialog.Title
            className={cn("mt-4 text-center text-[22px] leading-tight font-bold", tone === "olive" ? "text-brand-olive" : "text-brand-burgundy")}
          >
            {title}
          </Dialog.Title>
          {description && (
            <Dialog.Description asChild>
              <div className="mt-3 flex flex-col gap-2 text-center text-base leading-snug font-light text-(--b-text-subtle)">
                {description}
              </div>
            </Dialog.Description>
          )}
          <div className="mt-5 w-full">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** The dialog X: same corner (top, inline end) and size in every B dialog, out of the header flow so a long title never moves it. */
export function DialogCloseButton({ label = "إغلاق" }: { label?: string }) {
  return (
    <Dialog.Close
      aria-label={label}
      className="absolute end-4 top-4 z-10 grid size-9 place-items-center rounded-full text-(--b-text-subtle) outline-none hover:bg-brand-sand focus-visible:ring-2 focus-visible:ring-brand-orange"
    >
      <X className="size-5" aria-hidden="true" />
    </Dialog.Close>
  )
}

type DialogButtonProps = ComponentProps<"button"> & { variant?: "primary" | "outline"; large?: boolean; loading?: boolean }

export function DialogButton({ variant = "primary", large, loading, disabled, className, children, ...props }: DialogButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-[10px] px-4 text-base leading-none font-normal transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" ? "bg-brand-burgundy text-(--b-on-primary)" : "border border-brand-burgundy text-brand-burgundy",
        large && "min-h-[50px] text-lg font-bold",
        className,
      )}
      {...props}
    >
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}
