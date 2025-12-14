import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { setLeftSidebarWidth, setRightSidebarWidth, toggleLeftSidebar, toggleRightSidebar } from '../../store/slices/panelSlice';
import './PanelContainer.css';

interface PanelContainerProps {
  side: 'left' | 'right';
  children: React.ReactNode;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
}

const PanelContainer: React.FC<PanelContainerProps> = ({
  side,
  children,
  defaultWidth = 280,
  minWidth = 200,
  maxWidth = 600,
}) => {
  const dispatch = useDispatch();
  const panelState = useSelector((state: RootState) => state.panel);
  const [isResizing, setIsResizing] = useState(false);
  const resizeRef = useRef<HTMLDivElement>(null);

  const panel = side === 'left' ? panelState.leftSidebar : panelState.rightSidebar;
  const setWidth = side === 'left' ? setLeftSidebarWidth : setRightSidebarWidth;
  const toggle = side === 'left' ? toggleLeftSidebar : toggleRightSidebar;

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;

      const newWidth = side === 'left' ? e.clientX : window.innerWidth - e.clientX;
      const clampedWidth = Math.max(minWidth, Math.min(maxWidth, newWidth));
      dispatch(setWidth(clampedWidth));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = side === 'left' ? 'ew-resize' : 'ew-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, side, minWidth, maxWidth, dispatch, setWidth]);

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  if (!panel.visible) {
    return (
      <div className={`panel-container panel-container-${side} panel-container-hidden`}>
        <button
          className="panel-toggle-button panel-toggle-button-hidden"
          onClick={() => dispatch(toggle())}
          title={side === 'left' ? 'Show Sidebar' : 'Show Right Panel'}
        >
          {side === 'left' ? '▶' : '◀'}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`panel-container panel-container-${side}`}
      style={{ width: `${panel.width}px` }}
    >
      <div className="panel-content">
        {children}
      </div>
      <div
        ref={resizeRef}
        className="panel-resize-handle"
        onMouseDown={handleResizeStart}
        title="Drag to resize"
      />
      <button
        className="panel-toggle-button panel-toggle-button-visible"
        onClick={() => dispatch(toggle())}
        title={side === 'left' ? 'Hide Sidebar' : 'Hide Right Panel'}
      >
        {side === 'left' ? '◀' : '▶'}
      </button>
    </div>
  );
};

export default PanelContainer;
