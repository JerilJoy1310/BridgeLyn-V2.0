from .helpers import FREE, GITHUB, POSTGRES, WIKI, challenge, concept, q, res

K8S = ("Kubernetes docs", "CC BY 4.0")

PATH = {
    "slug": "cloud-devops",
    "title": "Cloud & DevOps",
    "track": "DevOps Engineer",
    "role_keywords": ["devops", "cloud", "sre", "site reliability", "platform engineer", "infrastructure", "system administrator", "sysadmin", "aws", "azure", "gcp"],
    "level": "beginner",
    "hours": 24,
    "summary": "Run software reliably: Linux and networking basics, containers and Kubernetes, automated pipelines, cloud fundamentals and the monitoring that keeps it all up.",
    "modules": [
        {
            "title": "Linux and networking",
            "summary": "The ground every server stands on.",
            "concepts": [
                concept(
                    "linux-command-line", "The Linux command line", minutes=20, skills=["Linux"],
                    summary="Servers run Linux, and you manage them from a shell. Move around with pwd, ls and cd; read files with cat and less; search with grep; and chain small tools together with pipes. Permissions decide who can read, write or run each file.",
                    points=[
                        "pwd, ls and cd move around; cat, less and head read files.",
                        "Pipes send one command's output into another: grep error app.log | wc -l.",
                        "chmod and chown change permissions and ownership; avoid doing everything as root.",
                    ],
                    resources=[
                        res("The Linux Command Line", "https://linuxcommand.org/tlcl.php", ("William Shotts", "CC BY-NC-ND 3.0"), "book", 300),
                        res("The Linux command line for beginners", "https://ubuntu.com/tutorials/command-line-for-beginners", ("Ubuntu tutorials", FREE), "article", 60),
                    ],
                    questions=[
                        q("recall", "Which command shows the folder you're in?", ["ls", "pwd", "cd", "cat"], 1, "pwd prints the working directory."),
                        q("understand", "What does grep ERROR app.log | wc -l do?", ["Deletes the errors", "Counts the lines in app.log that contain ERROR", "Renames the log", "Prints the whole log"], 1, "grep keeps matching lines and wc -l counts them."),
                        q("apply", "A deploy script must be executable by its owner. Which command fits?", ["chmod u+x deploy.sh", "rm deploy.sh", "cat deploy.sh", "chown root"], 0, "chmod u+x adds execute permission for the file's owner."),
                    ],
                ),
                concept(
                    "dns-ip-ports", "Networking: DNS, IP addresses and ports", minutes=20, skills=["Networking"],
                    summary="When you open bridgelyn.in, DNS turns the name into an IP address, your browser opens a TCP connection to a port on that address (443 for HTTPS) and TLS encrypts the traffic. Most 'site is down' problems are DNS, a closed port, a firewall or an expired certificate.",
                    points=[
                        "DNS maps names to IP addresses, for example with an A record.",
                        "Ports identify services: 22 SSH, 80 HTTP, 443 HTTPS, 5432 PostgreSQL.",
                        "TLS certificates prove a server's identity and must be renewed before they expire.",
                    ],
                    resources=[
                        res("What is DNS?", "https://www.cloudflare.com/learning/dns/what-is-dns/", ("Cloudflare Learning Center", FREE), "article", 15),
                        res("List of TCP and UDP port numbers", "https://en.wikipedia.org/wiki/List_of_TCP_and_UDP_port_numbers", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "Which port does HTTPS use by default?", ["21", "22", "80", "443"], 3, "HTTPS listens on 443; plain HTTP on 80."),
                        q("understand", "You moved your site to a new IP address, but some users still reach the old one for a while. Why?", ["The server is broken", "DNS answers are cached until their TTL expires", "Browsers block new IPs", "HTTPS is disabled"], 1, "Resolvers cache DNS records for their time-to-live."),
                        q("apply", "Users see 'Your connection is not private' on your site. What do you check first?", ["The CSS", "Whether the TLS certificate has expired or doesn't match the domain", "The database indexes", "The font size"], 1, "Browsers warn when the certificate isn't valid for the site."),
                    ],
                ),
                concept(
                    "ssh-and-keys", "SSH and keys", minutes=15, skills=["Linux", "Networking"],
                    summary="SSH gives you a secure shell on a remote server. Key pairs replace passwords: the private key stays on your machine and the public key goes on the server. Protect private keys like passwords, never paste them into chats or repositories, and replace a key you think has leaked.",
                    points=[
                        "ssh-keygen creates a key pair; install the public key on the server.",
                        "The private key never leaves your machine; give it a passphrase.",
                        "Turn off password login on servers once key login works.",
                    ],
                    resources=[
                        res("Connecting to GitHub with SSH", "https://docs.github.com/en/authentication/connecting-to-github-with-ssh", GITHUB, "docs", 20),
                        res("Secure Shell", "https://en.wikipedia.org/wiki/Secure_Shell", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "Which key do you put on the server?", ["The private key", "The public key", "Both keys", "No key"], 1, "Servers store your public key; the private key stays with you."),
                        q("understand", "Why are keys safer than passwords for SSH?", ["They are shorter", "They resist guessing and the private key never travels to the server", "They don't need a server", "They work without a network"], 1, "Key-based login can't be brute-forced like a weak password."),
                        q("apply", "You pasted your private key into a team chat. What do you do?", ["Delete the message and carry on", "Treat it as leaked: create a new key, install it and remove the old one everywhere", "Change your chat password", "Nothing — chats are private"], 1, "Anything shared is compromised, so replace the key."),
                    ],
                ),
            ],
            "challenge": challenge(
                "harden-a-server", "Set up and harden a small server", minutes=150, skills=["Linux", "Networking"],
                brief="On a free-tier cloud machine or a local virtual machine, create a user, log in with an SSH key, turn off password login, open only the ports you need and serve a page over HTTPS.",
                checklist=["SSH key login works and password login is off", "The firewall allows only ports 22, 80 and 443", "The HTTPS certificate is valid", "Every step written up as a runbook"],
            ),
        },
        {
            "title": "Containers and pipelines",
            "summary": "Package once, deploy automatically.",
            "concepts": [
                concept(
                    "kubernetes-basics", "Kubernetes basics", minutes=25, skills=["Kubernetes", "Docker"],
                    summary="Kubernetes runs containers across many machines. You declare the state you want — say, three copies of the API — and Kubernetes keeps it true: it restarts failed containers, spreads the load and rolls out new versions gradually. Pods run containers, Deployments manage Pods, and Services give them a stable address.",
                    points=[
                        "Declarative: describe what you want in YAML and Kubernetes reconciles.",
                        "Pod = one or more containers; Deployment = replicated, updatable Pods.",
                        "Service = a stable network address in front of changing Pods.",
                    ],
                    resources=[
                        res("Learn Kubernetes Basics", "https://kubernetes.io/docs/tutorials/kubernetes-basics/", K8S, "course", 90),
                        res("Kubernetes concepts", "https://kubernetes.io/docs/concepts/", K8S, "docs", 60),
                    ],
                    questions=[
                        q("recall", "Which object gives a set of Pods a stable network address?", ["Service", "ConfigMap", "Node", "Volume"], 0, "Pods come and go; a Service routes to whichever ones are healthy."),
                        q("understand", "A container crashes at 3 a.m. What does its Deployment do?", ["Nothing until someone wakes up", "Starts a replacement Pod to restore the desired count", "Deletes the cluster", "Shows the crash to users"], 1, "Kubernetes reconciles towards the desired number of replicas."),
                        q("apply", "You want three copies of your API running. What do you set?", ["replicas: 3 in the Deployment", "Three separate clusters", "A bigger Docker image", "Three DNS records by hand"], 0, "replicas declares how many Pods the Deployment keeps running."),
                    ],
                ),
                concept(
                    "ci-cd-pipelines", "CI/CD pipelines", minutes=20, skills=["CI/CD"],
                    summary="Continuous integration runs the build and tests on every change, so problems surface in minutes. Continuous delivery packages each passing build and deploys it without manual steps, often from the main branch. Pipelines make releases boring — which is exactly what you want.",
                    points=[
                        "CI: every push builds and tests the code automatically.",
                        "CD: passing builds are packaged and deployed without manual steps.",
                        "Keep secrets in the pipeline's secret store, never in the repository.",
                    ],
                    resources=[
                        res("GitHub Actions documentation", "https://docs.github.com/en/actions", GITHUB, "docs", 60),
                        res("Continuous integration", "https://en.wikipedia.org/wiki/Continuous_integration", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "What does CI run on every change?", ["Marketing emails", "The build and the automated tests", "Database backups only", "Nothing"], 1, "Continuous integration builds and tests each change."),
                        q("understand", "Why deploy only after the tests pass on main?", ["Skipping tests is faster", "So broken code doesn't reach users", "Tests deploy the code", "main can't hold tests"], 1, "Gating deploys on tests keeps production working."),
                        q("apply", "Your pipeline needs a cloud API key. Where does it go?", ["In the YAML file in the repository", "In the CI system's encrypted secrets", "In the README", "In a commit message"], 1, "Secret stores keep keys out of the code and the logs."),
                    ],
                ),
                concept(
                    "infrastructure-as-code", "Infrastructure as code", minutes=20, skills=["Infrastructure as code", "Cloud"],
                    summary="Infrastructure as code describes servers, networks and databases in files, so you can review, version and recreate them. Tools such as Terraform compare the files with what exists and apply only the differences. Clicking around a console can't be reviewed or repeated.",
                    points=[
                        "Infrastructure lives in version control and is reviewed like code.",
                        "plan shows the changes before apply makes them.",
                        "Recreate environments reliably instead of rebuilding them by hand.",
                    ],
                    resources=[
                        res("Terraform tutorials", "https://developer.hashicorp.com/terraform/tutorials", ("HashiCorp Developer", FREE), "course", 120),
                        res("Infrastructure as code", "https://en.wikipedia.org/wiki/Infrastructure_as_code", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "What does terraform plan do?", ["Deletes everything", "Shows the changes it would make, without making them", "Deploys immediately", "Writes documentation"], 1, "plan previews; apply executes."),
                        q("understand", "Why keep infrastructure in Git?", ["Git makes servers faster", "Changes are reviewed, versioned and repeatable", "Git hosts the servers", "Every cloud requires it"], 1, "Version control brings review and history to infrastructure."),
                        q("apply", "A teammate changed a firewall rule by hand in the console. What's the problem?", ["None", "The code no longer matches reality, so the next apply may undo or clash with it", "The rule is now faster", "Consoles are illegal"], 1, "Manual drift breaks the single source of truth."),
                    ],
                ),
            ],
            "challenge": challenge(
                "ci-cd-pipeline", "Build a CI/CD pipeline", minutes=120, skills=["CI/CD", "Docker"],
                brief="Add a GitHub Actions workflow to a project that runs the tests on every pull request and builds a container image on main, with any secrets kept in repository secrets.",
                checklist=["Tests run on every pull request", "main builds and tags an image", "No secrets in the repository", "A README badge shows the pipeline status"],
            ),
        },
        {
            "title": "Cloud and reliability",
            "summary": "Use the cloud well, and know when things break.",
            "concepts": [
                concept(
                    "cloud-service-models", "Cloud service models", minutes=15, skills=["Cloud"],
                    summary="The cloud rents computing on demand. IaaS gives you virtual machines and networks to manage; PaaS runs your code while the provider manages the servers; SaaS is finished software you simply use. Pay-as-you-go is flexible, so watch costs with budgets and alerts.",
                    points=[
                        "IaaS: you manage the OS and up. PaaS: you manage the app. SaaS: you manage your data and settings.",
                        "Regions matter: location affects speed for users and where data lives.",
                        "Set budgets and alerts before you need them.",
                    ],
                    resources=[
                        res("The NIST Definition of Cloud Computing (SP 800-145)", "https://csrc.nist.gov/pubs/sp/800/145/final", ("NIST", "Public domain"), "paper", 15),
                        res("Cloud computing", "https://en.wikipedia.org/wiki/Cloud_computing", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "In which model do you manage the operating system yourself?", ["SaaS", "PaaS", "IaaS", "None"], 2, "IaaS hands you virtual machines; you run what's on them."),
                        q("understand", "Why does the region you choose matter for an Indian student platform?", ["It changes the site's colours", "It affects speed for users and where personal data is stored", "All regions perform the same", "Only for billing"], 1, "Closer regions are faster, and data location can matter for law and trust."),
                        q("apply", "Your free-plan credits run out next month. What should already be in place?", ["Nothing", "A budget alert and a plan to move to a paid plan", "A new email address", "More servers"], 1, "Budgets and alerts prevent surprise shutdowns and bills."),
                    ],
                ),
                concept(
                    "monitoring-logs-alerts", "Monitoring, logs and alerts", minutes=20, skills=["Monitoring"],
                    summary="You can't fix what you can't see. Collect metrics (numbers over time, such as request rate and errors), logs (events with details) and traces (one request's journey). Alert on symptoms users feel, such as error rate and slowness, not on every CPU blip.",
                    points=[
                        "The golden signals: latency, traffic, errors and saturation.",
                        "Structured logs with request ids make debugging fast.",
                        "Alert on user-facing symptoms and send alerts to someone who can act.",
                    ],
                    resources=[
                        res("Monitoring Distributed Systems — Site Reliability Engineering", "https://sre.google/sre-book/monitoring-distributed-systems/", ("Google SRE book", "CC BY-NC-ND 4.0"), "book", 30),
                        res("Prometheus overview", "https://prometheus.io/docs/introduction/overview/", ("Prometheus docs", FREE), "docs", 15),
                    ],
                    questions=[
                        q("recall", "Which of these is one of the four golden signals?", ["Font size", "Latency", "Number of developers", "Git branches"], 1, "Latency, traffic, errors and saturation."),
                        q("understand", "Why alert on error rate rather than every CPU spike?", ["CPU doesn't matter", "Error rate reflects what users feel, and noisy alerts get ignored", "CPU can't be measured", "It's cheaper"], 1, "Symptom-based alerts are actionable and less noisy."),
                        q("apply", "A student reports a failed booking at 10:42. What helps you find it fastest?", ["Restarting the server", "Searching structured logs by request id or user and time", "Asking the student to try again", "Adding more CPUs"], 1, "Structured, searchable logs point straight to the failing request."),
                    ],
                ),
                concept(
                    "backups-and-recovery", "Backups and disaster recovery", minutes=15, skills=["Cloud", "Monitoring"],
                    summary="Hardware fails, people delete things and whole regions go down. Back up data automatically, keep copies in another location and — most important — test restoring them. The recovery point objective (RPO) is how much data you can afford to lose; the recovery time objective (RTO) is how long you can be down.",
                    points=[
                        "Automate backups and keep at least one copy away from the main server.",
                        "A backup you have never restored is a hope, not a plan.",
                        "RPO: acceptable data loss. RTO: acceptable downtime.",
                    ],
                    resources=[
                        res("Backup and restore", "https://www.postgresql.org/docs/current/backup.html", POSTGRES, "docs", 30),
                        res("Disaster recovery", "https://en.wikipedia.org/wiki/Disaster_recovery", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "What does RPO measure?", ["How fast a site loads", "How much data you can afford to lose", "How many users you have", "How many backups exist"], 1, "The recovery point objective is the acceptable window of data loss."),
                        q("understand", "Nightly backups have never been restored. What's the risk?", ["None", "They may be broken or incomplete, and you won't know until you need them", "They cost too little", "Restores delete data"], 1, "Only a tested restore proves a backup works."),
                        q("apply", "Where should your nightly database dumps live?", ["Only on the same server", "In separate storage, such as an object store in another account or region", "On a USB stick in the office", "In the Git repository"], 1, "Copies in separate storage survive a server failure."),
                    ],
                ),
            ],
            "challenge": challenge(
                "monitor-and-recover", "Monitor and recover a service", minutes=150, skills=["Monitoring", "Cloud"],
                brief="For a small deployed service, add a health endpoint, a dashboard of the golden signals and one alert, and write up a restore of its database from backup that you actually performed.",
                checklist=["The health endpoint checks dependencies", "The dashboard shows latency, traffic, errors and saturation", "One alert is sent to you", "A restore you performed, with timings"],
            ),
        },
    ],
}
