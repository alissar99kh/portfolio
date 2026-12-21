# Alissar Alkhous · Portfolio

Live at **https://alissar99kh.github.io/portfolio/**. Personal portfolio built with **React + TypeScript + Vite**, styled with **Tailwind CSS**, animated with **Framer Motion** and smooth-scrolled with **Lenis**.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Edit the content

All text (skills, career, numbers, the Node.js program) lives in `src/data.ts`. The portrait is `public/alissar.webp`.

## Publish on GitHub Pages

1. Create a **public** repository named `<your-username>.github.io` (the site then lives at `https://<your-username>.github.io`). Any other repo name also works and is served at `https://<your-username>.github.io/<repo-name>/`.
2. Push this folder to the `main` branch.
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Every push to `main` runs `.github/workflows/deploy.yml`, which builds and deploys the site automatically.
