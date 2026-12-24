# Livery: make your website's AI chat look like yours

AI Connect is an open source SDK that puts an AI chat on a website and runs it on the visitor's own AI account. Livery lets the owner of that website match the chat to their brand, without knowing any code.

**Role:** product design and build, solo, with Claude Code. **Status:** working prototype, not yet tested with users.

![Livery, with three steps around a live chat](images/after.jpg)

## The problem

A shop owner can add AI Connect's chat with a WordPress plugin. To change its colours, they have to write CSS for 17 names such as `--aic-halo`. Reading the code and the issues showed three more traps:

- **Dark mode breaks quietly.** The README's example sets light colours that also win in dark mode. Another designer reported this in issue #938.
- **The defaults have a gap.** The light cyan is 2.26:1 on white, and it draws the two signs that the chat is still working.
- **The plugin has no dark setting.** CSS that relies on AI Connect's dark mode switch does nothing there.

## I built the wrong thing first

The first version was for designers. One colour in, 34 colours out, 22 contrast ratios down the side, and a tab of CSS. It worked, and all its tests passed.

![The first version: contrast ratios, tokens and code](images/before.jpg)

Then I reviewed it by using it, and wrote down [18 problems](audit.md). Most had one cause: it assumed the person knew what a token, a ratio and a stylesheet were. The people adding this plugin run shops.

So I kept the engine and redesigned what sits on top.

| Before | After | Why |
| --- | --- | --- |
| Type a colour code | Take it from my logo | Everyone has their logo |
| Light and dark, always | "Does your website have a dark version?" | Most owners need one |
| "Brand in the greys: 40%" | Background: Plain, Soft, Tinted | Something to compare, with no number to pick |
| "2 of 22 contrast checks fail" | "2 things are hard to see" and Fix all | Says what is wrong for visitors |
| A tab with CSS | Steps for WordPress or Shopify, or a message to forward | The job is done when the website changes |
| 17 tokens in a main tab | Under More control | Still there for people who want it |

## Then I asked if it helps

The redesign could be understood. A [second audit](audit-2.md) asked a harder question: does it help people finish? I went through it as a shop owner, up to the chat on their website, and found 13 places where they were on their own. Livery knew that no colour had been picked yet, or that the design had changed since it was copied, and did not say so.

Now one line always says the next thing, with a button that does it.

| What the owner has done | What the guide says |
| --- | --- |
| Nothing yet | Start with your colour. Your logo is the quickest way. |
| Picked a colour that is hard to see in places | 2 things will be hard for visitors to see. Livery can fix them. |
| Copied the design | Now paste it in WordPress, then look at your website. It worked, or It looks the same? |
| Changed it after copying | Copy it again and replace what you pasted. |
| Closed the page and came back | Welcome back, your design is still here. |

It never blocks. Anyone who knows what they want can ignore it and use the page in any order.

## Options I turned down

**A quick mode and an expert mode.** People have to rate themselves before they start. One path with extra controls folded away does the same job.

**A tour on the first visit.** People close it, and it is gone when they need it.

**A step by step wizard.** It would hide the chat's reaction to each choice, and that reaction is what makes choosing easy.

**Correcting the brand colour.** Many generators darken yellow until white text passes. In light mode the colour stays exact, and the text on it adapts.

## How the colours work

Backgrounds come first. Everything drawn on them starts at a natural lightness and moves only as far as its contrast needs. This happens in OKLCH, where equal steps look equal, so one rule serves navy and yellow.

| Colour | What it breaks | What happens |
| --- | --- | --- |
| Yellow | White text disappears | The text turns near black |
| Navy | Buttons vanish on dark | It gets lighter there, and Livery says so |
| Red | A chat at work looks like one that failed | Livery explains it and offers grey while the chat works |
| Mint | Buttons fade into white | A note that people will find them by their text |

![A navy brand in Arabic, right to left, in light and dark](images/navy-arabic.jpg)

## Details that matter

**A problem shows you where it is.** Show me opens the right moment of the chat and outlines the spot. Fix it shows the colour before and after, so nothing changes behind your back.

![Two things that are hard to see, with one outlined in the chat](images/hard-to-see.jpg)

**On a phone the chat stays pinned.** In the first version it sat below the settings, so you changed colours you could not see.

**Phone visitors see something else, so owners can look.** On a computer, AI Connect asks people to add a browser extension. On a phone it sends them to an app, with other words and other buttons, and a pop-up chat fills the screen. The Phone switch shows an iPhone and an Android side by side.

![The same chat on an iPhone in light and an Android phone in dark](images/phones.jpg)

I did not draw those screens. Each phone is a real page, 390 pixels wide, that answers AI Connect the way that phone would. If TensorPass changes the wording, the preview follows when the package is updated.

**The logo is not uploaded.** The browser reads it, and Livery says so where people choose the file.

**There is a way back.** Undo for every choice, and one sentence on how to remove the design from the website.

## A mistake worth keeping

In the first build, the Stop button had dark text on dark green. The theme was correct. My own button styles were reaching into the preview and recolouring it. The checks passed because they compare colours on paper. A preview has to be looked at even when every check is green.

## What I checked

- 216 brand colours pass every contrast check, in light and dark.
- The pasted design works on AI Connect's own web component, the one the WordPress plugin uses, on a plain page. It took the colours, the corners and the page's font.
- The design to paste stays under 1,500 characters. Shopify's box is limited, and guides put it at that size.
- An axe scan of each step, each kind of website and the phone previews found nothing to fix at the end. With light and dark on the Welcome screen together, it reports that the two previews carry the same name.
- Every path of the guide: blocked copying, a change after copying, coming back, and opening someone else's link.
- The phone previews show AI Connect's own iPhone and Android wording, and none of their buttons lead out of the preview.
- Layout from 360 to 1440 pixels wide. Undo and Fix by keyboard.

## What I do not know yet

- **Whether an owner can finish alone.** The [test plan](user-test.md) is ready. I expect the paste step to be the hardest.
- **Whether the guide helps or gets in the way.** It is my answer to my own review. The test with owners will tell.
- **How the steps hold up in a live WordPress or Shopify admin.** I wrote them from documentation and guides, and have not walked through them.
- **How close the phone view is to a phone in the hand.** It copies the size and the browser's name. It cannot copy the keyboard, or how Safari draws the page.
- **Whether the sample sentences read naturally** in French, Arabic, Hebrew and Chinese.

## What I would ask the AI Connect team

- **A colour setting in the plugin itself.** It would remove the paste step, the weakest part of this design.
- Radius tokens for bubbles, buttons and the question box. Today square corners only reach the frame.
- A darker default for the light cyan.
