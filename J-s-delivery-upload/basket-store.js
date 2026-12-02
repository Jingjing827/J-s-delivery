// Store only menu references, flavours and quantities. Prices come from the menu.
const basketStore = (() => {
  const key = "js-delivery-basket-v1";
  const catalog = new Map();
  const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

  for (const category of menuCategories) {
    for (const item of category.items) {
      catalog.set(category.id + "/" + item.photo, { ...item, categoryId: category.id });
    }
  }

  function allowed(id, flavour) {
    const item = catalog.get(id);
    return item && (item.flavours ? item.flavours.includes(flavour) : flavour === "");
  }

  let fallback = [];
  let storageAvailable = true;

  function read() {
    if (!storageAvailable) return fallback;
    try {
      const stored = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(stored) ? stored.filter(line =>
        line && allowed(line.id, line.flavour) &&
        Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= 999
      ) : [];
    } catch {
      return fallback;
    }
  }

  function save(lines) {
    fallback = lines;
    try {
      localStorage.setItem(key, JSON.stringify(lines));
    } catch {
      // The current page can still use its in-memory basket if storage is blocked.
      storageAvailable = false;
    }
  }

  function change(id, flavour, delta) {
    if (!allowed(id, flavour)) return;
    const lines = read();
    const index = lines.findIndex(line => line.id === id && line.flavour === flavour);
    const quantity = delta === null ? 0 : Math.min(999, (lines[index]?.quantity || 0) + delta);

    if (index >= 0) {
      if (quantity > 0) lines[index].quantity = quantity;
      else lines.splice(index, 1);
    } else if (quantity > 0) {
      lines.push({ id, flavour, quantity });
    }
    save(lines);
  }

  function summary() {
    const lines = read().map(line => {
      const item = catalog.get(line.id);
      const unit = Math.round(item.price * 100);
      return { ...line, item, unit, total: unit * line.quantity };
    });
    const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
    const count = lines.reduce((sum, line) => sum + line.quantity, 0);
    const delivery = count ? 299 : 0;
    const service = count ? 150 : 0;
    return { lines, count, subtotal, delivery, service, total: subtotal + delivery + service };
  }

  return {
    change, summary,
    clear: () => save([]),
    format: pence => money.format(pence / 100),
    name: line => line.flavour ? line.item.name + " (" + line.flavour + ")" : line.item.name,
    photo: item => "assets/images/food/" + item.categoryId + "/" + encodeURIComponent(item.photo)
  };
})();

function updateBasketCounter(count) {
  const link = document.querySelector("#basket-toggle");
  document.querySelector("#basket-count").textContent = count;
  link.setAttribute("aria-label", "Basket, " + count + (count === 1 ? " item" : " items"));
}
