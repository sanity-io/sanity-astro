# The Official Sanity integration for Astro

Always a desirable entry point for website content based on Sanity, Astro has extended to become suitable for much more. It's now being used by Sanity for its documentation site, as one example. 

This integration, @sanity/astro, provides improvements to match, alongside full latest Studio 7 capability.

it's a fully drop-in replacement, including reliability when typing in visual editing, fully synchronized perspectives between Studio and visual editing displays, and close attention to edge-deployed site possibilitis. 

There's even a framework for new experimental protocols as they may arrive, along with various inclusions such as transparency when building from a Windows environment.

## Upgrading a current Sanity Astro website

This should be very straightforward, and gets you most of the advantages before Studio 7.

1. install latest via the manager you are using, add or install @sanity/astro@latest.
2. if needed, adjust a few package.json items in your app, according to [Website App Dependency Details](#website-app-dependancy-details) just below.

## Getting Started the Easy Way

A best introduction can be through a full-featured example.

`apps/example-latest-visual-edit` will let you operate a complete visual editing backed website, using @sanity/astro's the built-in Studio function.

### Bringing up the example

1. Use git to clone [Official Sanity Astro](https://github.com/sanity-io/sanity-astro).
2. from the root, run `pnpm install`.
3. from packages/sanity-astro, run `pnpm build`.
4. cd to `apps/example-latest-visual-edit` and `pnpm run dev`, and copy the `.env.example` to `.env.development`.
5. go to [Sanity Management](https://sanity.io/manageemt), sign in, and create a fresh project, adding a Viewer token whose long value you copy immediately, and paste in for the `SANITY_API_READ_TOKEN`in your fresh .env.development
5. Open the http://localhost:4125 link probably offered, and see the site listing page come up.
6. It won't yet have sontent, so go to https://localhost:4325/admin to open the Studio, logging in, and take it's link back to management to add CORS permission with Credentials Allowd.

### Operating the Esample Site

You've prepared everything, so:

1. Back in the Studio, you are ready to simply add a post.
2. Once you have a post, switch tabs back to the website, and open your page. 
3. Blue outlines with `Open in Studio` tags will appear where you hover, and clicking a tage will pop you right into Visual Editing, showing that page.

## A production deployment that works.

You've just seen the advantage of having a website that a content editor can peruse, and just click, to work on any item they favor, Studio in visual edit on the page and item automatically. 

But what's an optimum way to organize this along with a website viewed by the world?

We can avoid the complexity other platforms involve, and which Astro doesn't accommodate, and gain a professional architecture.

## Two sites in one

- We'll use just one source code and github repo, with only an environmental or two to tune.
- This can be done very readily on a droplet server, while a serverless deploy as with Vercel or Netlify makes it straightforward indeed.
- A sensible arrangement is to have a domain for the public website, and a subdomain offering the click-to-edit website and the Studio.
- a simple Basic auth password added at deployment will keep content work site fully secure, though its fallback to published is also present.


## Website App Dependency Details

There are a few detail dependencies which for Astro will be in your app package.json, and need to be matched to Studio versions.

### When using with latest Studio 7

This is the default as already provided in the example app discussed above. If you are updating or constructing your own, assure these are provided:

Install `sanity@^7.0.0`, `react@^19.3.1`, `react-dom@^19.3.1`, and `styled-components@^6.7.0` on Node.js 22.21 or later, per the [Sanity Studio v7 release notes](https://www.sanity.io/docs/help/upgrade-packages#ef2714c9f3b7)

### When using with earlier Studios 5 or 6

If you prefer fot the time being to stay on the Studio version you had before, your current package.json ought in most cases to work, with baseline versions appropriate further down also in the table [Sanity Studio v7 release notes](https://www.sanity.io/docs/help/upgrade-packages#ef2714c9f3b7)



