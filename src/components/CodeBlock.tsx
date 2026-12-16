const KEYWORDS =
  /\b(const|let|var|function|return|if|else|for|while|new|class|await|async|try|catch|import|export|from|default|typeof|instanceof|delete|in|of|switch|case|break|continue|throw|document|window)\b/g;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlight(code: string, lang: string): string {
  let html = escapeHtml(code);

  // Comments
  html = html.replace(
    /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|&lt;!--[\s\S]*?--&gt;)/g,
    '<span class="text-slate-500 italic">$1</span>'
  );

  // Strings
  html = html.replace(
    /('[^'\n]*'|"[^"\n]*"|`[^`\n]*`)/g,
    '<span class="text-mint-300">$1</span>'
  );

  if (lang === 'css') {
    // Selectors (lines ending with {)
    html = html.replace(
      /^([^{\n/@][^{\n]*)\{/gm,
      '<span class="text-sky-350">$1</span>{'
    );
    // Properties
    html = html.replace(
      /([a-zA-Z-]+)(\s*:)/g,
      '<span class="text-amber-350">$1</span>$2'
    );
    // Numbers + units
    html = html.replace(
      /\b(\d+\.?\d*)(px|rem|em|%|s|ms|vh|vw|deg|fr)?\b/g,
      '<span class="text-orange-300">$1$2</span>'
    );
  } else if (lang === 'javascript') {
    html = html.replace(KEYWORDS, '<span class="text-violet-400">$1</span>');
    html = html.replace(
      /\b(\d+\.?\d*)\b/g,
      '<span class="text-orange-300">$1</span>'
    );
    html = html.replace(
      /([a-zA-Z_$][\w$]*)(\()/g,
      '<span class="text-sky-350">$1</span>$2'
    );
  } else {
    // HTML: tags and attributes
    html = html.replace(
      /(&lt;\/?)([a-zA-Z][\w-]*)/g,
      '$1<span class="text-sky-350">$2</span>'
    );
    html = html.replace(
      /([a-zA-Z-]+)(=)(&quot;|")([^&"]*?)(&quot;|")/g,
      '<span class="text-amber-350">$1</span>$2<span class="text-mint-300">"$4"</span>'
    );
  }

  return html;
}

interface CodeBlockProps {
  code: string;
  lang: string;
  maxHeight?: number;
}

export default function CodeBlock({ code, lang, maxHeight = 420 }: CodeBlockProps) {
  const html = highlight(code, lang);

  return (
    <pre
      className="scrollbar-thin overflow-auto rounded-xl bg-ink-950 p-5 font-mono text-[12.5px] leading-relaxed text-slate-300 ring-1 ring-white/5"
      style={{ maxHeight }}
    >
      <code dangerouslySetInnerHTML={{ __html: html }} />
    </pre>
  );
}
