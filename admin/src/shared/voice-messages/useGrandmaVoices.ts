/**
 * @hook useGrandmaVoices, useSaveGrandmaVoice
 * @feature shared
 * @purpose One grandma's voice recordings and their save (add / edit), plus the audio upload.
 * @data voiceMessagesApi; a null grandma id disables the query.
 * @rules Saving refetches that grandma's recordings only. Uploads change no cache.
 * @uses useApiQuery, useAppMutation, queryKeys.grandmas.voiceMessages
 * @used-by GrandmaVoicesDialog
 */
import { useApiQuery } from "@/shared/hooks/useApiQuery"
import { useAppMutation } from "@/shared/hooks/useAppMutation"
import { sharedLabels } from "@/shared/labels"
import { QUERY_POLICY } from "@/shared/lib/query/query-config"
import { queryKeys } from "@/shared/lib/query/query-keys"
import { voiceMessagesApi, type VoiceMessageInput } from "@/shared/voice-messages/voice-messages"

export function useGrandmaVoices(grandmaId: string | null) {
  return useApiQuery({
    queryKey: queryKeys.grandmas.voiceMessages(grandmaId ?? ""),
    queryFn: (signal) => voiceMessagesApi.list(grandmaId ?? "", signal),
    policy: QUERY_POLICY.detail,
    enabled: grandmaId !== null,
  })
}

export function useSaveGrandmaVoice(grandmaId: string) {
  const save = useAppMutation({
    mutationFn: ({ id, body }: { id: string | null; body: VoiceMessageInput }) => voiceMessagesApi.save(grandmaId, id, body),
    invalidates: () => [queryKeys.grandmas.voiceMessages(grandmaId)],
    successMessage: sharedLabels.toasts.saved,
  })
  return { save: save.run, upload: voiceMessagesApi.uploadAudio }
}
