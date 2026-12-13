import { GIFT_TYPES } from "@/lib/design";
import { CreatePage } from "./CreateClient";

export const dynamicParams = false;

export function generateStaticParams() {
  return GIFT_TYPES.map((g) => ({ type: g.type }));
}

export default function Page() {
  return <CreatePage />;
}
