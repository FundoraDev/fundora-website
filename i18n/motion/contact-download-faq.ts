// New interface microcopy for the Contact, Download and FAQ pages. English is the
// source; es/fr/de show it until marketing supplies translations. Every string is
// listed in MARKETING_REVIEW-contact-download-faq.md. TODO(content): sign-off.
import { britishize } from "../british";
import type { Locale } from "../config";

const en = {
  contact: {
    guide: {
      paths: "Hover or tap a card to pick your way in.",
      reach: "Copy a detail, or open it in your mail, phone or maps app.",
      consult: "Choose a time you like, then open the booking page.",
      faq: "Most questions are answered in the FAQ.",
    },
    pathsLabel: "Two ways to start",
    selected: "Selected",
    copyAddress: "Copy address",
    consultLabel: "Time slots",
    // TODO(content): example values only. In production slots come from the booking tool.
    slots: ["09:00", "11:30", "14:00", "16:30"],
    slotsBadge: "Example times",
    slotsNote: "These times are examples. You choose your real time on the booking page.",
    chosen: "You picked {slot}. Open the booking page to confirm a real time.",
    faqArrow: "Go to the FAQ",
  },
  download: {
    guide: {
      hero: "Tap a feature to slide the phone screen.",
      stores: "Pick your store. Google Play is live today.",
      qr: "Scan the code with your phone, or copy the link.",
      wallet: "Everything here is demo money. Tap Refill any time.",
    },
    featuresLabel: "What you can do in the app",
    phoneLabel: "Phone preview with demo money",
    phoneCaption: "Demo money · illustrative only",
    screenTitles: ["Invest", "Insure", "Track"],
    balance: "Demo wallet balance",
    covers: "Covers on",
    coverNames: { "life-health": "Life & health", income: "Income", assets: "Assets", business: "Business" },
    toast: "Coming soon. We'll announce it when it is ready.",
    qrEnlarge: "Make the code bigger",
    qrShrink: "Make the code smaller",
    copyLink: "Copy the download link",
    copiedLink: "Copied ✓",
    walletTitle: "Your wealth, in your pocket",
    walletBody: "A look at the demo wallet. This is demo money, illustrative only, and nothing here is real.",
    refill: "Refill the demo wallet",
  },
  faq: {
    guide: {
      hero: "Type a word to search, or pick a topic.",
      list: "Open a question. Use the thumbs to tell us if it helped.",
      still: "Not here? Book a time with an advisor.",
    },
    searchLabel: "Search the questions",
    searchPlaceholder: "Search, for example “risk” or “wallet”",
    clear: "Clear search",
    topicsLabel: "Topics",
    resultsCount: "{count} questions found",
    resultsOne: "1 question found",
    noResultsTitle: "No results for “{query}”.",
    noResultsBody: "We could not find that one.",
    askUs: "Ask us",
    several: "Keep several questions open",
    helpful: "Was this helpful?",
    yes: "Yes, helpful",
    no: "No, not helpful",
    thanks: "Thanks. This is saved on this device only.",
    linkCopy: "Copy link to this question",
    linkCopied: "Link copied ✓",
  },
} as const;

export type CdfCopy = typeof en;
export const getCdfCopy = (locale: Locale): CdfCopy => (locale === "en-GB" ? britishize<CdfCopy>(en) : en);
export default en;
