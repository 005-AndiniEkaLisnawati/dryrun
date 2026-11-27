export function buildTree(items) {
  const map = new Map(items.map(i => [i.id, { id: i.id, label: i.label, children: [] }]));
  const roots = [];
  for (const item of items) {
    const node = map.get(item.id);
    const parent = item.parentId != null ? map.get(item.parentId) : undefined;
    (parent ? parent.children : roots).push(node);
  }
  return roots;
}
