import Fastify from "fastify";
import { createWorld } from "./domain/world";

export const app = Fastify();
const world = createWorld();

app.get("/api/world", async () => world);

app.post("/api/tick", async () => {
  world.time.minute += 10;
  return world;
});
