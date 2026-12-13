import { SOURCE_CODE_URL } from "../project";
import type { PrivacyPolicy } from "./types";

export const privacyPolicyEn: PrivacyPolicy = {
  locale: "en",
  title: "Privacy policy",
  lastUpdated: "Last updated December 13, 2026",
  summary:
    "Your diary stays on your phone. Only a day you choose to share leaves it, and it leaves encrypted.",
  sections: [
    {
      heading: "Your diary",
      blocks: [
        {
          kind: "list",
          items: [
            {
              text: "Pages, emotions and settings are stored only on your phone, in the app’s private storage. Folio has no account and no server for your diary.",
            },
            { text: "Folio has no analytics, ads, crash reporting or tracking." },
            {
              label: "App updates.",
              text: "When the app opens, it asks Expo (EAS Update) whether a newer version of the app code is available and downloads it if so. That request carries technical data such as the IP address, the app version and the device platform, never your diary. Expo processes it under its own terms as a service provider.",
            },
            {
              label: "Android backup.",
              text: "Android may back up the app’s data to your own Google account (Android Auto Backup). That copy is handled by Google under your Google account; Folio cannot read it. You can turn it off in Android settings.",
            },
            {
              label: "Exported backups.",
              text: "“Save to device” and “Share backup” create one plain-text file with every page. It is not encrypted. Where it goes is your choice.",
            },
          ],
        },
      ],
    },
    {
      heading: "Sharing a day (optional)",
      blocks: [
        { kind: "paragraph", text: "Nothing below happens unless you tap “Create link”." },
        {
          kind: "list",
          items: [
            {
              label: "What is sent.",
              text: "The day you share (text, date and emotion), encrypted on your phone with a random key (AES-256-GCM). The key is only in the link you send, after the # sign, and browsers never send that part to a server. Neither Folio nor its providers can read a shared page.",
            },
            {
              label: "Where it is stored.",
              text: "Google Firebase (Cloud Firestore, São Paulo region). Stored with the encrypted page: a random link id, creation, update and expiry times, and the id of an anonymous Firebase account.",
            },
            {
              label: "Anonymous account.",
              text: "The first time you share, the app creates an anonymous Firebase account. It has no name, email or phone number; it only lets your phone update or stop its own links. Its token is kept on your phone.",
            },
            {
              label: "Who can read it.",
              text: "Anyone who has the full link, until it expires or you stop sharing. Send it only to someone you trust.",
            },
            {
              label: "How long.",
              text: "Every link expires 7 days after it is created and stops working at that moment. “Stop sharing” deletes the page right away. When you open the app, it also deletes your expired pages from the server. If you uninstall the app or clear its data first, an expired page can stay stored, still encrypted and unreadable, because nobody holds the anonymous account that owns it any more.",
            },
            {
              label: "The web page.",
              text: "Shared pages open on a static site hosted by Cloudflare Pages. It sets no cookies, runs no analytics and loads no third-party fonts or scripts.",
            },
            {
              label: "Technical data.",
              text: "Like any internet service, Google (Firebase) and Cloudflare receive technical data such as IP addresses when the app or the web page talks to them. They process it under their own terms as service providers.",
            },
          ],
        },
      ],
    },
    {
      heading: "Your choices",
      blocks: [
        {
          kind: "list",
          items: [
            { text: "Stop sharing any day from the share sheet or Settings → Shared pages." },
            { text: "Delete a day, or uninstall the app, to remove the diary from the phone." },
            { text: "Questions: policarpo.digital.ltda@gmail.com" },
          ],
        },
      ],
    },
    {
      heading: "Open source",
      blocks: [
        {
          kind: "paragraph",
          text: "Folio is open source under the GNU General Public License v3.0. Anyone can read exactly how the app and the web page handle your data, and check that this policy matches it.",
        },
        { kind: "link", text: "github.com/lucas-santosP/folio", url: SOURCE_CODE_URL },
      ],
    },
    {
      heading: "Changes",
      blocks: [
        {
          kind: "paragraph",
          text: "Changes to this policy are published in the app and on this page with a new date. Every change is also visible in the repository history.",
        },
      ],
    },
  ],
};
