import http from "node:http";
import { readFile } from "node:fs/promises";
import { networkInterfaces } from "node:os";
const files =
  /^\/((index|tidewords)\.html|(style|life)\.css|(course|game|sea|story|life|world|speech|journey|checks|missions|lexicon)\.js|audio\/[0-9-]+\.mp3|vendor\/[\w.-]+\.(js|woff2|txt))$/;
const types = {
  html: "text/html",
  css: "text/css",
  js: "text/javascript",
  mp3: "audio/mpeg",
  woff2: "font/woff2",
  txt: "text/plain",
};
for (const host of new Set([
  "127.0.0.1",
  ...Object.values(networkInterfaces())
    .flat()
    .filter(
      (a) =>
        a.family === "IPv4" &&
        /^192\.168\./.test(a.address) &&
        a.address !== "192.168.56.1",
    )
    .map((a) => a.address),
])) {
  http
    .createServer(async (req, res) => {
      let path = req.url.split("?")[0];
      if (path === "/") path = "/index.html";
      if (!files.test(path) || !["GET", "HEAD"].includes(req.method)) {
        res.writeHead(404);
        res.end();
        return;
      }
      try {
        let contents = await readFile(new URL("." + path, import.meta.url));
        res.writeHead(200, {
          "Content-Type": types[path.split(".").pop()],
          "Cache-Control": "no-cache",
        });
        res.end(contents);
      } catch {
        res.writeHead(404);
        res.end();
      }
    })
    .listen(Number(process.env.PORT || 8174), host, () =>
      console.log("http://" + host + ":" + (process.env.PORT || 8174) + "/"),
    );
}
