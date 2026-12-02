from .helpers import CARPENTRIES, OPENSTAX, WIKI, challenge, concept, on_bridgelyn, q, res

TEACH_TOGETHER = ("Teaching Tech Together (Greg Wilson)", "CC BY-NC 4.0")
GOOGLE_ENG = ("Google engineering practices", "CC BY 3.0")
INSTRUCTOR_TRAINING = "https://carpentries.github.io/instructor-training/"

PATH = {
    "slug": "mentoring-skills",
    "title": "Mentoring that works",
    "track": "Mentors",
    # Mentors only: students never see this path.
    "audience": "mentor",
    "role_keywords": [],
    "level": "beginner",
    "hours": 10,
    "summary": "For Bridgelyn mentors: run strong first sessions, listen and ask better questions, set goals with students, give feedback that lands, review projects against a checklist, run mock interviews, and mentor inclusively and safely.",
    "modules": [
        {
            "title": "The mentoring relationship",
            "summary": "Start well and keep students moving.",
            "concepts": [
                concept(
                    "mentor-role-first-session", "Your role and the first session", minutes=15, skills=["Mentoring"],
                    summary="A mentor guides; the student drives. In the first session, learn the student's goals and constraints, agree how you'll work together — how often you'll meet, how to reach you, what's in and out of scope — and end with one small next step. Be clear about your boundaries and about what you don't know: pointing to better sources is part of the job.",
                    points=[
                        "The student owns their goals and decisions; you guide and challenge.",
                        "Agree cadence, channels and scope in the first session.",
                        "End every session with a concrete next step and a date.",
                    ],
                    resources=[
                        res("Instructor training", INSTRUCTOR_TRAINING, CARPENTRIES, "course", 240),
                        res("Mentorship", "https://en.wikipedia.org/wiki/Mentorship", WIKI, "article", 15),
                        on_bridgelyn("Your mentoring sessions", "/mentor/sessions"),
                    ],
                    questions=[
                        q("recall", "Who should own a student's goals?", ["The mentor", "The student", "The placement cell", "The recruiter"], 1, "Mentors guide; students decide."),
                        q("understand", "Why agree cadence and scope in the first session?", ["It's a formality", "Clear expectations prevent frustration and missed sessions later", "It shortens sessions", "Students prefer no plan"], 1, "Shared expectations keep the relationship on track."),
                        q("apply", "A student asks about visa rules you aren't sure of. What do you do?", ["Guess confidently", "Say you're not sure and point them to the official source or someone who knows", "Change the subject", "Tell them to skip it"], 1, "Honesty about limits builds trust and avoids harm."),
                    ],
                ),
                concept(
                    "listening-questions", "Active listening and powerful questions", minutes=15, skills=["Mentoring", "Communication"],
                    summary="Students often arrive with a symptom ('I keep failing interviews'), not the cause. Listen fully before advising: summarise what you heard, ask open questions ('What happened in the last one?') and let silences work. Questions that make the student think — 'What would you try first?' — build their judgement more than ready-made answers do.",
                    points=[
                        "Listen, then reflect back: 'So what I'm hearing is…'.",
                        "Open questions (what, how, tell me about) beat yes-or-no questions.",
                        "Ask before you tell: help students find their own next step.",
                    ],
                    resources=[
                        res("Active listening", "https://en.wikipedia.org/wiki/Active_listening", WIKI, "article", 10),
                        res("Teaching Tech Together", "https://teachtogether.tech/", TEACH_TOGETHER, "book", 300),
                        res("Organizational Behavior", "https://openstax.org/books/organizational-behavior/pages/1-introduction", OPENSTAX, "book", 600),
                    ],
                    questions=[
                        q("recall", "Which is an open question?", ["Did you prepare?", "What did you do to prepare for that interview?", "Was it hard?", "Are you ready?"], 1, "Open questions invite a full answer."),
                        q("understand", "Why summarise what the student said before advising?", ["To fill time", "To check you've understood the real problem before solving it", "To sound formal", "To end the session sooner"], 1, "Reflecting back surfaces misunderstandings early."),
                        q("apply", "A student says, 'I'm just bad at coding.' What's a good response?", ["'Then switch fields.'", "'What did you try most recently, and where exactly did you get stuck?'", "'Everyone is bad at it.'", "'Just practise more.'"], 1, "Specific questions turn a label into a solvable problem."),
                    ],
                ),
                concept(
                    "goals-and-plans", "Setting goals and plans with students", minutes=15, skills=["Mentoring", "Coaching"],
                    summary="Vague goals ('get placed') stall. Turn them into specific, measurable, achievable, relevant and time-bound (SMART) goals — 'ship two portfolio projects and do three mock interviews by 15 March' — then break them into weekly steps. Review progress at every session, celebrate small wins and adjust the plan when life changes, without dropping the goal.",
                    points=[
                        "SMART goals: specific, measurable, achievable, relevant and time-bound.",
                        "Break goals into weekly steps the student controls.",
                        "Review at every session; adjust the plan, not the ambition.",
                    ],
                    resources=[
                        res("SMART criteria", "https://en.wikipedia.org/wiki/SMART_criteria", WIKI, "article", 10),
                        res("Psychology 2e: motivation", "https://openstax.org/books/psychology-2e/pages/10-1-motivation", OPENSTAX, "book", 30),
                    ],
                    questions=[
                        q("recall", "What does the T in SMART stand for?", ["Tough", "Time-bound", "Technical", "Team"], 1, "A deadline makes a goal concrete."),
                        q("understand", "Why break a big goal into weekly steps?", ["Weekly steps are easier to act on and show progress early", "It makes the goal smaller", "Mentors need paperwork", "Colleges require it"], 0, "Small steps keep momentum visible."),
                        q("apply", "Which is the strongest goal?", ["Get better at interviews", "Complete three mock interviews with feedback, and fix the top issue from each, by 30 January", "Be confident", "Apply everywhere"], 1, "It's specific, measurable and dated."),
                    ],
                ),
            ],
            "challenge": challenge(
                "first-session-plan", "Plan and run a first session", minutes=60, skills=["Mentoring", "Coaching"],
                brief="Plan a first session with a real mentee: an agenda, the questions you'll ask, how you'll agree cadence and scope, and the SMART goal you'll help them set. Run it, then write a short reflection on what you'd change.",
                checklist=["An agenda with timings", "Five open questions you'll ask", "The agreed cadence, channels and scope", "A SMART goal and the first weekly step"],
            ),
        },
        {
            "title": "Feedback and reviews",
            "summary": "Help students improve their work.",
            "concepts": [
                concept(
                    "feedback-that-lands", "Feedback that lands", minutes=15, skills=["Mentoring", "Feedback"],
                    summary="Useful feedback is specific, timely, kind and actionable. Describe the situation, the behaviour you observed and its impact (SBI), then suggest a next step. Lead with what works so it gets repeated, be direct about what doesn't, and keep it about the work, not the person. Ask how the student sees it, and check they know what to do next.",
                    points=[
                        "Situation, behaviour, impact — then a concrete next step.",
                        "Specific beats general: point to the exact line, slide or answer.",
                        "Talk about the work, never the person; check understanding at the end.",
                    ],
                    resources=[
                        res("How to write code review comments", "https://google.github.io/eng-practices/review/reviewer/comments.html", GOOGLE_ENG, "docs", 15),
                        res("Instructor training", INSTRUCTOR_TRAINING, CARPENTRIES, "course", 240),
                        res("Formative assessment", "https://en.wikipedia.org/wiki/Formative_assessment", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "What does SBI stand for?", ["Situation, behaviour, impact", "Skills, background, interests", "Start, build, improve", "Score, benchmark, index"], 0, "SBI keeps feedback factual and clear."),
                        q("understand", "Why is 'Your project is weak' poor feedback?", ["It's too short", "It's vague and judgemental, so the student can't act on it", "It's too kind", "It's too technical"], 1, "Feedback must point to something the student can change."),
                        q("apply", "Which feedback on a résumé is most useful?", ["Looks fine.", "Your project line says 'worked on a website'. Say what you built, with which stack, and one measurable result.", "Make it better.", "Use a nicer font."], 1, "It names the problem and the fix."),
                    ],
                ),
                concept(
                    "reviewing-projects", "Reviewing student projects", minutes=20, skills=["Mentoring", "Code review"],
                    summary="On Bridgelyn, your approval turns a student's project into assessed proof of skill, so review carefully and consistently. Open the link, check each item on the challenge checklist, run or read the code where you can, and confirm the work is the student's own. Approve when the checklist is met; otherwise request specific changes, explaining what to fix and why. Never approve work you haven't actually looked at.",
                    points=[
                        "Review against the challenge checklist, item by item.",
                        "Approve only work you've opened and checked: recruiters trust your approval.",
                        "Request changes with specific, actionable notes the student can follow.",
                    ],
                    resources=[
                        res("How to do a code review", "https://google.github.io/eng-practices/review/reviewer/", GOOGLE_ENG, "docs", 30),
                        on_bridgelyn("Projects waiting for your review", "/mentor/reviews"),
                        res("Teaching Tech Together", "https://teachtogether.tech/", TEACH_TOGETHER, "book", 300),
                    ],
                    questions=[
                        q("recall", "What does your approval of a project do on Bridgelyn?", ["Nothing", "It counts the project's skills as assessed proof", "It deletes the project", "It sends the project to recruiters automatically"], 1, "Approved projects become assessed evidence of skill."),
                        q("understand", "Why review against the checklist rather than your general impression?", ["It's faster", "Students get consistent, fair decisions they can act on", "The law requires checklists", "Impressions are always wrong"], 1, "Shared criteria make reviews fair and repeatable."),
                        q("apply", "The link opens a repository with only a README and no code. What do you do?", ["Approve it, because the README is good", "Request changes: explain that the code and the checklist items are missing", "Ignore it", "Approve it and ask for the code later"], 1, "Approval must reflect the actual work."),
                    ],
                ),
                concept(
                    "running-mock-interviews", "Running mock interviews", minutes=20, skills=["Mentoring", "Interviewing"],
                    summary="A good mock interview feels real and ends with clear feedback. Agree the role and format first, keep time, take notes on specific answers and don't rescue the student mid-answer. Afterwards, ask how they think it went, then share two strengths and the two most important fixes, quoting their actual words. Behavioural answers should follow STAR; technical answers should show the student thinking aloud.",
                    points=[
                        "Agree the role, format and time, then stay in character.",
                        "Note exact answers, so your feedback can quote them.",
                        "Two strengths, two priority fixes and one practice task.",
                    ],
                    resources=[
                        res("Situation, task, action, result", "https://en.wikipedia.org/wiki/Situation,_task,_action,_result", WIKI, "article", 10),
                        res("Instructor training", INSTRUCTOR_TRAINING, CARPENTRIES, "course", 240),
                    ],
                    questions=[
                        q("recall", "What does STAR stand for in behavioural answers?", ["Situation, task, action, result", "Skill, talent, ability, role", "Start, think, answer, review", "Story, theme, ask, reply"], 0, "STAR structures a clear, complete story."),
                        q("understand", "Why not help the student mid-answer in a mock interview?", ["It's rude", "Real interviews won't rescue them; struggling safely now is the practice", "It takes too long", "Mentors shouldn't speak"], 1, "The value is in practising under realistic pressure."),
                        q("apply", "After a mock interview, what's the best way to open the debrief?", ["List every mistake", "Ask how they think it went, then share specific strengths and the top fixes", "Give only a score out of 10", "End the call"], 1, "Self-assessment first makes feedback land."),
                    ],
                ),
            ],
            "challenge": challenge(
                "review-three-projects", "Review three student projects", minutes=90, skills=["Mentoring", "Code review", "Feedback"],
                brief="Review three projects from your Bridgelyn review queue against their checklists. Approve the ones that meet them and request specific changes on the others. Submit a link to a short note on what you looked at and how you decided.",
                checklist=["Three projects reviewed from the queue", "Each decision tied to checklist items", "Change requests say exactly what to fix", "A short reflection on keeping reviews consistent"],
            ),
        },
        {
            "title": "Growing people",
            "summary": "Motivation, inclusion and mentoring at scale.",
            "concepts": [
                concept(
                    "motivation-confidence", "Motivation and confidence", minutes=15, skills=["Mentoring", "Coaching"],
                    summary="Students lose momentum after rejections and setbacks. Praise effort and strategy rather than talent, so they see skill as something they build. Point to evidence of progress — projects shipped, mock-interview scores rising — and break stalled goals into smaller wins. Normalise impostor feelings, and when a student seems to be struggling beyond what mentoring can help with, encourage them to talk to the college counsellor or another professional.",
                    points=[
                        "Praise effort and strategy: skills grow with practice.",
                        "Show evidence of progress, and shrink goals that have stalled.",
                        "Know your limits: refer students to counsellors or professionals when needed.",
                    ],
                    resources=[
                        res("Psychology 2e: motivation", "https://openstax.org/books/psychology-2e/pages/10-1-motivation", OPENSTAX, "book", 30),
                        res("Impostor syndrome", "https://en.wikipedia.org/wiki/Impostor_syndrome", WIKI, "article", 10),
                        res("Mindset", "https://en.wikipedia.org/wiki/Mindset", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "Which praise builds a growth mindset?", ["'You're a natural.'", "'Your practice on mock interviews really showed today.'", "'You're the smartest.'", "'You're lucky.'"], 1, "Praising effort and strategy links success to what the student did."),
                        q("understand", "Why point to concrete evidence of progress?", ["It fills the session", "Evidence counters the feeling of 'I'm not getting anywhere' after rejections", "Students like numbers", "It's required"], 1, "Facts beat discouragement."),
                        q("apply", "A student has been very low for weeks and says nothing feels worth doing. What's right?", ["Give them more tasks", "Listen, take it seriously and encourage them to talk to the college counsellor or a professional, offering to help them reach out", "Tell them to cheer up", "Ignore it, because it's not your job"], 1, "Care includes connecting students with the right help."),
                    ],
                ),
                concept(
                    "inclusive-safe-mentoring", "Inclusive and safe mentoring", minutes=15, skills=["Mentoring", "Inclusion"],
                    summary="Every student should feel safe asking 'basic' questions. Avoid assumptions about background, language or gender; check your own biases when judging potential; and make it easy to speak up. Keep the relationship professional: meet on Bridgelyn or official channels, never ask for money or personal favours, protect students' personal data and report any safety concern through the platform.",
                    points=[
                        "Psychological safety: no question is too basic.",
                        "Notice bias: judge work and growth, not background or accent.",
                        "Professional boundaries: official channels, no money or favours, protect data.",
                    ],
                    resources=[
                        res("Psychological safety", "https://en.wikipedia.org/wiki/Psychological_safety", WIKI, "article", 10),
                        res("Teaching Tech Together", "https://teachtogether.tech/", TEACH_TOGETHER, "book", 300),
                    ],
                    questions=[
                        q("recall", "What is psychological safety?", ["Physical security at events", "Feeling safe to ask questions and admit mistakes without being judged", "Encrypted chat", "A type of insurance"], 1, "It's what lets people speak up and learn."),
                        q("understand", "Why judge a student's work rather than their accent or college name?", ["It's faster", "Background is a poor guide to ability, and bias closes doors unfairly", "Colleges ask you to", "Accents don't exist"], 1, "Fair judgement looks at the work itself."),
                        q("apply", "A student offers to pay you privately for 'guaranteed' referrals. What do you do?", ["Accept", "Decline, explain that mentoring stays on official channels without payments, and report it if it continues", "Negotiate the price", "Ask for a gift instead"], 1, "Keep the relationship professional and fair to every student."),
                    ],
                ),
                concept(
                    "mentoring-at-scale", "Group sessions, office hours and async help", minutes=15, skills=["Mentoring", "Facilitation"],
                    summary="You can help more students without burning out. Group sessions on common needs — résumés, mock-interview rounds, project reviews — let students learn from each other's questions. Regular office hours make you predictable, and written answers to frequent questions save you repeating yourself. Protect your time: set a weekly limit on sessions and say no when you're full.",
                    points=[
                        "Group sessions for shared needs; one-to-one for personal ones.",
                        "Office hours and written FAQs scale your help.",
                        "Set a weekly limit and keep to it.",
                    ],
                    resources=[
                        res("Instructor training", INSTRUCTOR_TRAINING, CARPENTRIES, "course", 240),
                        res("Teaching Tech Together", "https://teachtogether.tech/", TEACH_TOGETHER, "book", 300),
                        on_bridgelyn("Your mentoring sessions", "/mentor/sessions"),
                    ],
                    questions=[
                        q("recall", "What are office hours?", ["A fixed, regular time when students can drop in with questions", "Your work shift", "A meeting room", "A payment schedule"], 0, "Predictable drop-in time for questions."),
                        q("understand", "Why run a group session on résumés instead of ten separate ones?", ["Students learn from each other's questions, and you reach more people in less time", "Groups are always better", "Résumés aren't personal", "It's mandatory"], 0, "Shared needs are served well together."),
                        q("apply", "You're getting more session requests than you can handle. What's sustainable?", ["Accept everything and sleep less", "Set a weekly limit, offer a group session for common topics and share written answers to frequent questions", "Stop mentoring", "Ignore the requests"], 1, "Limits plus scalable formats keep you helping long-term."),
                    ],
                ),
            ],
            "challenge": challenge(
                "group-session", "Run a group session", minutes=90, skills=["Mentoring", "Facilitation"],
                brief="Run a 45-minute group session for at least three students on a shared need — résumé reviews, mock-interview practice or project feedback. Share the plan, the materials and what students said afterwards.",
                checklist=["A plan with timings and an activity", "At least three students took part", "Materials students can reuse", "Feedback from participants and what you'll change"],
            ),
        },
    ],
}
