# Prompt Log: <project name>

Student: <name> | Student ID: <id> | Main tool: Antigravity

The log-prompt skill adds an entry after every task. Check each entry, then fill in the two STUDENT lines yourself.

<!-- Entries start below this line -->


## Entry 01 - 2026-12-10 11:00
- Tool and model: Antigravity (Gemini 4 Hydrogen Medium)
- Goal: Save the Kopitiam Order and Bill web app specification to docs/SPEC.md.
- Prompt (exact): "this is the dos/SPec.md: (full specification text)"
- What the agent did: Replaced the template in docs/SPEC.md with the full Kopitiam Order and Bill web app specification and logged this entry in docs/PROMPT_LOG.md.
- Files changed: docs/SPEC.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: STUDENT TO FILL IN
- Commit: STUDENT TO FILL IN


## Entry 06 - 2026-12-10 14:37
- Tool and model: Antigravity (Gemini 4 Hydrogen Medium)
- Goal: Build and test Feature 4 (Order History & Daily Summary) from docs/SPEC.md.
- Prompt (exact): "/plan Build feature 4 from @[docs/SPEC.md]" -> "appoved build it"
- What the agent did: Added the Order History & Daily Summary section to index.html, responsive history/reset styles to style.css, and DD/MM/YYYY date filtering, daily RM 0.00 sales totals, and inline-confirmed demo data reset to script.js. Verified all 5 browser test cases on localhost:8080 and updated docs/TESTS.md.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: STUDENT TO FILL IN
- Commit: STUDENT TO FILL IN


## Entry 02 - 2026-12-10 11:23
- Tool and model: Antigravity (Gemini 4 Hydrogen Medium)
- Goal: Build and test Feature 1 (Menu & Item Customization) from docs/SPEC.md.
- Prompt (exact): "/plan Build feature 1 from @[docs/SPEC.md]" -> "Approved, build it."
- What the agent did: Created index.html, style.css, and script.js with categorized kopitiam menu items, drink temperature/sweetness modifiers (+RM 0.50 for Iced), optional notes with on-page validation, and localStorage persistence. Verified all 5 browser test cases and updated docs/TESTS.md.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: STUDENT TO FILL IN
- Commit: STUDENT TO FILL IN


## Entry 06 - 2026-12-10 14:37
- Tool and model: Antigravity (Gemini 4 Hydrogen Medium)
- Goal: Build and test Feature 4 (Order History & Daily Summary) from docs/SPEC.md.
- Prompt (exact): "/plan Build feature 4 from @[docs/SPEC.md]" -> "appoved build it"
- What the agent did: Added the Order History & Daily Summary section to index.html, responsive history/reset styles to style.css, and DD/MM/YYYY date filtering, daily RM 0.00 sales totals, and inline-confirmed demo data reset to script.js. Verified all 5 browser test cases on localhost:8080 and updated docs/TESTS.md.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: STUDENT TO FILL IN
- Commit: STUDENT TO FILL IN



## Entry 03 - 2026-12-10 12:01
- Tool and model: Antigravity (Gemini 4 Hydrogen Medium)
- Goal: Log the student's empty-selection check added to handleClearSelection() in script.js.
- Prompt (exact): "write a new entry , i wrote a checking in function handleClearSelection()"
- What the agent did: Checked handleClearSelection() in script.js and added Entry 03 to docs/PROMPT_LOG.md documenting the empty-list validation check written by the student.
- Files changed: docs/PROMPT_LOG.md (student also edited script.js)
- Result: Worked
- What I checked or changed myself: Added an empty-list check in handleClearSelection() in script.js to show an error message when previewItems is empty.
- Commit: STUDENT TO FILL IN


## Entry 04 - 2026-12-10 14:03
- Tool and model: Antigravity (Gemini 4 Hydrogen Medium)
- Goal: Build Feature 2 (Table & Order Management) with a max item quantity check of 99.
- Prompt (exact): "/plan Build feature 2 from @docs/SPEC.md" -> "appove, build it" -> "add a checking in add quantity , if the quantity > 99 : dont add the quantity . msg: Item's quantity is maxed;"
- What the agent did: Added Table 1-15 and Takeaway (Bungkus) selector in index.html, responsive quantity/remove controls in style.css, and per-table localStorage order management (`kopitiam_active_orders`) with a max quantity check of 99 in script.js. Browser subagent testing hit quota limit (429), so browser verification is pending.
- Files changed: index.html, style.css, script.js, docs/PROMPT_LOG.md
- Result: Partly worked (code implemented; browser tests not yet run due to browser subagent quota limit)
- What I checked or changed myself: STUDENT TO FILL IN
- Commit: STUDENT TO FILL IN


## Entry 06 - 2026-12-10 14:37
- Tool and model: Antigravity (Gemini 4 Hydrogen Medium)
- Goal: Build and test Feature 4 (Order History & Daily Summary) from docs/SPEC.md.
- Prompt (exact): "/plan Build feature 4 from @[docs/SPEC.md]" -> "appoved build it"
- What the agent did: Added the Order History & Daily Summary section to index.html, responsive history/reset styles to style.css, and DD/MM/YYYY date filtering, daily RM 0.00 sales totals, and inline-confirmed demo data reset to script.js. Verified all 5 browser test cases on localhost:8080 and updated docs/TESTS.md.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: STUDENT TO FILL IN
- Commit: STUDENT TO FILL IN


## Entry 05 - 2026-12-10 14:25
- Tool and model: Antigravity (Gemini 4 Hydrogen Medium)
- Goal: Build and test Feature 3 (Billing & Checkout) from docs/SPEC.md.
- Prompt (exact): "/plan Build feature 3 from @docs/SPEC.md" -> "appove build it"
- What the agent did: Added Billing & Checkout UI in index.html, responsive billing and receipt styles in style.css, and SST (6%) toggle, bill splitting with validation, DD/MM/YYYY receipt saving to localStorage, and table order clearing in script.js. Verified all cases in the browser and updated docs/TESTS.md.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: STUDENT TO FILL IN
- Commit: STUDENT TO FILL IN


## Entry 06 - 2026-12-10 14:37
- Tool and model: Antigravity (Gemini 4 Hydrogen Medium)
- Goal: Build and test Feature 4 (Order History & Daily Summary) from docs/SPEC.md.
- Prompt (exact): "/plan Build feature 4 from @[docs/SPEC.md]" -> "appoved build it"
- What the agent did: Added the Order History & Daily Summary section to index.html, responsive history/reset styles to style.css, and DD/MM/YYYY date filtering, daily RM 0.00 sales totals, and inline-confirmed demo data reset to script.js. Verified all 5 browser test cases on localhost:8080 and updated docs/TESTS.md.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: STUDENT TO FILL IN
- Commit: STUDENT TO FILL IN
