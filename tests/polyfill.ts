// Polyfill for TextEncoder/TextDecoder (required by MSW in jsdom)
if (typeof global.TextEncoder === "undefined") {
  const { TextEncoder, TextDecoder } = require("util");
  global.TextEncoder = TextEncoder;
  global.TextDecoder = TextDecoder;
}

// whatwg-fetch provides Response, Request, Headers globally
import "whatwg-fetch";