from .helpers import MDN, POSTGRES, SDP, SRE, WIKI, challenge, concept, on_bridgelyn, q, res

PRIMER = "https://github.com/donnemartin/system-design-primer"

PATH = {
    "slug": "system-design",
    "title": "System design",
    "track": "Software Architect",
    "role_keywords": ["architect", "system design", "distributed systems", "sde 2", "sde-2", "sde ii", "senior software", "tech lead", "staff engineer", "principal engineer"],
    "level": "advanced",
    "hours": 26,
    "summary": "Design systems that scale and stay up: load balancing, caching, replication and sharding, queues, consistency and CAP, rate limiting, SLOs, quick estimates and a method for design interviews.",
    "modules": [
        {
            "title": "Scaling building blocks",
            "summary": "The parts every large system is made of.",
            "concepts": [
                concept(
                    "scaling-load-balancing", "Scaling and load balancing", minutes=20, skills=["System design"],
                    summary="Vertical scaling gives one machine more CPU and memory: simple, but it has a ceiling and a single point of failure. Horizontal scaling adds more machines behind a load balancer, which spreads requests (round robin, least connections) and stops sending traffic to unhealthy servers. To scale horizontally, keep application servers stateless and put sessions and files in shared stores.",
                    points=[
                        "Vertical: a bigger machine. Horizontal: more machines behind a load balancer.",
                        "Load balancers use health checks to route around failed servers.",
                        "Stateless app servers, with sessions in Redis or the database, scale out easily.",
                    ],
                    resources=[
                        res("The System Design Primer", PRIMER, SDP, "docs", 120),
                        res("Load balancing (computing)", "https://en.wikipedia.org/wiki/Load_balancing_(computing)", WIKI, "article", 20),
                    ],
                    questions=[
                        q("recall", "What does a load balancer do?", ["Stores the database", "Spreads incoming requests across several servers", "Compresses images", "Writes logs"], 1, "It distributes traffic and skips unhealthy servers."),
                        q("understand", "Why do stateless app servers make horizontal scaling easier?", ["They're cheaper", "Any server can handle any request, so servers can be added or removed freely", "They don't need a network", "They store more data"], 1, "No request depends on a particular server's memory."),
                        q("apply", "On results day, traffic to the placement portal jumps tenfold for two hours. What scales best?", ["One bigger server", "More stateless app servers behind a load balancer, added automatically", "Ask students to come back later", "Turn off logging"], 1, "Autoscaling stateless servers absorbs short spikes."),
                    ],
                ),
                concept(
                    "caching-strategies", "Caching", minutes=20, skills=["System design", "Caching"],
                    summary="A cache keeps a copy of expensive results closer to where they're needed: in the browser, on a CDN, in an in-memory store such as Redis, or inside the application. Cache-aside — read the cache, fall back to the database and store the result — is the common pattern. The hard parts are invalidation and staleness: set time-to-live values, evict least-recently-used entries and decide how stale each piece of data may be.",
                    points=[
                        "Layers: browser, CDN, application cache (such as Redis), database cache.",
                        "Cache-aside: check the cache; on a miss, read the database and fill the cache.",
                        "Every cached value needs a TTL or an invalidation rule.",
                    ],
                    resources=[
                        res("The System Design Primer: cache", PRIMER + "#cache", SDP, "docs", 20),
                        res("HTTP caching", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching", MDN, "docs", 25),
                        res("Cache (computing)", "https://en.wikipedia.org/wiki/Cache_(computing)", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "What is a cache hit?", ["The requested data was found in the cache", "The cache crashed", "The database was updated", "A cache was deleted"], 0, "A hit is served from the cache without the slow source."),
                        q("understand", "Why give cached values a time-to-live?", ["To use more memory", "So stale data expires and gets refreshed", "TTLs make reads slower", "Databases require it"], 1, "TTLs bound how long out-of-date data can be served."),
                        q("apply", "The job-listings page runs the same heavy query thousands of times a minute, and listings change every few minutes. What helps most?", ["Cache the query result in Redis with a short TTL", "Add more columns", "Disable the page", "Cache it forever"], 0, "A short TTL removes repeated work while staying fresh enough."),
                    ],
                ),
                concept(
                    "replication-sharding", "Replication, sharding and choosing a database", minutes=25, skills=["System design", "Databases"],
                    summary="Replication copies data to more servers: read replicas take read traffic, and a standby can take over if the primary fails, though replicas can lag behind. Sharding splits data across servers by a key, such as user id, when one machine can't hold or serve it all — at the cost of harder cross-shard queries. Relational databases give transactions and joins; document, key-value and wide-column stores trade some of that for flexible schemas or scale.",
                    points=[
                        "Read replicas scale reads; replication lag means they can be slightly behind.",
                        "Sharding by a well-spread key scales writes and storage; avoid hot keys.",
                        "Start with a relational database; choose NoSQL for a specific need, not fashion.",
                    ],
                    resources=[
                        res("High availability, load balancing and replication", "https://www.postgresql.org/docs/current/high-availability.html", POSTGRES, "docs", 40),
                        res("Shard (database architecture)", "https://en.wikipedia.org/wiki/Shard_(database_architecture)", WIKI, "article", 15),
                        res("The System Design Primer", PRIMER, SDP, "docs", 120),
                    ],
                    questions=[
                        q("recall", "What does a read replica do?", ["Accepts all writes", "Serves read queries from a copy of the primary's data", "Deletes old data", "Balances network traffic"], 1, "Replicas offload reads from the primary."),
                        q("understand", "A student updates their profile, refreshes, and sees the old version. What's a likely cause?", ["Replication lag: the read went to a replica that hadn't caught up", "The CPU is slow", "The CDN is down", "The browser is offline"], 0, "Reads from a lagging replica can miss a recent write."),
                        q("apply", "You shard students by the first letter of their college's name. Why is that a poor key?", ["Letters are too short", "The load is uneven: some letters have far more students, creating hot shards", "Shard keys must be numbers", "It's fine"], 1, "A good shard key spreads data and traffic evenly."),
                    ],
                ),
            ],
            "challenge": challenge(
                "design-url-shortener", "Design a URL shortener", minutes=150, skills=["System design"],
                brief="Write a design document for a URL shortener that handles 100 million new links a month and ten times as many redirects: requirements, estimates, API, data model, ID generation, caching and how it survives a server failure.",
                checklist=["Functional and non-functional requirements", "Traffic and storage estimates with the working shown", "A diagram with load balancer, services, cache and database", "The trade-offs you considered and why you chose as you did"],
            ),
        },
        {
            "title": "Distributed systems",
            "summary": "When one machine isn't enough.",
            "concepts": [
                concept(
                    "queues-async", "Message queues and asynchronous work", minutes=20, skills=["System design", "Messaging"],
                    summary="Some work shouldn't make the user wait: sending emails, generating PDFs, resizing images. Put a message on a queue and let background workers process it at their own pace. Queues absorb spikes and decouple services, but delivery is usually at-least-once, so consumers must be idempotent, and failing messages need retries with back-off and a dead-letter queue.",
                    points=[
                        "Producers enqueue and workers consume, so the user gets a fast response.",
                        "At-least-once delivery means handlers must be idempotent.",
                        "Retry with exponential back-off; send poison messages to a dead-letter queue.",
                    ],
                    resources=[
                        res("Message queue", "https://en.wikipedia.org/wiki/Message_queue", WIKI, "article", 15),
                        res("The System Design Primer: asynchronism", PRIMER + "#asynchronism", SDP, "docs", 20),
                    ],
                    questions=[
                        q("recall", "What does a message queue let you do?", ["Run work in the background, separately from the request", "Store passwords", "Render HTML", "Replace the database"], 0, "Queues hand work to background workers."),
                        q("understand", "Why must queue consumers be idempotent?", ["Messages may be delivered more than once", "It makes them faster", "Queues sort messages", "Idempotent means encrypted"], 0, "Processing a duplicate must not cause a second effect."),
                        q("apply", "Sending 5,000 placement-drive emails makes the 'Publish' button time out. What's the fix?", ["Publish, enqueue one job per batch of emails and let workers send them", "Make the button bigger", "Send the emails from the browser", "Raise the timeout to an hour"], 0, "The request returns at once and workers do the slow part."),
                    ],
                ),
                concept(
                    "consistency-cap", "Consistency and the CAP theorem", minutes=25, skills=["System design", "Distributed systems"],
                    summary="When a network partition splits a distributed system, it must choose: keep answering and risk returning stale data (availability), or refuse some requests until it can be sure (consistency). That's the core trade-off of the CAP theorem. Many systems choose per feature: a bank balance needs strong consistency, while a like counter or a feed can be eventually consistent and catch up seconds later.",
                    points=[
                        "Partitions happen; during one, choose consistency or availability.",
                        "Strong consistency: every read sees the latest write. Eventual: replicas converge later.",
                        "Choose per feature, based on what stale data would cost users.",
                    ],
                    resources=[
                        res("CAP theorem", "https://en.wikipedia.org/wiki/CAP_theorem", WIKI, "article", 15),
                        res("Eventual consistency", "https://en.wikipedia.org/wiki/Eventual_consistency", WIKI, "article", 10),
                        res("The System Design Primer", PRIMER, SDP, "docs", 120),
                    ],
                    questions=[
                        q("recall", "In CAP, what does P stand for?", ["Performance", "Partition tolerance", "Persistence", "Privacy"], 1, "P is tolerance of network partitions."),
                        q("understand", "What does eventual consistency allow?", ["Replicas may briefly disagree but converge if no new writes arrive", "Data is never stored", "Every read is always current", "Writes are rejected"], 0, "Copies catch up over time."),
                        q("apply", "Which feature most needs strong consistency?", ["The number of likes on a post", "Seats left in a placement test slot", "The 'people you may know' list", "A trending topics list"], 1, "Overbooking seats is a real error; a like count that lags a second is harmless."),
                    ],
                ),
                concept(
                    "rate-limiting", "Rate limiting and back-pressure", minutes=20, skills=["System design", "API design"],
                    summary="Rate limiting caps how many requests a client can make in a period, protecting your service from abuse, bugs and traffic spikes. A token bucket allows short bursts while enforcing an average rate; fixed and sliding windows count requests per period. Reply with HTTP 429 and a Retry-After header, keep the counters in a shared store such as Redis, and have clients retry with exponential back-off and jitter.",
                    points=[
                        "Token bucket: tokens refill at a steady rate, and each request spends one.",
                        "Reply 429 Too Many Requests with a Retry-After header.",
                        "Clients back off exponentially with jitter so retries don't stampede.",
                    ],
                    resources=[
                        res("Rate limiting", "https://en.wikipedia.org/wiki/Rate_limiting", WIKI, "article", 10),
                        res("Token bucket", "https://en.wikipedia.org/wiki/Token_bucket", WIKI, "article", 10),
                        res("429 Too Many Requests", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/429", MDN, "docs", 5),
                    ],
                    questions=[
                        q("recall", "Which HTTP status means 'too many requests'?", ["404", "429", "500", "301"], 1, "429 tells the client to slow down."),
                        q("understand", "Why add random jitter to retry delays?", ["To slow the servers down", "So many clients don't all retry at the same instant", "To encrypt requests", "HTTP requires it"], 1, "Jitter spreads retries out over time."),
                        q("apply", "A login endpoint is being hit by password-guessing scripts. What's a first defence?", ["Rate-limit attempts per account and per IP address", "Remove the login page", "Return 200 for everything", "Log nothing"], 0, "Limiting attempts makes guessing impractical."),
                    ],
                ),
            ],
            "challenge": challenge(
                "design-notification-system", "Design a notification system", minutes=180, skills=["System design", "Messaging"],
                brief="Design how Bridgelyn could send placement alerts to a million students by in-app notification, email and SMS: queues, workers, retries, preferences, rate limits and how you stop duplicate messages.",
                checklist=["Requirements and peak-load estimates", "A diagram with queues, workers and channels", "How retries, idempotency and duplicates are handled", "Per-user preferences and rate limits"],
            ),
        },
        {
            "title": "Designing for real",
            "summary": "Reliability, numbers and a method you can repeat.",
            "concepts": [
                concept(
                    "slos-error-budgets", "SLOs, error budgets and redundancy", minutes=20, skills=["System design", "Reliability"],
                    summary="Reliability starts with a target users care about. A service level indicator (SLI) measures something like the share of requests that succeed in under 300 ms; the service level objective (SLO) sets the target, such as 99.9% over 30 days. The remaining 0.1% is the error budget: while it lasts, ship features; when it's spent, focus on reliability. Redundancy — several instances in several zones — removes single points of failure.",
                    points=[
                        "SLI: what you measure. SLO: the target. SLA: a promise with consequences.",
                        "99.9% a month allows about 43 minutes of downtime; 99.99% about 4.",
                        "Remove single points of failure with redundancy across zones.",
                    ],
                    resources=[
                        res("Service level objectives", "https://sre.google/sre-book/service-level-objectives/", SRE, "book", 30),
                        res("Embracing risk", "https://sre.google/sre-book/embracing-risk/", SRE, "book", 30),
                        res("Single point of failure", "https://en.wikipedia.org/wiki/Single_point_of_failure", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "What is an error budget?", ["Money for fixing bugs", "The amount of unreliability an SLO allows, such as 0.1% of requests", "A list of known errors", "The cost of servers"], 1, "It's the room for failure left by the target."),
                        q("understand", "About how much downtime does a 99.9% monthly availability SLO allow?", ["About 43 minutes", "About 4 minutes", "About 7 hours", "None"], 0, "0.1% of 43,200 minutes in 30 days is about 43 minutes."),
                        q("apply", "Your team has used the whole month's error budget by day 12. What does SRE practice suggest?", ["Ship features faster", "Pause risky launches and spend the effort on reliability until the budget recovers", "Raise the SLO", "Delete the monitoring"], 1, "A spent budget shifts priority to reliability."),
                    ],
                ),
                concept(
                    "estimates-capacity", "Back-of-the-envelope estimates", minutes=20, skills=["System design"],
                    summary="Quick estimates tell you whether a design is even in the right range. Start from users and actions: 10 million daily users each loading 20 pages is 200 million requests a day — about 2,300 a second on average, and several times that at peak. Multiply items by size for storage, and remember rough latencies: memory takes nanoseconds, a round trip within a data centre about half a millisecond, a disk seek milliseconds and a round trip across continents around 150 ms.",
                    points=[
                        "A day has about 86,400 seconds; call it 100,000 for quick sums.",
                        "Peak traffic is often 2–10 times the average; design for the peak.",
                        "Storage = items × size × retention; add replication on top.",
                    ],
                    resources=[
                        res("The System Design Primer: latency numbers", PRIMER + "#latency-numbers-every-programmer-should-know", SDP, "docs", 15),
                        res("Fermi problem", "https://en.wikipedia.org/wiki/Fermi_problem", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "About how many seconds are there in a day?", ["8,640", "86,400", "864,000", "3,600"], 1, "24 × 60 × 60 = 86,400."),
                        q("understand", "Why design for peak traffic rather than the average?", ["The average is hard to compute", "Traffic is uneven, and a system sized for the average falls over at the busiest times", "Peaks never happen", "It's cheaper"], 1, "Users arrive in bursts, not evenly."),
                        q("apply", "One million students each upload a 200 KB résumé. Roughly how much storage is that before replication?", ["About 200 MB", "About 200 GB", "About 2 TB", "About 20 GB"], 1, "10⁶ × 200 KB = 200 × 10⁶ KB, which is about 200 GB."),
                    ],
                ),
                concept(
                    "design-interview-method", "A method for system design interviews", minutes=25, skills=["System design", "Communication"],
                    summary="Design interviews reward a clear process more than a perfect answer. Clarify the requirements and the scale first; estimate the load; sketch the APIs and the data model; draw the high-level design; then go deep on the riskiest part — the bottleneck, the consistency question or the failure case. Name trade-offs out loud, check your design against the requirements, and keep talking so the interviewer can follow and steer.",
                    points=[
                        "Requirements → estimates → API and data model → high-level design → deep dive.",
                        "Say the trade-offs aloud: what you gain and what you give up.",
                        "Finish by checking failure cases and the original requirements.",
                    ],
                    resources=[
                        res("How to approach a system design interview question", PRIMER + "#how-to-approach-a-system-design-interview-question", SDP, "docs", 20),
                        on_bridgelyn("Practise a design question with Jo", "/student/jo"),
                    ],
                    questions=[
                        q("recall", "What should you do first in a system design interview?", ["Draw the database schema", "Clarify the requirements and the expected scale", "Pick a programming language", "Talk about Kubernetes"], 1, "Requirements decide everything that follows."),
                        q("understand", "Why say trade-offs out loud?", ["To fill time", "Interviewers judge your reasoning, and naming trade-offs shows you understand the choices", "It's a formality", "It makes the design simpler"], 1, "Your thinking is what's being assessed."),
                        q("apply", "Halfway through, the interviewer asks what happens if the cache cluster fails. What's a strong answer?", ["'That won't happen.'", "Explain the fallback — reads go to the database behind rate limits while the cache warms up again — and the effect on latency", "Change the topic", "Remove the cache from the design"], 1, "Show you've planned for failure and know its cost."),
                    ],
                ),
            ],
            "challenge": challenge(
                "design-job-feed", "Design a personalised job feed", minutes=200, skills=["System design", "Caching", "Databases"],
                brief="Design a job feed that shows each of 5 million students the openings that match their skills, updated within minutes of a recruiter posting: requirements, estimates, data model, how matching runs, caching and what happens during failures. Present it as a 15-minute walkthrough.",
                checklist=["Requirements and estimates", "Data model and matching approach (on write, on read or hybrid) with reasons", "Caching and freshness strategy", "Failure scenarios and how the design degrades gracefully"],
            ),
        },
    ],
}
