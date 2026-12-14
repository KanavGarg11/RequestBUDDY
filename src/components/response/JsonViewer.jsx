// safe json syntax highlighter using plain React <span>s instead of dangerouslySetInnerHTML
// (important for security so untrusted API responses cant inject HTML or script tags)

const MAX_HIGHLIGHT_LENGTH = 120000;

// matches json strings (with optional trailing ":" for keys), booleans, null, or numbers
const JSON_TOKEN_REGEX =
  /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g;

// splits one line of pretty-printed JSON into colored <span> tokens
function highlightJsonLine(line, lineIndex) {
  const parts = [];
  let lastIndex = 0;

  // reset regex pointer before running exec loop on a new line
  JSON_TOKEN_REGEX.lastIndex = 0;
  let match = JSON_TOKEN_REGEX.exec(line);

  while (match !== null) {
    // keep brackets/commas/spaces between tokens as plain muted text
    if (match.index > lastIndex) {
      parts.push(
        <span key={`p-${lineIndex}-${lastIndex}`} className="text-slate-500 dark:text-slate-400">
          {line.slice(lastIndex, match.index)}
        </span>
      );
    }

    const token = match[0];
    let tokenClass = 'text-amber-600 dark:text-amber-400'; // numbers

    if (token.startsWith('"')) {
      if (token.endsWith(':')) {
        tokenClass = 'text-indigo-600 dark:text-indigo-400 font-medium'; // object key
      } else {
        tokenClass = 'text-emerald-600 dark:text-emerald-400'; // string value
      }
    } else if (token === 'true' || token === 'false') {
      tokenClass = 'text-violet-600 dark:text-violet-400 font-semibold';
    } else if (token === 'null') {
      tokenClass = 'text-rose-600 dark:text-rose-400 italic';
    }

    parts.push(
      <span key={`t-${lineIndex}-${match.index}`} className={tokenClass}>
        {token}
      </span>
    );

    lastIndex = match.index + token.length;
    match = JSON_TOKEN_REGEX.exec(line);
  }

  // append whatever is left at the end of the line (usually trailing comma)
  if (lastIndex < line.length) {
    parts.push(
      <span key={`e-${lineIndex}-${lastIndex}`} className="text-slate-500 dark:text-slate-400">
        {line.slice(lastIndex)}
      </span>
    );
  }

  return parts;
}

function JsonViewer(props) {
  const text = props.jsonText || '';

  // skip coloring huge payloads (>120kb) so rendering doesnt lag the browser
  if (text.length > MAX_HIGHLIGHT_LENGTH) {
    return (
      <pre className="font-mono text-xs text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto whitespace-pre-wrap break-words">
        {text}
      </pre>
    );
  }

  const lines = text.split('\n');

  return (
    <pre className="font-mono text-xs bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto leading-relaxed">
      {lines.map((line, lineIndex) => (
        <div key={lineIndex} className="whitespace-pre-wrap break-words">
          {highlightJsonLine(line, lineIndex)}
        </div>
      ))}
    </pre>
  );
}

export default JsonViewer;
