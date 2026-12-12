// Kramdown puts the language on <code>; Rouge may put it on a wrapper.
const blocks = document.querySelectorAll(
  'pre > code.language-mermaid, .language-mermaid pre > code'
);

if (blocks.length) {
  try {
    const { default: mermaid } = await import(
      'https://cdn.jsdelivr.net/npm/mermaid@12.4.1/dist/mermaid.esm.min.mjs'
    );
    const textStyle = getComputedStyle(
      blocks[0].closest('.post-content') || document.body
    );
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      fontFamily: textStyle.fontFamily,
      themeVariables: {
        fontFamily: textStyle.fontFamily,
        fontSize: textStyle.fontSize,
      },
      // Keep labels at their configured size instead of scaling down to fit.
      flowchart: { useMaxWidth: false },
    });

    for (const code of blocks) {
      const original = code.closest('.highlighter-rouge') || code.parentElement;
      const diagram = document.createElement('div');
      diagram.className = 'mermaid';
      diagram.textContent = code.textContent;
      original.replaceWith(diagram);

      try {
        await mermaid.run({ nodes: [diagram] });
        diagram.setAttribute('role', 'region');
        const updateOverflow = () => {
          const overflows = diagram.scrollWidth > diagram.clientWidth + 1;
          diagram.dataset.overflow = String(overflows);
          diagram.setAttribute('aria-label', overflows
            ? 'Diagram; scroll horizontally to see all of it'
            : 'Diagram');
          if (overflows) diagram.setAttribute('tabindex', '0');
          else diagram.removeAttribute('tabindex');
        };
        new ResizeObserver(updateOverflow).observe(diagram);
        updateOverflow();
      } catch (error) {
        // Keep malformed diagrams readable without breaking subsequent ones.
        diagram.replaceWith(original);
        console.warn('Could not render Mermaid diagram:', error);
      }
    }
  } catch (error) {
    // Leave the code blocks intact if the CDN cannot be reached.
    console.warn('Could not load Mermaid:', error);
  }
}
