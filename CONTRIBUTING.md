# Contributing

Thanks for your interest in contributing!

## Adding a New Tool

1. Create a new directory under `mini-apps/` with your tool's slug name
2. Add `Client.tsx` (the main React component) and `page.tsx` (the Next.js page wrapper)
3. All processing should happen client-side -- no backend calls
4. Add your tool to the table in `README.md`

## Guidelines

- Keep tools self-contained and focused on one task
- No external API calls -- everything runs in the browser
- No tracking, analytics, or data collection
- Follow existing code patterns for consistency

## Running Locally

These tools are part of a Next.js app. To run locally:

```bash
npm install
npm run dev
```

Then visit `http://localhost:3000/mini-apps/[tool-name]`.

## License

MIT -- see [LICENSE](LICENSE).
