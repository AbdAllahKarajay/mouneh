/** Batches nearby refreshes and retains one later refresh if changes arrive during a request. */
export function createRefreshBatch<T>(
  refresh: (value: T) => Promise<void>, merge: (previous: T, next: T) => T, delay = 100,
) {
  type Job = { value: T; resolve: () => void; done: Promise<void> }
  let pending: Job | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let running = false

  function schedule() {
    if (timer !== undefined || running || !pending) return
    timer = setTimeout(() => void flush(), delay)
  }

  async function flush() {
    timer = undefined
    const job = pending
    if (!job) return
    pending = undefined
    running = true
    try {
      await refresh(job.value)
    } catch {
      // The query owns the error state and can retry on the next event or poll.
    } finally {
      running = false
      job.resolve()
      schedule()
    }
  }

  return {
    enqueue(value: T) {
      if (pending) {
        pending.value = merge(pending.value, value)
        return pending.done
      }
      let resolve = () => {}
      const done = new Promise<void>((complete) => { resolve = complete })
      pending = { value, resolve, done }
      schedule()
      return done
    },
    cancel() {
      clearTimeout(timer)
      timer = undefined
      pending?.resolve()
      pending = undefined
    },
  }
}
