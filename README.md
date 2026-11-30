# Sun Global Advisory Services Website

Website developed for **Sun Global Advisory Services**, a South African financial advisory business.

**Live website:** https://www.sunglobal.africa/

## About the project

This is a production website built from scratch using HTML, CSS, JavaScript and PHP.

The project started as a website build for a financial advisory business and includes multiple service pages, responsive layouts, contact forms, technical SEO, clean URLs and a CRM integration for handling consultation enquiries.

The site is hosted on cPanel and uses Apache for URL rewriting and other server configuration.

## Technologies

* HTML5
* CSS3
* JavaScript
* PHP
* Apache / `.htaccess`
* HubSpot API
* Git / GitHub

## Main features

* Responsive multi-page website
* Mobile navigation
* Hero slider
* Solutions section with individual service pages
* Consultation/contact form
* Server-side form validation
* HubSpot contact integration
* Honeypot spam protection
* Clean URLs
* Custom 404 page
* HTTPS redirect
* Basic security headers
* XML sitemap and robots.txt
* Canonical and Open Graph metadata
* Structured data
* Accessibility considerations
* Browser caching and compression

## Form integration

The consultation form is submitted through JavaScript to a PHP endpoint.

```text
Website form
     ↓
JavaScript
     ↓
PHP
     ↓
HubSpot API
```

The HubSpot integration is handled on the server so that the API credentials are not exposed to the browser.

## Project structure

```text
/
├── api/
│   └── submit-form.php
├── assets/
│   └── css/
│       ├── styles.css
│       ├── pages.css
│       └── mobile.css
├── solutions/
│   ├── protection.html
│   ├── investments.html
│   ├── structured-investments.html
│   └── retirement.html
├── index.html
├── about.html
├── solutions.html
├── claims.html
├── how-it-works.html
├── contact.html
├── 404.html
├── script.js
├── .htaccess
├── robots.txt
└── sitemap.xml
```

## Security

The project keeps API credentials and other sensitive configuration outside the public website and excludes environment files from version control.

The form also performs server-side validation rather than relying only on browser validation.

No production credentials, passwords or private configuration are included in this repository.

## Notes

The clean URLs used by the live site rely on Apache rewrite rules in `.htaccess`. The HTML files remain in the repository as the underlying pages.

This repository contains the website implementation for a real client project. Client credentials and private hosting configuration have been excluded.

## License

This is a client project. The source code is published here for professional and portfolio purposes. Branding, content, imagery and other client-owned material remain the property of their respective owners.
