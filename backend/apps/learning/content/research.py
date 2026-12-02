from .helpers import FREE, OPENSTAX, WIKI, challenge, concept, on_bridgelyn, q, res

STATS_BOOK = "https://openstax.org/details/books/introductory-statistics-2e"
COPE = ("Committee on Publication Ethics", FREE)

PATH = {
    "slug": "research-foundations",
    "title": "Research Foundations",
    "track": "Researcher",
    "role_keywords": ["research", "researcher", "phd", "scientist", "academic", "professor", "research assistant", "r&d"],
    "level": "beginner",
    "hours": 18,
    "summary": "From your first paper to your first publication: find and read research, design sound studies, analyse honestly, write clearly and publish ethically.",
    "modules": [
        {
            "title": "Find and read research",
            "summary": "Search the literature and read papers efficiently.",
            "concepts": [
                concept(
                    "reading-papers", "How to read a research paper", minutes=15, skills=["Literature review"],
                    summary="Don't read a paper front to back on the first go. Use three passes: skim the title, abstract, headings and conclusion to decide whether it matters; read it properly, noting the figures and claims; then, for key papers, reconstruct the argument and question every assumption.",
                    points=[
                        "Pass 1 (5–10 minutes): title, abstract, introduction, headings and conclusion.",
                        "Pass 2: figures, methods and results; note what you don't understand.",
                        "Pass 3: re-derive the key ideas and list the assumptions and weaknesses.",
                    ],
                    resources=[
                        res("How to Read a Paper — S. Keshav", "http://ccr.sigcomm.org/online/files/p83-keshavA.pdf", ("ACM SIGCOMM CCR", FREE), "paper", 20),
                        res("arXiv", "https://arxiv.org/", ("Cornell University", FREE), "tool", 10),
                    ],
                    questions=[
                        q("recall", "In the three-pass method, what is the first pass for?", ["Checking every equation", "Deciding quickly whether the paper is relevant", "Writing a review", "Re-running the experiments"], 1, "A quick skim tells you whether to invest more time."),
                        q("understand", "Why look at the figures early in the second pass?", ["They're decoration", "They often carry the main evidence and results", "They replace the abstract", "Reviewers ignore them"], 1, "Figures and tables show what the authors actually found."),
                        q("apply", "You have 30 papers and two days. What's the best plan?", ["Read all 30 in full", "First-pass all 30, then read the 5 or 6 most relevant in depth", "Read only the newest one", "Read the abstracts and cite all 30"], 1, "Triage with quick passes, then go deep where it matters."),
                    ],
                ),
                concept(
                    "searching-literature", "Searching the literature", minutes=15, skills=["Literature review"],
                    summary="Good searches start broad and narrow down. Use precise keywords and their synonyms, follow citations backwards (a paper's references) and forwards (newer papers that cite it), and use open catalogues such as OpenAlex, arXiv and Google Scholar. Keep a log of your searches so the review can be repeated.",
                    points=[
                        "Combine keywords with AND and OR, and use quotes for exact phrases.",
                        "Backward and forward citation chasing finds what keywords miss.",
                        "Record where and how you searched; save papers to a reading list.",
                    ],
                    resources=[
                        on_bridgelyn("Search papers in the Bridgelyn Research hub", "/research"),
                        res("OpenAlex", "https://openalex.org/", ("OurResearch", "CC0"), "tool", 10),
                        res("Google Scholar", "https://scholar.google.com/", ("Google", "Free to use"), "tool", 10),
                    ],
                    questions=[
                        q("recall", "What is forward citation chasing?", ["Reading the references at the end", "Finding newer papers that cite a paper you have", "Searching only the newest papers", "Citing yourself"], 1, "Forward chasing follows who cited the work later."),
                        q("understand", "Why log your searches?", ["Google requires it", "You and others can repeat and trust the review", "It makes searching faster", "Logs replace reading"], 1, "Reproducible searches make a literature review credible."),
                        q("apply", "Searching 'student placement prediction' finds little. What next?", ["Give up", "Try synonyms such as 'graduate employability' and 'campus recruitment', and chase citations", "Search in another language only", "Pick a different topic"], 1, "Synonyms and citation chasing widen your coverage."),
                    ],
                ),
                concept(
                    "judging-sources", "Judging sources: peer review and preprints", minutes=15, skills=["Literature review", "Research ethics"],
                    summary="Not all papers are equal. Peer-reviewed articles were checked by experts, though review isn't perfect; preprints are shared before review and move fast but need more caution. Check who published it, how it was tested, the sample size, conflicts of interest and whether others replicated it.",
                    points=[
                        "Preprints are useful but unreviewed: read them critically.",
                        "Look at the methods and sample size, not just the conclusions.",
                        "Beware predatory journals that publish for a fee without real review.",
                    ],
                    resources=[
                        res("Committee on Publication Ethics", "https://publicationethics.org/", COPE, "article", 15),
                        res("Predatory publishing", "https://en.wikipedia.org/wiki/Predatory_publishing", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "What is a preprint?", ["A paper shared before peer review", "A retracted paper", "A book chapter", "A paper behind a paywall"], 0, "Preprints are early versions released before formal review."),
                        q("understand", "A journal promises publication in 48 hours for a fee, with no reviewer comments. What does that suggest?", ["High quality", "A possible predatory journal", "A top conference", "That open access is bad"], 1, "Real peer review takes time and produces feedback."),
                        q("apply", "A preprint claims a huge improvement from 12 samples. How do you cite it?", ["As settled fact", "Cautiously, noting it is unreviewed and based on a small sample", "Never cite preprints", "As your own idea"], 1, "Cite it, but flag its limitations."),
                    ],
                ),
            ],
            "challenge": challenge(
                "annotated-bibliography", "Write an annotated bibliography", minutes=120, skills=["Literature review"],
                brief="Pick a question you care about, find ten relevant papers with the Research hub and citation chasing, and write two or three sentences on each: its claim, its method and one limitation.",
                checklist=["Ten papers with full references", "Search terms and sources recorded", "Claim, method and limitation for each", "At least two peer-reviewed papers and one preprint, labelled"],
            ),
        },
        {
            "title": "Do research",
            "summary": "Ask sharp questions and design studies that can answer them.",
            "concepts": [
                concept(
                    "research-questions", "Research questions and hypotheses", minutes=15, skills=["Research methods"],
                    summary="A good research question is specific, answerable and worth answering. Turn it into a hypothesis that could be proved wrong, and name the variables: what you change or compare (independent), what you measure (dependent) and what you hold constant (controls).",
                    points=[
                        "Specific beats broad: 'Does weekly mentoring raise interview pass rates for final-year students?'",
                        "A hypothesis must be falsifiable.",
                        "Name the independent, dependent and control variables up front.",
                    ],
                    resources=[
                        res("Research Methods for the Social Sciences — Bhattacherjee", "https://digitalcommons.usf.edu/oa_textbooks/3/", ("University of South Florida", "CC BY-NC-SA 3.0"), "book", 240),
                        res("Hypothesis", "https://en.wikipedia.org/wiki/Hypothesis", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "What makes a hypothesis scientific?", ["It's popular", "It can be tested and could be shown to be false", "It's very broad", "It has no variables"], 1, "Falsifiability lets evidence count against it."),
                        q("understand", "In 'Does mentoring raise interview pass rates?', what is the dependent variable?", ["Mentoring", "The interview pass rate", "The students' college", "The interviewer"], 1, "The outcome you measure is the dependent variable."),
                        q("apply", "Which question is most researchable?", ["How can India fix education?", "Do 15-minute daily quizzes improve second-year students' retention of SQL concepts over four weeks?", "Is AI good?", "Why do people learn?"], 1, "It is specific, measurable and bounded."),
                    ],
                ),
                concept(
                    "experimental-design", "Experimental design", minutes=20, skills=["Research methods", "Statistics"],
                    summary="Experiments test cause and effect by changing one thing and keeping the rest equal. Randomly assign participants to treatment and control groups, decide the sample size in advance, and blind people where you can so expectations don't colour the results.",
                    points=[
                        "Random assignment balances hidden differences between groups.",
                        "A control group shows what would have happened anyway.",
                        "Pre-register your plan so you can't go fishing for results.",
                    ],
                    resources=[
                        res("Introductory Statistics 2e", STATS_BOOK, OPENSTAX, "book", 60),
                        res("Design of experiments", "https://en.wikipedia.org/wiki/Design_of_experiments", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "What is a control group for?", ["To get the most attention", "To show what happens without the treatment", "To replace randomisation", "To collect fees"], 1, "Comparing with a control isolates the treatment's effect."),
                        q("understand", "Why assign students to groups at random rather than letting them choose?", ["It's faster", "Self-selection lets motivated students cluster in one group and bias the result", "Students prefer it", "It shrinks the sample"], 1, "Randomisation spreads motivation and other factors evenly."),
                        q("apply", "You're testing whether spaced review helps. Which design is strongest?", ["Ask students whether they liked it", "Randomly assign half to spaced review and half to normal study, then test both after four weeks", "Compare this year's toppers with last year's", "Try it on yourself"], 1, "A randomised, controlled comparison with a common test isolates the effect."),
                    ],
                ),
                concept(
                    "p-values-effect-sizes", "p-values, effect sizes and confidence intervals", minutes=20, skills=["Statistics", "Research methods"],
                    summary="A p-value is the probability of seeing data at least this extreme if there were no real effect; it is not the probability that your hypothesis is true. Report effect sizes and confidence intervals so readers see how big and how certain an effect is, not just whether p is below 0.05.",
                    points=[
                        "p < 0.05 is a convention, not proof.",
                        "The effect size says how big; the confidence interval says how precise.",
                        "Running many tests on the same data inflates false positives.",
                    ],
                    resources=[
                        res("Introductory Statistics 2e", STATS_BOOK, OPENSTAX, "book", 60),
                        res("Effect size", "https://en.wikipedia.org/wiki/Effect_size", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "What does a p-value of 0.03 mean?", ["There's a 3% chance the hypothesis is true", "If there were no effect, data this extreme would appear about 3% of the time", "The effect is 3% big", "The study is 97% correct"], 1, "It describes the data under the null hypothesis, not the hypothesis itself."),
                        q("understand", "A huge study finds a 'significant' gain of 0.1 marks out of 100. What's missing from the headline?", ["Nothing", "The effect size: it is detectable but tiny", "More significance", "A smaller sample"], 1, "Large samples make tiny effects significant; the effect size shows whether it matters."),
                        q("apply", "You ran 20 tests and one gave p = 0.04. How should you report it?", ["As a clear discovery", "With all 20 tests, a correction for multiple comparisons and the effect size", "Only that one test", "Not at all"], 1, "Reporting everything and correcting for it avoids false discoveries."),
                    ],
                ),
            ],
            "challenge": challenge(
                "study-proposal", "Write a one-page study proposal", minutes=120, skills=["Research methods"],
                brief="Propose a small study on learning or careers: the question, hypothesis, variables, design, sample, analysis plan and ethics. Ask a Bridgelyn mentor for feedback.",
                checklist=["A specific, falsifiable hypothesis", "Variables and design named", "Sample size justified", "Analysis and ethics sections included"],
            ),
        },
        {
            "title": "Share research",
            "summary": "Write, cite and publish with integrity.",
            "concepts": [
                concept(
                    "academic-writing-imrad", "Academic writing with IMRaD", minutes=15, skills=["Academic writing"],
                    summary="Most papers follow IMRaD: Introduction (why it matters and what's known), Methods (what you did, in enough detail to repeat), Results (what you found, without spin) and Discussion (what it means and where it falls short). Write the abstract last and make every figure stand on its own.",
                    points=[
                        "Introduction: the gap and your question.",
                        "Methods: enough detail for someone else to repeat the work.",
                        "Discussion: meaning, limitations and next steps.",
                    ],
                    resources=[
                        res("Writing Guide with Handbook", "https://openstax.org/details/books/writing-guide", OPENSTAX, "book", 240),
                        res("IMRAD", "https://en.wikipedia.org/wiki/IMRAD", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "What does the M in IMRaD stand for?", ["Motivation", "Methods", "Metrics", "Meaning"], 1, "Introduction, Methods, Results and Discussion."),
                        q("understand", "Why write the abstract last?", ["It's the least important part", "You can only summarise the work once the results and discussion are written", "Journals require it", "It must be long"], 1, "The abstract condenses the finished paper."),
                        q("apply", "Where do you explain your study's limitations?", ["Methods", "Results", "Discussion", "Title"], 2, "The Discussion interprets the results and their limits."),
                    ],
                ),
                concept(
                    "citations-references", "Citing sources and managing references", minutes=15, skills=["Academic writing", "Research ethics"],
                    summary="Cite every idea, figure and quotation that isn't yours, in one consistent style such as APA or IEEE. A reference manager such as Zotero — free and open source — saves papers from your browser, stores PDFs and notes, and formats citations and bibliographies for you.",
                    points=[
                        "Cite ideas and paraphrases, not just direct quotes.",
                        "Pick one citation style and use it throughout.",
                        "Zotero captures references and formats bibliographies automatically.",
                    ],
                    resources=[
                        res("Zotero quick start guide", "https://www.zotero.org/support/quick_start_guide", ("Zotero documentation", FREE), "docs", 15),
                        res("Citation", "https://en.wikipedia.org/wiki/Citation", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "Must you cite an idea you paraphrased in your own words?", ["No, only direct quotes", "Yes — paraphrased ideas still need a citation", "Only if it's from a book", "Only in theses"], 1, "The idea belongs to its author, whatever the wording."),
                        q("understand", "What's the main benefit of a reference manager?", ["It writes your paper", "It stores sources and formats citations consistently", "It replaces peer review", "It hides plagiarism"], 1, "It saves time and prevents citation errors."),
                        q("apply", "Your department wants IEEE style, but you used APA. How do you switch quickly?", ["Retype every reference", "Change the style in your reference manager and regenerate the bibliography", "Mix both styles", "Remove the references"], 1, "Reference managers reformat citations in seconds."),
                    ],
                ),
                concept(
                    "research-ethics", "Research ethics and plagiarism", minutes=15, skills=["Research ethics"],
                    summary="Ethical research protects participants and the scientific record. Get informed consent, protect personal data, seek ethics approval where your institution requires it, and report results honestly, including null results. Plagiarism, fabrication and falsification end careers. AI tools are fine only if you disclose them and verify everything they produce.",
                    points=[
                        "Informed consent and data protection come before any data collection.",
                        "Plagiarism, fabrication and falsification are research misconduct.",
                        "Disclose AI assistance and check every AI-generated claim and citation.",
                    ],
                    resources=[
                        res("Committee on Publication Ethics", "https://publicationethics.org/", COPE, "article", 15),
                        res("Scientific misconduct", "https://en.wikipedia.org/wiki/Scientific_misconduct", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "Which of these is research misconduct?", ["Reporting a null result", "Fabricating data", "Citing a preprint", "Using Zotero"], 1, "Fabrication, falsification and plagiarism are misconduct."),
                        q("understand", "Why must you check citations that an AI tool suggests?", ["AI tools are always right", "They can invent papers that don't exist", "The law requires it", "Citations don't matter"], 1, "Made-up references are a known failure of AI tools."),
                        q("apply", "You want to survey students about placement anxiety. What comes first?", ["Post the survey everywhere", "Informed consent, data protection, and ethics approval if your institution requires it", "Collect names and phone numbers", "Publish the results"], 1, "Participants' rights come before data collection."),
                    ],
                ),
            ],
            "challenge": challenge(
                "mini-paper", "Write a four-page mini-paper", minutes=240, skills=["Academic writing", "Research ethics"],
                brief="Using your annotated bibliography or study proposal, write a short paper in IMRaD format with proper citations, and add it to your Bridgelyn showcase for feedback.",
                checklist=["IMRaD structure", "A consistent citation style", "Limitations discussed", "Any AI assistance disclosed"],
            ),
        },
    ],
}
