/**
 * @module shared/cart/fly-to-cart
 * @purpose «المنتج بينتقل للسلة» (creative motion report B-H1): after a real add, a small round picture of the product
 *          flies in an arc from the button that was pressed to the header cart, and the cart takes it in with a nudge.
 * @rules - No change in Part A: the source is the button the customer just pressed (last pointerdown on a button/link,
 *          or the focused element for the keyboard), read before the product request starts. WeakRef is used when
 *          available; otherwise the focused element is used without retaining a DOM node.
 *        - The target is the element marked `data-cart-target` (the cart link in HeaderActions). Nothing flies when either
 *          end is missing or off-screen, or under prefers-reduced-motion (the badge pop in the header stays).
 *        - Web Animations API, transform and opacity only, one temporary node in <body> removed when it lands. No library.
 * @used-by useAddToCart
 */

const DURATION = 680
const SIZE = 56
const STEPS = 14

let lastPress: { element: WeakRef<Element>; at: number } | null = null

if (typeof document !== "undefined") {
  document.addEventListener(
    "pointerdown",
    (event) => {
      const element = event.target instanceof Element ? event.target.closest("button, a") : null
      if (element) {
        lastPress = typeof WeakRef === "function"
          ? { element: new WeakRef(element), at: performance.now() }
          : null
      }
    },
    { capture: true, passive: true },
  )
}

const visible = (rect: DOMRect) =>
  rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.right > 0 && rect.top < innerHeight && rect.left < innerWidth

/** Where the add started: the button just pressed (pointer) or focused (keyboard). Read it before any await. */
export function pressedRect(): DOMRect | null {
  const pressed = lastPress && performance.now() - lastPress.at < 1500
    ? lastPress.element.deref()
    : null
  const element = pressed ?? document.activeElement
  if (!element || element === document.body || !element.isConnected) return null
  const rect = element.getBoundingClientRect()
  return visible(rect) ? rect : null
}

const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/** easeInOutCubic: slow lift-off, fast middle, soft landing. */
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

export function flyToCart(from: DOMRect | null, imageUrl: string | null) {
  if (!from || prefersReducedMotion()) return
  const target = document.querySelector<HTMLElement>("[data-cart-target]")
  const to = target?.getBoundingClientRect()
  if (!target || !to || !visible(to)) return

  const start = { x: from.left + from.width / 2 - SIZE / 2, y: from.top + from.height / 2 - SIZE / 2 }
  const end = { x: to.left + to.width / 2 - SIZE / 2, y: to.top + to.height / 2 - SIZE / 2 }
  // The arc's control point: half way across, lifted above the higher end.
  const control = { x: (start.x + end.x) / 2, y: Math.min(start.y, end.y) - Math.max(80, Math.abs(end.x - start.x) * 0.15) }

  const node = document.createElement("span")
  node.setAttribute("aria-hidden", "true")
  Object.assign(node.style, {
    position: "fixed", // viewport coordinates: physical left/top on purpose (getBoundingClientRect is physical too)
    left: "0px",
    top: "0px",
    width: `${SIZE}px`,
    height: `${SIZE}px`,
    borderRadius: "9999px",
    border: "3px solid var(--color-brand-cream, #fbf5ea)",
    background: imageUrl
      ? `var(--color-brand-sand, #efe3cf) center / cover no-repeat url(${JSON.stringify(imageUrl)})`
      : "var(--color-brand-burgundy, #7a1f2b)",
    boxShadow: "0 10px 24px rgb(43 26 20 / 0.28)",
    pointerEvents: "none",
    zIndex: "80",
    willChange: "transform, opacity",
  })
  document.body.append(node)

  const frames: Keyframe[] = []
  for (let step = 0; step <= STEPS; step += 1) {
    const t = ease(step / STEPS)
    const u = 1 - t
    const x = u * u * start.x + 2 * u * t * control.x + t * t * end.x
    const y = u * u * start.y + 2 * u * t * control.y + t * t * end.y
    const p = step / STEPS
    // Grows a little as it lifts off, shrinks into the cart.
    const scale = p < 0.2 ? 0.6 + 2.5 * p : 1.1 - 0.75 * ((p - 0.2) / 0.8)
    frames.push({ transform: `translate(${x}px, ${y}px) scale(${scale.toFixed(3)})`, opacity: p > 0.88 ? (1 - p) / 0.12 : 1, offset: p })
  }

  node.animate(frames, { duration: DURATION, easing: "linear", fill: "both" }).finished.then(
    () => {
      node.remove()
      target.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.16)" }, { transform: "scale(0.96)" }, { transform: "scale(1)" }],
        { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      )
    },
    () => node.remove(),
  )
}
