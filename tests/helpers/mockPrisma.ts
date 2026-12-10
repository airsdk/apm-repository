import { vi } from "vitest";

export const prismaMock = {
  package: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  packageVersion: {
    findFirst: vi.fn(),
    upsert: vi.fn(),
    update: vi.fn(),
  },
  tag: {
    findMany: vi.fn(),
  },
  publisher: {
    findFirst: vi.fn(),
  },
  analytics: {
    create: vi.fn(),
    update: vi.fn(),
  },
  parameter: {
    findFirst: vi.fn(),
    update: vi.fn(),
  },
};

export function resetPrismaMock(): void {
  for (const model of Object.values(prismaMock)) {
    for (const fn of Object.values(model)) {
      fn.mockReset();
    }
  }
}
