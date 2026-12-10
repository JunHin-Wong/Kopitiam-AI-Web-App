# Test Cases: Kopitiam Order and Bill

| # | Test | Steps | Expected result | Result | Bug found by |
| --- | --- | --- | --- | --- | --- |
| 1 | Normal input | Click Drinks, select Kopi, choose Iced (+RM 0.50), select Less Sweet (Siew Dai), enter note "extra gao", click Add to Selection | Live price updates to RM 3.10 and Kopi with modifiers appears in Current Selection | Pass | Agent |
| 2 | Empty input | Without selecting any menu item, click Add to Selection | Friendly message on the page ("Please select a menu item first.") | Pass | Agent |
| 3 | Wrong input | Select Kaya Butter Toast, enter `<script>test</script>` in Item Notes, click Add to Selection | Friendly message on the page ("Please use plain text only for item notes.") | Pass | Agent |
| 4 | Data after refresh | Add customized Kopi, refresh the page | Kopi (RM 3.10) is still in Current Selection | Pass | Agent |
| 5 | Phone width | Resize the browser to 375px wide | Everything fits, nothing cut off, no horizontal overflow | Pass | Agent |
| 6 | SST & Bill split | Add Nasi Lemak (RM 6.50) and Kopi (RM 2.60), toggle SST (6%), enter 2 in Split Bill (Pax) | Subtotal RM 9.10, SST RM 0.55, Grand Total RM 9.65, Per Person RM 4.83 | Pass | Agent |
| 7 | Invalid split pax | Enter "abc" then "0" in Split Bill (Pax) | Friendly messages on page ("Split bill pax must be a whole number." and "Split bill pax must be at least 1.") | Pass | Agent |
| 8 | Checkout & refresh | Click Checkout & Mark Paid with 2 pax, then refresh page | Receipt shown with DD/MM/YYYY date and RM 9.65 total; Table 1 order cleared and stays cleared after refresh | Pass | Agent |
| 9 | Order history & daily total | Add Nasi Lemak (RM 6.50) and Kopi (RM 2.60) to Table 1 and click Checkout & Mark Paid | Order History shows today's date (DD/MM/YYYY), 1 bill, Total Sales RM 9.10, and the receipt card | Pass | Agent |
| 10 | Invalid/empty date filter | Clear date input and click Filter; then enter `2026-12-10` and click Filter | Friendly error messages shown on page ("Please enter a date in DD/MM/YYYY format." and "Date must be in DD/MM/YYYY format (e.g. 10/12/2026).") | Pass | Agent |
| 11 | History after refresh | Refresh the page after checkout | Receipt and Total Sales RM 9.10 remain displayed in Order History | Pass | Agent |
| 12 | Show All & Reset Demo Data | Click Show All, then click Clear / Reset Demo Data and Yes, Reset All | All bills shown, then receipts cleared, Total Sales becomes RM 0.00 (0 bills), and confirmation message appears | Pass | Agent |
| 13 | Mobile history layout | Resize browser to 375px wide | Order History section stacks cleanly with no horizontal overflow | Pass | Agent |
| 14 | Menu item images (normal & filter) | Load app, verify all 8 menu cards show real food images, click Drinks tab, click All, add Nasi Lemak to Table 1 | All 8 images load (HTTP 200), Drinks shows 4 drink images, Nasi Lemak added to Order: Table 1 | Pass | Agent |
| 15 | Wrong / empty input | Enter `0` in Split Bill (Pax); then reload and click Add to Order with no item selected | Friendly messages shown on page ("Split bill pax must be at least 1." and "Please select a menu item first.") | Pass | Agent |
| 16 | Images & order after refresh + mobile | Refresh page and check 375px mobile width and desktop width | Nasi Lemak order and all 8 menu images persist after refresh; no horizontal overflow on desktop or mobile | Pass | Agent |

## Bugs found and fixed
| Bug | Found by (me / agent) | How it was fixed |
| --- | --- | --- |
