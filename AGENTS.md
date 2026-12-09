# Repository guide

- This is a static Astro site for the GitHub Pages user site at `https://sidshrivastav.github.io/`. Keep the deployment at the site root and keep routes buildable without a server adapter.
- Use npm and keep `package-lock.json` in sync with dependency changes. Run `npm ci` to install dependencies, `npx astro dev` to work locally, and `npm run build` to verify changes.
- Routes live in `src/pages/` and share the layout in `src/layouts/Site.astro`. Use trailing slashes on internal page links.
- Add posts to `src/content/posts/` using a URL-friendly Markdown filename. Include `title`, `date` (YYYY-MM-DD), `tags`, and `excerpt` in the frontmatter. The filename determines the post URL, and tags group posts. Keep older posts in their original folders to preserve their URLs.
- The Pages workflow builds and deploys on pushes to `main` and supports manual runs. Set the repository's Pages source to GitHub Actions for the first deployment.
