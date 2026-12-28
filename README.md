<div align="center">
  <img src="public/favicon.svg" alt="Portfolio icon" width="64" height="64" />

  <h1>Sarthak Chaddha — Portfolio</h1>

  <p>An interactive space for my work in AI, systems, and web experiences.</p>

  <p><a href="https://www.sarthakchaddha.cv/">Explore the live site</a> · <a href="https://github.com/nfactor-ez">GitHub</a> · <a href="https://www.linkedin.com/in/sarthak-chaddha-8953b5289/">LinkedIn</a></p>
</div>

## About

I'm a Computer & Communication Engineering student at MIT Manipal. This portfolio brings together selected projects, internship experience, and E-Cell leadership in a site built to be explored.

The centerpiece is an interactive 3D sculpture. It changes form on click or touch, reacts to cursor movement, and opens into a scroll-driven dive through the rest of the site.

## What's inside

- **Interactive 3D hero:** liquid loops, drifting connectors, color changes, and cursor-driven motion.
- **Dive experience:** a layered, scrollable scene with paths to work, experience, and contact.
- **Selected work:** four projects with custom artwork and links to their source.
- **Experience:** internships, E-Cell technical leadership, and a viewable résumé.
- **Responsive layout:** built for desktop and smaller screens, with reduced-motion support.

## Selected projects

| Project | Focus |
| --- | --- |
| [SentinelMesh](https://github.com/nfactor-ez/sentinelmesh) | An adversarial AI safety prototype that inspects prompts before they reach a model. |
| [MiniC](https://github.com/nfactor-ez/LLVM-Based-Compiler) | A small C-style language with LLVM IR, optimization, JIT execution, and native output. |
| [BriefReady](https://github.com/nfactor-ez/briefready) | Turns rough client requests into editable briefs with questions and deliverables. |
| [CNN × CUDA](https://github.com/nfactor-ez/rugved_taskphase_sarthak/tree/main/final_taskphase) | Image classification and GPU-accelerated neural-network experiments. |

## Built with

React · Vite · Three.js · GSAP · Lenis · Motion · React Bits

The 3D scene loads separately from the main page, and the portrait loads when needed. The sculpture uses merged geometry to reduce draw calls.

## Run locally

Use Node.js 20.19+ or 22.12+.

```bash
npm ci
npm run dev
```

Vite prints the local URL. To check the production build:

```bash
npm run build
npm run preview
```

## Deployment

The live site is deployed on Vercel from the `main` branch. For a new Vercel deployment, import this repository and use:

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |

The repository also includes `amplify.yml` for AWS Amplify builds.

## Project structure

```text
src/App.jsx                         Page content and scroll interactions
src/components/HeroSculpture.jsx    Interactive Three.js scene
src/components/ProjectVisual.jsx    Artwork for the project cards
src/AppLusion.css                   Layout and responsive styles
public/                             Favicon, portrait, and résumé PDF
```

React Bits components are kept in `src/components/reactbits/`; their license is included in [REACT-BITS-LICENSE.md](REACT-BITS-LICENSE.md).
