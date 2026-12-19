import { useEffect, useRef, useState, useContext } from 'react';
import { ThemeContext } from '../context/themeContextValue';

const MermaidChart = ({ chart }) => {
  const containerRef = useRef(null);
  const [svg, setSvg] = useState('');
  const [error, setError] = useState(false);
  const themeContext = useContext(ThemeContext);
  const theme = themeContext?.theme === 'dark' ? 'dark' : 'light';

  useEffect(() => {
    const container = containerRef.current;
    if (!chart || !container) return;

    let isMounted = true;

    const renderChart = async () => {
      try {
        const [mermaidModule, dompurifyModule] = await Promise.all([
          import('mermaid'),
          import('dompurify'),
        ]);
        if (!isMounted) return;

        const mermaid = mermaidModule.default || mermaidModule;
        const DOMPurify = dompurifyModule.default || dompurifyModule;

        const styles = getComputedStyle(container);
        const value = (token) => styles.getPropertyValue(token).trim();
        const paper = value('--site-paper');
        const ink = value('--site-ink');
        const line = value('--site-line');
        mermaid.initialize({
          startOnLoad: false,
          theme: 'base',
          securityLevel: 'strict',
          themeVariables: {
            darkMode: theme === 'dark',
            fontFamily: value('--font-interface'),
            background: value('--site-background'),
            textColor: ink,
            primaryColor: value('--site-tint'),
            primaryTextColor: ink,
            primaryBorderColor: value('--site-accent'),
            secondaryColor: paper,
            secondaryTextColor: ink,
            secondaryBorderColor: line,
            tertiaryColor: paper,
            tertiaryTextColor: ink,
            tertiaryBorderColor: line,
            lineColor: value('--site-muted'),
            clusterBkg: paper,
            clusterBorder: line,
            edgeLabelBackground: paper,
          },
        });
        const id = `mermaid-chart-${window.crypto.randomUUID()}`;
        const { svg } = await mermaid.render(id, chart);
        if (isMounted) {
          const cleanSvg = DOMPurify.sanitize(svg, {
            ADD_TAGS: ['foreignObject'],
            HTML_INTEGRATION_POINTS: { foreignobject: true },
          });
          setSvg(cleanSvg);
          setError(false);
        }
      } catch (e) {
        console.error("Mermaid parsing error:", e);
        if (isMounted) {
          setError(true);
        }
      }
    };

    renderChart();

    return () => {
      isMounted = false;
    };
  }, [chart, theme]);

  if (error) {
    return (
      <div className="alert alert-danger mermaid-error" role="alert">
        <p className="mb-2 fw-bold">Failed to render Mermaid chart.</p>
        <pre>{chart}</pre>
      </div>
    );
  }

  return (
    <div
      className="mermaid-container"
      data-theme={theme}
      ref={containerRef}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};

export default MermaidChart;
