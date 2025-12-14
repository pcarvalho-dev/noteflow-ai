import React, { useState, useEffect } from 'react';
import { FileNode as FileNodeType } from '@shared/types/file.types';
import FileNode from './FileNode';
import ContextMenu from './ContextMenu';
import { useFiles } from '../../hooks/useFiles';
import { useConfig } from '../../hooks/useConfig';
import { FilterCriteria } from '../search/FilterPanel';
import './FileTree.css';

interface FileTreeProps {
  filters?: FilterCriteria | null;
}

const FileTree: React.FC<FileTreeProps> = ({ filters }) => {
  const { fileTree, loadDirectory, openFile } = useFiles();
  const { config } = useConfig();
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    node: FileNodeType;
    x: number;
    y: number;
  } | null>(null);
  const [filteredPaths, setFilteredPaths] = useState<Set<string>>(new Set());

  // Load initial directory from config
  useEffect(() => {
    const notesDir = config.general?.notesDirectory;
    if (notesDir && notesDir.trim()) {
      console.log('Loading directory from config:', notesDir);
      loadDirectory(notesDir).catch((error) => {
        console.error('Failed to load directory:', error);
      });
    }
  }, [config.general?.notesDirectory, loadDirectory]);

  // Apply filters when they change
  useEffect(() => {
    const applyFilters = async () => {
      if (!filters || !config.general?.notesDirectory) {
        setFilteredPaths(new Set());
        return;
      }

      // Check if any filter is active
      const hasActiveFilters =
        filters.tags.length > 0 ||
        filters.category ||
        filters.dateFrom ||
        filters.dateTo;

      if (!hasActiveFilters) {
        setFilteredPaths(new Set());
        return;
      }

      try {
        const results = await window.api.search.filter(
          config.general.notesDirectory,
          filters
        );
        setFilteredPaths(new Set(results));
      } catch (error) {
        console.error('Error applying filters:', error);
        setFilteredPaths(new Set());
      }
    };

    applyFilters();
  }, [filters, config.general?.notesDirectory]);

  // Helper to check if a node should be visible
  const isNodeVisible = (node: FileNodeType): boolean => {
    // If no filters, show everything
    if (filteredPaths.size === 0) {
      return true;
    }

    // Directories are always visible if they have visible children
    if (node.type === 'directory') {
      return true; // Will be handled by checking children
    }

    // Files are visible if they match the filter
    return filteredPaths.has(node.path);
  };

  // Filter the tree
  const filterTree = (nodes: FileNodeType[]): FileNodeType[] => {
    if (filteredPaths.size === 0) {
      return nodes; // No filtering needed
    }

    return nodes
      .map((node) => {
        if (node.type === 'directory' && node.children) {
          const filteredChildren = filterTree(node.children);
          if (filteredChildren.length > 0) {
            return { ...node, children: filteredChildren };
          }
          return null;
        } else if (node.type === 'file') {
          return isNodeVisible(node) ? node : null;
        }
        return node;
      })
      .filter((node): node is FileNodeType => node !== null);
  };

  const visibleTree = filterTree(fileTree);

  const handleSelectNode = (node: FileNodeType) => {
    setSelectedPath(node.path);

    // If it's a file, open it
    if (node.type === 'file') {
      openFile(node.path);
    }
  };

  const handleContextMenu = (node: FileNodeType, event: React.MouseEvent) => {
    setContextMenu({
      node,
      x: event.clientX,
      y: event.clientY,
    });
  };

  const closeContextMenu = () => {
    setContextMenu(null);
  };

  if (fileTree.length === 0) {
    return (
      <div className="file-tree-empty">
        <p>No directory loaded</p>
        <p className="file-tree-hint">
          Configure a notes directory in settings to get started
        </p>
      </div>
    );
  }

  return (
    <div className="file-tree">
      {visibleTree.map((node) => (
        <FileNode
          key={node.id}
          node={node}
          onSelect={handleSelectNode}
          onContextMenu={handleContextMenu}
          selectedPath={selectedPath}
        />
      ))}

      {contextMenu && (
        <ContextMenu
          node={contextMenu.node}
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={closeContextMenu}
        />
      )}
    </div>
  );
};

export default FileTree;
