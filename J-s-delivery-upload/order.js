const isCheckout = document.body.dataset.orderPage === "checkout";
const items = document.querySelector("#order-items");
const empty = document.querySelector("#order-empty");
const summaryPanel = document.querySelector("#order-summary");
const checkoutLink = document.querySelector("#checkout-link");
const form = document.querySelector("#demo-checkout");
const pay = document.querySelector("#pay-demo");
let submitted = false;

function quantityButton(label, text, action, disabled = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "order-secondary";
  button.textContent = text;
  button.setAttribute("aria-label", label);
  button.disabled = disabled;
  button.addEventListener("click", action);
  return button;
}

function itemRow(line, index) {
  const name = basketStore.name(line);
  const row = document.createElement("li");
  row.className = "order-item";
  const copy = document.createElement("div");
  const heading = document.createElement("h3");
  heading.textContent = name;
  const unit = document.createElement("p");
  unit.textContent = basketStore.format(line.unit) + (line.item.unit ? " per " + line.item.unit : " each");
  const price = document.createElement("strong");
  price.textContent = basketStore.format(line.total);
  copy.append(heading, unit);

  if (isCheckout) {
    heading.textContent = line.quantity + " × " + name;
    row.append(copy, price);
    return row;
  }

  const photo = document.createElement("img");
  photo.src = basketStore.photo(line.item);
  photo.alt = "";
  photo.width = 88;
  photo.height = 88;
  const controls = document.createElement("div");
  controls.className = "quantity-controls";
  const quantity = document.createElement("span");
  quantity.textContent = line.quantity;
  quantity.setAttribute("aria-label", "Quantity " + line.quantity);
  const change = (delta, control) => {
    basketStore.change(line.id, line.flavour, delta);
    render();
    // Restore keyboard focus after replacing the edited row.
    const nextRow = items.children[index];
    const nextButton = nextRow?.querySelector("[data-control='" + control + "']");
    (nextButton && !nextButton.disabled ? nextButton :
      nextRow?.querySelector("[data-control='plus']") ||
      items.lastElementChild?.querySelector("[data-control='plus']") ||
      document.querySelector("#continue-shopping")).focus();
    document.querySelector("#order-status").textContent = name + " updated.";
  };
  const minus = quantityButton("Decrease " + name, "−", () => change(-1, "minus"));
  minus.dataset.control = "minus";
  const plus = quantityButton("Increase " + name, "+", () => change(1, "plus"), line.quantity >= 999);
  plus.dataset.control = "plus";
  const remove = quantityButton("Remove " + name, "Remove", () => change(null, "remove"));
  remove.dataset.control = "remove";
  controls.append(minus, quantity, plus, remove);
  copy.append(controls);
  row.append(photo, copy, price);
  return row;
}

function render() {
  const summary = basketStore.summary();
  updateBasketCounter(summary.count);
  if (submitted) return;

  items.replaceChildren(...summary.lines.map(itemRow));
  empty.hidden = summary.count > 0;
  summaryPanel.hidden = summary.count === 0;
  for (const field of ["subtotal", "delivery", "service", "total"]) {
    document.querySelector("[data-total='" + field + "']").textContent = basketStore.format(summary[field]);
  }
  if (checkoutLink) checkoutLink.hidden = summary.count === 0;

  if (form) {
    form.hidden = summary.count === 0;
    pay.disabled = summary.count === 0;
    pay.textContent = "Pay " + basketStore.format(summary.total) + " — Demo";
  }
}

if (form) {
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (submitted || !basketStore.summary().count) {
      render();
      return;
    }

    submitted = true;
    pay.disabled = true;
    basketStore.clear();
    form.reset();
    // Clear the form fields immediately after completing the demo.
    form.querySelectorAll("input:not([type='radio']), textarea").forEach(field => { field.value = ""; });
    updateBasketCounter(0);
    document.querySelector("#checkout-content").hidden = true;
    const confirmation = document.querySelector("#order-confirmation");
    confirmation.hidden = false;
    confirmation.querySelector("h1").focus();
  });

  // The confirmation button can link to tracking when that page is ready.
  document.querySelector("#track-order").addEventListener("click", () => {
    document.querySelector("#track-status").textContent = "Order tracking is coming soon.";
  });
}

render();
window.addEventListener("pageshow", render);
window.addEventListener("storage", render);
