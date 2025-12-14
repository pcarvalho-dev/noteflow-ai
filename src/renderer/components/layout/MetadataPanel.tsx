import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { useFiles } from '../../hooks/useFiles';
import { t } from '../../utils/i18n';
import './MetadataPanel.css';

const MetadataPanel: React.FC = () => {
  const { currentFile } = useSelector((state: RootState) => state.file);
  const { updateFile } = useFiles();
  const [editingField, setEditingField] = useState<string | null>(null);
  const [metadata, setMetadata] = useState(currentFile?.metadata || {});
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    if (currentFile?.metadata) {
      setMetadata(currentFile.metadata);
    }
  }, [currentFile]);

  if (!currentFile) {
    return (
      <div className="metadata-panel">
        <div className="metadata-header" onClick={() => setIsCollapsed(!isCollapsed)}>
          <h3>{t('metadata.title')}</h3>
          <button className="metadata-toggle" title={isCollapsed ? t('window.maximize') : t('window.minimize')}>
            {isCollapsed ? '▶' : '▼'}
          </button>
        </div>
        {!isCollapsed && (
        <div className="metadata-content">
          <p className="metadata-placeholder">
            {t('metadata.noFile')}
          </p>
        </div>
        )}
      </div>
    );
  }

  const handleFieldChange = (field: string, value: any) => {
    const updatedMetadata = { ...metadata, [field]: value };
    setMetadata(updatedMetadata);
  };

  const handleFieldBlur = async (field: string) => {
    setEditingField(null);
    // Save metadata
    if (currentFile) {
      await updateFile(currentFile.path, currentFile.content, metadata);
    }
  };

  const handleAddTag = () => {
    const tag = prompt('Enter new tag:');
    if (tag && tag.trim()) {
      const tags = metadata.tags || [];
      if (!tags.includes(tag.trim())) {
        handleFieldChange('tags', [...tags, tag.trim()]);
        if (currentFile) {
          updateFile(currentFile.path, currentFile.content, {
            ...metadata,
            tags: [...tags, tag.trim()],
          });
        }
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const tags = (metadata.tags || []).filter((tag: string) => tag !== tagToRemove);
    handleFieldChange('tags', tags);
    if (currentFile) {
      updateFile(currentFile.path, currentFile.content, {
        ...metadata,
        tags,
      });
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleString();
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="metadata-panel">
      <div className="metadata-header" onClick={() => setIsCollapsed(!isCollapsed)}>
        <h3>{t('metadata.title')}</h3>
        <button className="metadata-toggle" title={isCollapsed ? t('window.maximize') : t('window.minimize')}>
          {isCollapsed ? '▶' : '▼'}
        </button>
      </div>

      {!isCollapsed && (
      <div className="metadata-content">
        {/* Title */}
        <div className="metadata-field">
          <label>{t('metadata.titleLabel')}</label>
          {editingField === 'title' ? (
            <input
              type="text"
              value={metadata.title || ''}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              onBlur={() => handleFieldBlur('title')}
              autoFocus
            />
          ) : (
            <div
              className="metadata-value editable"
              onClick={() => setEditingField('title')}
            >
              {metadata.title || t('metadata.noTitle')}
            </div>
          )}
        </div>

        {/* Category */}
        <div className="metadata-field">
          <label>{t('metadata.categoryLabel')}</label>
          {editingField === 'category' ? (
            <input
              type="text"
              value={metadata.category || ''}
              onChange={(e) => handleFieldChange('category', e.target.value)}
              onBlur={() => handleFieldBlur('category')}
              autoFocus
            />
          ) : (
            <div
              className="metadata-value editable"
              onClick={() => setEditingField('category')}
            >
              {metadata.category || t('metadata.noCategory')}
            </div>
          )}
        </div>

        {/* Tags */}
        <div className="metadata-field">
          <label>{t('metadata.tagsLabel')}</label>
          <div className="metadata-tags">
            {(metadata.tags || []).map((tag: string, index: number) => (
              <span key={index} className="tag">
                {tag}
                <button
                  className="tag-remove"
                  onClick={() => handleRemoveTag(tag)}
                  title="Remove tag"
                >
                  ×
                </button>
              </span>
            ))}
            <button className="tag-add" onClick={handleAddTag}>
              {t('metadata.addTag')}
            </button>
          </div>
        </div>

        {/* Created */}
        <div className="metadata-field">
          <label>{t('metadata.createdLabel')}</label>
          <div className="metadata-value">
            {formatDate(metadata.created)}
          </div>
        </div>

        {/* Modified */}
        <div className="metadata-field">
          <label>{t('metadata.modifiedLabel')}</label>
          <div className="metadata-value">
            {formatDate(metadata.modified)}
          </div>
        </div>

        {/* File path */}
        <div className="metadata-field">
          <label>{t('metadata.pathLabel')}</label>
          <div className="metadata-value small">
            {currentFile.path}
          </div>
        </div>
      </div>
      )}
    </div>
  );
};

export default MetadataPanel;
