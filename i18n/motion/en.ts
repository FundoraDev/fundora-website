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
    label: "Demo",
  },
  events: {
    invested: "Set aside {amount} in the demo.",
    insufficient: "Not enough demo money for that. Tap Refill to top up.",
    coverOn: "Cover added to the demo plan.",
    coverOff: "Cover removed from the demo plan.",
    legacyAdded: "Set aside {amount} for the next generation.",
    refilled: "Demo wallet refilled.",
  },
  // One line per page, shown by the guide until a chapter on the page publishes its own.
  guide: {
    pages: {
      home: "Tap a pillar, or let me walk you through all three.",
      about: "This is who we are. Scroll to meet the founder.",
      invest: "Pick a product to see how it works.",
      protect: "Switch on each cover and watch the shield fill in.",
      insurance: "Choose a plan to see what it covers.",
      programs: "Not sure which programme fits? Start with the guide at the bottom.",
      contact: "Copy a detail, or choose a time to talk.",
      download: "Pick your store, or scan the code on your computer.",
      faq: "Search, or pick a topic to find your answer.",
      legal: "Use the contents list to jump to a section.",
      other: "Tap anything that glows to try it.",
    },
    lab: {
      intro: "Welcome to the foundation lab. Everything here is a real component.",
      demo: "Try the demo wallet. Every action updates the dock.",
      cards: "These are the three pillars. Move your pointer across a card.",
      tabs: "Pick a value to read what it means for you.",
      faq: "Open a question. Only one stays open at a time.",
    },
  },
  lab: {
    values: [
      { id: "disciplined", label: "Disciplined", text: "Every plan is system-based, not emotional." },
      { id: "ethical", label: "Ethical", text: "You're guided, not sold to." },
      { id: "future", label: "Future-focused", text: "Long-term thinking always outperforms quick wins." },
    ],
  },
  nav: {
    world: "I am a",
    worlds: { professionals: "Professionals", families: "Families", business: "Business" },
    menu: "Menu",
    closeMenu: "Close menu",
    sound: "Sound",
    bell: "Notifications",
    unread: "{count} new",
    home: "Home",
  },
  footer: {
    copyEmail: "Copy email",
    copyNumber: "Copy number",
    copied: "Copied ✓",
    openMaps: "Open in Maps",
    emailLabel: "Email",
    phoneLabel: "Phone",
    officeLabel: "Office",
    qrCaption: "Scan with your Android phone's camera to get the app on Google Play.",
    demoNote: "Motion preview. All money shown is demo money and illustrative only.",
  },
  // Greetings for the season the admin switches on (Admin > Settings > Festive mode). The guide
  // says it once per visit. TODO(content): marketing sign-off; es/fr/de show English until translated.
  festive: {
    greetings: {
      "new-year": "Happy New Year from all of us at Fundora.",
      easter: "Happy Easter from Fundora.",
      ramadan: "Ramadan Kareem from Fundora.",
      "eid-al-fitr": "Eid Mubarak from all of us at Fundora.",
      "eid-al-adha": "Eid Mubarak from all of us at Fundora.",
      mawlid: "Wishing you a blessed Mawlid.",
      "workers-day": "Happy Workers' Day from Fundora.",
      "childrens-day": "Happy Children's Day from Fundora.",
      "democracy-day": "Happy Democracy Day from Fundora.",
      "independence-day": "Happy Independence Day, Nigeria.",
      christmas: "Merry Christmas from all of us at Fundora.",
    },
  },
  chrome: {
    themeToDark: "Switch to dark mode",
    themeToLight: "Switch to light mode",
    soundOn: "Turn sound on",
    soundOff: "Turn sound off",
    notifications: "Notifications",
    noNotifications: "Nothing yet. Try a demo on any page.",
    clear: "Clear",
    hideGuide: "Hide guide",
    loading: "Loading",
    showGuide: "Show guide",
    guideHello: "Hi, I'm your Fundora guide. Scroll, or tap anything that glows.",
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
