import React from 'react'
import type { SupportStatus } from '../../types/support'

interface SupportFiltersProps {
  currentFilter: SupportStatus | 'All'
  onFilterChange: (filter: SupportStatus | 'All') => void
}

export default function SupportFilters({ currentFilter, onFilterChange }: SupportFiltersProps) {
  const filters: Array<SupportStatus | 'All'> = ['All', 'Open', 'In Review', 'Awaiting Response', 'Resolved', 'Closed']

  return (
    <div className="support-filters">
      {filters.map(filter => (
        <button 
          key={filter}
          className={`filter-chip ${currentFilter === filter ? 'active' : ''}`}
          onClick={() => onFilterChange(filter)}
        >
          {filter}
        </button>
      ))}
    </div>
  )
}
