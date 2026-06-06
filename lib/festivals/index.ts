import { FESTIVALS } from "@/lib/festivals/config";
import type { Festival } from "@/types/festival";

export function getActiveFestivals(): Festival[] {
  return FESTIVALS.filter((festival) => festival.active);
}

export function getFestival(handle: string): Festival | null {
  return FESTIVALS.find((festival) => festival.handle === handle) ?? null;
}

export { FESTIVALS } from "@/lib/festivals/config";
export type { Festival } from "@/types/festival";
