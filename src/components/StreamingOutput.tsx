import { useMemo } from 'react';
import './StreamingOutput.css';

interface StreamingOutputProps {
  text: string;
  highlightJson?: boolean;
}

export function StreamingOutput({ text, highlightJson = true }: StreamingOutputProps) {
  const formattedContent = useMemo(() => {
    if (!highlightJson) {
      return <span>{text}</span>;
    }

    // Split by code blocks and highlight JSON
    const parts: React.ReactNode[] = [];
    const regex = /(```json\s*)([\s\S]*?)(```|$)/g;
    let lastIndex = 0;
    let match;
    let key = 0;

    while ((match = regex.exec(text)) !== null) {
      // Add text before the match
      if (match.index > lastIndex) {
        parts.push(
          <span key={key++}>{text.slice(lastIndex, match.index)}</span>
        );
      }

      // Add the code block with highlighting
      const codeBlockStart = match[1];
      const jsonContent = match[2];
      const codeBlockEnd = match[3];

      parts.push(
        <span key={key++} className="code-block-marker">{codeBlockStart}</span>
      );
      parts.push(
        <span key={key++} className="json-content">{jsonContent}</span>
      );
      if (codeBlockEnd) {
        parts.push(
          <span key={key++} className="code-block-marker">{codeBlockEnd}</span>
        );
      }

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(<span key={key++}>{text.slice(lastIndex)}</span>);
    }

    return parts.length > 0 ? parts : <span>{text}</span>;
  }, [text, highlightJson]);

  return (
    <div className="streaming-output">
      <h3>Streaming Output</h3>
      <div className="output-content">
        <pre>{formattedContent}</pre>
        <span className="cursor" />
      </div>
    </div>
  );
}
