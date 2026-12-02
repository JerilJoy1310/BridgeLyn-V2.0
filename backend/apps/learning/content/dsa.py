from .helpers import CPALGO, ERICKSON, OCW, PYDOCS, WIKI, challenge, concept, q, res

ODS = ("Open Data Structures (Pat Morin)", "CC BY 2.5")
THE_ALGORITHMS = ("TheAlgorithms/Python", "MIT")

PATH = {
    "slug": "data-structures-algorithms",
    "title": "Data structures & algorithms",
    "track": "Software Engineer",
    "role_keywords": ["software engineer", "software developer", "sde", "competitive programming", "algorithm", "programmer"],
    "level": "intermediate",
    "hours": 30,
    "summary": "The problem-solving core of technical interviews: complexity, arrays and hash maps, recursion, linked lists, trees, graphs, sorting and searching, two pointers and dynamic programming.",
    "modules": [
        {
            "title": "Foundations",
            "summary": "Measure, store and break problems down.",
            "concepts": [
                concept(
                    "big-o-complexity", "Big-O and complexity", minutes=20, skills=["Algorithms"],
                    summary="Big-O describes how running time or memory grows as the input grows, ignoring constant factors. O(1) is constant, O(log n) halves the problem each step, O(n) touches each item once, O(n log n) is efficient sorting and O(n²) compares every pair. For a million items, the difference between O(n log n) and O(n²) is seconds versus hours.",
                    points=[
                        "Keep the fastest-growing term and drop constants: 3n² + 5n is O(n²).",
                        "Common classes: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ).",
                        "Think about both time and memory; interviewers ask for both.",
                    ],
                    resources=[
                        res("Big O notation", "https://en.wikipedia.org/wiki/Big_O_notation", WIKI, "article", 20),
                        res("Algorithms", "https://jeffe.cs.illinois.edu/teaching/algorithms/", ERICKSON, "book", 900),
                        res("Introduction to Algorithms (6.006)", "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", OCW, "course", 1200),
                    ],
                    questions=[
                        q("recall", "What is the time complexity of reading an array element by its index?", ["O(1)", "O(log n)", "O(n)", "O(n²)"], 0, "Indexing jumps straight to the element."),
                        q("understand", "Two nested loops, each over n items, do constant work inside. What's the complexity?", ["O(n)", "O(n log n)", "O(n²)", "O(2n)"], 2, "n iterations of an n-step loop is n × n."),
                        q("apply", "n is one million. Which approach is practical?", ["O(n²), about 10¹² steps", "O(n log n), about 2 × 10⁷ steps", "O(2ⁿ)", "They're all fine"], 1, "n log n is about 20 million steps; n² is a trillion."),
                    ],
                ),
                concept(
                    "arrays-hash-maps", "Arrays, strings and hash maps", minutes=25, skills=["Data structures"],
                    summary="Arrays store items side by side, so indexing is O(1) but inserting in the middle shifts everything after it (O(n)). Strings behave like arrays of characters and can't be changed in place in many languages. Hash maps (dict in Python, HashMap in Java) give average O(1) insert and lookup by key, which turns many O(n²) 'find a pair' problems into O(n).",
                    points=[
                        "Array index O(1); insert or delete in the middle O(n).",
                        "Hash map lookup and insert are O(1) on average.",
                        "Classic trick: store what you've seen in a hash map to avoid a second loop (two-sum).",
                    ],
                    resources=[
                        res("Hash table", "https://en.wikipedia.org/wiki/Hash_table", WIKI, "article", 20),
                        res("Open Data Structures", "https://opendatastructures.org/", ODS, "book", 600),
                        res("Algorithms in Python", "https://github.com/TheAlgorithms/Python", THE_ALGORITHMS, "docs", 30),
                    ],
                    questions=[
                        q("recall", "What's the average time to look up a key in a hash map?", ["O(1)", "O(log n)", "O(n)", "O(n²)"], 0, "Hashing jumps to the right bucket in constant time on average."),
                        q("understand", "Why is inserting at the start of an array O(n)?", ["Arrays are sorted", "Every existing item has to shift one place", "Memory is slow", "Arrays can't grow"], 1, "All n items move to make room."),
                        q("apply", "Find two numbers in a list that add up to a target, in O(n). Which approach works?", ["Check every pair", "Walk the list once, storing each number in a hash map and checking whether target minus the number is already there", "Sort and print", "Try every subset recursively"], 1, "One pass with a hash map finds the pair in linear time."),
                    ],
                ),
                concept(
                    "recursion-basics", "Recursion", minutes=20, skills=["Algorithms"],
                    summary="A recursive function solves a problem by calling itself on a smaller version of it. Every recursion needs a base case that stops it and a step that moves towards that base case. Each call uses stack memory, so very deep recursion can overflow the stack; many recursive solutions can be rewritten with a loop and an explicit stack.",
                    points=[
                        "Base case plus a recursive step that shrinks the problem.",
                        "Each pending call keeps a frame on the stack; deep recursion can overflow.",
                        "Trees, divide-and-conquer and backtracking are natural fits.",
                    ],
                    resources=[
                        res("Recursion (computer science)", "https://en.wikipedia.org/wiki/Recursion_(computer_science)", WIKI, "article", 20),
                        res("Algorithms", "https://jeffe.cs.illinois.edu/teaching/algorithms/", ERICKSON, "book", 900),
                    ],
                    questions=[
                        q("recall", "What stops a recursive function from calling itself forever?", ["A base case", "A for loop", "A global variable", "Nothing"], 0, "The base case returns without recursing."),
                        q("understand", "Why can very deep recursion crash with a stack overflow?", ["Each pending call keeps a frame on the call stack until it returns", "Recursion uses the hard disk", "The CPU overheats", "Python forbids recursion"], 0, "Stack frames pile up until the stack runs out."),
                        q("apply", "factorial(n) returns n * factorial(n - 1). Which base case is needed?", ["if n == 0: return 1", "if n == 100: return 0", "if n < 0: return n", "No base case is needed"], 0, "0! is 1, which stops the recursion."),
                    ],
                ),
            ],
            "challenge": challenge(
                "complexity-lab", "Measure complexity in practice", minutes=120, skills=["Algorithms", "Data structures"],
                brief="Solve 'find the duplicates in a list' three ways — nested loops, sorting and a hash set — then time each on inputs of 1,000, 10,000 and 100,000 items and explain the results with Big-O.",
                checklist=["Three working solutions, each with its Big-O stated", "A timing table or chart for the three input sizes", "An explanation linking the timings to Big-O", "Code in a public repository"],
            ),
        },
        {
            "title": "Core structures",
            "summary": "Lists, stacks, trees and graphs.",
            "concepts": [
                concept(
                    "linked-lists-stacks-queues", "Linked lists, stacks and queues", minutes=20, skills=["Data structures"],
                    summary="A linked list is a chain of nodes, each pointing to the next: inserting at the head is O(1), but reaching the k-th item means walking k steps. A stack is last-in, first-out — think undo history or the call stack. A queue is first-in, first-out — think print jobs or breadth-first search. In Python, a list works as a stack and collections.deque as a queue.",
                    points=[
                        "Linked list: O(1) insert at the head, O(n) to reach an item by position.",
                        "Stack: last in, first out (push, pop). Queue: first in, first out.",
                        "Use a stack to match brackets and a queue for breadth-first search.",
                    ],
                    resources=[
                        res("Linked list", "https://en.wikipedia.org/wiki/Linked_list", WIKI, "article", 20),
                        res("Using lists as stacks and queues", "https://docs.python.org/3/tutorial/datastructures.html#using-lists-as-stacks", PYDOCS, "docs", 10),
                        res("Open Data Structures", "https://opendatastructures.org/", ODS, "book", 600),
                    ],
                    questions=[
                        q("recall", "Which structure is last in, first out?", ["Queue", "Stack", "Hash map", "Heap"], 1, "The last item pushed is the first popped."),
                        q("understand", "Why is getting the 1,000th item slow in a linked list?", ["The nodes are sorted", "You must follow the pointers from the head one by one", "Linked lists hold only 100 items", "It isn't slow"], 1, "There's no index: you walk the chain."),
                        q("apply", "You need to check whether the brackets in '{[()]}' are balanced. Which structure fits?", ["A queue", "A stack", "A set", "A sorted array"], 1, "Push openers and pop when the matching closer arrives."),
                    ],
                ),
                concept(
                    "trees-bst-heaps", "Trees, binary search trees and heaps", minutes=25, skills=["Data structures"],
                    summary="Trees store hierarchies: a root, children and leaves. In a binary search tree, everything left of a node is smaller and everything right is larger, so search, insert and delete take O(log n) when the tree is balanced — and O(n) when it degenerates into a line. A heap keeps the smallest (or largest) item on top, with O(log n) insert and remove: the basis of priority queues.",
                    points=[
                        "BST rule: left < node < right; balanced trees keep operations O(log n).",
                        "Traversals: in-order (sorted for a BST), pre-order, post-order and level-order.",
                        "Heaps power priority queues; Python's heapq gives the smallest item first.",
                    ],
                    resources=[
                        res("Binary search tree", "https://en.wikipedia.org/wiki/Binary_search_tree", WIKI, "article", 20),
                        res("Heap (data structure)", "https://en.wikipedia.org/wiki/Heap_(data_structure)", WIKI, "article", 15),
                        res("Open Data Structures", "https://opendatastructures.org/", ODS, "book", 600),
                    ],
                    questions=[
                        q("recall", "In a binary search tree, where are the values smaller than a node stored?", ["In its right subtree", "In its left subtree", "At the root", "Anywhere"], 1, "Smaller values go left, larger go right."),
                        q("understand", "Inserting 1, 2, 3, 4, 5 in order into a plain BST makes searches slow. Why?", ["The tree becomes a line, so search is O(n)", "BSTs can't store numbers", "It turns into a heap", "Sorted input is forbidden"], 0, "Without balancing, sorted input builds a linked-list shape."),
                        q("apply", "You must always handle the most urgent support ticket next. Which structure fits?", ["A stack", "A priority queue built on a heap", "A linked list scanned every time", "A set"], 1, "A heap gives the top-priority item in O(log n)."),
                    ],
                ),
                concept(
                    "graphs-bfs-dfs", "Graphs, BFS and DFS", minutes=25, skills=["Algorithms", "Data structures"],
                    summary="Graphs model connections: people and friendships, cities and roads, courses and prerequisites. Store them as adjacency lists. Breadth-first search explores level by level with a queue and finds the shortest path when every edge counts the same. Depth-first search goes deep with recursion or a stack and suits cycle detection and topological sorting, such as ordering courses by their prerequisites.",
                    points=[
                        "Adjacency list: each node maps to its neighbours, using O(V + E) memory.",
                        "BFS (queue) gives shortest paths in unweighted graphs; DFS (stack) explores deep.",
                        "Keep a visited set so you never process a node twice.",
                    ],
                    resources=[
                        res("Breadth-first search", "https://cp-algorithms.com/graph/breadth-first-search.html", CPALGO, "article", 25),
                        res("Depth-first search", "https://cp-algorithms.com/graph/depth-first-search.html", CPALGO, "article", 25),
                        res("Introduction to Algorithms (6.006)", "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", OCW, "course", 1200),
                    ],
                    questions=[
                        q("recall", "Which search finds the shortest path in an unweighted graph?", ["Depth-first search", "Breadth-first search", "Binary search", "Linear search"], 1, "BFS reaches nodes in order of distance."),
                        q("understand", "Why does graph search keep a visited set?", ["To sort the nodes", "To avoid looping forever on cycles and repeating work", "To save edges", "It's only needed for trees"], 1, "Cycles would otherwise be followed again and again."),
                        q("apply", "Courses have prerequisites. How do you find an order to take them in?", ["A topological sort using DFS or Kahn's algorithm", "Binary search", "Sort them alphabetically", "Random order"], 0, "Topological order puts every prerequisite first."),
                    ],
                ),
            ],
            "challenge": challenge(
                "campus-route-finder", "Build a campus route finder", minutes=150, skills=["Algorithms", "Data structures"],
                brief="Model your campus, or any small map, as a graph of places and paths, then use breadth-first search to find the route with the fewest stops between any two places. Add a priority-queue version (Dijkstra's algorithm) for paths with walking times.",
                checklist=["The map is stored as an adjacency list", "BFS returns the route itself, not just its length", "Dijkstra's algorithm handles weighted paths with a heap", "Tests cover places that can't be reached"],
            ),
        },
        {
            "title": "Problem-solving patterns",
            "summary": "The patterns behind most interview problems.",
            "concepts": [
                concept(
                    "sorting-binary-search", "Sorting and binary search", minutes=20, skills=["Algorithms"],
                    summary="Efficient sorts such as merge sort and quicksort run in O(n log n), and most languages' built-in sort is a well-tuned O(n log n) algorithm, so use it. Binary search finds an item in a sorted array in O(log n) by halving the range at each step. The same idea solves 'find the smallest value that works' problems whenever the answers are ordered.",
                    points=[
                        "Use the built-in sort, O(n log n); know how merge sort and quicksort work.",
                        "Binary search needs sorted data: about 20 steps for a million items.",
                        "Watch the boundaries: off-by-one errors are the classic binary-search bug.",
                    ],
                    resources=[
                        res("Binary search", "https://cp-algorithms.com/num_methods/binary_search.html", CPALGO, "article", 25),
                        res("Sorting techniques", "https://docs.python.org/3/howto/sorting.html", PYDOCS, "docs", 15),
                        res("Algorithms", "https://jeffe.cs.illinois.edu/teaching/algorithms/", ERICKSON, "book", 900),
                    ],
                    questions=[
                        q("recall", "What does binary search require?", ["Sorted data", "A linked list", "A hash map", "Unique strings"], 0, "Halving only works when the order tells you which half to keep."),
                        q("understand", "About how many steps does binary search need for 1,000,000 sorted items?", ["About 20", "About 1,000", "About 500,000", "1,000,000"], 0, "2 to the power 20 is about a million."),
                        q("apply", "You need the 10 highest scores from a list of 50 student scores, once. What's simplest?", ["Write your own quicksort", "Sort with the built-in sort and take the top 10", "Binary search for each score", "Use a linked list"], 1, "For small one-off jobs, the built-in sort is simplest and fast."),
                    ],
                ),
                concept(
                    "two-pointers-sliding-window", "Two pointers and sliding windows", minutes=20, skills=["Algorithms"],
                    summary="Two pointers walk through data from both ends, or at different speeds, turning many O(n²) pair searches into O(n) — for example, finding a pair with a given sum in a sorted array. A sliding window keeps a range [left, right] and grows or shrinks it as you go, which solves 'longest substring without repeats' or 'best total over k consecutive days' in a single pass.",
                    points=[
                        "Two pointers: start at both ends of a sorted array and move inwards.",
                        "Sliding window: extend the right edge, and shrink the left when the window breaks a rule.",
                        "Both replace nested loops with a single pass: O(n).",
                    ],
                    resources=[
                        res("Algorithms", "https://jeffe.cs.illinois.edu/teaching/algorithms/", ERICKSON, "book", 900),
                        res("Algorithms in Python", "https://github.com/TheAlgorithms/Python", THE_ALGORITHMS, "docs", 30),
                    ],
                    questions=[
                        q("recall", "On a sorted array, two pointers usually turn an O(n²) pair search into…", ["O(n)", "O(n³)", "O(2ⁿ)", "O(n!)"], 0, "Each pointer moves at most n times."),
                        q("understand", "In 'longest substring without repeating characters', when does the window's left edge move?", ["Never", "When the new character already appears in the window", "On every step", "Only at the end"], 1, "Shrink until the repeated character leaves the window."),
                        q("apply", "Find the highest number of placement offers in any 7 consecutive days from a year of daily counts. What's efficient?", ["Recompute every 7-day sum from scratch", "A sliding window: add the new day and subtract the day that leaves", "Sort the days", "Binary search"], 1, "Each step updates the sum in O(1)."),
                    ],
                ),
                concept(
                    "dynamic-programming", "Dynamic programming", minutes=30, skills=["Algorithms"],
                    summary="Dynamic programming solves problems made of overlapping subproblems by solving each subproblem once and reusing the answer. Define the state (what a subproblem is), the transition (how answers combine) and the base cases; then fill a table bottom-up or memoise a recursive function top-down. Classics include Fibonacci, climbing stairs, coin change, longest common subsequence and knapsack.",
                    points=[
                        "Use DP when subproblems repeat and the best answer builds from the best smaller answers.",
                        "Define the state, transition and base cases before writing code.",
                        "Top-down = recursion plus a memo; bottom-up = fill a table in order.",
                    ],
                    resources=[
                        res("Dynamic programming", "https://en.wikipedia.org/wiki/Dynamic_programming", WIKI, "article", 25),
                        res("Algorithms", "https://jeffe.cs.illinois.edu/teaching/algorithms/", ERICKSON, "book", 900),
                        res("Introduction to Algorithms (6.006)", "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", OCW, "course", 1200),
                    ],
                    questions=[
                        q("recall", "What does memoisation do?", ["Stores the results of subproblems so each is computed once", "Sorts the input", "Removes recursion", "Encrypts data"], 0, "A memo turns repeated work into a lookup."),
                        q("understand", "Why is naive recursive Fibonacci slow?", ["It uses floats", "It recomputes the same values an exponential number of times", "Recursion is always slow", "It sorts the numbers"], 1, "fib(n-2) is computed again inside fib(n-1), and so on."),
                        q("apply", "With coins of 1, 3 and 4, the fewest coins for 6 is 3 + 3, but always taking the biggest coin gives 4 + 1 + 1. Which approach always finds the minimum?", ["Always take the largest coin", "Dynamic programming over every amount from 0 to 6", "Pick coins at random", "Sort the coins"], 1, "DP checks every way to build each amount; greedy can miss the best one."),
                    ],
                ),
            ],
            "challenge": challenge(
                "interview-problem-set", "Solve and explain an interview problem set", minutes=240, skills=["Algorithms", "Data structures"],
                brief="Solve twelve classic problems — four on arrays and hash maps, four on trees and graphs, four on dynamic programming — and for each write the idea, the complexity and the edge cases, as you would explain them in an interview.",
                checklist=["Twelve solutions that pass your own tests", "Time and space complexity for each", "Edge cases listed for each", "A short write-up per problem in your own words"],
            ),
        },
    ],
}
