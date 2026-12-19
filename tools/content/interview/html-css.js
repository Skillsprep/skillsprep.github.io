module.exports = {
  slug: "html-css",
  name: "HTML and CSS",
  title: "HTML and CSS Interview Questions for Freshers",
  description: "HTML and CSS interview questions for freshers: semantic tags, box model, flexbox, specificity and more, with sample answers and examples.",
  intro: "HTML and CSS questions test whether you build pages that are well structured, accessible and responsive, not only whether you know tags. The code snippets here are short illustrations to read, and they are not run by the site's tests, so try them in a browser while you study.",
  questions: [
    {
      id: "semantic-html",
      q: "What is semantic HTML and why does it matter?",
      level: "Easy",
      explanation: "Semantic HTML uses elements that describe the meaning of the content, such as header, nav, main, article, section and footer, instead of generic div elements everywhere. This helps screen readers and other assistive technology understand the page, helps search engines interpret its structure, and makes the code easier for other developers to read.",
      answer: "Semantic HTML means choosing tags for their meaning, such as nav for navigation and main for the main content, rather than using div for everything. It improves accessibility, helps search engines understand the page and makes the code easier to maintain.",
      example: "A page built with header, nav, main and footer tells assistive technology where the navigation and the main content are.",
      code: {
        lang: "html",
        source: `<header>
  <nav>
    <a href="/">Home</a>
    <a href="/about">About</a>
  </nav>
</header>
<main>
  <article>
    <h1>Article title</h1>
    <p>Content goes here.</p>
  </article>
</main>
<footer>Contact details</footer>`
      },
      related: ["accessibility-basics", "block-inline-inline-block"]
    },
    {
      id: "box-model",
      q: "Explain the CSS box model.",
      level: "Easy",
      explanation: "Every element is a rectangular box made of four layers from inside out: content, padding, border and margin. Padding is space between the content and the border, and margin is space outside the border. By default (content-box) the width you set applies to the content only, so padding and border add to the total size. Setting box-sizing: border-box makes the width include padding and border, which is easier to plan with.",
      answer: "The box model says every element has content, then padding, then a border, then margin outside it. With the default content-box sizing, padding and border are added to the width. I usually set box-sizing to border-box so that a width of 200px means the whole box, including padding and border, is 200px.",
      example: "With border-box, a box that is 200px wide with 20px padding and a 2px border still takes 200px of width.",
      code: {
        lang: "css",
        source: `*, *::before, *::after {
  box-sizing: border-box;
}

.card {
  width: 200px;
  padding: 20px;
  border: 2px solid #333;
  margin: 16px;
}`
      },
      related: ["block-inline-inline-block", "position-values"]
    },
    {
      id: "block-inline-inline-block",
      q: "What is the difference between block, inline and inline-block elements?",
      level: "Easy",
      explanation: "A block element, such as div or p, starts on a new line and takes the full available width, and you can set its width, height, margin and padding. An inline element, such as span or a, flows within a line of text, ignores width and height and its vertical margin does not push other lines apart. An inline-block element flows like inline but accepts width and height like a block.",
      answer: "Block elements start on a new line and stretch across the available width. Inline elements sit within the text line and ignore width and height. Inline-block elements sit in the line like inline ones but let me set width and height.",
      example: "Two spans next to each other stay on one line, while two divs stack. Giving a link display: inline-block lets it have a set width and height.",
      related: ["box-model", "flexbox-vs-grid", "semantic-html"]
    },
    {
      id: "flexbox-vs-grid",
      q: "When would you use Flexbox and when CSS Grid?",
      level: "Medium",
      explanation: "Flexbox lays items out along one axis, a row or a column, and is good for components such as a navigation bar, a row of buttons or centring content. CSS Grid lays items out in two dimensions, rows and columns together, and is good for whole page layouts and card galleries. They work well together, for example a grid for the page and flexbox inside each card.",
      answer: "I use Flexbox for one-dimensional layouts such as a nav bar or a row of items that should space out or wrap. I use Grid for two-dimensional layouts where I control rows and columns together, such as a gallery or the overall page layout. Often I use both in one page.",
      example: "A navigation bar with items spread across a row is a flexbox job, while a page with a sidebar and content area is a natural grid.",
      code: {
        lang: "css",
        source: `.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.gallery {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}`
      },
      related: ["responsive-design", "position-values"]
    },
    {
      id: "css-specificity",
      q: "How does CSS specificity decide which rule wins?",
      level: "Medium",
      explanation: "When several rules target the same element and property, the browser picks the one with the highest specificity. Inline styles rank highest, then IDs, then classes, attributes and pseudo-classes, then element selectors. If two rules are equally specific, the one written later wins. The !important flag overrides normal ordering, but overusing it makes styles hard to maintain.",
      answer: "Specificity ranks selectors: inline styles first, then IDs, then classes, attributes and pseudo-classes, then plain element selectors. If specificity is equal, the later rule wins. I try to keep selectors simple, mostly classes, and I avoid !important.",
      example: "Below, the paragraph with class note is coloured red even though the earlier element rule says blue, because a class outranks an element selector.",
      code: {
        lang: "css",
        source: `p.note { color: red; }
p { color: blue; }`
      },
      related: ["box-model", "responsive-design"]
    },
    {
      id: "position-values",
      q: "What are the values of the CSS position property?",
      level: "Medium",
      explanation: "static is the default, where the element follows normal flow. relative keeps the element in the flow but lets you shift it, and it becomes the reference point for absolutely positioned children. absolute removes the element from the flow and positions it against its nearest positioned ancestor. fixed positions it against the browser window, so it stays when scrolling. sticky acts as relative until a scroll threshold is reached and then sticks like fixed.",
      answer: "static is normal flow. relative offsets an element from its normal place and acts as an anchor for absolute children. absolute takes the element out of the flow and positions it relative to the nearest positioned ancestor. fixed sticks to the viewport, and sticky switches between relative and fixed as you scroll.",
      example: "A badge on a card is absolutely positioned in the card's corner, so the card itself is given position: relative.",
      code: {
        lang: "css",
        source: `.card { position: relative; }
.card .badge {
  position: absolute;
  top: 8px;
  right: 8px;
}`
      },
      related: ["box-model", "flexbox-vs-grid"]
    },
    {
      id: "responsive-design",
      q: "How do you make a web page responsive?",
      level: "Medium",
      explanation: "Responsive design makes a page work on screens of different sizes. Start with the viewport meta tag, so mobile browsers use the device width. Use flexible layouts (percentages, flexbox, grid) and relative units rather than fixed pixel widths, make images scale with max-width: 100%, and add media queries to change the layout at breakpoints. Designing for small screens first and adding rules for larger ones is a common approach.",
      answer: "I add the viewport meta tag, use flexible layouts such as flexbox or grid with relative units, make images scale with max-width: 100%, and use media queries to adjust the layout at certain widths. I usually start from the mobile layout and enhance for larger screens.",
      example: "A grid of three columns switches to a single column on narrow screens through a media query.",
      code: {
        lang: "css",
        source: `img { max-width: 100%; height: auto; }

.gallery {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

@media (min-width: 768px) {
  .gallery { grid-template-columns: repeat(3, 1fr); }
}`
      },
      related: ["flexbox-vs-grid", "accessibility-basics"]
    },
    {
      id: "accessibility-basics",
      q: "What are some basic steps to make a web page accessible?",
      level: "Medium",
      explanation: "Accessibility means people with different abilities can use the page. Core steps include using semantic elements and a logical heading order, giving every image an alt attribute that describes it (or an empty alt if it is purely decorative), connecting form fields to labels, making everything usable with a keyboard with a visible focus outline, and keeping text colour contrast high enough to read. Test with the keyboard and a screen reader where you can.",
      answer: "I use semantic HTML and a proper heading order, add meaningful alt text to images, connect every form input to a label, make sure the page works with the keyboard only and shows where the focus is, and check that text has enough colour contrast.",
      example: "A label linked to an input lets a screen reader announce the field's name, and clicking the label focuses the field.",
      code: {
        lang: "html",
        source: `<label for="email">Email address</label>
<input id="email" type="email" name="email">

<img src="chart.png" alt="Bar chart of monthly sales rising from January to June">`
      },
      related: ["semantic-html", "responsive-design"]
    }
  ]
};
