from .helpers import GITHUB, PRO_GIT, challenge, concept, on_bridgelyn, q, res

GIT_DOCS = ("Git reference manual", "GPL-2.0")
CARPENTRY_GIT = ("Software Carpentry", "CC BY 4.0")
LEARN_BRANCHING = ("Learn Git Branching", "MIT")

PATH = {
    "slug": "git-github",
    "title": "Git & GitHub",
    "track": "Every developer",
    # Empty: every developer needs it, so it's recommended to everyone.
    "role_keywords": [],
    "level": "beginner",
    "hours": 16,
    "summary": "Version control from your first commit to open-source pull requests: commits, branches, conflicts, code review, rebasing, debugging with history and contributing to real projects.",
    "modules": [
        {
            "title": "Git basics",
            "summary": "Snapshots, good commits and getting back to safety.",
            "concepts": [
                concept(
                    "git-commits-snapshots", "Repositories, commits and the staging area", minutes=20, skills=["Git"],
                    summary="Git records your project as a series of snapshots called commits. You edit files in the working tree, choose what goes into the next snapshot with git add (the staging area), then save it with git commit. git status shows where every file stands and git log shows the history, each commit with an author, a message and a unique id.",
                    points=[
                        "git init starts a repository; git clone copies an existing one.",
                        "Working tree → git add → staging area → git commit → history.",
                        "git status and git log tell you where you are; check them often.",
                    ],
                    resources=[
                        res("Recording changes to the repository", "https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository", PRO_GIT, "book", 30),
                        res("Version control with Git", "https://swcarpentry.github.io/git-novice/", CARPENTRY_GIT, "course", 180),
                        res("Learn Git Branching (interactive)", "https://learngitbranching.js.org/", LEARN_BRANCHING, "interactive", 45),
                    ],
                    questions=[
                        q("recall", "Which command saves the staged changes as a new snapshot?", ["git add", "git commit", "git status", "git clone"], 1, "git commit records what is staged as a new commit."),
                        q("understand", "You edited three files but want only two in the next commit. What do you do?", ["Commit everything and undo it later", "git add the two files, then git commit", "Delete the third file", "Run git init again"], 1, "The staging area lets you choose exactly what goes into each commit."),
                        q("apply", "A teammate asks which files you've changed but not committed. Which command answers that?", ["git log", "git status", "git clone", "git commit"], 1, "git status lists modified, staged and untracked files."),
                    ],
                ),
                concept(
                    "good-commits-gitignore", "Good commits and .gitignore", minutes=15, skills=["Git"],
                    summary="A good commit does one thing and says why in its message: a short summary line, then detail if needed. Small, focused commits are easier to review, revert and search. A .gitignore file keeps build output, dependencies and secrets such as .env files out of the repository.",
                    points=[
                        "One logical change per commit; write the summary as a command: 'Add login form'.",
                        "Ignore generated files (node_modules, __pycache__, build output) and secrets (.env).",
                        "Some teams use Conventional Commits — feat:, fix:, docs: — so tools can read the history.",
                    ],
                    resources=[
                        res("Commit guidelines", "https://git-scm.com/book/en/v2/Distributed-Git-Contributing-to-a-Project", PRO_GIT, "book", 20),
                        res("Ignoring files", "https://docs.github.com/en/get-started/getting-started-with-git/ignoring-files", GITHUB, "docs", 10),
                        res("Conventional Commits", "https://www.conventionalcommits.org/en/v1.0.0/", ("Conventional Commits", "CC BY 3.0"), "docs", 10),
                    ],
                    questions=[
                        q("recall", "What is a .gitignore file for?", ["Deleting old commits", "Listing files Git should not track, such as build output and secrets", "Speeding up git push", "Storing passwords safely"], 1, ".gitignore tells Git which files to leave untracked."),
                        q("understand", "Why are small, focused commits better than one big 'final changes' commit?", ["They use less disk space", "They are easier to review, revert and understand later", "Git can't store big commits", "They run faster"], 1, "Each small commit can be read, reviewed or undone on its own."),
                        q("apply", "Which is the best message for a commit that fixes a crash when the uploaded résumé is empty?", ["fixed stuff", "Fix crash when the uploaded résumé is empty", "update", "final final v2"], 1, "It says what changed and why, in one short line."),
                    ],
                ),
                concept(
                    "undo-and-recover", "Undoing things safely", minutes=20, skills=["Git"],
                    summary="Mistakes are normal, and Git can undo most of them. git restore discards uncommitted edits to a file. git revert creates a new commit that undoes an old one, which is safe on shared branches. git reset moves your branch back and can throw work away, so keep it for commits you haven't pushed. If you lose a commit, git reflog lists where your branch has been so you can get it back. A secret that was ever committed must be treated as leaked: replace it, don't just delete the line.",
                    points=[
                        "git restore <file> discards local edits; git restore --staged <file> unstages it.",
                        "git revert undoes a pushed commit by adding a new one; never rewrite shared history.",
                        "git reflog finds 'lost' commits; a committed secret must be revoked and replaced.",
                    ],
                    resources=[
                        res("Undoing things", "https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things", PRO_GIT, "book", 20),
                        res("Reset demystified", "https://git-scm.com/book/en/v2/Git-Tools-Reset-Demystified", PRO_GIT, "book", 25),
                        res("Removing sensitive data from a repository", "https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository", GITHUB, "docs", 15),
                    ],
                    questions=[
                        q("recall", "Which command undoes a pushed commit by adding a new commit?", ["git reset --hard", "git revert", "git restore", "git init"], 1, "git revert adds a commit that reverses an earlier one."),
                        q("understand", "Why is git revert preferred over git reset on a shared branch such as main?", ["It is faster", "It doesn't rewrite history that others have already pulled", "It deletes the commit forever", "It works without a repository"], 1, "Rewriting shared history breaks teammates' copies; revert only adds."),
                        q("apply", "You committed and pushed an API key. What's the right response?", ["Delete the line in a new commit and move on", "Revoke and replace the key, then clean it from the history", "Make the repository private and keep the key", "Rename the file"], 1, "The key is already exposed, so replacing it is the only real fix."),
                    ],
                ),
            ],
            "challenge": challenge(
                "version-a-project", "Version a project from day one", minutes=90, skills=["Git", "GitHub"],
                brief="Put a small project of yours under Git from the start and publish it on GitHub. Make at least ten focused commits, add a .gitignore and a README, and practise one safe undo with git revert.",
                checklist=["At least ten commits, each doing one thing with a clear message", "A .gitignore that keeps dependencies, build output and .env files out", "A README that says what the project does and how to run it", "One git revert in the history, with a message explaining why"],
            ),
        },
        {
            "title": "Branches and collaboration",
            "summary": "Work in parallel and review each other's code.",
            "concepts": [
                concept(
                    "branches-merging", "Branches and merging", minutes=20, skills=["Git"],
                    summary="A branch is a movable pointer to a commit, so creating one is instant. Work on each feature or fix in its own branch, keep main working, and merge when the work is ready. A fast-forward merge just moves the pointer; when both branches have new commits, Git makes a merge commit that joins them.",
                    points=[
                        "git switch -c feature/login creates a branch and moves to it.",
                        "Keep main deployable; do new work on short-lived branches.",
                        "git merge joins histories: a fast-forward when possible, a merge commit otherwise.",
                    ],
                    resources=[
                        res("Basic branching and merging", "https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging", PRO_GIT, "book", 25),
                        res("Learn Git Branching (interactive)", "https://learngitbranching.js.org/", LEARN_BRANCHING, "interactive", 45),
                    ],
                    questions=[
                        q("recall", "Which command creates a new branch and switches to it?", ["git switch -c new-branch", "git commit -b", "git log --branch", "git clone new-branch"], 0, "git switch -c creates the branch and moves you onto it."),
                        q("understand", "Why do teams work in feature branches instead of committing straight to main?", ["Branches are required to push", "Unfinished work stays separate, so main keeps working", "main can't be merged", "It hides work from reviewers"], 1, "Branches isolate work in progress until it's ready."),
                        q("apply", "main hasn't changed since you branched off. What happens when you merge your branch into main?", ["A conflict, always", "A fast-forward: main simply moves to your latest commit", "Your commits are deleted", "Git refuses"], 1, "With no new commits on main, Git just moves the pointer forward."),
                    ],
                ),
                concept(
                    "merge-conflicts", "Resolving merge conflicts", minutes=20, skills=["Git"],
                    summary="A conflict happens when two branches change the same lines differently and Git can't choose. Git marks the spot with <<<<<<<, ======= and >>>>>>> markers. Read both sides, edit the file to the version you want, remove the markers, run the tests, then git add and commit. Bringing main into your branch often keeps conflicts small.",
                    points=[
                        "Conflicts are normal: two people touched the same lines.",
                        "Edit to the correct result, delete the markers, test, then add and commit.",
                        "Merge or rebase from main often so conflicts stay small.",
                    ],
                    resources=[
                        res("Resolving a merge conflict using the command line", "https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/addressing-merge-conflicts/resolving-a-merge-conflict-using-the-command-line", GITHUB, "docs", 15),
                        res("Version control with Git", "https://swcarpentry.github.io/git-novice/", CARPENTRY_GIT, "course", 180),
                    ],
                    questions=[
                        q("recall", "What do <<<<<<< and >>>>>>> in a file mean?", ["The file is corrupted", "Git marked a conflict between two versions of the same lines", "The lines are comments", "The file is ignored"], 1, "Conflict markers wrap the two competing versions."),
                        q("understand", "Why does bringing main into your branch often help?", ["It deletes conflicts automatically", "Conflicts stay small and easier to resolve", "It makes commits faster", "It skips code review"], 1, "Small, frequent merges mean small conflicts."),
                        q("apply", "You've resolved a conflict in app.py. What's next?", ["Delete the branch", "Remove the markers, run the tests, then git add app.py and commit", "Push with --force", "Run git init"], 1, "Staging the fixed file tells Git the conflict is resolved."),
                    ],
                ),
                concept(
                    "pull-requests-review", "Pull requests and code review", minutes=20, skills=["GitHub", "Code review"],
                    summary="On GitHub, a pull request proposes merging your branch and gives teammates a place to discuss it. Describe what changed, why and how to test it; keep the change small; link the issue it closes. Reviewers read the diff, ask questions, suggest changes and approve. Automated checks such as tests run on every pull request.",
                    points=[
                        "A good pull request is small and says what changed, why and how to test it.",
                        "Review the code, not the person: be specific and kind, and give your reasons.",
                        "Writing 'Closes #42' in the description closes that issue when the pull request merges.",
                    ],
                    resources=[
                        res("About pull requests", "https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests", GITHUB, "docs", 10),
                        res("How to do a code review", "https://google.github.io/eng-practices/review/reviewer/", ("Google engineering practices", "CC BY 3.0"), "docs", 30),
                    ],
                    questions=[
                        q("recall", "What is a pull request?", ["A request to download a repository", "A proposal to merge a branch, with a place for review and discussion", "A Git command that deletes branches", "A bug report"], 1, "Pull requests are where changes are proposed, reviewed and merged."),
                        q("understand", "Why keep pull requests small?", ["GitHub limits their size", "Small changes get reviewed faster and more carefully", "Big ones can't be merged", "Reviewers are paid per pull request"], 1, "Reviewers catch more in a small, focused change."),
                        q("apply", "Which review comment helps most?", ["This is wrong.", "This query runs inside the loop, so it hits the database once per student. Could we fetch them all at once?", "Rewrite everything.", "LGTM"], 1, "It's specific, explains the impact and suggests a way forward."),
                    ],
                ),
            ],
            "challenge": challenge(
                "pull-request-flow", "Collaborate through pull requests", minutes=120, skills=["Git", "GitHub", "Code review"],
                brief="With a friend or classmate, build a small feature together in one GitHub repository using branches and pull requests. Review each other's work, resolve at least one real merge conflict and merge only after approval.",
                checklist=["Every change reached main through a pull request", "Each pull request says what, why and how to test", "At least one review asked for a change that was then made", "One merge conflict resolved and described"],
            ),
        },
        {
            "title": "Advanced Git and open source",
            "summary": "A tidy history, faster debugging and your first contribution.",
            "concepts": [
                concept(
                    "rebase-clean-history", "Rebase and a tidy history", minutes=25, skills=["Git"],
                    summary="git rebase replays your commits on top of another branch, giving a straight, readable history. Interactive rebase (git rebase -i) lets you squash fix-ups, reorder and reword commits before you share them. The golden rule: never rebase commits that others have already pulled, because rewriting shared history breaks their copies. If you must update your own rebased branch on GitHub, use git push --force-with-lease, never plain --force.",
                    points=[
                        "Rebase moves your commits onto a new base; merge joins two histories.",
                        "git rebase -i squashes and rewords local commits before a pull request.",
                        "Never rewrite shared history; use --force-with-lease only on your own branch.",
                    ],
                    resources=[
                        res("Rebasing", "https://git-scm.com/book/en/v2/Git-Branching-Rebasing", PRO_GIT, "book", 25),
                        res("Rewriting history", "https://git-scm.com/book/en/v2/Git-Tools-Rewriting-History", PRO_GIT, "book", 25),
                        res("Learn Git Branching (interactive)", "https://learngitbranching.js.org/", LEARN_BRANCHING, "interactive", 45),
                    ],
                    questions=[
                        q("recall", "What does git rebase do?", ["Deletes a branch", "Replays your commits on top of another commit", "Creates a new repository", "Uploads to GitHub"], 1, "Rebase re-applies your commits onto a new base."),
                        q("understand", "Why is rebasing commits that teammates have already pulled a problem?", ["It's slower", "It rewrites history they already have, so their copies no longer match", "Git forbids it", "It loses the README"], 1, "Rewritten commits get new ids, so shared copies diverge."),
                        q("apply", "Before opening a pull request, your branch has five commits including 'fix typo' and 'oops'. What do you do?", ["Leave them", "Use git rebase -i to squash them into meaningful commits", "Delete the branch and start over", "Force-push to main"], 1, "Interactive rebase tidies local commits before review."),
                    ],
                ),
                concept(
                    "debug-with-history", "Debugging with history: log, blame and bisect", minutes=20, skills=["Git", "Debugging"],
                    summary="History is a debugging tool. git log -p shows each change, and git log -S finds the commits that added or removed a piece of text. git blame shows the last commit to change each line, so you can read the reasoning in its message. git bisect binary-searches your history for the commit that introduced a bug: mark one good and one bad commit, test each step, and Git narrows hundreds of commits down in a handful of steps.",
                    points=[
                        "git log -S 'text' finds the commits that added or removed that text.",
                        "git blame shows the last commit to touch each line; read its message for context.",
                        "git bisect finds a bad commit in about log2(n) steps; git bisect run automates it with a test.",
                    ],
                    resources=[
                        res("Debugging with Git", "https://git-scm.com/book/en/v2/Git-Tools-Debugging-with-Git", PRO_GIT, "book", 15),
                        res("git bisect", "https://git-scm.com/docs/git-bisect", GIT_DOCS, "docs", 20),
                    ],
                    questions=[
                        q("recall", "Which command finds the commit that introduced a bug by binary search?", ["git blame", "git bisect", "git stash", "git tag"], 1, "git bisect halves the range of suspect commits at each step."),
                        q("understand", "Roughly how many steps does git bisect need to search 1,000 commits?", ["About 10", "About 100", "About 500", "1,000"], 0, "Each step halves the range, and 2 to the power 10 is about 1,000."),
                        q("apply", "A line of code looks strange and you want to know why it was written that way. What helps most?", ["git blame on the line, then reading that commit's message and pull request", "Deleting the line", "git init", "git clean -fd"], 0, "blame leads you to the commit, and the commit explains the reason."),
                    ],
                ),
                concept(
                    "open-source-contribution", "Contributing to open source", minutes=20, skills=["GitHub", "Open source"],
                    summary="Open source runs on contributions, and yours count, documentation fixes included. Start by reading the README, the CONTRIBUTING guide and the code of conduct. Pick an issue labelled 'good first issue', say you're working on it, fork the repository, make the change on a branch and open a pull request that follows the project's rules. Licences decide how code can be reused: MIT and Apache 2.0 are permissive; the GPL requires work built on it to stay open.",
                    points=[
                        "Read CONTRIBUTING.md and the code of conduct before you start.",
                        "Fork → branch → change → pull request; link the issue and keep it focused.",
                        "Know the licence: MIT and Apache 2.0 are permissive; the GPL is copyleft.",
                    ],
                    resources=[
                        res("How to contribute to open source", "https://opensource.guide/how-to-contribute/", ("Open Source Guides", "CC BY 4.0"), "article", 25),
                        res("Contributing to a project", "https://docs.github.com/en/get-started/exploring-projects-on-github/contributing-to-a-project", GITHUB, "docs", 15),
                        on_bridgelyn("Add your contribution to your showcase", "/student/showcase"),
                    ],
                    questions=[
                        q("recall", "Which file usually explains how to contribute to a project?", ["LICENSE", "CONTRIBUTING.md", ".gitignore", "package-lock.json"], 1, "CONTRIBUTING.md sets out the project's rules for contributors."),
                        q("understand", "Why fork a repository before contributing?", ["Forks run faster", "You can't push to the original, so you push to your own copy and open a pull request from it", "Forking deletes the original", "GitHub requires two copies"], 1, "A fork is your own copy that you can push to."),
                        q("apply", "You found a typo in a popular library's docs. What's a good first step?", ["Email the maintainers your résumé", "Check for an existing issue, then fork, fix it on a branch and open a small pull request", "Post about it on social media", "Ignore it, because docs don't count"], 1, "Small, focused fixes are welcome and a great first contribution."),
                    ],
                ),
            ],
            "challenge": challenge(
                "first-open-source-pr", "Make an open-source contribution", minutes=180, skills=["GitHub", "Open source", "Git"],
                brief="Find a public open-source project you use, pick a 'good first issue' or a documentation fix, and get a pull request merged or reviewed by its maintainers. Add the link to your Bridgelyn showcase.",
                checklist=["The project's contributing guide was followed", "The pull request is focused and links the issue", "Maintainers' feedback was answered", "The contribution is in your showcase"],
            ),
        },
    ],
}
