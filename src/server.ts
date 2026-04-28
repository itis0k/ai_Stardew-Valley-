import Fastify from "fastify";
import { runStageLoop, type AgentStage } from "./agent/stage-loop";
import { createWorld } from "./domain/world";
import { advanceTime } from "./domain/time";
import { registerStreamingRoutes } from "./routes/streaming";

export const app = Fastify();
const world = createWorld();

app.get("/api/world", async () => world);

app.post("/api/tick", async () => {
  world.time = advanceTime(world.time, 10);
  return world;
});

app.post("/api/agent/stage", async (request, reply) => {
  const body = request.body as { stage?: AgentStage } | undefined;
  if (!body?.stage) {
    return reply.status(400).send({ error: "stage is required" });
  }
  return runStageLoop({ world, stage: body.stage });
});

registerStreamingRoutes(app, world);
