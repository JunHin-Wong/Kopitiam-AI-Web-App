# Specification: Kopitiam Order and Bill Web App

## 1. Overview
The **Kopitiam Order and Bill** web app streamlines table ordering, drink customization, and automated bill calculation for traditional coffee shop customers and stall operators.

## 2. Tech Rules & Constraints
- **Stack:** Plain HTML, CSS, and JavaScript only. No frameworks, no libraries, no CDN links, and no build step.
- **File Structure:** Three code files only (`index.html`, `style.css`, `script.js`). Ask before creating any other code file.
- **Storage:** Persist all orders, menu items, and past receipts in browser `localStorage` (no backend or database).
- **Formatting:**
  - Currency: `RM 0.00` (e.g., `RM 3.50`)
  - Dates: `DD/MM/YYYY` (e.g., `10/12/2026`)
- **Responsive Design:** Layouts must adapt cleanly across mobile and desktop screens without horizontal overflow.

## 3. Core Features

### 3.1 Menu & Item Customization
- Display categorized kopitiam menu items (Drinks, Toast & Eggs, Noodles/Rice) with real food item images.
- Allow drink modifiers before adding to an order:
  - **Temperature:** Hot (`Panas`) / Iced (`Peng` / `Ais`) — optional +RM 0.50 surcharge for iced.
  - **Sweetness / Milk:** Regular, Less Sweet (`Siew Dai`), Extra Sweet (`Ga Dai`), No Sugar (`Kosong`), Black (`O`), Evaporated Milk (`C`).
- Allow optional item notes (e.g., "extra crispy", "half-boiled soft").

### 3.2 Table & Order Management
- Select or enter a **Table Number** (e.g., Table 1–15 or Takeaway `Bungkus`).
- Add items to the current table order, adjust quantities (`+` / `-`), or remove items.
- Save active orders per table in `localStorage` so refreshing the page does not lose open tabs.

### 3.3 Billing & Checkout
- Auto-calculate **Subtotal**, optional **SST / Service Charge** (toggleable, default `0%` or `6%`), and **Grand Total** in `RM 0.00`.
- **Bill Splitting:** Split the grand total evenly by `N` pax (showing per-person amount in `RM 0.00`).
- **Checkout & Receipt:** Mark a table as paid, record the receipt with today's date (`DD/MM/YYYY`) into `localStorage` history, and clear the active table order.

### 3.4 Order History (Daily Summary)
- View completed bills filtered or grouped by date (`DD/MM/YYYY`).
- Display total sales for the day in `RM 0.00` and allow clearing/resetting demo data.

## 4. `localStorage` Data Structure
- `kopitiam_menu`: Array of menu item objects (`id`, `name`, `category`, `basePrice`, `image`).
- `kopitiam_active_orders`: Object keyed by table ID storing active cart items (`itemId`, `name`, `modifiers`, `qty`, `unitPrice`).
- `kopitiam_receipts`: Array of completed receipt objects (`receiptId`, `table`, `date` in `DD/MM/YYYY`, `items`, `total`).

## 5. Out of Scope (v1)
- User authentication or staff login roles.
- Online payment gateway integration.
- Multi-device real-time syncing.
