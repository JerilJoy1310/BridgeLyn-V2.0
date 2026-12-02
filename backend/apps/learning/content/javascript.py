from .helpers import MDN, OWASP, challenge, concept, q, res

ELOQUENT = ("Eloquent JavaScript (Marijn Haverbeke)", "CC BY-NC 3.0")
JSINFO = ("javascript.info", "CC BY-NC-SA 4.0")
NODE = ("Node.js docs", "MIT")
EXPRESS = ("Express docs", "CC BY-SA 3.0")

PATH = {
    "slug": "javascript-node",
    "title": "JavaScript & Node.js",
    "track": "Full-stack Developer",
    "role_keywords": ["javascript", "node", "node.js", "nodejs", "full stack", "full-stack", "fullstack", "mern", "mean", "express"],
    "level": "beginner",
    "hours": 26,
    "summary": "Modern JavaScript to production Node.js: closures, objects and arrays, modules and npm, promises and async/await, fetch, the event loop, Express APIs, testing and security.",
    "modules": [
        {
            "title": "Modern JavaScript",
            "summary": "The language itself: values, functions, objects, arrays and modules.",
            "concepts": [
                concept(
                    "js-values-functions", "Values, functions and closures", minutes=20, skills=["JavaScript"],
                    summary="JavaScript has a few primitive types (string, number, boolean, null, undefined, bigint and symbol), and everything else is an object. Declare variables with const by default and with let when they must change; avoid var. Functions are values: you can store them, pass them to other functions and return them. A closure is a function that remembers the variables around it where it was created, which is how callbacks keep their state. Compare with ===, because == converts types in surprising ways.",
                    points=[
                        "const by default, let when the value changes, never var.",
                        "=== compares without converting types: '1' == 1 is true, but '1' === 1 is false.",
                        "Functions are values, and closures remember the variables in scope where they were made.",
                    ],
                    resources=[
                        res("Functions (Eloquent JavaScript, chapter 3)", "https://eloquentjavascript.net/03_functions.html", ELOQUENT, "book", 40),
                        res("Variable scope and closures", "https://javascript.info/closure", JSINFO, "article", 30),
                        res("Functions guide", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions", MDN, "docs", 25),
                    ],
                    questions=[
                        q("recall", "Which operator compares value and type without converting either?", ["=", "==", "===", "=>"], 2, "=== is strict equality; == converts types first."),
                        q("understand", "function counter() { let n = 0; return () => ++n; } Why does each call of the returned function remember n?", ["The inner function is a closure over n", "n is a global variable", "JavaScript keeps every variable forever", "Arrow functions copy n on each call"], 0, "The returned function closes over n, so n lives as long as the function does."),
                        q("apply", "Which declaration fits a value that's set once and never reassigned, such as an API base URL?", ["var", "let", "function", "const"], 3, "const signals, and enforces, that the binding won't be reassigned."),
                    ],
                ),
                concept(
                    "js-objects-arrays", "Objects, arrays and higher-order functions", minutes=25, skills=["JavaScript"],
                    summary="Objects group named values, and arrays hold ordered lists. Destructuring pulls values out (const { name, cgpa } = student) and spread copies or merges (const updated = { ...student, cgpa: 9.1 }). Arrays come with higher-order methods: map transforms every item, filter keeps some, reduce combines them into one value and find returns the first match. These methods return new values instead of changing the original, which keeps code predictable, especially in React.",
                    points=[
                        "Destructuring and spread make copying and merging objects short and clear.",
                        "map transforms, filter selects, reduce combines and find returns the first match.",
                        "When data is shared, prefer methods that return new arrays to ones that mutate (push, sort, splice).",
                    ],
                    resources=[
                        res("Data structures: objects and arrays (Eloquent JavaScript, chapter 4)", "https://eloquentjavascript.net/04_data.html", ELOQUENT, "book", 45),
                        res("Higher-order functions (Eloquent JavaScript, chapter 5)", "https://eloquentjavascript.net/05_higher_order.html", ELOQUENT, "book", 35),
                        res("Array methods", "https://javascript.info/array-methods", JSINFO, "article", 30),
                    ],
                    questions=[
                        q("recall", "Which array method returns a new array with every item transformed?", ["map", "forEach", "push", "find"], 0, "map calls your function on each item and collects the results."),
                        q("understand", "In shared state, why write { ...student, cgpa: 9.1 } instead of student.cgpa = 9.1?", ["It's shorter", "It's faster to run", "Objects can't be changed in JavaScript", "It creates a new object, so code holding the old one isn't changed underneath it"], 3, "Copy-then-change avoids surprising every other holder of the object."),
                        q("apply", "offers is an array of { company, lpa }. Which expression gives the total of all packages?", ["offers.map(o => o.lpa)", "offers.filter(o => o.lpa)", "offers.reduce((sum, o) => sum + o.lpa, 0)", "offers.find(o => o.lpa)"], 2, "reduce folds the array into one value, starting from 0."),
                    ],
                ),
                concept(
                    "js-modules-npm", "Modules, npm and package.json", minutes=20, skills=["JavaScript", "npm"],
                    summary="ES modules split code into files: export what others may use and import what you need. npm installs packages and records them in package.json, while package-lock.json pins the exact versions so every machine installs the same tree. Version ranges follow semantic versioning (MAJOR.MINOR.PATCH), where a major bump may break things. Scripts in package.json, such as npm run dev and npm test, give the team shared commands. Every dependency is code you're trusting, so add few, keep them updated and run npm audit.",
                    points=[
                        "export and import between files; keep each module to one job.",
                        "Commit package-lock.json so installs are reproducible, and install with npm ci in CI.",
                        "Semantic versioning: ^1.4.2 accepts 1.x updates but not 2.0.0.",
                    ],
                    resources=[
                        res("JavaScript modules", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules", MDN, "docs", 30),
                        res("An introduction to the npm package manager", "https://nodejs.org/learn/getting-started/an-introduction-to-the-npm-package-manager", NODE, "docs", 15),
                        res("Modules (Eloquent JavaScript, chapter 10)", "https://eloquentjavascript.net/10_modules.html", ELOQUENT, "book", 30),
                    ],
                    questions=[
                        q("recall", "Which file pins the exact version of every installed package?", ["package.json", "README.md", "package-lock.json", ".gitignore"], 2, "The lockfile records the exact resolved versions."),
                        q("understand", "Why is moving from version 2.3.1 to 3.0.0 riskier than moving to 2.4.0?", ["A major version may contain breaking changes", "Bigger numbers run slower", "Minor versions are never tested", "npm can't install major versions"], 0, "Under semantic versioning, breaking changes bump the major number."),
                        q("apply", "A teammate's install pulls different versions from yours, and tests fail only on their machine. What helps most?", ["Delete node_modules from the Git history", "Pin Node.js to version 1", "Stop using npm", "Commit package-lock.json and install with npm ci"], 3, "The lockfile plus npm ci makes every install identical."),
                    ],
                ),
            ],
            "challenge": challenge(
                "js-utility-module", "Publish a tested JavaScript module", minutes=120, skills=["JavaScript", "npm"],
                brief="Write a small ES module of placement utilities, such as filtering offers, grouping students by branch and formatting packages in LPA. Give it a package.json, a lockfile and tests, and put it on GitHub.",
                checklist=["const and let with === throughout; no var", "map, filter and reduce used where they fit instead of manual loops", "Exported as an ES module with package.json and package-lock.json", "At least five tests that run with npm test"],
            ),
        },
        {
            "title": "Asynchronous JavaScript",
            "summary": "Promises, async/await, calling APIs and how Node.js stays fast.",
            "concepts": [
                concept(
                    "js-promises-async", "Promises and async/await", minutes=25, skills=["JavaScript", "Asynchronous programming"],
                    summary="Network calls and file reads take time, so JavaScript runs them asynchronously instead of waiting. A promise stands for a value that will arrive later: it starts pending, then is fulfilled or rejected. Inside an async function, await lets you read the result as if it were immediate, and try/catch handles a rejection. Run independent tasks together with Promise.all rather than awaiting them one by one, and always handle errors, because an unhandled rejection can crash a Node.js process.",
                    points=[
                        "A promise is pending, then fulfilled or rejected.",
                        "await pauses only its own async function, not the whole program; wrap it in try/catch.",
                        "Promise.all runs independent tasks at the same time; awaiting them in turn is slower.",
                    ],
                    resources=[
                        res("Promise basics", "https://javascript.info/promise-basics", JSINFO, "article", 25),
                        res("Async/await", "https://javascript.info/async-await", JSINFO, "article", 20),
                        res("Using promises", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises", MDN, "docs", 30),
                    ],
                    questions=[
                        q("recall", "Which states can a promise be in?", ["Open and closed", "Started and stopped", "True and false", "Pending, fulfilled or rejected"], 3, "A promise settles once, as fulfilled or rejected."),
                        q("understand", "Fetching a profile and a job list takes one second each, and neither depends on the other. Why is Promise.all faster than two awaits in a row?", ["Both requests run at the same time, so it takes about one second instead of two", "It caches the responses", "It skips error handling", "await is deprecated"], 0, "Sequential awaits add the waits together; Promise.all overlaps them."),
                        q("apply", "Where should you handle an error from await fetchJobs()?", ["Nowhere; promises can't fail", "In a setTimeout", "In a try/catch around the await, or with .catch on the promise", "In package.json"], 2, "A rejected await throws, so try/catch handles it."),
                    ],
                ),
                concept(
                    "js-fetch-json", "Calling APIs with fetch and JSON", minutes=20, skills=["JavaScript", "REST APIs"],
                    summary="fetch sends HTTP requests from browsers and from Node.js 18 and later. It resolves as soon as a response arrives, even an error such as 404 or 500, so check response.ok before you use the body. await response.json() parses JSON into objects; to send JSON, use method: 'POST', a Content-Type: application/json header and JSON.stringify(body). Show users loading and error states, stop slow requests with an AbortController, and never put secret API keys in browser code.",
                    points=[
                        "fetch rejects only on network failure; check response.ok or response.status yourself.",
                        "Send JSON with a Content-Type header and JSON.stringify; read it with await response.json().",
                        "Handle loading, error and empty states, and abort slow requests.",
                    ],
                    resources=[
                        res("Using the Fetch API", "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch", MDN, "docs", 25),
                        res("Fetch", "https://javascript.info/fetch", JSINFO, "article", 20),
                        res("HTTP response status codes", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status", MDN, "docs", 15),
                    ],
                    questions=[
                        q("recall", "Which call turns a fetch response body into a JavaScript object?", ["JSON.stringify(response)", "await response.json()", "response.toString()", "await response.status"], 1, "response.json() reads the body and parses it as JSON."),
                        q("understand", "fetch('/api/jobs/999') comes back 404, but your catch block doesn't run. Why?", ["fetch only rejects on network errors; a 404 is still a response, so you must check response.ok", "fetch never fails", "HTTP treats 404 as success", "catch only works in Node.js"], 0, "Check the status yourself and throw if it isn't ok."),
                        q("apply", "In a React and Node.js app, where should a secret payment API key live?", ["In the React code, minified", "In localStorage", "In the page URL", "On the server in an environment variable, with the browser calling your server"], 3, "Anything shipped to the browser can be read by anyone."),
                    ],
                ),
                concept(
                    "node-runtime-event-loop", "Node.js and the event loop", minutes=25, skills=["Node.js", "Asynchronous programming"],
                    summary="Node.js runs JavaScript outside the browser on the V8 engine. It uses one main thread and an event loop: slow work such as reading a file or querying a database is handed off, and its callback runs when the result is ready, so a single process can serve thousands of connections. The catch is CPU-heavy work: a long loop blocks the event loop, and every other request waits. Use the asynchronous APIs such as fs/promises, read configuration from process.env, and move heavy computation to worker threads or another service.",
                    points=[
                        "One thread plus an event loop: great for I/O, bad for long CPU work.",
                        "Use async APIs such as fs/promises; the Sync versions block every request.",
                        "Read configuration from process.env and never hard-code secrets.",
                    ],
                    resources=[
                        res("Introduction to Node.js", "https://nodejs.org/learn/getting-started/introduction-to-nodejs", NODE, "docs", 15),
                        res("The Node.js event loop", "https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick", NODE, "docs", 30),
                        res("Node.js (Eloquent JavaScript, chapter 20)", "https://eloquentjavascript.net/20_node.html", ELOQUENT, "book", 45),
                    ],
                    questions=[
                        q("recall", "Which engine runs JavaScript in Node.js?", ["SpiderMonkey", "The JVM", "V8", "CPython"], 2, "Node.js is built on Google's V8 engine."),
                        q("understand", "A route builds a big report in a five-second loop. Why do every other user's requests stall?", ["Node.js serves one user at a time", "The loop blocks the single event-loop thread, so no other callback can run", "The database locks up", "Express sleeps between requests"], 1, "CPU work on the main thread blocks the event loop for everyone."),
                        q("apply", "What's the right way to read a file inside a request handler?", ["await readFile from fs/promises", "fs.readFileSync on every request", "A while loop until the file appears", "child_process.execSync('cat file')"], 0, "The promise-based API lets other requests run while the file loads."),
                    ],
                ),
            ],
            "challenge": challenge(
                "async-job-aggregator", "Build an async job aggregator", minutes=150, skills=["JavaScript", "Node.js", "Asynchronous programming"],
                brief="Write a Node.js script that fetches jobs from two JSON sources in parallel (public APIs or small mock servers), merges and de-duplicates them, copes with either source failing and saves the result to a JSON file.",
                checklist=["Both sources fetched in parallel with Promise.all or Promise.allSettled", "HTTP errors and timeouts handled with a clear message", "Results merged, de-duplicated and saved with fs/promises", "Settings such as the source URLs read from environment variables"],
            ),
        },
        {
            "title": "Node.js and Express APIs",
            "summary": "Build, test and secure a real API.",
            "concepts": [
                concept(
                    "express-apis", "Building APIs with Express", minutes=25, skills=["Node.js", "Express", "REST APIs"],
                    summary="Express is a small, popular web framework for Node.js. You define routes such as app.get('/api/jobs', handler), and each handler reads the request (params, query and body) and sends a response with a status code. Middleware are functions that run in order before your handler: express.json() parses JSON bodies, and others log, authenticate or validate. One error-handling middleware with four arguments, (err, req, res, next), turns thrown errors into clean JSON responses instead of crashes.",
                    points=[
                        "Routes map an HTTP method and a path to a handler: app.post('/api/applications', …).",
                        "Middleware run in order, so express.json() must come before routes that read req.body.",
                        "Return the right status codes (201, 400, 404) and handle errors in one error middleware.",
                    ],
                    resources=[
                        res("Hello world in Express", "https://expressjs.com/en/starter/hello-world.html", EXPRESS, "docs", 10),
                        res("Routing", "https://expressjs.com/en/guide/routing.html", EXPRESS, "docs", 20),
                        res("Using middleware", "https://expressjs.com/en/guide/using-middleware.html", EXPRESS, "docs", 20),
                    ],
                    questions=[
                        q("recall", "What does express.json() do?", ["Sends JSON responses", "Validates JSON schemas", "Converts routes to JSON", "Parses JSON request bodies into req.body"], 3, "It's the body-parsing middleware for JSON requests."),
                        q("understand", "Why must express.json() be registered before your POST routes?", ["Express sorts middleware alphabetically", "Otherwise the server won't start", "Middleware run in order, so the body has to be parsed before the handler reads it", "It's only a style rule"], 2, "Express runs middleware in the order you add them."),
                        q("apply", "A client asks for /api/jobs/abc and no job has that id. What should the API return?", ["404 with a short JSON message", "200 with an empty body", "500 Internal Server Error", "A 301 redirect to /"], 0, "404 says the resource doesn't exist; the message helps the client."),
                    ],
                ),
                concept(
                    "node-testing", "Testing Node.js code and APIs", minutes=20, skills=["Node.js", "Testing"],
                    summary="Node.js ships with a built-in test runner: write tests with test() and assert, then run node --test. Test the logic in plain functions directly, and test the API end to end by starting the app and sending real HTTP requests, for example with the Supertest library. Mock slow or external services such as email and payment providers so tests stay fast and repeatable. Run the tests in CI on every pull request, so a broken change never reaches main.",
                    points=[
                        "node --test runs the built-in test runner; assert checks the results.",
                        "Test pure functions directly and routes over HTTP; mock external services.",
                        "Each test sets up its own data, so tests pass in any order.",
                    ],
                    resources=[
                        res("Discovering Node.js's test runner", "https://nodejs.org/learn/test-runner/introduction", NODE, "docs", 15),
                        res("Using Node.js's test runner", "https://nodejs.org/learn/test-runner/using-test-runner", NODE, "docs", 20),
                        res("Mocking in tests", "https://nodejs.org/learn/test-runner/mocking", NODE, "docs", 20),
                    ],
                    questions=[
                        q("recall", "Which command runs Node.js's built-in test runner?", ["npm build", "node --test", "node --inspect", "npx serve"], 1, "node --test finds and runs your test files."),
                        q("understand", "Why mock the email service in tests?", ["Tests stay fast, free and repeatable, and no real email is sent", "Sending email from tests is illegal", "Mocks find more bugs than real code", "Node.js can't send email"], 0, "Mocks replace slow, costly or unpredictable services."),
                        q("apply", "Your tests pass one at a time but fail when run together. What's the likely cause?", ["The test runner is broken", "The tests are too short", "The Node.js version is too new", "The tests share data or state and depend on their order"], 3, "Give each test its own setup so it doesn't rely on another."),
                    ],
                ),
                concept(
                    "node-security-deploy", "Securing and shipping a Node.js app", minutes=25, skills=["Node.js", "Security"],
                    summary="Most Node.js breaches come from a few mistakes. Validate every input against a schema, and never build SQL by joining strings; use parameterised queries. Keep secrets in environment variables, never in code or Git. Set security headers (the helmet middleware does this), rate-limit login routes and keep dependencies patched with npm audit. In production, serve over HTTPS, log errors without sending stack traces to users, and have the process restart automatically if it crashes.",
                    points=[
                        "Validate input and use parameterised queries; never trust req.body.",
                        "Keep secrets in environment variables and patch dependencies with npm audit.",
                        "In production: HTTPS, security headers, rate limits and no stack traces in responses.",
                    ],
                    resources=[
                        res("Security best practices", "https://nodejs.org/learn/getting-started/security-best-practices", NODE, "docs", 30),
                        res("Production best practices: security", "https://expressjs.com/en/advanced/best-practice-security.html", EXPRESS, "docs", 20),
                        res("Node.js security cheat sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Nodejs_Security_Cheat_Sheet.html", OWASP, "docs", 25),
                    ],
                    questions=[
                        q("recall", "What does npm audit report?", ["Unused variables", "Slow functions", "Known vulnerabilities in your dependencies", "Missing tests"], 2, "It checks installed packages against a vulnerability database."),
                        q("understand", "In production, why send 'Something went wrong' instead of the stack trace?", ["Stack traces are too long for JSON", "Stack traces reveal file paths, libraries and code that help attackers", "Users prefer short messages", "Express can't send stack traces"], 1, "Log the details on the server; show users only what they need."),
                        q("apply", "Your login route is being hammered with password guesses. What's the first fix?", ["Remove the login route", "Log every password tried", "Switch to plain HTTP", "Rate-limit the route, with a lockout or challenge after repeated failures"], 3, "Rate limiting makes guessing slow and noisy."),
                    ],
                ),
            ],
            "challenge": challenge(
                "express-placement-api", "Ship a tested Express API", minutes=240, skills=["Node.js", "Express", "Testing", "Security"],
                brief="Build a REST API with Express for placement drives: list drives, create one and let students apply. Validate input, handle errors in one place, write tests with the built-in runner and deploy it to a free host.",
                checklist=["At least four routes with the right methods and status codes", "Input validated, with a 400 and a helpful message for bad requests", "Tests for the main routes pass with npm test", "Secrets in environment variables and no high-severity npm audit issues", "A live URL and a README with example requests"],
            ),
        },
    ],
}
