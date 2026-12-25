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

## Visitor numbers

Visits are counted with [GoatCounter](https://www.goatcounter.com), without cookies. The numbers are at https://amanpahwa.goatcounter.com:

- Visits: https://amanpahwa.goatcounter.com/?filter=is:pageview
- What people did: https://amanpahwa.goatcounter.com/?filter=is:event

`stats.js` holds GoatCounter's own script (ISC license) and, below it, the part written for this site. It counts each of these once per visit:

| Name starts with | Means |
| --- | --- |
| `reached-` | stayed at least two seconds in Work, About, Records or Hello |
| `opened-` / `finished-` | opened a case / scrolled it to the end |
| `more-` | followed a link inside a case |
| `used-` | played with the mic, cable, light switch, table or key |
| `record-` / `listened-` | took a record out / went to hear it |
| `contact-` | clicked or copied the email address, LinkedIn, Behance, X or the older site |
| `sound-on`, `plain-version` | turned the sound on, chose the plain version |
| `stayed-` | time with the page in view and in use |
| `flipped-records`, `rewound` | flipped through the crate, rewound the tape |
| `speed-` | how quickly the page appeared |
| `error-` | something on the page broke |

To leave your own visits out, open https://amanpahwaofficial.in/#toggle-goatcounter once in each browser you use. Open it again to undo that.

To learn where a visit came from, add a name to the links you hand out, for example `https://amanpahwaofficial.in/?utm_campaign=resume`. It appears under Campaigns.

Heatmaps and recordings come from [Microsoft Clarity](https://clarity.microsoft.com/projects/view/zyokpqc6zz/dashboard), with cookies switched off in its settings. `stats.js` loads it after the page. `privacy.html` tells visitors about both and lets them opt out, so update it if this changes. Google searches are in [Search Console](https://search.google.com/search-console?resource_id=sc-domain:amanpahwaofficial.in); keep the `google-site-verification` record in the domain's DNS.
