"use client";

import { useRouter } from "next/navigation";
import RequireAuth from "@/components/auth/RequireAuth";
import { PersonalizeFlow } from "@/components/Personalize";

/** صفحة التخصيص بعد تأكيد البريد (نفس تجربة النافذة، بصفحة كاملة) */
export default function WelcomeFlow() {
  const router = useRouter();
  return (
    <RequireAuth>
      <div className="flex min-h-[70vh] flex-col overflow-hidden rounded-[2rem] border border-ink/8 bg-bg-2">
        <PersonalizeFlow onDone={() => router.replace("/")} />
      </div>
    </RequireAuth>
  );
}
