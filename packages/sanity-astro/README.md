# The Official Sanity integration for Astro

Always a desirable entry point for website content based on Sanity, Astro has extended to become suitable for much more. It's now being used by Sanity for its documentation site, as one example. 

This integration, @sanity/astro, provides improvements to match, alongside full latest Studio 7 capability.

it's a fully drop-in replacement, including reliability when typing in visual editing, fully synchronized perspectives between Studio and visual editing displays, assured unpublished content safety, and close attention embedded for edge-deployed site needs. 

There's even a framework for new experimental protocols as they may arrive, along with various helpful inclusions such as transparency whether building from a Windows or Unix/Linux-basis environment.

## Upgrading a current Sanity Astro website

This should be very straightforward, and gets you most of the advantages before those of Studio 7.

1. install or add via the manager you are using, @sanity/astro@latest.
2. if needed, adjust a few package.json items in your app, according to [Website App Dependency Details](#website-app-dependancy-details) just below.

## Getting Started the Easy Way

A best introduction can be through a full-featured example.

`apps/example-latest-visual-edit` is that, and will let you operate a complete visual editing backed website, using @sanity/astro's built-in Studio function.

### Bringing up the example

1. Use git to clone [Official Sanity Astro](https://github.com/sanity-io/sanity-astro).
2. from the root, run `pnpm install`.
3. from packages/sanity-astro, run `pnpm build`.
4. cd to `apps/example-latest-visual-edit`, and copy the `.env.example` to `.env.development`
5. go to [Sanity Management](https://sanity.io/manageemt), sign in, and create a fresh project, adding a Viewer token whose long value you copy immediately, and paste in for the `SANITY_API_READ_TOKEN`in your fresh .env.development'
5. Use `pnpm run dev`, thn open the http://localhost:4125 link offered, and see the site listing page come up.
6. It won't yet have content, so go to https://localhost:4325/admin to open the Studio, log in, and take it's link back to management to add CORS permission, being sure Credentials Allowed is checked.

### Operating the Example Site

You've prepared everything, so:

1. Back in the Studio, you are ready to simply add a post and some content.
2. Once you have a post, switch tabs back to the website, refresh the listing, and click to open your page. 
3. Blue outlines with `Open in Studio` tags will appear where you hover, and clicking the tag will pop you right into Studio on a fresh tab, showing and ready for Visual Editing that page.

## A production deployment that works.

You've just seen the advantage of having a website that a content editor can peruse, and just click, to work on any item they favorimmediately. 

But what's an optimum way to organize this along with a website viewed by the world?

With this @sanity/astro version, we can avoid the complexity other platforms involve, and gain a professional architecture.

## Two sites in one

- We'll use just one source code and github repo, with only an environmental or two to tune.
- This can be done very readily on a droplet server, while a serverless deploy as with Vercel or Netlify makes it straightforward indeed.
- A sensible arrangement is to have a domain for the public website, and a subdomain offering the click-to-edit website with its automatically embeded Sanity Studio, just like the demo you operated in dev just above.
  
### Configuring for dual website solution

You only need to provide differing environmental variable values. Typically PUBLIC_SANITY_VISUAL_EDITING_ENABLED and PUBLIC_SANITY_PREVIEW_SSR will be 'true' for the content editor url, and 'false' for the public site.

### Is unpublished content going to be safe?

Yes. The mechanisms in this updated @sanity/astro use Sanity's Content Lake security codes to assure only requests from a Studio-embedded browser can access other than published content.

Be sure to notice that this safety, and the considerable convenience of automatic perspective matching between Studio and visual editing app pages, depends on using the data fetch method in `utils/sanity.ts` for all Sanity Data Lake content, rather than direct calls on the client.

### How should I arrange public updates when pages are published?

For all but very large sites with extreme page changes to view availability (a huge inventory catalog with dynamic items availability or pricing?), running a static public site will work fine, and this will be without interruptions.
An Astro static site asked to rebuild will continue to show its current pages until the build finishes. Until page count gets high, this invisble delay is sensible to purpose.
Updates themselves can be manual - a rebuild called from a terminal at the end of publishing day, for example.
If you want to automate, a Sanity webhook can be aimed at a serverless site very easily, as shown in Sanity and Astro documentation. Be sure to use the recommended shared secret, so that you're protected against attacks on an unprotected api.

 ## And that's it...for today

Perhaps it's evident that Sanity and Astro of today can look pretty inviting, for many websites.

### Need more detail?

Of course there can be details, for special cases, and if you just want to understand more deeply.

You'll find the usual Sanity depth documentation for this in the companion RUNBOOK.md file, when that's useful.

### For futures...and confidence today

One thing you can find in the RunBook is some brief discussion about future possibilities.

Another is one more confidence point, that the newly enhanced strategy that improves your typing experience can be reverted if needed with an environmental. 

Or that for any strategy, you can actually swap in the old method entirely, just updated so it can be coded with the fresh Sanity Studio 7.

Again, you'll find this RunBook with all the details in RUNBOOK.md, right next to this traditional README.md.

### Completing for the now

What follows in the last section below, are the few details you need right now, to engage today's @sanity/astro with generations of Sanity Studio.

They've been linked in the install notes already, but this is another mention to be sure you find them.

## Website App Dependency Details

You'll want to be sure your app has ths content in a /src/env.d.ts file, like our `example-latest-visual-edit` we've been examining:
```dts                               
/// <reference types="astro/client" />
/// <reference types="@sanity/astro/module" />
```
Then there are a few detail dependencies to set in your app's package.json, according to the Studio version you're using.

### When using with latest Studio 7

This is the default as already provided in the `example-latest-visual-edit` app discussed above. If you are updating or constructing your own, assure these are provided for your app:

Install `sanity@^7.0.0`, `react@^19.3.1`, `react-dom@^19.3.1`, and `styled-components@^6.7.0` on Node.js 22.21 or later, per the [Sanity Studio v7 release notes](https://www.sanity.io/docs/help/upgrade-packages#ef2714c9f3b7)

### When using with earlier Studios 5 or 6

If you prefer fot the time being to stay on the Studio version you had before, your current package.json ought in most cases to work, with baseline versions appropriate shown further down also in the table [Sanity Studio v7 release notes](https://www.sanity.io/docs/help/upgrade-packages#ef2714c9f3b7)



