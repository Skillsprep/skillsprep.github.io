module.exports = {
  slug: "python",
  name: "Python",
  title: "Python Interview Questions for Freshers",
  description: "Python interview questions for freshers with explanations, sample answers, tested code examples and related questions. Free, no sign-up.",
  intro: "Python questions for freshers usually test whether you understand how the language behaves, not whether you can recite syntax. Each question below has a plain explanation, an answer you can adapt to your own words, and a short example whose output was checked by running it.",
  questions: [
    {
      id: "mutable-vs-immutable",
      q: "What is the difference between mutable and immutable objects in Python?",
      level: "Easy",
      explanation: "A mutable object can be changed after it is created, and an immutable one cannot. Lists, dictionaries and sets are mutable. Integers, floats, strings and tuples are immutable. The difference matters because several names can point to the same object, so changing a mutable object through one name is visible through every other name.",
      answer: "Mutable objects such as lists and dictionaries can be changed in place, while immutable objects such as strings and tuples cannot be changed once created. If two variables refer to the same list, a change made through one shows up in the other. With an immutable type, any change creates a new object instead.",
      example: "Appending to a list through a second name changes the original list. Trying to assign to an item of a tuple raises a TypeError.",
      code: {
        lang: "python",
        source: `a = [1, 2, 3]
b = a
b.append(4)
print(a)

t = (1, 2, 3)
try:
    t[0] = 9
except TypeError as e:
    print("TypeError:", e)`,
        output: `[1, 2, 3, 4]
TypeError: 'tuple' object does not support item assignment`
      },
      related: ["list-tuple-set-dict", "is-vs-equals", "mutable-default-argument"]
    },
    {
      id: "list-tuple-set-dict",
      q: "How are a list, a tuple, a set and a dictionary different?",
      level: "Easy",
      explanation: "A list is an ordered, changeable collection that allows duplicates. A tuple is ordered but cannot be changed. A set holds unique items with no position, so you cannot index it. A dictionary maps keys to values and its keys must be unique and hashable. Choose by what you need: order and change, a fixed record, uniqueness, or lookup by key.",
      answer: "I use a list when I need an ordered collection that can grow, a tuple for a fixed group of values such as a coordinate, a set when I only care about unique items or fast membership checks, and a dictionary when I need to look values up by a key.",
      example: "Turning a list with repeated values into a set removes the repeats. A tuple holds a point, and a dictionary finds an age by name.",
      code: {
        lang: "python",
        source: `items = [1, 2, 2, 3]
print(len(items), len(set(items)))

point = (2, 5)
ages = {"Asha": 21, "Ravi": 22}
print(point[0], ages["Ravi"])`,
        output: `4 3
2 22`
      },
      related: ["mutable-vs-immutable", "list-comprehension-vs-generator"]
    },
    {
      id: "is-vs-equals",
      q: "What is the difference between == and is in Python?",
      level: "Medium",
      explanation: "The == operator asks whether two objects have equal values. The is operator asks whether two names refer to the very same object in memory. Two separate lists with the same contents are equal but are not the same object. Use is for checks against None, and == for comparing values.",
      answer: "== compares values and is compares identity. Two different lists holding the same items are equal, so == gives True, but they are separate objects, so is gives False. I use is only for singletons such as None, for example x is None.",
      example: "Two lists with the same items compare equal, but only a second name for the first list is the same object.",
      code: {
        lang: "python",
        source: `a = [1, 2]
b = [1, 2]
print(a == b, a is b)

c = a
print(c is a)`,
        output: `True False
True`
      },
      related: ["mutable-vs-immutable", "mutable-default-argument"]
    },
    {
      id: "mutable-default-argument",
      q: "What goes wrong when a function uses a mutable default argument such as a list?",
      level: "Medium",
      explanation: "Python creates a default value once, when the function is defined, not each time it is called. If that default is a list, every call that relies on it shares the same list, so items from earlier calls remain. The usual fix is to use None as the default and create a new list inside the function when the argument is None.",
      answer: "The default list is created once when the function is defined, so all calls that do not pass their own list share it and keep adding to it. I avoid this by defaulting to None and creating a fresh list inside the function.",
      example: "Calling the first function twice returns a list that grows across calls. The None-based version gives a fresh list each time.",
      code: {
        lang: "python",
        source: `def add(item, bucket=[]):
    bucket.append(item)
    return bucket

print(add(1))
print(add(2))

def add_safe(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket

print(add_safe(1))
print(add_safe(2))`,
        output: `[1]
[1, 2]
[1]
[2]`
      },
      related: ["mutable-vs-immutable", "is-vs-equals", "exception-handling"]
    },
    {
      id: "exception-handling",
      q: "How does exception handling work with try, except and finally?",
      level: "Easy",
      explanation: "Code that might fail goes in the try block. If an error of a matching type is raised, the matching except block runs instead of the program stopping. The finally block runs in every case, whether or not an error happened, so it is the place for clean-up such as closing a file. Catch specific exceptions rather than everything, so real bugs are not hidden.",
      answer: "I put the risky code in try, handle the specific errors I expect in except, and put clean-up code in finally because it always runs. I avoid a bare except, since it can hide mistakes I did not expect.",
      example: "A division function returns a message for division by zero, and finally prints a line on both calls. Note that finally runs before the returned value is printed.",
      code: {
        lang: "python",
        source: `def divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return "cannot divide by zero"
    finally:
        print("done")

print(divide(6, 3))
print(divide(1, 0))`,
        output: `done
2.0
done
cannot divide by zero`
      },
      related: ["mutable-default-argument", "decorators"]
    },
    {
      id: "list-comprehension-vs-generator",
      q: "What is the difference between a list comprehension and a generator expression?",
      level: "Medium",
      explanation: "A list comprehension builds the whole list in memory straight away. A generator expression, written with round brackets, produces one value at a time only when asked, so it uses very little memory and suits large or endless sequences. A generator can be used only once: after its values are consumed, it is empty.",
      answer: "A list comprehension creates all the items at once and stores them, while a generator expression creates them one at a time as needed. I use a generator when I only loop over the values once or the data is large, and a list when I need to index it or use it several times.",
      example: "The list holds all five squares. The generator hands out the first two on request, and sum then adds only what is left.",
      code: {
        lang: "python",
        source: `squares = [n * n for n in range(5)]
lazy = (n * n for n in range(5))
print(squares)
print(next(lazy), next(lazy))
print(sum(lazy))`,
        output: `[0, 1, 4, 9, 16]
0 1
29`
      },
      related: ["list-tuple-set-dict", "decorators"]
    },
    {
      id: "decorators",
      q: "What is a decorator in Python and why would you use one?",
      level: "Hard",
      explanation: "A decorator is a function that takes another function and returns a new function that adds behaviour around it, such as logging, timing or checking permissions. The @name line above a function definition is shorthand for passing the function to the decorator and using the result in its place. In real code, functools.wraps is added to keep the original function's name and documentation.",
      answer: "A decorator wraps a function to add behaviour without changing the function's own code. I would use one for something that repeats across many functions, such as timing or logging. The @ syntax applies it, and I add functools.wraps so the wrapped function keeps its name.",
      example: "A shout decorator calls the original function and turns its result to upper case.",
      code: {
        lang: "python",
        source: `def shout(func):
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs).upper()
    return wrapper

@shout
def greet(name):
    return "hello, " + name

print(greet("asha"))`,
        output: `HELLO, ASHA`
      },
      related: ["list-comprehension-vs-generator", "exception-handling"]
    }
  ]
};
