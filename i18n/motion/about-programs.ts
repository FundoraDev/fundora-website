// Interface microcopy for the interactive About and Programs pages. English is
// the source; es/fr/de use it until marketing supplies translations (listed in
// MARKETING_REVIEW-about-programs.md). All page copy itself comes from the dictionaries.
import type { Locale } from "../config";
import { britishize } from "../british";

const en = {
  about: {
    guide: {
      hero: "Welcome to About. Scroll to meet Fundora.",
      philosophy: "Tap Unlock the vault to see what we believe.",
      mission: "Tap each part of our mission to light it up on the map.",
      vision: "Tap Build the vision.",
      how: "Step through our four principles, or press Play all four.",
      leadership: "Guided, not pressured. Tap Read more to meet our founder.",
    },
    chips: { invest: "Invest", protect: "Protect", advisory: "Advisory" },
    unlockVault: "Unlock the vault",
    lockVault: "Lock the vault",
    vaultState: { open: "The vault is open.", closed: "The vault is locked." },
    beliefsLabel: "What we believe",
    pillarsLabel: "Mission pillars",
    pillarOf: "Mission pillar {n} of 4",
    buildVision: "Build the vision",
    startAgain: "Start again",
    visionProgress: "Vision progress",
    stepsLabel: "Our four principles",
    stepOf: "Principle {n} of 4",
    prevStep: "Previous principle",
    nextStep: "Next principle",
    playAll: "Play all four",
    pause: "Pause",
    readMore: "Read more",
    readLess: "Read less",
  },
  programs: {
    guide: {
      hero: "Welcome to Programs. Four ways we can support you.",
      facap: "Tick what you want from FACAP.",
      framework: "Tap each area of the FACAP framework.",
      offerings: "Three more ways we support you.",
      choose: "Not sure? Pick an option and I will highlight it.",
    },
    findProgram: "Find your program",
    chipsLabel: "Programs",
    idealLabel: "Tick what matters to you",
    wheelLabel: "FACAP wealth framework areas",
    areas: ["Income", "Investing", "Protection", "Long-term planning"],
    areaOf: "Framework area {n} of 4",
    areaHint: "Tap each area on the wheel.",
    // TODO(content): marketing to supply the detail text for each FACAP framework area.
    areaTodo: "Area details to be supplied by the Fundora team.",
    recommended: "Recommended for you",
    chooseIdle: "Pick one to see where to start.",
    chooseHighlighted: "Highlighted above.",
    chooseFacap: "See FACAP above.",
  },
};

export type AboutProgramsCopy = typeof en;
export const getAboutProgramsCopy = (locale: Locale): AboutProgramsCopy =>
  locale === "en-GB" ? britishize<AboutProgramsCopy>(en) : en;
