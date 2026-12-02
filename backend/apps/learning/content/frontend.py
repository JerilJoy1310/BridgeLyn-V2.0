from .helpers import MDN, REACT, WEBDEV, challenge, concept, q, res

PATH = {
    "slug": "frontend-developer",
    "title": "Frontend Developer",
    "track": "Frontend Developer",
    "role_keywords": ["frontend", "front-end", "front end", "ui", "web developer", "react", "full stack", "full-stack", "fullstack", "javascript"],
    "level": "beginner",
    "hours": 24,
    "summary": "Build interfaces people can actually use: semantic HTML, responsive layouts, modern JavaScript and React — accessible from the first line.",
    "modules": [
        {
            "title": "The web platform",
            "summary": "Structure, style and accessibility from the start.",
            "concepts": [
                concept(
                    "semantic-html-accessibility", "Semantic HTML and accessibility", minutes=15, skills=["HTML", "Accessibility"],
                    summary="Semantic HTML uses elements for their meaning: header, nav, main, button, label. Browsers and screen readers understand them, so your page works with a keyboard and assistive technology for free. Give images text alternatives and every form field a label.",
                    points=[
                        "Use <button> for actions and <a> for navigation, never a clickable <div>.",
                        "Every input needs a <label>; every meaningful image needs alt text.",
                        "Headings (h1–h6) form an outline; don't skip levels for styling.",
                    ],
                    resources=[
                        res("Learn HTML", "https://web.dev/learn/html", WEBDEV, "course", 120),
                        res("Accessibility — MDN Web Docs", "https://developer.mozilla.org/en-US/docs/Web/Accessibility", MDN, "docs", 30),
                    ],
                    questions=[
                        q("recall", "Which element should you use for a 'Submit' action?", ["<div onclick>", "<button>", "<span>", "<p>"], 1, "A <button> is focusable and works with the keyboard and screen readers by default."),
                        q("understand", "Why does every form input need a <label>?", ["Labels make forms submit faster", "Screen readers announce it, and clicking it focuses the field", "CSS needs labels", "Browsers reject inputs without labels"], 1, "A label names the field for assistive technology and enlarges the click target."),
                        q("apply", "An image shows a chart of placement rates. What alt text is best?", ["alt=\"image\"", "alt=\"chart.png\"", "alt=\"Placement rate rose from 40% to 65% between 2022 and 2025\"", "No alt attribute"], 2, "Alt text should carry the information the image shows."),
                    ],
                ),
                concept(
                    "css-flexbox-grid", "CSS layout with Flexbox and Grid", minutes=20, skills=["CSS"],
                    summary="Flexbox lays out items in one direction, a row or a column, and is ideal for toolbars, cards and centring. Grid lays out rows and columns at once and suits page layouts and galleries. Use gap for spacing instead of margins on every child.",
                    points=[
                        "display: flex with justify-content and align-items aligns items on one axis.",
                        "display: grid with grid-template-columns builds two-dimensional layouts.",
                        "gap spaces items evenly in both Flexbox and Grid.",
                    ],
                    resources=[
                        res("Learn CSS", "https://web.dev/learn/css", WEBDEV, "course", 180),
                        res("CSS layout", "https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout", MDN, "docs", 60),
                    ],
                    questions=[
                        q("recall", "Which layout system arranges items in rows and columns at the same time?", ["Flexbox", "Grid", "Float", "Inline"], 1, "Grid is two-dimensional; Flexbox handles one axis at a time."),
                        q("understand", "Why prefer gap over margins on each card?", ["gap only works in Grid", "gap spaces items evenly without extra space at the edges", "Margins don't work in Flexbox", "gap makes text bigger"], 1, "gap adds space only between items, so the edges stay aligned."),
                        q("apply", "You need to centre a button horizontally and vertically inside a box. Which CSS works?", ["display: flex; justify-content: center; align-items: center;", "text-align: middle;", "position: center;", "float: center;"], 0, "Flexbox centring on both axes is the standard approach."),
                    ],
                ),
                concept(
                    "responsive-mobile-first", "Responsive, mobile-first design", minutes=15, skills=["CSS", "Responsive design"],
                    summary="Most Indian students browse on phones, so design for a small screen first and add layout as space grows. Use relative units, flexible images and media queries. Keep touch targets at least 44 pixels and body text at least 16 pixels so it stays readable and doesn't zoom on iOS.",
                    points=[
                        "Start with the narrowest layout, then add columns with min-width media queries.",
                        "Prefer %, rem and fr to fixed pixel widths.",
                        "Touch targets of 44 px or more; body text of 16 px or more.",
                    ],
                    resources=[
                        res("Learn Responsive Design", "https://web.dev/learn/design", WEBDEV, "course", 120),
                        res("Responsive design", "https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Responsive_Design", MDN, "article", 20),
                    ],
                    questions=[
                        q("recall", "In mobile-first CSS, which media queries do you mostly write?", ["max-width queries", "min-width queries", "print queries", "orientation queries only"], 1, "Mobile-first starts small and adds layout as min-width grows."),
                        q("understand", "Why use rem for font sizes?", ["rem ignores user settings", "rem scales with the user's preferred root font size", "rem only works on phones", "rem renders faster"], 1, "Respecting the user's font preference helps readability and accessibility."),
                        q("apply", "A 'Book mentor' button is 28 px tall on phones. What should you change?", ["Nothing", "Make it at least 44 px tall", "Make the text smaller", "Hide it on phones"], 1, "Small touch targets cause mis-taps; 44 px is the common minimum."),
                    ],
                ),
            ],
            "challenge": challenge(
                "accessible-profile-card", "Build an accessible, responsive profile card", minutes=90, skills=["HTML", "CSS", "Accessibility"],
                brief="Build a student profile card (photo, name, skills and two buttons) in plain HTML and CSS that works from 320 px wide up to desktop and passes a keyboard-only test.",
                checklist=["Uses semantic elements and real buttons", "Looks right at 320 px, 768 px and 1280 px", "Can be used with the keyboard alone", "Images have alt text"],
            ),
        },
        {
            "title": "JavaScript",
            "summary": "The language of the browser: values, the DOM and asynchronous code.",
            "concepts": [
                concept(
                    "javascript-fundamentals", "JavaScript fundamentals", minutes=20, skills=["JavaScript"],
                    summary="JavaScript runs in every browser. Learn its values (strings, numbers, booleans, objects and arrays), declare variables with const and let, write functions, and use array methods such as map, filter and reduce to transform data without hand-written loops.",
                    points=[
                        "Prefer const; use let when a value must change; avoid var.",
                        "=== compares value and type; == converts types first and surprises people.",
                        "map transforms, filter selects, reduce combines an array into one value.",
                    ],
                    resources=[
                        res("JavaScript Guide", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide", MDN, "docs", 120),
                        res("freeCodeCamp curriculum", "https://www.freecodecamp.org/learn", ("freeCodeCamp", "BSD-3-Clause"), "course", 300),
                    ],
                    questions=[
                        q("recall", "What does [1, 2, 3].map(n => n * 2) return?", ["[1, 2, 3]", "[2, 4, 6]", "6", "[3, 4, 5]"], 1, "map returns a new array with each item transformed."),
                        q("understand", "Why is 0 == '' true but 0 === '' false?", ["=== is slower", "== converts types before comparing; === doesn't", "=== only works on numbers", "'' is a number"], 1, "Loose equality coerces types, which is why === is the safer default."),
                        q("apply", "You have a list of jobs and want only those in Kochi. Which method?", ["jobs.map(j => j.city === 'Kochi')", "jobs.filter(j => j.city === 'Kochi')", "jobs.reduce('Kochi')", "jobs.sort('Kochi')"], 1, "filter keeps the items for which the callback returns true."),
                    ],
                ),
                concept(
                    "dom-and-events", "The DOM and events", minutes=15, skills=["JavaScript"],
                    summary="The DOM is the browser's live tree of your page. JavaScript can find elements, change their text and attributes, and react to events such as clicks and key presses with addEventListener. Frameworks like React do this for you, but knowing the DOM helps you debug them.",
                    points=[
                        "document.querySelector finds the first element that matches a CSS selector.",
                        "addEventListener('click', handler) runs code when the event happens.",
                        "Event delegation: one listener on a parent can handle clicks on many children.",
                    ],
                    resources=[
                        res("Document Object Model (DOM)", "https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model", MDN, "docs", 30),
                        res("Introduction to events", "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Events", MDN, "article", 25),
                    ],
                    questions=[
                        q("recall", "Which method attaches a click handler to an element?", ["element.onClickHandler()", "element.addEventListener('click', handler)", "document.click(handler)", "element.listen('click')"], 1, "addEventListener registers handlers for any event type."),
                        q("understand", "Why might one listener on a <ul> beat one on each <li>?", ["Lists can't have listeners", "It handles items added later and uses fewer listeners", "It makes items bigger", "It stops the page scrolling"], 1, "Events bubble up, so a parent listener sees clicks on current and future children."),
                        q("apply", "You want a heading to read 'Welcome back'. Which line works?", ["document.querySelector('h1').textContent = 'Welcome back'", "h1 = 'Welcome back'", "document.h1.text('Welcome back')", "querySelector('h1').write('Welcome back')"], 0, "Find the element, then set its textContent."),
                    ],
                ),
                concept(
                    "async-javascript", "Promises, async and fetch", minutes=20, skills=["JavaScript"],
                    summary="Network calls take time, so JavaScript runs them asynchronously. fetch returns a promise; await pauses an async function until the promise settles without freezing the page. Always handle failures: networks drop and servers return error codes.",
                    points=[
                        "A promise is pending, then fulfilled or rejected.",
                        "await works inside async functions; wrap it in try/catch to handle failures.",
                        "fetch only rejects on network failure, so check response.ok for HTTP errors.",
                    ],
                    resources=[
                        res("Using promises", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises", MDN, "article", 25),
                        res("Fetch API", "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API", MDN, "docs", 20),
                    ],
                    questions=[
                        q("recall", "What does fetch() return?", ["The response body as text", "A promise", "An array", "Nothing"], 1, "fetch returns a promise that resolves to a Response."),
                        q("understand", "A server replies 404. Does fetch's promise reject?", ["Yes, always", "No — it resolves; you must check response.ok", "Only in Chrome", "Only for POST requests"], 1, "fetch rejects only on network errors; HTTP errors still resolve."),
                        q("apply", "Which code loads jobs safely?", ["const r = await fetch('/api/jobs'); const data = r.json();", "try { const r = await fetch('/api/jobs'); if (!r.ok) throw new Error(String(r.status)); const data = await r.json(); } catch (e) { showError(e); }", "fetch('/api/jobs').json()", "await fetch('/api/jobs').ok"], 1, "Await the response, check ok, await the JSON and catch failures."),
                    ],
                ),
            ],
            "challenge": challenge(
                "live-job-search", "Build a live job search widget", minutes=90, skills=["JavaScript"],
                brief="With plain JavaScript, fetch a JSON list of jobs (a public API or a local file), render it, and add a search box that filters as you type, with loading and error states.",
                checklist=["Shows a loading state and an error message", "Filtering updates as the user types", "Works with the keyboard", "Code is on GitHub with a short README"],
            ),
        },
        {
            "title": "React",
            "summary": "Components, state and effects with the library behind most modern frontends.",
            "concepts": [
                concept(
                    "react-components-props", "Components and props", minutes=20, skills=["React"],
                    summary="React builds interfaces from components: functions that take props and return markup (JSX). Small, reusable components with clear props keep large apps manageable. Lists need a stable key so React can track each item.",
                    points=[
                        "A component is a function that returns JSX; its name starts with a capital letter.",
                        "Props flow down from parent to child and are read-only.",
                        "Give list items a stable key, such as an id — not the array index.",
                    ],
                    resources=[
                        res("Learn React", "https://react.dev/learn", REACT, "docs", 60),
                        res("Passing props to a component", "https://react.dev/learn/passing-props-to-a-component", REACT, "docs", 20),
                    ],
                    questions=[
                        q("recall", "How does a parent send data to a child component?", ["Through props", "Through a global variable", "By editing the child's file", "Through CSS"], 0, "Props are the inputs a parent passes to a child."),
                        q("understand", "Why shouldn't a component change its own props?", ["Props are read-only; the parent owns that data", "It makes React faster", "Props can only be numbers", "Changing props deletes the component"], 0, "Data flows one way: to change it, the parent updates its state."),
                        q("apply", "You render a list of mentors. Which key is best?", ["key={index}", "key={mentor.id}", "key={Math.random()}", "No key"], 1, "A stable, unique id lets React match items correctly when the list changes."),
                    ],
                ),
                concept(
                    "react-state-effects", "State and effects", minutes=20, skills=["React"],
                    summary="State is data a component remembers between renders; updating it with its setter re-renders the component. Effects synchronise a component with something outside React, such as fetching data or subscribing to events, and can clean up after themselves.",
                    points=[
                        "const [value, setValue] = useState(initial) declares state.",
                        "Never mutate state directly; call the setter with a new value.",
                        "useEffect runs after render; its dependency array controls when it runs again.",
                    ],
                    resources=[
                        res("State: a component's memory", "https://react.dev/learn/state-a-components-memory", REACT, "docs", 20),
                        res("Synchronizing with effects", "https://react.dev/learn/synchronizing-with-effects", REACT, "docs", 25),
                    ],
                    questions=[
                        q("recall", "Which hook declares state in a function component?", ["useEffect", "useState", "useMemo", "useRef"], 1, "useState returns the current value and a setter."),
                        q("understand", "Why doesn't items.push(x) update the screen?", ["push is slow", "It mutates state without calling the setter, so React doesn't re-render", "Arrays can't be state", "React blocks push"], 1, "React re-renders when you set new state, e.g. setItems([...items, x])."),
                        q("apply", "You fetch a student's profile whenever their id changes. Which dependency array fits?", ["[]", "[studentId]", "No array", "[Math.random()]"], 1, "The effect should re-run exactly when studentId changes."),
                    ],
                ),
                concept(
                    "web-performance-vitals", "Performance and Core Web Vitals", minutes=15, skills=["Web performance"],
                    summary="Fast pages keep users, especially on budget phones and slow networks. Core Web Vitals measure loading (Largest Contentful Paint), responsiveness (Interaction to Next Paint) and visual stability (Cumulative Layout Shift). Ship less JavaScript, size images and lazy-load what's below the fold.",
                    points=[
                        "Good scores: LCP under 2.5 s, INP under 200 ms, CLS under 0.1.",
                        "Split code and lazy-load routes and below-the-fold images.",
                        "Reserve space for images and embeds so the layout doesn't jump.",
                    ],
                    resources=[
                        res("Learn Performance", "https://web.dev/learn/performance", WEBDEV, "course", 120),
                        res("Web Vitals", "https://web.dev/articles/vitals", WEBDEV, "article", 15),
                    ],
                    questions=[
                        q("recall", "Which Core Web Vital measures visual stability?", ["LCP", "INP", "CLS", "TTFB"], 2, "Cumulative Layout Shift measures how much the page jumps around."),
                        q("understand", "Why does setting width and height on images help?", ["Images download faster", "The browser reserves space, so text doesn't jump when the image arrives", "It compresses the image", "It only helps SEO"], 1, "Reserved space prevents layout shift."),
                        q("apply", "Your home page ships 2 MB of JavaScript for routes people rarely open. What helps most?", ["Minify the CSS", "Lazy-load those routes with code splitting", "Add more images", "Use a bigger font"], 1, "Code splitting defers code until it's needed, speeding up the first load."),
                    ],
                ),
            ],
            "challenge": challenge(
                "react-mentor-finder", "Build a mentor finder in React", minutes=150, skills=["React", "JavaScript", "Accessibility"],
                brief="Build a small React app that lists mentors from a JSON file, filters them by skill and shows a detail view — accessible, responsive and fast.",
                checklist=["Components with clear props", "Filtering uses state; data loads with loading and error states", "Lighthouse accessibility score of 90 or more", "Runs from the README, or is deployed"],
            ),
        },
    ],
}
