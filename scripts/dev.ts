import { serve } from "bun";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import index from "../index.html";

const publicDir = path.join(import.meta.dir, "..", "public");

// Serve real, unversioned public assets (e.g. /favicon.svg, /og-image.png)
// next to Bun's native HMR.
const publicRoutes: Record<string, () => Response> = {};
if (existsSync(publicDir)) {
  for (const file of readdirSync(publicDir)) {
    publicRoutes[`/${file}`] = () => new Response(Bun.file(path.join(publicDir, file)));
  }
}

const server = serve({
  hostname: "localhost",
  routes: {
    ...publicRoutes,
    // Serve index.html for all unmatched routes.
    "/*": index,
  },
  development: {
    hmr: true,
    console: true,
  },
});

console.log(`Server running at ${server.url}`);
