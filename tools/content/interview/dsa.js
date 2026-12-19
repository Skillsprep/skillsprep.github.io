module.exports = {
  slug: "dsa",
  name: "Data Structures and Algorithms",
  title: "DSA Interview Questions for Freshers",
  description: "Data structures and algorithms interview questions for freshers: arrays, stacks, searching, sorting and Big-O, with Python code that was run and checked.",
  intro: "Data structures and algorithms questions check how you think about efficiency and structure. The Python examples below were run to confirm their output. In an interview, say your approach and its time and space cost aloud before writing code.",
  questions: [
    {
      id: "array-vs-linked-list",
      q: "What is the difference between an array and a linked list?",
      level: "Easy",
      explanation: "An array stores items in a contiguous block of memory, so reading an item by index takes constant time, but inserting or removing in the middle means shifting items and the size is fixed in many languages. A linked list stores each item in a node with a reference to the next, so inserting or removing a node, once you have it, needs only a pointer change, but reaching the nth item means walking the list from the start.",
      answer: "An array gives fast access by index because its items sit next to each other in memory, but inserting in the middle is slow. A linked list is made of nodes that point to the next one, so insertion is cheap once I am at the position, but access by index is slow because I must traverse from the head.",
      example: "Reading the 1000th item is one step in an array and a thousand steps in a linked list.",
      related: ["stack-vs-queue", "reverse-linked-list", "java/arraylist-vs-linkedlist"]
    },
    {
      id: "stack-vs-queue",
      q: "What is the difference between a stack and a queue?",
      level: "Easy",
      explanation: "A stack is last in, first out (LIFO): the most recently added item is removed first, like a pile of plates. A queue is first in, first out (FIFO): items leave in the order they arrived, like a line at a ticket counter. Stacks are used for undo, function calls and checking balanced brackets. Queues are used for scheduling tasks and breadth-first search. In Python, use a list for a stack and collections.deque for a queue, since removing from the front of a list is slow.",
      answer: "A stack removes the last item added, so it is last in, first out, and a queue removes the oldest item, so it is first in, first out. I would use a stack for undo or matching brackets and a queue for processing tasks in order. In Python I use a list as a stack and deque as a queue.",
      example: "After adding 1, 2 and 3, a stack gives back 3 first and a queue gives back 1 first.",
      code: {
        lang: "python",
        source: `from collections import deque

stack = []
stack.append(1)
stack.append(2)
stack.append(3)
print(stack.pop())

queue = deque()
queue.append(1)
queue.append(2)
queue.append(3)
print(queue.popleft())`,
        output: `3
1`
      },
      related: ["array-vs-linked-list", "time-complexity"]
    },
    {
      id: "time-complexity",
      q: "What is time complexity and what does Big-O notation tell you?",
      level: "Easy",
      explanation: "Time complexity describes how the number of steps an algorithm needs grows as the input size n grows, ignoring constants. Big-O gives an upper bound on that growth. O(1) is constant, O(log n) grows very slowly, O(n) grows in proportion to the input, O(n log n) is typical for good sorting, and O(n squared) appears with nested loops over the input. It lets you compare algorithms without depending on a particular computer.",
      answer: "Time complexity shows how the work grows with the input size, and Big-O describes the upper bound of that growth. For example, a single loop over n items is O(n), and two nested loops over n items are O(n squared), so doubling the input makes the work about four times larger.",
      example: "The function below counts steps for nested loops. Doubling n from 10 to 20 changes the count from 100 to 400, which is four times as many.",
      code: {
        lang: "python",
        source: `def pairs(n):
    count = 0
    for i in range(n):
        for j in range(n):
            count += 1
    return count

print(pairs(10), pairs(20))`,
        output: `100 400`
      },
      related: ["binary-search", "merge-sort", "two-sum"]
    },
    {
      id: "binary-search",
      q: "How does binary search work and what is its time complexity?",
      level: "Medium",
      explanation: "Binary search finds an item in a sorted list by repeatedly looking at the middle element and discarding the half that cannot contain the target. Each step halves the search range, so it takes O(log n) time, compared with O(n) for checking items one by one. It only works if the data is sorted. Common mistakes are off-by-one errors in the bounds and an infinite loop from not moving the bounds past the middle.",
      answer: "Binary search needs a sorted list. I compare the target with the middle item and then continue in the left or right half, so the search range halves each time and the running time is O(log n). I set low and high pointers and move them past the middle each time to avoid an infinite loop.",
      example: "Searching for 23 in the sorted list finds it at index 5, and searching for 7 returns -1 because it is not present.",
      code: {
        lang: "python",
        source: `def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

data = [2, 5, 8, 12, 16, 23, 38]
print(binary_search(data, 23))
print(binary_search(data, 7))`,
        output: `5
-1`
      },
      related: ["time-complexity", "merge-sort"]
    },
    {
      id: "two-sum",
      q: "Given a list of numbers and a target, find two numbers that add up to the target.",
      level: "Medium",
      explanation: "A brute-force answer checks every pair, which is O(n squared). A better answer uses a dictionary: for each number, work out the value needed (target minus the number) and check whether you have already seen it. If so, you have the pair, and if not, store the current number with its index. This makes one pass over the list, so the time is O(n), at the cost of O(n) extra space.",
      answer: "I would use a dictionary of the values I have seen with their indexes. For each number I look up target minus that number. If it is already in the dictionary, I return the two indexes, and otherwise I store the current number. This is O(n) time and O(n) space, compared with O(n squared) for checking all pairs.",
      example: "For [2, 7, 11, 15] and target 9, the numbers at indexes 0 and 1 add up to 9.",
      code: {
        lang: "python",
        source: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        need = target - n
        if need in seen:
            return [seen[need], i]
        seen[n] = i
    return []

print(two_sum([2, 7, 11, 15], 9))
print(two_sum([3, 2, 4], 6))`,
        output: `[0, 1]
[1, 2]`
      },
      related: ["time-complexity", "binary-search", "python/list-tuple-set-dict"]
    },
    {
      id: "reverse-linked-list",
      q: "How do you reverse a singly linked list?",
      level: "Medium",
      explanation: "Walk through the list once, keeping three references: the previous node, the current node and the next node. For each node, save the next node, point the current node back at the previous one, then move previous and current forward. When current becomes empty, previous is the new head. This takes O(n) time and O(1) extra space, because it only changes pointers.",
      answer: "I keep a previous pointer that starts empty. For each node I save its next node, make it point to previous, move previous to this node and continue with the saved next node. When the loop ends, previous is the new head. It runs in O(n) time with constant extra space.",
      example: "A list 1, 2, 3 becomes 3, 2, 1 after the pointers are turned around.",
      code: {
        lang: "python",
        source: `class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

def reverse(head):
    prev = None
    while head:
        nxt = head.next
        head.next = prev
        prev = head
        head = nxt
    return prev

def to_list(head):
    out = []
    while head:
        out.append(head.value)
        head = head.next
    return out

head = Node(1, Node(2, Node(3)))
print(to_list(reverse(head)))`,
        output: `[3, 2, 1]`
      },
      related: ["array-vs-linked-list", "stack-vs-queue"]
    },
    {
      id: "merge-sort",
      q: "How does merge sort work and why is it O(n log n)?",
      level: "Hard",
      explanation: "Merge sort is divide and conquer. It splits the list in half, sorts each half recursively, and then merges the two sorted halves by repeatedly taking the smaller front item. The list is halved about log n times, and each level of merging touches all n items, so the total is O(n log n) in every case. It needs O(n) extra space and is stable, meaning equal items keep their original order.",
      answer: "Merge sort splits the list into halves, sorts each half recursively and merges the sorted halves. There are about log n levels of splitting and each level does O(n) work merging, so the total is O(n log n), in the best, average and worst cases. It uses extra space for merging and keeps equal items in order.",
      example: "The list 5, 2, 9, 1, 5, 6 is sorted into 1, 2, 5, 5, 6, 9, and the two 5s keep their original order.",
      code: {
        lang: "python",
        source: `def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]

print(merge_sort([5, 2, 9, 1, 5, 6]))`,
        output: `[1, 2, 5, 5, 6, 9]`
      },
      related: ["time-complexity", "binary-search"]
    }
  ]
};
