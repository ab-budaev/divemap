import { sectionList, sections, type SectionId } from './sections'
import { SearchBox } from '../map/SearchBox'
import type { SearchResult } from '../map/geocoder'

interface SidebarProps {
  onSelect: (section: SectionId) => void
  onSearchSelect: (result: SearchResult) => void
}

export function Sidebar({ onSelect, onSearchSelect }: SidebarProps) {
  return (
    <nav className="sidebar">
      <SearchBox onSearchSelect={onSearchSelect} />
      <ul className="sidebar-list">
        {sectionList.map((id) => {
          const { title, icon: Icon } = sections[id]
          return (
            <li key={id}>
              <button type="button" title={title} aria-label={title} onClick={() => onSelect(id)}>
                <Icon />
                <span className="sidebar-label">{title}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
