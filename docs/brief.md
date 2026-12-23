# Brief

## Problem

AI Connect lets a site theme its chat with `--aic-*` custom properties. Four things make that harder than it looks:

1. There are 17 colour tokens. The README example sets five of them, all for light mode.
2. Overrides on `:root` have the same specificity as `[data-aic-theme='dark']`. Load them later, as the README asks, and the light values also win in dark mode (raised in issue #938).
3. The shipped light cyan (`#0ab9f7`) is 2.26:1 on white. It draws the caret and the running tool light, which need 3:1.
4. You only see the result once a chat is running, in one mode and one language at a time.

## Who it is for

A designer or site owner with a brand colour and an hour. They know what their brand looks like. They do not know which token colours the ring around a focused field.

## What it has to do

- Turn one brand colour into every colour token, for light and dark.
- Show the result on AI Connect's own components, both modes together, in all five languages.
- Say which pairs are hard to read, where they appear, and offer a fix.
- Hand over CSS that works when pasted.

## What it leaves out

- Accounts and saved projects. The link holds the theme.
- Token names AI Connect does not have. If the chat cannot use it, the studio does not offer it.
- Judging taste. It checks contrast and leaves the rest to the designer.

## Decisions

| Decision | Instead of | Why |
| --- | --- | --- |
| Ask for a brand colour and work out the rest | A form with 34 colour fields | People have a brand colour. The token list is still there for fine tuning. |
| Light and dark side by side | A theme switch | Dark mode breaks because nobody looks at it. Here it cannot be hidden. |
| The preview runs on the exported stylesheet | Inline styles on the preview | If the export is wrong, the preview is wrong too, so it gets noticed. |
| Keep the brand colour exact in light mode | Darken it until it passes | Changing someone's brand colour is not the tool's call. The text on it adapts. |
| A grey interface with no accent of its own | A branded tool | A coloured surround changes how you read the colour you are judging. |
| Undo | Confirmation dialogs | Trying colours should cost nothing. |
