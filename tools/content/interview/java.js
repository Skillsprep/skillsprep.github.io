module.exports = {
  slug: "java",
  name: "Java",
  title: "Java Interview Questions for Freshers",
  description: "Java interview questions for freshers with explanations, sample answers, compiled and run code examples and related questions. Free, no sign-up.",
  intro: "Java questions for freshers focus on how the language and its runtime work, and on core object-oriented ideas. Every Java example below was compiled and run to check its output, so you can rely on the results shown.",
  questions: [
    {
      id: "jdk-jre-jvm",
      q: "What is the difference between JDK, JRE and JVM?",
      level: "Easy",
      explanation: "The JVM (Java Virtual Machine) runs Java bytecode and is what makes Java programs portable across systems. The JRE (Java Runtime Environment) was the package of the JVM plus the standard class libraries needed to run programs. The JDK (Java Development Kit) adds development tools such as the javac compiler. In recent Java versions a separate JRE download is no longer the usual route, but the three terms are still asked about.",
      answer: "The JVM executes bytecode. The JRE is the JVM plus the libraries needed to run a Java program. The JDK includes the JRE's contents and also the tools to develop programs, such as the javac compiler. So to write and compile code I need the JDK, and to only run it I need a runtime.",
      example: "You write Main.java, compile it with javac from the JDK to get Main.class, and the JVM then runs that bytecode.",
      related: ["string-pool-and-equals", "technical/compiler-vs-interpreter"]
    },
    {
      id: "string-pool-and-equals",
      q: "Why does == give false for two equal strings in Java while equals gives true?",
      level: "Medium",
      explanation: "The == operator compares references, meaning whether two variables point to the same object. The equals method on String compares the characters. String literals with the same text are shared from the string pool, so two such literals are the same object. A string made with new String creates a separate object, so == is false even though the text is equal. Always use equals to compare string contents.",
      answer: "== checks whether both variables refer to the same object, and equals checks whether the text is the same. Two identical literals point to one pooled object, so == is true for them, but new String creates a new object, so == is false while equals is still true. I always compare strings with equals.",
      example: "Two literals are the same pooled object. A string created with new is a different object with the same characters.",
      code: {
        lang: "java",
        source: `public class Main {
    public static void main(String[] args) {
        String a = "hello";
        String b = "hello";
        String c = new String("hello");
        System.out.println(a == b);
        System.out.println(a == c);
        System.out.println(a.equals(c));
    }
}`,
        output: `true
false
true`
      },
      related: ["equals-and-hashcode", "python/is-vs-equals"]
    },
    {
      id: "overloading-vs-overriding",
      q: "What is the difference between method overloading and method overriding?",
      level: "Medium",
      explanation: "Overloading means several methods in the same class share a name but have different parameter lists, and the compiler picks one based on the arguments. Overriding means a subclass provides its own version of a method that its parent already has, with the same signature, and the version that runs depends on the actual object at run time. Overloading is resolved at compile time and overriding at run time.",
      answer: "Overloading is the same method name with different parameters in one class, chosen by the compiler. Overriding is a subclass redefining a parent's method with the same signature, and Java chooses the version at run time from the object's real type. A parent reference to a child object therefore calls the child's method.",
      example: "The Printer class has show(int) and show(String). A Base variable holding a Child object calls Child's hello method.",
      code: {
        lang: "java",
        source: `class Printer {
    void show(int x) { System.out.println("int " + x); }
    void show(String s) { System.out.println("string " + s); }
}

class Base {
    void hello() { System.out.println("base"); }
}

class Child extends Base {
    @Override
    void hello() { System.out.println("child"); }
}

public class Main {
    public static void main(String[] args) {
        Printer p = new Printer();
        p.show(5);
        p.show("five");
        Base b = new Child();
        b.hello();
    }
}`,
        output: `int 5
string five
child`
      },
      related: ["abstract-class-vs-interface", "technical/oop-pillars"]
    },
    {
      id: "abstract-class-vs-interface",
      q: "When would you use an abstract class and when an interface?",
      level: "Medium",
      explanation: "An interface describes what a class can do, as a contract, and a class can implement many interfaces. An abstract class is a partly built class that can hold fields, constructors and shared method code, and a class can extend only one class. Use an interface to define a capability that unrelated classes share, and an abstract class when closely related classes share state or code. Since Java 8 interfaces can also have default methods.",
      answer: "I use an interface for a contract that different classes can implement, since a class can implement several. I use an abstract class when subclasses are closely related and share fields or method code. A class can extend only one abstract class but implement many interfaces.",
      example: "Shape is an interface with area(). Base is an abstract-style parent with shared code, and Square implements the contract.",
      code: {
        lang: "java",
        source: `interface Shape {
    double area();
}

abstract class Base implements Shape {
    String name() { return "shape"; }
}

class Square extends Base {
    private final double side;
    Square(double side) { this.side = side; }
    public double area() { return side * side; }
}

public class Main {
    public static void main(String[] args) {
        Shape s = new Square(3);
        System.out.println(s.area());
    }
}`,
        output: `9.0`
      },
      related: ["overloading-vs-overriding", "technical/oop-pillars"]
    },
    {
      id: "equals-and-hashcode",
      q: "Why must you override hashCode when you override equals?",
      level: "Hard",
      explanation: "Hash-based collections such as HashSet and HashMap first use hashCode to find a bucket and then use equals to compare items in it. The rule is that equal objects must return the same hash code. If a class overrides equals but not hashCode, two equal objects can land in different buckets, so the collection may treat them as different. Without any override, equality is identity, so two objects with the same field values count as different.",
      answer: "HashSet and HashMap rely on both methods: hashCode picks the bucket and equals confirms a match. If I override equals but not hashCode, equal objects may get different hash codes and the collection can store duplicates or fail to find items. So equal objects must always have equal hash codes.",
      example: "Two points with the same coordinates are added to a set. Without equals and hashCode the set keeps both. With them it keeps one.",
      code: {
        lang: "java",
        source: `import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

class Point {
    final int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }
}

class GoodPoint {
    final int x, y;
    GoodPoint(int x, int y) { this.x = x; this.y = y; }

    @Override
    public boolean equals(Object o) {
        if (!(o instanceof GoodPoint)) return false;
        GoodPoint p = (GoodPoint) o;
        return x == p.x && y == p.y;
    }

    @Override
    public int hashCode() { return Objects.hash(x, y); }
}

public class Main {
    public static void main(String[] args) {
        Set<Point> a = new HashSet<>();
        a.add(new Point(1, 2));
        a.add(new Point(1, 2));

        Set<GoodPoint> b = new HashSet<>();
        b.add(new GoodPoint(1, 2));
        b.add(new GoodPoint(1, 2));

        System.out.println(a.size());
        System.out.println(b.size());
    }
}`,
        output: `2
1`
      },
      related: ["string-pool-and-equals", "arraylist-vs-linkedlist"]
    },
    {
      id: "checked-vs-unchecked-exceptions",
      q: "What is the difference between checked and unchecked exceptions in Java?",
      level: "Medium",
      explanation: "Checked exceptions, such as IOException, are checked by the compiler: the code must either catch them or declare them with throws. They represent problems a program may reasonably recover from. Unchecked exceptions are subclasses of RuntimeException (for example NullPointerException and NumberFormatException) and the compiler does not force you to handle them. They usually point to a programming error. Errors, such as OutOfMemoryError, are separate and are not normally caught.",
      answer: "The compiler forces me to handle checked exceptions, either with try-catch or a throws clause, while unchecked exceptions, which extend RuntimeException, do not need to be declared. I catch a specific exception where I can do something useful about it, such as returning a default when text is not a valid number.",
      example: "Parsing the text abc as a number throws NumberFormatException, which is unchecked. The method below catches it and returns -1.",
      code: {
        lang: "java",
        source: `public class Main {
    static int parse(String s) {
        try {
            return Integer.parseInt(s);
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    public static void main(String[] args) {
        System.out.println(parse("42"));
        System.out.println(parse("abc"));
    }
}`,
        output: `42
-1`
      },
      related: ["python/exception-handling", "final-finally-finalize"]
    },
    {
      id: "final-finally-finalize",
      q: "What is the difference between final, finally and finalize?",
      level: "Easy",
      explanation: "The three look alike but are unrelated. The final keyword makes a variable a constant, stops a method being overridden or stops a class being extended. The finally block follows try and catch and runs whether or not an exception occurred, so it is used for clean-up. The finalize method was an old hook the garbage collector could call before removing an object, but it is deprecated and should not be used.",
      answer: "final is a keyword for constants, and for methods and classes that cannot be overridden or extended. finally is a block that always runs after try and catch, used for clean-up. finalize was a method called before garbage collection, which is deprecated, so I would not rely on it.",
      example: "A final variable cannot be reassigned, and a finally block closes a resource even if an exception was thrown.",
      related: ["checked-vs-unchecked-exceptions", "arraylist-vs-linkedlist"]
    },
    {
      id: "arraylist-vs-linkedlist",
      q: "What is the difference between ArrayList and LinkedList?",
      level: "Medium",
      explanation: "ArrayList stores items in a resizable array, so reading by index is fast and adding at the end is usually fast, but inserting or removing in the middle shifts items. LinkedList stores items in linked nodes, so adding or removing at a known position does not shift anything, but reaching an index means walking the list. For most everyday uses ArrayList is the better default.",
      answer: "ArrayList is backed by an array, so get by index is fast, while inserting in the middle is slower because items move. LinkedList is a chain of nodes, so inserting at a known node is cheap but access by index is slow. I use ArrayList by default and LinkedList only when I mainly add and remove at the ends or through an iterator.",
      example: "Reading the 500th item is quick in an ArrayList but needs 500 steps along the chain in a LinkedList.",
      related: ["equals-and-hashcode", "dsa/array-vs-linked-list"]
    }
  ]
};
