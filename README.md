# Personal Website for GitHub Pages

This folder contains a static personal website that is ready to publish with GitHub Pages.

## Files

- `index.html`: page structure and content
- `styles.css`: visual design and responsive layout
- `script.js`: mobile navigation and the animated signal traces in the hero
- `assets/Yuhong_Zhang_CV.pdf`: CV linked from the site
- `.nojekyll`: tells GitHub Pages to serve the site as plain static files

## How to publish on GitHub Pages

1. Create a GitHub repository.
2. If you want the site at `https://yourusername.github.io`, name the repo `yourusername.github.io`.
3. Upload the contents of this `personal-site` folder to the root of that repository.
4. Push the repository to GitHub.
5. In GitHub, open `Settings` -> `Pages`.
6. Under `Build and deployment`, set the source to `Deploy from a branch`.
7. Choose the `main` branch and the `/ (root)` folder.
8. Save, then wait a minute or two for the site to go live.

## Easy customizations

- Update the headline and about text in `index.html`.
- Add your GitHub or LinkedIn links in the contact section.
- Replace `assets/Yuhong_Zhang_CV.pdf` anytime with a newer CV version while keeping the same filename.
- If you later want a custom domain, add a `CNAME` file in this folder before deploying.
