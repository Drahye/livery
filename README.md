# Livery

Make the AI chat on your website look like yours. For sites that use [AI Connect](https://github.com/tensorpass/aiconnect). No code needed.

**[Open Livery](https://drahye.github.io/livery/)** · [Read the case study](docs/case-study.md)

1. Pick your colour, or take it from your logo.
2. Choose a style and watch a real chat change, on a computer or on phones.
3. Copy the design and follow the steps for your kind of website, or send it to whoever looks after it.

A line at the top always says what to do next. Your design is kept in your browser, so you can stop and come back.

![Livery, with three steps around a live chat](docs/images/after.jpg)

This is an independent project. It is not made or endorsed by TensorPass.

## Run it

Needs Node.js 22.18 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:4710.

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests, with Node's own runner |
| `npm run lint` | ESLint |
| `npm run build` | Type check and production build in `dist` |

## For developers

Choose "I write the code" in step 3 for a stylesheet to load after `@tensorpass/aiconnect-react/styles.css`, or for design tokens as JSON. Set `data-aic-theme` to `light`, `dark` or `auto` on your page.

The address bar holds the whole design, so a copied link opens the same one.

## How it is laid out

| Folder | What it holds |
| --- | --- |
| `src/color` | OKLCH conversion, contrast, colours from a logo |
| `src/theme` | Tokens, the rules that work them out, the checks and the export |
| `src/preview` | AI Connect's components at four moments, in five languages |
| `src/phone.tsx` | The page inside each phone of the preview, which AI Connect takes for a real one |
| `src/studio` | The interface |
| `docs` | The [brief](docs/brief.md), [first](docs/audit.md) and [second audit](docs/audit-2.md), [case study](docs/case-study.md) and [user test plan](docs/user-test.md) |

## Limits

- Checked against AI Connect 0.1.26. A test fails if a newer version changes its default colours.
- The steps for WordPress, Shopify and other builders come from documentation and guides. They have not been walked through in a live admin.
- The header, question bubble and error in the preview are rebuilt with AI Connect's class names, because the package does not export them.
- The phone view runs in your own browser at a phone's size. It has not been compared with a real iPhone or Android phone.
- The Arabic, Hebrew, Chinese and French sample sentences have not been reviewed by native speakers.

Built with Claude Code. MIT licence.
