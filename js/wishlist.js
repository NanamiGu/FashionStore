(() => {
  const WISHLIST_KEY = "stylehub_wishlist";

  const load = () => {
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
    } catch (error) {
      return [];
    }
  };

  const save = (items) => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  };

  const add = (id) => {
    const items = load();
    if (!items.includes(id)) {
      items.push(id);
      save(items);
    }
    return items;
  };

  const remove = (id) => {
    const items = load().filter((item) => item !== id);
    save(items);
    return items;
  };

  const toggle = (id) => {
    const items = load();
    if (items.includes(id)) {
      return remove(id);
    }
    return add(id);
  };

  const has = (id) => load().includes(id);

  window.StylehubWishlist = {
    load,
    save,
    add,
    remove,
    toggle,
    has,
  };
})();
