import { connect, clearAndClose } from "./db.js";
import Service from "../src/models/server.js";
import Incident from "../src/models/incident.js";
import recordCheck from "../src/services/recordCheck.js";
import handleIncident from "../src/services/incidentService.js";

beforeAll(connect);
afterAll(clearAndClose);

const run = async (service, result) => {
  const updated = await recordCheck(service, result);
  await handleIncident(updated, result);
  return updated;
};

const down = { isUp: false, error: "ECONNREFUSED", responseTimeMs: 1 };
const up = { isUp: true, statusCode: 200, responseTimeMs: 100 };

it("opens one incident at the threshold, then resolves it on recovery", async () => {
  let svc = await Service.create({ name: "T", url: "http://localhost:9999", failureThreshold: 3 });

  svc = await run(svc, down);
  svc = await run(svc, down);
  expect(await Incident.countDocuments({ service: svc._id })).toBe(0); // below threshold

  svc = await run(svc, down);
  expect(svc.status).toBe("down");
  expect(await Incident.countDocuments({ service: svc._id })).toBe(1);

  svc = await run(svc, down); // still down: no duplicate
  expect(await Incident.countDocuments({ service: svc._id })).toBe(1);

  svc = await run(svc, up);
  const incident = await Incident.findOne({ service: svc._id });
  expect(incident.status).toBe("resolved");
  expect(incident.resolvedAt).toBeDefined();
});