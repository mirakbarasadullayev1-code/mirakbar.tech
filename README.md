# mirakbar.tech

Personal website for **Mirakbar Asadullayev** — Computer Science & Technology undergraduate at Harbin Institute of Technology, Shenzhen (HITSZ, Class of 2026).

## Structure

- `/` — Main portfolio (Who I am, HITSZ CS26 & CS Ground Zero learning architecture, live 2×2 Linear Transformation playground, research interests, notes & contact)
- `/labs/` — Interactive STEM Workbench hosting 6 standalone browser laboratories (`Matrix Laboratory`, `Vector & Matrix Visualizer`, `Matrix & Linear Systems Workbench`, `Calculus & Riemann Laboratory`, `Precalculus & Function Studio`, `Physics Mechanics Sandbox`)
- `/notes/` — Study journal & technical write-ups
- `CNAME` — Custom domain binding for `mirakbar.tech`

## Deploying to GitHub Pages + `namify.get.tech`

1. Update `githubUsername` in `assets/js/site-config.js` if desired.
2. Create a public GitHub repository (e.g. `mirakbar.tech` or `<username>.github.io`) and push this folder:
   ```bash
   git remote add origin https://github.com/<USERNAME>/<REPO>.git
   git push -u origin main
   ```
3. In GitHub **Settings → Pages**:
   - **Source:** Deploy from a branch (`main` / `(root)`)
   - **Custom domain:** `mirakbar.tech`
   - Enable **Enforce HTTPS** once DNS propagates.
4. In `namify.get.tech/dashboard/manage-domain`, add the DNS records for GitHub Pages:
   - **4 `A` records** for `@` pointing to:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - **1 `CNAME` record** for `www` pointing to `<USERNAME>.github.io`
