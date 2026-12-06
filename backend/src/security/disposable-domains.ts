/**
 * Curated blocklist of disposable, temporary, and forwarding email providers.
 *
 * This is intentionally static and versioned with the codebase. Organizations
 * can extend it at runtime with DISPOSABLE_EMAIL_EXTRA_DOMAINS (comma separated)
 * without shipping a new build.
 */
export const DISPOSABLE_EMAIL_DOMAINS: ReadonlySet<string> = new Set([
  "10minutemail.com",
  "10minutemail.net",
  "1secmail.com",
  "1secmail.net",
  "1secmail.org",
  "20minutemail.com",
  "33mail.com",
  "anonbox.net",
  "binkmail.com",
  "bobmail.info",
  "burnermail.io",
  "chammy.info",
  "cool.fr.nf",
  "courriel.fr.nf",
  "devnullmail.com",
  "discard.email",
  "dispostable.com",
  "dropmail.me",
  "emailfake.com",
  "emailondeck.com",
  "fakeinbox.com",
  "generator.email",
  "getairmail.com",
  "getnada.com",
  "grr.la",
  "guerrillamail.biz",
  "guerrillamail.com",
  "guerrillamail.de",
  "guerrillamail.info",
  "guerrillamail.net",
  "guerrillamail.org",
  "guerrillamailblock.com",
  "harakirimail.com",
  "inboxkitten.com",
  "jetable.fr.nf",
  "jetable.org",
  "letthemeatspam.com",
  "mail-temp.com",
  "mailcatch.com",
  "maildrop.cc",
  "mailinator.com",
  "mailinator.net",
  "mailinator2.com",
  "mailinater.com",
  "mailnesia.com",
  "mailnull.com",
  "mailpoof.com",
  "mailsac.com",
  "mailtemp.net",
  "mailtothis.com",
  "mega.zik.dj",
  "mintemail.com",
  "mohmal.com",
  "moncourrier.fr.nf",
  "monemail.fr.nf",
  "monmail.fr.nf",
  "mytrashmail.com",
  "nomail.xl.cx",
  "nospam.ze.tc",
  "notmailinator.com",
  "pokemail.net",
  "reallymymail.com",
  "reconmail.com",
  "safetymail.info",
  "sendspamhere.com",
  "sharklasers.com",
  "sogetthis.com",
  "spam.la",
  "spam.su",
  "spam4.me",
  "spambooger.com",
  "spamex.com",
  "spamfree.eu",
  "spamfree24.org",
  "spamgourmet.com",
  "spamherelots.com",
  "spamhereplease.com",
  "spamify.com",
  "spammehere.com",
  "spammehere.net",
  "spamspot.com",
  "spamthis.co.uk",
  "spamthisplease.com",
  "spamtrail.com",
  "speed.1s.fr",
  "streetwisemail.com",
  "superrito.com",
  "suremail.info",
  "tempail.com",
  "tempemail.co",
  "tempemail.com",
  "tempemail.net",
  "tempinbox.co.uk",
  "tempinbox.com",
  "tempmail.com",
  "tempmail.dev",
  "tempmail.email",
  "tempmail.net",
  "tempmail.plus",
  "tempmailaddress.com",
  "tempmailo.com",
  "tempr.email",
  "thisisnotmyrealemail.com",
  "throwaway.email",
  "throwawaymail.com",
  "tmpmail.net",
  "tmpmail.org",
  "tradermail.info",
  "trash-mail.com",
  "trashmail.net",
  "trashmail.org",
  "trashmail.ws",
  "trashmailer.com",
  "trashymail.com",
  "trashymail.net",
  "txen.de",
  "uggsrock.com",
  "venompen.com",
  "veryrealemail.com",
  "wegwerfemail.de",
  "wegwerfmail.de",
  "wegwerfmail.net",
  "wegwerfmail.org",
  "wh4f.org",
  "willselfdestruct.com",
  "wronghead.com",
  "xagloo.com",
  "xemaps.com",
  "xents.com",
  "xmaily.com",
  "xoxy.net",
  "yep.it",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.gq",
  "yopmail.ml",
  "yopmail.net",
  "ypmail.webarnak.fr.eu.org",
  "yuurok.com",
  "zehnminuten.de",
  "zehnminutenmail.de",
  "zippymail.info",
  "zoaxe.com",
  "zoemail.org",
]);

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function emailDomain(email: string): string {
  const at = email.lastIndexOf("@");
  return at === -1 ? "" : normalizeEmail(email.slice(at + 1));
}

/**
 * Checks the domain and every parent domain, so "inbox.mailinator.com" is
 * rejected when "mailinator.com" is blocked.
 */
export function isDisposableEmail(
  email: string,
  extraDomains: ReadonlySet<string> = new Set(),
): boolean {
  const domain = emailDomain(email);
  if (!domain || !domain.includes(".")) return true;

  const labels = domain.split(".");
  for (let index = 0; index < labels.length - 1; index += 1) {
    const candidate = labels.slice(index).join(".");
    if (DISPOSABLE_EMAIL_DOMAINS.has(candidate) || extraDomains.has(candidate)) {
      return true;
    }
  }
  return false;
}

export function parseExtraDomains(value: string | undefined): Set<string> {
  if (!value) return new Set();
  return new Set(
    value
      .split(",")
      .map((domain) => domain.trim().toLowerCase())
      .filter(Boolean),
  );
}
