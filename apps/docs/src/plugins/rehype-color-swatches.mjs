const COLOR = /^(#[0-9a-f]{3,8}|rgba?\([^)]*\))$/i;

const visit = (node, fn) => {
  fn(node);
  for (const child of node.children ?? []) visit(child, fn);
};

export function rehypeColorSwatches() {
  return (tree) =>
    visit(tree, (node) => {
      if (node.type !== 'element' || node.tagName !== 'code') return;
      const text = node.children?.length === 1 && node.children[0].type === 'text' ? node.children[0].value : '';
      if (!COLOR.test(text)) return;
      node.children.unshift({
        type: 'element',
        tagName: 'span',
        properties: { className: ['nr-swatch'], style: `background:${text}`, ariaHidden: 'true' },
        children: [],
      });
    });
}
