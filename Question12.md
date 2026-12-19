## Github link
https://github.com/hcronley/IS-5770-Final-Project

# Final Question 12: Helmet

## What I chose
**Helmet**: https://npmjs.com
I chose helmet which helps security for Node/Express apps. It basically sets HTTP response headers to help with security. Its goal is to be quick and easy to integrate and low maintenance.

## Why I chose it
Having added security measures with a public site on Render, Google sign-in, session cookies, an open API ensures that the application has the ability to restrict risky behaviors which defends against several client-side and network attacks.

## Where I used it
- `app.js`: `app.use(helmet())` and `const helmet = require("helmet");`
- `views/Gear/show.ejs`: Removed the inline `onclick` handler on the print-tag button to work with Helmet's default CSP (`script-src-attr 'none'`), and loaded the external script
- `public/js/print-tag.js`: Added the click listener (`document.getElementById("print-tag").addEventListener("click", () => window.print())`) instead of relying on inline JavaScript
- `package.json`: `npm install helmet`

## A problem I ran into
After enabling Helmet, inline event handlers were blocked by its default Content Security Policy, so I moved the button logic into an external script. I placed the `public/js/print-tag.js` in `public/css/js/print-tag.js` preventing me from seeing the HTTP requests. Moving it fixed the issue.

## How I learned it
I read through the docs and had an AI explain some further functionality of the security features.
