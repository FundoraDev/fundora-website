// New interface microcopy for the interactive experience (buttons, guide lines,
// demo labels). English is the source; es/fr/de fall back to it until marketing
// supplies translations. Every string here is listed in MARKETING_REVIEW.md.
// TODO(content): marketing + compliance sign-off.
const en = {
  demo: {
    badge: "Demo money · illustrative only",
    walletLabel: "Demo wallet",
    cash: "Cash",
    invested: "Invested",
    protected: "Protected",
    legacy: "Legacy",
    refill: "Refill",
    collapse: "Collapse demo wallet",
    expand: "Expand demo wallet",
  },
  chrome: {
    themeToDark: "Switch to dark mode",
    themeToLight: "Switch to light mode",
    soundOn: "Turn sound on",
    soundOff: "Turn sound off",
    lightsOn: "Turn festive lights on",
    lightsOff: "Turn festive lights off",
    notifications: "Notifications",
    noNotifications: "Nothing yet. Try a demo on any page.",
    clear: "Clear",
    hideGuide: "Hide guide",
    showGuide: "Show guide",
    guideHello: "Hi, I'm your Fundora guide. Scroll, or tap anything that glows.",
    guideDefault: "Tap anything that glows to try it.",
    bookConsultation: "Book a Consultation",
  },
  notFound: {
    line: "This page isn't here.",
    poke: "Poke the coin",
    pokes: ["Ouch! Try the links below.", "Still not here. I checked.", "Maybe it moved. Home is a safe bet."],
  },
} as const;

export type MotionCopy = typeof en;
export default en;
