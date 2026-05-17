(() => {
  const formatPrice = (value) => `$${value.toFixed(2)}`;

  const showToast = (message, type = "success") => {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  };

  const setYear = () => {
    const yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  };

  const initLoadingScreen = () => {
    const screen = document.getElementById("loadingScreen");
    if (!screen) return;
    window.addEventListener("load", () => {
      setTimeout(() => screen.classList.add("hidden"), 300);
    });
  };

  const initTheme = () => {
    const toggle = document.getElementById("themeToggle");
    if (!toggle) return;
    const saved = localStorage.getItem("stylehub_theme");
    if (saved === "dark") {
      document.documentElement.dataset.theme = "dark";
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    toggle.addEventListener("click", () => {
      const current = document.documentElement.dataset.theme;
      const next = current === "dark" ? "" : "dark";
      if (next) {
        document.documentElement.dataset.theme = next;
      } else {
        document.documentElement.removeAttribute("data-theme");
      }
      localStorage.setItem("stylehub_theme", next ? "dark" : "light");
    });
  };

  const renderStars = (rating) => {
    const rounded = Math.round(rating);
    return Array.from({ length: 5 })
      .map((_, index) =>
        index < rounded
          ? '<span class="star">★</span>'
          : '<span class="star muted">★</span>'
      )
      .join("");
  };

  const productCard = (product) => `
    <article class="product-card hover-lift" data-product-id="${product.id}">
      <a href="product.html?id=${product.id}">
        <img src="${product.images[0]}" alt="${product.name}" />
      </a>
      <div>
        <h3>${product.name}</h3>
        <span class="eyebrow">${product.category}</span>
      </div>
      <div class="rating-row">${renderStars(product.rating)}</div>
      <div class="product-meta">
        <span>${formatPrice(product.price)}</span>
        <span class="badge glow">${product.color}</span>
      </div>
      <div class="product-actions">
        <button class="btn ghost" data-action="wishlist" data-id="${product.id}">
          Wishlist
        </button>
        <button class="btn primary" data-action="cart" data-id="${product.id}">
          Add
        </button>
      </div>
    </article>
  `;

  const renderProductGrids = () => {
    const grids = document.querySelectorAll("[data-product-grid]");
    if (!grids.length) return;
    const products = window.StylehubProducts?.all() || [];
    grids.forEach((grid) => {
      const type = grid.dataset.productGrid;
      let items = products;
      if (type === "featured") {
        items = products.filter((product) => product.featured);
      }
      if (type === "trending") {
        items = products.filter((product) => product.trending);
      }
      if (type === "related") {
        const currentId =
          new URLSearchParams(window.location.search).get("id") ||
          products[0]?.id;
        const current = window.StylehubProducts?.getById(currentId);
        items = current
          ? products.filter(
              (product) =>
                product.id !== currentId &&
                product.category === current.category
            )
          : products.filter((product) => product.trending);
      }
      grid.innerHTML = items.slice(0, 4).map(productCard).join("");
    });
  };

  const initHeroSlider = () => {
    const heroImage = document.getElementById("heroImage");
    const dots = document.querySelectorAll(".hero-dots .dot");
    if (!heroImage || !dots.length) return;
    const images = [
      "assets/images/hero-1.svg",
      "assets/images/hero-2.svg",
      "assets/images/hero-3.svg",
    ];
    let index = 0;
    setInterval(() => {
      index = (index + 1) % images.length;
      heroImage.src = images[index];
      dots.forEach((dot, i) =>
        dot.classList.toggle("active", i === index)
      );
    }, 5000);
  };

  const initShopPage = () => {
    const shopGrid = document.getElementById("shopGrid");
    if (!shopGrid) return;
    const searchInput = document.getElementById("searchInput");
    const filterCategory = document.getElementById("filterCategory");
    const filterSize = document.getElementById("filterSize");
    const filterColor = document.getElementById("filterColor");
    const priceMin = document.getElementById("priceMin");
    const priceMax = document.getElementById("priceMax");
    const sortBy = document.getElementById("sortBy");
    const clearFilters = document.getElementById("clearFilters");
    const resultCount = document.getElementById("resultCount");

    const params = new URLSearchParams(window.location.search);
    const paramCategory = params.get("category");
    if (paramCategory && filterCategory) {
      filterCategory.value = paramCategory;
    }

    const applyFilters = () => {
      let items = window.StylehubProducts?.all() || [];
      const query = searchInput?.value.toLowerCase() || "";
      const category = filterCategory?.value || "all";
      const size = filterSize?.value || "all";
      const color = filterColor?.value || "all";
      const min = Number(priceMin?.value || 0);
      const max = Number(priceMax?.value || 0);

      items = items.filter((product) => {
        const matchesQuery =
          product.name.toLowerCase().includes(query) ||
          product.tags.some((tag) => tag.toLowerCase().includes(query));
        const matchesCategory =
          category === "all" || product.category === category;
        const matchesSize =
          size === "all" || product.sizes.includes(size);
        const matchesColor = color === "all" || product.color === color;
        const matchesMin = !min || product.price >= min;
        const matchesMax = !max || product.price <= max;
        return (
          matchesQuery &&
          matchesCategory &&
          matchesSize &&
          matchesColor &&
          matchesMin &&
          matchesMax
        );
      });

      switch (sortBy?.value) {
        case "price-asc":
          items.sort((a, b) => a.price - b.price);
          break;
        case "price-desc":
          items.sort((a, b) => b.price - a.price);
          break;
        case "newest":
          items.sort((a, b) => b.released - a.released);
          break;
        default:
          items.sort((a, b) => b.reviews - a.reviews);
      }

      shopGrid.innerHTML = items.map(productCard).join("");
      if (resultCount) {
        resultCount.textContent = `${items.length} items`;
      }
    };

    [searchInput, filterCategory, filterSize, filterColor, priceMin, priceMax, sortBy]
      .filter(Boolean)
      .forEach((input) => input.addEventListener("input", applyFilters));

    clearFilters?.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      if (filterCategory) filterCategory.value = "all";
      if (filterSize) filterSize.value = "all";
      if (filterColor) filterColor.value = "all";
      if (priceMin) priceMin.value = "";
      if (priceMax) priceMax.value = "";
      if (sortBy) sortBy.value = "popular";
      applyFilters();
    });

    applyFilters();
  };

  const initProductPage = () => {
    const nameEl = document.getElementById("productName");
    if (!nameEl) return;
    const priceEl = document.getElementById("productPrice");
    const categoryEl = document.getElementById("productCategory");
    const ratingEl = document.getElementById("productRating");
    const descriptionEl = document.getElementById("productDescription");
    const mainImage = document.getElementById("productMainImage");
    const thumbnailList = document.getElementById("thumbnailList");
    const sizeOptions = document.getElementById("sizeOptions");
    const colorOptions = document.getElementById("colorOptions");
    const qtyValue = document.getElementById("qtyValue");
    const addToCartBtn = document.getElementById("addToCartBtn");
    const addToWishlistBtn = document.getElementById("addToWishlistBtn");

    const products = window.StylehubProducts?.all() || [];
    const productId =
      new URLSearchParams(window.location.search).get("id") || products[0]?.id;
    const product =
      window.StylehubProducts?.getById(productId) || products[0];
    if (!product) return;

    nameEl.textContent = product.name;
    priceEl.textContent = formatPrice(product.price);
    categoryEl.textContent = product.category;
    ratingEl.innerHTML = renderStars(product.rating);
    descriptionEl.textContent = product.description;
    if (mainImage) mainImage.src = product.images[0];

    let selectedSize = product.sizes[0];
    let selectedColor = product.colors[0] || product.color;
    let quantity = 1;

    if (thumbnailList) {
      thumbnailList.innerHTML = product.images
        .map(
          (image, index) =>
            `<button data-index="${index}">
              <img src="${image}" alt="${product.name} view ${index + 1}" />
            </button>`
        )
        .join("");
      thumbnailList.addEventListener("click", (event) => {
        const target = event.target.closest("button");
        if (!target) return;
        const index = Number(target.dataset.index);
        if (mainImage) mainImage.src = product.images[index];
      });
    }

    if (sizeOptions) {
      sizeOptions.innerHTML = product.sizes
        .map(
          (size) =>
            `<button data-size="${size}" class="${
              size === selectedSize ? "active" : ""
            }">${size}</button>`
        )
        .join("");
      sizeOptions.addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button) return;
        selectedSize = button.dataset.size;
        sizeOptions.querySelectorAll("button").forEach((btn) => {
          btn.classList.toggle("active", btn === button);
        });
      });
    }

    if (colorOptions) {
      const colors = product.colors.length ? product.colors : [product.color];
      colorOptions.innerHTML = colors
        .map(
          (color) =>
            `<button data-color="${color}" class="${
              color === selectedColor ? "active" : ""
            }">${color}</button>`
        )
        .join("");
      colorOptions.addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button) return;
        selectedColor = button.dataset.color;
        colorOptions.querySelectorAll("button").forEach((btn) => {
          btn.classList.toggle("active", btn === button);
        });
      });
    }

    document.querySelectorAll("[data-qty]").forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.qty;
        quantity = action === "increase" ? quantity + 1 : Math.max(1, quantity - 1);
        if (qtyValue) qtyValue.textContent = quantity;
      });
    });

    addToCartBtn?.addEventListener("click", () => {
      window.StylehubCart?.add(product.id, {
        qty: quantity,
        size: selectedSize,
        color: selectedColor,
      });
      showToast("Added to cart");
    });

    addToWishlistBtn?.addEventListener("click", () => {
      window.StylehubWishlist?.add(product.id);
      showToast("Saved to wishlist");
    });
  };

  const initCartPage = () => {
    const cartItems = document.getElementById("cartItems");
    if (!cartItems) return;
    const emptyState = document.getElementById("cartEmpty");
    const subtotalEl = document.getElementById("cartSubtotal");
    const shippingEl = document.getElementById("cartShipping");
    const totalEl = document.getElementById("cartTotal");

    const render = () => {
      const items = window.StylehubCart?.load() || [];
      if (!items.length) {
        cartItems.innerHTML = "";
        emptyState?.classList.remove("hidden");
      } else {
        emptyState?.classList.add("hidden");
        cartItems.innerHTML = items
          .map((item) => {
            const product = window.StylehubProducts?.getById(item.id);
            if (!product) return "";
            return `
              <div class="cart-item" data-key="${item.key}">
                <img src="${product.images[0]}" alt="${product.name}" />
                <div>
                  <h3>${product.name}</h3>
                  <p>${item.size} · ${item.color}</p>
                  <strong>${formatPrice(product.price)}</strong>
                </div>
                <div class="cart-actions">
                  <div class="qty-controls">
                    <button class="icon-btn" data-action="qty-decrease">-</button>
                    <span>${item.qty}</span>
                    <button class="icon-btn" data-action="qty-increase">+</button>
                  </div>
                  <button class="btn ghost" data-action="remove">Remove</button>
                </div>
              </div>
            `;
          })
          .join("");
      }

      const summary = window.StylehubCart?.summary();
      if (summary) {
        subtotalEl.textContent = formatPrice(summary.subtotal);
        shippingEl.textContent =
          summary.shipping === 0 ? "Free" : formatPrice(summary.shipping);
        totalEl.textContent = formatPrice(summary.total);
      }
    };

    cartItems.addEventListener("click", (event) => {
      const action = event.target.closest("[data-action]")?.dataset.action;
      const wrapper = event.target.closest(".cart-item");
      if (!action || !wrapper) return;
      const key = wrapper.dataset.key;
      const item = window.StylehubCart?.load().find((cart) => cart.key === key);
      if (!item) return;
      if (action === "remove") {
        window.StylehubCart?.remove(key);
        showToast("Removed from cart");
      }
      if (action === "qty-increase") {
        window.StylehubCart?.updateQty(key, item.qty + 1);
      }
      if (action === "qty-decrease") {
        window.StylehubCart?.updateQty(key, item.qty - 1);
      }
      render();
    });

    render();
  };

  const initWishlistPage = () => {
    const wishlistItems = document.getElementById("wishlistItems");
    if (!wishlistItems) return;
    const emptyState = document.getElementById("wishlistEmpty");

    const render = () => {
      const ids = window.StylehubWishlist?.load() || [];
      const products = window.StylehubProducts?.getByIds(ids) || [];
      if (!products.length) {
        wishlistItems.innerHTML = "";
        emptyState?.classList.remove("hidden");
        return;
      }
      emptyState?.classList.add("hidden");
      wishlistItems.innerHTML = products
        .map(
          (product) => `
          <article class="product-card" data-id="${product.id}">
            <img src="${product.images[0]}" alt="${product.name}" />
            <h3>${product.name}</h3>
            <div class="product-meta">
              <span>${formatPrice(product.price)}</span>
              <span class="badge glow">${product.category}</span>
            </div>
            <div class="product-actions">
              <button class="btn primary" data-action="move">Move to cart</button>
              <button class="btn ghost" data-action="remove">Remove</button>
            </div>
          </article>
        `
        )
        .join("");
    };

    wishlistItems.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const card = event.target.closest("[data-id]");
      const id = card?.dataset.id;
      if (!id) return;
      if (button.dataset.action === "remove") {
        window.StylehubWishlist?.remove(id);
        showToast("Removed from wishlist");
      }
      if (button.dataset.action === "move") {
        const product = window.StylehubProducts?.getById(id);
        if (product) {
          window.StylehubCart?.add(id, {
            qty: 1,
            size: product.sizes[0],
            color: product.colors[0] || product.color,
          });
          window.StylehubWishlist?.remove(id);
          showToast("Moved to cart");
        }
      }
      render();
    });

    render();
  };

  const initGlobalActions = () => {
    document.addEventListener("click", (event) => {
      const action = event.target.closest("[data-action]");
      if (!action) return;
      const id = action.dataset.id;
      if (!id) return;
      if (action.dataset.action === "cart") {
        const product = window.StylehubProducts?.getById(id);
        if (product) {
          window.StylehubCart?.add(id, {
            qty: 1,
            size: product.sizes[0],
            color: product.colors[0] || product.color,
          });
          showToast("Added to cart");
        }
      }
      if (action.dataset.action === "wishlist") {
        window.StylehubWishlist?.toggle(id);
        showToast("Wishlist updated");
      }
    });
  };

  const initFAQ = () => {
    document.querySelectorAll(".faq-item button").forEach((button) => {
      button.addEventListener("click", () => {
        const item = button.parentElement;
        item.classList.toggle("open");
      });
    });
  };

  const initForms = () => {
    document.querySelectorAll("form").forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        showToast("Thanks for reaching out!");
        form.reset();
      });
    });
  };

  setYear();
  initLoadingScreen();
  initTheme();
  renderProductGrids();
  initHeroSlider();
  initShopPage();
  initProductPage();
  initCartPage();
  initWishlistPage();
  initGlobalActions();
  initFAQ();
  initForms();
})();
