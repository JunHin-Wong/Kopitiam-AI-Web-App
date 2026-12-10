const MENU_STORAGE_KEY = "kopitiam_menu";
const ACTIVE_ORDERS_STORAGE_KEY = "kopitiam_active_orders";
const ACTIVE_TABLE_STORAGE_KEY = "kopitiam_active_table";
const RECEIPTS_STORAGE_KEY = "kopitiam_receipts";
const ICED_SURCHARGE = 0.5;
const SST_RATE = 0.06;
const MAX_ITEM_QUANTITY = 99;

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
let activeOrders = {};
let activeTable = "Table 1";

const categoryTabs = document.getElementById("categoryTabs");
const menuGrid = document.getElementById("menuGrid");
const tableSelect = document.getElementById("tableSelect");
const activeTableLabel = document.getElementById("activeTableLabel");
const selectedItemInfo = document.getElementById("selectedItemInfo");
const drinkModifiers = document.getElementById("drinkModifiers");
const sweetnessSelect = document.getElementById("sweetnessSelect");
const itemNoteInput = document.getElementById("itemNote");
const livePriceElement = document.getElementById("livePrice");
const formMessage = document.getElementById("formMessage");
const customForm = document.getElementById("customForm");
const selectionList = document.getElementById("selectionList");
const clearSelectionBtn = document.getElementById("clearSelectionBtn");
const subtotalAmount = document.getElementById("subtotalAmount");
const sstToggle = document.getElementById("sstToggle");
const sstAmount = document.getElementById("sstAmount");
const grandTotalAmount = document.getElementById("grandTotalAmount");
const paxInput = document.getElementById("paxInput");
const perPersonAmount = document.getElementById("perPersonAmount");
const billingMessage = document.getElementById("billingMessage");
const checkoutBtn = document.getElementById("checkoutBtn");
const receiptBox = document.getElementById("receiptBox");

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

// Load active table orders and selected table from localStorage.
function loadActiveOrders() {
  const savedOrders = localStorage.getItem(ACTIVE_ORDERS_STORAGE_KEY);
  activeOrders = savedOrders ? JSON.parse(savedOrders) : {};
  const savedTable = localStorage.getItem(ACTIVE_TABLE_STORAGE_KEY);
  if (savedTable) {
    activeTable = savedTable;
    tableSelect.value = savedTable;
  }
  updateActiveTableLabel();
}

// Save all active table orders to localStorage.
function saveActiveOrders() {
  localStorage.setItem(ACTIVE_ORDERS_STORAGE_KEY, JSON.stringify(activeOrders));
}

// Update the heading showing the currently selected table.
function updateActiveTableLabel() {
  activeTableLabel.textContent = activeTable === "Bungkus" ? "Takeaway (Bungkus)" : activeTable;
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
  if (!activeTable) {
    return "Please select a table first.";
  }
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

// Handle form submission to add a customized item to the active table order.
function handleFormSubmit(event) {
  event.preventDefault();
  const noteText = itemNoteInput.value.trim();
  const errorText = validateFormInput(noteText);
  if (errorText) {
    showMessage(errorText, "error");
    return;
  }

  const newEntry = buildCustomizedEntry(noteText);
  if (!addItemToTableOrder(newEntry)) {
    showMessage("Item's quantity is maxed", "error");
    return;
  }
  renderTableOrder();
  showMessage(newEntry.name + " added to " + activeTable + ".", "success");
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
    qty: 1,
    unitPrice: calculateItemPrice()
  };
}

// Add an item to the active table or increase quantity if it matches.
function addItemToTableOrder(newEntry) {
  if (!activeOrders[activeTable]) {
    activeOrders[activeTable] = [];
  }
  const tableOrder = activeOrders[activeTable];
  const existingItem = tableOrder.find((item) => {
    return item.itemId === newEntry.itemId && item.modifiers.join("|") === newEntry.modifiers.join("|");
  });
  if (existingItem) {
    if (existingItem.qty + 1 > MAX_ITEM_QUANTITY) {
      return false;
    }
    existingItem.qty += 1;
  } else {
    tableOrder.push(newEntry);
  }
  saveActiveOrders();
  return true;
}

// Change an item quantity by +1 or -1, removing it if quantity reaches 0.
function updateItemQuantity(index, change) {
  const tableOrder = activeOrders[activeTable] || [];
  const targetItem = tableOrder[index];
  if (!targetItem) {
    return;
  }
  if (targetItem.qty + change > MAX_ITEM_QUANTITY) {
    showMessage("Item's quantity is maxed", "error");
    return;
  }
  targetItem.qty += change;
  if (targetItem.qty <= 0) {
    tableOrder.splice(index, 1);
  }
  if (tableOrder.length === 0) {
    delete activeOrders[activeTable];
    showMessage('Item removed from order.', 'success');
  }
  saveActiveOrders();
  renderTableOrder();
}

// Remove one item from the active table order.
function removeOrderItem(index) {
  const tableOrder = activeOrders[activeTable] || [];
  if (!tableOrder[index]) {
    return;
  }
  tableOrder.splice(index, 1);
  if (tableOrder.length === 0) {
    delete activeOrders[activeTable];
  }
  saveActiveOrders();
  renderTableOrder();
  showMessage("Item removed from order.", "success");
}

// Render the order list for the currently selected table.
function renderTableOrder() {
  selectionList.innerHTML = "";
  const tableOrder = activeOrders[activeTable] || [];
  if (tableOrder.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "selection-item-details";
    emptyItem.textContent = "No items ordered for this table yet.";
    selectionList.appendChild(emptyItem);
    updateBillingSummary();
    return;
  }
  tableOrder.forEach((entry, index) => {
    selectionList.appendChild(createOrderListItem(entry, index));
  });
  updateBillingSummary();
}

// Create one list element for a table order item.
function createOrderListItem(entry, index) {
  const listItem = document.createElement("li");
  listItem.className = "selection-item";

  const topRow = document.createElement("div");
  topRow.className = "selection-item-top";

  const nameSpan = document.createElement("span");
  nameSpan.textContent = entry.name;

  const lineTotalSpan = document.createElement("span");
  lineTotalSpan.textContent = formatMoney(entry.unitPrice * entry.qty);

  topRow.appendChild(nameSpan);
  topRow.appendChild(lineTotalSpan);
  listItem.appendChild(topRow);

  if (entry.modifiers.length > 0) {
    const detailsDiv = document.createElement("div");
    detailsDiv.className = "selection-item-details";
    detailsDiv.textContent = entry.modifiers.join(" • ");
    listItem.appendChild(detailsDiv);
  }

  listItem.appendChild(createOrderItemActions(entry, index));
  return listItem;
}

// Create quantity (+/-) and remove buttons for one order item.
function createOrderItemActions(entry, index) {
  const actionsRow = document.createElement("div");
  actionsRow.className = "selection-item-actions";

  const qtyControls = document.createElement("div");
  qtyControls.className = "qty-controls";

  const minusBtn = createActionButton("-", "qty-btn", () => updateItemQuantity(index, -1));
  const qtySpan = document.createElement("span");
  qtySpan.className = "qty-value";
  qtySpan.textContent = String(entry.qty);
  const plusBtn = createActionButton("+", "qty-btn", () => updateItemQuantity(index, 1));

  qtyControls.appendChild(minusBtn);
  qtyControls.appendChild(qtySpan);
  qtyControls.appendChild(plusBtn);

  const removeBtn = createActionButton("Remove", "btn-remove", () => removeOrderItem(index));
  actionsRow.appendChild(qtyControls);
  actionsRow.appendChild(removeBtn);
  return actionsRow;
}

// Create a reusable button element with text, class, and click handler.
function createActionButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

// Handle table selection changes and display that table's order.
function handleTableChange() {
  const chosenTable = tableSelect.value.trim();
  if (!chosenTable) {
    showMessage("Please select a valid table.", "error");
    return;
  }
  activeTable = chosenTable;
  localStorage.setItem(ACTIVE_TABLE_STORAGE_KEY, activeTable);
  updateActiveTableLabel();
  renderTableOrder();
  showMessage("", "");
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

// Clear all items from the active table order.
function handleClearSelection() {
  const tableOrder = activeOrders[activeTable] || [];
  if (tableOrder.length === 0) {
    showMessage("Nothing to clear for this table yet.", "error");
    return;
  }
  delete activeOrders[activeTable];
  saveActiveOrders();
  renderTableOrder();
  showMessage("Order cleared for " + activeTable + ".", "success");
}

// Show a billing status or error message on the page.
function showBillingMessage(text, type) {
  billingMessage.textContent = text;
  billingMessage.className = "message " + type;
}

// Format today's date as DD/MM/YYYY.
function formatTodayDate() {
  const today = new Date();
  const day = String(today.getDate()).padStart(2, "0");
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const year = today.getFullYear();
  return day + "/" + month + "/" + year;
}

// Validate the number of people entered for bill splitting.
function validatePaxInput(rawValue) {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return "Please enter the number of people (at least 1).";
  }
  if (!/^\d+$/.test(trimmed)) {
    return "Split bill pax must be a whole number.";
  }
  const paxCount = Number(trimmed);
  if (paxCount < 1) {
    return "Split bill pax must be at least 1.";
  }
  return "";
}

// Calculate subtotal, SST, and grand total for the active table.
function calculateBillTotals() {
  const tableOrder = activeOrders[activeTable] || [];
  const subtotal = tableOrder.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const sstValue = sstToggle.checked ? Number((subtotal * SST_RATE).toFixed(2)) : 0;
  const grandTotal = Number((subtotal + sstValue).toFixed(2));
  return { subtotal: subtotal, sstValue: sstValue, grandTotal: grandTotal };
}

// Update the billing summary numbers and per-person split on the page.
function updateBillingSummary() {
  const totals = calculateBillTotals();
  subtotalAmount.textContent = formatMoney(totals.subtotal);
  sstAmount.textContent = formatMoney(totals.sstValue);
  grandTotalAmount.textContent = formatMoney(totals.grandTotal);

  const paxError = validatePaxInput(paxInput.value);
  if (paxError) {
    perPersonAmount.textContent = formatMoney(0);
    showBillingMessage(paxError, "error");
    return;
  }
  const paxCount = Number(paxInput.value.trim());
  perPersonAmount.textContent = formatMoney(totals.grandTotal / paxCount);
  if (billingMessage.classList.contains("error")) {
    showBillingMessage("", "");
  }
}

// Load saved receipts from localStorage.
function loadReceipts() {
  const savedReceipts = localStorage.getItem(RECEIPTS_STORAGE_KEY);
  return savedReceipts ? JSON.parse(savedReceipts) : [];
}

// Save a completed receipt to localStorage.
function saveReceipt(receipt) {
  const receipts = loadReceipts();
  receipts.push(receipt);
  localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(receipts));
}

// Display the completed receipt details on the page.
function showReceiptSummary(receipt, paxCount) {
  receiptBox.innerHTML = "";
  const lines = [
    "Receipt " + receipt.receiptId + " (" + receipt.date + ")",
    "Table: " + receipt.table + " • Total Paid: " + formatMoney(receipt.total)
  ];
  if (paxCount > 1) {
    lines.push("Split " + paxCount + " pax: " + formatMoney(receipt.total / paxCount) + " each");
  }
  lines.forEach((lineText) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = lineText;
    receiptBox.appendChild(paragraph);
  });
  receiptBox.classList.remove("hidden");
}

// Handle checkout button click to record receipt and clear the table order.
function handleCheckout() {
  const tableOrder = activeOrders[activeTable] || [];
  if (tableOrder.length === 0) {
    showBillingMessage("No items in this table order to checkout.", "error");
    return;
  }
  const paxError = validatePaxInput(paxInput.value);
  if (paxError) {
    showBillingMessage(paxError, "error");
    return;
  }
  const totals = calculateBillTotals();
  const paxCount = Number(paxInput.value.trim());
  const receipt = buildReceiptObject(tableOrder, totals.grandTotal);
  completeTableCheckout(receipt, paxCount);
}

// Build a receipt object ready to store in localStorage.
function buildReceiptObject(tableOrder, grandTotal) {
  return {
    receiptId: "RCP-" + Date.now(),
    table: activeTable,
    date: formatTodayDate(),
    items: tableOrder,
    total: Number(grandTotal.toFixed(2))
  };
}

// Save the receipt, clear the active table, and refresh the billing UI.
function completeTableCheckout(receipt, paxCount) {
  saveReceipt(receipt);
  delete activeOrders[activeTable];
  saveActiveOrders();
  sstToggle.checked = false;
  paxInput.value = "1";
  renderTableOrder();
  showReceiptSummary(receipt, paxCount);
  showBillingMessage("Checkout complete for " + receipt.table + ".", "success");
}

// Set up event listeners and render the initial page.
function initApp() {
  loadMenuItems();
  loadActiveOrders();
  renderMenu();
  renderTableOrder();

  categoryTabs.addEventListener("click", handleCategoryClick);
  tableSelect.addEventListener("change", handleTableChange);
  customForm.addEventListener("submit", handleFormSubmit);
  clearSelectionBtn.addEventListener("click", handleClearSelection);
  sstToggle.addEventListener("change", updateBillingSummary);
  paxInput.addEventListener("input", updateBillingSummary);
  checkoutBtn.addEventListener("click", handleCheckout);

  const temperatureRadios = document.querySelectorAll('input[name="temperature"]');
  temperatureRadios.forEach((radio) => {
    radio.addEventListener("change", updateLivePrice);
  });
}

initApp();
