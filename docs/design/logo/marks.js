const INK = "#1C1B19";
const PAPER = "#F7F4EE";
const NAVY = "#2F4A7A";

function ribbon(x, y, width, height, fill) {
  const notch = y + height * 0.84;
  return `<polygon points="${x},${y} ${x + width},${y} ${x + width},${y + height} ${x + width / 2},${notch} ${x},${y + height}" fill="${fill}"/>`;
}

const concepts = {
  ribbon: {
    title: "A · Ribbon",
    note: "The bookmark ribbon from the Journal header, alone on paper. Quietest option.",
    mark(color) {
      const ink = color ?? INK;
      const nav = color ?? NAVY;
      return `${ribbon(452, 212, 120, 500, nav)}
        <rect x="312" y="770" width="400" height="10" rx="5" fill="${ink}" opacity="${color ? 1 : 0.85}"/>`;
    },
  },
  monogram: {
    title: "B · Monogram",
    note: "Serif F (Newsreader Display) with the ribbon hanging from its top bar. Most recognisable at small sizes.",
    mark(color) {
      const ink = color ?? INK;
      const nav = color ?? NAVY;
      return `<text x="478" y="752" text-anchor="middle" font-family="NewsreaderDisplay" font-weight="500" font-size="620" fill="${ink}">F</text>
        ${ribbon(618, 268, 64, 300, nav)}`;
    },
  },
  folio: {
    title: "C · Open folio",
    note: "Two facing pages seen from above with the ribbon in the gutter. Literal reading of the name.",
    mark(color) {
      const ink = color ?? INK;
      const nav = color ?? NAVY;
      const page = color ? "none" : "#FFFDF8";
      const strokeWidth = 18;
      return `<path d="M512 330 C 440 290 330 280 250 300 L 250 720 C 330 700 440 710 512 750 Z" fill="${page}" stroke="${ink}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
        <path d="M512 330 C 584 290 694 280 774 300 L 774 720 C 694 700 584 710 512 750 Z" fill="${page}" stroke="${ink}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>
        ${ribbon(490, 330, 44, 300, nav)}`;
    },
  },
};

const SAFE_SCALE = 0.72;

function fit(markup) {
  return `<g transform="translate(512 512) scale(${SAFE_SCALE}) translate(-512 -512)">${markup}</g>`;
}

function svg(concept, variant) {
  const source = concepts[concept];
  const entry = { mark: (color) => fit(source.mark(color)) };
  const size = 1024;
  if (variant === "background") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="${PAPER}"/></svg>`;
  }
  if (variant === "foreground") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${entry.mark()}</svg>`;
  }
  if (variant === "monochrome") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${entry.mark("#FFFFFF")}</svg>`;
  }
  if (variant === "dark") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="#1C1B1A"/>${entry
      .mark()
      .replaceAll(INK, "#ECE7DF")
      .replaceAll(NAVY, "#9DB4E0")
      .replaceAll("#FFFDF8", "#2E2C29")}</svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="${PAPER}"/>${entry.mark()}</svg>`;
}
