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

const concepts = {
  notebook: {
    title: "D · Notebook",
    note: "Closed notebook: navy cover, spine, paper label, yellow ribbon hanging below.",
    mark(color) {
      if (color) {
        return lineBook(color, color);
      }
      return `${ribbon(600, 700, 64, 200, YELLOW)}
        <rect x="302" y="200" width="420" height="580" rx="38" fill="${NAVY}"/>
        <rect x="302" y="200" width="70" height="580" rx="20" fill="${SPINE}"/>
        <rect x="440" y="320" width="200" height="88" rx="10" fill="${PAPER}"/>
        <rect x="470" y="352" width="140" height="8" rx="4" fill="${INK}" opacity="0.5"/>
        <rect x="470" y="372" width="96" height="8" rx="4" fill="${INK}" opacity="0.5"/>`;
    },
  },
  pages: {
    title: "E · Pages",
    note: "Ink cover with the page block showing on the side; the navy ribbon comes out of the pages.",
    mark(color) {
      if (color) {
        return lineBook(color, color);
      }
      return `<rect x="342" y="226" width="404" height="568" rx="30" fill="#FFFDF8" stroke="${INK}" stroke-width="10"/>
        <line x1="742" y1="270" x2="742" y2="750" stroke="${INK}" stroke-width="4" opacity="0.35"/>
        <line x1="730" y1="270" x2="730" y2="750" stroke="${INK}" stroke-width="4" opacity="0.35"/>
        ${ribbon(612, 700, 58, 200, NAVY)}
        <rect x="290" y="206" width="420" height="568" rx="36" fill="${INK}"/>
        <rect x="290" y="206" width="56" height="568" rx="20" fill="#000000" opacity="0.35"/>`;
    },
  },
  outline: {
    title: "F · Line",
    note: "Line drawing of a closed notebook; the filled navy ribbon runs from the top edge past the bottom.",
    mark(color) {
      return lineBook(color ?? INK, color ?? NAVY);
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
      .replaceAll(SPINE, "#7088B8")
      .replaceAll("#FFFDF8", "#2E2C29")}</svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="${PAPER}"/>${entry.mark()}</svg>`;
}
