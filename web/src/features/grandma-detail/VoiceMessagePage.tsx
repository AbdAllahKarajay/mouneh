import { Link, useParams } from "react-router-dom"
import { apiErrorMessage } from "@/api/contract"
import { ServicePage } from "@/components/shared/ApiForm"
import { ROUTES } from "@/lib/routes"
import { useVoiceMessage } from "./api"

export function VoiceMessagePage() {
  const { uuid = "" } = useParams()
  const message = useVoiceMessage(uuid)
  return <ServicePage title={message.data?.title ?? "رسالة صوتية من الجدّة"}>
    {message.isPending && <p role="status">جاري تحميل الرسالة…</p>}
    {message.isError && <p role="alert">{apiErrorMessage(message.error)}</p>}
    {message.data && <>
      <Link to={ROUTES.grandma(message.data.grandma.id)} className="underline">{message.data.grandma.name}</Link>
      <audio controls preload="metadata" src={message.data.audio_url} className="max-w-full" />
    </>}
  </ServicePage>
}
