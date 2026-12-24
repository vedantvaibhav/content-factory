// Serves the ShopOS sitemap and wireframes on localhost. No install needed: node design/wireframes/serve.mjs
import { createServer } from "node:http";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL(".", import.meta.url));
const routes = new Map([["/", "index.html"]]);
for (const file of readdirSync(dir)) {
  if (file.endsWith(".dc.html")) {
    routes.set("/" + file, file);
    routes.set("/" + file.slice(0, -8).toLowerCase(), file);
  } else if (/\.(html|js)$/.test(file)) routes.set("/" + file, file);
}
routes.set("/sitemap", "Main.dc.html");

const server = createServer((req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  // /brand-memory and /Brand-Memory/ both reach BrandMemory
  const short = pathname.toLowerCase().replace(/(?!^)\/$/, "").replaceAll("-", "");
  const file = routes.get(pathname) ?? routes.get(short);
  if (!file) {
    res.writeHead(404, { "content-type": "text/plain" }).end("No wireframe at this address. Open / for the list.");
    return;
  }
  const type = file.endsWith(".js") ? "text/javascript" : "text/html";
  res.writeHead(200, { "content-type": `${type}; charset=utf-8`, "cache-control": "no-store" });
  res.end(readFileSync(dir + file));
});

let port = Number(process.env.PORT) || 4000;
server.on("error", (error) => {
  if (error.code !== "EADDRINUSE") throw error;
  console.log(`Port ${port} is busy, trying ${port + 1}.`);
  server.listen(++port, "localhost");
});
server.on("listening", () => {
  const base = `http://localhost:${port}`;
  console.log(`Everything   ${base}\nSitemap      ${base}/sitemap\nWireframes   ${base}/home\n\nCtrl+C stops it.`);
});
server.listen(port, "localhost");
