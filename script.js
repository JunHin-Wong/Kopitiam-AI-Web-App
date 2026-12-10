const MENU_STORAGE_KEY = "kopitiam_menu";
const PREVIEW_STORAGE_KEY = "kopitiam_selection_preview";
const ICED_SURCHARGE = 0.5;

const DEFAULT_MENU = [
  { id: "kopi", name: "Kopi", category: "Drinks", basePrice: 2.6 },
  { id: "teh", name: "Teh", category: "Drinks", basePrice: 2.6 },
  { id: "cham", name: "Cham", category: "Drinks", basePrice: 2.8 },
  { id: "milo", name: "Milo", category: "Drinks", basePrice: 3.5 },
  { id: "kaya-toast", name: "Kaya Butter Toast", category: "Toast & Eggs", basePrice: 2.8 },
  { id: "half-boiled-eggs", name: "Half-Boiled Eggs (2 pcs)", category: "Toast & Eggs", basePrice: 3.0 },
  { id: "nasi-lemak", name: "Nasi Lemak", category: "Noodles/Rice", basePrice: 6.5 },
  { id: "curry-laksa", name: "Curry Laksa", category: "Noodles/Rice", basePrice: 8.0 }
];

let menuItems = [];
let selectedCategory = "All";
let selectedItem = null;
let previewItems = [];

const categoryTabs = document.getElementById("categoryTabs");
const menuGrid = document.getElementById("menuGrid");
const selectedItemInfo = document.getElementById("selectedItemInfo");
const drinkModifiers = document.getElementById("drinkModifiers");
const sweetnessSelect = document.getElementById("sweetnessSelect");
const itemNoteInput = document.getElementById("itemNote");
const livePriceElement = document.getElementById("livePrice");
const formMessage = document.getElementById("formMessage");
const customForm = document.getElementById("customForm");
const selectionList = document.getElementById("selectionList");
const clearSelectionBtn = document.getElementById("clearSelectionBtn");

// Format a number as Malaysian Ringgit like "RM 0.00".
function formatMoney(amount) {
  return "RM " + amount.toFixed(2);
}

// Load menu items from localStorage or save the default menu.
function loadMenuItems() {
  const savedMenu = localStorage.getItem(MENU_STORAGE_KEY);
  if (savedMenu) {
    menuItems = JSON.parse(savedMenu);
    return;
  }
  menuItems = DEFAULT_MENU;
  localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));
}

// Load the preview selection list from localStorage.
function loadPreviewItems() {
  const savedPreview = localStorage.getItem(PREVIEW_STORAGE_KEY);
  previewItems = savedPreview ? JSON.parse(savedPreview) : [];
}

// Save the current preview selection list to localStorage.
function savePreviewItems() {
  localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(previewItems));
}

// Show a status or error message on the page.
function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = "message " + type;
}

// Render the menu cards filtered by the active category.
function renderMenu() {
  menuGrid.innerHTML = "";
  const visibleItems = selectedCategory === "All"
    ? menuItems
    : menuItems.filter((item) => item.category === selectedCategory);

  visibleItems.forEach((item) => {
    const cardButton = createMenuCard(item);
    menuGrid.appendChild(cardButton);
  });
}

// Create a clickable button card for one menu item.
function createMenuCard(item) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "menu-item";
  if (selectedItem && selectedItem.id === item.id) {
    button.classList.add("selected");
  }

  const nameSpan = document.createElement("span");
  nameSpan.className = "menu-item-name";
  nameSpan.textContent = item.name;

  const categorySpan = document.createElement("span");
  categorySpan.className = "menu-item-category";
  categorySpan.textContent = item.category;

  const priceSpan = document.createElement("span");
  priceSpan.className = "menu-item-price";
  priceSpan.textContent = formatMoney(item.basePrice);

  button.appendChild(nameSpan);
  button.appendChild(categorySpan);
  button.appendChild(priceSpan);
  button.addEventListener("click", () => selectMenuItem(item));
  return button;
}

// Select a menu item and update the customization form.
function selectMenuItem(item) {
  selectedItem = item;
  selectedItemInfo.textContent = item.name + " — Base " + formatMoney(item.basePrice);
  const isDrink = item.category === "Drinks";
  drinkModifiers.classList.toggle("hidden", !isDrink);
  resetModifiers();
  updateLivePrice();
  showMessage("", "");
  renderMenu();
}

// Reset drink modifiers and note input to default values.
function resetModifiers() {
  const hotRadio = document.querySelector('input[name="temperature"][value="Hot (Panas)"]');
  if (hotRadio) {
    hotRadio.checked = true;
  }
  sweetnessSelect.value = "Regular";
  itemNoteInput.value = "";
}

// Get the currently selected temperature value for drinks.
function getSelectedTemperature() {
  const checkedRadio = document.querySelector('input[name="temperature"]:checked');
  return checkedRadio ? checkedRadio.value : "Hot (Panas)";
}

// Calculate the item price including iced surcharge if applicable.
function calculateItemPrice() {
  if (!selectedItem) {
    return 0;
  }
  let finalPrice = selectedItem.basePrice;
  if (selectedItem.category === "Drinks" && getSelectedTemperature() === "Iced (Peng / Ais)") {
    finalPrice += ICED_SURCHARGE;
  }
  return finalPrice;
}

// Update the live price display on the form.
function updateLivePrice() {
  livePriceElement.textContent = formatMoney(calculateItemPrice());
}

// Validate the customization form before adding an item.
function validateFormInput(noteText) {
  if (!selectedItem) {
    return "Please select a menu item first.";
  }
  if (noteText.length > 80) {
    return "Item note must be 80 characters or fewer.";
  }
  if (noteText.includes("<") || noteText.includes(">")) {
    return "Please use plain text only for item notes.";
  }
  return "";
}

// Handle form submission to add a customized item to the preview list.
function handleFormSubmit(event) {
  event.preventDefault();
  const noteText = itemNoteInput.value.trim();
  const errorText = validateFormInput(noteText);
  if (errorText) {
    showMessage(errorText, "error");
    return;
  }

  const newEntry = buildCustomizedEntry(noteText);
  previewItems.push(newEntry);
  savePreviewItems();
  renderPreviewList();
  showMessage(newEntry.name + " added to selection.", "success");
  itemNoteInput.value = "";
}

// Build an object representing the customized menu item.
function buildCustomizedEntry(noteText) {
  const modifiers = [];
  if (selectedItem.category === "Drinks") {
    modifiers.push(getSelectedTemperature());
    modifiers.push(sweetnessSelect.value);
  }
  if (noteText) {
    modifiers.push("Note: " + noteText);
  }
  return {
    itemId: selectedItem.id,
    name: selectedItem.name,
    modifiers: modifiers,
    unitPrice: calculateItemPrice()
  };
}

// Render the current selection preview list.
function renderPreviewList() {
  selectionList.innerHTML = "";
  if (previewItems.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "selection-item-details";
    emptyItem.textContent = "No customized items added yet.";
    selectionList.appendChild(emptyItem);
    return;
  }
  previewItems.forEach((entry) => {
    selectionList.appendChild(createPreviewListItem(entry));
  });
}

// Create one list element for the selection preview.
function createPreviewListItem(entry) {
  const listItem = document.createElement("li");
  listItem.className = "selection-item";

  const topRow = document.createElement("div");
  topRow.className = "selection-item-top";

  const nameSpan = document.createElement("span");
  nameSpan.textContent = entry.name;

  const priceSpan = document.createElement("span");
  priceSpan.textContent = formatMoney(entry.unitPrice);

  topRow.appendChild(nameSpan);
  topRow.appendChild(priceSpan);
  listItem.appendChild(topRow);

  if (entry.modifiers.length > 0) {
    const detailsDiv = document.createElement("div");
    detailsDiv.className = "selection-item-details";
    detailsDiv.textContent = entry.modifiers.join(" • ");
    listItem.appendChild(detailsDiv);
  }
  return listItem;
}

// Handle category tab clicks to filter the menu.
function handleCategoryClick(event) {
  const clickedButton = event.target.closest(".tab-btn");
  if (!clickedButton) {
    return;
  }
  selectedCategory = clickedButton.dataset.category;
  const allTabs = categoryTabs.querySelectorAll(".tab-btn");
  allTabs.forEach((tab) => tab.classList.remove("active"));
  clickedButton.classList.add("active");
  renderMenu();
}

// Clear all items from the preview list.
function handleClearSelection() {
  //Written by me
  if (previewItems.length === 0) {
    showMessage("Nonthing to clear yet.", "error");
    return;
  }
  else{
  previewItems = [];
  savePreviewItems();
  renderPreviewList();
  showMessage("Selection cleared.", "success");
  }

}

// Set up event listeners and render the initial page.
function initApp() {
  loadMenuItems();
  loadPreviewItems();
  renderMenu();
  renderPreviewList();

  categoryTabs.addEventListener("click", handleCategoryClick);
  customForm.addEventListener("submit", handleFormSubmit);
  clearSelectionBtn.addEventListener("click", handleClearSelection);

  const temperatureRadios = document.querySelectorAll('input[name="temperature"]');
  temperatureRadios.forEach((radio) => {
    radio.addEventListener("change", updateLivePrice);
  });
}

initApp();
