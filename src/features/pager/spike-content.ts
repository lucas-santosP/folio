const formattedSample = [
  "# Rain, finally",
  "",
  "Woke up before the alarm and just listened to it for a while. The whole week felt *heavy*, and today it simply **let go**.",
  "",
  "## Small wins",
  "",
  "- Finished the chapter I kept postponing",
  "- Called grandma, she laughed the whole time",
  "- Walked home instead of taking the bus",
  "",
  "==I want to remember how quiet the street was.== Only the sound of the gutters.",
  "",
  "1. Coffee tastes better on grey days",
  "2. I should write more at night",
].join("\n");

const paragraph =
  "The morning started slow. I made coffee, sat by the window and watched the street wake up, one shop at a time. Later the light changed and everything looked a little softer than it had any right to.";

function longSample(): string {
  const blocks: string[] = ["# A long page", ""];
  for (let index = 1; index <= 40; index += 1) {
    if (index % 10 === 0) {
      blocks.push(`## Part ${index / 10}`, "");
    }
    blocks.push(index % 7 === 0 ? `==${paragraph}==` : paragraph, "");
  }
  return blocks.join("\n");
}

export function spikeSeed(daysBack: number): string {
  if (daysBack === 0) {
    return formattedSample;
  }
  if (daysBack === 1) {
    return longSample();
  }
  return "";
}
