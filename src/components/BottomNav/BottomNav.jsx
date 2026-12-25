import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Кликер', icon: '🐰', end: true },
  { to: '/upgrades', label: 'Прокачка', icon: '⛏️' },
  { to: '/tasks', label: 'Задания', icon: '🎁' },
  { to: '/rebirth', label: 'Перерождение', icon: '💎' },
  { to: '/profile', label: 'Профиль', icon: '👤' },
]

export default function BottomNav() {
  return (
    <nav
      aria-label="Основная навигация"
      className="bottom-nav mt-3 grid shrink-0 grid-cols-5 gap-1 p-1.5"
    >
      {links.map(({ to, label, icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition ${
              isActive ? 'bg-[#3a2f6b] text-white' : 'muted hover:bg-white/5'
            }`
          }
        >
          <span className="text-lg" aria-hidden="true">{icon}</span>
          <span className="whitespace-nowrap">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
