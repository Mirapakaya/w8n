function GET() {
  const _headers = {
    "/*": {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp"
    }
  };
  return new Response(
    Object.entries(_headers).map(
      ([path, headers]) => [
        path,
        Object.entries(headers).map(
          ([key, value]) => `    ${key}: ${value}`
        )
      ].flat().join("\n")
    ).join("\n\n")
  );
}
const prerender = true;
export {
  GET,
  prerender
};
//# sourceMappingURL=_server.ts.js.map
