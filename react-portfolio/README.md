# Kankipati Navya Sri — React Portfolio

## Run locally

```powershell
cd react-portfolio
npm install
npm run dev
```

Create a production build with `npm run build`.

## Project structure

```text
src/
  assets/
  components/
    About.jsx
    Contact.jsx
    Contact.module.css
    Education.jsx
    Footer.jsx
    Footer.module.css
    Hero.jsx
    Hero.module.css
    Navbar.jsx
    Navbar.module.css
    ProjectCard.jsx
    ProjectCard.module.css
    Projects.jsx
    Section.module.css
    Skills.jsx
  data/
    portfolioData.js
  hooks/
    useTypingEffect.js
  App.jsx
  index.css
  main.jsx
public/
  favicon.svg
```

Component styling uses CSS Modules.

Put local images in `src/assets/`. Put the resume at `public/assets/resume.pdf`, then update `resumeUrl` in `src/data/portfolioData.js`.

## EmailJS

Create an EmailJS service and template, set the recipient email, and use these template variables: `{{from_name}}`, `{{reply_to}}`, and `{{message}}`. Copy the service ID, template ID, and public key into `emailJsConfig` in `src/data/portfolioData.js`. Restrict allowed origins in the EmailJS dashboard; never put a private key in frontend code.
