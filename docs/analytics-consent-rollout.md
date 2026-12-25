# Optional analytics consent rollout

Existing production setup stays unchanged by default. This branch does not install Microsoft Clarity or GA4 or modify GTM. It updates the privacy disclosure and prepares an optional basic consent mode (the GTM container itself is gated). The existing GTM ID is retained.

## Enable only after reviewing GTM

- Confirm what GTM-T3WRGP6K actually loads. The entire container will be withheld until the visitor has opted into optional analytics; if it contains functionality needed before consent, separate such functionality before enabling this flag.
- Confirm Google Consent Mode mapping in GTM, that Clarity receives consent from Google Consent Mode (Microsoft recommends this for sites already implementing GCM), and set Clarity default storage permissions to denied. Configure the existing GA4 and Clarity tags and additional consent checks as necessary. Advertising consent is always denied by this UI; do not piggyback advertising tags on analytics consent. Review container settings for enhanced measurement (especially form interactions) and PII leakage.
- Enable strict masking in Clarity and verify all consultation and confirmation UI is masked, including text inputs and any dynamically displayed contact values. Never use the Clarity Identify API to pass contact information. Never add contact information to GA4 or the data layer.
- Test in an isolated preview/container before enabling production. Set `NEXT_PUBLIC_ENABLE_ANALYTICS_CONSENT=true` in the preview environment and build/redeploy. Without the flag the original GTM installation (including noscript) remains unchanged.
- Enabled path: GTM and its noscript iframe are not present for undecided or denied visitors. Accepting analytics persists the preference (localStorage, no PII), reloads the current page so pre-consent data-layer events are not replayed, then initializes consent before loading the existing GTM container. Rejecting/withdrawing also reloads without GTM; withdrawal sends denied updates to an active Google tag and Clarity when present, and other open tabs reload when the preference changes.
- Verify in Chrome DevTools Network (disable cache): no GTM, GA4, Clarity tracking requests before consent, after reject or after a fresh page load following withdrawal. Verify successful consented load via GTM Tag Assistant's Consent tab and Clarity's consent dashboard/debugging. Inspect request payloads with synthetic contact data only; verify no names, phones, email values or project form fields are sent to analytics. Confirm contact form, tel/sms, review widget, routing and lead measurement work regardless of choice, except analytics delivery follows consent. Existing third-party services and cookies unrelated to GTM require separate review. Do not submit a test inquiry to the real production lead destination.
- Confirm mobile and keyboard interaction and the Cookie preferences button at the bottom of the page. Check two tabs, reload, returning visit and denied browser storage. Existing analytics cookies are not manually deleted by this component; test the vendor's withdrawal behavior and consult the site's privacy owner before public activation.
- No compliance certification is implied. Privacy owner should review the disclosure and consent scope before activation.

References:
- https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic
- https://developers.google.com/tag-platform/security/guides/consent-debugging
- https://learn.microsoft.com/en-us/clarity/setup-and-installation/consent-management
- https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-consent-api-v2
- https://www.microsoft.com/privacy/privacystatement
