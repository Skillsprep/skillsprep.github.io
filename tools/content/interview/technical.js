module.exports = {
  slug: "technical",
  name: "Technical",
  title: "Technical Interview Questions: CS Fundamentals",
  description: "Computer science fundamentals for fresher interviews: OOP, DBMS, OS, networks and more, with explanations, sample answers and related questions.",
  intro: "Technical rounds for freshers often begin with computer science fundamentals: object-oriented programming, databases, operating systems and networks. These questions test whether you understand ideas clearly enough to explain them in plain words. Each one below gives the explanation, an answer you can adapt, and an example.",
  questions: [
    {
      id: "oop-pillars",
      q: "What are the four pillars of object-oriented programming?",
      level: "Easy",
      explanation: "The four ideas usually named are encapsulation, abstraction, inheritance and polymorphism. Encapsulation bundles data with the methods that use it and controls access to it. Abstraction exposes what an object does and hides how. Inheritance lets a class reuse and extend another class. Polymorphism lets the same method call behave differently depending on the object.",
      answer: "Encapsulation keeps data and the code that works on it together and limits direct access. Abstraction shows only what is needed and hides the details. Inheritance lets a child class reuse its parent's behaviour. Polymorphism means one call, such as speak, does the right thing for each type of object. I can show polymorphism with an Animal class and its subclasses.",
      example: "Each subclass overrides speak, and the same loop calls the right version for every object.",
      code: {
        lang: "python",
        source: `class Animal:
    def speak(self):
        return "..."

class Dog(Animal):
    def speak(self):
        return "Woof"

class Cat(Animal):
    def speak(self):
        return "Meow"

for pet in [Dog(), Cat(), Animal()]:
    print(pet.speak())`,
        output: `Woof
Meow
...`
      },
      related: ["compiler-vs-interpreter", "java/overloading-vs-overriding", "java/abstract-class-vs-interface"]
    },
    {
      id: "compiler-vs-interpreter",
      q: "What is the difference between a compiler and an interpreter?",
      level: "Easy",
      explanation: "A compiler translates the whole program into machine code or another lower-level form before it runs, and reports many errors up front. An interpreter reads and runs the program step by step. In practice the line is blurred: Java compiles to bytecode that the JVM runs, and Python compiles to bytecode that its interpreter executes. So it is better to describe how a particular language is usually run.",
      answer: "A compiler converts the full source code into another form before execution, while an interpreter executes the code line by line. C is typically compiled to machine code. Python source is usually run by an interpreter, although it is first turned into bytecode, and Java is compiled to bytecode that the JVM runs.",
      example: "A C program is compiled once and the resulting file is run. A Python script is run directly with the interpreter.",
      related: ["oop-pillars", "java/jdk-jre-jvm"]
    },
    {
      id: "process-vs-thread",
      q: "What is the difference between a process and a thread?",
      level: "Medium",
      explanation: "A process is a program in execution with its own memory space. A thread is a unit of execution inside a process, and the threads of one process share its memory and resources. Because they share memory, threads are cheaper to create and communicate faster, but they need care (locks, for example) to avoid conflicts. Separate processes are better isolated from each other.",
      answer: "A process is an independent running program with its own memory. A thread lives inside a process and shares that process's memory with other threads. Threads are lighter and share data easily, but sharing needs synchronisation to avoid errors, while processes are more isolated, so a crash in one does not directly corrupt another.",
      example: "A browser may run each tab as a separate process, while inside one tab several threads can handle things like scripts and network requests.",
      related: ["deadlock", "compiler-vs-interpreter"]
    },
    {
      id: "deadlock",
      q: "What is a deadlock and what conditions cause it?",
      level: "Hard",
      explanation: "A deadlock happens when a set of processes or threads are each waiting for a resource held by another in the set, so none can continue. Four conditions must all hold: mutual exclusion (a resource can be used by one at a time), hold and wait (a process holds one resource while waiting for another), no preemption (a resource cannot be taken away by force) and circular wait (a cycle of waiting). Breaking any one condition prevents deadlock.",
      answer: "A deadlock is when two or more processes wait forever for resources held by each other. It needs mutual exclusion, hold and wait, no preemption and circular wait together. A common prevention is to make every process request resources in the same fixed order, which removes circular wait.",
      example: "Thread A holds lock 1 and waits for lock 2, while thread B holds lock 2 and waits for lock 1. If both always took lock 1 first, this could not happen.",
      related: ["process-vs-thread", "acid-properties"]
    },
    {
      id: "acid-properties",
      q: "What are the ACID properties of a database transaction?",
      level: "Medium",
      explanation: "ACID describes the guarantees of a reliable transaction. Atomicity means a transaction happens completely or not at all. Consistency means it moves the database from one valid state to another, following the defined rules. Isolation means concurrent transactions do not interfere in ways that break correctness. Durability means that once a transaction is committed, its result survives a crash.",
      answer: "Atomicity: all steps of a transaction succeed or none do. Consistency: the data always follows the database's rules. Isolation: transactions running together do not corrupt each other. Durability: committed data is not lost, even after a failure. A bank transfer is the usual example, where the debit and the credit must both happen or neither.",
      example: "Moving 500 rupees from account A to account B has two updates. If the system fails after the debit, atomicity means the debit is undone.",
      related: ["normalization", "sql/primary-vs-foreign-key", "deadlock"]
    },
    {
      id: "normalization",
      q: "What is normalization and why is it used?",
      level: "Medium",
      explanation: "Normalization is organising tables so that each fact is stored in one place. It reduces repeated data and the update, insert and delete problems that repetition causes. First normal form needs atomic values in each column. Second normal form removes partial dependence on part of a composite key. Third normal form removes dependence of non-key columns on other non-key columns. Sometimes a design is deliberately denormalised for speed.",
      answer: "Normalization splits data into related tables so that each fact is stored once, which avoids repetition and inconsistent updates. In first normal form columns hold single values, in second form every non-key column depends on the whole key, and in third form non-key columns depend only on the key. Denormalisation is a sensible choice when read speed matters more.",
      example: "Instead of storing a student's city in every enrolment row, keep it once in a students table and link to it by student id.",
      related: ["acid-properties", "sql/primary-vs-foreign-key", "sql/joins"]
    },
    {
      id: "tcp-vs-udp",
      q: "What is the difference between TCP and UDP?",
      level: "Medium",
      explanation: "TCP is connection-oriented: it sets up a connection, delivers data in order, resends lost data and controls the sending speed, which makes it reliable but slower to start. UDP is connectionless and sends independent packets with no delivery guarantee, so it has less overhead and lower delay. TCP suits web pages, email and file transfer. UDP suits things where speed matters more than perfect delivery, such as live video, voice calls and games, and it is also used by DNS queries.",
      answer: "TCP gives reliable, ordered delivery by setting up a connection and retransmitting lost data. UDP just sends packets without guarantees, so it is faster and lighter. I would choose TCP for a web page or file download and UDP for a live call, where a late packet is worse than a missing one.",
      example: "A web browser fetches a page over TCP so no part of it goes missing, whereas a video call tolerates a lost fraction of a second.",
      related: ["what-happens-when-you-open-a-url", "process-vs-thread"]
    },
    {
      id: "what-happens-when-you-open-a-url",
      q: "What happens when you type a URL into a browser and press Enter?",
      level: "Hard",
      explanation: "In outline: the browser checks its cache and then uses DNS to find the server's IP address. It opens a TCP connection to that address and, for https, completes a TLS handshake to set up encryption. It sends an HTTP request, the server returns a response, and the browser parses the HTML, requests other files such as CSS, JavaScript and images, builds the page and draws it. You do not need every detail; a clear ordered outline is what is expected.",
      answer: "The browser first resolves the domain name to an IP address using DNS. It then connects to the server over TCP and, for https, sets up an encrypted TLS connection. It sends an HTTP request and gets back HTML, which it parses, fetching styles, scripts and images, and finally renders the page on screen.",
      example: "Follow the order: DNS lookup, TCP connection, TLS handshake, HTTP request and response, then parsing and rendering. Mention caching if you have time.",
      related: ["tcp-vs-udp", "html-css/semantic-html"]
    }
  ]
};
