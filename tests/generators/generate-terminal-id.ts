export function generateTerminalId() {
  let result = "";
  for (let i = 0; i < 13; i++) {
    result += Math.floor(Math.random() * 10);
  }
  return result;
}
