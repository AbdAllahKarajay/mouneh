type Page<T> = {
  data: T[]
  meta: { page: number; total_pages: number }
}

export function nextPage({ meta }: Page<unknown>) {
  return meta.page < meta.total_pages ? meta.page + 1 : undefined
}

export async function collectPages<T>(load: (page: number) => Promise<Page<T>>) {
  const first = await load(1)
  const items = [...first.data]
  const batchSize = 3

  // Complete option lists need every page. Bound concurrency and retain server order.
  for (let start = 2; start <= first.meta.total_pages; start += batchSize) {
    const count = Math.min(batchSize, first.meta.total_pages - start + 1)
    const pages = await Promise.all(Array.from({ length: count }, (_, index) => load(start + index)))
    for (const page of pages) items.push(...page.data)
  }

  return items
}
