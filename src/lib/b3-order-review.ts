import "server-only";
import { recalculateOnServer } from "./carbon/server-calculation";
import { assessOrderScope } from "./b3-order-scope";

// Recalculate from strict inputs. Neither a client-supplied scope decision nor
// a free simulation can authorize an order. Keep the historical record intact.
export function reviewDeclarationOrder(raw: string) {
  const record = recalculateOnServer(raw);
  return { ...record, orderScope: assessOrderScope(record.calculation) };
}
