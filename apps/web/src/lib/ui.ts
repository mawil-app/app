import { Building2, Gavel, Languages, Scale } from "lucide-react";
import type { ProviderKind } from "@mawil/shared";

export const serviceIcons: Record<ProviderKind, typeof Scale> = {
  translator: Languages,
  arbitrator: Scale,
  formation: Building2,
  lawyer: Gavel,
};
