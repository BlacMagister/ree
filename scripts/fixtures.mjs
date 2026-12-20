import { createServer } from "vite";
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  logLevel: "silent",
});
try {
  const { level } = await server.ssrLoadModule("/src/game.ts");
  const { saveKey } = await server.ssrLoadModule("/src/save.ts");
  const rooms = [1, 2, 3, 4, 5, 6, 9].map((n) => {
    const room = level(n, 100, () => 0.4);
    room.xp = 100 * (n - 1);
    return room;
  });
  console.log(JSON.stringify({ saveKey, rooms }));
} finally {
  await server.close();
}
