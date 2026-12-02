const sections = document.querySelector("#menu-sections");
const cardTemplate = document.querySelector("#food-card-template");
const detailDialog = document.querySelector("#detail-dialog");
const basketToggle = document.querySelector("#basket-toggle");
const basketStatus = document.querySelector("#basket-status");
const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

const cardUpdates = [];
let feedbackTimer;

function showPhoto(container, item, categoryId) {
  const placeholder = document.createElement("span");
  placeholder.className = "photo-label";
  placeholder.textContent = "Photo placeholder";
  container.replaceChildren(placeholder);

  if (!item.photo) return;

  const image = document.createElement("img");
  image.alt = item.name;
  image.loading = "lazy";
  image.addEventListener("error", () => {
    if (image.parentElement === container) container.replaceChildren(placeholder);
  });
  image.src = "assets/images/food/" + categoryId + "/" + encodeURIComponent(item.photo);
  container.replaceChildren(image);
}

function showFlavourPicker(container, item) {
  container.replaceChildren();
  if (!item.flavours?.length) return null;

  const label = document.createElement("label");
  label.className = "flavour-picker";
  label.textContent = "Flavour";
  const select = document.createElement("select");
  select.required = true;
  const prompt = new Option("Choose a flavour", "");
  prompt.disabled = true;
  select.append(prompt);
  for (const flavour of item.flavours) select.append(new Option(flavour, flavour));
  select.value = "";
  label.append(select);
  container.append(label);
  return select;
}

function displayPrice(item) {
  const price = money.format(item.price);
  return item.unit ? price + " per " + item.unit : price;
}

function showDetails(item, categoryId) {
  showPhoto(document.querySelector("#detail-visual"), item, categoryId);
  document.querySelector("#detail-name").textContent = item.name;
  document.querySelector("#detail-description").textContent = item.description;
  document.querySelector("#detail-price").textContent = displayPrice(item);
  const flavourPicker = showFlavourPicker(document.querySelector("#detail-flavour"), item);
  document.querySelector("#detail-add").onclick = () => {
    if (!addToBasket(item, categoryId, flavourPicker)) return;
    detailDialog.close();
  };
  detailDialog.showModal();
}

function addToBasket(item, categoryId, flavourPicker) {
  if (flavourPicker && !flavourPicker.reportValidity()) return false;

  const flavour = flavourPicker?.value || "";
  basketStore.change(categoryId + "/" + item.photo, flavour, 1);
  refreshMenuBasket();
  basketStatus.textContent = basketStore.name({ item, flavour }) + " added to your basket.";
  basketStatus.classList.add("is-visible");
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    basketStatus.classList.remove("is-visible");
    basketStatus.textContent = "";
  }, 2400);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    basketToggle.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }],
      { duration: 320, easing: "ease-out" }
    );
  }
  return true;
}
function createCard(item, categoryId) {
  const card = cardTemplate.content.cloneNode(true);
  const photoButton = card.querySelector(".food-photo-button");
  const name = card.querySelector(".food-name");
  const add = card.querySelector(".order-button");
  showPhoto(photoButton, item, categoryId);
  photoButton.setAttribute("aria-label", "View details for " + item.name);
  name.textContent = item.name;
  card.querySelector(".food-description").textContent = item.description;
  card.querySelector(".food-price").textContent = displayPrice(item);
  add.setAttribute("aria-label", "Add " + item.name + " to basket");

  photoButton.addEventListener("click", () => showDetails(item, categoryId));
  name.addEventListener("click", () => showDetails(item, categoryId));
  const flavourPicker = showFlavourPicker(card.querySelector(".card-flavour"), item);
  connectCardQuantity(card, item, categoryId, flavourPicker);
  return card;
}

function connectCardQuantity(card, item, categoryId, flavourPicker) {
  const article = card.querySelector(".food-card");
  const add = card.querySelector(".order-button");
  const selector = card.querySelector(".menu-quantity");
  const minus = card.querySelector(".quantity-minus");
  const plus = card.querySelector(".quantity-plus");
  const value = card.querySelector(".quantity-value");
  const id = categoryId + "/" + item.photo;
  const selectedFlavour = () => flavourPicker?.value || "";

  cardUpdates.push(lines => {
    const flavour = selectedFlavour();
    const line = lines.find(entry => entry.id === id && entry.flavour === flavour);
    const quantity = line?.quantity || 0;
    const label = basketStore.name({ item, flavour });
    const focus = document.activeElement;
    add.hidden = quantity > 0;
    selector.hidden = quantity === 0;
    article.classList.toggle("in-basket", quantity > 0);
    const quantityText = String(quantity);
    if (value.textContent !== quantityText) value.textContent = quantityText;
    selector.setAttribute("aria-label", label + " quantity");
    minus.setAttribute("aria-label", "Decrease " + label);
    plus.setAttribute("aria-label", "Increase " + label);
    plus.disabled = quantity >= 999;

    // Keep keyboard focus on an available control when the visible controls change.
    if (quantity > 0 && focus === add) plus.focus();
    if (quantity === 0 && (focus === minus || focus === plus)) add.focus();
    if (plus.disabled && focus === plus) minus.focus();
  });

  flavourPicker?.addEventListener("change", refreshMenuBasket);
  add.addEventListener("click", () => addToBasket(item, categoryId, flavourPicker));
  plus.addEventListener("click", () => addToBasket(item, categoryId, flavourPicker));
  minus.addEventListener("click", () => {
    basketStore.change(id, selectedFlavour(), -1);
    refreshMenuBasket();
  });
}

for (const category of menuCategories) {
  const section = document.createElement("section");
  const heading = document.createElement("h2");
  const grid = document.createElement("div");

  section.className = "menu-section";
  section.id = category.id;
  heading.id = category.id + "-heading";
  heading.textContent = category.title;
  section.setAttribute("aria-labelledby", heading.id);
  grid.className = "food-grid";

  for (const item of category.items) {
    grid.append(createCard(item, category.id));
  }
  section.append(heading, grid);
  sections.append(section);
}

function refreshMenuBasket() {
  const { count, subtotal, lines } = basketStore.summary();
  updateBasketCounter(count);
  document.querySelector("#bottom-basket-count").textContent = count + (count === 1 ? " item" : " items");
  document.querySelector("#bottom-basket-subtotal").textContent = basketStore.format(subtotal);
  for (const updateCard of cardUpdates) updateCard(lines);
}

refreshMenuBasket();
window.addEventListener("pageshow", refreshMenuBasket);
window.addEventListener("storage", refreshMenuBasket);
