import { sectionList, sections, type SectionId } from './sections'
import { BurgerIcon, GearIcon } from './icons'
import { SearchBox } from '../map/SearchBox'
import type { SearchResult } from '../map/geocoder'

interface SidebarProps {
  onSelect: (section: SectionId) => void
  onSearchSelect: (result: SearchResult) => void
  onToggle: () => void
  collapsed: boolean
  counts: Partial<Record<SectionId, number>>
  activeSection: SectionId
}

const USER_NAME = 'Алексей Будаев'
const USER_INITIALS = 'АБ'

export function Sidebar({ onSelect, onSearchSelect, onToggle, collapsed, counts, activeSection }: SidebarProps) {
  const settingsTitle = sections.settings.title

  return (
    <nav className={collapsed ? 'sidebar sidebar--collapsed' : 'sidebar'}>
      <header className="sidebar-brand">
        <span className="sidebar-brand-name">divemap</span>
        <button
          type="button"
          className="sidebar-burger"
          aria-label={collapsed ? 'Показать меню' : 'Скрыть меню'}
          onClick={onToggle}
        >
          <BurgerIcon />
        </button>
      </header>
      <SearchBox onSearchSelect={onSearchSelect} />
      <ul className="sidebar-list">
        {sectionList.map((id) => {
          const { title, icon: Icon } = sections[id]
          return (
            <li key={id}>
              <button
                type="button"
                className={id === activeSection ? 'active' : undefined}
                title={title}
                aria-label={title}
                onClick={() => onSelect(id)}
              >
                <Icon />
                <span className="sidebar-label">{title}</span>
                {counts[id] ? <span className="sidebar-count">{counts[id]}</span> : null}
              </button>
            </li>
          )
        })}
      </ul>
      <div className="sidebar-footer">
        <div className="sidebar-profile">
          <span className="sidebar-avatar" aria-hidden="true">
            {USER_INITIALS}
          </span>
          <span className="sidebar-username">{USER_NAME}</span>
        </div>
        <button
          type="button"
          className="sidebar-settings"
          title={settingsTitle}
          aria-label={settingsTitle}
          onClick={() => onSelect('settings')}
        >
          <GearIcon />
        </button>
      </div>
    </nav>
  )
}
