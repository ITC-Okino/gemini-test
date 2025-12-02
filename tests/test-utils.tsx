import beautify from "js-beautify";
import { renderToString } from "react-dom/server";

// override render method
export function render(ui: React.ReactElement) {
  const string = renderToString(ui);
  return beautify.html(string);
}
