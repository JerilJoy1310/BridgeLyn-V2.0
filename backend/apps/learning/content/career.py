from .helpers import GITHUB, OPENSTAX, WIKI, challenge, concept, on_bridgelyn, q, res

TIH = ("Tech Interview Handbook", "MIT")
UMN = ("University of Minnesota Libraries", "CC BY-NC-SA 4.0")
COLLEGE_SUCCESS = "https://openstax.org/details/books/college-success"
BUSINESS_COMMS = "https://open.lib.umn.edu/businesscommunication/"

PATH = {
    "slug": "career-readiness",
    "title": "Career Readiness",
    "track": "Every role",
    # Empty: it suits everyone, so it's recommended on readiness, not on role.
    "role_keywords": [],
    "level": "beginner",
    "hours": 12,
    "summary": "Turn skills into offers: an ATS-friendly résumé, a portfolio people trust, interviews you can prepare for, and the workplace habits teams value.",
    "modules": [
        {
            "title": "Get noticed",
            "summary": "A résumé, profile and outreach that get you shortlisted.",
            "concepts": [
                concept(
                    "ats-friendly-resume", "An ATS-friendly résumé", minutes=15, skills=["Résumé writing"],
                    summary="Most companies screen résumés with an applicant tracking system before a person reads them. Use a simple one-column layout, standard headings and the keywords from the job description, and start each bullet with what you achieved — with numbers where you can.",
                    points=[
                        "One column, standard headings (Education, Experience, Projects, Skills), no text inside images.",
                        "Mirror the job description's keywords, honestly.",
                        "Bullets: action verb + what you did + a measurable result.",
                    ],
                    resources=[
                        on_bridgelyn("Score your résumé with the ATS checker", "/student/ats"),
                        res("Résumé guide", "https://www.techinterviewhandbook.org/resume/", TIH, "article", 20),
                    ],
                    questions=[
                        q("recall", "Why avoid putting key text inside images on a résumé?", ["Images look old-fashioned", "An ATS can't read text inside images", "Images are too colourful", "Recruiters dislike pictures"], 1, "Parsers read text; text in images is invisible to them."),
                        q("understand", "Which bullet is strongest?", ["Responsible for the college website", "Worked on many things", "Rebuilt the college placement site in React, cutting load time by 60% for 4,000 students", "Good at websites"], 2, "Action, specifics and a measurable result."),
                        q("apply", "A job lists 'PostgreSQL' and 'REST APIs', and you used both in a project. What do you do?", ["Leave them out", "Name them in the project bullet where you actually used them", "Add them in white text", "List them ten times"], 1, "Use the real keywords honestly, where they apply."),
                    ],
                ),
                concept(
                    "portfolio-people-trust", "A portfolio people trust", minutes=15, skills=["Professional networking", "Résumé writing"],
                    summary="Recruiters trust what they can check. Show two or three real projects with a live link or a repository, a short README that explains the problem, your role and the result, and verified evidence where you can get it. A clear GitHub profile README and a complete Bridgelyn profile do this work for you.",
                    points=[
                        "Quality over quantity: two or three solid projects beat ten tutorials.",
                        "Each project: the problem, your role, the tech used and a result.",
                        "Get projects and skills verified so the evidence speaks for you.",
                    ],
                    resources=[
                        on_bridgelyn("Add a project to your showcase", "/student/showcase"),
                        on_bridgelyn("Get a skill or project verified", "/verification"),
                        res("Managing your profile README", "https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/managing-your-profile-readme", GITHUB, "docs", 10),
                    ],
                    questions=[
                        q("recall", "What should every portfolio project's README explain?", ["Only the tech stack", "The problem, your role, the approach and the result", "Your hobbies", "Nothing — code speaks for itself"], 1, "Context makes the work understandable in a minute."),
                        q("understand", "Why do verified projects carry more weight than self-declared skills?", ["They look nicer", "Someone checked them, so they are evidence rather than claims", "They have more words", "Recruiters can't read claims"], 1, "Verification turns a claim into proof."),
                        q("apply", "You have 12 tutorial clones and 2 original projects. What do you feature?", ["All 14", "The 2 original projects, done well", "Only the tutorials", "None"], 1, "Original, well-explained work shows real ability."),
                    ],
                ),
                concept(
                    "networking-outreach", "Networking and outreach", minutes=10, skills=["Professional networking", "Communication"],
                    summary="Many opportunities come through people. Reach out with short, specific messages: who you are, why them, and one small ask, such as a 15-minute chat. Give before you take — share a useful link, a project or a thank-you — and follow up politely once.",
                    points=[
                        "Short and specific: one paragraph, one clear ask.",
                        "Personalise it: mention their work or a shared interest.",
                        "Follow up once after a week, then let it go.",
                    ],
                    resources=[
                        on_bridgelyn("Find a verified mentor", "/student/mentors"),
                        res("Business Communication for Success", BUSINESS_COMMS, UMN, "book", 120),
                    ],
                    questions=[
                        q("recall", "What's the best first ask in a cold message?", ["A job offer", "A short, specific chat or question", "A referral before saying hello", "Money"], 1, "Small, specific asks get replies."),
                        q("understand", "Why mention the person's work in your message?", ["Flattery always works", "It shows genuine interest rather than a mass message", "It makes the message longer", "It's required"], 1, "Personalisation signals real interest."),
                        q("apply", "There's no reply after a week. What now?", ["Send five more messages today", "Send one short, polite follow-up", "Post about them publicly", "Give up on networking"], 1, "One courteous follow-up is appropriate."),
                    ],
                ),
            ],
            "challenge": challenge(
                "proof-pack", "Build your proof pack", minutes=120, skills=["Résumé writing"],
                brief="Improve your résumé until the Bridgelyn ATS score is 80 or more, publish two showcase projects with READMEs, and request verification for one skill.",
                checklist=["An ATS score of 80 or more", "Two showcase projects with READMEs", "One verification request submitted", "Profile complete, with your target role"],
            ),
        },
        {
            "title": "Interview",
            "summary": "Prepare for behavioural and technical rounds.",
            "concepts": [
                concept(
                    "star-method", "Behavioural answers with STAR", minutes=15, skills=["Interviewing", "Communication"],
                    summary="Behavioural questions ('Tell me about a time when…') test how you work. Answer with STAR: the Situation, your Task, the Actions you took and the Result. Prepare five stories — a challenge, a failure, a conflict, leading others and a success — and adapt them to each question.",
                    points=[
                        "Situation and task in two sentences; spend most of the time on actions.",
                        "Say 'I', not just 'we', to show your own part.",
                        "End with a measurable result and what you learned.",
                    ],
                    resources=[
                        res("Situation, task, action, result", "https://en.wikipedia.org/wiki/Situation,_task,_action,_result", WIKI, "article", 5),
                        res("Behavioural interviews", "https://www.techinterviewhandbook.org/behavioral-interview/", TIH, "article", 20),
                    ],
                    questions=[
                        q("recall", "What does the A in STAR stand for?", ["Answer", "Action", "Attitude", "Achievement"], 1, "Situation, Task, Action, Result."),
                        q("understand", "Why say 'I' rather than 'we' in your answer?", ["To sound confident", "Interviewers need to know your specific contribution", "'We' is rude", "It's shorter"], 1, "They're assessing you, not your team."),
                        q("apply", "Asked about a failure, which answer is best?", ["'I've never failed.'", "A real failure, what you did about it and what you changed afterwards", "Blaming a teammate", "A story about someone else"], 1, "Ownership and learning are what the question looks for."),
                    ],
                ),
                concept(
                    "technical-interviews", "Technical interviews: thinking aloud", minutes=20, skills=["Interviewing"],
                    summary="Technical rounds test how you solve problems, not just whether you finish. Clarify the question and its constraints, talk through a simple approach first, then improve it, write clean code, test it with examples and state its time and space complexity.",
                    points=[
                        "Clarify the inputs, outputs and edge cases before coding.",
                        "Brute force first, then optimise, and say your trade-offs aloud.",
                        "Test with examples, including empty and extreme inputs.",
                    ],
                    resources=[
                        res("Coding interview preparation", "https://www.techinterviewhandbook.org/coding-interview-prep/", TIH, "article", 30),
                        on_bridgelyn("Practise interview questions with Jo", "/student/jo"),
                    ],
                    questions=[
                        q("recall", "What should you do before writing code in an interview?", ["Start typing immediately", "Clarify the problem, the inputs and the edge cases", "Ask for the answer", "Write tests for the interviewer"], 1, "Clarifying stops you solving the wrong problem."),
                        q("understand", "Why mention a brute-force solution first?", ["It's the final answer", "It gives a working baseline and frames the optimisation", "Interviewers prefer slow code", "It saves typing"], 1, "A correct baseline earns credit and guides the improvement."),
                        q("apply", "Your function works on the example. What next?", ["Say 'done'", "Test edge cases such as an empty list and very large inputs, then state the complexity", "Delete it", "Rewrite it in another language"], 1, "Edge cases and complexity complete a strong answer."),
                    ],
                ),
                concept(
                    "mock-interviews", "Mock interviews and feedback", minutes=10, skills=["Interviewing"],
                    summary="Practice under realistic conditions is the fastest way to improve. Book mock interviews with mentors or peers, record yourself if you can, and keep a log of feedback. Fix one or two habits at a time, such as rambling or skipping edge cases, then practise again.",
                    points=[
                        "Simulate the real thing: timed, spoken aloud, with an interviewer.",
                        "Keep a feedback log and track the issues that repeat.",
                        "Improve one or two habits per round.",
                    ],
                    resources=[
                        on_bridgelyn("Book a mock interview with a verified mentor", "/student/mentors"),
                        on_bridgelyn("Practise with Jo", "/student/jo"),
                    ],
                    questions=[
                        q("recall", "What's the main benefit of a mock interview?", ["It replaces the real interview", "Realistic practice with feedback, before it counts", "It guarantees an offer", "It tests your memory"], 1, "Practice plus feedback builds skill and calm."),
                        q("understand", "Why keep a feedback log across mock interviews?", ["To show off", "To spot the habits that keep repeating", "Mentors require it", "It's a legal record"], 1, "Patterns tell you what to fix first."),
                        q("apply", "Three mentors say you ramble. What do you practise?", ["Talking faster", "Answering in a structure such as STAR, within two minutes", "Using more jargon", "Avoiding eye contact"], 1, "Structure and time limits fix rambling."),
                    ],
                ),
            ],
            "challenge": challenge(
                "three-mock-interviews", "Do three mock interviews", minutes=180, skills=["Interviewing"],
                brief="Book three mock interviews with mentors or peers, log the feedback after each, and write a short note on what changed between the first and the third.",
                checklist=["Three sessions completed", "Feedback logged after each one", "Two habits improved, with examples", "A mentor endorsement requested"],
            ),
        },
        {
            "title": "Work-ready",
            "summary": "The habits that make you the person teams want.",
            "concepts": [
                concept(
                    "workplace-communication", "Workplace communication", minutes=10, skills=["Communication"],
                    summary="Clear writing saves everyone time. Lead with the point, make the ask explicit, keep it short and use a subject line that says what the email is for. In meetings, prepare, listen and confirm the next steps in writing afterwards.",
                    points=[
                        "Bottom line up front: the point or the ask in the first two lines.",
                        "One email, one topic, and a subject line that names it.",
                        "End meetings with owners and dates, then send a short summary.",
                    ],
                    resources=[
                        res("Business Communication for Success", BUSINESS_COMMS, UMN, "book", 120),
                        res("College Success", COLLEGE_SUCCESS, OPENSTAX, "book", 180),
                    ],
                    questions=[
                        q("recall", "Where should the main point of a work email go?", ["At the end", "In the first line or two", "In an attachment", "In the signature"], 1, "Busy readers need the point immediately."),
                        q("understand", "Why send a summary after a meeting?", ["To fill inboxes", "So everyone shares the same record of decisions, owners and dates", "The law requires it", "To prove you attended"], 1, "Written follow-ups prevent misunderstandings."),
                        q("apply", "Which subject line is best?", ["Hi", "Urgent!!!", "Decision needed by Fri: mentor session pricing", "Re: Re: Fwd: stuff"], 2, "It names the topic, the ask and the deadline."),
                    ],
                ),
                concept(
                    "teamwork-feedback", "Teamwork and feedback", minutes=10, skills=["Teamwork", "Communication"],
                    summary="Teams do better when people share context, ask for help early and give feedback that is specific and kind. Describe the situation, the behaviour and its impact, then suggest a change. When you receive feedback, listen, say thanks and decide what to act on.",
                    points=[
                        "Situation–Behaviour–Impact keeps feedback specific and fair.",
                        "Raise blockers early: on day one, not as a surprise on day ten.",
                        "Receive feedback with curiosity, not defence.",
                    ],
                    resources=[
                        res("Organizational Behavior", "https://openstax.org/details/books/organizational-behavior", OPENSTAX, "book", 240),
                        res("College Success", COLLEGE_SUCCESS, OPENSTAX, "book", 60),
                    ],
                    questions=[
                        q("recall", "What does SBI stand for in feedback?", ["Skill, Behaviour, Intent", "Situation, Behaviour, Impact", "Speak, Breathe, Improve", "Summary, Background, Idea"], 1, "It anchors feedback in specifics."),
                        q("understand", "Why raise a blocker early?", ["To avoid work", "The team can adjust before a deadline is missed", "Managers like messages", "It's a rule"], 1, "Early signals leave time to solve problems."),
                        q("apply", "A teammate's pull requests often lack tests. How do you raise it?", ["Complain to others", "'In the last two PRs, tests were missing, which let a bug reach users. Could we add them before review?'", "Reject every PR silently", "Say nothing"], 1, "Specific, kind, and focused on impact and a next step."),
                    ],
                ),
                concept(
                    "time-management", "Time management and focus", minutes=10, skills=["Time management"],
                    summary="Plan your week around outcomes, not hours. Break big goals into small tasks, block focused time on your calendar, protect it from notifications, and review each week what worked. A little daily practice beats occasional all-nighters for both learning and work.",
                    points=[
                        "Turn each goal into its next concrete task.",
                        "Time-block focused work; batch messages and email.",
                        "A weekly review shows what to drop, delegate or do next.",
                    ],
                    resources=[
                        res("College Success — time management", COLLEGE_SUCCESS, OPENSTAX, "book", 45),
                        on_bridgelyn("Track your streak and weekly minutes in Learn", "/learn"),
                    ],
                    questions=[
                        q("recall", "What is time-blocking?", ["Blocking people on social media", "Reserving calendar time for specific focused work", "Working without breaks", "Ignoring deadlines"], 1, "It protects time for important work."),
                        q("understand", "Why is 20 minutes a day often better than 3 hours once a week for learning?", ["It isn't", "Spaced, regular practice improves retention", "Short sessions are easier to skip", "Weekly sessions are banned"], 1, "Spacing practice strengthens memory."),
                        q("apply", "This week you have an exam, a project and placement prep. What's the first step?", ["Start whichever is most fun", "List the outcomes, break them into tasks and block time by priority", "Pull an all-nighter", "Skip placement prep"], 1, "Planning by priority prevents last-minute crises."),
                    ],
                ),
            ],
            "challenge": challenge(
                "first-90-days", "Plan your first 90 days", minutes=90, skills=["Time management", "Communication"],
                brief="Write a 30-60-90-day plan for your target role: what you'll learn, what you'll ship and who you'll meet. Share it with a mentor for feedback.",
                checklist=["Clear goals for 30, 60 and 90 days", "Specific learning and shipping tasks", "People and teams to meet", "Mentor feedback recorded"],
            ),
        },
    ],
}
