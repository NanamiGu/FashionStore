(() => {
  const CART_KEY = "stylehub_cart";

  const load = () => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    } catch (error) {
      return [];
    }
  };

  const save = (items) => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  };

  const buildKey = (id, size, color) => `${id}__${size}__${color}`;

  const add = (id, { qty = 1, size = "M", color = "Default" } = {}) => {
    const items = load();
    const key = buildKey(id, size, color);
    const existing = items.find((item) => item.key === key);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({ key, id, size, color, qty });
    }
    save(items);
    return items;
  };

  const remove = (key) => {
    const items = load().filter((item) => item.key !== key);
    save(items);
    return items;
  };

  const updateQty = (key, qty) => {
    const items = load();
    const target = items.find((item) => item.key === key);
    if (target) {
      target.qty = Math.max(1, qty);
      save(items);
    }
    return items;
  };

  const clear = () => save([]);

  const summary = () => {
    const items = load();
    let subtotal = 0;
    items.forEach((item) => {
      const product = window.StylehubProducts?.getById(item.id);
      if (product) {
        subtotal += product.price * item.qty;
      }
    });
    const shipping = subtotal > 200 || subtotal === 0 ? 0 : 15;
    return { subtotal, shipping, total: subtotal + shipping };
  };

  window.StylehubCart = {
    load,
    save,
    add,
    remove,
    updateQty,
    clear,
    summary,
  };
})();
