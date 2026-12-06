import type { ProviderKind } from "@mawil/shared";

/** الملف المهني العام كما يعرضه العرض public_providers (بلا بيانات حساسة) */
export interface PublicProvider {
  id: string;
  user_id: string;
  kind: ProviderKind;
  is_org: boolean;
  display_name: string;
  country: string;
  city: string | null;
  specialties: string[];
  years_experience: number | null;
  qualifications: string | null;
  languages: string[];
  license_authority: string | null;
  bio: string | null;
  services: string | null;
  avatar_path: string | null;
  license_verified: boolean;
  verified_at: string | null;
}

export function avatarUrl(path: string | null) {
  if (!path) return null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${path}`;
}
