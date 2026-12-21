// Microcopy for the legal pages and the 404 (English; es/fr/de fall back to it until
// marketing translates). Listed in MARKETING_REVIEW-legal-404.md.
// TODO(content): marketing sign-off.
const legal404 = {
  legal: {
    copyLink: "Copy link to {title}",
    copied: "Copied ✓",
    backToTop: "Back to top",
    print: "Print / Save as PDF",
    showContents: "Show contents",
    hideContents: "Hide contents",
    readingProgress: "Reading progress",
    guideLine: "Use the contents list to jump to a section.",
  },
  notFound: {
    where: "Where to?",
    home: "Home",
    invest: "Invest",
    insurance: "Insurance",
    programs: "Programs",
    contact: "Contact",
  },
} as const;

export default legal404;
