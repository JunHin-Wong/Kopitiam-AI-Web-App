# Test Cases: Kopitiam Order and Bill

| # | Test | Steps | Expected result | Result | Bug found by |
| --- | --- | --- | --- | --- | --- |
| 1 | Normal input | Click Drinks, select Kopi, choose Iced (+RM 0.50), select Less Sweet (Siew Dai), enter note "extra gao", click Add to Selection | Live price updates to RM 3.10 and Kopi with modifiers appears in Current Selection | Pass | Agent |
| 2 | Empty input | Without selecting any menu item, click Add to Selection | Friendly message on the page ("Please select a menu item first.") | Pass | Agent |
| 3 | Wrong input | Select Kaya Butter Toast, enter `<script>test</script>` in Item Notes, click Add to Selection | Friendly message on the page ("Please use plain text only for item notes.") | Pass | Agent |
| 4 | Data after refresh | Add customized Kopi, refresh the page | Kopi (RM 3.10) is still in Current Selection | Pass | Agent |
| 5 | Phone width | Resize the browser to 375px wide | Everything fits, nothing cut off, no horizontal overflow | Pass | Agent |

## Bugs found and fixed
| Bug | Found by (me / agent) | How it was fixed |
| --- | --- | --- |
