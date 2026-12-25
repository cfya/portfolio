# amanpahwaofficial.in

The portfolio of Aman Pahwa, product designer. One line becomes a record: five projects on side A, sleeve notes, and a crate of twelve records.

It is a plain website with no build step. GitHub Pages serves the `main` branch as it is, so a change is live a minute or two after it is pushed.

- `index.html` holds the whole page: text, styles and script
- `img/` and `fonts/` hold the pictures and the two typefaces
- `og.jpg` is the picture shown when the link is shared
- `404.html` is the "page not found" page
- `CNAME` tells GitHub which domain to use, so leave it in place

## Adding an album cover

Put a square picture in `img/` (1000 px, `.webp` or `.jpg`) and name it on the record's line in `index.html`:

```html
<li data-cover="img/damn.webp" data-c="#c93327" data-p="#e4e1da"><b>DAMN.</b>…
```
