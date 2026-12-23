import { BASICS } from "./basics";
import { LIVING } from "./living";

export type { HealthEntry } from "./types";
export { SOURCES, type Source, type SourceId } from "./sources";

/** Kho kiến thức sức khỏe: tiểu đường, đường huyết, ăn uống, vận động, nước tiểu. */
export const HEALTH = [...BASICS, ...LIVING];
