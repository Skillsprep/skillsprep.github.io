module.exports = {
  slug: "sql",
  name: "SQL",
  title: "SQL Interview Questions for Freshers",
  description: "SQL interview questions for freshers: joins, GROUP BY and HAVING, NULL, duplicates, keys and more, with queries whose output was checked by running them.",
  intro: "SQL questions are common even for roles that are not strictly about databases. Each query example below was run against a small SQLite database to confirm the output shown. SQL syntax differs slightly between database systems, so check details for the one you will use, such as MySQL, PostgreSQL or SQL Server.",
  questions: [
    {
      id: "primary-vs-foreign-key",
      q: "What is the difference between a primary key and a foreign key?",
      level: "Easy",
      explanation: "A primary key uniquely identifies each row in a table. It cannot be NULL and cannot repeat, and a table has only one. A foreign key is a column that refers to the primary key of another table, which links the rows of two tables and lets the database enforce that the referenced row exists. Many tables can hold foreign keys, and the values in a foreign key column can repeat.",
      answer: "A primary key uniquely identifies each row in its table and cannot be null or duplicated. A foreign key is a column in one table that points to the primary key of another, creating a relationship and helping keep the data consistent. For example, an order row stores a customer id that points to the customers table.",
      example: "In an orders table, order_id is the primary key and customer_id is a foreign key to customers.",
      related: ["joins", "technical/normalization", "technical/acid-properties"]
    },
    {
      id: "joins",
      q: "What is the difference between INNER JOIN and LEFT JOIN?",
      level: "Easy",
      explanation: "An INNER JOIN returns only the rows that have a match in both tables. A LEFT JOIN returns every row from the left table and the matching rows from the right table, and where there is no match the right-side columns are NULL. Use LEFT JOIN when you need to keep the unmatched rows, for example to list students who have not enrolled in any course.",
      answer: "INNER JOIN keeps only rows that match on both sides. LEFT JOIN keeps all rows from the left table and fills the right-side columns with NULL when there is no match. I use LEFT JOIN when I need to see items with no related rows, such as customers with no orders.",
      example: "Meena has no enrolment, so a LEFT JOIN still lists her with NULL for the course. An INNER JOIN would leave her out.",
      code: {
        lang: "sql",
        source: `CREATE TABLE students (id INTEGER, name TEXT);
CREATE TABLE enrolments (student_id INTEGER, course TEXT);
INSERT INTO students VALUES (1, 'Asha'), (2, 'Ravi'), (3, 'Meena');
INSERT INTO enrolments VALUES (1, 'SQL'), (1, 'Python'), (2, 'SQL');
SELECT s.name, e.course
FROM students s
LEFT JOIN enrolments e ON e.student_id = s.id
ORDER BY s.id, e.course;`,
        output: `Asha | Python
Asha | SQL
Ravi | SQL
Meena | NULL`
      },
      related: ["primary-vs-foreign-key", "where-vs-having", "find-duplicates"]
    },
    {
      id: "where-vs-having",
      q: "What is the difference between WHERE and HAVING?",
      level: "Medium",
      explanation: "WHERE filters individual rows before they are grouped, so it cannot use aggregate functions such as AVG or COUNT. HAVING filters groups after GROUP BY, so it can use aggregates. In the logical order of a query, FROM comes first, then WHERE, GROUP BY, HAVING, SELECT and ORDER BY. Put conditions on single rows in WHERE, since it reduces the data before grouping.",
      answer: "WHERE filters rows before grouping, and HAVING filters groups after aggregation, so only HAVING can use functions like AVG or COUNT. I filter rows in WHERE where possible and use HAVING for conditions on the group result.",
      example: "The query first keeps rows with a score of 60 or more, groups by student, and then keeps only the groups whose average is above 65.",
      code: {
        lang: "sql",
        source: `CREATE TABLE marks (student TEXT, subject TEXT, score INTEGER);
INSERT INTO marks VALUES
  ('Asha', 'Maths', 80), ('Asha', 'Physics', 70),
  ('Ravi', 'Maths', 60), ('Ravi', 'Physics', 50),
  ('Meena', 'Maths', 90);
SELECT student, AVG(score) AS avg_score
FROM marks
WHERE score >= 60
GROUP BY student
HAVING AVG(score) > 65
ORDER BY student;`,
        output: `Asha | 75.0
Meena | 90.0`
      },
      related: ["joins", "find-duplicates", "null-handling"]
    },
    {
      id: "delete-truncate-drop",
      q: "What is the difference between DELETE, TRUNCATE and DROP?",
      level: "Easy",
      explanation: "DELETE removes rows, optionally filtered with WHERE, and is normally logged row by row so it can be rolled back inside a transaction. TRUNCATE removes all rows from a table quickly and keeps the table structure, and it has no WHERE clause. DROP removes the whole table, including its structure. Exact behaviour, such as whether TRUNCATE can be rolled back, differs between database systems.",
      answer: "DELETE removes selected rows and can use WHERE. TRUNCATE empties the whole table quickly but keeps the table. DROP deletes the table itself with its structure. The details, for example rollback behaviour, depend on the database system.",
      example: "DELETE FROM students WHERE id = 3 removes one row. TRUNCATE TABLE students empties the table, and DROP TABLE students removes the table.",
      related: ["primary-vs-foreign-key", "indexes"]
    },
    {
      id: "second-highest-salary",
      q: "How do you find the second highest salary in a table?",
      level: "Medium",
      explanation: "One reliable approach is to find the highest salary in a subquery and then take the maximum of the salaries below it. This returns the second highest distinct value, which handles two people sharing the top salary. Other approaches use ORDER BY with LIMIT and OFFSET, or the DENSE_RANK window function. Ask whether the question means the second highest value or the second row.",
      answer: "I take the maximum salary that is less than the overall maximum, using a subquery. This gives the second highest distinct salary even when several people share the top one. Window functions like DENSE_RANK are another option on systems that support them.",
      example: "With salaries 50, 70, 70 and 60, the highest is 70 and the second highest distinct salary is 60.",
      code: {
        lang: "sql",
        source: `CREATE TABLE emp (name TEXT, salary INTEGER);
INSERT INTO emp VALUES ('A', 50), ('B', 70), ('C', 70), ('D', 60);
SELECT MAX(salary)
FROM emp
WHERE salary < (SELECT MAX(salary) FROM emp);`,
        output: `60`
      },
      related: ["where-vs-having", "null-handling"]
    },
    {
      id: "null-handling",
      q: "How does SQL treat NULL, and why does = NULL not work?",
      level: "Medium",
      explanation: "NULL means an unknown or missing value, not zero or an empty string. Any comparison with NULL using =, <> or < gives unknown rather than true, so WHERE x = NULL matches no rows. Use IS NULL and IS NOT NULL instead. Aggregates also treat NULL specially: COUNT(*) counts rows, while COUNT(column) counts only non-NULL values.",
      answer: "NULL is a missing value, and comparing anything to it with = gives unknown, so I use IS NULL or IS NOT NULL. COUNT(*) counts all rows, but COUNT(column) skips NULLs, so the two can differ.",
      example: "A table has three rows and one NULL. COUNT(*) is 3 and COUNT(x) is 2. Filtering with = NULL finds none, and IS NULL finds one.",
      code: {
        lang: "sql",
        source: `CREATE TABLE t (x INTEGER);
INSERT INTO t VALUES (1), (NULL), (3);
SELECT COUNT(*),
       COUNT(x),
       (SELECT COUNT(*) FROM t WHERE x = NULL),
       (SELECT COUNT(*) FROM t WHERE x IS NULL)
FROM t;`,
        output: `3 | 2 | 0 | 1`
      },
      related: ["where-vs-having", "joins", "second-highest-salary"]
    },
    {
      id: "find-duplicates",
      q: "How do you find duplicate values in a column?",
      level: "Medium",
      explanation: "Group the rows by the column and keep the groups that have more than one row. Use GROUP BY on the column, COUNT(*) to count the rows in each group, and HAVING COUNT(*) > 1 to keep only the repeated values. To remove duplicates later, you would decide which row to keep, for example the one with the smallest id.",
      answer: "I group by the column, count the rows in each group and use HAVING COUNT(*) > 1 to show only the values that appear more than once.",
      example: "In a list of email addresses, a@x.com appears twice and is the only one returned.",
      code: {
        lang: "sql",
        source: `CREATE TABLE users (email TEXT);
INSERT INTO users VALUES ('a@x.com'), ('b@x.com'), ('a@x.com');
SELECT email, COUNT(*)
FROM users
GROUP BY email
HAVING COUNT(*) > 1;`,
        output: `a@x.com | 2`
      },
      related: ["where-vs-having", "joins"]
    },
    {
      id: "indexes",
      q: "What is an index in a database and what is the trade-off?",
      level: "Medium",
      explanation: "An index is a separate data structure, often a B-tree, that lets the database find rows by a column's value without scanning the whole table, like the index of a book. It speeds up searches, joins and sorting on that column. The trade-off is that it uses extra storage and makes inserts, updates and deletes slower because the index must be updated too. So index the columns you search and join on often, not every column.",
      answer: "An index lets the database locate rows quickly without reading the full table, which speeds up lookups, joins and sorting. The cost is extra storage and slower writes, since each change must also update the index. I add indexes on columns used often in WHERE clauses and joins.",
      example: "Searching a table of a million customers by email is much faster with an index on the email column than with a full scan.",
      related: ["delete-truncate-drop", "primary-vs-foreign-key"]
    }
  ]
};
