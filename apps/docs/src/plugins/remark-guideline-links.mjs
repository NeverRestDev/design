const GUIDELINE_LINK = /^\.\/([a-z0-9-]+)\.md(#[\w-]+)?$/;

const route = (name) => (name === 'index' ? '/' : `/${name}/`);

const visit = (node, fn) => {
  fn(node);
  for (const child of node.children ?? []) visit(child, fn);
};

export function remarkGuidelineLinks() {
  return (tree) =>
    visit(tree, (node) => {
      if (node.type !== 'link') return;
      const match = node.url.match(GUIDELINE_LINK);
      if (match) node.url = `${route(match[1])}${match[2] ?? ''}`;
    });
}
