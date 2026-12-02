from .helpers import FREE, WIKI, challenge, concept, q, res

DEV_JAVA = ("dev.java (Oracle)", FREE)
JAVANOTES = ("Javanotes (David Eck)", "CC BY-NC-SA 4.0")
THINK_JAVA = ("Think Java (Downey & Mayfield)", "CC BY-NC-SA 4.0")
OPENJDK = ("OpenJDK", FREE)
JUNIT = ("JUnit", "EPL 2.0")
MAVEN = ("Apache Maven", "Apache 2.0")
SPRING = ("Spring guides", "CC BY-ND 3.0")

PATH = {
    "slug": "java-programming",
    "title": "Java Programming",
    "track": "Java Developer",
    "role_keywords": ["java", "spring", "spring boot", "j2ee", "jvm"],
    "level": "beginner",
    "hours": 28,
    "summary": "Core Java to job-ready backend work: types, classes, collections, interfaces, exceptions, streams, Maven and JUnit, Spring Boot REST APIs and safe concurrency with virtual threads.",
    "modules": [
        {
            "title": "Java foundations",
            "summary": "How Java runs, classes and the collections you use every day.",
            "concepts": [
                concept(
                    "java-syntax-types", "How Java runs: types, variables and control flow", minutes=20, skills=["Java"],
                    summary="Java source code is compiled by javac into bytecode, which the Java Virtual Machine (JVM) runs on any operating system. Java is statically typed: every variable has a type, and the compiler checks it before the program runs. Primitive types such as int, double and boolean hold values directly, while reference types such as String and arrays point to objects. Control flow uses if, switch, for, while and the enhanced for loop, and since Java 11 you can run a one-file program directly with java Main.java.",
                    points=[
                        "javac compiles .java files to bytecode; the JVM runs that bytecode on any system.",
                        "Primitives (int, long, double, boolean, char) hold values; references (String, arrays, objects) point to objects.",
                        "Compare text with equals(); == only checks whether two references point to the same object.",
                    ],
                    resources=[
                        res("Language basics", "https://dev.java/learn/language/constructs/", DEV_JAVA, "docs", 40),
                        res("Names and things (Javanotes, chapter 2)", "https://math.hws.edu/javanotes/c2/index.html", JAVANOTES, "book", 60),
                        res("Think Java, 2nd edition", "https://greenteapress.com/wp/think-java-2e/", THINK_JAVA, "book", 120),
                    ],
                    questions=[
                        q("recall", "What does the Java Virtual Machine run?", ["Bytecode produced by javac", "Java source files, line by line", "Machine code you write by hand", "HTML pages"], 0, "javac turns source code into bytecode, and the JVM runs the bytecode."),
                        q("understand", "Two String variables both hold the text \"placed\", yet a == b is false. Why?", ["Strings can never be compared", "== only works on numbers", "== checks whether both refer to the same object, not whether the text matches", "Java strings change after they're created"], 2, "Use a.equals(b) to compare the text itself."),
                        q("apply", "You're storing an amount in paise that can go past 2.1 billion. Which type fits?", ["int", "short", "byte", "long"], 3, "long is 64-bit; an int overflows just above 2.1 billion."),
                    ],
                ),
                concept(
                    "java-classes-objects", "Classes, objects and records", minutes=25, skills=["Java", "Object-oriented programming"],
                    summary="A class describes what an object knows (its fields) and what it can do (its methods); new creates an object and runs its constructor. Encapsulation keeps fields private and exposes behaviour through methods, so the class can enforce its own rules, such as never allowing a negative CGPA. static members belong to the class rather than to each object. For plain data, a record (Java 16 and later) generates the constructor, accessors, equals, hashCode and toString from one line.",
                    points=[
                        "Fields hold state, methods hold behaviour, and a constructor sets up a valid object.",
                        "Keep fields private and validate in the constructor, so a broken object can't exist.",
                        "Use a record for immutable data: record Offer(String company, double lpa) {}.",
                    ],
                    resources=[
                        res("Object-oriented programming", "https://dev.java/learn/language/oop/", DEV_JAVA, "docs", 40),
                        res("Objects and classes (Javanotes, chapter 5)", "https://math.hws.edu/javanotes/c5/index.html", JAVANOTES, "book", 90),
                        res("JEP 395: Records", "https://openjdk.org/jeps/395", OPENJDK, "docs", 15),
                    ],
                    questions=[
                        q("recall", "What does the keyword new do?", ["Declares a variable", "Imports a package", "Creates an object and runs its constructor", "Deletes an object"], 2, "new allocates the object and calls the matching constructor."),
                        q("understand", "Why keep a field private and change it only through a method?", ["The class can enforce its rules, such as rejecting a negative CGPA", "Private fields run faster", "Java forbids public fields", "It saves memory"], 0, "Encapsulation lets the class guard its own invariants."),
                        q("apply", "You need an immutable type holding a company name and a package in LPA, with equals and toString. What's simplest?", ["A class with getters and setters for everything", "A HashMap<String, Object>", "Two parallel arrays", "record Offer(String company, double lpa) {}"], 3, "A record gives you all of that in one line."),
                    ],
                ),
                concept(
                    "java-collections", "Collections: List, Set and Map", minutes=25, skills=["Java", "Collections"],
                    summary="The collections framework gives you ready-made data structures. A List keeps order and allows duplicates (ArrayList is the usual choice), a Set keeps only unique items (HashSet, or TreeSet when you need them sorted), and a Map stores key-value pairs (HashMap). Declare variables with the interface type, such as List<String> names = new ArrayList<>(), so you can change the implementation later. Objects you use as HashMap keys or put in a HashSet must implement equals and hashCode consistently.",
                    points=[
                        "List for ordered items, Set for unique items, Map for lookups by key.",
                        "Declare with the interface: List<Student> students = new ArrayList<>();",
                        "HashMap lookups are fast on average; keys need matching equals() and hashCode().",
                    ],
                    resources=[
                        res("Collections and streams", "https://dev.java/learn/api/collections-and-streams/", DEV_JAVA, "docs", 45),
                        res("Arrays, ArrayLists and records (Javanotes, chapter 7)", "https://math.hws.edu/javanotes/c7/index.html", JAVANOTES, "book", 60),
                        res("Generic programming and collections (Javanotes, chapter 10)", "https://math.hws.edu/javanotes/c10/index.html", JAVANOTES, "book", 60),
                    ],
                    questions=[
                        q("recall", "Which collection stores key-value pairs?", ["ArrayList", "HashSet", "HashMap", "LinkedList"], 2, "A Map such as HashMap maps each key to a value."),
                        q("understand", "Why write List<String> names = new ArrayList<>() rather than ArrayList<String> names?", ["The compiler requires it", "Your code depends on the interface, so the implementation can change without edits elsewhere", "ArrayList can't hold strings", "It uses less memory"], 1, "Programming to the interface keeps the choice of implementation in one place."),
                        q("apply", "You need to count applications per branch (CSE: 120, ECE: 85…). Which structure fits best?", ["A Map<String, Integer> from branch to count", "A List<String> searched each time", "A Set<String> of branch names", "An int[] of size two"], 0, "A map from branch to count makes each update a single lookup."),
                    ],
                ),
            ],
            "challenge": challenge(
                "java-placement-tracker", "Build a command-line placement tracker", minutes=120, skills=["Java", "Object-oriented programming", "Collections"],
                brief="Write a Java program that keeps placement drives and students' applications in memory. Model the data with classes or records, store and group it with collections, and print reports such as applications per company and the highest package offered.",
                checklist=["Data modelled with classes or records, with private fields where there are rules", "Lists and maps used to store and group the data", "At least three reports, such as applications per company", "Code on GitHub with a README explaining how to run it"],
            ),
        },
        {
            "title": "Object-oriented and modern Java",
            "summary": "Design with interfaces, handle errors and write modern, functional Java.",
            "concepts": [
                concept(
                    "java-inheritance-interfaces", "Inheritance, interfaces and polymorphism", minutes=25, skills=["Java", "Object-oriented programming"],
                    summary="An interface lists what a type can do; classes implement it, and code written against the interface works with every one of them. That's polymorphism. Inheritance (extends) lets a subclass reuse and override a parent's behaviour, but deep hierarchies become brittle, so prefer composition: build objects out of other objects. Abstract classes sit in between, sharing some code and leaving the rest to subclasses. Mark overriding methods with @Override so the compiler checks them.",
                    points=[
                        "A class can implement many interfaces but extend only one class.",
                        "Polymorphism: a Notifier variable can hold an EmailNotifier or an SmsNotifier.",
                        "Prefer composition to inheritance, and mark overrides with @Override.",
                    ],
                    resources=[
                        res("Inheritance, polymorphism and abstract classes (Javanotes 5.5)", "https://math.hws.edu/javanotes/c5/s5.html", JAVANOTES, "book", 30),
                        res("Interfaces (Javanotes 5.7)", "https://math.hws.edu/javanotes/c5/s7.html", JAVANOTES, "book", 20),
                        res("Composition over inheritance", "https://en.wikipedia.org/wiki/Composition_over_inheritance", WIKI, "article", 10),
                    ],
                    questions=[
                        q("recall", "How many classes can a Java class extend directly?", ["One", "Two", "As many as it likes", "None, because Java has no inheritance"], 0, "Java allows single inheritance of classes, but many interfaces."),
                        q("understand", "A method takes a PaymentGateway interface. Why is that useful?", ["Interfaces run faster", "It stops the method being called twice", "Interfaces store data for you", "Any gateway that implements it, including a test fake, works without changing the method"], 3, "Coding against the interface makes the method work with every implementation."),
                        q("apply", "Student and Mentor both need an address. What's the better design?", ["Make Mentor extend Student", "Copy the address fields into each class", "Give both an Address field", "Make Address extend both classes"], 2, "Composition shares the address without a false 'is-a' relationship."),
                    ],
                ),
                concept(
                    "java-exceptions-io", "Exceptions and files", minutes=25, skills=["Java", "Error handling"],
                    summary="Exceptions signal that something went wrong. Checked exceptions such as IOException must be caught or declared with throws; unchecked ones such as NullPointerException usually point to a bug. Catch an exception only where you can do something useful about it, and never swallow it silently. try-with-resources closes files and connections automatically, and the java.nio.file API (Path and Files) reads or writes a file in a line or two.",
                    points=[
                        "Checked exceptions must be handled or declared; unchecked ones usually mean a bug.",
                        "Use try-with-resources so files and connections always close.",
                        "Files.readAllLines(Path.of(\"drives.csv\")) reads a small file in one call.",
                    ],
                    resources=[
                        res("Annotations and exceptions", "https://dev.java/learn/language/annotations-exceptions/", DEV_JAVA, "docs", 30),
                        res("Java I/O: files and streams", "https://dev.java/learn/api/io/", DEV_JAVA, "docs", 30),
                        res("Correctness and robustness (Javanotes, chapter 8)", "https://math.hws.edu/javanotes/c8/index.html", JAVANOTES, "book", 60),
                    ],
                    questions=[
                        q("recall", "What does try-with-resources guarantee?", ["The code never throws", "The file is created if it's missing", "The resource is closed, even if an exception is thrown", "The method returns null on failure"], 2, "Resources declared in the try header are closed automatically."),
                        q("understand", "Why is catch (Exception e) {} with an empty body harmful?", ["It hides failures, so bugs surface later, far from the cause", "It's a syntax error", "It makes the program slower", "The compiler removes it"], 0, "Swallowed exceptions turn clear errors into mysterious behaviour."),
                        q("apply", "Reading drives.csv can fail because the file is missing. Where should you handle the IOException?", ["Nowhere; ignore it", "In every method, catching and re-throwing it", "By turning it into a String", "Where you can act on it, for example by showing 'file not found' and exiting cleanly"], 3, "Handle an exception at the level that can respond sensibly."),
                    ],
                ),
                concept(
                    "java-generics-lambdas", "Generics, lambdas and streams", minutes=25, skills=["Java", "Functional programming"],
                    summary="Generics let one class or method work with many types and stay type-safe: a List<Offer> can only hold offers, so the compiler catches mistakes. A lambda such as offer -> offer.lpa() > 10 is a short function you can pass around. The Streams API chains operations such as filter, map, sorted and collect over a collection, so 'companies offering more than 10 LPA' becomes one readable pipeline. Optional makes 'there may be no value' explicit instead of returning null.",
                    points=[
                        "Generics catch type errors at compile time: List<Offer>, Map<String, List<Offer>>.",
                        "Lambdas are short functions; method references such as Offer::company are shorter still.",
                        "Streams run source → filter or map → collect; return Optional instead of null for 'maybe'.",
                    ],
                    resources=[
                        res("Generics, lambdas and pattern matching", "https://dev.java/learn/language/fp/", DEV_JAVA, "docs", 45),
                        res("Collections and streams", "https://dev.java/learn/api/collections-and-streams/", DEV_JAVA, "docs", 45),
                    ],
                    questions=[
                        q("recall", "What does filter do in a stream?", ["Sorts the elements", "Keeps only the elements that match a condition", "Turns the stream into a list", "Removes duplicates"], 1, "filter passes on only the elements for which the condition is true."),
                        q("understand", "Why use List<Offer> instead of a raw List?", ["Raw lists are slower", "Raw lists can't be sorted", "The compiler stops you adding a non-Offer, and you need no casts", "Generics are needed to print a list"], 2, "Generics move type errors from run time to compile time."),
                        q("apply", "Which pipeline returns the companies offering more than 10 LPA?", ["offers.stream().map(o -> o.lpa() > 10).toList()", "offers.forEach(o -> o.lpa() > 10)", "offers.stream().sorted().count()", "offers.stream().filter(o -> o.lpa() > 10).map(Offer::company).toList()"], 3, "Filter by package first, then map each offer to its company."),
                    ],
                ),
            ],
            "challenge": challenge(
                "java-csv-report", "Turn a CSV into a report with streams", minutes=120, skills=["Java", "Error handling", "Functional programming"],
                brief="Read a CSV of placement offers from a file, handle a missing file or a bad row gracefully, and use streams to print the top offers, the average package per branch and the companies hiring from more than one branch.",
                checklist=["A missing file and malformed rows produce a clear message, not a stack trace", "try-with-resources or the Files API used to read the file", "At least three stream pipelines using filter, map and a collector", "An interface used where it lets you swap behaviour, such as the report format"],
            ),
        },
        {
            "title": "Professional Java",
            "summary": "Build tools, tests, Spring Boot APIs and safe concurrency.",
            "concepts": [
                concept(
                    "java-build-tools-testing", "Maven, Gradle and JUnit tests", minutes=25, skills=["Java", "Maven", "JUnit"],
                    summary="Real projects use a build tool. Maven (pom.xml) or Gradle (build.gradle) downloads dependencies, compiles, runs the tests and packages a JAR with one command, using a standard layout: src/main/java for code and src/test/java for tests. JUnit is the standard test framework: mark methods with @Test and check results with assertEquals or assertThrows. Because tests run on every build, a broken change is caught before it ships.",
                    points=[
                        "mvn package or gradle build compiles, tests and packages the project.",
                        "Declare dependencies in the build file; never copy JARs into the repository.",
                        "JUnit: @Test methods with assertEquals and assertThrows, named after the behaviour they check.",
                    ],
                    resources=[
                        res("Maven in five minutes", "https://maven.apache.org/guides/getting-started/maven-in-five-minutes.html", MAVEN, "docs", 15),
                        res("JUnit user guide", "https://docs.junit.org/", JUNIT, "docs", 40),
                        res("Building Java applications with Gradle", "https://docs.gradle.org/current/samples/sample_building_java_applications.html", ("Gradle", FREE), "docs", 20),
                    ],
                    questions=[
                        q("recall", "In a Maven project, where do the tests go?", ["src/test/java", "src/main/java", "target/", "The project root"], 0, "Maven's standard layout keeps tests in src/test/java."),
                        q("understand", "Why declare dependencies in pom.xml instead of copying JAR files into the repository?", ["Copied JARs don't run", "The build tool fetches the right versions, so everyone builds the same thing", "GitHub rejects JAR files", "It makes the code shorter"], 1, "Declared dependencies are versioned, repeatable and easy to update."),
                        q("apply", "applyToJob() must reject a closed drive by throwing IllegalStateException. How do you test that?", ["Print the result and check it by eye", "Catch the exception in main()", "assertThrows(IllegalStateException.class, () -> service.applyToJob(closedDrive))", "assertEquals(null, service.applyToJob(closedDrive))"], 2, "assertThrows fails the test unless that exception is thrown."),
                    ],
                ),
                concept(
                    "spring-boot-rest", "Spring Boot REST APIs", minutes=30, skills=["Spring Boot", "REST APIs", "Java"],
                    summary="Spring Boot is the most common way to build Java web services. A @RestController class maps HTTP requests to methods with @GetMapping and @PostMapping and returns objects that Spring turns into JSON. Dependency injection wires your classes together: a controller asks for a service in its constructor and Spring supplies it, which keeps the code easy to test. Spring Data JPA maps classes to database tables, so a repository interface gives you save, findById and simple queries without writing SQL.",
                    points=[
                        "start.spring.io creates a ready-to-run project with the dependencies you pick.",
                        "@RestController with @GetMapping and @PostMapping maps URLs to methods; return objects, get JSON.",
                        "Use constructor injection: controllers depend on services, services on repositories.",
                    ],
                    resources=[
                        res("Building a RESTful web service", "https://spring.io/guides/gs/rest-service/", SPRING, "tutorial", 20),
                        res("Accessing data with JPA", "https://spring.io/guides/gs/accessing-data-jpa/", SPRING, "tutorial", 25),
                        res("Spring Initializr", "https://start.spring.io/", ("Spring", "Apache 2.0"), "interactive", 5),
                    ],
                    questions=[
                        q("recall", "Which annotation marks a class whose methods handle HTTP requests and return JSON?", ["@Entity", "@Test", "@Override", "@RestController"], 3, "@RestController combines @Controller with JSON responses."),
                        q("understand", "Why does a controller get its service through the constructor instead of creating it with new?", ["The dependency can be swapped, for example for a fake in tests", "Spring forbids new", "It makes the JSON smaller", "It avoids compiling the service"], 0, "Injected dependencies keep classes loosely coupled and testable."),
                        q("apply", "POST /api/applications should create an application and answer 201 Created. Which mapping fits?", ["@GetMapping(\"/api/applications\")", "@PostMapping(\"/api/applications\") returning a ResponseEntity with status 201", "@DeleteMapping(\"/api/applications\")", "@PutMapping(\"/\") returning 200"], 1, "Creating a resource is a POST, and 201 says it was created."),
                    ],
                ),
                concept(
                    "java-concurrency", "Concurrency and virtual threads", minutes=25, skills=["Java", "Concurrency"],
                    summary="Concurrency lets a program do several things at once, such as serving many requests. The danger is shared, mutable data: two threads updating the same counter can lose updates, which is called a race condition. Prefer the higher-level tools (ExecutorService, CompletableFuture, concurrent collections and atomic classes) to raw threads and hand-written locks. Virtual threads, final in Java 21, make simple blocking code cheap, so a server can run one virtual thread per request.",
                    points=[
                        "Race conditions come from shared, mutable state: avoid sharing it, or make it thread-safe.",
                        "Use ExecutorService, ConcurrentHashMap and AtomicInteger rather than hand-made locking.",
                        "Virtual threads (Java 21) are cheap enough to start one per task or request.",
                    ],
                    resources=[
                        res("Virtual threads", "https://dev.java/learn/api/virtual-threads/", DEV_JAVA, "docs", 30),
                        res("Threads and multiprocessing (Javanotes, chapter 12)", "https://math.hws.edu/javanotes/c12/index.html", JAVANOTES, "book", 60),
                        res("JEP 444: Virtual threads", "https://openjdk.org/jeps/444", OPENJDK, "docs", 20),
                    ],
                    questions=[
                        q("recall", "What is a race condition?", ["A slow loop", "A compile error", "A bug where the result depends on the timing of threads that share data", "Two programs using the same port"], 2, "The outcome changes with thread timing, so the bug comes and goes."),
                        q("understand", "Two threads each run count++ 1,000 times on a shared int. Why can the total be under 2,000?", ["count++ reads, adds and writes, so one thread's update can overwrite the other's", "An int can't reach 2,000", "Threads skip loop iterations", "The JVM rounds numbers"], 0, "The read-modify-write steps interleave and updates get lost."),
                        q("apply", "Many threads must add to one shared counter safely. What's simplest?", ["A static int", "A String", "Thread.sleep() between updates", "An AtomicInteger with incrementAndGet()"], 3, "Atomic classes make the update a single, safe operation."),
                    ],
                ),
            ],
            "challenge": challenge(
                "spring-boot-jobs-api", "Build a tested Spring Boot API", minutes=240, skills=["Spring Boot", "REST APIs", "JUnit", "Maven"],
                brief="Build a small REST API for a job board with Spring Boot: list jobs, create a job and apply to one. Store the data with Spring Data JPA (H2 or PostgreSQL), validate input and write JUnit tests for the service and at least one endpoint.",
                checklist=["Built with Maven or Gradle and runs with one command", "At least three endpoints with the right HTTP methods and status codes", "Invalid input rejected with a 400 and a helpful message", "JUnit tests for the service and an endpoint, all passing", "A README with run instructions and example requests"],
            ),
        },
    ],
}
