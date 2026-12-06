import { cloneElement, useContext, type ImgHTMLAttributes, type ReactElement } from "react"
import { UNSAFE_ViewTransitionContext } from "react-router-dom"
import { canShareCatalogImage, readCatalogImage } from "./catalog-image"

export function CatalogImageTransition({ name, children }: {
  name?: string
  children: ReactElement<ImgHTMLAttributes<HTMLImageElement>>
}) {
  // The Router's public hook matches pathnames. The two history entries identify
  // the exact card to capture, including on a POP back to a page with duplicates.
  const transition = useContext(UNSAFE_ViewTransitionContext)
  if (!name || !transition.isTransitioning) return children

  const { currentLocation, nextLocation } = transition
  if (!currentLocation || !nextLocation || currentLocation.pathname === nextLocation.pathname) return children

  const incoming = readCatalogImage(nextLocation.state)
  const outgoing = readCatalogImage(currentLocation.state)
  const selected = incoming?.originKey === currentLocation.key ? incoming
    : outgoing?.originKey === nextLocation.key ? outgoing : undefined

  if (selected?.name !== name || !canShareCatalogImage()) return children

  return cloneElement(children, {
    className: [children.props.className, "catalog-image-capture"].filter(Boolean).join(" "),
    style: { ...children.props.style, viewTransitionName: name },
  })
}
