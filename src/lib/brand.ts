export function rebrandStoredCopy(value: string) {
  return value
    .replaceAll("DeliverGuard", "MailDNSCheck")
    .replaceAll("deliverguard", "maildnscheck")
    .replaceAll("getdeliverguard.com", "maildnscheck.com");
}
