from .helpers import FREE, WEBDEV, challenge, concept, on_bridgelyn, q, res

NNG = ("Nielsen Norman Group", FREE)
GOVUK = ("GOV.UK", "Open Government Licence v3.0")
W3C = ("W3C WAI", "W3C Document License")
LAWS_OF_UX = ("Laws of UX (Jon Yablonski)", FREE)
MATERIAL = ("Material Design", FREE)

PATH = {
    "slug": "ui-ux-design",
    "title": "UI/UX Design",
    "track": "UI/UX Designer",
    "role_keywords": ["ui/ux", "ux", "ui designer", "ux designer", "product designer", "interaction designer", "visual designer", "user experience"],
    "level": "beginner",
    "hours": 24,
    "summary": "Design products people can use: user research, personas and journeys, information architecture, visual hierarchy, colour and accessibility, design systems, prototyping in Figma or Penpot, usability testing and a portfolio case study.",
    "modules": [
        {
            "title": "Understanding users",
            "summary": "Find out what people need before you draw a screen.",
            "concepts": [
                concept(
                    "ux-user-research", "User research methods", minutes=25, skills=["User research"],
                    summary="UX starts with understanding people, not drawing screens. Interviews and observation show why people behave as they do (qualitative research); surveys and analytics show how many do it (quantitative research). Ask about past behaviour ('tell me about the last time you applied for a job'), not hypotheticals ('would you use…?'), and avoid leading questions. Even five short interviews with real users beat a week of guessing in a meeting room.",
                    points=[
                        "Qualitative research explains why; quantitative research shows how many.",
                        "Ask about real past behaviour, not hypotheticals, and never lead the answer.",
                        "A few interviews with real users beat any amount of guessing.",
                    ],
                    resources=[
                        res("When to use which user-experience research methods", "https://www.nngroup.com/articles/which-ux-research-methods/", NNG, "article", 20),
                        res("User research (GOV.UK Service Manual)", "https://www.gov.uk/service-manual/user-research", GOVUK, "docs", 30),
                    ],
                    questions=[
                        q("recall", "Which kind of research explains why people behave the way they do?", ["Qualitative research, such as interviews", "A/B tests alone", "Page-view counts", "Server logs"], 0, "Interviews and observation reveal motivations and context."),
                        q("understand", "Why is 'Would you use a feature that…?' a weak interview question?", ["It's too short", "People are poor at predicting their own behaviour, so ask about what they actually did", "It's illegal to ask", "It takes too long to answer"], 1, "Past behaviour is far more reliable than predictions."),
                        q("apply", "You're redesigning the job application flow. What's the best first step?", ["Pick colours", "Copy a competitor's design", "Watch or interview a few students applying for jobs today", "Build the final screens"], 2, "Understand the current experience before changing it."),
                    ],
                ),
                concept(
                    "ux-personas-journeys", "Personas, journeys and problem statements", minutes=20, skills=["User research", "UX design"],
                    summary="Research turns into shared tools the whole team can use. A persona is a short, research-based profile of a type of user: their goals, context and frustrations, not just a stock photo and an age. A journey map follows one persona through a task step by step, showing their actions, thoughts and feelings, and where things break down. A clear problem statement ('Final-year students can't tell which drives they're eligible for, so they miss deadlines') keeps the team focused on the right problem.",
                    points=[
                        "Personas summarise real research: goals, context and pain points.",
                        "Journey maps show each step, thought and feeling, and where it breaks.",
                        "Frame a clear problem statement before designing solutions.",
                    ],
                    resources=[
                        res("Personas make users memorable", "https://www.nngroup.com/articles/persona/", NNG, "article", 15),
                        res("Journey mapping 101", "https://www.nngroup.com/articles/journey-mapping-101/", NNG, "article", 15),
                    ],
                    questions=[
                        q("recall", "What should a persona be based on?", ["The designer's imagination", "Stock photos", "Real research about users", "The CEO's preferences"], 2, "Personas without research are just guesses with a name."),
                        q("understand", "What does a journey map reveal that a list of features doesn't?", ["Where users struggle or drop off as they move through a task", "The database structure", "The code's performance", "The marketing budget"], 0, "It shows the experience over time, including emotions and pain points."),
                        q("apply", "Which is the strongest problem statement?", ["Make the app look modern", "Add more features", "Users want AI", "Students miss drive deadlines because they can't quickly tell which drives they're eligible for"], 3, "It names who, what goes wrong and why it matters."),
                    ],
                ),
                concept(
                    "ux-information-architecture", "Information architecture and user flows", minutes=20, skills=["Information architecture", "UX design"],
                    summary="Information architecture (IA) is how content is organised and labelled so people can find it. Card sorting asks users to group topics in a way that makes sense to them, and tree testing checks whether they can find things in your proposed structure. Use the users' words for labels, not internal jargon. A user flow maps the screens and decisions in one task, such as signing up, so you can spot dead ends and unnecessary steps before anything is built.",
                    points=[
                        "Organise and label content the way users think, not how the company is structured.",
                        "Card sorting shapes the structure; tree testing checks it.",
                        "User flows reveal dead ends and extra steps before you build.",
                    ],
                    resources=[
                        res("Card sorting: uncover users' mental models", "https://www.nngroup.com/articles/card-sorting-definition/", NNG, "article", 15),
                        res("Laws of UX", "https://lawsofux.com/", LAWS_OF_UX, "article", 30),
                    ],
                    questions=[
                        q("recall", "Which method asks users to group topics into categories that make sense to them?", ["A/B testing", "Card sorting", "Load testing", "Code review"], 1, "Card sorting reveals users' mental models."),
                        q("understand", "Why use the users' own words for menu labels?", ["Internal jargon is shorter", "People find things faster when labels match how they think", "Search engines require it", "It reduces server load"], 1, "Familiar words make navigation obvious."),
                        q("apply", "Students keep getting lost between 'Opportunities', 'Openings' and 'Drives'. What's the best next step?", ["Add a fourth menu", "Make the text bigger", "Run a card sort or tree test with students and merge the labels based on the results", "Hide the menu"], 2, "Test the structure with users, then simplify."),
                    ],
                ),
            ],
            "challenge": challenge(
                "research-a-student-problem", "Research a real student problem", minutes=180, skills=["User research", "UX design", "Information architecture"],
                brief="Interview at least four students about one problem, such as finding internships or preparing for placements. Turn what you learn into a persona, a journey map and a clear problem statement, and sketch the user flow for a better experience.",
                checklist=["Notes from at least four interviews, with names removed", "A persona and a journey map based on those notes", "A one-sentence problem statement", "A user flow for the improved experience"],
            ),
        },
        {
            "title": "Visual and interface design",
            "summary": "Make screens clear, consistent and usable by everyone.",
            "concepts": [
                concept(
                    "ui-visual-hierarchy", "Visual hierarchy, layout and type", minutes=25, skills=["Visual design", "UI design"],
                    summary="Visual hierarchy tells people what to look at first. Size, weight, colour, contrast and position draw the eye, and grouping related items with space (the Gestalt principle of proximity) shows what belongs together. Use a spacing scale and a grid so screens feel consistent, and limit yourself to one or two typefaces with a clear type scale. Each screen should have one primary action that stands out, with secondary actions visibly quieter.",
                    points=[
                        "Size, weight, colour and position set what people see first.",
                        "Group related items with space; use a spacing scale and a grid.",
                        "One primary action per screen; one or two typefaces with a clear scale.",
                    ],
                    resources=[
                        res("Visual hierarchy in UX: definition", "https://www.nngroup.com/articles/visual-hierarchy-ux-definition/", NNG, "article", 10),
                        res("Learn responsive design", "https://web.dev/learn/design", WEBDEV, "course", 120),
                    ],
                    questions=[
                        q("recall", "Which Gestalt principle says items close together look related?", ["Proximity", "Closure", "Continuity", "Symmetry"], 0, "Spacing alone can group or separate content."),
                        q("understand", "Why give each screen one visually dominant primary action?", ["Users know at a glance what the main next step is", "Buttons are expensive", "Browsers allow only one button", "It hides the other options"], 0, "Competing primary buttons make people hesitate."),
                        q("apply", "A job card's title, company, salary and deadline all look the same. What's the best fix?", ["Make everything bold", "Use five colours", "Add borders everywhere", "Make the title largest, group company and location, and highlight the deadline"], 3, "Vary size and weight by importance, and group related details."),
                    ],
                ),
                concept(
                    "ui-color-accessibility", "Colour, contrast and accessible design", minutes=20, skills=["Accessibility", "UI design"],
                    summary="Design for everyone from the start. WCAG asks for a contrast ratio of at least 4.5:1 for normal text and 3:1 for large text and key interface parts, which you can check with a contrast checker. Never use colour alone to carry meaning: pair a red error with an icon and a message. Make touch targets big enough, keep focus visible for keyboard users, label every input and design for text that users enlarge. Accessible design helps everyone: in sunlight, on cheap screens, on the move.",
                    points=[
                        "Text contrast at least 4.5:1 (3:1 for large text and key UI parts).",
                        "Never rely on colour alone; add icons, text or patterns.",
                        "Visible focus, labelled inputs, large targets and room for bigger text.",
                    ],
                    resources=[
                        res("Understanding SC 1.4.3: contrast (minimum)", "https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html", W3C, "docs", 15),
                        res("WCAG overview", "https://www.w3.org/WAI/standards-guidelines/wcag/", W3C, "docs", 15),
                        res("Contrast checker", "https://webaim.org/resources/contrastchecker/", ("WebAIM", FREE), "tool", 5),
                    ],
                    questions=[
                        q("recall", "What's the minimum WCAG AA contrast ratio for normal body text?", ["2:1", "3:1", "4.5:1", "10:1"], 2, "AA requires 4.5:1 for normal text."),
                        q("understand", "Why shouldn't a form show errors only by turning the field red?", ["Red is too bright", "People with colour blindness, or on a dim screen, may not notice", "Browsers can't show red", "Errors should never be shown"], 1, "Add an icon and a message so the meaning doesn't depend on colour."),
                        q("apply", "Light grey placeholder text is the only label on each input. What should you do?", ["Add visible labels above the inputs and use darker text", "Make the grey lighter", "Remove the placeholders", "Use a bigger form"], 0, "Placeholders vanish while typing and usually fail contrast."),
                    ],
                ),
                concept(
                    "ui-design-systems", "Components and design systems", minutes=20, skills=["Design systems", "UI design"],
                    summary="A design system is a shared library of reusable components (buttons, inputs, cards), design tokens (colours, spacing, type sizes) and guidelines on when to use each. It keeps a product consistent, lets designers and developers speak the same language and makes changes cheaper: update the token once and every screen follows. Start from patterns that already work, such as Material Design or the GOV.UK Design System, and document every component's states — default, hover, focus, disabled, error and loading.",
                    points=[
                        "Components plus tokens plus guidance: one source of truth for design and code.",
                        "Design every state: default, hover, focus, disabled, error, loading and empty.",
                        "Learn from mature systems such as Material and GOV.UK before inventing your own.",
                    ],
                    resources=[
                        res("Design systems 101", "https://www.nngroup.com/articles/design-systems-101/", NNG, "article", 15),
                        res("GOV.UK Design System", "https://design-system.service.gov.uk/", GOVUK, "docs", 30),
                        res("Material Design 3", "https://m3.material.io/", MATERIAL, "docs", 30),
                    ],
                    questions=[
                        q("recall", "What is a design token?", ["A login code", "A named design value, such as a colour or spacing step, used across the product", "A payment", "A font file"], 1, "Tokens let one change update every screen."),
                        q("understand", "Why design a button's disabled, focus and loading states, not just its default look?", ["Users meet every state, and missing ones cause confusing or inaccessible screens", "It makes the file bigger", "Developers like extra work", "Only the default state is ever shown"], 0, "Undesigned states get improvised inconsistently in code."),
                        q("apply", "Three screens use three slightly different blues for links. What's the lasting fix?", ["Pick a favourite and tell people", "Define one link-colour token in the design system and use it everywhere", "Use a fourth blue", "Remove all links"], 1, "A token makes consistency the default."),
                    ],
                ),
            ],
            "challenge": challenge(
                "mini-design-system", "Create a mini design system and screens", minutes=240, skills=["Visual design", "Design systems", "Accessibility"],
                brief="In Figma or Penpot, create a small design system (colour and type tokens, a spacing scale, buttons, inputs and cards with all their states) and use it to design three mobile screens for the problem you researched. Check every text colour for contrast.",
                checklist=["Tokens for colour, type and spacing", "Buttons, inputs and cards with default, focus, disabled and error states", "Three mobile screens at 360 px wide built only from the system", "Every text and background pair passes 4.5:1 contrast"],
            ),
        },
        {
            "title": "Prototyping and proof",
            "summary": "Prototype, test with users and show your process.",
            "concepts": [
                concept(
                    "ux-prototyping", "From sketches to prototypes", minutes=20, skills=["Prototyping", "UX design"],
                    summary="Start rough and get sharper. Paper sketches and low-fidelity wireframes explore many ideas quickly and invite honest feedback, because nobody worries about criticising a sketch. Clickable mid- or high-fidelity prototypes in Figma or Penpot then test the flow and details before any code is written. Match the fidelity to the question: test the structure with wireframes and the look with polished screens, and throw away ideas that don't work.",
                    points=[
                        "Sketch many ideas fast; low fidelity invites honest feedback.",
                        "Clickable prototypes test the flow before code is written.",
                        "Match fidelity to the question you're trying to answer.",
                    ],
                    resources=[
                        res("UX prototypes: low fidelity vs. high fidelity", "https://www.nngroup.com/articles/ux-prototype-hi-lo-fidelity/", NNG, "article", 15),
                        res("Penpot (open-source design tool)", "https://penpot.app/", ("Penpot", "MPL 2.0"), "tool", 30),
                    ],
                    questions=[
                        q("recall", "Which comes first in a typical design process?", ["Final visual design", "Rough sketches or low-fidelity wireframes", "Developer handoff", "App store screenshots"], 1, "Explore broadly before polishing."),
                        q("understand", "Why do people give more honest feedback on a rough sketch?", ["Sketches are free", "It looks unfinished, so criticising it doesn't feel like attacking finished work", "They can't see the details", "Sketches are always better"], 1, "Polish makes people hesitant to suggest big changes."),
                        q("apply", "You want to know whether students can find the 'apply' step in a new flow. What should you test?", ["A clickable prototype of the flow", "A logo", "The colour palette", "The database"], 0, "A clickable prototype tests the journey itself."),
                    ],
                ),
                concept(
                    "ux-usability-testing", "Usability testing", minutes=25, skills=["Usability testing", "User research"],
                    summary="Usability testing means watching real people try to complete real tasks with your design. Give a realistic task ('find a drive you're eligible for and apply'), ask them to think aloud, and don't help or explain. Note where they hesitate, misread or fail, and rate each problem's severity. About five users from one group find most of the serious problems in a round; fix them and test again rather than running one big study.",
                    points=[
                        "Realistic tasks, think-aloud, and no helping or explaining.",
                        "Record where people hesitate or fail, and rate how serious each problem is.",
                        "Test with about five users, fix, then test again.",
                    ],
                    resources=[
                        res("Usability testing 101", "https://www.nngroup.com/articles/usability-testing-101/", NNG, "article", 15),
                        res("Why you only need to test with 5 users", "https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/", NNG, "article", 10),
                        res("10 usability heuristics for user interface design", "https://www.nngroup.com/articles/ten-usability-heuristics/", NNG, "article", 20),
                    ],
                    questions=[
                        q("recall", "What does 'think aloud' mean in a usability test?", ["The moderator explains the design", "Participants say what they're thinking as they work", "Everyone talks at once", "Users read the instructions aloud"], 1, "It reveals what people expect and where they're confused."),
                        q("understand", "Why shouldn't the moderator help when a participant is stuck?", ["It's rude", "Real users won't have you beside them, so the struggle is the finding", "Helping takes too long", "The recording would stop"], 1, "Let the problem show itself, then note it."),
                        q("apply", "Three of five testers didn't notice the Apply button. What next?", ["Blame the testers", "Test with 50 more people first", "Redesign the button's prominence and test the new version with a few more users", "Ship it anyway"], 2, "A pattern across users is a real problem: fix, then test again."),
                    ],
                ),
                concept(
                    "ux-portfolio-case-study", "Writing a portfolio case study", minutes=20, skills=["Portfolio", "UX design"],
                    summary="Recruiters hire designers for how they think, not just for polished screens. A strong case study tells the story: the problem and who had it, your role and constraints, what you learned from research, the options you explored and why you chose one, the final design and what changed as a result, ideally with numbers or user quotes. Show your messy middle — sketches, failed ideas, test findings — and keep it short enough to skim in three minutes.",
                    points=[
                        "Problem → research → options → decision → outcome, with your role made clear.",
                        "Show the process, including what didn't work, not just final screens.",
                        "Quantify outcomes where you can, and keep it skimmable.",
                    ],
                    resources=[
                        res("5 steps to creating a UX-design portfolio", "https://www.nngroup.com/articles/ux-design-portfolios/", NNG, "article", 15),
                        on_bridgelyn("Publish the case study in your showcase", "/student/showcase"),
                    ],
                    questions=[
                        q("recall", "What do recruiters most want to see in a UX case study?", ["Only the final screens", "How you thought through the problem and made decisions", "The tools you own", "As many pages as possible"], 1, "Process and reasoning show how you'd work on their problems."),
                        q("understand", "Why include ideas that didn't work?", ["To fill space", "They show you test, learn and change course, which is the job", "Recruiters like failures", "It makes the study longer"], 1, "Iteration is evidence of good design practice."),
                        q("apply", "Your redesign cut application drop-off from 40% to 25% in testing. Where should that go?", ["Nowhere", "In the outcome section, near the top of the case study", "In a footnote", "Only in your résumé"], 1, "Lead with the result so a skimming recruiter sees it."),
                    ],
                ),
            ],
            "challenge": challenge(
                "usability-tested-case-study", "Test a prototype and write the case study", minutes=240, skills=["Prototyping", "Usability testing", "Portfolio"],
                brief="Turn your screens into a clickable prototype, run a usability test with at least five people, fix the biggest problems and test again. Write it all up as a portfolio case study and publish it in your Bridgelyn showcase.",
                checklist=["A clickable prototype covering one complete task", "Findings from at least five test sessions, with severity ratings", "A second version that fixes the top problems", "A published case study with the problem, process, decisions and outcome"],
            ),
        },
    ],
}
