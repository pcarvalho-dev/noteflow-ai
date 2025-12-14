import React, { useState, useCallback, useMemo } from 'react';
import { FileNode as FileNodeType } from '@shared/types/file.types';
import './FileNode.css';

interface FileNodeProps {
  node: FileNodeType;
  onSelect: (node: FileNodeType) => void;
  onContextMenu: (node: FileNodeType, event: React.MouseEvent) => void;
  selectedPath: string | null;
}

const FileNode: React.FC<FileNodeProps> = React.memo(({
  node,
  onSelect,
  onContextMenu,
  selectedPath,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const isFolder = node.type === 'folder';
  const hasChildren = isFolder && node.children && node.children.length > 0;
  const isSelected = selectedPath === node.path;

  const handleClick = useCallback(() => {
    if (isFolder) {
      setIsExpanded(!isExpanded);
    }
    onSelect(node);
  }, [isFolder, isExpanded, node, onSelect]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    onContextMenu(node, e);
  }, [node, onContextMenu]);

  return (
    <div className="file-node">
      <div
        className={`file-node-content ${isSelected ? 'selected' : ''}`}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
      >
        {isFolder && (
          <span className="folder-icon">
            {isExpanded ? '📂' : '📁'}
          </span>
        )}
        {!isFolder && <span className="file-icon">📄</span>}
        <span className="file-name">{node.name}</span>
      </div>

      {isFolder && isExpanded && hasChildren && (
        <div className="file-node-children">
          {node.children!.map((child) => (
            <FileNode
              key={child.id}
              node={child}
              onSelect={onSelect}
              onContextMenu={onContextMenu}
              selectedPath={selectedPath}
            />
          ))}
        </div>
      )}
    </div>
  );
});

FileNode.displayName = 'FileNode';

export default FileNode;
