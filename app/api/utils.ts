export function delay(ms = 300) {
  return new Promise((res) => setTimeout(res, ms));
}
