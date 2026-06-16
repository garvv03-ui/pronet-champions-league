'use client'

interface BadgeCardProps {
  badge: {
    name: string
    description?: string
    icon?: string
    color?: string
  }
  isEarned?: boolean
  earnedAt?: string
}

export function BadgeCard({
  badge,
  isEarned,
}: BadgeCardProps) {
  return (
    <div
      className={`p-4 border rounded-lg transition ${
        isEarned
          ? 'border-green-500 bg-green-50'
          : 'border-gray-200 bg-gray-50 opacity-70'
      }`}
    >
      <div className="text-center">
        <div className="text-3xl mb-2">
          {badge.icon ?? '🏆'}
        </div>

        <h3 className="font-semibold">
          {badge.name}
        </h3>

        <p className="text-xs text-gray-500 mt-1">
          {badge.description}
        </p>
      </div>
    </div>
  )
}