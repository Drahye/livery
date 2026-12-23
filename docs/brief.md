# Brief

## Problem

AI Connect puts an AI chat on a website. A shop owner can add it with a WordPress plugin, without a developer. Making it look like their shop is another matter: the only way is CSS, with 17 colour names such as `--aic-halo`.

## Who it is for

**First, the owner of a small website.** They run WordPress or Shopify, or pay someone who does. They know their colour when they see it. They do not know what CSS is, and should not have to.

**Second, the person who looks after that website.** They want code that is correct and short, and no meeting about it.

## What it has to do

- Start from what an owner has: a colour, or a logo.
- Show a real chat, and only the versions their visitors will meet.
- Say what is hard to see in plain words, show where, and fix it.
- End with the chat changed on their website. A block of code is not the end.

## What it leaves out

- Accounts and saved projects. The link holds the design.
- Anything AI Connect cannot theme. If the chat cannot use it, Livery does not offer it.
- Judging taste.

## Decisions

| Decision | Instead of | Why |
| --- | --- | --- |
| Three numbered steps | A panel of settings | A first visitor needs to know where to begin and when they are done. |
| Read the colour from a logo | Ask for a colour code | Everyone has their logo. Few know their code. |
| Ask if the website has a dark version | Always show light and dark | Most owners only need light. A dark chat on a light shop looks broken. |
| Plain, Soft, Tinted | A slider from 0 to 100% | Three things to compare are easier than a number to choose. The slider is under More control. |
| Steps for each platform | A Copy CSS button | "Copy CSS" ends where the owner's problem starts. |
| A message to forward | Assume they do it alone | Many owners have someone who does. |
| Keep the brand colour exact in light | Darken it until it passes | Changing someone's colour is not the tool's call. The text on it adapts. |
| A grey interface | A branded tool | A coloured surround changes how you read the colour you are judging. |
| Undo | Confirmation dialogs | Trying things should cost nothing. |
