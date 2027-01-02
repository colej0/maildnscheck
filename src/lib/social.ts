import { appUrl } from "@/lib/env";

export const SOCIAL_IMAGE_ALT = "MailDNSCheck — free SPF, DKIM & DMARC checker and email deliverability monitor";

export function socialImage() {
  return {
    url: appUrl() + "/og-image.png",
    width: 1200,
    height: 630,
    type: "image/png",
    alt: SOCIAL_IMAGE_ALT,
  };
}
