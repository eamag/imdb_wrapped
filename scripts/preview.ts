import { serve } from "bun";
import path from "node:path";

const dist = path.join(import.meta.dir, "..", "dist");

const server = serve({
  hostname: "localhost",
  port: Number(process.env.PORT ?? 4173),
  async fetch(req) {
    const { pathname } = new URL(req.url);
    const relative = pathname === "/" ? "/index.html" : pathname;
    const filePath = path.join(dist, relative);

    if (filePath.startsWith(dist + path.sep)) {
      const file = Bun.file(filePath);
      if (await file.exists()) {
        return new Response(file);
      }
    }

    // SPA fallback for extensionless paths.
    if (!path.extname(relative)) {
      const index = Bun.file(path.join(dist, "index.html"));
      if (await index.exists()) {
        return new Response(index);
      }
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log(`Preview running at ${server.url}`);
