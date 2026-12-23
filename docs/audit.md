# UX and UI audit

> **Update, same day.** These findings led to a redesign for people who do not write code. The table at the end says what happened to each one. The rest of this page is the review as it was written, about the first version.

24 December 2026. An expert review of the first build, done by using it at 1280 x 720 and 390 x 844, with mouse, keyboard and scripted checks. No users took part, so this finds likely problems. It does not show how people behave.

**High** blocks or misleads someone on the main task. **Medium** slows them down. **Low** is polish.

## High

| # | What happens | Evidence | Change |
| --- | --- | --- | --- |
| 1 | **The result is hidden.** The CSS is the reason to come, and it sits behind the third tab of a side panel. The top bar offers only Undo and Copy link. | No export button on the first screen | A main "Copy CSS" button in the top bar |
| 2 | **On a phone you cannot see what you change.** | The preview starts at 958px on an 844px screen. Choosing a check outlines something off screen, and the page does not move. | Keep a small preview pinned while settings change. Scroll to the outlined element. |
| 3 | **A red brand makes "working" look like "failed".** The running tool light and the error colour are nearly the same. The note mentions buttons only. | Distance 0.03, where other examples are 0.18 or more | Suggest a separate activity colour when the two are close, with one click to apply |
| 4 | **Fix drops keyboard users.** The button disappears when pressed, and focus goes back to the top of the page. | Focus was on `body` after Fix | Move focus to the verdict. Same for Reset. |

## Medium

| # | What happens | Evidence | Change |
| --- | --- | --- | --- |
| 5 | **Passing checks crowd out everything else.** With nothing wrong, the panel is still a long list of ratios. | 22 rows, 767px hidden below the panel | Show failures and notes. Fold passes into "22 passed". |
| 6 | **"All 22 contrast checks pass" promises too much.** It covers 11 pairs in two modes, not the whole chat. | `audit.ts` | "The 11 main colour pairs pass in light and dark" |
| 7 | **Fix does not say what it will do.** It replaces a colour you may have chosen by hand. | No before and after | Show both swatches on the button |
| 8 | **You cannot tell which rows can be clicked.** Showing the element in the preview is the best feature here, and nothing hints at it. | No visible cue at rest | A "Show" label on the row |
| 9 | **Livery's own labels wear the theme.** "Light" fades out when the muted colour is too pale. | Seen with muted set to `#cccccc` | Give preview labels fixed colours |
| 10 | **An invalid colour gets a red border and no words.** | Typed `#zzz` | "Use a hex colour, like #0F6B4F" |
| 11 | **The wording needs decoding.** "Use it for activity too", "Brand in the greys", "Problem". | Read cold | "Also use it for the caret and focus ring", "Tint backgrounds", "Error" |
| 12 | **The dark mode note is a dead end.** It says a colour was swapped, not why or how to change it. | "Buttons use #566788 in place of #14213d." | Add the reason and an Edit link to that token |
| 13 | **Preview links are live.** Add to Chrome opens the real store and OpenRouter starts a real sign in. | First visit screen | Stop them in the preview and say so |

## Low

| # | What happens | Change |
| --- | --- | --- |
| 14 | The examples fall below the fold on a laptop. Only two of six show. | A row of six swatches under the brand colour |
| 15 | Cmd+Z does nothing. | Support it outside text fields |
| 16 | On a laptop the chat is 288px wide, so the model name is cut to "So...". | Narrow the side panels before the preview |
| 17 | Six text sizes from 12 to 16px, some half a pixel apart. | Three: 16, 14 and 12 |
| 18 | Every control has the same weight, so nothing says where to start. | More space around the brand colour, less around the rest |

## What works, and should stay

- Light and dark side by side. A dark mode problem is visible without looking for it.
- The grey interface. The brand is the only strong colour on screen.
- The real components, including right to left.
- Fix, Undo and links behave as they should. An invalid colour never reaches the theme.
- Keyboard order follows the layout, and every control except the checkbox is at least 24px. The checkbox has a clickable label.

## Order of work

1. Copy CSS button, focus after Fix, activity colour warning, invalid message, live links (1, 3, 4, 10, 13).
2. The Checks panel, rebuilt around failures (5, 6, 7, 8, 12).
3. Phone layout (2).
4. Wording, spacing and type (9, 11, 14 to 18).

Then test with people. The questions this review cannot answer: do they notice dark mode, do they trust Fix, and do they know where to paste the CSS?

## What happened to each finding

| # | Outcome |
| --- | --- |
| 1 | Fixed. Step 3 is on the first screen, with instructions for each platform. |
| 2 | Fixed. The chat stays pinned on phones. |
| 3 | Fixed. A plain warning, and a button to use grey while the chat works. |
| 4 | Fixed. Focus moves to the new verdict after Fix. After a Reset in More control it is still lost. |
| 5, 6 | Fixed. The list is folded, and says it covers the main places. |
| 7, 8 | Fixed. Before and after colours, and a Show me button. |
| 9, 10, 11 | Fixed. |
| 12 | Partly. The note gives the reason. There is no link to the colour. |
| 13 | Fixed. Buttons that leave the preview are off, and say so. |
| 14, 15 | Fixed. |
| 16 | Better. One chat has full width. With light and dark together at 1280px it is still narrow. |
| 17, 18 | Fixed. Three text sizes, and numbered steps. |
