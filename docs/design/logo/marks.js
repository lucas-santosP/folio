const INK = "#1C1B19";
const PAPER = "#F7F4EE";
const NAVY = "#2F4A7A";

function ribbon(x, y, width, height, fill) {
  const notch = y + height * 0.84;
  return `<polygon points="${x},${y} ${x + width},${y} ${x + width},${y + height} ${x + width / 2},${notch} ${x},${y + height}" fill="${fill}"/>`;
}

const YELLOW = "#E8C547";
const SPINE = "#24395F";

function lineBook(color, ribbonColor) {
  return `<rect x="312" y="212" width="400" height="560" rx="40" fill="none" stroke="${color}" stroke-width="26"/>
    <line x1="392" y1="226" x2="392" y2="758" stroke="${color}" stroke-width="18"/>
    ${ribbon(596, 212, 70, 660, ribbonColor)}`;
}

function notebookCover(options) {
  const {
    x = 302,
    y = 200,
    width = 420,
    height = 580,
    radius = 38,
    spine = 70,
    label = true,
  } = options;
  const labelMarkup = label
    ? `<rect x="${x + 138}" y="${y + 120}" width="200" height="88" rx="10" fill="${PAPER}"/>
       <rect x="${x + 168}" y="${y + 152}" width="140" height="8" rx="4" fill="${INK}" opacity="0.5"/>
       <rect x="${x + 168}" y="${y + 172}" width="96" height="8" rx="4" fill="${INK}" opacity="0.5"/>`
    : "";
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${NAVY}"/>
    <rect x="${x}" y="${y}" width="${spine}" height="${height}" rx="${Math.min(radius, 20)}" fill="${SPINE}"/>
    ${labelMarkup}`;
}

const concepts = {
  notebook: {
    title: "D · Notebook (round 2)",
    note: "Reference: navy cover, spine, paper label, small yellow ribbon below.",
    mark(color) {
      if (color) {
        return lineBook(color, color);
      }
      return `${ribbon(600, 700, 64, 200, YELLOW)}${notebookCover({})}`;
    },
  },
  bigRibbon: {
    title: "D1 · Bold ribbon",
    note: "Same notebook, ribbon twice as wide and longer, so it reads at 48 px.",
    mark(color) {
      if (color) {
        return lineBook(color, color);
      }
      return `${ribbon(560, 680, 110, 250, YELLOW)}${notebookCover({})}`;
    },
  },
  clean: {
    title: "D2 · No label",
    note: "Cover without the paper label: flatter, only spine and ribbon.",
    mark(color) {
      if (color) {
        return lineBook(color, color);
      }
      return `${ribbon(560, 680, 110, 250, YELLOW)}${notebookCover({ label: false })}`;
    },
  },
  band: {
    title: "D3 · Elastic band",
    note: "Notebook with an elastic band on the right and the ribbon below, like a Moleskine.",
    mark(color) {
      if (color) {
        return lineBook(color, color);
      }
      return `${ribbon(470, 680, 110, 250, YELLOW)}${notebookCover({ label: false })}
        <rect x="628" y="200" width="30" height="580" fill="${INK}" opacity="0.55"/>`;
    },
  },
  topRibbon: {
    title: "D4 · Ribbon over the cover",
    note: "Ribbon runs down the front of the cover from the top, echoing the Journal header bookmark.",
    mark(color) {
      if (color) {
        return lineBook(color, color);
      }
      return `${notebookCover({ label: false })}${ribbon(560, 200, 100, 660, YELLOW)}`;
    },
  },
};

const SAFE_SCALE = 0.72;

const SPLASH_SCALE = 0.9;

function fit(markup, scale) {
  return `<g transform="translate(512 512) scale(${scale}) translate(-512 -512)">${markup}</g>`;
}

function svg(concept, requested) {
  const source = concepts[concept];
  const splash = requested === "splash" || requested === "splashDark";
  const variant =
    requested === "splash"
      ? "foreground"
      : requested === "splashDark"
        ? "darkForeground"
        : requested;
  const scale = splash ? SPLASH_SCALE : SAFE_SCALE;
  const entry = { mark: (color) => fit(source.mark(color), scale) };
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
  if (variant === "darkForeground") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${entry
      .mark()
      .replaceAll(INK, "#ECE7DF")
      .replaceAll(NAVY, "#9DB4E0")
      .replaceAll(SPINE, "#7088B8")}</svg>`;
  }
  if (variant === "dark") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="#1C1B1A"/>${entry
      .mark()
      .replaceAll(INK, "#ECE7DF")
      .replaceAll(NAVY, "#9DB4E0")
      .replaceAll(SPINE, "#7088B8")
      .replaceAll("#FFFDF8", "#2E2C29")}</svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="${PAPER}"/>${entry.mark()}</svg>`;
}
