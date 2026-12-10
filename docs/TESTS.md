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

## Bugs found and fixed
| Bug | Found by (me / agent) | How it was fixed |
| --- | --- | --- |
