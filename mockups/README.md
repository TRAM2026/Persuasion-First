# Sample audit mockups

Source templates for the two "sample audit" images shown on the homepage
(`/#audit`) and the `/audit/` landing page.

| Output | Size | Built from |
| --- | --- | --- |
| `../img/sample-website-page.jpg` | 1632 x 2112 | `page_center.html` (mobile shows this) |
| `../img/audit-preview.jpg` | 2400 x 1800 | all three pages fanned (desktop shows this) |

The three pages:

- `page_center.html` - "What a prospect sees on a phone" (the marked-up phone).
  Uses `../img/dental-reception.jpg` as the phone's hero photo.
- `page_left.html` - "Your first fix" (the before/after rewrite).
- `page_right.html` - "Where ChatGPT skips your prospects".

## Rebuild

```
cd mockups
bash build.sh
```

This renders each page with Playwright at its exact pixel size, then uses
ImageMagick to compose the fan. Edit the HTML, rerun, and the two JPGs in
`../img/` are overwritten. Keep the pixel sizes the same so the `<picture>`
markup and CSS aspect ratios on the pages still line up.

To change the copy, edit the text in the HTML files (fonts: Fraunces,
Source Sans 3, and Caveat for the handwritten notes). The red circles and
arrows on the center page are the `<svg class="overlay">` coordinates near
the bottom of `page_center.html`.
