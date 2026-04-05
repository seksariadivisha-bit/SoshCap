import { CATEGORIES } from '@/lib/constants'

export function CategoryBadge({ category }: { category: string }) {
  const cat = CATEGORIES[category] || CATEGORIES.OTHER
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${cat.bg} ${cat.color}`}>
      {cat.label}
    </span>
  )
}
