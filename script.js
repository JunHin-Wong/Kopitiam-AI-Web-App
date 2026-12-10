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
  // Always display two decimal places with the RM prefix.
  return "RM " + amount.toFixed(2);
}

// Load menu items from localStorage or save the default menu.
function loadMenuItems() {
  // Check if menu data was already saved in the browser.
  const savedMenu = localStorage.getItem(MENU_STORAGE_KEY);
  if (savedMenu) {
    // Parse saved items and restore default image paths if any are missing.
    menuItems = JSON.parse(savedMenu).map((item) => {
      const match = DEFAULT_MENU.find((def) => def.id === item.id);
      return match && !item.image ? { ...item, image: match.image } : item;
    });
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));
    return;
  }
  // Use the built-in default menu on first load and save it.
  menuItems = DEFAULT_MENU;
  localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));
}

// Load active table orders and selected table from localStorage.
function loadActiveOrders() {
  // Restore any unpaid table orders from localStorage.
  const savedOrders = localStorage.getItem(ACTIVE_ORDERS_STORAGE_KEY);
  activeOrders = savedOrders ? JSON.parse(savedOrders) : {};
  // Restore the last selected table and sync the dropdown.
  const savedTable = localStorage.getItem(ACTIVE_TABLE_STORAGE_KEY);
  if (savedTable) {
    activeTable = savedTable;
    tableSelect.value = savedTable;
  }
  updateActiveTableLabel();
}

// Save all active table orders to localStorage.
function saveActiveOrders() {
  // Convert the activeOrders object to text and store it in localStorage.
  localStorage.setItem(ACTIVE_ORDERS_STORAGE_KEY, JSON.stringify(activeOrders));
}

// Update the heading showing the currently selected table.
function updateActiveTableLabel() {
  // Show a clearer label for takeaway, or display the table name as-is.
  activeTableLabel.textContent = activeTable === "Bungkus" ? "Takeaway (Bungkus)" : activeTable;
}

// Show a status or error message on the page.
function showMessage(text, type) {
  // Set the message text and apply the styling class (success, error, or empty).
  formMessage.textContent = text;
  formMessage.className = "message " + type;
}

// Render the menu cards filtered by the active category.
function renderMenu() {
  // Clear existing cards before rebuilding the grid.
  menuGrid.innerHTML = "";
  // Show all items or only items matching the selected category tab.
  const visibleItems = selectedCategory === "All"
    ? menuItems
    : menuItems.filter((item) => item.category === selectedCategory);

  // Create and append a card button for each visible item.
  visibleItems.forEach((item) => {
    const cardButton = createMenuCard(item);
    menuGrid.appendChild(cardButton);
  });
}

// Create an image element for a menu item card.
function createMenuImage(item) {
  // Build an <img> element with the item's photo and alt text.
  const image = document.createElement("img");
  image.className = "menu-item-image";
  image.src = item.image;
  image.alt = item.name;
  return image;
}

// Create a clickable button card for one menu item.
function createMenuCard(item) {
  // Create the clickable button and highlight it if currently selected.
  const button = document.createElement("button");
  button.type = "button";
  button.className = "menu-item";
  if (selectedItem && selectedItem.id === item.id) {
    button.classList.add("selected");
  }

  // Add the item photo if an image path is provided.
  if (item.image) {
    button.appendChild(createMenuImage(item));
  }

  // Build text elements for name, category, and formatted price.
  const nameSpan = document.createElement("span");
  nameSpan.className = "menu-item-name";
  nameSpan.textContent = item.name;

  const categorySpan = document.createElement("span");
  categorySpan.className = "menu-item-category";
  categorySpan.textContent = item.category;

  const priceSpan = document.createElement("span");
  priceSpan.className = "menu-item-price";
  priceSpan.textContent = formatMoney(item.basePrice);

  // Put all parts inside the button and attach the click handler.
  button.appendChild(nameSpan);
  button.appendChild(categorySpan);
  button.appendChild(priceSpan);
  button.addEventListener("click", () => selectMenuItem(item));
  return button;
}

// Select a menu item and update the customization form.
function selectMenuItem(item) {
  // Store the chosen item and show its name and base price.
  selectedItem = item;
  selectedItemInfo.textContent = item.name + " — Base " + formatMoney(item.basePrice);
  // Show temperature/sweetness options only for Drinks.
  const isDrink = item.category === "Drinks";
  drinkModifiers.classList.toggle("hidden", !isDrink);
  // Reset options, update price preview, clear old messages, and highlight card.
  resetModifiers();
  updateLivePrice();
  showMessage("", "");
  renderMenu();
}

// Reset drink modifiers and note input to default values.
function resetModifiers() {
  // Select "Hot (Panas)" as the default drink temperature.
  const hotRadio = document.querySelector('input[name="temperature"][value="Hot (Panas)"]');
  if (hotRadio) {
    hotRadio.checked = true;
  }
  // Reset sweetness to Regular and clear any custom note.
  sweetnessSelect.value = "Regular";
  itemNoteInput.value = "";
}

// Get the currently selected temperature value for drinks.
function getSelectedTemperature() {
  // Find the checked temperature radio button, defaulting to Hot if none found.
  const checkedRadio = document.querySelector('input[name="temperature"]:checked');
  return checkedRadio ? checkedRadio.value : "Hot (Panas)";
}

// Calculate the item price including iced surcharge if applicable.
function calculateItemPrice() {
  // Return 0 if no menu item is selected yet.
  if (!selectedItem) {
    return 0;
  }
  // Start with the base price and add the iced surcharge for cold drinks.
  let finalPrice = selectedItem.basePrice;
  if (selectedItem.category === "Drinks" && getSelectedTemperature() === "Iced (Peng / Ais)") {
    finalPrice += ICED_SURCHARGE;
  }
  return finalPrice;
}

// Update the live price display on the form.
function updateLivePrice() {
  // Display the calculated price for the current item and options.
  livePriceElement.textContent = formatMoney(calculateItemPrice());
}

// Validate the customization form before adding an item.
function validateFormInput(noteText) {
  // Check that a table and a menu item are chosen.
  if (!activeTable) {
    return "Please select a table first.";
  }
  if (!selectedItem) {
    return "Please select a menu item first.";
  }
  // Keep item notes short and free of HTML angle brackets.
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
  // Stop the browser from reloading the page on form submit.
  event.preventDefault();
  // Validate the trimmed note and show an error if invalid.
  const noteText = itemNoteInput.value.trim();
  const errorText = validateFormInput(noteText);
  if (errorText) {
    showMessage(errorText, "error");
    return;
  }

  // Build the item entry and add it to the table order (respecting max qty).
  const newEntry = buildCustomizedEntry(noteText);
  if (!addItemToTableOrder(newEntry)) {
    showMessage("Item's quantity is maxed", "error");
    return;
  }
  // Refresh the order list, show confirmation, and clear the note field.
  renderTableOrder();
  showMessage(newEntry.name + " added to " + activeTable + ".", "success");
  itemNoteInput.value = "";
}

// Build an object representing the customized menu item.
function buildCustomizedEntry(noteText) {
  // Collect drink modifiers and any optional note into a list.
  const modifiers = [];
  if (selectedItem.category === "Drinks") {
    modifiers.push(getSelectedTemperature());
    modifiers.push(sweetnessSelect.value);
  }
  if (noteText) {
    modifiers.push("Note: " + noteText);
  }
  // Return a new order item object starting at quantity 1.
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
  // Create an empty order array for the table if it does not exist yet.
  if (!activeOrders[activeTable]) {
    activeOrders[activeTable] = [];
  }
  const tableOrder = activeOrders[activeTable];
  // Look for an existing item with the same ID and exact same modifiers.
  const existingItem = tableOrder.find((item) => {
    return item.itemId === newEntry.itemId && item.modifiers.join("|") === newEntry.modifiers.join("|");
  });
  if (existingItem) {
    // Stop if adding 1 would exceed the maximum allowed quantity.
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
  // Get the current table's order and find the target item by index.
  const tableOrder = activeOrders[activeTable] || [];
  const targetItem = tableOrder[index];
  if (!targetItem) {
    return;
  }
  // Prevent increasing quantity past the maximum limit.
  if (targetItem.qty + change > MAX_ITEM_QUANTITY) {
    showMessage("Item's quantity is maxed", "error");
    return;
  }
  // Update quantity, or remove the item if quantity drops to 0 or below.
  targetItem.qty += change;
  if (targetItem.qty <= 0) {
    tableOrder.splice(index, 1);
  }
  // Remove the table key completely if no items remain.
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
  // Remove the item at the given index and clean up if the table is now empty.
  tableOrder.splice(index, 1);
  if (tableOrder.length === 0) {
    delete activeOrders[activeTable];
  }
  // Save changes, refresh the order list, and show confirmation.
  saveActiveOrders();
  renderTableOrder();
  showMessage("Item removed from order.", "success");
}

// Render the order list for the currently selected table.
function renderTableOrder() {
  // Clear the list and get the items for the active table.
  selectionList.innerHTML = "";
  const tableOrder = activeOrders[activeTable] || [];
  // Show a placeholder message if the table has no items yet.
  if (tableOrder.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "selection-item-details";
    emptyItem.textContent = "No items ordered for this table yet.";
    selectionList.appendChild(emptyItem);
    updateBillingSummary();
    return;
  }
  // Render each order entry and update the bill totals.
  tableOrder.forEach((entry, index) => {
    selectionList.appendChild(createOrderListItem(entry, index));
  });
  updateBillingSummary();
}

// Create one list element for a table order item.
function createOrderListItem(entry, index) {
  const listItem = document.createElement("li");
  listItem.className = "selection-item";

  // Build the top row with item name and line total (unitPrice * qty).
  const topRow = document.createElement("div");
  topRow.className = "selection-item-top";

  const nameSpan = document.createElement("span");
  nameSpan.textContent = entry.name;

  const lineTotalSpan = document.createElement("span");
  lineTotalSpan.textContent = formatMoney(entry.unitPrice * entry.qty);

  topRow.appendChild(nameSpan);
  topRow.appendChild(lineTotalSpan);
  listItem.appendChild(topRow);

  // Show modifiers and notes below the name if any exist.
  if (entry.modifiers.length > 0) {
    const detailsDiv = document.createElement("div");
    detailsDiv.className = "selection-item-details";
    detailsDiv.textContent = entry.modifiers.join(" • ");
    listItem.appendChild(detailsDiv);
  }

  // Attach the quantity and remove buttons.
  listItem.appendChild(createOrderItemActions(entry, index));
  return listItem;
}

// Create quantity (+/-) and remove buttons for one order item.
function createOrderItemActions(entry, index) {
  const actionsRow = document.createElement("div");
  actionsRow.className = "selection-item-actions";

  // Build the "-" button, quantity text, and "+" button.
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

  // Add the Remove button next to the quantity controls.
  const removeBtn = createActionButton("Remove", "btn-remove", () => removeOrderItem(index));
  actionsRow.appendChild(qtyControls);
  actionsRow.appendChild(removeBtn);
  return actionsRow;
}

// Create a reusable button element with text, class, and click handler.
function createActionButton(label, className, onClick) {
  // Create a non-submitting button with the given label, CSS class, and click handler.
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

// Handle table selection changes and display that table's order.
function handleTableChange() {
  // Validate the selected table value from the dropdown.
  const chosenTable = tableSelect.value.trim();
  if (!chosenTable) {
    showMessage("Please select a valid table.", "error");
    return;
  }
  // Save the chosen table, update the heading, and show that table's order.
  activeTable = chosenTable;
  localStorage.setItem(ACTIVE_TABLE_STORAGE_KEY, activeTable);
  updateActiveTableLabel();
  renderTableOrder();
  showMessage("", "");
}

// Handle category tab clicks to filter the menu.
function handleCategoryClick(event) {
  // Ignore clicks that are not on a category tab button.
  const clickedButton = event.target.closest(".tab-btn");
  if (!clickedButton) {
    return;
  }
  // Update the active category, highlight the clicked tab, and re-render the menu.
  selectedCategory = clickedButton.dataset.category;
  const allTabs = categoryTabs.querySelectorAll(".tab-btn");
  allTabs.forEach((tab) => tab.classList.remove("active"));
  clickedButton.classList.add("active");
  renderMenu();
}

// Clear all items from the active table order.
function handleClearSelection() {
  // Show an error if the table already has no items.
  const tableOrder = activeOrders[activeTable] || [];
  if (tableOrder.length === 0) {
    showMessage("Nothing to clear for this table yet.", "error");
    return;
  }
  // Delete the table's order, save, and refresh the order list.
  delete activeOrders[activeTable];
  saveActiveOrders();
  renderTableOrder();
  showMessage("Order cleared for " + activeTable + ".", "success");
}

// Show a billing status or error message on the page.
function showBillingMessage(text, type) {
  // Update the billing message text and style class.
  billingMessage.textContent = text;
  billingMessage.className = "message " + type;
}

// Format today's date as DD/MM/YYYY.
function formatTodayDate() {
  // Pad day and month with a leading zero so the format is always DD/MM/YYYY.
  const today = new Date();
  const day = String(today.getDate()).padStart(2, "0");
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const year = today.getFullYear();
  return day + "/" + month + "/" + year;
}

// Validate the number of people entered for bill splitting.
function validatePaxInput(rawValue) {
  // Ensure the input is not empty and contains only digits.
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return "Please enter the number of people (at least 1).";
  }
  if (!/^\d+$/.test(trimmed)) {
    return "Split bill pax must be a whole number.";
  }
  // Require at least 1 person to avoid dividing by zero.
  const paxCount = Number(trimmed);
  if (paxCount < 1) {
    return "Split bill pax must be at least 1.";
  }
  return "";
}

// Calculate subtotal, SST, and grand total for the active table.
function calculateBillTotals() {
  // Add up unitPrice * qty for every item in the active table's order.
  const tableOrder = activeOrders[activeTable] || [];
  const subtotal = tableOrder.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  // Calculate 6% SST only when the SST checkbox is ticked.
  const sstValue = sstToggle.checked ? Number((subtotal * SST_RATE).toFixed(2)) : 0;
  const grandTotal = Number((subtotal + sstValue).toFixed(2));
  return { subtotal: subtotal, sstValue: sstValue, grandTotal: grandTotal };
}

// Update the billing summary numbers and per-person split on the page.
function updateBillingSummary() {
  // Calculate and display subtotal, SST, and grand total.
  const totals = calculateBillTotals();
  subtotalAmount.textContent = formatMoney(totals.subtotal);
  sstAmount.textContent = formatMoney(totals.sstValue);
  grandTotalAmount.textContent = formatMoney(totals.grandTotal);

  // Validate pax count before dividing the grand total.
  const paxError = validatePaxInput(paxInput.value);
  if (paxError) {
    perPersonAmount.textContent = formatMoney(0);
    showBillingMessage(paxError, "error");
    return;
  }
  // Divide grand total by pax and clear any previous pax error message.
  const paxCount = Number(paxInput.value.trim());
  perPersonAmount.textContent = formatMoney(totals.grandTotal / paxCount);
  if (billingMessage.classList.contains("error")) {
    showBillingMessage("", "");
  }
}

// Load saved receipts from localStorage.
function loadReceipts() {
  // Read saved receipts from localStorage, or return an empty list if none exist.
  const savedReceipts = localStorage.getItem(RECEIPTS_STORAGE_KEY);
  return savedReceipts ? JSON.parse(savedReceipts) : [];
}

// Save a completed receipt to localStorage.
function saveReceipt(receipt) {
  // Load existing receipts, add the new one, and save the updated list.
  const receipts = loadReceipts();
  receipts.push(receipt);
  localStorage.setItem(RECEIPTS_STORAGE_KEY, JSON.stringify(receipts));
}

// Display the completed receipt details on the page.
function showReceiptSummary(receipt, paxCount) {
  // Clear old receipt text and prepare summary lines.
  receiptBox.innerHTML = "";
  const lines = [
    "Receipt " + receipt.receiptId + " (" + receipt.date + ")",
    "Table: " + receipt.table + " • Total Paid: " + formatMoney(receipt.total)
  ];
  // Add the split-per-person line only when more than 1 person is paying.
  if (paxCount > 1) {
    lines.push("Split " + paxCount + " pax: " + formatMoney(receipt.total / paxCount) + " each");
  }
  // Render each line as a <p> element and reveal the receipt box.
  lines.forEach((lineText) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = lineText;
    receiptBox.appendChild(paragraph);
  });
  receiptBox.classList.remove("hidden");
}

// Handle checkout button click to record receipt and clear the table order.
function handleCheckout() {
  // Stop if the active table has no items to pay for.
  const tableOrder = activeOrders[activeTable] || [];
  if (tableOrder.length === 0) {
    showBillingMessage("No items in this table order to checkout.", "error");
    return;
  }
  // Validate the pax input before completing checkout.
  const paxError = validatePaxInput(paxInput.value);
  if (paxError) {
    showBillingMessage(paxError, "error");
    return;
  }
  // Calculate totals, build the receipt object, and finish checkout.
  const totals = calculateBillTotals();
  const paxCount = Number(paxInput.value.trim());
  const receipt = buildReceiptObject(tableOrder, totals.grandTotal);
  completeTableCheckout(receipt, paxCount);
}

// Build a receipt object ready to store in localStorage.
function buildReceiptObject(tableOrder, grandTotal) {
  // Create a receipt with a unique timestamp ID, table, date, items, and total.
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
  // Save the receipt and clear the paid order from the active table.
  saveReceipt(receipt);
  delete activeOrders[activeTable];
  saveActiveOrders();
  // Reset billing controls back to their default state.
  sstToggle.checked = false;
  paxInput.value = "1";
  // Refresh the order list, show the receipt, and update today's history view.
  renderTableOrder();
  showReceiptSummary(receipt, paxCount);
  historyDateFilter = receipt.date;
  historyDateInput.value = historyDateFilter;
  renderOrderHistory();
  showBillingMessage("Checkout complete for " + receipt.table + ".", "success");
}

// Show an order history status or error message on the page.
function showHistoryMessage(text, type) {
  // Set the history message text and styling class.
  historyMessage.textContent = text;
  historyMessage.className = "message " + type;
}

// Validate a date string in DD/MM/YYYY format.
function validateDateInput(rawDate) {
  // Check that the input is not empty and matches DD/MM/YYYY pattern.
  const trimmed = rawDate.trim();
  if (!trimmed) {
    return "Please enter a date in DD/MM/YYYY format.";
  }
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
    return "Date must be in DD/MM/YYYY format (e.g. 10/12/2026).";
  }
  // Verify the day, month, and year form a real calendar date (e.g. not 31/02/2026).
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
  // Load all receipts and filter by date if a date filter is active.
  const allReceipts = loadReceipts();
  const visibleReceipts = historyDateFilter
    ? allReceipts.filter((receipt) => receipt.date === historyDateFilter)
    : allReceipts;

  // Update the sales summary box and clear the previous history list.
  updateDailySummary(visibleReceipts);
  historyList.innerHTML = "";

  // Show an empty-state message if no receipts match.
  if (visibleReceipts.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "selection-item-details";
    emptyItem.textContent = "No completed bills found for this view.";
    historyList.appendChild(emptyItem);
    return;
  }

  // Show the newest receipts first by reversing a shallow copy.
  visibleReceipts.slice().reverse().forEach((receipt) => {
    historyList.appendChild(createHistoryItem(receipt));
  });
}

// Update the daily sales total and bill count display.
function updateDailySummary(receipts) {
  // Sum up the total amount from all visible receipts.
  const totalSales = receipts.reduce((sum, receipt) => sum + receipt.total, 0);
  const billWord = receipts.length === 1 ? "bill" : "bills";
  // Update the summary label, total sales amount, and bill count.
  summaryLabel.textContent = historyDateFilter ? "Sales for " + historyDateFilter : "All-Time Total Sales";
  dailyTotalAmount.textContent = formatMoney(totalSales);
  receiptCountText.textContent = receipts.length + " " + billWord;
}

// Create one list item element for a completed receipt.
function createHistoryItem(receipt) {
  const listItem = document.createElement("li");
  listItem.className = "history-item";

  // Top row shows the receipt ID on the left and total paid on the right.
  const topRow = document.createElement("div");
  topRow.className = "history-item-top";

  const idSpan = document.createElement("span");
  idSpan.textContent = receipt.receiptId;

  const totalSpan = document.createElement("span");
  totalSpan.textContent = formatMoney(receipt.total);

  topRow.appendChild(idSpan);
  topRow.appendChild(totalSpan);

  // Meta row shows the date and table name.
  const metaDiv = document.createElement("div");
  metaDiv.className = "history-item-meta";
  metaDiv.textContent = receipt.date + " • " + receipt.table;

  // Items row lists each item's quantity and name separated by commas.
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
  // Validate the date input before applying the filter.
  const dateError = validateDateInput(historyDateInput.value);
  if (dateError) {
    showHistoryMessage(dateError, "error");
    return;
  }
  // Save the filter date, re-render history, and show confirmation.
  historyDateFilter = historyDateInput.value.trim();
  renderOrderHistory();
  showHistoryMessage("Showing bills for " + historyDateFilter + ".", "success");
}

// Show completed bills across all dates.
function handleShowAllHistory() {
  // Clear the date filter and input box, then re-render all receipts.
  historyDateFilter = "";
  historyDateInput.value = "";
  renderOrderHistory();
  showHistoryMessage("Showing all completed bills.", "success");
}

// Show the inline confirmation box before clearing demo data.
function handleResetPrompt() {
  // Reveal the inline confirmation buttons and clear any old history message.
  resetConfirmBox.classList.remove("hidden");
  showHistoryMessage("", "");
}

// Hide the inline confirmation box without clearing data.
function handleCancelReset() {
  // Hide the inline confirmation box without changing any saved data.
  resetConfirmBox.classList.add("hidden");
}

// Clear receipts and active orders and restore default menu data.
function handleConfirmReset() {
  // Remove saved orders, table, and receipts, and restore the default menu.
  localStorage.removeItem(ACTIVE_ORDERS_STORAGE_KEY);
  localStorage.removeItem(ACTIVE_TABLE_STORAGE_KEY);
  localStorage.removeItem(RECEIPTS_STORAGE_KEY);
  menuItems = DEFAULT_MENU.slice();
  localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));

  // Reset in-memory state and UI elements back to Table 1 defaults.
  activeOrders = {};
  activeTable = "Table 1";
  selectedItem = null;
  tableSelect.value = "Table 1";
  updateActiveTableLabel();
  receiptBox.classList.add("hidden");
  resetConfirmBox.classList.add("hidden");

  // Re-render all sections with today's date filter and show confirmation.
  historyDateFilter = formatTodayDate();
  historyDateInput.value = historyDateFilter;
  renderMenu();
  renderTableOrder();
  renderOrderHistory();
  showHistoryMessage("Demo data cleared and reset to defaults.", "success");
}

// Set up event listeners and render the initial page.
function initApp() {
  // Load saved data, set today's date filter, and render initial UI sections.
  loadMenuItems();
  loadActiveOrders();
  historyDateFilter = formatTodayDate();
  historyDateInput.value = historyDateFilter;
  renderMenu();
  renderTableOrder();
  renderOrderHistory();

  // Attach click, change, submit, and input listeners to page controls.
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

  // Update the live price whenever the user switches Hot/Iced temperature.
  const temperatureRadios = document.querySelectorAll('input[name="temperature"]');
  temperatureRadios.forEach((radio) => {
    radio.addEventListener("change", updateLivePrice);
  });
}

initApp();
