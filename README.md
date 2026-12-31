# Ahnaf Hossain, portfolio (version 2)

A black-and-white portfolio built with plain HTML, CSS and JavaScript. There is no build step and no dependencies. Open `index.html` through any static server, or publish the folder with GitHub Pages or Vercel.

Live address (GitHub Pages): `https://ahnaf-hossain2.github.io/portfolio-v2/`

## What is on the page

- A hero with a portrait drawn from code characters. The characters decode into the face on load and light up near the mouse. A button switches to the real photo.
- A strip of languages that can be paused.
- About, services, three featured projects, skills, journey, resume and contact sections.
- A TaskFlow simulation you can use in the browser.
- A small terminal (`help`, `projects`, `skills`, `contact`, `theme light`).
- Dark theme by default, with a light theme toggle.

## Folder map

```
index.html            the page
404.html              page shown for unknown addresses
assets/css/           tokens (colours, fonts), base, sections, simulator
assets/js/            one small module per feature, started by main.js
assets/js/portrait-data.js   brightness grid for the portrait (generated)
assets/img/           photo, share image, project screenshots
assets/fonts/         Archivo variable font (SIL Open Font License)
resume/               put the resume PDF here
tools/make-portrait.py       rebuilds portrait-data.js from a photo
```

## Things still to add

| What | Where to put it | Then |
| --- | --- | --- |
| TaskFlow screenshot | `assets/img/projects/taskflow.webp` | replace the placeholder block in `index.html` (the comment beside it has the code) |
| Food Safety screenshot | `assets/img/projects/food-safety.webp` | same |
| GYM Member Management screenshot | `assets/img/projects/gym-members.webp` | same |
| Resume PDF | `resume/Ahnaf-Hossain-Resume.pdf` | replace the "Resume PDF coming soon" button (comment beside it) |

## Changing the portrait

```
pip install pillow numpy
python3 tools/make-portrait.py path/to/photo.png > assets/js/portrait-data.js
```

Also save a resized copy of the photo as `assets/img/ahnaf-640.webp`. It is shown without JavaScript and by the "Show photo" button.

## Search engines

`index.html` has `<meta name="robots" content="noindex">` so this version does not compete with the first site in search results. Delete that line when you want this version listed.

## Publishing

- **GitHub Pages:** Settings, Pages, deploy from branch `main`, folder `/ (root)`.
- **Vercel:** import the repository, leave the framework as "Other", leave the build command empty.

The canonical link, share image and structured data in `index.html` use `https://ahnaf-hossain2.github.io/portfolio-v2/`. If the site moves to another address, search for that text and replace it.

## Credits

Archivo by Omnibus-Type, SIL Open Font License 1.1 (`assets/fonts/OFL.txt`).
