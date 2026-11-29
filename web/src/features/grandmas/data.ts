export type GrandmaProfile = {
  id: string
  name: string
  description: string
  rating: number
  productsCount: number
}

const DESCRIPTION = "الأكل من إيدين تيتة أم أحمد إلو لذة خاصة"

function make(id: string, name: string): GrandmaProfile {
  return { id, name, description: DESCRIPTION, rating: 4.9, productsCount: 26 }
}

export const GRANDMAS_LIST: readonly GrandmaProfile[] = [
  make("um-hamza-1", "تيتة أم حمزة"),
  make("um-ahmad-1", "تيتة أم أحمد"),
  make("um-alaa-1", "تيتة أم علاء"),
  make("um-obeida-1", "تيتة أم عبيدة"),
  make("um-hamza-2", "تيتة أم حمزة"),
  make("um-ahmad-2", "تيتة أم أحمد"),
  make("um-alaa-2", "تيتة أم علاء"),
  make("um-obeida-2", "تيتة أم عبيدة"),
]