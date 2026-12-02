from .helpers import FREE, HF, NIST, OWASP, PEG, SRE, WIKI, challenge, concept, q, res

NIST_AI_RMF = "https://www.nist.gov/itl/ai-risk-management-framework"

PATH = {
    "slug": "generative-ai",
    "title": "Generative AI engineering",
    "track": "GenAI Engineer",
    "role_keywords": ["genai", "generative ai", "llm", "prompt engineer", "ai engineer", "ai developer", "chatbot", "conversational ai", "nlp"],
    "level": "intermediate",
    "hours": 26,
    "summary": "Build with large language models: how they generate text, prompting, open models you can run yourself, structured output and tool use, evaluation, agents, fine-tuning, LLM security and the cost of running it all.",
    "modules": [
        {
            "title": "Working with LLMs",
            "summary": "How models generate text and how to steer them.",
            "concepts": [
                concept(
                    "llm-tokens-sampling", "How LLMs generate text", minutes=20, skills=["LLMs"],
                    summary="A large language model reads text as tokens — pieces of words — and predicts the next token, again and again. Everything must fit in its context window: instructions, documents and the conversation so far. Sampling settings shape the output: a low temperature gives focused, repeatable answers; a higher one gives more varied answers. Models can state false things fluently, so ground them in sources and check anything that matters.",
                    points=[
                        "Text → tokens → next-token prediction, one token at a time.",
                        "The context window limits how much the model can see at once.",
                        "Temperature trades consistency for variety; models can 'hallucinate' facts.",
                    ],
                    resources=[
                        res("Hugging Face LLM course: transformer models", "https://huggingface.co/learn/llm-course/chapter1/1", HF, "course", 60),
                        res("Hugging Face LLM course: tokenizers", "https://huggingface.co/learn/llm-course/chapter2/4", HF, "course", 20),
                        res("Hallucination (artificial intelligence)", "https://en.wikipedia.org/wiki/Hallucination_(artificial_intelligence)", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "What does an LLM predict at each step?", ["The next token", "The whole answer at once", "A database query", "An image"], 0, "Generation is repeated next-token prediction."),
                        q("understand", "You want the same structured answer every time for the same input. Which setting helps?", ["A higher temperature", "A low temperature", "A longer password", "A bigger font"], 1, "Low temperature makes sampling more deterministic."),
                        q("apply", "A chatbot confidently cites a placement rule that doesn't exist. What's the best fix?", ["Raise the temperature", "Ground answers in retrieved official documents and show the sources", "Ask users to trust it", "Make the answers longer"], 1, "Grounding plus citations makes answers checkable."),
                    ],
                ),
                concept(
                    "prompting-patterns", "Prompting patterns that work", minutes=20, skills=["Prompt engineering", "LLMs"],
                    summary="Good prompts read like a brief to a smart new colleague: the goal, the context, the constraints and the format you want back. Show one to three worked examples (few-shot) when the format matters. Ask the model to work through a problem step by step before answering, split big jobs into a chain of smaller prompts, and keep a set of test inputs so you can tell whether a change actually helped.",
                    points=[
                        "State the goal, audience, constraints and output format explicitly.",
                        "Few-shot examples teach format and tone better than adjectives.",
                        "Break big tasks into steps; test every prompt change on a fixed set of inputs.",
                    ],
                    resources=[
                        res("Few-shot prompting", "https://www.promptingguide.ai/techniques/fewshot", PEG, "docs", 15),
                        res("LLM settings", "https://www.promptingguide.ai/introduction/settings", PEG, "docs", 10),
                        res("Prompt engineering", "https://en.wikipedia.org/wiki/Prompt_engineering", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "What is few-shot prompting?", ["Giving the model a few worked examples in the prompt", "Asking very short questions", "Training a model on a few GPUs", "Limiting the answer to a few words"], 0, "Examples in the prompt show the model what you want."),
                        q("understand", "Why keep a fixed set of test inputs when editing a prompt?", ["To use more tokens", "So you can see whether a change improves results overall rather than on one example", "Models require it", "To slow the model down"], 1, "One good example can hide regressions elsewhere."),
                        q("apply", "The model's résumé feedback is vague. Which prompt change helps most?", ["Add 'be good'", "Give the target role, a rubric, an example of strong feedback and the exact output format", "Use capital letters", "Ask it to be creative"], 1, "Specific context, criteria and examples produce specific output."),
                    ],
                ),
                concept(
                    "open-models-local", "Open models and running them yourself", minutes=20, skills=["LLMs", "Open source"],
                    summary="Open-weight models such as Llama, Mistral, Gemma and Qwen can be downloaded and run on your own hardware with tools such as Ollama or Hugging Face Transformers. That keeps data on your machines and avoids per-token fees, but you handle the hardware, updates and safety. Read each model card for its licence — some limit how you may use the model — its training data and its known limits. Smaller and quantised models run on a laptop; bigger ones need GPUs.",
                    points=[
                        "Open weights run locally with Ollama or Transformers, so data stays with you.",
                        "Always read the model card: licence, intended use and limits.",
                        "Quantised models trade a little quality for much less memory.",
                    ],
                    resources=[
                        res("Model cards", "https://huggingface.co/docs/hub/model-cards", HF, "docs", 15),
                        res("Ollama", "https://github.com/ollama/ollama", ("Ollama", "MIT"), "docs", 20),
                        res("Hugging Face LLM course", "https://huggingface.co/learn/llm-course/chapter1/1", HF, "course", 60),
                    ],
                    questions=[
                        q("recall", "Where do you find a Hugging Face model's licence and intended use?", ["In its model card", "In the browser history", "In the tokenizer", "Nowhere"], 0, "The model card documents licence, use and limits."),
                        q("understand", "Why might a college run an open model on its own server?", ["Open models are always more accurate", "Student data stays on its machines and there are no per-token fees", "It needs no hardware", "The law requires it"], 1, "Self-hosting keeps data in-house and costs predictable."),
                        q("apply", "You want to try a 7-billion-parameter model on a laptop with 16 GB of memory. What helps?", ["A quantised (for example 4-bit) version run with a tool such as Ollama", "The full 32-bit weights", "A bigger monitor", "Nothing will work"], 0, "Quantisation shrinks the model enough to fit in memory."),
                    ],
                ),
            ],
            "challenge": challenge(
                "prompt-test-bench", "Build a prompt test bench", minutes=150, skills=["Prompt engineering", "LLMs", "Python"],
                brief="Pick one task — grading short answers, summarising job descriptions or tagging skills — and build a prompt plus a set of 20 test inputs with expected outputs. Run it on two models (one an open model run locally, if you can), score the results and improve the prompt in recorded steps.",
                checklist=["20 test cases with expected outputs", "A script that runs the prompt and scores the outputs", "Results for two models compared in a table", "Each prompt change recorded with its effect on the score"],
            ),
        },
        {
            "title": "Building LLM apps",
            "summary": "From a prompt to a product.",
            "concepts": [
                concept(
                    "structured-output-tools", "Structured output and tool use", minutes=25, skills=["LLMs", "API design"],
                    summary="Applications need data, not prose. Ask for JSON that matches a schema, validate it, and retry or fall back when it doesn't parse. With tool use (function calling), you describe functions — search_jobs(skill, city), for example — and the model replies with a call and its arguments; your code runs it, returns the result, and the model carries on. Your code stays in charge: check the arguments and permissions before running anything.",
                    points=[
                        "Request JSON against a schema and validate every response.",
                        "Tool use: the model proposes a function call; your code decides whether to run it.",
                        "Never let model output run code or queries without checks.",
                    ],
                    resources=[
                        res("Hugging Face agents course: what are tools?", "https://huggingface.co/learn/agents-course/unit1/tools", HF, "course", 20),
                        res("Function calling with LLMs", "https://www.promptingguide.ai/applications/function_calling", PEG, "docs", 15),
                    ],
                    questions=[
                        q("recall", "In tool use, who actually runs the function?", ["The model, inside its servers", "Your application code, after checking the call", "The user's browser", "Nobody"], 1, "The model only proposes calls; your code executes them."),
                        q("understand", "Why validate JSON returned by a model?", ["Models can return malformed or unexpected fields, and your code must not crash or trust them blindly", "JSON is always correct", "Validation makes it faster", "Only for security audits"], 0, "Model output is untrusted input."),
                        q("apply", "The model calls delete_account(user_id) for a different user than the one chatting. What should your code do?", ["Run it, because the model decided", "Refuse: check permissions in code, not in the prompt", "Ask the model if it's sure", "Log it and run it"], 1, "Authorisation belongs in code the model can't talk its way around."),
                    ],
                ),
                concept(
                    "evaluating-llm-apps", "Evaluating LLM applications", minutes=20, skills=["LLMs", "Evaluation"],
                    summary="If you can't measure it, you can't improve it. Build an evaluation set from real cases, including hard and adversarial ones. Use exact checks where you can (valid JSON, the right label, a cited source), rubric-based human review for quality, and model-graded scoring only after checking that it agrees with people. Track accuracy, refusals, hallucinations, latency and cost for every change, and keep watching once real users arrive.",
                    points=[
                        "An evaluation set of real, hard and adversarial cases comes first.",
                        "Prefer exact checks; calibrate LLM-as-judge scores against human ratings.",
                        "Track quality, cost and latency for every prompt or model change.",
                    ],
                    resources=[
                        res("LLM evaluation guidebook", "https://github.com/huggingface/evaluation-guidebook", ("Hugging Face", FREE), "docs", 45),
                        res("AI Risk Management Framework", NIST_AI_RMF, NIST, "docs", 30),
                    ],
                    questions=[
                        q("recall", "What should you build before tuning an LLM app?", ["A logo", "An evaluation set of real and hard cases", "A bigger prompt", "A mobile app"], 1, "Without a test set you can't tell better from worse."),
                        q("understand", "Why check an LLM judge against human ratings?", ["Model graders can be biased or wrong, so you need evidence they agree with people", "Humans are slower", "The API requires it", "Judges never make mistakes"], 0, "A grader is only useful if it tracks human judgement."),
                        q("apply", "Switching to a cheaper model cuts costs by 60%. How do you decide whether to ship it?", ["Ship it, because cheaper is better", "Run both on the evaluation set and compare quality, failures and latency first", "Ask one colleague", "Flip a coin"], 1, "Evidence from the evaluation set decides."),
                    ],
                ),
                concept(
                    "ai-agents", "AI agents: tools, plans and guardrails", minutes=25, skills=["LLMs", "Agents"],
                    summary="An agent is an LLM in a loop: it reads the goal, decides on an action, calls a tool, looks at the result and repeats until it's done. Agents help when the steps aren't known in advance, but every loop adds cost, delay and chances to go wrong. Give agents a few well-described tools, limits on steps and spending, a log of every action and a human approval step for anything that can't be undone.",
                    points=[
                        "The agent loop: think → act with a tool → observe → repeat.",
                        "Use a fixed workflow when the steps are known; an agent when they aren't.",
                        "Guardrails: few tools, step limits, full logs and human approval for risky actions.",
                    ],
                    resources=[
                        res("Hugging Face agents course", "https://huggingface.co/learn/agents-course/unit1/introduction", HF, "course", 90),
                        res("LLM agents", "https://www.promptingguide.ai/research/llm-agents", PEG, "docs", 20),
                        res("AI Risk Management Framework", NIST_AI_RMF, NIST, "docs", 30),
                    ],
                    questions=[
                        q("recall", "What makes an LLM application an agent?", ["It runs in a loop, choosing and calling tools based on the results", "It uses a large model", "It has a chat window", "It runs on a GPU"], 0, "Agents decide their next action from what they observe."),
                        q("understand", "Why prefer a fixed workflow when the steps are known?", ["It's cheaper, faster and more predictable than letting an agent decide", "Agents can't use tools", "Workflows are newer", "There's no difference"], 0, "Don't pay for autonomy you don't need."),
                        q("apply", "An agent can email recruiters on a student's behalf. Which guardrail matters most?", ["A bigger model", "The student approves each email before it's sent", "More tools", "No logs, for privacy"], 1, "Irreversible actions need a human yes."),
                    ],
                ),
            ],
            "challenge": challenge(
                "tool-using-assistant", "Build a tool-using study assistant", minutes=210, skills=["LLMs", "Agents", "Python"],
                brief="Build an assistant that can call two tools you write — for example, searching a course catalogue and creating a study plan — with JSON validation, a step limit and logs. Evaluate it on 15 test requests, including some it should refuse.",
                checklist=["Two tools with clear schemas, validated in code", "A step limit and a log of every tool call", "An evaluation of 15 requests with the results", "At least three requests it correctly refuses or asks to confirm"],
            ),
        },
        {
            "title": "Advanced and responsible",
            "summary": "Customise models, secure them and run them affordably.",
            "concepts": [
                concept(
                    "fine-tuning-lora", "Fine-tuning and LoRA", minutes=25, skills=["LLMs", "Fine-tuning"],
                    summary="Fine-tuning trains an existing model further on your examples so it learns a format, a style or a narrow skill. Parameter-efficient methods such as LoRA train small add-on matrices instead of every weight, so a single GPU can do the job. Reach for prompting first, retrieval when the model needs your facts, and fine-tuning when you have hundreds of good examples of a behaviour that prompting can't produce reliably. Hold out a test set to prove it helped.",
                    points=[
                        "Prompting → retrieval (for knowledge) → fine-tuning (for behaviour).",
                        "LoRA trains small adapter weights: cheaper, faster and easy to swap.",
                        "Quality beats quantity in training data; always compare on a held-out test set.",
                    ],
                    resources=[
                        res("PEFT", "https://huggingface.co/docs/peft/index", HF, "docs", 30),
                        res("Hugging Face LLM course: fine-tuning a pretrained model", "https://huggingface.co/learn/llm-course/chapter3/1", HF, "course", 60),
                        res("Fine-tuning (deep learning)", "https://en.wikipedia.org/wiki/Fine-tuning_(deep_learning)", WIKI, "article", 15),
                    ],
                    questions=[
                        q("recall", "What does LoRA train?", ["Small adapter matrices added to the model, not all its weights", "A brand-new model from scratch", "Only the tokenizer", "The GPU drivers"], 0, "LoRA learns low-rank updates alongside frozen weights."),
                        q("understand", "A model must answer from your college's latest placement policy, which changes every term. What fits best?", ["Fine-tune it every term", "Retrieval: fetch the current policy document at question time", "Raise the temperature", "Train a model from scratch"], 1, "Changing facts belong in retrieval, not in weights."),
                        q("apply", "Prompting alone gives inconsistent output in a strict report format, and you have 800 good examples. What's a sensible next step?", ["Give up", "Fine-tune with LoRA on most of the examples and test on a held-out set", "Use all 800 for testing only", "Increase the temperature"], 1, "Enough good examples make fine-tuning worth trying, with proof from a test set."),
                    ],
                ),
                concept(
                    "llm-security", "LLM security: prompt injection and data leaks", minutes=20, skills=["LLMs", "Security"],
                    summary="LLM apps bring new risks. Prompt injection hides instructions in user input, or in documents, web pages and emails the model reads, trying to make it ignore your rules or misuse its tools. Models can also leak data from their context. Defend in layers: treat all model input and output as untrusted, give tools the least privilege they need, keep secrets out of prompts, filter outputs and require approval for risky actions. The OWASP Top 10 for LLM Applications lists the main risks.",
                    points=[
                        "Prompt injection can come from users or from content the model reads.",
                        "Least privilege for tools; secrets never go in prompts.",
                        "Treat model output as untrusted input and validate it before acting.",
                    ],
                    resources=[
                        res("OWASP Top 10 for LLM Applications", "https://genai.owasp.org/llm-top-10/", OWASP, "docs", 40),
                        res("Prompt injection", "https://en.wikipedia.org/wiki/Prompt_injection", WIKI, "article", 15),
                        res("AI Risk Management Framework", NIST_AI_RMF, NIST, "docs", 30),
                    ],
                    questions=[
                        q("recall", "What is prompt injection?", ["Instructions hidden in input or content that try to override the app's rules", "A way to speed up prompts", "A training method", "A type of SQL index"], 0, "Injected text tries to take over the model's behaviour."),
                        q("understand", "Why is an email-reading assistant at risk even if its users are trusted?", ["The emails it reads can contain hidden instructions from strangers", "Email is slow", "Models can't read email", "Users type too fast"], 0, "Anything the model reads is a possible attack channel."),
                        q("apply", "Where should the database password for your LLM app live?", ["In the system prompt", "In server-side configuration the model never sees", "In the user's first message", "In the training data"], 1, "Secrets the model never sees can't be leaked by it."),
                    ],
                ),
                concept(
                    "llm-cost-latency", "Cost, latency and production", minutes=20, skills=["LLMs", "MLOps"],
                    summary="LLM costs grow with the tokens going in and out, and latency grows with model size and output length. Use the smallest model that passes your evaluation, keep prompts lean, cache repeated answers, stream responses so users see progress, and batch background work. Set timeouts and fallbacks — a smaller model or a non-AI path — and monitor cost, errors and quality per feature so a bad change is caught early.",
                    points=[
                        "Cost ≈ (input tokens + output tokens) × price, so trim both.",
                        "Right-size the model; cache, stream and batch where you can.",
                        "Timeouts, fallbacks and per-feature monitoring keep the product usable.",
                    ],
                    resources=[
                        res("Optimizing LLMs for speed and memory", "https://huggingface.co/docs/transformers/llm_tutorial_optimization", HF, "docs", 40),
                        res("Monitoring distributed systems", "https://sre.google/sre-book/monitoring-distributed-systems/", SRE, "book", 30),
                    ],
                    questions=[
                        q("recall", "What mainly drives the cost of an LLM API call?", ["The number of input and output tokens", "The user's screen size", "The time of day", "The number of open tabs"], 0, "Providers price by tokens."),
                        q("understand", "Why stream responses token by token?", ["It reduces the total tokens", "Users see the answer start quickly instead of waiting for all of it", "It's cheaper", "Streaming improves accuracy"], 1, "Streaming cuts perceived waiting time."),
                        q("apply", "Ask Jo answers the same 200 FAQ questions all day. What cuts cost most with no loss of quality?", ["Use a bigger model", "Cache the answers to repeated questions", "Add more instructions to every prompt", "Turn off logging"], 1, "A cached answer costs nothing to serve again."),
                    ],
                ),
            ],
            "challenge": challenge(
                "llm-decision-memo", "Ship an LLM feature responsibly", minutes=240, skills=["LLMs", "Security", "Evaluation"],
                brief="Take one LLM feature you've built and make it ready for real users: an evaluation report, a prompt-injection test set with results, cost and latency per request, and a one-page memo on whether prompting, retrieval or fine-tuning is the right next step.",
                checklist=["An evaluation report with quality, cost and latency", "At least ten prompt-injection attempts and how the app handled them", "Timeouts and a fallback path", "A one-page decision memo backed by evidence"],
            ),
        },
    ],
}
