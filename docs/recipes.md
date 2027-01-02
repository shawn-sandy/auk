# Recipes

Seven parts of an ordinary website, each built from auk components and plain HTML.
They are examples to copy, not skills: nothing here triggers on its own, so point your
agent at this page when you want one. None is part of the
[stability contract](component-spec.md#10-stability-contract).

Each recipe has an HTML sample and its CSS. Class names without `auk-` are yours to
rename. Where a sample uses an auk class, build that component first with its skill:
`ui-button` for the header's menu button and `ui-box` for the post list. The samples
set almost no colors, so they follow the page around them, light or dark.

All of them work with JavaScript off. Only the video has a script, and without it the
video is a link. `tests/e2e/recipes.spec.ts` reads the samples from this page and
checks each one in a browser with JavaScript on and off.

## On this page

A list of links to the headings of a long article. Every link points at the `id` of a
heading, and the browser does the rest. `scroll-margin` leaves space above a heading
after the jump; raise it when the site has a fixed header.

```html
<nav class="on-this-page" aria-labelledby="on-this-page-title">
  <h2 id="on-this-page-title">On this page</h2>
  <ul>
    <li><a href="#prepare">Prepare the ground</a></li>
    <li><a href="#plant">Plant the hedge</a></li>
    <li><a href="#water">Water it in</a></li>
  </ul>
</nav>

<article>
  <h2 id="prepare">Prepare the ground</h2>
  <p>Clear a strip a metre wide and dig it over.</p>
  <h2 id="plant">Plant the hedge</h2>
  <p>Set the plants a hand's length apart.</p>
  <h2 id="water">Water it in</h2>
  <p>Water every week for the first summer.</p>
</article>
```

```css
.on-this-page {
  padding-inline-start: 1rem;
  border-inline-start: 2px solid currentColor;
}

.on-this-page h2 {
  margin: 0;
  font-size: 1rem;
}

.on-this-page ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.on-this-page a {
  display: inline-block;
  padding-block: 0.25rem;
}

article [id] {
  scroll-margin-block-start: 1rem;
}
```

## Tags

A list of links to everything filed under each tag. `role="list"` looks redundant and
is not: Safari stops announcing a list once its markers are removed, unless it sits in
a `nav` or says so itself.

```html
<ul class="tags" role="list" aria-label="Tags">
  <li><a href="/tags/hedges/">Hedges</a></li>
  <li><a href="/tags/winter-jobs/">Winter jobs</a></li>
  <li><a href="/tags/wildlife/">Wildlife</a></li>
</ul>
```

```css
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tags a {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border: 1px solid currentColor;
  border-radius: 999px;
  color: inherit;
}
```

## Site header with a menu

One list of links. On a wide screen it sits in the header; on a narrow one it opens
from a Menu button. The button is `ui-button`, and the native `popover` attribute does
the opening, the closing with Escape or a click outside, and the focus return, with no
script. Put `aria-current="page"` on the link to the page being shown.

The skip link needs the page's main content to have `id="main"`. A theme button from
`ui-theme-toggle` fits beside the Menu button.

```html
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <a class="site-name" href="/">Northwind Gardens</a>
  <button class="auk-button site-menu-button" type="button" data-variant="secondary"
          popovertarget="site-menu">Menu</button>
  <nav class="site-menu" id="site-menu" aria-label="Main" popover>
    <ul>
      <li><a href="/guides/" aria-current="page">Guides</a></li>
      <li><a href="/shop/">Shop</a></li>
      <li><a href="/about/">About</a></li>
    </ul>
  </nav>
</header>
```

```css
.skip-link {
  position: absolute;
  inset-block-start: 0.5rem;
  inset-inline-start: 0.5rem;
  z-index: 1;
  padding: 0.5rem;
  color: CanvasText;
  background: Canvas;
}

.skip-link:not(:focus) {
  clip-path: inset(50%);
}

.site-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
}

.site-name {
  font-weight: 700;
  color: inherit;
}

/* Absolute, so an open menu scrolls with the header it hangs from. */
.site-menu {
  position: absolute;
  inset: 4.5rem 1rem auto;
  inline-size: auto;
  margin: 0;
  padding: 1rem;
}

.site-menu ul {
  display: flex;
  flex-direction: column;
  gap: 0.25rem 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.site-menu a {
  display: inline-block;
  padding-block: 0.5rem;
  color: inherit;
}

.site-menu a[aria-current="page"] {
  font-weight: 700;
  text-decoration-thickness: 3px;
}

@media (min-width: 40rem) {
  .site-menu-button {
    display: none;
  }

  /* The popover becomes an ordinary part of the header. `inset` counts only when the
     menu was left open as the window widened, and keeps it at the header's end. */
  .site-menu {
    display: block;
    position: static;
    inset: 1rem 1rem auto auto;
    padding: 0;
    border: 0;
    color: inherit;
    background: none;
  }

  .site-menu ul {
    flex-direction: row;
  }
}
```

## Site footer

A second named landmark and a line of small print. The label tells it from the main
menu, so the two never share a name.

```html
<footer class="site-footer">
  <nav aria-label="Footer">
    <ul>
      <li><a href="/contact/">Contact</a></li>
      <li><a href="/privacy/">Privacy</a></li>
      <li><a href="/accessibility/">Accessibility</a></li>
    </ul>
  </nav>
  <p><small>&copy; Northwind Gardens</small></p>
</footer>
```

```css
.site-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  border-block-start: 1px solid currentColor;
}

.site-footer ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.site-footer a {
  display: inline-block;
  padding-block: 0.25rem;
  color: inherit;
}

.site-footer p {
  margin: 0;
}
```

## Hero

The page's `h1`, one sentence and one next step. The next step goes to another page,
so it is a link that looks like a button. It does not use `auk-button`, which is for a
`<button>` that does something on this page.

```html
<section class="hero" aria-labelledby="hero-title">
  <h1 id="hero-title">Hedges that look after themselves</h1>
  <p>Native plants, chosen for your soil and delivered ready to go in the ground.</p>
  <a class="hero-action" href="/plan/">Plan your hedge</a>
</section>
```

```css
.hero {
  padding-block: clamp(2rem, 8vw, 6rem);
}

.hero h1 {
  max-inline-size: 20ch;
  margin: 0;
  font-size: clamp(2rem, 6vw, 3.5rem);
  line-height: 1.1;
}

.hero p {
  max-inline-size: 45ch;
  font-size: 1.125rem;
}

.hero-action {
  display: inline-block;
  padding: 0.75rem 1.25rem;
  border: 2px solid currentColor;
  border-radius: 0.375rem;
  font-weight: 600;
  color: inherit;
}
```

## Post list

A list of articles, newest first, each in a `ui-box`. The heading holds the only link,
so a screen reader hears each post once and the link text says where it goes. When the
list runs over several pages, follow it with `ui-pagination`.

```html
<section aria-labelledby="posts-title">
  <h2 id="posts-title">Latest guides</h2>
  <ul class="post-list" role="list">
    <li>
      <article class="auk-box">
        <h3><a href="/guides/planting/">Planting a hedge</a></h3>
        <p><time datetime="2026-11-14">14 November 2026</time></p>
        <p>When to start, how far apart, and what to do about rabbits.</p>
      </article>
    </li>
    <li>
      <article class="auk-box">
        <h3><a href="/guides/pruning/">The first winter prune</a></h3>
        <p><time datetime="2026-10-02">2 October 2026</time></p>
        <p>Cut harder than feels right. It comes back thicker.</p>
      </article>
    </li>
  </ul>
</section>
```

```css
.post-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr));
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.post-list h3 {
  margin: 0;
}

.post-list a {
  color: inherit;
}
```

## Click-to-load video

One video that contacts YouTube only after someone asks for it. Until then the page
holds a link and nothing else: no player, no cookies and no thumbnail, because a
thumbnail is a request too. To show a picture, use one from your own site.

The script turns a press into a player in the same place, on YouTube's
`youtube-nocookie.com` address, and moves focus to it. Without the script, or with a
modified click, the link opens the video on YouTube. Replace `VIDEO_ID` in both
places.

The player needs a page served over `http` or `https`. YouTube refuses to play one on
a page opened from disk. For a list of videos from a channel or a playlist, use
`ui-video-feed`.

```html
<section class="video" aria-labelledby="video-title">
  <h2 id="video-title">Laying a hedge in ten minutes</h2>
  <a class="video-link" href="https://www.youtube.com/watch?v=VIDEO_ID" data-video="VIDEO_ID">
    Play the video from YouTube
  </a>
</section>
```

```css
.video-link,
.video iframe {
  box-sizing: border-box;
  inline-size: 100%;
  aspect-ratio: 16 / 9;
  border: 1px solid currentColor;
}

.video-link {
  display: grid;
  place-items: center;
  padding: 1rem;
  font-weight: 600;
  color: inherit;
}
```

```js
document.querySelectorAll('.video-link').forEach((link) => {
  link.addEventListener('click', (event) => {
    // A new tab or window was asked for, so leave the link alone.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    const player = document.createElement('iframe');
    player.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(link.dataset.video)}?autoplay=1`;
    player.title = link.closest('.video').querySelector('h2').textContent;
    player.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    link.replaceWith(player);
    player.focus();
  });
});
```
