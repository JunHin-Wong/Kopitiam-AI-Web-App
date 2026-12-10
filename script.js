const MENU_STORAGE_KEY = "kopitiam_menu";
const ACTIVE_ORDERS_STORAGE_KEY = "kopitiam_active_orders";
const ACTIVE_TABLE_STORAGE_KEY = "kopitiam_active_table";
const RECEIPTS_STORAGE_KEY = "kopitiam_receipts";
const ICED_SURCHARGE = 0.5;
const SST_RATE = 0.06;
const MAX_ITEM_QUANTITY = 99;

const DEFAULT_MENU = [
  { id: "kopi", name: "Kopi", category: "Drinks", basePrice: 2.6, image: "images/kopi.jpg" },
  { id: "teh", name: "Teh", category: "Drinks", basePrice: 2.6, image: "images/teh.jpg" },
  { id: "cham", name: "Cham", category: "Drinks", basePrice: 2.8, image: "images/cham.jpg" },
  { id: "milo", name: "Milo", category: "Drinks", basePrice: 3.5, image: "images/milo.jpg" },
  { id: "kaya-toast", name: "Kaya Butter Toast", category: "Toast & Eggs", basePrice: 2.8, image: "images/kaya-toast.jpg" },
  { id: "half-boiled-eggs", name: "Half-Boiled Eggs (2 pcs)", category: "Toast & Eggs", basePrice: 3.0, image: "images/half-boiled-eggs.jpg" },
  { id: "nasi-lemak", name: "Nasi Lemak", category: "Noodles/Rice", basePrice: 6.5, image: "images/nasi-lemak.jpg" },
  { id: "curry-laksa", name: "Curry Laksa", category: "Noodles/Rice", basePrice: 8.0, image: "images/curry-laksa.jpg" }
];

let menuItems = [];
let selectedCategory = "All";
let selectedItem = null;
let activeOrders = {};
let activeTable = "Table 1";
let historyDateFilter = "";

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
const historyDateInput = document.getElementById("historyDateInput");
const filterHistoryBtn = document.getElementById("filterHistoryBtn");
const showAllHistoryBtn = document.getElementById("showAllHistoryBtn");
const summaryLabel = document.getElementById("summaryLabel");
const dailyTotalAmount = document.getElementById("dailyTotalAmount");
const receiptCountText = document.getElementById("receiptCountText");
const historyMessage = document.getElementById("historyMessage");
const resetDemoBtn = document.getElementById("resetDemoBtn");
const resetConfirmBox = document.getElementById("resetConfirmBox");
const confirmResetBtn = document.getElementById("confirmResetBtn");
const cancelResetBtn = document.getElementById("cancelResetBtn");
const historyList = document.getElementById("historyList");

// Format a number as Malaysian Ringgit like "RM 0.00".
function formatMoney(amount) {
  return "RM " + amount.toFixed(2);
}

// Load menu items from localStorage or save the default menu.
function loadMenuItems() {
  const savedMenu = localStorage.getItem(MENU_STORAGE_KEY);
  if (savedMenu) {
    menuItems = JSON.parse(savedMenu).map((item) => {
      const match = DEFAULT_MENU.find((def) => def.id === item.id);
      return match && !item.image ? { ...item, image: match.image } : item;
    });
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));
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

// Create an image element for a menu item card.
function createMenuImage(item) {
  const image = document.createElement("img");
  image.className = "menu-item-image";
  image.src = item.image;
  image.alt = item.name;
  return image;
}

// Create a clickable button card for one menu item.
function createMenuCard(item) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "menu-item";
  if (selectedItem && selectedItem.id === item.id) {
    button.classList.add("selected");
  }

  if (item.image) {
    button.appendChild(createMenuImage(item));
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
  historyDateFilter = receipt.date;
  historyDateInput.value = historyDateFilter;
  renderOrderHistory();
  showBillingMessage("Checkout complete for " + receipt.table + ".", "success");
}

// Show an order history status or error message on the page.
function showHistoryMessage(text, type) {
  historyMessage.textContent = text;
  historyMessage.className = "message " + type;
}

// Validate a date string in DD/MM/YYYY format.
function validateDateInput(rawDate) {
  const trimmed = rawDate.trim();
  if (!trimmed) {
    return "Please enter a date in DD/MM/YYYY format.";
  }
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
    return "Date must be in DD/MM/YYYY format (e.g. 10/12/2026).";
  }
  const parts = trimmed.split("/");
  const day = Number(parts[0]);
  const month = Number(parts[1]);
  const year = Number(parts[2]);
  const parsedDate = new Date(year, month - 1, day);
  const isRealDate = parsedDate.getFullYear() === year
    && parsedDate.getMonth() === month - 1
    && parsedDate.getDate() === day;
  return isRealDate ? "" : "Please enter a valid calendar date.";
}

// Filter and render completed receipts and daily sales total.
function renderOrderHistory() {
  const allReceipts = loadReceipts();
  const visibleReceipts = historyDateFilter
    ? allReceipts.filter((receipt) => receipt.date === historyDateFilter)
    : allReceipts;

  updateDailySummary(visibleReceipts);
  historyList.innerHTML = "";

  if (visibleReceipts.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "selection-item-details";
    emptyItem.textContent = "No completed bills found for this view.";
    historyList.appendChild(emptyItem);
    return;
  }

  visibleReceipts.slice().reverse().forEach((receipt) => {
    historyList.appendChild(createHistoryItem(receipt));
  });
}

// Update the daily sales total and bill count display.
function updateDailySummary(receipts) {
  const totalSales = receipts.reduce((sum, receipt) => sum + receipt.total, 0);
  const billWord = receipts.length === 1 ? "bill" : "bills";
  summaryLabel.textContent = historyDateFilter ? "Sales for " + historyDateFilter : "All-Time Total Sales";
  dailyTotalAmount.textContent = formatMoney(totalSales);
  receiptCountText.textContent = receipts.length + " " + billWord;
}

// Create one list item element for a completed receipt.
function createHistoryItem(receipt) {
  const listItem = document.createElement("li");
  listItem.className = "history-item";

  const topRow = document.createElement("div");
  topRow.className = "history-item-top";

  const idSpan = document.createElement("span");
  idSpan.textContent = receipt.receiptId;

  const totalSpan = document.createElement("span");
  totalSpan.textContent = formatMoney(receipt.total);

  topRow.appendChild(idSpan);
  topRow.appendChild(totalSpan);

  const metaDiv = document.createElement("div");
  metaDiv.className = "history-item-meta";
  metaDiv.textContent = receipt.date + " • " + receipt.table;

  const itemsDiv = document.createElement("div");
  itemsDiv.className = "history-item-items";
  itemsDiv.textContent = receipt.items.map((item) => item.qty + "x " + item.name).join(", ");

  listItem.appendChild(topRow);
  listItem.appendChild(metaDiv);
  listItem.appendChild(itemsDiv);
  return listItem;
}

// Handle filtering order history by the entered DD/MM/YYYY date.
function handleFilterHistory() {
  const dateError = validateDateInput(historyDateInput.value);
  if (dateError) {
    showHistoryMessage(dateError, "error");
    return;
  }
  historyDateFilter = historyDateInput.value.trim();
  renderOrderHistory();
  showHistoryMessage("Showing bills for " + historyDateFilter + ".", "success");
}

// Show completed bills across all dates.
function handleShowAllHistory() {
  historyDateFilter = "";
  historyDateInput.value = "";
  renderOrderHistory();
  showHistoryMessage("Showing all completed bills.", "success");
}

// Show the inline confirmation box before clearing demo data.
function handleResetPrompt() {
  resetConfirmBox.classList.remove("hidden");
  showHistoryMessage("", "");
}

// Hide the inline confirmation box without clearing data.
function handleCancelReset() {
  resetConfirmBox.classList.add("hidden");
}

// Clear receipts and active orders and restore default menu data.
function handleConfirmReset() {
  localStorage.removeItem(ACTIVE_ORDERS_STORAGE_KEY);
  localStorage.removeItem(ACTIVE_TABLE_STORAGE_KEY);
  localStorage.removeItem(RECEIPTS_STORAGE_KEY);
  menuItems = DEFAULT_MENU.slice();
  localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));

  activeOrders = {};
  activeTable = "Table 1";
  selectedItem = null;
  tableSelect.value = "Table 1";
  updateActiveTableLabel();
  receiptBox.classList.add("hidden");
  resetConfirmBox.classList.add("hidden");

  historyDateFilter = formatTodayDate();
  historyDateInput.value = historyDateFilter;
  renderMenu();
  renderTableOrder();
  renderOrderHistory();
  showHistoryMessage("Demo data cleared and reset to defaults.", "success");
}

// Set up event listeners and render the initial page.
function initApp() {
  loadMenuItems();
  loadActiveOrders();
  historyDateFilter = formatTodayDate();
  historyDateInput.value = historyDateFilter;
  renderMenu();
  renderTableOrder();
  renderOrderHistory();

  categoryTabs.addEventListener("click", handleCategoryClick);
  tableSelect.addEventListener("change", handleTableChange);
  customForm.addEventListener("submit", handleFormSubmit);
  clearSelectionBtn.addEventListener("click", handleClearSelection);
  sstToggle.addEventListener("change", updateBillingSummary);
  paxInput.addEventListener("input", updateBillingSummary);
  checkoutBtn.addEventListener("click", handleCheckout);
  filterHistoryBtn.addEventListener("click", handleFilterHistory);
  showAllHistoryBtn.addEventListener("click", handleShowAllHistory);
  resetDemoBtn.addEventListener("click", handleResetPrompt);
  confirmResetBtn.addEventListener("click", handleConfirmReset);
  cancelResetBtn.addEventListener("click", handleCancelReset);

  const temperatureRadios = document.querySelectorAll('input[name="temperature"]');
  temperatureRadios.forEach((radio) => {
    radio.addEventListener("change", updateLivePrice);
  });
}

initApp();
