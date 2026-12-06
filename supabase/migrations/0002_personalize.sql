-- تخصيص التجربة بعد التسجيل: الوصف (usage) موجود، ونضيف الأهداف وتاريخ إتمام التخصيص
alter table public.profiles add column if not exists goals text[] not null default '{}';
-- يُضبط عند الإكمال أو التخطي، فلا تتكرر شاشة التخصيص
alter table public.profiles add column if not exists personalized_at timestamptz;
