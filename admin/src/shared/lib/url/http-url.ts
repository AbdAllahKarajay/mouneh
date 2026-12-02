/**
 * @module http-url
 * @feature shared
 * @purpose Client check for a media link: an absolute http(s) URL. The Backend accepts both (its
 *          local storage returns http://localhost links, production returns https).
 * @used-by BoxImagesDialog, VoiceMessageFormDialog
 */
export function isHttpUrl(value: string): boolean {
  try {
    const { protocol, hostname } = new URL(value)
    return (protocol === "http:" || protocol === "https:") && hostname !== "" && !/\s/.test(value)
  } catch {
    return false
  }
}
