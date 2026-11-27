import { connectDatabase } from "./config/database.js";
import { Quiz } from "./models/Quiz.js";
import mongoose from "mongoose";

type QuestionSeed = { text: string; options: [string, string, string, string]; correct: number; explanation: string };

const questionBank: Record<string, QuestionSeed[]> = {
  Programming: [
    { text: "Which data structure follows the last-in, first-out rule?", options: ["Queue", "Stack", "Tree", "Graph"], correct: 1, explanation: "A stack removes the most recently added item first, following LIFO order." },
    { text: "What is the usual time complexity of binary search on a sorted array?", options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"], correct: 1, explanation: "Each comparison halves the remaining search interval, so the number of steps grows logarithmically." },
    { text: "What does a function's return statement do?", options: ["Repeats the function", "Sends a value back to its caller", "Declares a variable", "Pauses the program permanently"], correct: 1, explanation: "A return statement ends the current function call and can provide a value to the caller." },
    { text: "Which programming principle hides internal state behind a clear interface?", options: ["Encapsulation", "Recursion", "Iteration", "Compilation"], correct: 0, explanation: "Encapsulation bundles state and behavior while controlling how other code accesses them." },
    { text: "What is recursion?", options: ["A function calling itself", "A loop that never ends", "Sorting data alphabetically", "Converting source code to machine code"], correct: 0, explanation: "A recursive function calls itself on a smaller or simpler input until reaching a base case." },
    { text: "Which structure is most suitable for repeatedly removing the item with the highest priority?", options: ["Hash set", "Priority queue", "Stack", "Unsorted linked list"], correct: 1, explanation: "A priority queue organizes elements by priority so the highest-priority item can be retrieved efficiently." },
    { text: "In object-oriented design, what is polymorphism?", options: ["Using one interface for different underlying types", "Storing data only in arrays", "A class with no methods", "Running multiple programs at once"], correct: 0, explanation: "Polymorphism allows different types to be used through a shared interface while providing type-specific behavior." },
    { text: "Why should a recursive algorithm have a base case?", options: ["To guarantee a stopping condition", "To increase memory use", "To make every call return null", "To avoid passing arguments"], correct: 0, explanation: "A base case stops further recursive calls and prevents unbounded recursion." },
    { text: "Which approach can help avoid repeated work in a problem with overlapping subproblems?", options: ["Memoization", "Busy waiting", "Linear probing", "Type casting"], correct: 0, explanation: "Memoization stores results of subproblems so they can be reused instead of recomputed." },
    { text: "What is a key benefit of separating a program into cohesive modules?", options: ["It eliminates the need for tests", "It makes responsibilities easier to understand and maintain", "It guarantees zero runtime errors", "It prevents code reuse"], correct: 1, explanation: "Well-defined modules reduce coupling and make code easier to test, change, and reuse." },
  ],
  "Web Development": [
    { text: "Which language primarily describes the structure of a web page?", options: ["HTML", "CSS", "SQL", "Bash"], correct: 0, explanation: "HTML provides the semantic structure and content of a web document." },
    { text: "Which CSS layout system is designed for arranging items along one dimension?", options: ["Flexbox", "CSS Grid", "Float", "Table layout"], correct: 0, explanation: "Flexbox is designed for one-dimensional row or column layouts; Grid handles two dimensions." },
    { text: "What does HTTP status code 404 indicate?", options: ["The request succeeded", "The requested resource was not found", "The user is authenticated", "The server is redirecting permanently"], correct: 1, explanation: "404 Not Found means the server could not find a resource matching the request." },
    { text: "What is the purpose of a media query in CSS?", options: ["Adapt styles to viewport or device conditions", "Fetch images from a server", "Encrypt a form submission", "Create a database table"], correct: 0, explanation: "Media queries apply styles conditionally, often to support responsive layouts." },
    { text: "Which browser API stores data for a single tab session?", options: ["sessionStorage", "localStorage", "Cache-Control", "IndexedDB transaction"], correct: 0, explanation: "sessionStorage is scoped to a browser tab and is cleared when that tab's page session ends." },
    { text: "Why should a form input have an associated label?", options: ["To improve accessibility and identify the control", "To make the input encrypted", "To prevent all invalid values", "To replace server validation"], correct: 0, explanation: "An associated label provides an accessible name and a larger clickable target for the control." },
    { text: "What is CORS used to control?", options: ["Which origins may access a resource from a browser", "How CSS selectors are sorted", "The order of database migrations", "Whether a page can use HTTPS"], correct: 0, explanation: "Cross-Origin Resource Sharing lets a server specify which browser origins may read its responses." },
    { text: "What does server-side rendering do?", options: ["Produces page markup on the server", "Runs CSS only on a server", "Stores images in browser memory", "Prevents JavaScript from loading"], correct: 0, explanation: "Server-side rendering generates HTML on the server before it is sent to the browser." },
    { text: "Which practice helps prevent cross-site scripting when displaying user text?", options: ["Escape or safely render untrusted content", "Disable all form labels", "Put secrets in HTML comments", "Use a wider viewport"], correct: 0, explanation: "Escaping or using safe text APIs ensures untrusted input is rendered as text rather than executable markup." },
    { text: "What is the main purpose of an API endpoint?", options: ["Provide a defined interface for exchanging data or actions", "Style a web page", "Compile a browser", "Store a user's password in plain text"], correct: 0, explanation: "An API endpoint exposes a defined operation or resource to a client over a protocol such as HTTP." },
  ],
  Cybersecurity: [
    { text: "What is the main purpose of hashing a password before storing it?", options: ["Allow the original password to be read later", "Avoid storing the password in plaintext", "Make the account name secret", "Compress the database"], correct: 1, explanation: "A password hash is one-way; a verifier can check a candidate without storing the original password." },
    { text: "What does multi-factor authentication require?", options: ["Two or more different authentication factors", "Two usernames", "A password changed every hour", "A public social profile"], correct: 0, explanation: "MFA combines factors such as something you know, have, or are." },
    { text: "Which is a common sign of a phishing message?", options: ["A suspicious request to urgently reveal credentials", "A correctly expected password reset", "A bookmarked company website", "An offline file backup"], correct: 0, explanation: "Phishing often uses urgency and impersonation to trick people into sharing sensitive information." },
    { text: "What security property does HTTPS add to HTTP?", options: ["Encrypted, integrity-protected transport with server authentication", "Automatic backups", "Protection from every malicious file", "A guarantee that a site is honest"], correct: 0, explanation: "HTTPS uses TLS to protect data in transit and authenticate the server certificate's domain." },
    { text: "Why is least privilege important?", options: ["It limits access to what a user or process needs", "It makes every user an administrator", "It removes the need to patch systems", "It stores credentials in source code"], correct: 0, explanation: "Least privilege reduces the damage possible if an account or process is misused or compromised." },
    { text: "What is a salt in password hashing?", options: ["A unique random value combined with a password before hashing", "A reversible encryption key", "A password recovery question", "A firewall rule"], correct: 0, explanation: "A unique salt makes identical passwords hash differently and frustrates precomputed hash attacks." },
    { text: "Which practice best reduces SQL injection risk?", options: ["Parameterized queries", "Concatenating raw input into SQL", "Disabling database logs", "Using a longer table name"], correct: 0, explanation: "Parameterized queries keep user-controlled values separate from the SQL command structure." },
    { text: "What is the purpose of a security patch?", options: ["Correct a vulnerability or other software defect", "Make a password public", "Replace access control with a disclaimer", "Disable encryption"], correct: 0, explanation: "Security patches fix known weaknesses that could otherwise be exploited." },
    { text: "What does a digital signature help establish?", options: ["Message authenticity and integrity", "That a message is confidential by itself", "That a computer has no malware", "That a password is unguessable"], correct: 0, explanation: "A valid signature ties data to a signing key and reveals whether the signed data has changed." },
    { text: "Why should authentication endpoints have rate limits?", options: ["To constrain repeated attempts and abusive traffic", "To make passwords easier to guess", "To prevent all network failures", "To avoid validating input"], correct: 0, explanation: "Rate limits reduce brute-force and resource-abuse attempts by limiting request frequency." },
  ],
  "Database Management": [
    { text: "What does a primary key identify in a relational table?", options: ["A row uniquely", "A database server's location", "A query's sort order", "A backup file"], correct: 0, explanation: "A primary key uniquely identifies each row and cannot be null." },
    { text: "What is the purpose of a database index?", options: ["Speed up selected lookups, with storage and write costs", "Encrypt all columns", "Replace every constraint", "Guarantee an application has no bugs"], correct: 0, explanation: "Indexes can make reads faster but consume space and add work to inserts, updates, and deletes." },
    { text: "Which ACID property means a transaction is all-or-nothing?", options: ["Atomicity", "Consistency", "Isolation", "Durability"], correct: 0, explanation: "Atomicity ensures either all operations in a transaction succeed or none are applied." },
    { text: "What does a foreign key represent?", options: ["A relationship to a key in another or the same table", "A password used outside the database", "An unindexed text field", "A duplicate primary key"], correct: 0, explanation: "A foreign key enforces a reference between records and helps preserve referential integrity." },
    { text: "What is normalization intended to reduce?", options: ["Unnecessary duplication and update anomalies", "All database queries", "The number of users", "The need for primary keys"], correct: 0, explanation: "Normalization structures relations to reduce redundant data and insertion, update, and deletion anomalies." },
    { text: "What does a LEFT JOIN return?", options: ["All left-side rows and matching right-side rows when present", "Only rows with no matches", "All right-side rows only", "The intersection of table names"], correct: 0, explanation: "A LEFT JOIN preserves every row from its left input and fills unmatched right-side columns with null." },
    { text: "What is a database transaction?", options: ["A group of operations treated as one logical unit", "A table's display name", "A database backup schedule", "A permanent network connection"], correct: 0, explanation: "A transaction groups operations so they can be committed or rolled back together." },
    { text: "Why might a compound index be useful?", options: ["To support queries filtering or sorting by multiple fields", "To store multiple databases in one field", "To avoid choosing a data model", "To make every query use the same order"], correct: 0, explanation: "A compound index indexes multiple fields and can support queries that use the indexed prefix and order." },
    { text: "What does the isolation property of ACID address?", options: ["Concurrent transactions interfering with one another", "Database disk capacity", "Data compression", "User interface layout"], correct: 0, explanation: "Isolation controls how concurrent transactions observe each other's intermediate work." },
    { text: "What is a migration used for?", options: ["Applying a controlled schema or data change over time", "Moving a mouse pointer", "Encrypting a query result", "Deleting the application"], correct: 0, explanation: "Migrations provide a repeatable, ordered way to evolve a database schema or data." },
  ],
  "General Knowledge": [
    { text: "Which planet is known for its prominent ring system?", options: ["Mars", "Saturn", "Venus", "Mercury"], correct: 1, explanation: "Saturn's extensive rings are made mainly of ice and rocky particles." },
    { text: "What is the largest ocean on Earth?", options: ["Atlantic Ocean", "Indian Ocean", "Pacific Ocean", "Arctic Ocean"], correct: 2, explanation: "The Pacific is the largest and deepest of Earth's ocean basins." },
    { text: "Which gas do plants absorb during photosynthesis?", options: ["Oxygen", "Carbon dioxide", "Helium", "Hydrogen"], correct: 1, explanation: "Plants use carbon dioxide, water, and light energy to produce sugars during photosynthesis." },
    { text: "What is the capital city of Japan?", options: ["Kyoto", "Osaka", "Tokyo", "Sapporo"], correct: 2, explanation: "Tokyo is Japan's capital and its largest metropolitan area." },
    { text: "How many sides does a hexagon have?", options: ["Five", "Six", "Seven", "Eight"], correct: 1, explanation: "The prefix hexa- means six, so a hexagon has six sides." },
    { text: "Which instrument measures atmospheric pressure?", options: ["Barometer", "Thermometer", "Hygrometer", "Anemometer"], correct: 0, explanation: "A barometer measures atmospheric pressure, often used in weather observation." },
    { text: "Which element has the chemical symbol Fe?", options: ["Fluorine", "Iron", "Francium", "Fermium"], correct: 1, explanation: "Fe comes from ferrum, the Latin name for iron." },
    { text: "What is the name for the scientific study of earthquakes?", options: ["Seismology", "Meteorology", "Ecology", "Astronomy"], correct: 0, explanation: "Seismology studies earthquakes and the propagation of seismic waves." },
    { text: "Which continent contains the Sahara Desert?", options: ["South America", "Africa", "Asia", "Europe"], correct: 1, explanation: "The Sahara stretches across much of northern Africa." },
    { text: "At standard sea-level pressure, water boils at approximately what temperature?", options: ["0°C", "50°C", "100°C", "150°C"], correct: 2, explanation: "Pure water boils at approximately 100°C at one atmosphere of pressure." },
  ],
  "Aptitude and Reasoning": [
    { text: "What number comes next in the sequence 2, 4, 8, 16, ...?", options: ["18", "24", "30", "32"], correct: 3, explanation: "Each term doubles, so the next term is 16 × 2 = 32." },
    { text: "A book costs $12 after a 20% discount. What was its original price?", options: ["$14", "$15", "$16", "$18"], correct: 1, explanation: "$12 is 80% of the original price, and 12 ÷ 0.8 = $15." },
    { text: "If all Zorbs are Nims and all Nims are Lats, what must be true?", options: ["All Lats are Zorbs", "All Zorbs are Lats", "No Nims are Zorbs", "Some Zorbs are not Nims"], correct: 1, explanation: "The two subset relationships imply every Zorb is also a Lat." },
    { text: "A car travels 150 km in 3 hours. What is its average speed?", options: ["30 km/h", "45 km/h", "50 km/h", "60 km/h"], correct: 2, explanation: "Average speed equals distance divided by time: 150 ÷ 3 = 50 km/h." },
    { text: "What is the probability of getting heads on one fair coin toss?", options: ["1/4", "1/3", "1/2", "1"], correct: 2, explanation: "A fair coin has two equally likely outcomes, so the probability is one out of two." },
    { text: "If 5 workers finish a task in 12 days at the same rate, how long would 10 workers take?", options: ["3 days", "6 days", "12 days", "24 days"], correct: 1, explanation: "The work is 5 × 12 = 60 worker-days; 60 ÷ 10 = 6 days." },
    { text: "Which number is the odd one out: 9, 16, 25, 30, 49?", options: ["9", "16", "30", "49"], correct: 2, explanation: "9, 16, 25, and 49 are perfect squares; 30 is not." },
    { text: "A meeting starts at 14:35 and lasts 1 hour 45 minutes. When does it end?", options: ["15:50", "16:10", "16:20", "16:30"], correct: 2, explanation: "Adding 1 hour gives 15:35; adding 45 minutes gives 16:20." },
    { text: "If a ratio is 3:5 and the total is 40, what is the smaller share?", options: ["12", "15", "18", "24"], correct: 1, explanation: "There are eight ratio parts, each worth 40 ÷ 8 = 5; the smaller share is 3 × 5 = 15." },
    { text: "A clock shows 3:00. What is the smaller angle between its hands?", options: ["45°", "60°", "90°", "120°"], correct: 2, explanation: "At 3:00 the minute hand is at 12 and the hour hand at 3, a right angle of 90°." },
  ],
  "Operating Systems": [
    { text: "What is the primary role of an operating system?", options: ["Manage hardware resources and provide services to programs", "Design web page graphics", "Replace application software", "Create internet cables"], correct: 0, explanation: "An operating system manages resources such as CPU, memory, and devices and provides common services to applications." },
    { text: "What is a process?", options: ["A program currently being executed", "A file that can never change", "A type of monitor", "A network address"], correct: 0, explanation: "A process is an executing program together with its state and allocated resources." },
    { text: "What does virtual memory allow an operating system to do?", options: ["Use secondary storage to extend the address space available to processes", "Make storage infinitely fast", "Run without physical memory", "Prevent all page faults"], correct: 0, explanation: "Virtual memory maps process address spaces to physical memory and can keep some pages on secondary storage." },
    { text: "What is a context switch?", options: ["Saving one task's state and restoring another's", "Changing a file extension", "Formatting a disk", "Connecting to Wi-Fi"], correct: 0, explanation: "A context switch lets the CPU stop one task and resume another by saving and restoring execution state." },
    { text: "Which condition is necessary for deadlock?", options: ["Circular wait", "Unlimited resources", "No process holds a resource", "All tasks finish immediately"], correct: 0, explanation: "Circular wait is one of the four Coffman conditions required for deadlock." },
    { text: "What is the purpose of a scheduler?", options: ["Choose which ready task gets CPU time", "Translate domain names", "Compress files", "Manage screen brightness only"], correct: 0, explanation: "A CPU scheduler selects a process or thread from the ready queue for execution." },
    { text: "What is a system call?", options: ["A controlled request for a service from the operating system kernel", "A phone call to a server", "A programming language keyword", "A disk partition"], correct: 0, explanation: "System calls provide the interface through which applications request privileged OS services." },
    { text: "What can a page fault indicate?", options: ["A referenced virtual-memory page is not currently mapped in physical memory", "A CPU has no instruction set", "A file has been renamed", "A network packet is encrypted"], correct: 0, explanation: "A page fault occurs when a process references a page that must be mapped or loaded by the OS." },
    { text: "What is a race condition?", options: ["A result that depends on the timing of concurrent operations", "A scheduled CPU benchmark", "A type of storage device", "A guaranteed deadlock"], correct: 0, explanation: "A race condition occurs when concurrent access to shared state makes outcomes depend on execution timing." },
    { text: "Why does an OS use user mode and kernel mode?", options: ["To restrict direct access to privileged operations", "To make every program an administrator", "To double the CPU clock speed", "To avoid process scheduling"], correct: 0, explanation: "CPU privilege modes isolate applications and reserve sensitive operations for the kernel." },
  ],
  "Computer Networks": [
    { text: "Which protocol is commonly used to securely browse websites?", options: ["HTTPS", "FTP", "SMTP", "Telnet"], correct: 0, explanation: "HTTPS is HTTP protected by TLS, commonly used for secure web communication." },
    { text: "What does DNS primarily do?", options: ["Maps domain names to network addresses", "Encrypts hard drives", "Assigns CPU time", "Compresses web pages"], correct: 0, explanation: "The Domain Name System resolves human-readable domain names to IP addresses and related records." },
    { text: "At which OSI layer does IP operate?", options: ["Physical", "Data link", "Network", "Application"], correct: 2, explanation: "IP provides logical addressing and routing at the network layer." },
    { text: "What is the role of a router?", options: ["Forward packets between networks", "Render HTML", "Hash user passwords", "Allocate program variables"], correct: 0, explanation: "A router forwards packets between networks based on network-layer addressing." },
    { text: "What does TCP provide that UDP does not inherently guarantee?", options: ["Reliable, ordered delivery", "IP addressing", "A web page layout", "Wireless radio"], correct: 0, explanation: "TCP provides connection-oriented delivery with sequencing, acknowledgments, and retransmission." },
    { text: "What is an IP subnet mask used for?", options: ["Distinguishing network bits from host bits in an address", "Encrypting packets", "Naming a Wi-Fi network", "Measuring cable length"], correct: 0, explanation: "A subnet mask identifies which portion of an IP address represents the network prefix." },
    { text: "Which protocol assigns IP configuration dynamically in many networks?", options: ["DHCP", "SSH", "NTP", "IMAP"], correct: 0, explanation: "DHCP can lease IP addresses and related network configuration to clients." },
    { text: "What does latency measure in a network?", options: ["Delay for data to travel between endpoints", "The size of a hard drive", "The number of users in a database", "A packet's encryption strength"], correct: 0, explanation: "Network latency is the time taken for data to travel from source to destination or for a round trip." },
    { text: "What is the purpose of a firewall?", options: ["Apply rules to allow or block network traffic", "Translate source code", "Increase monitor resolution", "Recover deleted passwords"], correct: 0, explanation: "A firewall filters network traffic according to configured security rules." },
    { text: "What does a MAC address identify in a local network context?", options: ["A network interface at the link layer", "A website's domain name", "A user's password", "A route across the global internet"], correct: 0, explanation: "A MAC address is a link-layer identifier associated with a network interface." },
  ],
};

const difficulties = [
  { name: "Easy", description: "A confidence-building introduction to the essential ideas." },
  { name: "Moderate", description: "Connect concepts and apply your understanding." },
  { name: "Difficult", description: "A deeper challenge to stretch your reasoning." },
];

async function seed(): Promise<void> {
  await connectDatabase();
  const quizzes = Object.entries(questionBank).flatMap(([category, questions]) =>
    difficulties.map(({ name, description }, levelIndex) => ({
      title: `${category} · ${name}`,
      category,
      difficulty: name,
      description: `${description} Ten questions, one focused session.`,
      questions: questions.map(({ text, options, correct, explanation }, questionIndex) => {
        const rotation = (questionIndex + levelIndex) % options.length;
        return {
          text,
          options: [...options.slice(rotation), ...options.slice(0, rotation)],
          correctAnswer: (correct - rotation + options.length) % options.length,
          explanation,
        };
      }),
    })),
  );
  await Quiz.deleteMany({});
  await Quiz.insertMany(quizzes);
  console.info(`Seeded ${quizzes.length} quizzes and ${quizzes.reduce((count, quiz) => count + quiz.questions.length, 0)} questions across ${Object.keys(questionBank).length} categories.`);
}

seed()
  .catch((error: unknown) => {
    console.error("QuizMaster seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => mongoose.disconnect());
