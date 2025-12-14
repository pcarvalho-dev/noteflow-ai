# Performance Optimization Guide

This document outlines the performance optimizations implemented in NoteFlow AI and best practices for maintaining optimal performance.

## Implemented Optimizations

### 1. React Component Optimization

#### React.memo
Components that receive the same props frequently are wrapped with `React.memo` to prevent unnecessary re-renders:
- `FileNode` - Prevents re-rendering of file tree nodes when parent updates
- `SuggestionCard` - Prevents re-rendering of AI suggestion cards

#### useCallback Hooks
Event handlers are memoized using `useCallback` to maintain referential equality:
- File tree click handlers
- Context menu handlers
- Search handlers

#### useMemo Hooks
Expensive computations are memoized to avoid recalculation on every render.

### 2. Webpack Bundle Optimization

#### Code Splitting
The application is split into multiple chunks for faster initial load:
- **React chunk**: React, React-DOM, and React-Redux libraries
- **CodeMirror chunk**: CodeMirror editor and extensions
- **Vendors chunk**: Other third-party dependencies
- **Runtime chunk**: Webpack runtime code

This allows:
- Parallel downloading of chunks
- Better browser caching (vendors change less frequently)
- Smaller initial bundle size

#### Minification
- **Terser** minifies JavaScript code in production
- **console.log** statements removed from renderer process in production
- HTML files are minified in production builds

#### Content Hashing
Production builds use content hashing for cache busting:
- `renderer.[contenthash].js` - Changes only when content changes
- Browsers can safely cache unchanged files

#### Tree Shaking
Webpack removes unused code from the final bundle automatically.

### 3. Development vs Production

The build system automatically optimizes based on `NODE_ENV`:

**Development Mode:**
- Fast transpilation with `transpileOnly`
- `eval-source-map` for debugging
- No minification
- Hot module replacement enabled
- Console statements preserved

**Production Mode:**
- Full type checking
- Source maps for error tracking
- Minification enabled
- Code splitting active
- Console statements removed (renderer only)

### 4. File System Optimizations

#### Debouncing
- **Auto-save**: 2-second debounce prevents excessive disk writes
- **Search**: 300ms debounce reduces search operations during typing
- **File watcher**: Debounced to prevent multiple triggers for same change

#### File Watcher
Uses `chokidar` for efficient file system monitoring:
- Ignores common patterns (node_modules, .git)
- Batches multiple changes
- Native file system events (faster than polling)

### 5. Search Performance

#### Scoring System
Results are scored and sorted for relevance:
- Title matches: 10 points
- Tag matches: 5 points
- Content matches: 1 point per occurrence

#### Max Results Limit
Search results are limited (default 50) to:
- Reduce memory usage
- Speed up rendering
- Improve UI responsiveness

### 6. LLM Service Optimization

#### Service Caching
`LLMFactory` caches service instances to avoid:
- Repeated instantiation overhead
- Multiple API client initializations
- Unnecessary configuration reads

#### Processing Queue
AI processing uses a sequential queue:
- One note processed at a time
- Prevents API rate limiting
- Reduces memory usage
- Predictable resource consumption

### 7. State Management

#### Redux Toolkit
Uses Redux Toolkit for efficient state management:
- Immer for immutable updates (better performance)
- Built-in memoization with selectors
- DevTools for debugging (dev only)

## Performance Monitoring

### Bundle Size Analysis

To analyze bundle size, add this to `package.json`:

```json
{
  "scripts": {
    "analyze": "NODE_ENV=production webpack --config config/webpack.renderer.config.js --profile --json > stats.json && webpack-bundle-analyzer stats.json"
  }
}
```

Then run:
```bash
npm install --save-dev webpack-bundle-analyzer
npm run analyze
```

### Runtime Performance

Monitor runtime performance using Chrome DevTools:
1. Open DevTools in the Electron app (View > Toggle Developer Tools)
2. Go to Performance tab
3. Record a session
4. Look for:
   - Long tasks (>50ms)
   - Frequent re-renders
   - Memory leaks

### Memory Profiling

Check for memory leaks:
1. DevTools > Memory tab
2. Take heap snapshot
3. Perform actions
4. Take another snapshot
5. Compare to find leaks

## Best Practices

### For Developers

1. **Use React.memo sparingly** - Only for components that re-render frequently with same props
2. **Memoize callbacks** - Use `useCallback` for callbacks passed to child components
3. **Memoize expensive calculations** - Use `useMemo` for computationally expensive operations
4. **Avoid inline objects/arrays** - In JSX props, these create new references on every render
5. **Use key props correctly** - Stable, unique keys prevent unnecessary re-renders
6. **Lazy load heavy components** - Use `React.lazy()` for routes or rarely-used features
7. **Debounce user input** - For search, auto-save, and other frequent operations
8. **Limit list rendering** - Use virtualization for large lists (react-window)

### For Users

1. **Limit notes directory size** - Very large directories (1000+ files) may slow down initial load
2. **Regular backups** - Export/import can be slow with many files
3. **Close unused notes** - Only keep actively edited notes open
4. **Disable auto-processing** - If not needed, disable for better performance
5. **Use faster LLM models** - GPT-3.5 is faster than GPT-4

## Performance Targets

### Load Time
- Initial app launch: < 2 seconds
- File tree load (100 files): < 500ms
- File tree load (1000 files): < 2 seconds

### Runtime
- Note switching: < 200ms
- Auto-save: < 100ms
- Search (100 files): < 300ms
- File tree rendering: 60fps

### Bundle Size
- Main process bundle: < 500KB
- Renderer initial bundle: < 300KB
- Total vendor chunks: < 1MB
- CodeMirror chunk: < 500KB

## Common Performance Issues

### Issue: Slow File Tree Rendering

**Symptoms:** File tree takes long to render or scroll

**Solutions:**
- Implement virtualization with react-window
- Lazy load folder contents
- Limit initial expansion depth

### Issue: Editor Lag

**Symptoms:** Typing feels slow or delayed

**Solutions:**
- Disable unnecessary CodeMirror extensions
- Reduce auto-save frequency
- Check for synchronous operations in onChange handlers

### Issue: High Memory Usage

**Symptoms:** App becomes slow over time

**Solutions:**
- Close unused editor instances
- Clear LLM service cache periodically
- Check for event listener leaks
- Profile with DevTools Memory tab

### Issue: Slow Search

**Symptoms:** Search takes too long

**Solutions:**
- Increase debounce delay
- Reduce max results limit
- Implement indexed search (future enhancement)
- Use whole-word matching to reduce matches

## Future Optimizations

Potential improvements for future versions:

1. **Virtual File Tree** - Render only visible nodes using react-window
2. **Indexed Search** - Use SQLite FTS for faster full-text search
3. **Web Workers** - Offload search and parsing to background threads
4. **Incremental Parsing** - Parse only changed portions of markdown files
5. **Lazy Component Loading** - Code-split routes and heavy components
6. **Service Worker** - Cache static assets for faster startup
7. **Native Modules** - Use native code for CPU-intensive operations
8. **Connection Pooling** - Reuse HTTP connections for LLM APIs
9. **Request Batching** - Batch multiple LLM requests when possible
10. **Progressive Loading** - Load UI shell first, then content

## Measuring Impact

When implementing optimizations, always measure before and after:

1. **Lighthouse** - Run Lighthouse audit in DevTools
2. **Bundle Size** - Check `dist/` folder size before and after
3. **Load Time** - Measure with `console.time()` / `console.timeEnd()`
4. **Memory** - Compare heap snapshots
5. **User Timing API** - Add performance marks for critical operations

## Contributing

When contributing code, please:
- Run production build and test performance
- Avoid adding unnecessary dependencies
- Profile your changes if they touch hot paths
- Update this document with new optimizations

---

Last updated: 2025-01-15
