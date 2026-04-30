# Market Transparency Index

A static Georgian retail price transparency dashboard built with plain HTML, CSS, and JavaScript.

## What is included

- `index.html` — main dashboard page
- `style.css` — dark-themed UI styling
- `app.js` — product data, filtering, leaderboard, and JSON export

## Deployment options

### Netlify
1. Open https://app.netlify.com/
2. Create a new site from Git, or drag and drop this project folder into Netlify.
3. Choose the project root as the publish directory.
4. Your site will deploy immediately.

### GitHub Pages
1. Create a new GitHub repository.
2. Push this project folder to the repository.
3. In repository Settings → Pages, select the branch and folder `/ (root)`.
4. GitHub Pages will publish the static site at `https://<username>.github.io/<repo-name>/`.

### Vercel
1. Open https://vercel.com/
2. Import the repository or drag and drop the folder.
3. Vercel will detect a static site and publish it automatically.

## Notes

- This project is static and does not require a build step.
- If you want only the deployed site, you can use the root files: `index.html`, `style.css`, `app.js`.
- `package.json`, `tailwind.config.js`, `vite.config.js`, and `src/` are leftover files from an earlier React setup and can be kept or removed.

## Optional git setup

```bash
cd /path/to/proj1
git init
git add .
git commit -m "Initial deploy"
```

## GitHub integration

1. Install Git on your Windows machine:
   - Download from https://git-scm.com/downloads
   - Follow the installer and use default settings.
2. Create a new repository on GitHub.
3. In your project folder, add the remote and push:

```bash
git remote add origin https://github.com/<username>/<repo>.git
git branch -M main
git push -u origin main
```

4. In GitHub, copy the repository URL and go to Netlify.
5. In Netlify, choose `Add new site` → `Import from Git` → GitHub.
6. Select your repo and set the publish directory to `.`.
7. Deploy.

After that, every time you change files locally and run:

```bash
git add .
git commit -m "Update dashboard"
git push
```

the Netlify site will deploy automatically.
