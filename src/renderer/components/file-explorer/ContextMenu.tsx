import React, { useEffect, useRef } from 'react';
import { FileNode } from '@shared/types/file.types';
import { useFiles } from '../../hooks/useFiles';
import './ContextMenu.css';

interface ContextMenuProps {
  node: FileNode;
  x: number;
  y: number;
  onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ node, x, y, onClose }) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const { deleteFile, deleteFolder, loadDirectory } = useFiles();

  const isFolder = node.type === 'folder';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const handleNewFile = () => {
    // TODO: Show dialog to create new file
    console.log('New file in:', node.path);
    onClose();
  };

  const handleNewFolder = () => {
    // TODO: Show dialog to create new folder
    console.log('New folder in:', node.path);
    onClose();
  };

  const handleRename = () => {
    // TODO: Show dialog to rename
    console.log('Rename:', node.path);
    onClose();
  };

  const handleDelete = async () => {
    const confirmed = confirm(`Are you sure you want to delete "${node.name}"?`);
    if (!confirmed) {
      onClose();
      return;
    }

    if (isFolder) {
      await deleteFolder(node.path);
    } else {
      await deleteFile(node.path);
    }

    // Reload the parent directory
    const parentDir = node.path.split('/').slice(0, -1).join('/');
    if (parentDir) {
      await loadDirectory(parentDir);
    }

    onClose();
  };

  return (
    <div
      ref={menuRef}
      className="context-menu"
      style={{ top: y, left: x }}
    >
      {isFolder && (
        <>
          <div className="context-menu-item" onClick={handleNewFile}>
            <span className="context-menu-icon">📄</span>
            New File
          </div>
          <div className="context-menu-item" onClick={handleNewFolder}>
            <span className="context-menu-icon">📁</span>
            New Folder
          </div>
          <div className="context-menu-divider" />
        </>
      )}

      <div className="context-menu-item" onClick={handleRename}>
        <span className="context-menu-icon">✏️</span>
        Rename
      </div>

      <div className="context-menu-divider" />

      <div className="context-menu-item danger" onClick={handleDelete}>
        <span className="context-menu-icon">🗑️</span>
        Delete
      </div>
    </div>
  );
};

export default ContextMenu;
