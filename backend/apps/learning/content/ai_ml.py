from .helpers import FREE, SKLEARN, challenge, concept, q, res

MLCC = "https://developers.google.com/machine-learning/crash-course"
GOOGLE = ("Google for Developers", "CC BY 4.0")
D2L = ("Dive into Deep Learning", "CC BY-SA 4.0")
HF = ("Hugging Face", "Apache-2.0")

PATH = {
    "slug": "ai-ml-engineer",
    "title": "AI/ML Engineer",
    "track": "AI/ML Engineer",
    "role_keywords": ["ai", "ml", "machine learning", "artificial intelligence", "deep learning", "data scientist", "llm", "genai", "generative ai", "nlp", "computer vision"],
    "level": "intermediate",
    "hours": 30,
    "summary": "Go from the maths behind learning to modern AI: classic models, neural networks, transformers, retrieval, and how to evaluate AI systems responsibly.",
    "modules": [
        {
            "title": "Foundations",
            "summary": "The maths and habits behind every model.",
            "concepts": [
                concept(
                    "vectors-and-matrices", "Vectors and matrices for ML", minutes=25, skills=["Linear algebra"],
                    summary="Machine learning represents data as vectors and transformations as matrices. A dataset is a matrix of rows (examples) and columns (features), and many models predict with a weighted sum: the dot product of a feature vector and a weight vector.",
                    points=[
                        "A dot product multiplies matching entries and adds them up.",
                        "Matrix multiplication applies one transformation to many vectors at once.",
                        "Shapes must line up: (m × n) times (n × k) gives (m × k).",
                    ],
                    resources=[
                        res("Essence of linear algebra", "https://www.3blue1brown.com/topics/linear-algebra", ("3Blue1Brown", "Free to watch"), "video", 180),
                        res("Mathematics for Machine Learning", "https://mml-book.github.io/", ("Deisenroth, Faisal and Ong", FREE), "book", 300),
                    ],
                    questions=[
                        q("recall", "What is the dot product of [1, 2] and [3, 4]?", ["10", "11", "[3, 8]", "24"], 1, "1 × 3 + 2 × 4 = 11."),
                        q("understand", "A dataset has 500 students and 8 features. What shape is its matrix?", ["8 × 500", "500 × 8", "500 × 500", "8 × 8"], 1, "Rows are examples and columns are features."),
                        q("apply", "You multiply a (500 × 8) feature matrix by weights to get one score per student. What shape must the weights be?", ["(8 × 1)", "(500 × 1)", "(1 × 500)", "(8 × 8)"], 0, "(500 × 8) × (8 × 1) gives (500 × 1): one score per student."),
                    ],
                ),
                concept(
                    "gradient-descent", "Gradient descent", minutes=20, skills=["Machine learning"],
                    summary="Training a model means finding weights that make the loss — a measure of error — as small as possible. Gradient descent takes repeated small steps downhill: it computes the gradient of the loss and moves the weights against it. The learning rate sets the size of each step.",
                    points=[
                        "The gradient points uphill, so step the opposite way.",
                        "Too large a learning rate overshoots; too small learns slowly.",
                        "Stochastic and mini-batch variants use a subset of the data per step.",
                    ],
                    resources=[
                        res("Machine Learning Crash Course", MLCC, GOOGLE, "course", 900),
                        res("Dive into Deep Learning", "https://d2l.ai/", D2L, "book", 120),
                    ],
                    questions=[
                        q("recall", "In gradient descent, which way do the weights move?", ["Along the gradient", "Against the gradient", "Randomly", "They don't move"], 1, "Moving against the gradient reduces the loss."),
                        q("understand", "The loss jumps up and down and never settles. What's the likely cause?", ["The learning rate is too high", "There is too much data", "There are too few features", "The model is perfect"], 0, "Large steps overshoot the minimum."),
                        q("apply", "Computing the gradient over 10 million examples per step is too slow. What helps?", ["Use mini-batches", "Remove the loss function", "Set the learning rate to zero", "Train on one example, once"], 0, "Mini-batch gradient descent estimates the gradient from a small sample each step."),
                    ],
                ),
                concept(
                    "data-splits-overfitting", "Train, validation and test splits", minutes=20, skills=["Machine learning"],
                    summary="A model must work on data it hasn't seen. Split the data into training (to fit), validation (to tune) and test (to report once, at the end). Overfitting means the model memorises its training data: training error falls while validation error rises.",
                    points=[
                        "Never tune on the test set; it must stay unseen.",
                        "Overfitting: great on training data, poor on new data.",
                        "Fix it with more data, simpler models, regularisation or early stopping.",
                    ],
                    resources=[
                        res("Cross-validation", "https://scikit-learn.org/stable/modules/cross_validation.html", SKLEARN, "docs", 25),
                        res("Machine Learning Crash Course", MLCC, GOOGLE, "course", 60),
                    ],
                    questions=[
                        q("recall", "Which split should you use only once, at the end?", ["Training", "Validation", "Test", "All of them"], 2, "The test set estimates real-world performance only if it stays untouched."),
                        q("understand", "Training accuracy is 99% but validation accuracy is 70%. What's happening?", ["Underfitting", "Overfitting", "Perfect generalisation", "A bug in the test set"], 1, "A large gap means the model memorised the training data."),
                        q("apply", "Which is a reasonable fix for that gap?", ["Train longer on the same data", "Add regularisation or more data", "Tune on the test set", "Remove the validation set"], 1, "Regularisation and more data reduce memorisation."),
                    ],
                ),
            ],
            "challenge": challenge(
                "first-model", "Train and evaluate your first model", minutes=150, skills=["Machine learning", "Python"],
                brief="With scikit-learn and an open dataset, train a simple baseline and one better model, compare them on a validation set, and report the final test score once.",
                checklist=["A clear train, validation and test split", "A simple baseline to beat", "A metric chosen for the problem", "The test set used only at the end"],
            ),
        },
        {
            "title": "Models",
            "summary": "The models that solve most real problems.",
            "concepts": [
                concept(
                    "linear-logistic-regression", "Linear and logistic regression", minutes=20, skills=["Machine learning"],
                    summary="Linear regression predicts a number as a weighted sum of features. Logistic regression predicts a probability for a yes-or-no outcome by passing that sum through a sigmoid. Both are fast, interpretable baselines to try before anything fancy.",
                    points=[
                        "Linear regression predicts continuous values, such as salary.",
                        "Logistic regression predicts class probabilities, such as hired or not.",
                        "Start with a simple baseline; complex models must beat it.",
                    ],
                    resources=[
                        res("Linear models", "https://scikit-learn.org/stable/modules/linear_model.html", SKLEARN, "docs", 30),
                        res("Machine Learning Crash Course", MLCC, GOOGLE, "course", 60),
                    ],
                    questions=[
                        q("recall", "Which model predicts the probability that a candidate is shortlisted?", ["Linear regression", "Logistic regression", "k-means", "PCA"], 1, "Logistic regression outputs probabilities for binary outcomes."),
                        q("understand", "Why start with a simple baseline?", ["Simple models are always best", "It shows whether a complex model actually adds value", "Baselines train on the test set", "scikit-learn requires it"], 1, "Without a baseline you can't tell whether complexity helps."),
                        q("apply", "You predict a student's expected salary in LPA. Which model type fits first?", ["Linear regression", "Logistic regression", "A clustering model", "A sorting algorithm"], 0, "Salary is a continuous number, so it's a regression problem."),
                    ],
                ),
                concept(
                    "trees-and-ensembles", "Decision trees and ensembles", minutes=20, skills=["Machine learning"],
                    summary="Decision trees split data with yes-or-no questions on features, which makes them easy to explain. Single trees overfit, so ensembles combine many: random forests average independent trees, while gradient boosting adds trees that fix earlier mistakes. On tabular data, boosted trees are often the strongest baseline.",
                    points=[
                        "A deep single tree memorises: limit its depth or use an ensemble.",
                        "Random forest: many trees on random samples, averaged.",
                        "Gradient boosting: trees added one by one to correct errors.",
                    ],
                    resources=[
                        res("Ensembles", "https://scikit-learn.org/stable/modules/ensemble.html", SKLEARN, "docs", 30),
                        res("Decision trees", "https://scikit-learn.org/stable/modules/tree.html", SKLEARN, "docs", 20),
                    ],
                    questions=[
                        q("recall", "How does a random forest make a prediction?", ["It uses the deepest tree", "It combines the predictions of many trees", "It picks a random answer", "It uses one feature only"], 1, "Averaging many trees reduces variance."),
                        q("understand", "Why does a single, very deep tree overfit?", ["It asks too few questions", "It can carve out a leaf for almost every training example", "Trees can't overfit", "It ignores features"], 1, "Unlimited depth lets the tree memorise noise."),
                        q("apply", "You have a table of student features and want strong accuracy quickly. A good first strong model is…", ["A gradient-boosted tree model", "A 70-billion-parameter language model", "Linear regression on scanned images", "No model"], 0, "Boosted trees are a strong default for tabular data."),
                    ],
                ),
                concept(
                    "neural-networks", "Neural networks", minutes=25, skills=["Deep learning"],
                    summary="A neural network stacks layers of weighted sums followed by non-linear activations, which lets it learn complex patterns. Training uses backpropagation to compute gradients through every layer. Networks shine on images, audio and text, where hand-made features fall short.",
                    points=[
                        "Each layer: a weighted sum, then an activation such as ReLU.",
                        "Backpropagation applies the chain rule to get every weight's gradient.",
                        "Networks need more data and compute than classic models.",
                    ],
                    resources=[
                        res("Dive into Deep Learning", "https://d2l.ai/", D2L, "book", 600),
                        res("Neural networks", "https://www.3blue1brown.com/topics/neural-networks", ("3Blue1Brown", "Free to watch"), "video", 60),
                    ],
                    questions=[
                        q("recall", "What does an activation function add to a network?", ["Speed", "Non-linearity, so it can learn complex patterns", "More data", "Labels"], 1, "Without non-linear activations, stacked layers collapse into one linear map."),
                        q("understand", "What does backpropagation compute?", ["The training data", "The gradient of the loss for every weight", "The test accuracy", "The learning rate"], 1, "It applies the chain rule backwards through the layers."),
                        q("apply", "You need to classify photos of handwritten forms. Which model family suits best?", ["A neural network such as a CNN", "Linear regression", "A pivot table", "A one-split decision stump"], 0, "Neural networks learn visual features directly from pixels."),
                    ],
                ),
            ],
            "challenge": challenge(
                "compare-three-models", "Compare three models", minutes=150, skills=["Machine learning"],
                brief="On one open dataset, compare logistic regression, a random forest and a gradient-boosted model. Report the results, analyse where the best model fails, and note any fairness or data limitations.",
                checklist=["The same splits for every model", "A table of results", "An error analysis of the best model", "A note on fairness or data limitations"],
            ),
        },
        {
            "title": "Modern AI",
            "summary": "Transformers, retrieval and AI you can trust.",
            "concepts": [
                concept(
                    "transformers-attention", "Transformers and attention", minutes=25, skills=["LLMs", "Deep learning"],
                    summary="Transformers read sequences with attention: each token weighs every other token to decide what matters for its meaning. This handles long-range context and trains in parallel, which is why transformers power today's language models.",
                    points=[
                        "Text is split into tokens and turned into vectors (embeddings).",
                        "Self-attention lets every token look at every other token.",
                        "Large language models are transformers trained to predict the next token.",
                    ],
                    resources=[
                        res("LLM Course", "https://huggingface.co/learn/llm-course", HF, "course", 600),
                        res("Attention Is All You Need (2017)", "https://arxiv.org/abs/1706.03762", ("arXiv", FREE), "paper", 60),
                    ],
                    questions=[
                        q("recall", "What do large language models learn to predict during pre-training?", ["The next token", "The test score", "Image pixels only", "The learning rate"], 0, "Next-token prediction over large text collections is the core objective."),
                        q("understand", "Why did attention help with long sentences?", ["It reads one word at a time", "Each token can look directly at any other token, however far away", "It removes context", "It shortens the text"], 1, "Attention connects distant tokens in one step."),
                        q("apply", "A model handles 8,000 tokens of context, but your document has 30,000. What's sensible?", ["Paste it all anyway", "Split it into chunks and retrieve the relevant ones", "Delete the document", "Translate it"], 1, "Chunking plus retrieval fits the useful parts into the context window."),
                    ],
                ),
                concept(
                    "embeddings-rag", "Embeddings and retrieval-augmented generation", minutes=25, skills=["RAG", "LLMs"],
                    summary="Embeddings turn text into vectors where similar meanings sit close together. Retrieval-augmented generation (RAG) finds the passages most similar to a question and gives them to a language model, so answers are grounded in your sources and can cite them.",
                    points=[
                        "Similar meaning, nearby vectors: compare them with cosine similarity.",
                        "RAG: chunk documents, embed them, retrieve the closest chunks, then generate.",
                        "Show the sources with each answer so people can check them.",
                    ],
                    resources=[
                        res("LLM Course", "https://huggingface.co/learn/llm-course", HF, "course", 120),
                        res("Retrieval-Augmented Generation (2020)", "https://arxiv.org/abs/2005.11401", ("arXiv", FREE), "paper", 60),
                    ],
                    questions=[
                        q("recall", "What do embeddings capture?", ["File sizes", "Meaning, as positions in a vector space", "Fonts", "Passwords"], 1, "Texts with similar meanings get similar vectors."),
                        q("understand", "Why does RAG reduce made-up answers?", ["It makes the model bigger", "The model answers from retrieved source text that it can cite", "It removes the model", "It slows the model down"], 1, "Grounding answers in retrieved passages keeps them checkable."),
                        q("apply", "Jo should answer questions about a lesson. What's the RAG pipeline?", ["Fine-tune a new model every day", "Chunk the lesson, embed the chunks, retrieve the best ones per question, then answer citing them", "Ask the model without context", "Copy the first web search result"], 1, "That is the standard retrieve-then-generate loop."),
                    ],
                ),
                concept(
                    "responsible-ai", "Evaluating AI responsibly", minutes=20, skills=["Responsible AI"],
                    summary="AI systems can be wrong, biased or unsafe in ways that averages hide. Evaluate on realistic test sets, check performance for each group, keep a person in the loop for high-stakes decisions, and be clear about what the system cannot do. Frameworks such as the NIST AI Risk Management Framework give a checklist.",
                    points=[
                        "Measure accuracy for each group, not just overall.",
                        "High-stakes decisions such as hiring need human review.",
                        "Document limitations, data sources and known failure cases.",
                    ],
                    resources=[
                        res("AI Risk Management Framework", "https://www.nist.gov/itl/ai-risk-management-framework", ("NIST", "Public domain"), "docs", 60),
                        res("Machine Learning Crash Course — fairness", MLCC, GOOGLE, "course", 45),
                    ],
                    questions=[
                        q("recall", "Why check model accuracy for each group separately?", ["It's faster", "An overall average can hide poor performance for some groups", "Python requires it", "Groups don't matter"], 1, "Disaggregated metrics reveal uneven performance."),
                        q("understand", "A screening model rejects good candidates from smaller towns more often. What's the right response?", ["Ship it anyway", "Investigate the data and model, and add human review", "Hide the result", "Exclude candidates from small towns"], 1, "Find the cause, and keep people in the loop for consequential decisions."),
                        q("apply", "You're launching an AI career assistant. What should the interface say?", ["Nothing", "That it can make mistakes, with its sources shown", "That it is always right", "That human mentors are no longer needed"], 1, "Honest limits and visible sources build appropriate trust."),
                    ],
                ),
            ],
            "challenge": challenge(
                "small-rag-assistant", "Build a small RAG assistant", minutes=180, skills=["RAG", "LLMs", "Python"],
                brief="Build a question-answering assistant over a set of open documents (for example your syllabus notes). It must retrieve passages, answer with citations, and say when it doesn't know.",
                checklist=["Documents chunked and embedded", "Answers cite the passages used", "Says 'I don't know' when nothing relevant is found", "Ten test questions with expected answers"],
            ),
        },
    ],
}
