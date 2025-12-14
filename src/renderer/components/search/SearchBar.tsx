import React, { useState, useEffect } from 'react';
import { useConfig } from '../../hooks/useConfig';
import { useFiles } from '../../hooks/useFiles';
import './SearchBar.css';

interface SearchResult {
  filePath: string;
  fileName: string;
  title: string;
  matches: Array<{
    line: number;
    text: string;
    context: string;
  }>;
  score: number;
}

const SearchBar: React.FC = () => {
  const { config } = useConfig();
  const { openFile } = useFiles();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [searchOptions, setSearchOptions] = useState({
    caseSensitive: false,
    wholeWord: false,
  });

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(() => {
      if (query.trim()) {
        performSearch();
      } else {
        setResults([]);
        setShowResults(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, searchOptions]);

  const performSearch = async () => {
    if (!config.general?.notesDirectory) return;

    setIsSearching(true);

    try {
      const searchResults = await window.api.search.notes(
        config.general.notesDirectory,
        query,
        {
          ...searchOptions,
          includeContent: true,
          includeTitles: true,
          includeTags: true,
          maxResults: 20,
        }
      );

      setResults(searchResults);
      setShowResults(true);
    } catch (error: any) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleResultClick = async (result: SearchResult) => {
    await openFile(result.filePath);
    setShowResults(false);
    setQuery('');
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setShowResults(false);
  };

  return (
    <div className="search-bar-container">
      <div className="search-bar">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="Search notes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query && setShowResults(true)}
          />
          {query && (
            <button className="search-clear" onClick={handleClear}>
              ✕
            </button>
          )}
        </div>

        <div className="search-options">
          <label className="search-option">
            <input
              type="checkbox"
              checked={searchOptions.caseSensitive}
              onChange={(e) =>
                setSearchOptions({ ...searchOptions, caseSensitive: e.target.checked })
              }
            />
            <span>Aa</span>
          </label>
          <label className="search-option">
            <input
              type="checkbox"
              checked={searchOptions.wholeWord}
              onChange={(e) =>
                setSearchOptions({ ...searchOptions, wholeWord: e.target.checked })
              }
            />
            <span>Ab</span>
          </label>
        </div>
      </div>

      {showResults && (
        <div className="search-results">
          {isSearching && (
            <div className="search-loading">Searching...</div>
          )}

          {!isSearching && results.length === 0 && query && (
            <div className="search-empty">No results found for "{query}"</div>
          )}

          {!isSearching && results.length > 0 && (
            <>
              <div className="search-results-header">
                {results.length} result{results.length !== 1 ? 's' : ''}
              </div>
              <div className="search-results-list">
                {results.map((result, index) => (
                  <div
                    key={index}
                    className="search-result-item"
                    onClick={() => handleResultClick(result)}
                  >
                    <div className="result-title">📄 {result.title}</div>
                    <div className="result-matches">
                      {result.matches.slice(0, 2).map((match, matchIndex) => (
                        <div key={matchIndex} className="result-match">
                          {match.context === 'Title' && (
                            <span className="match-badge">Title</span>
                          )}
                          {match.context === 'Tag' && (
                            <span className="match-badge tag">Tag</span>
                          )}
                          {match.line > 0 && (
                            <span className="match-line">L{match.line}</span>
                          )}
                          <span className="match-text">{match.text}</span>
                        </div>
                      ))}
                      {result.matches.length > 2 && (
                        <div className="match-more">
                          +{result.matches.length - 2} more matches
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {showResults && (
        <div
          className="search-overlay"
          onClick={() => setShowResults(false)}
        />
      )}
    </div>
  );
};

export default SearchBar;
