import { useEffect, useState } from "react"

type PageQuery = {
  hasNextPage: boolean
  isFetching: boolean
  isError: boolean
  isFetchNextPageError: boolean
  fetchNextPage: (options?: { cancelRefetch?: boolean }) => Promise<unknown>
  refetch: () => Promise<unknown>
}

export function usePageEnd(query: PageQuery, eager = false) {
  const [lastItem, setLastItem] = useState<HTMLElement | null>(null)
  const { hasNextPage, isFetching, isError, fetchNextPage } = query

  useEffect(() => {
    if (!hasNextPage || isFetching || isError) return

    const load = () => void fetchNextPage({ cancelRefetch: false })
    if (eager || typeof IntersectionObserver === "undefined") {
      load()
      return
    }

    if (!lastItem) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(({ isIntersecting }) => isIntersecting)) load()
    }, { rootMargin: "360px 0px" })
    observer.observe(lastItem)
    return () => observer.disconnect()
  }, [eager, fetchNextPage, hasNextPage, isError, isFetching, lastItem])

  return {
    pageEnd: setLastItem,
    retry: query.isFetchNextPageError ? query.fetchNextPage : query.refetch,
  }
}
