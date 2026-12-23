# Livery

Fit [AI Connect](https://github.com/tensorpass/aiconnect)'s chat to your brand. Give it one colour. It works out the light and dark themes, shows them on AI Connect's own components, checks the contrast and gives you the CSS.

![Livery with a yellow brand, showing the chat's first visit in light and dark](docs/images/yellow-first-visit.jpg)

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

## Use the theme

Copy the CSS from the Code tab into a stylesheet loaded after `@tensorpass/aiconnect-react/styles.css`. Set `data-aic-theme` to `light`, `dark` or `auto` on your page.

The address bar holds the whole theme, so a copied link opens the same one.

## How it is laid out

| Folder | What it holds |
| --- | --- |
| `src/color` | OKLCH conversion and contrast |
| `src/theme` | Tokens, the rules that work them out, the checks and the export |
| `src/preview` | AI Connect's components at four moments, in five languages |
| `src/studio` | The interface |
| `docs` | The [brief](docs/brief.md) and the [case study](docs/case-study.md) |

## Limits

- Checked against AI Connect 0.1.26. A test fails if a newer version changes its default colours.
- The header, question bubble and error in the preview are rebuilt with AI Connect's class names, because the package does not export them.
- The Arabic, Hebrew, Chinese and French sample sentences have not been reviewed by native speakers.

Built with Claude Code. MIT licence.
