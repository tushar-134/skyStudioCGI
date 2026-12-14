# Sky Studio CGI

Static Astro + TypeScript portfolio with a separate Vercel Node.js contact function. Portfolio pages are statically generated. Only `/api/contact` uses a server runtime. There is no database, login, CMS, or ecommerce.

## Local development

```sh
npm install
npm run dev
npm run check
npm test
npm run build
```

Copy `.env.example` to `.env` for local configuration. The contact function runs with Vercel's local development server (`npx vercel dev`) so `/api/contact` reaches the Node function; `astro dev` alone serves the static pages and cannot process SMTP. Do not use live SMTP credentials in tests. Set `SITE_URL` and `ALLOWED_ORIGIN` to the local origin when exercising the endpoint. The function requires an IP supplied by Vercel (`x-real-ip`) and persistent Upstash Redis REST credentials before sending.

## Deployment

1. Import the repository into Vercel and use the repository root as the project root.
2. Configure the environment variables below in Vercel project settings for the relevant environments.
3. Deploy the static Astro output and Node function together. Vercel automatically uses its Node.js runtime for `api/contact.ts`; `package.json` pins the Node.js major version to 22.x.
4. Set `SITE_URL` and `ALLOWED_ORIGIN` to the real production origin. No canonical host is invented when `SITE_URL` is blank.
5. The contact function requires a persistent Upstash Redis REST database for per-IP limits: configure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. It allows five requests per IP per hour. This is an external managed dependency; choose a plan knowingly and configure it before enabling enquiries.
6. Configure SMTP per the provider's TLS settings: commonly port 465 with `SMTP_SECURE=true`, or port 587 with `SMTP_SECURE=false` and enforced STARTTLS. Certificate checks remain enabled. `MAIL_FROM` must be authorized by the provider; `CONTACT_TO` is the fixed recipient. Visitor email is used only as Reply-To.

For a static-only host, deploy the Node function separately and set `ALLOWED_ORIGIN` to the website origin. Route `/api/contact` to that service or configure the form endpoint accordingly. SMTP credentials must remain on the server and must never be exposed in browser code or `PUBLIC_` variables.

## Environment values

See `.env.example`: `SITE_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `CONTACT_TO`, `ALLOWED_ORIGIN`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN`. Keep real credentials in private deployment settings; do not commit them or post them in chat. `.env.example` contains placeholders only.

## Images and owner review

The supplied JPEG renders are placed in the photography-led home, work and project-detail pages. Their source filenames, placement, dimensions, alt text and approval notes are recorded in `public/images/assets-manifest.md`. Embedded watermarks remain untouched. Project names are descriptive editorial collection labels, not confirmed official names. Confirm public-use rights and credits before launch. Do not hotlink Instagram files or bypass sign-in. The logo remains a text wordmark until an approved original is supplied.

Studio and project descriptions are editorial drafts based on the supplied brief and should be approved by the owner before launch. Review the privacy page against actual email-provider and enquiry-handling practices. Proposed categories “Exterior CGI” and “Interior CGI” reflect visible portfolio work and should be confirmed as offered services.

The homepage uses an editorial, photography-led layout built from the supplied render files. The work index holds the accompanying short films. Image reveals and link motion respect reduced-motion preferences.

## Homepage scroll scene

The homepage is a six-chapter scroll story: introduction, studio, services, selected work, films, and contact. A lazy-loaded Three.js stage crossfades the studio's supplied architectural renders as the camera and image plane shift with scroll. Lenis smooths desktop wheel scrolling, while GSAP ScrollTrigger animates the camera and chapter copy. The headings, project links, service list, and calls to action stay in semantic HTML. The scene and interface use the approved pink, charcoal, berry, coral, and wine palette defined in `src/styles/cinematic-scroll.css`.

The gallery uses the approved local project renders by default; no model download is required. To use a studio GLB instead, place it at `public/models/sky-studio-building.glb`, then change `data-load-model="false"` to `data-load-model="true"` on the `data-sky-scroll-scene` element in `src/components/ScrollScene.astro`. The model loader centers and scales the GLB to fit the scene. Change `data-model-src` there if you use a different filename. Render image sources, camera positions, and the five one-unit timeline beats are in `src/scripts/scroll-architecture.ts`.

On screens up to 760px, the WebGL scene is not downloaded; a supplied render sits behind the full chapter sequence with a restrained parallax. Reduced-motion users get the same still render without parallax or 3D. Renderer pixel ratio is capped at 2, the frame loop pauses when the story leaves view or the tab is hidden, and page teardown disposes its scene resources.

The work page includes three user-supplied CGI clips with local still posters. The exterior film attempts muted, inline, looping autoplay when scrolled into view and has a simple play/pause button without a timer or seek bar. Films do not autoplay when reduced motion is preferred. `Video-7446.mp4` and `Video-88535.mp4` were byte-identical, so the shared clip is presented once. The clips and posters are listed in `public/images/assets-manifest.md`; confirm rights and approval for public use before launch.

## Launch checklist

- [ ] Confirm rights and approval for public use of all supplied images and videos; review descriptive project labels and any supplied credits.
- [ ] Supply the original logo and decide whether to create an approved social cover image.
- [ ] Set the real domain in `SITE_URL` and `ALLOWED_ORIGIN`.
- [ ] Set the fixed `CONTACT_TO`, authorized `MAIL_FROM`, and private SMTP provider settings in Vercel.
- [ ] Configure persistent Upstash REST rate-limit storage and its URL/token.
- [ ] Obtain owner approval for editorial copy and privacy wording.
- [ ] Review production layouts at 360, 768 and 1440 px after approved images are added.
