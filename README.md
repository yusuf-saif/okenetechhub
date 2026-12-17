# Okene Tech Hub Premium Website

This package contains a complete multi-page frontend website for Okene Tech Hub.

## Included
- Home page
- About page
- Programs page
- Events page
- Stories page
- Contact page
- Shared CSS and JS assets

## Stack
- HTML5
- CSS3
- Vanilla JavaScript
- GSAP 3.12.5 + ScrollTrigger (cdnjs) and Lenis 1.1.13 (jsDelivr) for scroll animation and smooth scrolling, loaded in `assets/js/motion.js`. If they fail to load, or the visitor prefers reduced motion, `main.js` falls back to simple fade-in reveals.
- Google Fonts (Poppins + Inter)

## Accessibility notes
- Semantic landmarks and headings
- Skip link
- Visible focus states
- Reduced motion support via `prefers-reduced-motion`
- Keyboard-friendly navigation
- High-contrast palette
- Form labels and clear input states

## Notes
- The contact form is frontend-only and should be connected to a backend or form service (e.g. Formspree or Netlify Forms).
- Partner logos, real testimonials, phone number, and event dates are placeholders and should be updated with verified content.

## Local preview
Open `index.html` directly in a browser, or serve the folder with any static server.

## SEO
- Canonical URLs, Open Graph and Twitter tags on every page assume the domain `https://okenetechhub.org`. Update them, `sitemap.xml`, `robots.txt` and the JSON-LD in `index.html` if the domain differs.
- Favicons and the social preview image live in `assets/img/`, generated from `assets/logo.jpg`.
