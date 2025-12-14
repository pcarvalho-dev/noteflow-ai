import React, { useState } from 'react';
import './FilterPanel.css';

export interface FilterCriteria {
  tags: string[];
  category: string;
  dateFrom: string;
  dateTo: string;
}

interface FilterPanelProps {
  onFilterChange: (filters: FilterCriteria) => void;
  onClear: () => void;
}

const FilterPanel: React.FC<FilterPanelProps> = ({ onFilterChange, onClear }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState<FilterCriteria>({
    tags: [],
    category: '',
    dateFrom: '',
    dateTo: '',
  });
  const [tagInput, setTagInput] = useState('');

  const handleAddTag = () => {
    if (tagInput.trim() && !filters.tags.includes(tagInput.trim())) {
      const newFilters = {
        ...filters,
        tags: [...filters.tags, tagInput.trim()],
      };
      setFilters(newFilters);
      setTagInput('');
      onFilterChange(newFilters);
    }
  };

  const handleRemoveTag = (tag: string) => {
    const newFilters = {
      ...filters,
      tags: filters.tags.filter((t) => t !== tag),
    };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleCategoryChange = (category: string) => {
    const newFilters = { ...filters, category };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleDateFromChange = (dateFrom: string) => {
    const newFilters = { ...filters, dateFrom };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleDateToChange = (dateTo: string) => {
    const newFilters = { ...filters, dateTo };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleClearAll = () => {
    const emptyFilters: FilterCriteria = {
      tags: [],
      category: '',
      dateFrom: '',
      dateTo: '',
    };
    setFilters(emptyFilters);
    onClear();
  };

  const hasActiveFilters =
    filters.tags.length > 0 ||
    filters.category ||
    filters.dateFrom ||
    filters.dateTo;

  return (
    <div className="filter-panel">
      <div
        className="filter-header"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <span className="filter-title">
          🔍 Filters
          {hasActiveFilters && (
            <span className="filter-badge">{
              filters.tags.length +
              (filters.category ? 1 : 0) +
              (filters.dateFrom || filters.dateTo ? 1 : 0)
            }</span>
          )}
        </span>
        <span className="filter-toggle">{isExpanded ? '▼' : '▶'}</span>
      </div>

      {isExpanded && (
        <div className="filter-content">
          <div className="filter-section">
            <label className="filter-label">Tags</label>
            <div className="filter-tag-input">
              <input
                type="text"
                className="filter-input"
                placeholder="Add tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
              />
              <button
                className="filter-add-button"
                onClick={handleAddTag}
                disabled={!tagInput.trim()}
              >
                +
              </button>
            </div>
            {filters.tags.length > 0 && (
              <div className="filter-tags">
                {filters.tags.map((tag) => (
                  <span key={tag} className="filter-tag">
                    {tag}
                    <button
                      className="filter-tag-remove"
                      onClick={() => handleRemoveTag(tag)}
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="filter-section">
            <label className="filter-label">Category</label>
            <input
              type="text"
              className="filter-input"
              placeholder="Enter category..."
              value={filters.category}
              onChange={(e) => handleCategoryChange(e.target.value)}
            />
          </div>

          <div className="filter-section">
            <label className="filter-label">Date Range</label>
            <div className="filter-date-range">
              <input
                type="date"
                className="filter-input"
                value={filters.dateFrom}
                onChange={(e) => handleDateFromChange(e.target.value)}
              />
              <span className="filter-date-separator">to</span>
              <input
                type="date"
                className="filter-input"
                value={filters.dateTo}
                onChange={(e) => handleDateToChange(e.target.value)}
              />
            </div>
          </div>

          {hasActiveFilters && (
            <button className="filter-clear-button" onClick={handleClearAll}>
              Clear All Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default FilterPanel;
