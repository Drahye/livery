# Livery: one brand colour in, a readable chat theme out

A theme studio for AI Connect, the open source SDK that puts an AI chat on a website and runs it on the visitor's own AI account.

**Role:** product design and build, solo, with Claude Code. **Status:** working prototype, not yet tested with users.

## The problem

A site that adds AI Connect wants the chat to look like its own. The SDK allows this through `--aic-*` custom properties, 17 of them colours. Reading the code and the issues showed where it goes wrong.

- **The names describe the SDK, not your brand.** Which token colours the ring behind a running tool? It is `halo`.
- **Dark mode breaks quietly.** The README's example sets light colours on `:root`. Loaded after the SDK's styles, they win in dark mode too. Another designer reported this in issue #938.
- **The defaults have a gap.** The light cyan is 2.26:1 on white. It draws the typing caret and the tool light, the two signs that the chat is still working.

## What I set out to do

Someone with a brand colour and no knowledge of the tokens should leave with a theme they can paste, and know it is readable. The full scope and what I left out are in the [brief](brief.md).

## Options I turned down

**A form for all 34 values** (17 colours, twice). It is honest about the SDK and useless to the person filling it in. It survives as the Tokens tab, for fine tuning.

**A light and dark switch.** Standard, and the reason dark mode breaks: you look at one at a time. Livery shows both, always.

**Correcting the brand colour.** Many generators darken yellow until white text passes. A brand colour is not the tool's to change. In light mode it stays exact and the text on it adapts.

## How it works

Backgrounds come first. Everything drawn on them starts at a natural lightness and moves only as far as its contrast needs. This happens in OKLCH, where equal steps look equal, so one rule serves navy and yellow.

Four colours shaped the rules, and they are in the tool as examples:

| Colour | What it breaks | What happens |
| --- | --- | --- |
| Taxi yellow | White labels disappear | Labels turn near black. The caret darkens to ochre. |
| Night navy | Buttons vanish in dark mode | Dark mode lifts it to a readable blue, and says so. |
| Signal red | Buttons look like errors | A note, not a failure. Only the wording can solve it. |
| Pale mint | Buttons fade into white | A note that people will find them by their label. |

![A navy brand in Arabic: the approval card reads right to left in light and dark](images/navy-arabic.jpg)

## Details that matter

**A failed check shows you where.** Choosing one moves the preview to the right screen and outlines the element. Fix changes that colour and leaves the rest.

![Two failed checks on the shipped values, with the tool light outlined in the preview](images/checks-failing.jpg)

**The interface is grey.** A coloured surround changes how you read the colour next to it.

**The preview uses the exported stylesheet.** There is no second version that could look right while the export is wrong.

**The languages are real.** The preview runs in English, French, Arabic, Hebrew and Chinese, with the SDK's own copy and direction.

## A mistake worth keeping

In the first build, the Stop button had dark text on dark green. The theme was correct. My own button styles were reaching into the preview and recolouring it. The checks passed because they compare tokens, not pixels. I limited the studio's styles to the studio, and learned that a preview has to be looked at even when every check is green.

## What I checked

- 216 brand colours, at no tint and full tint, pass all 22 contrast checks.
- The shipped AI Connect colours fail exactly two, both from the light cyan.
- An axe scan of the four screens, across four brands and four languages, reported one minor issue: the two previews carry the same name, since they are the same chat twice.
- Layout at 1440, 1024 and 390 pixels wide.

## What I do not know yet

- **Whether people understand it.** The first test: give five site owners their own brand colour and ask for a finished theme. I want to see if they look at dark mode, and if they trust Fix.
- **Whether the sample sentences read naturally.** Native speakers have not reviewed them.
- **How it should work on a phone.** It fits, but the preview sits below the settings, so you cannot see a change as you make it.

## What I would ask the AI Connect team

- Radius tokens for bubbles, buttons and the question box. Today a site with square corners gets a square frame around round contents.
- A darker default for the light cyan.
