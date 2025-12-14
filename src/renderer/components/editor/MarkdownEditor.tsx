import React, { useEffect, useRef } from 'react';
import { EditorView } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { basicSetup } from '@codemirror/basic-setup';
import { markdown } from '@codemirror/lang-markdown';
import { oneDark } from '@codemirror/theme-one-dark';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { setContent } from '../../store/slices/editorSlice';
import './MarkdownEditor.css';

interface MarkdownEditorProps {
  initialContent?: string;
  onChange?: (content: string) => void;
  readOnly?: boolean;
}

const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  initialContent = '',
  onChange,
  readOnly = false,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const dispatch = useDispatch();
  const theme = useSelector((state: RootState) => state.config.config.general?.theme || 'dark');

  useEffect(() => {
    if (!editorRef.current) return;

    // Create editor extensions
    const extensions = [
      basicSetup,
      markdown(),
      EditorView.lineWrapping,
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          const content = update.state.doc.toString();
          dispatch(setContent(content));
          if (onChange) {
            onChange(content);
          }
        }
      }),
    ];

    // Add theme
    if (theme === 'dark') {
      extensions.push(oneDark);
    }

    // Create editor state
    const state = EditorState.create({
      doc: initialContent,
      extensions,
    });

    // Create editor view
    const view = new EditorView({
      state,
      parent: editorRef.current,
    });

    viewRef.current = view;

    // Cleanup
    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [theme]); // Recreate when theme changes

  // Update content when initialContent changes
  useEffect(() => {
    if (viewRef.current && initialContent !== viewRef.current.state.doc.toString()) {
      const transaction = viewRef.current.state.update({
        changes: {
          from: 0,
          to: viewRef.current.state.doc.length,
          insert: initialContent,
        },
      });
      viewRef.current.dispatch(transaction);
    }
  }, [initialContent]);

  return <div ref={editorRef} className="markdown-editor" />;
};

export default MarkdownEditor;
