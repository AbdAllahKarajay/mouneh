/**
 * @hook useAppMutation
 * @feature shared
 * @purpose One write: runs the mutation, invalidates exactly the given key prefixes, and shows a
 *          success toast. Errors are thrown to the dialog (ConfirmDialog / FormDialog show them).
 * @rules - No retry, no optimistic update. `invalidates` lists prefixes from queryKeys only.
 *        - A 409 also invalidates: the shown state is out of date.
 * @uses useMutation, queryKeys
 * @used-by feature mutation hooks
 */
import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query"
import { toast } from "sonner"

import { toApiError } from "@/shared/lib/api/api-error"

type AppMutationOptions<TInput, TResult> = {
  mutationFn: (input: TInput) => Promise<TResult>
  invalidates: (input: TInput) => readonly QueryKey[]
  successMessage?: string
  onSuccess?: (result: TResult, input: TInput) => void
}

export function useAppMutation<TInput, TResult>({
  mutationFn,
  invalidates,
  successMessage,
  onSuccess,
}: AppMutationOptions<TInput, TResult>) {
  const client = useQueryClient()
  const invalidate = (input: TInput) => {
    for (const queryKey of invalidates(input)) void client.invalidateQueries({ queryKey })
  }
  const mutation = useMutation({
    mutationFn,
    onSuccess: (result, input) => {
      onSuccess?.(result, input)
      invalidate(input)
      if (successMessage) toast.success(successMessage)
    },
    onError: (error, input) => {
      if (toApiError(error).kind === "conflict") invalidate(input)
    },
  })
  return { run: mutation.mutateAsync, isPending: mutation.isPending }
}
