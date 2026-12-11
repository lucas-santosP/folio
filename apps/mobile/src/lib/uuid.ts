function randomHex(length: number): string {
  let result = "";
  for (let index = 0; index < length; index += 1) {
    result += Math.floor(Math.random() * 16).toString(16);
  }
  return result;
}

export function uuidv7(now: number = Date.now()): string {
  const timestamp = now.toString(16).padStart(12, "0").slice(-12);
  const variant = (8 + Math.floor(Math.random() * 4)).toString(16);
  return [
    timestamp.slice(0, 8),
    timestamp.slice(8, 12),
    `7${randomHex(3)}`,
    `${variant}${randomHex(3)}`,
    randomHex(12),
  ].join("-");
}
