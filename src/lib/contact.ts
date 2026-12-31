/** "+91 9984999909" becomes a tap-to-call link. */
export function phoneLink(phone: string) {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}

/** Opens a WhatsApp chat. The number needs its country code. */
export function whatsappLink(phone: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}`;
}
