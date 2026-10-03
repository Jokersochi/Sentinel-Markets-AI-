## 2026-10-03 - Mobile Keyboard Actions (UX)
**Learning:** Defining explicit IME actions (like `ImeAction.Done`) for mobile text fields is crucial. Without them, orphaned soft keyboards can obstruct the UI and increase interaction friction, confusing users who expect the keyboard to dismiss or trigger an action upon completion.
**Action/Prevention:** Always ensure `KeyboardOptions` and `KeyboardActions` are implemented for all text inputs, particularly those serving as submission points or final form fields.
