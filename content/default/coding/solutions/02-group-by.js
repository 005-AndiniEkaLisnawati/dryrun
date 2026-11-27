export function groupBy(list, keyFn) {
  return list.reduce((acc, item) => {
    const key = keyFn(item);
    (acc[key] ??= []).push(item);
    return acc;
  }, {});
}

export function summarizeOrders(orders) {
  const groups = groupBy(orders, o => o.customer);
  return Object.entries(groups)
    .map(([customer, items]) => ({
      customer,
      totalOrders: items.length,
      totalAmount: items.reduce((sum, o) => sum + o.amount, 0),
    }))
    .sort((a, b) => b.totalAmount - a.totalAmount);
}
