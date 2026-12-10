import { apiRequestWithMeta } from "../client";
import type { BootstrapResponseWire } from "../types";

export function bootstrap(cursor?: string) {
  return apiRequestWithMeta<BootstrapResponseWire>("/mobile/bootstrap", {
    query: { cursor },
  });
}
