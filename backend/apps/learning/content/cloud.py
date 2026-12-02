from .helpers import FREE, NIST, challenge, concept, q, res

AWS_DOCS = ("AWS documentation", FREE)
MS_LEARN = ("Microsoft Learn", FREE)
GCP_DOCS = ("Google Cloud docs", "CC BY 4.0")
HASHICORP = ("HashiCorp Developer", FREE)

PATH = {
    "slug": "cloud-computing",
    "title": "Cloud Computing (AWS, Azure & Google Cloud)",
    "track": "Cloud Engineer",
    "role_keywords": ["cloud", "aws", "azure", "gcp", "google cloud", "cloud engineer", "solutions architect"],
    "level": "beginner",
    "hours": 24,
    "summary": "Cloud skills that transfer across AWS, Azure and Google Cloud: core concepts and pricing, IAM, compute, storage, databases, networking, Terraform, well-architected design and how to prepare for certifications.",
    "modules": [
        {
            "title": "Cloud foundations",
            "summary": "What the cloud is, what it costs and who can touch it.",
            "concepts": [
                concept(
                    "cloud-essentials", "What cloud computing is", minutes=20, skills=["Cloud computing"],
                    summary="Cloud computing means renting computing resources over the internet and paying for what you use. NIST names five essentials: on-demand self-service, broad network access, resource pooling, rapid elasticity and measured service. Service models describe how much the provider manages: IaaS gives you virtual machines, PaaS runs your code on a managed platform and SaaS is a finished application. Under the shared responsibility model, the provider secures the cloud itself, and you secure what you put in it: your data, identities and configuration.",
                    points=[
                        "NIST's five essentials: self-service, network access, pooling, elasticity and measured service.",
                        "IaaS → PaaS → SaaS: the provider manages more at each step.",
                        "Shared responsibility: the provider secures the cloud; you secure your data, access and settings.",
                    ],
                    resources=[
                        res("The NIST definition of cloud computing (SP 800-145)", "https://csrc.nist.gov/pubs/sp/800/145/final", NIST, "paper", 15),
                        res("Describe cloud concepts (AZ-900 learning path)", "https://learn.microsoft.com/en-us/training/paths/microsoft-azure-fundamentals-describe-cloud-concepts/", MS_LEARN, "course", 90),
                        res("Shared responsibility model", "https://aws.amazon.com/compliance/shared-responsibility-model/", AWS_DOCS, "article", 10),
                    ],
                    questions=[
                        q("recall", "Which service model gives you virtual machines that you manage yourself?", ["SaaS", "PaaS", "IaaS", "A spreadsheet"], 2, "IaaS hands you the machines; you manage the OS and above."),
                        q("understand", "Under shared responsibility, who must fix a storage bucket left open to the public?", ["The customer who configured it", "The cloud provider", "Nobody; buckets are public by design", "The internet service provider"], 0, "Configuration is the customer's side of the line."),
                        q("apply", "A student team wants to deploy a web app without managing servers or patching an operating system. Which model fits best?", ["IaaS", "Buying a server", "On-premises hosting", "PaaS"], 3, "PaaS runs your code and handles the platform underneath."),
                    ],
                ),
                concept(
                    "cloud-regions-pricing", "Regions, availability zones and cost", minutes=20, skills=["Cloud computing", "Cost management"],
                    summary="Providers run data centres in regions around the world, including Mumbai and Hyderabad in India, and each region has several availability zones: separate facilities with their own power and network. Spread important systems across zones so one failure doesn't take you down, and pick regions near your users and within data-residency rules. Pricing is mostly pay-as-you-go, with discounts for commitments and for spare (spot) capacity. Free tiers are generous but limited, so set a budget alert on day one.",
                    points=[
                        "A region is a geographic area; availability zones are isolated data centres inside it.",
                        "Run critical systems across zones, and choose regions for latency and data rules.",
                        "Pay-as-you-go, commitment discounts and spot capacity; set budget alerts before you build.",
                    ],
                    resources=[
                        res("Regions and availability zones", "https://aws.amazon.com/about-aws/global-infrastructure/regions_az/", AWS_DOCS, "article", 10),
                        res("Geography and regions", "https://cloud.google.com/docs/geography-and-regions", GCP_DOCS, "docs", 15),
                        res("AWS Free Tier", "https://aws.amazon.com/free/", AWS_DOCS, "article", 10),
                    ],
                    questions=[
                        q("recall", "What is an availability zone?", ["A pricing plan", "One or more isolated data centres within a region", "A country", "A type of virtual machine"], 1, "Zones are separate failure domains inside a region."),
                        q("understand", "Why spread an app across two availability zones?", ["It's cheaper", "Zones run faster", "If one zone fails, the other keeps serving", "The law requires it"], 2, "Multiple zones remove a single point of failure."),
                        q("apply", "You're opening a cloud account for a student project. What should you set up before creating anything?", ["A second region", "Reserved instances", "A data warehouse", "MFA on the account and a budget alert"], 3, "Lock the account down and cap surprise costs first."),
                    ],
                ),
                concept(
                    "cloud-iam", "Identity and access management", minutes=25, skills=["Cloud security", "IAM"],
                    summary="Identity and access management (IAM) decides who can do what to which resource. Never use the root or owner account for daily work: protect it with MFA and put it away. Give people and services only the permissions they need (least privilege), grant them through groups and roles rather than one by one, and prefer short-lived role credentials to long-lived access keys. Most cloud breaches start with leaked keys or permissions that were far too broad, not with the provider being hacked.",
                    points=[
                        "Lock away the root account with MFA; use individual identities for daily work.",
                        "Least privilege through groups and roles; review and remove unused access.",
                        "Prefer temporary role credentials, and never commit access keys to Git.",
                    ],
                    resources=[
                        res("Security best practices in IAM", "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html", AWS_DOCS, "docs", 25),
                        res("IAM overview", "https://cloud.google.com/iam/docs/overview", GCP_DOCS, "docs", 20),
                        res("What is Azure role-based access control?", "https://learn.microsoft.com/en-us/azure/role-based-access-control/overview", MS_LEARN, "docs", 15),
                    ],
                    questions=[
                        q("recall", "What does least privilege mean?", ["Grant only the permissions a person or service needs", "Give everyone admin to save time", "Use the root account for everything", "Share one login across the team"], 0, "Fewer permissions mean less damage when something leaks."),
                        q("understand", "Why are temporary role credentials safer than long-lived access keys?", ["They're shorter", "They can't be used from code", "They're free", "If they leak, they expire soon, which limits the damage"], 3, "Short lifetimes shrink the window an attacker has."),
                        q("apply", "A developer pushed an access key to a public GitHub repository. What do you do first?", ["Delete the commit and carry on", "Make the repository private", "Deactivate and rotate the key, then check what it was used for", "Email the team"], 2, "Assume it's compromised: kill it, replace it, investigate."),
                    ],
                ),
            ],
            "challenge": challenge(
                "secure-cloud-account", "Set up a cloud account safely", minutes=90, skills=["Cloud computing", "IAM", "Cost management"],
                brief="Open a free-tier account on AWS, Azure or Google Cloud, or use a sandbox from a free training lab, and set it up the way a company would: MFA on the root account, a separate admin identity for daily work, a read-only role for a teammate and a budget alert. Write a one-page note on what you did and why.",
                checklist=["MFA on the root or owner account, which isn't used day to day", "Access granted through groups or roles, not one by one", "A budget alert at a small amount", "A one-page note explaining each choice, with no keys or secrets in it"],
            ),
        },
        {
            "title": "Core services",
            "summary": "Compute, storage, databases and networks.",
            "concepts": [
                concept(
                    "cloud-compute", "Compute: VMs, containers and serverless", minutes=25, skills=["Cloud computing", "Compute"],
                    summary="Cloud compute comes in three main shapes. Virtual machines (Amazon EC2, Azure Virtual Machines, Compute Engine) give you a whole server to configure. Containers package an app with its dependencies and run on services such as Amazon ECS, Azure Container Apps, Cloud Run or Kubernetes. Serverless functions (AWS Lambda, Azure Functions, Cloud Run functions) run your code only when an event arrives, and you pay per request. Autoscaling adds or removes capacity with demand, so design apps to be stateless: keep sessions and files in shared services, not on one machine.",
                    points=[
                        "VMs for full control, containers for portable apps, serverless for event-driven code.",
                        "Autoscaling adds and removes instances as demand changes.",
                        "Stateless apps scale: keep sessions and uploads in shared storage, not on local disk.",
                    ],
                    resources=[
                        res("Choose an Azure compute service", "https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/compute-decision-tree", MS_LEARN, "docs", 20),
                        res("What is AWS Lambda?", "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html", AWS_DOCS, "docs", 15),
                        res("What is Cloud Run?", "https://cloud.google.com/run/docs/overview/what-is-cloud-run", GCP_DOCS, "docs", 15),
                    ],
                    questions=[
                        q("recall", "Which option runs your code only when an event arrives and bills per request?", ["Virtual machines", "Bare-metal servers", "Serverless functions", "Reserved instances"], 2, "Serverless scales to zero between events."),
                        q("understand", "Why should an app be stateless to autoscale well?", ["Any instance can serve any request, so instances can be added or removed freely", "Stateless apps use less CPU", "Autoscaling deletes databases", "Stateful apps can't run in the cloud"], 0, "State on one machine is lost or stranded when it's removed."),
                        q("apply", "A résumé-parsing job runs a few hundred times a day for a few seconds each. What's cheapest to run it on?", ["A large VM running all day", "A Kubernetes cluster", "A dedicated host", "A serverless function"], 3, "You pay only for those seconds, not for idle hours."),
                    ],
                ),
                concept(
                    "cloud-storage-databases", "Storage and managed databases", minutes=20, skills=["Cloud computing", "Cloud storage"],
                    summary="Object storage (Amazon S3, Azure Blob Storage, Google Cloud Storage) holds files of any size cheaply and serves them over HTTP: résumés, images, backups and data lakes. Block storage is a virtual disk attached to one VM, and file storage is a shared network drive. Managed databases (Amazon RDS, Azure SQL Database, Cloud SQL) run PostgreSQL or MySQL for you, with automated backups, patching and failover. Keep buckets private by default and share files through short-lived signed URLs.",
                    points=[
                        "Object storage for files and data lakes; block storage for VM disks; file storage for shared drives.",
                        "Managed databases handle backups, patching and failover.",
                        "Keep buckets private by default; share with signed, expiring URLs.",
                    ],
                    resources=[
                        res("What is Amazon S3?", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html", AWS_DOCS, "docs", 15),
                        res("Introduction to Azure Storage", "https://learn.microsoft.com/en-us/azure/storage/common/storage-introduction", MS_LEARN, "docs", 20),
                        res("Cloud Storage: product overview", "https://cloud.google.com/storage/docs/introduction", GCP_DOCS, "docs", 15),
                    ],
                    questions=[
                        q("recall", "Which storage type suits millions of uploaded résumés served over HTTP?", ["Object storage", "Block storage", "A VM's local disk", "RAM"], 0, "Object storage is built for many files served over HTTP."),
                        q("understand", "Why choose a managed database over PostgreSQL installed on your own VM?", ["It's always free", "It supports more SQL", "The provider handles backups, patching and failover", "It never goes down"], 2, "You trade some control for far less operational work."),
                        q("apply", "Recruiters need to download a student's résumé from a private bucket. What's the safe way?", ["Make the bucket public", "Email the bucket's password", "Copy the file to a public website", "Generate a short-lived signed URL"], 3, "A signed URL grants access to one file for a short time."),
                    ],
                ),
                concept(
                    "cloud-networking", "VPCs, subnets and load balancers", minutes=25, skills=["Cloud computing", "Networking"],
                    summary="A virtual private cloud (a VPC, or a VNet on Azure) is your own isolated network in the cloud. Split it into public subnets for things the internet must reach, such as load balancers, and private subnets for app servers and databases. Security groups and firewall rules allow only the ports you need, from only the sources you need. A load balancer spreads traffic across healthy instances, a CDN caches content close to users, and DNS ties your domain name to it all.",
                    points=[
                        "Public subnets for the edge; private subnets for apps and databases.",
                        "Allow only needed ports from needed sources; never open a database to 0.0.0.0/0.",
                        "Load balancers spread traffic across healthy instances; CDNs cache near users.",
                    ],
                    resources=[
                        res("What is Amazon VPC?", "https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html", AWS_DOCS, "docs", 15),
                        res("What is Azure Virtual Network?", "https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-overview", MS_LEARN, "docs", 15),
                        res("VPC overview", "https://cloud.google.com/vpc/docs/overview", GCP_DOCS, "docs", 20),
                    ],
                    questions=[
                        q("recall", "Where should a production database sit?", ["In a public subnet", "On a laptop", "In a private subnet, reachable only from the app servers", "Behind a CDN"], 2, "Private subnets have no direct route from the internet."),
                        q("understand", "Why put a load balancer in front of three app servers?", ["It spreads traffic and stops sending requests to an unhealthy server", "It encrypts the database", "It makes the servers cheaper", "It replaces DNS"], 0, "Health checks plus distribution keep the app up."),
                        q("apply", "A security group allows port 5432 from 0.0.0.0/0. What's the risk, and the fix?", ["None; it's fine", "It blocks the app, so open more ports", "Port 5432 is for HTTP", "The database is open to the whole internet; allow it only from the app servers' security group"], 3, "5432 is PostgreSQL; only the app tier should reach it."),
                    ],
                ),
            ],
            "challenge": challenge(
                "deploy-three-tier-app", "Deploy a three-tier app on the cloud", minutes=240, skills=["Cloud computing", "Networking", "Cloud storage"],
                brief="Deploy a small web app on AWS, Azure or Google Cloud using free-tier or free-credit resources: the app on a VM, container or serverless service, a managed database in a private subnet and uploads in a private bucket shared through signed URLs. Draw the architecture, and tear it all down when you're done.",
                checklist=["An architecture diagram showing the public and private parts", "The database isn't reachable from the internet", "Files kept in private object storage and shared through signed URLs", "A budget alert set, and every resource deleted afterwards"],
            ),
        },
        {
            "title": "Building well",
            "summary": "Infrastructure as code, good architecture and certifications.",
            "concepts": [
                concept(
                    "cloud-iac", "Infrastructure as code with Terraform", minutes=25, skills=["Terraform", "Infrastructure as code"],
                    summary="Clicking around a console is fine for learning, but teams describe infrastructure in code so it can be reviewed, versioned and recreated. Terraform describes resources in HCL files: terraform plan shows what will change and terraform apply makes it so. Terraform records what it created in a state file, which teams keep in shared, locked remote storage and never in Git, because it can contain secrets. Modules package repeated patterns, so the same code can build matching dev and production environments.",
                    points=[
                        "Write infrastructure as code and review it in pull requests, like app code.",
                        "terraform plan previews changes; terraform apply makes them.",
                        "Keep state in locked remote storage, not in Git; reuse patterns with modules.",
                    ],
                    resources=[
                        res("What is Terraform?", "https://developer.hashicorp.com/terraform/intro", HASHICORP, "docs", 10),
                        res("Get started with Terraform on AWS", "https://developer.hashicorp.com/terraform/tutorials/aws-get-started", HASHICORP, "tutorial", 60),
                        res("Terraform state", "https://developer.hashicorp.com/terraform/language/state", HASHICORP, "docs", 15),
                    ],
                    questions=[
                        q("recall", "Which Terraform command previews changes without making them?", ["terraform apply", "terraform plan", "terraform destroy", "terraform init"], 1, "plan compares your code with the real resources and shows the difference."),
                        q("understand", "Why keep Terraform state out of Git?", ["Git can't store JSON", "State is too small to matter", "It can contain secrets, and it must be locked so two people don't apply at once", "Terraform deletes Git repositories"], 2, "Remote state gives you locking and keeps secrets out of history."),
                        q("apply", "You need matching dev and production environments. What's the infrastructure-as-code way?", ["Click through the console twice, carefully", "Copy screenshots of the settings", "Ask the provider to clone it", "Use one Terraform module twice with different variables"], 3, "One definition, two sets of inputs, no drift."),
                    ],
                ),
                concept(
                    "cloud-well-architected", "Designing well-architected systems", minutes=20, skills=["Cloud architecture"],
                    summary="AWS, Azure and Google Cloud each publish a well-architected framework, and they share the same core pillars: operational excellence, security, reliability, performance efficiency and cost optimisation, with sustainability as a further concern. In practice that means automating deployments, encrypting data and limiting access, spreading across zones with tested backups, right-sizing resources and scaling with demand, and switching off what you don't use. Architecture is about trade-offs, so write down what you chose and why.",
                    points=[
                        "Core pillars: operations, security, reliability, performance and cost, plus sustainability.",
                        "Design for failure: multiple zones, health checks and tested backups.",
                        "Right-size, autoscale, switch off idle resources, and record your trade-offs.",
                    ],
                    resources=[
                        res("AWS Well-Architected Framework", "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html", AWS_DOCS, "docs", 30),
                        res("Azure Well-Architected Framework", "https://learn.microsoft.com/en-us/azure/well-architected/", MS_LEARN, "docs", 30),
                        res("Google Cloud Well-Architected Framework", "https://cloud.google.com/architecture/framework", GCP_DOCS, "docs", 30),
                    ],
                    questions=[
                        q("recall", "Which of these is a pillar in the providers' well-architected frameworks?", ["Marketing", "Recruiting", "Branding", "Reliability"], 3, "Reliability sits alongside security, cost, performance and operations."),
                        q("understand", "Why does reliability call for tested backups, not just backups?", ["A backup that fails to restore doesn't protect you", "Backups are expensive", "Testing makes backups faster", "Providers require it"], 0, "You only know a backup works once you've restored it."),
                        q("apply", "A dev environment runs all day and night but is used only in office hours. Which pillar's advice applies first?", ["Security", "Reliability", "Cost optimisation: schedule it to stop out of hours", "Performance efficiency"], 2, "Idle resources are the easiest cost to cut."),
                    ],
                ),
                concept(
                    "cloud-certifications", "Cloud certifications and how to prepare", minutes=15, skills=["Cloud computing", "Career planning"],
                    summary="Certifications don't replace projects, but they show recruiters you've covered the basics, and many cloud job posts list them. Each provider has a foundational exam (AWS Certified Cloud Practitioner, Microsoft Azure Fundamentals AZ-900 and Google Cloud Digital Leader) and associate exams that test hands-on skill, such as AWS Solutions Architect – Associate, Azure Administrator (AZ-104) and Google Associate Cloud Engineer. Prepare with the providers' free training and labs, build one small project per exam area, and check the current exam guide, fee and any student offers before you book.",
                    points=[
                        "Foundational: AWS Cloud Practitioner, AZ-900 and Google Cloud Digital Leader.",
                        "Associate: AWS Solutions Architect – Associate, AZ-104 and Google Associate Cloud Engineer.",
                        "Pair every certificate with a real project, and check the current exam guide and fee first.",
                    ],
                    resources=[
                        res("AWS Certification", "https://aws.amazon.com/certification/", AWS_DOCS, "article", 10),
                        res("Microsoft Certified: Azure Fundamentals", "https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/", MS_LEARN, "article", 10),
                        res("Google Cloud certification", "https://cloud.google.com/learn/certification", GCP_DOCS, "article", 10),
                    ],
                    questions=[
                        q("recall", "Which is Microsoft's foundational Azure exam?", ["AZ-104", "AZ-900", "SAA-C03", "Associate Cloud Engineer"], 1, "AZ-900 is Azure Fundamentals; AZ-104 is the administrator exam."),
                        q("understand", "Why pair a certificate with a project?", ["A project shows you can apply the knowledge, which is what interviews test", "Certificates expire straight away", "Projects replace the exam", "Recruiters can't read certificates"], 0, "Proof of doing beats proof of passing."),
                        q("apply", "You've never used the cloud and have six weeks. What's a sensible first goal?", ["A professional-level architect exam", "Three associate exams at once", "Buying a certificate without studying", "A foundational exam plus one small deployed project"], 3, "Start with the basics and build something real alongside."),
                    ],
                ),
            ],
            "challenge": challenge(
                "terraform-your-stack", "Rebuild your stack with Terraform", minutes=240, skills=["Terraform", "Infrastructure as code", "Cloud architecture"],
                brief="Recreate the app from the previous project with Terraform: network, compute, database and storage defined in code, applied from a pull request and destroyed with one command. Write a short decision record about one trade-off you made.",
                checklist=["Every resource defined in Terraform and created with terraform apply", "State in remote storage, not in Git, and no secrets in the code", "terraform destroy removes everything cleanly", "A short decision record explaining one trade-off, such as cost against availability"],
            ),
        },
    ],
}
