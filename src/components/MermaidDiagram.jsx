import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { useAppStore } from '../store/useAppStore';

mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'loose',
  fontFamily: 'Inter, sans-serif',
});

export const MermaidDiagram = ({ syntax, title }) => {
  const containerRef = useRef(null);
  const [svgContent, setSvgContent] = useState('');
  const [renderError, setRenderError] = useState(false);
  const { theme } = useAppStore();

  useEffect(() => {
    let isMounted = true;
    const renderDiagram = async () => {
      if (!syntax) return;
      try {
        setRenderError(false);
        const isDark = document.documentElement.classList.contains('dark');
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? 'dark' : 'default',
          fontFamily: 'Inter, sans-serif',
        });
        
        const id = `mermaid-${Math.random().toString(36).substring(2, 9)}`;
        const { svg } = await mermaid.render(id, syntax);
        if (isMounted) {
          setSvgContent(svg);
        }
      } catch (err) {
        console.error("Mermaid Render Error:", err);
        if (isMounted) setRenderError(true);
      }
    };

    renderDiagram();
    return () => {
      isMounted = false;
    };
  }, [syntax, theme]);

  return (
    <div className="bg-surface-container-low border border-outline-variant/50 rounded-xl p-4 my-4 overflow-x-auto">
      {title && (
        <h4 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary inline-block"></span>
          {title}
        </h4>
      )}
      {renderError ? (
        <div className="p-4 bg-error-container/20 border border-error/30 rounded-lg text-xs font-mono text-error">
          Failed to render diagram syntax.
          <pre className="mt-2 text-[11px] opacity-80 whitespace-pre-wrap">{syntax}</pre>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="flex justify-center items-center min-h-[140px] [&>svg]:max-w-full [&>svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svgContent }}
        />
      )}
    </div>
  );
};
