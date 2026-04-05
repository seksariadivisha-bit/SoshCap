export const CATEGORIES: Record<string, { label: string; color: string; bg: string }> = {
  JOB_REFERRAL:   { label: 'Job Referral',       color: 'text-green-700',  bg: 'bg-green-100' },
  SUPPLIER_CONTACT: { label: 'Supplier Contact',  color: 'text-pink-700',   bg: 'bg-pink-100' },
  INVESTOR_INTRO: { label: 'Investor Intro',      color: 'text-amber-700',  bg: 'bg-amber-100' },
  EXPERT_ADVICE:  { label: 'Expert Advice',       color: 'text-indigo-700', bg: 'bg-indigo-100' },
  CUSTOMER_INTRO: { label: 'Customer Intro',      color: 'text-emerald-700',bg: 'bg-emerald-100' },
  TALENT_INTRO:   { label: 'Talent Intro',        color: 'text-blue-700',   bg: 'bg-blue-100' },
  PARTNERSHIP:    { label: 'Partnership',         color: 'text-purple-700', bg: 'bg-purple-100' },
  COMMUNITY_ACCESS: { label: 'Community Access',  color: 'text-orange-700', bg: 'bg-orange-100' },
  OTHER:          { label: 'Other',               color: 'text-gray-700',   bg: 'bg-gray-100' },
}

export const VISIBILITY_OPTIONS = [
  { value: 'PUBLIC',      label: 'Public',      desc: 'Visible to all Happenstance users' },
  { value: 'CONNECTIONS', label: 'Connections', desc: 'Visible only to your 1st-degree connections' },
  { value: 'PRIVATE',     label: 'Private',     desc: 'Only visible via your profile or direct share' },
]
