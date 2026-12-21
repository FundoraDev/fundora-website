// Interface microcopy for the Invest, Protect and Insurance pages (buttons, hints,
// demo labels, guide lines). English is the source; es/fr/de fall back to it until
// marketing translates. Every string is listed in MARKETING_REVIEW-invest-protect-insurance.md.
// TODO(content): marketing + compliance sign-off.
const copy = {
  invest: {
    guide: {
      noise: "Tap each loud phrase away, or clear the noise all at once.",
      explorer: "Filter the products, pick a goal, then tap a card.",
      allocation: "Slide the amount and drop a coin on a fund. Demo money only.",
    },
    noise: {
      label: "Loud advice you can tap away",
      phrases: ["Chase the trend", "Time the market", "Hot stock tip"],
      clearOne: "Clear: {phrase}",
      clear: "Clear the noise",
      cleared: "Clarity restored",
      hint: "Tap each loud phrase to clear it.",
    },
    explorer: {
      filterLabel: "Filter products by category",
      cats: { all: "All", stocks: "Stocks", fixed: "Fixed income", savings: "Savings", managed: "Managed" },
      goalsTitle: "Match vehicles to goals",
      goalsNote: "For exploration only. This is not advice.",
      goals: ["Grow long term", "Keep it steady", "Let an expert manage"],
      goalsNone: "Pick a goal to highlight related vehicles.",
      goalsResult: "Highlighted for this goal: {items}",
      matches: "Matches this goal",
      shown: "{n} products shown",
      seeDetails: "See details",
      category: "Category",
      close: "Close details",
      drawerLabel: "Product details",
    },
    allocation: {
      eyebrow: "Try it with demo money",
      title: "See how an allocation could look",
      body: "Slide the amount and choose a fund. This is a demo of the idea, not advice.",
    },
  },
  protect: {
    guide: {
      shield: "Tap each layer to build the shield, or just scroll.",
      builder: "Switch on each cover and watch the layers wrap around.",
      card: "Drag the card to flip it, or use the flip button.",
    },
    shield: {
      label: "Build the shield layer by layer",
      layers: ["Responsibility", "Foresight", "Peace of mind"],
      status: "{n} of 3 layers built",
      imageAlt: "A protective shield",
    },
    builder: {
      eyebrow: "Protection builder · demo",
      tags: ["Family", "Income", "Assets"],
      meter: "{n} of 3 protections on",
      meterAll: "All three layers on (demo)",
      meterLabel: "Protection meter",
      explore: "Explore insurance plans",
      note: "Demo only. Choose real cover in the Fundora app.",
      illustrationLabel: "A shield with a layer for each switched-on cover",
    },
    card: { eyebrow: "Your cover card", title: "Flip the card to see what is on it" },
  },
  insurance: {
    guide: {
      redefine: "Tap the car or the umbrella to see its plan.",
      plans: "Choose a plan to see what it covers.",
      card: "Drag the card to flip it, or use the flip button.",
    },
    redefine: {
      hint: "Tap the car or the umbrella.",
      carLabel: "Replay the car and open Motor Insurance",
      umbrellaLabel: "Replay the umbrella and open Life Insurance",
      carAlt: "A green car",
      umbrellaAlt: "An open blue umbrella",
    },
    plans: {
      tapToExplore: "Tap to explore",
      selected: "Selected",
      selectedPlan: "Selected plan",
      choose: "Choose an Insurance Plan",
    },
    card: { eyebrow: "Your cover card", title: "Flip the card to see what is on it" },
  },
};
export default copy;
export type IpiCopy = typeof copy;
