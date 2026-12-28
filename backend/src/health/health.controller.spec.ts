import { Test } from "@nestjs/testing";
import { HealthController } from "./health.controller";
import { PrismaService } from "../prisma/prisma.service";

describe("HealthController", () => {
  it("reports liveness without touching the database", async () => {
    const module = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: PrismaService, useValue: { $queryRaw: jest.fn() } }],
    }).compile();
    const controller = module.get(HealthController);
    expect(controller.liveness()).toMatchObject({ status: "ok", service: "nexvora-api" });
  });

  it("reports database readiness when the query succeeds", async () => {
    const module = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: PrismaService, useValue: { $queryRaw: jest.fn().mockResolvedValue([{ "?column?": 1 }]) } }],
    }).compile();
    await expect(module.get(HealthController).readiness()).resolves.toEqual({
      status: "ready",
      database: "connected",
    });
  });
});
