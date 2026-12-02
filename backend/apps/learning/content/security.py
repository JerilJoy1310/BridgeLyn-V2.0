from .helpers import FREE, GITHUB, MDN, NIST, OWASP, WIKI, challenge, concept, q, res

CHEATS = "https://cheatsheetseries.owasp.org/cheatsheets/"

PATH = {
    "slug": "cybersecurity",
    "title": "Cybersecurity foundations",
    "track": "Security Analyst",
    "role_keywords": ["security", "cyber", "cybersecurity", "cyber security", "soc analyst", "penetration", "pentest", "ethical hack", "infosec", "appsec", "vapt"],
    "level": "beginner",
    "hours": 24,
    "summary": "Protect systems and people: threats and the CIA triad, passwords and phishing, cryptography and TLS, the OWASP Top 10, secure sessions, secrets and the supply chain, least privilege, incident response and ethical hacking.",
    "modules": [
        {
            "title": "Security foundations",
            "summary": "How attackers think and where defenders start.",
            "concepts": [
                concept(
                    "cia-threat-modelling", "The CIA triad and threat modelling", minutes=20, skills=["Security"],
                    summary="Security protects confidentiality (only the right people see data), integrity (data isn't changed without permission) and availability (systems work when they're needed). Threat modelling asks four questions early: what are we building, what can go wrong, what will we do about it, and did we do a good job? Thinking like an attacker about assets, entry points and trust boundaries finds problems while they're still cheap to fix.",
                    points=[
                        "Confidentiality, integrity and availability: the CIA triad.",
                        "Threat modelling: what are we building, what can go wrong, what will we do, did it work?",
                        "List assets, entry points and trust boundaries; fix the biggest risks first.",
                    ],
                    resources=[
                        res("Threat modeling cheat sheet", CHEATS + "Threat_Modeling_Cheat_Sheet.html", OWASP, "docs", 25),
                        res("Information security", "https://en.wikipedia.org/wiki/Information_security", WIKI, "article", 20),
                        res("Cybersecurity Framework", "https://www.nist.gov/cyberframework", NIST, "docs", 30),
                    ],
                    questions=[
                        q("recall", "What does the 'I' in the CIA triad stand for?", ["Identity", "Integrity", "Internet", "Inspection"], 1, "Integrity means data isn't changed without permission."),
                        q("understand", "Someone changes their marks in a results database without permission. Which property was broken?", ["Confidentiality", "Integrity", "Availability", "Usability"], 1, "Unauthorised changes break integrity."),
                        q("apply", "When is threat modelling cheapest and most useful?", ["After a breach", "While designing a feature, before it's built", "Only for banks", "Once every ten years"], 1, "Design-time fixes cost far less than fixes after release."),
                    ],
                ),
                concept(
                    "passwords-mfa-phishing", "Passwords, MFA and phishing", minutes=20, skills=["Security"],
                    summary="Most breaches start with people, not code. Long, unique passwords kept in a password manager stop one leak from opening every account, and multi-factor authentication blocks most account takeovers even when a password is stolen. Phishing messages create urgency, impersonate someone you trust and push you to click or share codes: pause, check the sender and the real link, and never share one-time codes. Systems should store passwords only as slow, salted hashes.",
                    points=[
                        "Use unique passwords in a password manager, and turn on MFA everywhere.",
                        "Phishing signs: urgency, a spoofed sender, odd links, requests for codes or money.",
                        "Store passwords with a slow, salted hash such as Argon2 or bcrypt — never as plain text.",
                    ],
                    resources=[
                        res("Password storage cheat sheet", CHEATS + "Password_Storage_Cheat_Sheet.html", OWASP, "docs", 20),
                        res("Multifactor authentication cheat sheet", CHEATS + "Multifactor_Authentication_Cheat_Sheet.html", OWASP, "docs", 20),
                        res("Phishing", "https://en.wikipedia.org/wiki/Phishing", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "What does MFA add to a password?", ["A second proof, such as a code from an app or a security key", "A longer password", "A new username", "Nothing"], 0, "A stolen password alone is no longer enough."),
                        q("understand", "Why should every account have a different password?", ["Websites require it", "A leak from one site can't then unlock your other accounts", "It's faster to type", "It improves Wi-Fi"], 1, "Reused passwords turn one breach into many."),
                        q("apply", "An email 'from the placement cell' says your offer lapses in one hour unless you log in through its link. What do you do?", ["Click quickly", "Don't click; check with the placement cell through a channel you already know", "Forward it to classmates", "Reply with your password"], 1, "Urgency plus a login link is a classic phishing pattern."),
                    ],
                ),
                concept(
                    "crypto-hashing-tls", "Cryptography basics: hashing, encryption and TLS", minutes=25, skills=["Security", "Cryptography"],
                    summary="Hashing turns data into a fixed-size fingerprint that can't be reversed; it's used to check integrity and to store passwords. Symmetric encryption (such as AES) uses one shared key and is fast; asymmetric encryption uses a public and private key pair for key exchange and digital signatures. TLS combines them: certificates prove a server's identity, then both sides agree on keys and encrypt the traffic. Never invent your own cryptography; use well-reviewed libraries.",
                    points=[
                        "Hashing is a one-way fingerprint; encryption is reversible with the right key.",
                        "Symmetric: one shared key, fast. Asymmetric: a public/private pair, used for signatures.",
                        "TLS = certificates + key exchange + encryption. Use proven libraries.",
                    ],
                    resources=[
                        res("Cryptographic hash function", "https://en.wikipedia.org/wiki/Cryptographic_hash_function", WIKI, "article", 20),
                        res("How it works", "https://letsencrypt.org/how-it-works/", ("Let's Encrypt", "CC BY-NC 4.0"), "article", 10),
                        res("Transport Layer Security", "https://en.wikipedia.org/wiki/Transport_Layer_Security", WIKI, "article", 20),
                    ],
                    questions=[
                        q("recall", "Which is one-way, so the input can't be recovered from it?", ["AES encryption", "A cryptographic hash", "Base64 encoding", "ZIP compression"], 1, "Hashes are designed not to be reversible."),
                        q("understand", "What does a TLS certificate prove?", ["That the site is fast", "That the server really controls the domain you're connecting to", "That the site has no bugs", "That your password is strong"], 1, "Certificates bind a public key to a domain."),
                        q("apply", "A teammate wants to write a custom encryption algorithm for the student database. What do you advise?", ["Go ahead", "Use a well-reviewed library and standard algorithms instead", "Use Base64", "Skip encryption"], 1, "Home-made cryptography is almost always breakable."),
                    ],
                ),
            ],
            "challenge": challenge(
                "threat-model-an-app", "Threat-model a student app", minutes=120, skills=["Security"],
                brief="Pick an app you use or built — a hostel portal, an attendance app, a club website — and threat-model it: draw the data flows, list what could go wrong at each trust boundary and propose fixes in priority order.",
                checklist=["A data-flow diagram with trust boundaries", "At least eight threats, each tied to the CIA triad", "Fixes ranked by risk", "Notes on what you would test first"],
            ),
        },
        {
            "title": "Web application security",
            "summary": "The bugs behind most breaches.",
            "concepts": [
                concept(
                    "owasp-injection-access", "Injection and broken access control", minutes=25, skills=["Security", "Web security"],
                    summary="Broken access control tops the OWASP Top 10: users reaching data or actions that aren't theirs, often just by changing an id in a URL. Check permissions on the server for every request; never rely on hiding buttons. Injection happens when input is mixed into a command or query; parameterised queries and an ORM keep data separate from code, so a name like ' OR 1=1 -- is stored as text, not run.",
                    points=[
                        "Check authorisation on the server for every request and every object.",
                        "Use parameterised queries or an ORM; never build SQL by joining strings.",
                        "Validate input, but rely on parameterisation and access checks as the real defence.",
                    ],
                    resources=[
                        res("A01 Broken access control", "https://owasp.org/Top10/A01_2021-Broken_Access_Control/", OWASP, "docs", 20),
                        res("A03 Injection", "https://owasp.org/Top10/A03_2021-Injection/", OWASP, "docs", 20),
                        res("Query parameterization cheat sheet", CHEATS + "Query_Parameterization_Cheat_Sheet.html", OWASP, "docs", 15),
                    ],
                    questions=[
                        q("recall", "Which defence stops SQL injection?", ["Hiding the login button", "Parameterised queries", "A longer URL", "Checks in the browser only"], 1, "Parameters keep input as data, never as SQL."),
                        q("understand", "A student changes /api/offers/101 to /api/offers/102 and sees someone else's offer letter. What failed?", ["Encryption", "Server-side access control", "The CDN", "The font"], 1, "The server never checked who owns offer 102."),
                        q("apply", "Where must the rule 'only recruiters can post jobs' be enforced?", ["In the browser, by hiding the button", "On the server, for every request", "In the CSS", "In the README"], 1, "Anything in the browser can be bypassed."),
                    ],
                ),
                concept(
                    "xss-csrf-sessions", "XSS, CSRF and secure sessions", minutes=25, skills=["Security", "Web security"],
                    summary="Cross-site scripting (XSS) runs an attacker's script in another user's browser, usually through content that wasn't escaped. Frameworks such as React escape output by default, so avoid bypassing that with raw HTML, and add a Content Security Policy to limit the damage. Cross-site request forgery (CSRF) tricks a logged-in browser into sending a request; SameSite cookies and CSRF tokens block it. Keep session cookies HttpOnly and Secure, and let sessions expire.",
                    points=[
                        "XSS: escape output, avoid raw HTML and add a Content Security Policy.",
                        "CSRF: SameSite cookies plus CSRF tokens on requests that change state.",
                        "Session cookies: HttpOnly, Secure and SameSite, with an expiry.",
                    ],
                    resources=[
                        res("Cross-site scripting prevention cheat sheet", CHEATS + "Cross_Site_Scripting_Prevention_Cheat_Sheet.html", OWASP, "docs", 25),
                        res("Cross-site request forgery prevention cheat sheet", CHEATS + "Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html", OWASP, "docs", 25),
                        res("Web security", "https://developer.mozilla.org/en-US/docs/Web/Security", MDN, "docs", 30),
                    ],
                    questions=[
                        q("recall", "Which cookie flag stops JavaScript from reading a session cookie?", ["Secure", "HttpOnly", "Path", "Max-Age"], 1, "HttpOnly hides the cookie from scripts."),
                        q("understand", "Why is rendering user bios as raw HTML risky?", ["It's slower", "A bio could contain a script that runs in other users' browsers (XSS)", "HTML can't show text", "Bios are private"], 1, "Unescaped content becomes executable code."),
                        q("apply", "A malicious page makes logged-in users' browsers submit 'change email' on your site. What blocks it?", ["CSRF tokens and SameSite cookies", "A bigger server", "Longer passwords", "Turning off HTTPS"], 0, "The forged request lacks a valid token and the cookie isn't sent cross-site."),
                    ],
                ),
                concept(
                    "secrets-supply-chain", "Secrets, dependencies and the supply chain", minutes=20, skills=["Security", "DevSecOps"],
                    summary="Modern apps are mostly other people's code. Keep dependencies updated and scanned (with Dependabot, npm audit or pip-audit), pin versions with lock files and remove packages you don't use. Secrets — API keys, database passwords, tokens — belong in a secrets manager or the server's environment, never in code or Git. Turn on secret scanning, and when a secret leaks, revoke it first, then clean up.",
                    points=[
                        "Scan and update dependencies, lock versions and remove unused packages.",
                        "Secrets go in a secrets manager or the environment, never in the repository.",
                        "If a secret leaks: revoke and replace it at once, then clean the history.",
                    ],
                    resources=[
                        res("About Dependabot", "https://docs.github.com/en/code-security/dependabot", GITHUB, "docs", 15),
                        res("About secret scanning", "https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning", GITHUB, "docs", 15),
                        res("Secrets management cheat sheet", CHEATS + "Secrets_Management_Cheat_Sheet.html", OWASP, "docs", 25),
                    ],
                    questions=[
                        q("recall", "Where should a production API key live?", ["In the source code", "In a secrets manager or the server's environment configuration", "In a public README", "In a screenshot"], 1, "Keep secrets out of code and version control."),
                        q("understand", "Why use a lock file such as package-lock.json or poetry.lock?", ["It encrypts the code", "Everyone installs exactly the same versions, and changes show up in review", "It speeds up the internet", "It's only documentation"], 1, "Locked versions make installs repeatable and reviewable."),
                        q("apply", "Dependabot flags a critical vulnerability in a library you use. What comes first?", ["Ignore it", "Check whether you're affected, then update to the fixed version and run the tests", "Delete the repository", "Turn off Dependabot"], 1, "Assess, patch and verify."),
                    ],
                ),
            ],
            "challenge": challenge(
                "juice-shop-fixes", "Find and explain web vulnerabilities safely", minutes=180, skills=["Security", "Web security"],
                brief="Run OWASP Juice Shop — a deliberately insecure practice app — on your own machine. Find at least five vulnerabilities from different OWASP Top 10 categories and, for each, explain the cause and how you would fix it in real code. Never test systems you don't own or have permission to test.",
                checklist=["Juice Shop running locally, not on a shared network", "Five findings from different OWASP categories", "The cause and fix explained for each", "A note on how code review would have caught each one"],
            ),
        },
        {
            "title": "Defend and respond",
            "summary": "Limit the damage, notice attacks and report responsibly.",
            "concepts": [
                concept(
                    "least-privilege-network", "Least privilege and network defence", minutes=20, skills=["Security", "Networking"],
                    summary="Give every person, service and key only the access it needs, for only as long as it needs it. Separate networks so a breach in one place can't reach everything: databases shouldn't be reachable from the internet, and admin panels belong behind a VPN or single sign-on. Firewalls should allow only known-good traffic, and patching systems promptly closes the doors attackers already know about.",
                    points=[
                        "Least privilege: minimum access, time-limited and reviewed regularly.",
                        "Segment networks; keep databases and admin tools off the public internet.",
                        "Default-deny firewalls and prompt patching.",
                    ],
                    resources=[
                        res("Principle of least privilege", "https://en.wikipedia.org/wiki/Principle_of_least_privilege", WIKI, "article", 10),
                        res("Network segmentation", "https://en.wikipedia.org/wiki/Network_segmentation", WIKI, "article", 10),
                        res("Cybersecurity Framework", "https://www.nist.gov/cyberframework", NIST, "docs", 30),
                    ],
                    questions=[
                        q("recall", "What is the principle of least privilege?", ["Give everyone admin access", "Give each user or service only the access it needs", "Use fewer passwords", "Run fewer servers"], 1, "Minimal access limits what a compromise can reach."),
                        q("understand", "Why keep the database off the public internet?", ["It loads faster", "Attackers can't even reach it directly; only the app servers can", "Databases can't use the internet", "It's cheaper"], 1, "Unreachable systems can't be attacked directly."),
                        q("apply", "An intern needs to read reports for two weeks. What access do you give?", ["Full admin, for ever", "Read-only access to the reports, expiring after two weeks", "The shared root password", "No access at all"], 1, "Scope and time-limit the access to the task."),
                    ],
                ),
                concept(
                    "detection-incident-response", "Detection and incident response", minutes=20, skills=["Security", "Incident response"],
                    summary="Assume something will get through, and plan to notice it and respond. Log security events — logins, permission changes, admin actions — centrally, and alert on unusual patterns. When an incident happens: contain it, remove the cause, recover, and learn from it in a blameless review. Know who to call and what you must report before you need to; in India, CERT-In sets rules for reporting cyber incidents.",
                    points=[
                        "Log security events centrally and alert on unusual behaviour.",
                        "Incident steps: prepare, detect, contain, eradicate, recover, learn.",
                        "Keep a contact list and know your reporting duties in advance.",
                    ],
                    resources=[
                        res("Logging cheat sheet", CHEATS + "Logging_Cheat_Sheet.html", OWASP, "docs", 20),
                        res("Incident response recommendations (SP 800-61r3)", "https://csrc.nist.gov/pubs/sp/800/61/r3/final", NIST, "docs", 45),
                        res("CERT-In", "https://www.cert-in.org.in/", ("CERT-In", FREE), "docs", 15),
                    ],
                    questions=[
                        q("recall", "What comes right after detecting an incident?", ["Writing a blog post", "Containing it to stop further damage", "Deleting the logs", "Waiting to see"], 1, "Containment limits the damage first."),
                        q("understand", "Why are post-incident reviews blameless?", ["Nobody is ever at fault", "People share what really happened, so the system gets fixed", "It's faster", "Laws require it"], 1, "Honest accounts lead to real fixes."),
                        q("apply", "You see hundreds of failed logins for one admin account from abroad at 3 a.m. What's a good first move?", ["Ignore it", "Lock or protect the account, check whether any login succeeded and alert the team", "Post about it publicly", "Delete the account's logs"], 1, "Contain, investigate and escalate."),
                    ],
                ),
                concept(
                    "ethical-hacking-disclosure", "Ethical hacking and responsible disclosure", minutes=20, skills=["Security", "Ethical hacking"],
                    summary="Ethical hackers test systems with permission to find weaknesses before criminals do. Without written authorisation, testing someone else's system can be a crime — in India, unauthorised access to computer systems is punishable under the Information Technology Act, 2000. Practise on your own machines and on legal training grounds such as OWASP Juice Shop and OverTheWire. If you find a real vulnerability, report it privately through the organisation's disclosure policy or bug bounty, and give them time to fix it.",
                    points=[
                        "Always get written permission, and stay within the agreed scope.",
                        "Practise legally: your own lab, Juice Shop, OverTheWire wargames and CTFs.",
                        "Report privately through the disclosure policy or security.txt; don't go public first.",
                    ],
                    resources=[
                        res("Bandit wargame", "https://overthewire.org/wargames/bandit/", ("OverTheWire", FREE), "interactive", 120),
                        res("Vulnerability disclosure cheat sheet", CHEATS + "Vulnerability_Disclosure_Cheat_Sheet.html", OWASP, "docs", 20),
                        res("Coordinated vulnerability disclosure", "https://en.wikipedia.org/wiki/Coordinated_vulnerability_disclosure", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "What must you have before testing someone else's system?", ["A fast laptop", "Written permission and an agreed scope", "A VPN", "A hacker name"], 1, "Authorisation is what makes testing legal and ethical."),
                        q("understand", "Why report a vulnerability privately before discussing it publicly?", ["To get famous later", "So the organisation can fix it before attackers use it", "It's faster", "Public reports are illegal everywhere"], 1, "Users stay protected while the fix is made."),
                        q("apply", "Your college portal shows other students' marks if you change a number in the URL. What do you do?", ["Download everyone's marks as proof", "Stop, note what you saw and report it privately to the college's IT team", "Share the trick with friends", "Change your own marks"], 1, "Report without exploiting or spreading it."),
                    ],
                ),
            ],
            "challenge": challenge(
                "incident-runbook", "Write an incident response runbook", minutes=120, skills=["Security", "Incident response"],
                brief="Write a runbook for one realistic incident — a leaked API key, an account taken over by phishing or a defaced website — for a small team: the signals that reveal it, first-hour steps, who to contact, how to recover and the review afterwards. Then run it as a tabletop exercise with a friend.",
                checklist=["Clear first-hour steps, each with an owner", "Contacts and reporting duties listed", "Recovery and verification steps", "Notes from a tabletop run and what you changed"],
            ),
        },
    ],
}
