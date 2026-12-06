import { useState } from "react"
import { useLocation } from "react-router-dom"
import { prefersReducedMotion } from "./useReducedMotion"

export type CatalogImageKind = "product" | "box"

export function canShareCatalogImage() {
  return typeof document !== "undefined" &&
    typeof document.startViewTransition === "function" &&
    CSS.supports("view-transition-class: catalog-image") &&
    !prefersReducedMotion()
}

export function useCatalogCardMotion(kind: CatalogImageKind, id: string, slot: string, src?: string) {
  const { pathname, search, key: originKey } = useLocation()
  const [loaded, setLoaded] = useState<string>()
  const identity = JSON.stringify([kind, id, pathname, search, slot])
  const name = "catalog-" + identity.replace(/[^a-z0-9]/giu, (char) => "_" + char.codePointAt(0)?.toString(16) + "_")

  const state = src && loaded === src ? { catalogImage: { id, kind, src, name, originKey } } : undefined
  return {
    name: src ? name : undefined,
    linkProps: { state, viewTransition: Boolean(state && canShareCatalogImage()) },
    imageEvents: {
      onLoad: () => setLoaded(src),
      onError: () => setLoaded(undefined),
    },
  }
}

export function readCatalogImage(state: unknown) {
  if (!state || typeof state !== "object" || !("catalogImage" in state)) return undefined
  const image = state.catalogImage
  if (!image || typeof image !== "object") return undefined
  if (!("id" in image) || typeof image.id !== "string") return undefined
  if (!("kind" in image) || (image.kind !== "product" && image.kind !== "box")) return undefined
  if (!("src" in image) || typeof image.src !== "string") return undefined
  if (!("originKey" in image) || typeof image.originKey !== "string") return undefined
  if (!("name" in image) || typeof image.name !== "string" || !/^catalog-[a-z0-9_]+$/i.test(image.name)) return undefined
  return { id: image.id, kind: image.kind, src: image.src, name: image.name, originKey: image.originKey }
}

export function getCatalogImageName(state: unknown, kind: CatalogImageKind, id: string, src?: string) {
  const image = readCatalogImage(state)
  return image && image.id === id && image.kind === kind && image.src === src ? image.name : undefined
}
