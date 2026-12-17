// Houdini VEX Tokenizer & Syntax Highlighter
// Single-pass tokenizer to prevent double-replacement and HTML tag corruption

export function highlightVex(code) {
  if (!code) return '';

  const escapeHtml = (str) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const lines = code.split('\n');

  const highlightedLines = lines.map((line) => {
    let result = '';
    let remaining = line;

    // Token definitions in priority order
    // 1. Comments: // ...
    // 2. Strings: "..." or '...'
    // 3. Attributes: @P, @v, @N, @ptnum, etc.
    // 4. Numbers: 0.5, 10, etc.
    // 5. Function calls: curlnoise(, chf(, etc.
    // 6. Keywords: vector, float, int, if, for, etc.
    // 7. Operators & punctuation

    const tokenRegex = new RegExp(
      [
        '(?<comment>//.*$|/\\*.*?\\*/)',
        '(?<string>"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\')',
        '(?<attribute>@[a-zA-Z0-9_]+(?:\\.[a-zA-Z0-9_]+)?)',
        '(?<func>\\b(?:curlnoise|anoise|snoise|wnoise|xnoise|pnoise|worleynoise|flownoise|chf|chv|chi|chs|chramp|chp|clamp|fit|fit01|fit11|lerp|normalize|length|distance|cross|dot|dihedral|qmultiply|slerp|minpos|primuv|relbbox|nearpoints|nearpoint|pcopen|pciterate|pcfilter|addpoint|addprim|removepoint|removeprim|setpointattrib|point|prim|detail|radians|degrees|sin|cos|tan|atan2|exp|log|sqrt|pow|abs|volumesample|volumegradient|toNDC|ident|rotate|set|rand|smooth|len|npoints)(?=\\s*\\())',
        '(?<keyword>\\b(?:vector|vector4|matrix|matrix3|float|int|string|dict|struct|for|foreach|while|do|if|else|return|break|continue|export|static|void)\\b)',
        '(?<number>\\b\\d+(?:\\.\\d+)?f?\\b)',
      ].join('|'),
      'g'
    );

    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(line)) !== null) {
      // Non-matched plain text before the token
      if (match.index > lastIndex) {
        result += escapeHtml(line.substring(lastIndex, match.index));
      }

      const { comment, string, attribute, func, keyword, number } = match.groups || {};

      if (comment) {
        result += `<span class="vex-comment">${escapeHtml(comment)}</span>`;
      } else if (string) {
        result += `<span class="vex-string">${escapeHtml(string)}</span>`;
      } else if (attribute) {
        result += `<span class="vex-attribute">${escapeHtml(attribute)}</span>`;
      } else if (func) {
        result += `<span class="vex-function">${escapeHtml(func)}</span>`;
      } else if (keyword) {
        result += `<span class="vex-keyword">${escapeHtml(keyword)}</span>`;
      } else if (number) {
        result += `<span class="vex-number">${escapeHtml(number)}</span>`;
      }

      lastIndex = tokenRegex.lastIndex;
    }

    // Remaining text after last token
    if (lastIndex < line.length) {
      result += escapeHtml(line.substring(lastIndex));
    }

    return result;
  });

  return highlightedLines.join('\n');
}
