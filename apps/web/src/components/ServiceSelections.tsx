"use client";

import { useSearchParams } from "next/navigation";

/** يعرض اختيارات المستخدم (المدينة والتخصص…) القادمة في الرابط */
export default function ServiceSelections() {
  const params = useSearchParams();
  const values = [...params.values()].filter(Boolean);
  if (values.length === 0) return null;
  return (
    <div className="mt-4 flex flex-wrap justify-center gap-2">
      {values.map((v) => (
        <span key={v} className="rounded-lg bg-lav/20 px-3 py-1 text-sm text-ink">
          {v}
        </span>
      ))}
    </div>
  );
}
