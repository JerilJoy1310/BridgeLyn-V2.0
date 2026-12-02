from .helpers import FREE, OWASP, challenge, concept, q, res

ANDROID = ("Android Developers", "CC BY 2.5")
FLUTTER = ("Flutter docs", "CC BY 4.0")
REACT_NATIVE = ("React Native docs", "CC BY 4.0")
APPLE = ("Apple Developer", FREE)

PATH = {
    "slug": "mobile-development",
    "title": "Mobile App Development",
    "track": "Mobile Developer",
    "role_keywords": ["android", "ios", "flutter", "mobile", "react native", "app developer", "kotlin", "swift"],
    "level": "beginner",
    "hours": 26,
    "summary": "Build and ship real Android and iOS apps: native or cross-platform (Kotlin, Swift, Flutter, React Native), layouts, state and navigation, APIs, offline storage, permissions and security, testing, performance, accessibility and publishing.",
    "modules": [
        {
            "title": "Mobile foundations",
            "summary": "Platforms, screens and how apps move between them.",
            "concepts": [
                concept(
                    "mobile-platforms", "Native or cross-platform?", minutes=20, skills=["Mobile development"],
                    summary="Android apps are written natively in Kotlin, and iOS apps in Swift; native code gets every platform feature first and the best performance. Cross-platform frameworks share one codebase across both: Flutter uses the Dart language and draws its own widgets, while React Native uses JavaScript or TypeScript and native components. Many startups pick Flutter or React Native to ship both platforms with one small team, while some large consumer apps keep separate native teams. Pick one stack, learn it well, and know the trade-offs of the others.",
                    points=[
                        "Native: Kotlin for Android, Swift for iOS; the newest features and best performance.",
                        "Cross-platform: Flutter (Dart) or React Native (JavaScript), one codebase for both.",
                        "Choose one stack to go deep in, and understand what the others trade off.",
                    ],
                    resources=[
                        res("Android Basics with Compose", "https://developer.android.com/courses/android-basics-compose/course", ANDROID, "course", 600),
                        res("Flutter learning pathway", "https://docs.flutter.dev/learn/pathway", FLUTTER, "course", 120),
                        res("React Native: get started", "https://reactnative.dev/docs/getting-started", REACT_NATIVE, "docs", 30),
                    ],
                    questions=[
                        q("recall", "Which language does Flutter use?", ["Kotlin", "Swift", "Dart", "Java"], 2, "Flutter apps are written in Dart."),
                        q("understand", "Why might a startup choose a cross-platform framework?", ["One codebase ships to Android and iOS with a smaller team", "Cross-platform apps can't crash", "App stores require it", "It needs no testing"], 0, "Sharing code lets a small team support both platforms."),
                        q("apply", "Your app needs a brand-new iOS feature announced last week. What's the safest choice?", ["Wait five years", "Use only web views", "Write that part natively in Swift, or use a plugin bridge to native code", "Remove the feature from Android too"], 2, "Native code gets new platform features first."),
                    ],
                ),
                concept(
                    "mobile-ui-layouts", "Screens and layouts for small displays", minutes=25, skills=["Mobile development", "UI design"],
                    summary="Modern mobile UI is declarative: you describe what the screen should look like for the current data, and the framework redraws it when the data changes. Jetpack Compose (Android), SwiftUI (iOS) and Flutter widgets all work this way, building screens from small, reusable pieces arranged in rows, columns and stacks. Design for small screens first: one main task per screen, readable text that respects the user's font size, and touch targets of at least 48 by 48 dp on Android (44 by 44 points on iOS). Test on a small phone, in both orientations and with dark mode.",
                    points=[
                        "Declarative UI: describe the screen for the current state, and the framework updates it.",
                        "Build screens from small reusable components in rows, columns and stacks.",
                        "Touch targets of at least 48 dp (44 pt on iOS); respect the user's font size; test small phones.",
                    ],
                    resources=[
                        res("Layouts in Flutter", "https://docs.flutter.dev/ui/layout", FLUTTER, "docs", 30),
                        res("Jetpack Compose", "https://developer.android.com/compose", ANDROID, "docs", 30),
                        res("SwiftUI tutorials", "https://developer.apple.com/tutorials/swiftui", APPLE, "tutorial", 90),
                    ],
                    questions=[
                        q("recall", "What's the minimum recommended touch target on Android?", ["16 by 16 dp", "24 by 24 dp", "100 by 100 dp", "48 by 48 dp"], 3, "48 dp keeps buttons easy to hit with a thumb."),
                        q("understand", "In a declarative UI framework, how does the screen update when data changes?", ["You find each view and change it by hand", "The framework rebuilds the affected parts from the new state", "The app restarts", "The user refreshes the page"], 1, "You change the state; the framework redraws to match."),
                        q("apply", "Your sign-up screen looks fine on a large phone but buttons overflow on a small one. What's the best fix?", ["Make the layout flexible, scrollable where needed, and test on a small screen", "Shrink the font to 8 px", "Tell users to buy a bigger phone", "Hide the buttons"], 0, "Layouts should adapt to the screen, not assume one size."),
                    ],
                ),
                concept(
                    "mobile-state-navigation", "State, lifecycle and navigation", minutes=25, skills=["Mobile development", "App architecture"],
                    summary="Mobile apps are paused, resumed and killed by the operating system, so they must save and restore what the user was doing. State is the data a screen shows; keep it in a view model or state holder, not inside the view, so it survives rotations and is easy to test. Navigation moves between screens on a back stack, and deep links can open a specific screen from a notification or a URL. A clear architecture — UI, then state holders, then a data layer of repositories — keeps a growing app manageable.",
                    points=[
                        "The OS pauses and kills apps; save what matters and restore it.",
                        "Keep state in view models or state holders, not in the views.",
                        "Navigation uses a back stack; deep links open a specific screen.",
                    ],
                    resources=[
                        res("Guide to app architecture", "https://developer.android.com/topic/architecture/intro", ANDROID, "docs", 30),
                        res("The activity lifecycle", "https://developer.android.com/guide/components/activities/activity-lifecycle", ANDROID, "docs", 25),
                        res("State management in Flutter", "https://docs.flutter.dev/data-and-backend/state-mgmt/intro", FLUTTER, "docs", 25),
                    ],
                    questions=[
                        q("recall", "What does the back stack hold?", ["Deleted files", "The screens the user has visited, so Back can return to them", "Crash reports", "App store reviews"], 1, "Back pops the current screen off the stack."),
                        q("understand", "Why keep a form's state in a view model rather than in the view?", ["Views are slower", "View models are required by app stores", "It survives rotation and recreation, and it's easier to test", "It hides data from the user"], 2, "Views are recreated often; the state holder outlives them."),
                        q("apply", "Users lose a half-filled job application when they switch apps and come back. What's the fix?", ["Save the draft state and restore it when the screen returns", "Disable app switching", "Show a warning to finish faster", "Shorten the form to one field"], 0, "Persist in-progress input so the OS can't throw it away."),
                    ],
                ),
            ],
            "challenge": challenge(
                "mobile-job-board-ui", "Build a two-screen job board app", minutes=180, skills=["Mobile development", "UI design", "App architecture"],
                brief="Build a small app in Kotlin, Swift, Flutter or React Native with a job list screen and a job detail screen. Use sample data, keep state in a state holder, and make it work on a small phone, in dark mode and with large text.",
                checklist=["A list screen and a detail screen with working Back navigation", "State kept outside the views and surviving rotation", "Touch targets of at least 48 dp (44 pt), and readable with large text", "Screenshots on a small phone in light and dark mode, plus a GitHub link"],
            ),
        },
        {
            "title": "Data and the device",
            "summary": "Talk to APIs, work offline and use device features safely.",
            "concepts": [
                concept(
                    "mobile-data-apis", "Calling APIs from an app", minutes=25, skills=["Mobile development", "REST APIs"],
                    summary="Most apps fetch data from a server over HTTPS and parse JSON. Network calls must run off the main thread (with coroutines in Kotlin, async/await in Swift, Futures in Flutter or promises in React Native), or the app freezes. Every screen that loads data needs three states: loading, success and error, including 'no connection'. Mobile networks are slow and unreliable, so set timeouts, retry carefully and cache what you can.",
                    points=[
                        "Run network calls off the main thread so the UI never freezes.",
                        "Design loading, success, empty and error states for every screen that fetches data.",
                        "Expect bad networks: timeouts, careful retries and caching.",
                    ],
                    resources=[
                        res("Fetch data from the internet", "https://docs.flutter.dev/cookbook/networking/fetch-data", FLUTTER, "tutorial", 20),
                        res("Networking", "https://reactnative.dev/docs/network", REACT_NATIVE, "docs", 15),
                        res("Data and files", "https://developer.android.com/guide/topics/data", ANDROID, "docs", 20),
                    ],
                    questions=[
                        q("recall", "Why must network calls run off the main thread?", ["Servers require it", "The main thread draws the UI, so blocking it freezes the app", "It uses less data", "It's only a style rule"], 1, "A blocked main thread means a frozen screen and, on Android, an 'app not responding' dialog."),
                        q("understand", "Why design an error state for a screen that loads jobs?", ["Mobile networks fail often, and users need to know what happened and how to retry", "Errors never happen on 5G", "App stores grade error screens", "It makes the app bigger"], 0, "A blank screen gives the user nothing to do."),
                        q("apply", "The job list sometimes spins forever on a train. What helps most?", ["A bigger spinner", "Remove the list", "Ask users to restart their phone", "A timeout, an error with a Retry button, and cached results shown meanwhile"], 3, "Fail clearly, offer a retry, and show what you already have."),
                    ],
                ),
                concept(
                    "mobile-storage-offline", "Local storage and offline use", minutes=20, skills=["Mobile development", "Local storage"],
                    summary="Apps store small settings in key-value storage (DataStore on Android, UserDefaults on iOS, shared_preferences in Flutter) and structured data in a local database such as SQLite, through Room on Android or a similar library. An offline-first app shows cached data immediately, saves the user's changes locally and syncs with the server when the connection returns, resolving conflicts in a clear way. Never store passwords or tokens in plain storage; use the platform's secure storage.",
                    points=[
                        "Key-value storage for small settings; a local database such as SQLite for structured data.",
                        "Offline-first: show cached data, save changes locally, sync when online.",
                        "Secrets and tokens go in Keystore or Keychain-backed secure storage, never in plain files.",
                    ],
                    resources=[
                        res("Data and file storage overview", "https://developer.android.com/training/data-storage", ANDROID, "docs", 20),
                        res("Build an offline-first app", "https://developer.android.com/topic/architecture/data-layer/offline-first", ANDROID, "docs", 30),
                    ],
                    questions=[
                        q("recall", "Which is the right place for a small setting such as 'dark mode on'?", ["Key-value storage such as DataStore or UserDefaults", "A remote database", "A screenshot", "The app's name"], 0, "Key-value storage is built for small settings."),
                        q("understand", "What does 'offline-first' mean?", ["The app only works offline", "The app shows local data first and syncs with the server when it can", "The app never talks to a server", "The app downloads everything at install"], 1, "Local data makes the app usable on bad connections."),
                        q("apply", "Where should an app keep a user's login token?", ["In plain shared preferences", "In a text file on the SD card", "In the platform's secure storage, backed by the Keystore or Keychain", "In the app's source code"], 2, "Secure storage encrypts the token with keys the OS protects."),
                    ],
                ),
                concept(
                    "mobile-permissions-security", "Permissions, privacy and security", minutes=25, skills=["Mobile development", "Mobile security"],
                    summary="Sensitive features such as the camera, location and contacts need the user's permission at run time. Ask only when the feature is used, explain why first, and keep working (with less) if the user says no. Treat the app as public: anyone can unpack it, so never ship API secrets inside it; keep them on your server. Use HTTPS for every request, store tokens in secure storage and follow the OWASP Mobile Application Security Verification Standard (MASVS) as a checklist.",
                    points=[
                        "Ask for permissions in context, explain why, and handle 'no' gracefully.",
                        "Anything in the app package can be extracted, so keep secrets on the server.",
                        "HTTPS everywhere, tokens in secure storage, and MASVS as your checklist.",
                    ],
                    resources=[
                        res("Request runtime permissions", "https://developer.android.com/training/permissions/requesting", ANDROID, "docs", 20),
                        res("Security", "https://reactnative.dev/docs/security", REACT_NATIVE, "docs", 20),
                        res("OWASP MASVS", "https://mas.owasp.org/MASVS/", OWASP, "docs", 30),
                    ],
                    questions=[
                        q("recall", "When should an app ask for camera permission?", ["At install, together with every other permission", "When the user taps the feature that needs the camera", "Never", "After every app update"], 1, "Asking in context makes the reason obvious and the answer more likely to be yes."),
                        q("understand", "Why is putting a secret API key in the app unsafe, even if the code is obfuscated?", ["Keys expire in apps", "App stores publish the code", "Obfuscation makes the app slower", "Anyone can unpack the app and extract the key"], 3, "Treat everything shipped to a device as public."),
                        q("apply", "A user denies location permission. What should the app do?", ["Keep working, for example by letting them type a city, and explain how to enable it later", "Crash", "Ask again every few seconds", "Close the app"], 0, "Degrade gracefully and respect the choice."),
                    ],
                ),
            ],
            "challenge": challenge(
                "offline-job-tracker-app", "Build an offline-ready job tracker", minutes=240, skills=["Mobile development", "REST APIs", "Local storage", "Mobile security"],
                brief="Extend your job app to load jobs from a public or mock API, cache them for offline use and let users save jobs and notes locally. Handle loading, error and offline states, and keep any token in secure storage.",
                checklist=["Jobs loaded from an API off the main thread, with loading and error states", "Cached jobs shown when offline, with a clear 'offline' notice", "Saved jobs and notes stored in a local database", "No secrets in the app package; any token kept in secure storage"],
            ),
        },
        {
            "title": "Shipping apps",
            "summary": "Test, tune and publish to the stores.",
            "concepts": [
                concept(
                    "mobile-testing", "Testing mobile apps", minutes=20, skills=["Mobile development", "Testing"],
                    summary="Test mobile apps in layers. Unit tests check logic such as validators and view models quickly on your computer. Widget or UI tests (Compose testing, XCTest UI tests, Flutter widget tests) check that screens show the right things and respond to taps. A few end-to-end tests run on emulators or real devices to check whole journeys such as sign-in and apply. Phones differ in size, OS version and speed, so also test on a cheap, older Android phone, which is what many of your users carry.",
                    points=[
                        "Many fast unit tests, fewer UI tests, a handful of end-to-end journeys.",
                        "UI tests check what's on screen and what happens on tap.",
                        "Test on a low-end, older Android phone as well as an emulator.",
                    ],
                    resources=[
                        res("Fundamentals of testing Android apps", "https://developer.android.com/training/testing/fundamentals", ANDROID, "docs", 25),
                        res("Testing Flutter apps", "https://docs.flutter.dev/testing/overview", FLUTTER, "docs", 20),
                    ],
                    questions=[
                        q("recall", "Which tests should you have the most of?", ["End-to-end tests on real devices", "Manual tests", "Unit tests", "Screenshot tests"], 2, "Unit tests are fast and cheap, so they form the base."),
                        q("understand", "Why test on an older, low-end Android phone?", ["Many real users have one, and problems with speed and memory show up there first", "Emulators are illegal", "New phones can't run tests", "It's required by Google Play"], 0, "Your users' devices matter more than your own."),
                        q("apply", "You want to check that tapping Apply with an empty form shows an error. Which test fits?", ["A load test", "A UI or widget test that taps the button and checks the message", "A database test", "A manual test once a year"], 1, "UI tests drive the screen like a user would."),
                    ],
                ),
                concept(
                    "mobile-performance-a11y", "Performance and accessibility", minutes=20, skills=["Mobile development", "Accessibility"],
                    summary="Users uninstall slow apps. Aim for a fast start, smooth scrolling (each frame drawn in about 16 ms at 60 frames per second) and modest battery and data use: load lists lazily, resize images, and do heavy work off the main thread. Accessibility means everyone can use the app: give images and icon buttons labels for screen readers (TalkBack and VoiceOver), keep contrast high, support large text and never rely on colour alone. Measure with the platform's profiling tools instead of guessing.",
                    points=[
                        "Fast start, smooth 60 fps scrolling, light on battery and data.",
                        "Label icons and images for TalkBack and VoiceOver; support large text and high contrast.",
                        "Profile before you optimise; lazy lists and resized images fix most problems.",
                    ],
                    resources=[
                        res("App performance guide", "https://developer.android.com/topic/performance/overview", ANDROID, "docs", 20),
                        res("Accessibility in Flutter", "https://docs.flutter.dev/ui/accessibility", FLUTTER, "docs", 20),
                        res("Accessibility", "https://reactnative.dev/docs/accessibility", REACT_NATIVE, "docs", 20),
                    ],
                    questions=[
                        q("recall", "What do TalkBack and VoiceOver do?", ["Translate apps", "Read the screen aloud for people who can't see it", "Compress images", "Record calls"], 1, "They're the screen readers on Android and iOS."),
                        q("understand", "Why does a heart icon button need a text label such as 'Save job'?", ["Icons are slow", "App stores require text", "A screen reader can't describe an unlabelled icon, so blind users won't know what it does", "Labels make the button bigger"], 2, "Labels give assistive technology something to read."),
                        q("apply", "Scrolling a list of 500 jobs with logos stutters. What's the first thing to try?", ["A lazily built list with resized, cached images", "Load all 500 logos at full size up front", "Remove scrolling", "Increase the font size"], 0, "Build only visible rows and don't decode huge images."),
                    ],
                ),
                concept(
                    "mobile-publishing", "Publishing to Google Play and the App Store", minutes=20, skills=["Mobile development", "App publishing"],
                    summary="To publish, you sign a release build with a key you must never lose (Play App Signing can keep it safe), give every release a higher version number and upload it to the store. Both stores review apps against their policies: you need a privacy policy, accurate data-safety or privacy labels, screenshots and a clear description. Release to testers first (internal testing or TestFlight), then roll out gradually to a small percentage of users, watching crash reports before going to everyone.",
                    points=[
                        "Sign releases, keep the key safe and increase the version for every upload.",
                        "Store review needs a privacy policy, honest privacy labels and good screenshots.",
                        "Test with internal testers or TestFlight, then roll out gradually while watching crashes.",
                    ],
                    resources=[
                        res("Build and release an Android app (Flutter)", "https://docs.flutter.dev/deployment/android", FLUTTER, "docs", 30),
                        res("Google Play", "https://developer.android.com/distribute", ANDROID, "docs", 15),
                        res("App Review Guidelines", "https://developer.apple.com/app-store/review/guidelines/", APPLE, "docs", 30),
                    ],
                    questions=[
                        q("recall", "What must change in every new build you upload to a store?", ["The app's name", "The version number", "The icon", "The developer account"], 1, "Stores reject uploads that reuse a version number."),
                        q("understand", "Why roll a release out to 5% of users first?", ["Stores charge less", "It's faster to review", "Users prefer it", "If it crashes, few users are affected and you can halt it"], 3, "A staged rollout limits the blast radius of a bad release."),
                        q("apply", "Your app collects users' email addresses. What do you need before publishing?", ["A privacy policy and accurate data-safety or privacy labels", "Nothing; email is public", "A paid developer plan", "A website with ads"], 0, "Stores require you to declare what data you collect and why."),
                    ],
                ),
            ],
            "challenge": challenge(
                "ship-a-mobile-app", "Ship your app to testers", minutes=240, skills=["Mobile development", "Testing", "Accessibility", "App publishing"],
                brief="Take your job tracker to release quality: add unit and UI tests, fix performance and accessibility issues found with the platform tools, write a privacy policy, and publish a signed build to internal testers on Google Play or TestFlight, or share a signed APK if you can't use a developer account.",
                checklist=["Unit and UI tests passing", "Icon buttons labelled and checked with TalkBack or VoiceOver", "A signed release build with a privacy policy", "At least three testers have installed it and given feedback"],
            ),
        },
    ],
}
