import fs from 'fs';
import path from 'path';

// Define the 30-day SQL curriculum (2 questions per day = 60 questions)
const sqlQuestions = [
  // Day 1: Basic SELECT, WHERE, Aggregations
  {
    id: 'sql_day1_1',
    dayNumber: 1,
    orderIndex: 1,
    title: 'Find Second Highest Salary',
    difficulty: 'Medium',
    topic: 'Subqueries & Limit',
    scenario: 'Given an Employee table, write a query to find the second highest distinct salary. If there is no second highest, return NULL.',
    schema: 'Employee (id INT, salary INT)',
    expectedQuery: 'SELECT MAX(salary) AS SecondHighestSalary FROM Employee WHERE salary < (SELECT MAX(salary) FROM Employee);',
    explanation: 'Using MAX() with a subquery filters out the maximum salary so the next outer MAX() naturally picks the second highest distinct value, returning NULL if no second value exists.'
  },
  {
    id: 'sql_day1_2',
    dayNumber: 1,
    orderIndex: 2,
    title: 'Duplicate Emails Identification',
    difficulty: 'Easy',
    topic: 'GROUP BY & HAVING',
    scenario: 'Write an SQL query to report all the duplicate emails present in the Person table.',
    schema: 'Person (id INT, email VARCHAR)',
    expectedQuery: 'SELECT email FROM Person GROUP BY email HAVING COUNT(email) > 1;',
    explanation: 'Grouping by email collapses rows, and HAVING COUNT(email) > 1 filters for emails with frequency strictly greater than 1.'
  },

  // Day 2: Basic Joins & Filtering
  {
    id: 'sql_day2_1',
    dayNumber: 2,
    orderIndex: 1,
    title: 'Employees Earning More Than Their Managers',
    difficulty: 'Easy',
    topic: 'Self Join',
    scenario: 'Find employees who earn more than their direct managers. Each employee has an id, name, salary, and managerId.',
    schema: 'Employee (id INT, name VARCHAR, salary INT, managerId INT)',
    expectedQuery: 'SELECT e.name AS Employee FROM Employee e JOIN Employee m ON e.managerId = m.id WHERE e.salary > m.salary;',
    explanation: 'A self join connects each employee record with their corresponding manager row using managerId = m.id, followed by a filter on salaries.'
  },
  {
    id: 'sql_day2_2',
    dayNumber: 2,
    orderIndex: 2,
    title: 'Customers Who Never Place an Order',
    difficulty: 'Easy',
    topic: 'LEFT JOIN & NULL Check',
    scenario: 'Find all customers who never made any purchases in the Orders table.',
    schema: 'Customers (id INT, name VARCHAR), Orders (id INT, customerId INT)',
    expectedQuery: 'SELECT c.name AS Customers FROM Customers c LEFT JOIN Orders o ON c.id = o.customerId WHERE o.customerId IS NULL;',
    explanation: 'A LEFT JOIN retains all customers; non-matching customer rows contain NULL for order fields, filtered with IS NULL (anti-join).'
  },

  // Day 3: Aggregate Functions & CASE Expressions
  {
    id: 'sql_day3_1',
    dayNumber: 3,
    orderIndex: 1,
    title: 'Capital Gain/Loss Calculation',
    difficulty: 'Medium',
    topic: 'Conditional Aggregation',
    scenario: 'Calculate the net capital gain or loss for each stock after Buy and Sell operations.',
    schema: 'Stocks (stock_name VARCHAR, operation VARCHAR, price INT)',
    expectedQuery: 'SELECT stock_name, SUM(CASE WHEN operation = "Buy" THEN -price ELSE price END) AS capital_gain_loss FROM Stocks GROUP BY stock_name;',
    explanation: 'CASE statement maps Buy operations to negative cash flow and Sell to positive cash flow, then SUM aggregates the net profit/loss per stock.'
  },
  {
    id: 'sql_day3_2',
    dayNumber: 3,
    orderIndex: 2,
    title: 'Department Highest Salary',
    difficulty: 'Medium',
    topic: 'Correlated Subquery / Group By',
    scenario: 'Find employees who have the highest salary in each department.',
    schema: 'Employee (id INT, name VARCHAR, salary INT, departmentId INT), Department (id INT, name VARCHAR)',
    expectedQuery: 'SELECT d.name AS Department, e.name AS Employee, e.salary AS Salary FROM Employee e JOIN Department d ON e.departmentId = d.id WHERE (e.departmentId, e.salary) IN (SELECT departmentId, MAX(salary) FROM Employee GROUP BY departmentId);',
    explanation: 'Tuples (departmentId, salary) matched against grouped subquery returns all employees tied for the top salary within their department.'
  },

  // Day 4: Data Manipulation & Window Aggregation
  {
    id: 'sql_day4_1',
    dayNumber: 4,
    orderIndex: 1,
    title: 'Consecutive Numbers Detection',
    difficulty: 'Medium',
    topic: 'Self Joins / LEAD / LAG',
    scenario: 'Find all numbers that appear at least three times consecutively in a Logs table.',
    schema: 'Logs (id INT, num INT)',
    expectedQuery: 'SELECT DISTINCT l1.num AS ConsecutiveNums FROM Logs l1 JOIN Logs l2 ON l1.id = l2.id - 1 AND l1.num = l2.num JOIN Logs l3 ON l1.id = l3.id - 2 AND l1.num = l3.num;',
    explanation: 'Joining the table with offset IDs (id+1, id+2) ensures that the sequence is strictly adjacent and identical.'
  },
  {
    id: 'sql_day4_2',
    dayNumber: 4,
    orderIndex: 2,
    title: 'Swap Salary Values In-Place',
    difficulty: 'Easy',
    topic: 'UPDATE with CASE',
    scenario: 'Swap all "m" and "f" values in a salary table in a single UPDATE statement without intermediate tables.',
    schema: 'Salary (id INT, name VARCHAR, sex CHAR, salary INT)',
    expectedQuery: 'UPDATE Salary SET sex = CASE WHEN sex = "m" THEN "f" ELSE "m" END;',
    explanation: 'A conditional expression inside an UPDATE statement allows simultaneous two-way swaps without overwriting the source data.'
  },

  // Day 5: Window Functions: RANK vs DENSE_RANK
  {
    id: 'sql_day5_1',
    dayNumber: 5,
    orderIndex: 1,
    title: 'Rank Scores with Dense Ranking',
    difficulty: 'Medium',
    topic: 'DENSE_RANK Window Function',
    scenario: 'Rank scores from highest to lowest. If there is a tie, both share the same rank and the next rank number should not be skipped.',
    schema: 'Scores (id INT, score DECIMAL(5,2))',
    expectedQuery: 'SELECT score, DENSE_RANK() OVER (ORDER BY score DESC) AS `rank` FROM Scores;',
    explanation: 'DENSE_RANK() gives identical ranks to ties without leaving gaps in the numerical sequence (unlike RANK()).'
  },
  {
    id: 'sql_day5_2',
    dayNumber: 5,
    orderIndex: 2,
    title: 'Top 3 Salaries in Each Department',
    difficulty: 'Hard',
    topic: 'DENSE_RANK with Partitioning',
    scenario: 'Find employees who earn high salaries within the top 3 unique earnings of their department.',
    schema: 'Employee (id INT, name VARCHAR, salary INT, departmentId INT), Department (id INT, name VARCHAR)',
    expectedQuery: 'WITH Ranked AS (SELECT e.name, e.salary, e.departmentId, DENSE_RANK() OVER (PARTITION BY departmentId ORDER BY salary DESC) as rk FROM Employee e) SELECT d.name as Department, r.name as Employee, r.salary as Salary FROM Ranked r JOIN Department d ON r.departmentId = d.id WHERE r.rk <= 3;',
    explanation: 'PARTITION BY departmentId scopes the ranking to each department, and filtering rk <= 3 preserves the top three unique salary bands.'
  },

  // Day 6: Date Manipulation & Lead/Lag
  {
    id: 'sql_day6_1',
    dayNumber: 6,
    orderIndex: 1,
    title: 'Rising Temperature Days',
    difficulty: 'Easy',
    topic: 'DATEDIFF & Self Join',
    scenario: 'Find all dates where the temperature was higher than the previous day.',
    schema: 'Weather (id INT, recordDate DATE, temperature INT)',
    expectedQuery: 'SELECT w1.id FROM Weather w1 JOIN Weather w2 ON DATEDIFF(w1.recordDate, w2.recordDate) = 1 WHERE w1.temperature > w2.temperature;',
    explanation: 'DATEDIFF handles non-contiguous record IDs by checking calendar date adjacency directly.'
  },
  {
    id: 'sql_day6_2',
    dayNumber: 6,
    orderIndex: 2,
    title: 'Daily User Activity Retention',
    difficulty: 'Medium',
    topic: 'Date Aggregation & Filtering',
    scenario: 'Calculate the daily active user count for a 30-day window ending on a specific reporting date.',
    schema: 'Activity (user_id INT, session_id INT, activity_date DATE, activity_type VARCHAR)',
    expectedQuery: 'SELECT activity_date AS day, COUNT(DISTINCT user_id) AS active_users FROM Activity WHERE activity_date BETWEEN "2019-06-28" AND "2019-07-27" GROUP BY activity_date;',
    explanation: 'Filtering on a 30-day date interval and grouping with COUNT(DISTINCT user_id) computes unique DAU per day.'
  },

  // Day 7: Rolling Aggregation & Cumulative Sums
  {
    id: 'sql_day7_1',
    dayNumber: 7,
    orderIndex: 1,
    title: 'Running Total of Customer Transactions',
    difficulty: 'Medium',
    topic: 'Window Frame Specification',
    scenario: 'Calculate the 7-day moving average and cumulative sum of restaurant revenue by visit date.',
    schema: 'Customer (customer_id INT, name VARCHAR, visited_on DATE, amount INT)',
    expectedQuery: 'WITH DailyAmounts AS (SELECT visited_on, SUM(amount) AS total FROM Customer GROUP BY visited_on) SELECT visited_on, SUM(total) OVER (ORDER BY visited_on ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS amount, ROUND(AVG(total) OVER (ORDER BY visited_on ROWS BETWEEN 6 PRECEDING AND CURRENT ROW), 2) AS average_amount FROM DailyAmounts OFFSET 6;',
    explanation: 'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW computes a rolling 7-day window over aggregated daily totals.'
  },
  {
    id: 'sql_day7_2',
    dayNumber: 7,
    orderIndex: 2,
    title: 'Product Sales Analysis with FIRST_VALUE',
    difficulty: 'Medium',
    topic: 'Analytic Window Functions',
    scenario: 'Identify the product quantity and price for the first year every product was sold.',
    schema: 'Sales (sale_id INT, product_id INT, year INT, quantity INT, price INT)',
    expectedQuery: 'SELECT product_id, year AS first_year, quantity, price FROM (SELECT product_id, year, quantity, price, RANK() OVER (PARTITION BY product_id ORDER BY year ASC) AS rk FROM Sales) t WHERE rk = 1;',
    explanation: 'Partitioning by product_id and ordering by year ascending assigns rank 1 to the inaugural sales transaction.'
  },

  // Day 8: String Parsing & Regular Expressions
  {
    id: 'sql_day8_1',
    dayNumber: 8,
    orderIndex: 1,
    title: 'Find Users with Valid Email Formats',
    difficulty: 'Easy',
    topic: 'REGEXP / Pattern Matching',
    scenario: 'Find users who possess a valid email address ending with "@leetcode.com" whose prefix starts with a letter.',
    schema: 'Users (user_id INT, name VARCHAR, mail VARCHAR)',
    expectedQuery: 'SELECT user_id, name, mail FROM Users WHERE mail REGEXP "^[a-zA-Z][a-zA-Z0-9_.-]*@leetcode[.]com$";',
    explanation: 'Regular expression pattern enforces leading alphabetic character and legitimate special characters before the fixed domain.'
  },
  {
    id: 'sql_day8_2',
    dayNumber: 8,
    orderIndex: 2,
    title: 'Format Patient Conditions using Substrings',
    difficulty: 'Easy',
    topic: 'LIKE with Space Delimiters',
    scenario: 'Find patients who have Type I Diabetes (condition code prefix DIAB1).',
    schema: 'Patients (patient_id INT, patient_name VARCHAR, conditions VARCHAR)',
    expectedQuery: 'SELECT patient_id, patient_name, conditions FROM Patients WHERE conditions LIKE "DIAB1%" OR conditions LIKE "% DIAB1%";',
    explanation: 'Checking both the beginning of the field and space-preceded values prevents matching words where DIAB1 is embedded inside another token.'
  },

  // Day 9: Tree & Graph Queries in SQL
  {
    id: 'sql_day9_1',
    dayNumber: 9,
    orderIndex: 1,
    title: 'Tree Node Classification (Root, Inner, Leaf)',
    difficulty: 'Medium',
    topic: 'Conditional Logic & Hierarchy',
    scenario: 'Given a binary tree representation with node id and parent id (p_id), classify each node as Root, Inner, or Leaf.',
    schema: 'Tree (id INT, p_id INT)',
    expectedQuery: 'SELECT id, CASE WHEN p_id IS NULL THEN "Root" WHEN id IN (SELECT p_id FROM Tree WHERE p_id IS NOT NULL) THEN "Inner" ELSE "Leaf" END AS type FROM Tree;',
    explanation: 'Root has no parent (p_id IS NULL); Inner appears in other nodes p_id list; otherwise the node is a Leaf.'
  },
  {
    id: 'sql_day9_2',
    dayNumber: 9,
    orderIndex: 2,
    title: 'Count Immediate Food Delivery Orders',
    difficulty: 'Medium',
    topic: 'Percentage Rounding & Subqueries',
    scenario: 'Find the percentage of immediate orders in the first orders of all customers.',
    schema: 'Delivery (delivery_id INT, customer_id INT, order_date DATE, customer_pref_delivery_date DATE)',
    expectedQuery: 'SELECT ROUND(100.0 * SUM(order_date = customer_pref_delivery_date) / COUNT(*), 2) AS immediate_percentage FROM Delivery WHERE (customer_id, order_date) IN (SELECT customer_id, MIN(order_date) FROM Delivery GROUP BY customer_id);',
    explanation: 'Subquery isolates each customers first order, and SUM(boolean_condition) counts the immediate ones to compute the ratio.'
  },

  // Day 10: Pivot & Grouped Metrics
  {
    id: 'sql_day10_1',
    dayNumber: 10,
    orderIndex: 1,
    title: 'Reformat Department Table (Row to Column Pivot)',
    difficulty: 'Easy',
    topic: 'Conditional Aggregations as Pivot',
    scenario: 'Pivot monthly department revenue records so that each month becomes its own column.',
    schema: 'Department (id INT, revenue INT, month VARCHAR)',
    expectedQuery: 'SELECT id, SUM(CASE WHEN month = "Jan" THEN revenue ELSE NULL END) AS Jan_Revenue, SUM(CASE WHEN month = "Feb" THEN revenue ELSE NULL END) AS Feb_Revenue, SUM(CASE WHEN month = "Mar" THEN revenue ELSE NULL END) AS Mar_Revenue FROM Department GROUP BY id;',
    explanation: 'SUM(CASE WHEN ...) across the grouped ID pivots discrete month strings into wide columns.'
  },
  {
    id: 'sql_day10_2',
    dayNumber: 10,
    orderIndex: 2,
    title: 'Actors and Directors Collaboration Frequency',
    difficulty: 'Easy',
    topic: 'Multi-column GROUP BY',
    scenario: 'Find all pairs of actors and directors who have collaborated at least three times together.',
    schema: 'ActorDirector (actor_id INT, director_id INT, timestamp INT)',
    expectedQuery: 'SELECT actor_id, director_id FROM ActorDirector GROUP BY actor_id, director_id HAVING COUNT(*) >= 3;',
    explanation: 'Composite grouping by both IDs ensures pairing frequency is isolated.'
  },

  // Day 11: Complex Joins & Aggregates
  {
    id: 'sql_day11_1',
    dayNumber: 11,
    orderIndex: 1,
    title: 'Game Play Analysis - Day 1 Retention',
    difficulty: 'Medium',
    topic: 'Self-Join on Dates / Lead',
    scenario: 'Report the fraction of players who logged in again on the day immediately after their first login date.',
    schema: 'Activity (player_id INT, device_id INT, event_date DATE, games_played INT)',
    expectedQuery: 'WITH FirstLogin AS (SELECT player_id, MIN(event_date) as first_date FROM Activity GROUP BY player_id) SELECT ROUND(COUNT(a.player_id) / (SELECT COUNT(*) FROM FirstLogin), 2) AS fraction FROM FirstLogin f LEFT JOIN Activity a ON f.player_id = a.player_id AND DATEDIFF(a.event_date, f.first_date) = 1;',
    explanation: 'Finds each players install date, performs an outer join for event_date = first_date + 1, and computes fraction.'
  },
  {
    id: 'sql_day11_2',
    dayNumber: 11,
    orderIndex: 2,
    title: 'Sales Person with No Orders from Company "RED"',
    difficulty: 'Medium',
    topic: 'NOT IN vs NOT EXISTS',
    scenario: 'Find names of all salespersons who did not have any orders related to the company named "RED".',
    schema: 'SalesPerson (sales_id, name), Orders (order_id, sales_id, com_id), Company (com_id, name)',
    expectedQuery: 'SELECT name FROM SalesPerson WHERE sales_id NOT IN (SELECT o.sales_id FROM Orders o JOIN Company c ON o.com_id = c.com_id WHERE c.name = "RED");',
    explanation: 'Identifies all sales reps who handled orders for RED, and retrieves all salespersons excluded from that list.'
  },

  // Day 12: Window Functions & Ordering
  {
    id: 'sql_day12_1',
    dayNumber: 12,
    orderIndex: 1,
    title: 'Investments in 2016 Criterion',
    difficulty: 'Medium',
    topic: 'Window Partition Counts',
    scenario: 'Calculate the total investment value in 2016 for policyholders who share the same 2015 investment value with at least one other policyholder and live in a unique city coordinate.',
    schema: 'Insurance (pid INT, tiv_2015 FLOAT, tiv_2016 FLOAT, lat FLOAT, lon FLOAT)',
    expectedQuery: 'SELECT ROUND(SUM(tiv_2016), 2) AS tiv_2016 FROM (SELECT tiv_2016, COUNT(*) OVER(PARTITION BY tiv_2015) as cnt_2015, COUNT(*) OVER(PARTITION BY lat, lon) as cnt_location FROM Insurance) t WHERE cnt_2015 > 1 AND cnt_location = 1;',
    explanation: 'Window count partitions evaluate both criteria without requiring nested group-by subqueries.'
  },
  {
    id: 'sql_day12_2',
    dayNumber: 12,
    orderIndex: 2,
    title: 'Customer Placing the Largest Number of Orders',
    difficulty: 'Easy',
    topic: 'ORDER BY DESC & LIMIT',
    scenario: 'Find the customer_number for the customer who has placed the greatest number of orders.',
    schema: 'Orders (order_number INT, customer_number INT)',
    expectedQuery: 'SELECT customer_number FROM Orders GROUP BY customer_number ORDER BY COUNT(order_number) DESC LIMIT 1;',
    explanation: 'Grouping by customer, sorting by count descending, and limiting to 1 yields the highest purchaser.'
  },

  // Day 13: CTE & Recursive Queries
  {
    id: 'sql_day13_1',
    dayNumber: 13,
    orderIndex: 1,
    title: 'Recursive Sequence Generation for Missing IDs',
    difficulty: 'Medium',
    topic: 'Recursive CTE',
    scenario: 'Find all missing customer IDs between 1 and the maximum customer_id in the table.',
    schema: 'Customers (customer_id INT, customer_name VARCHAR)',
    expectedQuery: 'WITH RECURSIVE Seq AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM Seq WHERE n < (SELECT MAX(customer_id) FROM Customers)) SELECT n AS ids FROM Seq WHERE n NOT IN (SELECT customer_id FROM Customers);',
    explanation: 'A recursive CTE generates a synthetic sequential number range from 1 to MAX(id), which is then anti-joined against existing IDs.'
  },
  {
    id: 'sql_day13_2',
    dayNumber: 13,
    orderIndex: 2,
    title: 'Number of Calls and Total Duration Between Two Persons',
    difficulty: 'Medium',
    topic: 'LEAST and GREATEST Normalization',
    scenario: 'Report the number of calls and total duration between unique pairs, regardless of who initiated the call.',
    schema: 'Calls (from_id INT, to_id INT, duration INT)',
    expectedQuery: 'SELECT LEAST(from_id, to_id) AS person1, GREATEST(from_id, to_id) AS person2, COUNT(*) AS call_count, SUM(duration) AS total_duration FROM Calls GROUP BY LEAST(from_id, to_id), GREATEST(from_id, to_id);',
    explanation: 'LEAST and GREATEST normalize symmetric interactions so (A, B) and (B, A) aggregate into a single logical pair.'
  },

  // Day 14: Complex Grouping & Conditional Metrics
  {
    id: 'sql_day14_1',
    dayNumber: 14,
    orderIndex: 1,
    title: 'Market Analysis - Items Sold by Favorite Brand',
    difficulty: 'Medium',
    topic: 'Left Joins on Subqueries',
    scenario: 'Find whether each user second sold item was their favorite brand.',
    schema: 'Users (user_id, favorite_brand), Orders (order_id, order_date, item_id, buyer_id, seller_id), Items (item_id, item_brand)',
    expectedQuery: 'WITH SecondOrder AS (SELECT seller_id, item_id FROM (SELECT seller_id, item_id, RANK() OVER(PARTITION BY seller_id ORDER BY order_date) as rk FROM Orders) t WHERE rk = 2) SELECT u.user_id AS seller_id, CASE WHEN i.item_brand = u.favorite_brand THEN "yes" ELSE "no" END AS 2nd_item_fav_brand FROM Users u LEFT JOIN SecondOrder s ON u.user_id = s.seller_id LEFT JOIN Items i ON s.item_id = i.item_id;',
    explanation: 'Rank window partitions identify the second sale, followed by joins against user favorite brands.'
  },
  {
    id: 'sql_day14_2',
    dayNumber: 14,
    orderIndex: 2,
    title: 'Trips and Users Cancellation Rate',
    difficulty: 'Hard',
    topic: 'Multi-table Filtering & Ratios',
    scenario: 'Calculate cancellation rate of unbanned users requests per day between specific dates.',
    schema: 'Trips (id, client_id, driver_id, city_id, status, request_at), Users (users_id, banned, role)',
    expectedQuery: 'SELECT t.request_at AS Day, ROUND(SUM(t.status != "completed") / COUNT(*), 2) AS `Cancellation Rate` FROM Trips t JOIN Users c ON t.client_id = c.users_id AND c.banned = "No" JOIN Users d ON t.driver_id = d.users_id AND d.banned = "No" WHERE t.request_at BETWEEN "2013-10-01" AND "2013-10-03" GROUP BY t.request_at;',
    explanation: 'Filters out banned clients and drivers simultaneously before grouping daily cancellation ratios.'
  },

  // Day 15: Gaps and Islands Problem
  {
    id: 'sql_day15_1',
    dayNumber: 15,
    orderIndex: 1,
    title: 'Find Longest Continuous Login Streaks',
    difficulty: 'Hard',
    topic: 'Gaps & Islands (ROW_NUMBER diff)',
    scenario: 'Find the start date, end date, and duration of the longest continuous login streak for each user.',
    schema: 'UserLogins (user_id INT, login_date DATE)',
    expectedQuery: 'WITH Grouped AS (SELECT user_id, login_date, DATE_SUB(login_date, INTERVAL ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) DAY) as grp FROM (SELECT DISTINCT user_id, login_date FROM UserLogins) u) SELECT user_id, COUNT(*) AS streak_length FROM Grouped GROUP BY user_id, grp ORDER BY streak_length DESC;',
    explanation: 'Subtracting ROW_NUMBER() days from contiguous calendar dates yields a constant anchor date (grp) for each unbroken streak island.'
  },
  {
    id: 'sql_day15_2',
    dayNumber: 15,
    orderIndex: 2,
    title: 'Shortest Distance in a Line',
    difficulty: 'Easy',
    topic: 'Self Join / LEAD',
    scenario: 'Find the shortest distance between any two distinct points along the X axis.',
    schema: 'Point (x INT)',
    expectedQuery: 'SELECT MIN(ABS(p1.x - p2.x)) AS shortest FROM Point p1 JOIN Point p2 ON p1.x != p2.x;',
    explanation: 'Self-joining on non-equal coordinates calculates all point-to-point distances, with MIN selecting the closest pair.'
  },

  // Day 16: Analytical Aggregations & Medians
  {
    id: 'sql_day16_1',
    dayNumber: 16,
    orderIndex: 1,
    title: 'Calculate Median Salary of Companies',
    difficulty: 'Hard',
    topic: 'Window Framing for Median',
    scenario: 'Find the median salary for each company. If count is even, compute average or choose median position.',
    schema: 'Employee (id INT, company VARCHAR, salary INT)',
    expectedQuery: 'WITH Ranked AS (SELECT id, company, salary, ROW_NUMBER() OVER(PARTITION BY company ORDER BY salary) as rk, COUNT(*) OVER(PARTITION BY company) as total FROM Employee) SELECT id, company, salary FROM Ranked WHERE rk IN (FLOOR((total + 1) / 2), CEIL((total + 1) / 2));',
    explanation: 'Calculates row position relative to partition total size, selecting the median element(s).'
  },
  {
    id: 'sql_day16_2',
    dayNumber: 16,
    orderIndex: 2,
    title: 'Average Time of Process per Machine',
    difficulty: 'Easy',
    topic: 'Pivot on Activity Type',
    scenario: 'Compute the average time each factory machine takes to complete a process.',
    schema: 'Activity (machine_id INT, process_id INT, activity_type VARCHAR, timestamp FLOAT)',
    expectedQuery: 'SELECT machine_id, ROUND(AVG(CASE WHEN activity_type = "end" THEN timestamp ELSE -timestamp END) * 2, 3) AS processing_time FROM Activity GROUP BY machine_id;',
    explanation: 'Converting start timestamps to negative and end to positive allows direct net summation per machine.'
  },

  // Day 17: Set Operations & Null Coalescing
  {
    id: 'sql_day17_1',
    dayNumber: 17,
    orderIndex: 1,
    title: 'Active Businesses with Multiple Above-Average Events',
    difficulty: 'Medium',
    topic: 'Window Averages vs Group Comparison',
    scenario: 'An active business has more than one event type where its occurrence is higher than the average for that event across all businesses.',
    schema: 'Events (business_id INT, event_type VARCHAR, occurences INT)',
    expectedQuery: 'WITH EventAvg AS (SELECT event_type, AVG(occurences) as avg_occ FROM Events GROUP BY event_type) SELECT e.business_id FROM Events e JOIN EventAvg a ON e.event_type = a.event_type WHERE e.occurences > a.avg_occ GROUP BY e.business_id HAVING COUNT(*) > 1;',
    explanation: 'Compares business event occurrence against the event-wide average, then filters businesses with count > 1.'
  },
  {
    id: 'sql_day17_2',
    dayNumber: 17,
    orderIndex: 2,
    title: 'Primary Department for Each Employee',
    difficulty: 'Easy',
    topic: 'OR Logic with Partition Counts',
    scenario: 'Report all employees with their primary department. If an employee belongs to only one department, report that one even if primary_flag is "N".',
    schema: 'Employee (employee_id INT, department_id INT, primary_flag VARCHAR)',
    expectedQuery: 'SELECT employee_id, department_id FROM Employee WHERE primary_flag = "Y" OR employee_id IN (SELECT employee_id FROM Employee GROUP BY employee_id HAVING COUNT(*) = 1);',
    explanation: 'Selects the explicitly marked primary department, or the single assigned department for employees in only one unit.'
  },

  // Day 18: Sessionization & Window Partitioning
  {
    id: 'sql_day18_1',
    dayNumber: 18,
    orderIndex: 1,
    title: 'User Sessionization based on Inactivity Timeout',
    difficulty: 'Hard',
    topic: 'LAG Window & Cumulative Sum Flag',
    scenario: 'Identify user sessions where inactivity > 30 minutes creates a new session ID.',
    schema: 'WebLog (user_id INT, event_time TIMESTAMP)',
    expectedQuery: 'WITH Lags AS (SELECT user_id, event_time, CASE WHEN TIMESTAMPDIFF(MINUTE, LAG(event_time) OVER(PARTITION BY user_id ORDER BY event_time), event_time) > 30 OR LAG(event_time) OVER(PARTITION BY user_id ORDER BY event_time) IS NULL THEN 1 ELSE 0 END as new_session FROM WebLog) SELECT user_id, event_time, SUM(new_session) OVER(PARTITION BY user_id ORDER BY event_time) as session_id FROM Lags;',
    explanation: 'Flags timestamps exceeding 30 minutes since previous event, then computes running sum of flags to synthesize session IDs.'
  },
  {
    id: 'sql_day18_2',
    dayNumber: 18,
    orderIndex: 2,
    title: 'Percentage of Users Attended a Contest',
    difficulty: 'Easy',
    topic: 'CROSS JOIN / Global Count Subquery',
    scenario: 'Calculate percentage of users registered in each contest, ordered by percentage descending.',
    schema: 'Users (user_id, user_name), Register (contest_id, user_id)',
    expectedQuery: 'SELECT contest_id, ROUND(100.0 * COUNT(user_id) / (SELECT COUNT(*) FROM Users), 2) AS percentage FROM Register GROUP BY contest_id ORDER BY percentage DESC, contest_id ASC;',
    explanation: 'Dividing registered count per contest by global scalar count yields the attendance percentage.'
  },

  // Day 19: Advanced Join Conditions & Anti-joins
  {
    id: 'sql_day19_1',
    dayNumber: 19,
    orderIndex: 1,
    title: 'Find Quiet Students in All Exams',
    difficulty: 'Hard',
    topic: 'Window Min/Max Flagging',
    scenario: 'A quiet student took at least one exam and never scored the high or low score in any exam.',
    schema: 'Student (student_id, student_name), Exam (exam_id, student_id, score)',
    expectedQuery: 'WITH ExamStats AS (SELECT exam_id, student_id, score, MIN(score) OVER(PARTITION BY exam_id) as min_score, MAX(score) OVER(PARTITION BY exam_id) as max_score FROM Exam) SELECT s.student_id, s.student_name FROM Student s JOIN (SELECT student_id FROM ExamStats GROUP BY student_id HAVING SUM(score = min_score OR score = max_score) = 0) q ON s.student_id = q.student_id;',
    explanation: 'Window min/max marks boundary scores, and HAVING SUM(...) = 0 isolates students who never touched extremes.'
  },
  {
    id: 'sql_day19_2',
    dayNumber: 19,
    orderIndex: 2,
    title: 'Project Employees Average Experience',
    difficulty: 'Easy',
    topic: 'INNER JOIN & ROUND',
    scenario: 'Calculate average experience years of all employees for each project.',
    schema: 'Project (project_id, employee_id), Employee (employee_id, name, experience_years)',
    expectedQuery: 'SELECT p.project_id, ROUND(AVG(e.experience_years), 2) AS average_years FROM Project p JOIN Employee e ON p.employee_id = e.employee_id GROUP BY p.project_id;',
    explanation: 'Standard join and group by calculating average years rounded to two decimals.'
  },

  // Day 20: Complex Aggregations & Multi-level CTEs
  {
    id: 'sql_day20_1',
    dayNumber: 20,
    orderIndex: 1,
    title: 'First and Last Call on Each Day',
    difficulty: 'Medium',
    topic: 'FIRST_VALUE / LAST_VALUE Framing',
    scenario: 'Retrieve the first caller and last caller for each user on every recorded day.',
    schema: 'CallLogs (caller_id INT, recipient_id INT, call_time TIMESTAMP)',
    expectedQuery: 'WITH Ranked AS (SELECT caller_id, DATE(call_time) as dt, recipient_id, ROW_NUMBER() OVER(PARTITION BY caller_id, DATE(call_time) ORDER BY call_time ASC) as rk_first, ROW_NUMBER() OVER(PARTITION BY caller_id, DATE(call_time) ORDER BY call_time DESC) as rk_last FROM CallLogs) SELECT caller_id, dt, MAX(CASE WHEN rk_first = 1 THEN recipient_id END) as first_call, MAX(CASE WHEN rk_last = 1 THEN recipient_id END) as last_call FROM Ranked GROUP BY caller_id, dt;',
    explanation: 'Bidirectional ROW_NUMBER rankings pull both extremes in a single pass.'
  },
  {
    id: 'sql_day20_2',
    dayNumber: 20,
    orderIndex: 2,
    title: 'Fix Names in a Table with INITCAP Logic',
    difficulty: 'Easy',
    topic: 'CONCAT & String Functions',
    scenario: 'Fix names such that only the first character is uppercase and the rest are lowercase.',
    schema: 'Users (user_id INT, name VARCHAR)',
    expectedQuery: 'SELECT user_id, CONCAT(UPPER(SUBSTRING(name, 1, 1)), LOWER(SUBSTRING(name, 2))) AS name FROM Users ORDER BY user_id;',
    explanation: 'SUBSTRING splits the first letter and remainder, formatted using UPPER and LOWER respectively.'
  },

  // Day 21: Date Horizons & Rolling Churn
  {
    id: 'sql_day21_1',
    dayNumber: 21,
    orderIndex: 1,
    title: 'Rolling 30-Day Churn Rate Analysis',
    difficulty: 'Hard',
    topic: 'Self-Join on Date Intervals',
    scenario: 'For each calendar month, compute the percentage of active subscribers who did not renew.',
    schema: 'Subscriptions (user_id INT, start_date DATE, end_date DATE)',
    expectedQuery: 'SELECT DATE_FORMAT(start_date, "%Y-%m") as month, ROUND(100.0 * SUM(end_date IS NOT NULL) / COUNT(*), 2) as churn_rate FROM Subscriptions GROUP BY DATE_FORMAT(start_date, "%Y-%m");',
    explanation: 'Aggregates subscription periods by month and calculates fraction of non-renewing users.'
  },
  {
    id: 'sql_day21_2',
    dayNumber: 21,
    orderIndex: 2,
    title: 'Group Sold Products By The Date',
    difficulty: 'Easy',
    topic: 'GROUP_CONCAT Aggregate',
    scenario: 'Find for each date the number of distinct products sold and their names sorted lexicographically.',
    schema: 'Activities (sell_date DATE, product VARCHAR)',
    expectedQuery: 'SELECT sell_date, COUNT(DISTINCT product) AS num_sold, GROUP_CONCAT(DISTINCT product ORDER BY product SEPARATOR ",") AS products FROM Activities GROUP BY sell_date ORDER BY sell_date;',
    explanation: 'GROUP_CONCAT with DISTINCT and ORDER BY outputs comma-separated unique product lists per day.'
  },

  // Day 22: Hierarchical Relationships
  {
    id: 'sql_day22_1',
    dayNumber: 22,
    orderIndex: 1,
    title: 'Find Bosses in Hierarchy Chain',
    difficulty: 'Hard',
    topic: 'Recursive Hierarchy Traversal',
    scenario: 'Find the total hierarchy depth (reporting levels) between each employee and the CEO.',
    schema: 'Employees (emp_id INT, manager_id INT)',
    expectedQuery: 'WITH RECURSIVE Hierarchy AS (SELECT emp_id, manager_id, 1 as level FROM Employees WHERE manager_id IS NOT NULL UNION ALL SELECT h.emp_id, e.manager_id, h.level + 1 FROM Hierarchy h JOIN Employees e ON h.manager_id = e.emp_id WHERE e.manager_id IS NOT NULL) SELECT emp_id, MAX(level) as depth FROM Hierarchy GROUP BY emp_id;',
    explanation: 'Recursive CTE traverses up through manager links incrementing level until reaching the root.'
  },
  {
    id: 'sql_day22_2',
    dayNumber: 22,
    orderIndex: 2,
    title: 'Sales Analysis - Highest Buyer by Quantity',
    difficulty: 'Easy',
    topic: 'JOIN & Aggregation with Limit',
    scenario: 'Find buyer id who bought maximum quantity of items across all orders.',
    schema: 'Sales (buyer_id INT, quantity INT, price INT)',
    expectedQuery: 'SELECT buyer_id FROM Sales GROUP BY buyer_id ORDER BY SUM(quantity) DESC LIMIT 1;',
    explanation: 'Sums total quantity grouped by buyer and picks top record via ORDER BY and LIMIT 1.'
  },

  // Day 23: Inventory & Balance Ledger
  {
    id: 'sql_day23_1',
    dayNumber: 23,
    orderIndex: 1,
    title: 'Account Balance After All Transactions',
    difficulty: 'Medium',
    topic: 'Running Balances & Sign Logic',
    scenario: 'Calculate each bank account final balance after deposit and withdrawal streams.',
    schema: 'Transactions (account_id INT, type VARCHAR, amount INT, txn_time TIMESTAMP)',
    expectedQuery: 'SELECT account_id, SUM(CASE WHEN type = "deposit" THEN amount ELSE -amount END) AS balance FROM Transactions GROUP BY account_id HAVING balance > 0;',
    explanation: 'Signs transaction streams and filters for solvent accounts.'
  },
  {
    id: 'sql_day23_2',
    dayNumber: 23,
    orderIndex: 2,
    title: 'Find Users with Two or More Active Devices',
    difficulty: 'Easy',
    topic: 'HAVING COUNT(DISTINCT)',
    scenario: 'Find users who accessed the platform on 2 or more distinct device types.',
    schema: 'Logins (user_id INT, device_type VARCHAR, login_time TIMESTAMP)',
    expectedQuery: 'SELECT user_id FROM Logins GROUP BY user_id HAVING COUNT(DISTINCT device_type) >= 2;',
    explanation: 'Eliminates repeat device connections using DISTINCT inside the HAVING clause.'
  },

  // Day 24: Complex Multi-step Pipelines
  {
    id: 'sql_day24_1',
    dayNumber: 24,
    orderIndex: 1,
    title: 'Compute Page View Bounce Rate',
    difficulty: 'Medium',
    topic: 'Conditional COUNT on Session Length',
    scenario: 'Calculate bounce rate (sessions with only 1 pageview divided by total sessions).',
    schema: 'PageViews (session_id INT, page_id INT, view_time TIMESTAMP)',
    expectedQuery: 'WITH Counts AS (SELECT session_id, COUNT(*) as page_count FROM PageViews GROUP BY session_id) SELECT ROUND(100.0 * SUM(page_count = 1) / COUNT(*), 2) AS bounce_rate FROM Counts;',
    explanation: 'Isolates single-page sessions and computes their ratio relative to total distinct sessions.'
  },
  {
    id: 'sql_day24_2',
    dayNumber: 24,
    orderIndex: 2,
    title: 'Number of Unique Subjects Taught by Each Teacher',
    difficulty: 'Easy',
    topic: 'COUNT(DISTINCT)',
    scenario: 'Calculate the number of unique subjects each teacher teaches in the university.',
    schema: 'Teacher (teacher_id INT, subject_id INT, dept_id INT)',
    expectedQuery: 'SELECT teacher_id, COUNT(DISTINCT subject_id) AS cnt FROM Teacher GROUP BY teacher_id;',
    explanation: 'Simple distinct count grouping by teacher.'
  },

  // Day 25: Statistical Percentiles & Outliers
  {
    id: 'sql_day25_1',
    dayNumber: 25,
    orderIndex: 1,
    title: 'Find Latency 99th Percentile per Service',
    difficulty: 'Hard',
    topic: 'NTILE / PERCENT_RANK Window Function',
    scenario: 'Compute the p99 latency threshold for API calls per service name.',
    schema: 'Telemetry (service_name VARCHAR, latency_ms INT)',
    expectedQuery: 'WITH Ranked AS (SELECT service_name, latency_ms, PERCENT_RANK() OVER(PARTITION BY service_name ORDER BY latency_ms) as pct FROM Telemetry) SELECT service_name, MIN(latency_ms) as p99_latency FROM Ranked WHERE pct >= 0.99 GROUP BY service_name;',
    explanation: 'PERCENT_RANK() returns relative ranks between 0.0 and 1.0; picking MIN latency where pct >= 0.99 gives p99 threshold.'
  },
  {
    id: 'sql_day25_2',
    dayNumber: 25,
    orderIndex: 2,
    title: 'Find the Teams with More than 5 Members',
    difficulty: 'Easy',
    topic: 'GROUP BY HAVING',
    scenario: 'List department teams having greater than 5 assigned personnel.',
    schema: 'TeamMembers (team_id INT, member_id INT)',
    expectedQuery: 'SELECT team_id FROM TeamMembers GROUP BY team_id HAVING COUNT(member_id) > 5;',
    explanation: 'Standard grouped threshold filter.'
  },

  // Day 26: Distributed Data Consistency & Audit Logs
  {
    id: 'sql_day26_1',
    dayNumber: 26,
    orderIndex: 1,
    title: 'Detect Discrepancy Between Order and Payment Amounts',
    difficulty: 'Medium',
    topic: 'FULL OUTER JOIN & COALESCE',
    scenario: 'Identify orders where payment gateway recorded amount differs from e-commerce checkout total.',
    schema: 'Orders (order_id, order_total), Payments (payment_id, order_id, amount_paid)',
    expectedQuery: 'SELECT COALESCE(o.order_id, p.order_id) as order_id, o.order_total, p.amount_paid FROM Orders o LEFT JOIN Payments p ON o.order_id = p.order_id WHERE o.order_total != p.amount_paid OR p.amount_paid IS NULL;',
    explanation: 'Identifies unpaid orders or value mismatches between ledger and processing tables.'
  },
  {
    id: 'sql_day26_2',
    dayNumber: 26,
    orderIndex: 2,
    title: 'Find Books Never Borrowed in Current Year',
    difficulty: 'Easy',
    topic: 'NOT IN subquery with year filter',
    scenario: 'Identify all library books that were not borrowed at all during the year 2024.',
    schema: 'Books (book_id, title), Borrows (borrow_id, book_id, borrow_date)',
    expectedQuery: 'SELECT b.title FROM Books b WHERE b.book_id NOT IN (SELECT book_id FROM Borrows WHERE YEAR(borrow_date) = 2024);',
    explanation: 'Excludes books possessing borrow history during target period.'
  },

  // Day 27: Cross-Window Aggregations
  {
    id: 'sql_day27_1',
    dayNumber: 27,
    orderIndex: 1,
    title: 'Customer Lifetime Value Tiering',
    difficulty: 'Medium',
    topic: 'NTILE Bucketing & CASE',
    scenario: 'Group customers into 4 equal quartiles based on their cumulative lifetime spending.',
    schema: 'Orders (customer_id INT, order_value DECIMAL(10,2))',
    expectedQuery: 'WITH CustomerTotals AS (SELECT customer_id, SUM(order_value) as ltv FROM Orders GROUP BY customer_id) SELECT customer_id, ltv, NTILE(4) OVER (ORDER BY ltv DESC) as quartile FROM CustomerTotals;',
    explanation: 'NTILE(4) segments sorted spending records into four quartile buckets.'
  },
  {
    id: 'sql_day27_2',
    dayNumber: 27,
    orderIndex: 2,
    title: 'Count Employees in Each Salary Range Bracket',
    difficulty: 'Easy',
    topic: 'CASE Expression inside GROUP BY',
    scenario: 'Categorize employees into Low (<30k), Medium (30k-80k), and High (>80k) salary bands.',
    schema: 'Employees (id INT, salary INT)',
    expectedQuery: 'SELECT CASE WHEN salary < 30000 THEN "Low" WHEN salary BETWEEN 30000 AND 80000 THEN "Medium" ELSE "High" END AS salary_tier, COUNT(*) as employee_count FROM Employees GROUP BY salary_tier;',
    explanation: 'Groups rows according to dynamic category labels determined by CASE expressions.'
  },

  // Day 28: Complex Matchmaking & Matrix Queries
  {
    id: 'sql_day28_1',
    dayNumber: 28,
    orderIndex: 1,
    title: 'Friend Recommendations Based on Mutual Friends',
    difficulty: 'Hard',
    topic: 'Self-Join on Symmetric Graph',
    scenario: 'For each user, recommend potential friends who share at least 2 mutual friends and are not already connected.',
    schema: 'Friendship (user1_id INT, user2_id INT)',
    expectedQuery: 'WITH Friends AS (SELECT user1_id as u1, user2_id as u2 FROM Friendship UNION SELECT user2_id as u1, user1_id as u2 FROM Friendship) SELECT f1.u1 as user_id, f2.u2 as recommended_friend, COUNT(*) as mutual_count FROM Friends f1 JOIN Friends f2 ON f1.u2 = f2.u1 WHERE f1.u1 != f2.u2 AND NOT EXISTS (SELECT 1 FROM Friends f3 WHERE f3.u1 = f1.u1 AND f3.u2 = f2.u2) GROUP BY f1.u1, f2.u2 HAVING mutual_count >= 2;',
    explanation: 'Expands graph symmetrically, traverses 2-hop paths, and filters out already existing edges.'
  },
  {
    id: 'sql_day28_2',
    dayNumber: 28,
    orderIndex: 2,
    title: 'Products with Zero Sales in Last 90 Days',
    difficulty: 'Easy',
    topic: 'DATEDIFF & NOT EXISTS',
    scenario: 'Find product names that have had no purchase recorded within the last 90 days.',
    schema: 'Products (product_id, product_name), Sales (sale_id, product_id, sale_date)',
    expectedQuery: 'SELECT p.product_name FROM Products p WHERE NOT EXISTS (SELECT 1 FROM Sales s WHERE s.product_id = p.product_id AND s.sale_date >= DATE_SUB(CURRENT_DATE, INTERVAL 90 DAY));',
    explanation: 'Correlated NOT EXISTS check with date threshold.'
  },

  // Day 29: Transaction Isolation & Lock Contention Patterns
  {
    id: 'sql_day29_1',
    dayNumber: 29,
    orderIndex: 1,
    title: 'Audit Idempotent Webhook Delivery State',
    difficulty: 'Medium',
    topic: 'Window DENSE_RANK with Status Flags',
    scenario: 'Identify external webhooks where multiple success payloads were erroneously received.',
    schema: 'WebhookDeliveries (event_id VARCHAR, payload_hash VARCHAR, status VARCHAR, delivered_at TIMESTAMP)',
    expectedQuery: 'SELECT event_id, payload_hash, COUNT(*) AS success_count FROM WebhookDeliveries WHERE status = "SUCCESS" GROUP BY event_id, payload_hash HAVING COUNT(*) > 1;',
    explanation: 'Validates idempotency invariant by ensuring an event-payload pair has at most 1 successful delivery.'
  },
  {
    id: 'sql_day29_2',
    dayNumber: 29,
    orderIndex: 2,
    title: 'Calculate Order Fulfillment Time in Hours',
    difficulty: 'Easy',
    topic: 'TIMESTAMPDIFF and AVG',
    scenario: 'Compute the average time in hours between order placement and customer shipping.',
    schema: 'Orders (order_id INT, created_at TIMESTAMP, shipped_at TIMESTAMP)',
    expectedQuery: 'SELECT ROUND(AVG(TIMESTAMPDIFF(HOUR, created_at, shipped_at)), 1) AS avg_fulfillment_hours FROM Orders WHERE shipped_at IS NOT NULL;',
    explanation: 'TIMESTAMPDIFF calculates elapsed hours, averaged over all completed shipments.'
  },

  // Day 30: Grand Capstone SQL Challenges
  {
    id: 'sql_day30_1',
    dayNumber: 30,
    orderIndex: 1,
    title: 'Cohort Retention Table Generation (Month 0 to Month 6)',
    difficulty: 'Hard',
    topic: 'Cohort Grid with Conditional Counts',
    scenario: 'Build a cohort retention grid tracking user retention percentage from initial registration month up to 6 subsequent months.',
    schema: 'UserActivity (user_id INT, activity_date DATE), Registrations (user_id INT, signup_date DATE)',
    expectedQuery: 'WITH CohortBase AS (SELECT r.user_id, DATE_FORMAT(r.signup_date, "%Y-%m") as cohort_month, PERIOD_DIFF(DATE_FORMAT(a.activity_date, "%Y%m"), DATE_FORMAT(r.signup_date, "%Y%m")) as month_number FROM Registrations r JOIN UserActivity a ON r.user_id = a.user_id WHERE a.activity_date >= r.signup_date) SELECT cohort_month, COUNT(DISTINCT user_id) as cohort_size, ROUND(100.0 * COUNT(DISTINCT CASE WHEN month_number = 1 THEN user_id END) / COUNT(DISTINCT user_id), 1) as m1_retention, ROUND(100.0 * COUNT(DISTINCT CASE WHEN month_number = 2 THEN user_id END) / COUNT(DISTINCT user_id), 1) as m2_retention FROM CohortBase GROUP BY cohort_month ORDER BY cohort_month;',
    explanation: 'PERIOD_DIFF computes month offset from registration date, pivoted into cohort retention columns.'
  },
  {
    id: 'sql_day30_2',
    dayNumber: 30,
    orderIndex: 2,
    title: 'Detect Circular Dependencies in Task Workflow',
    difficulty: 'Hard',
    topic: 'Recursive Cycle Detection',
    scenario: 'Find task pairs in a directed dependency graph that form a cyclic dependency.',
    schema: 'TaskDependencies (task_id VARCHAR, depends_on_id VARCHAR)',
    expectedQuery: 'WITH RECURSIVE Paths AS (SELECT task_id, depends_on_id, CONCAT(task_id, "->", depends_on_id) as path, FALSE as is_cycle FROM TaskDependencies UNION ALL SELECT p.task_id, td.depends_on_id, CONCAT(p.path, "->", td.depends_on_id), INSTR(p.path, td.depends_on_id) > 0 FROM Paths p JOIN TaskDependencies td ON p.depends_on_id = td.task_id WHERE NOT p.is_cycle) SELECT DISTINCT task_id, depends_on_id FROM Paths WHERE is_cycle = TRUE;',
    explanation: 'Tracks visited nodes along recursive paths and flags cycle when encountering an already visited task identifier.'
  }
];

// Define the 30-day OOP & Low-Level Design curriculum (1 question per day = 30 questions)
const oopsQuestions = [
  {
    dayNumber: 1,
    id: 'oops_day1',
    title: 'Encapsulation & Immutability: Value Objects',
    difficulty: 'Easy',
    pillar: 'Encapsulation',
    pattern: 'Value Object Pattern',
    scenario: 'Design an immutable Money class representing an amount and currency. It must prevent invalid currency operations, handle floating-point rounding pitfalls, and provide safe arithmetic.',
    requirements: [
      'Encapsulate amount in smallest integer currency unit (e.g., cents) or exact BigDecimal/BigInt.',
      'Enforce currency compatibility check on addition and subtraction.',
      'Ensure the class is strictly immutable (no mutator setters, final fields).'
    ],
    designExplanation: 'Encapsulation ensures internal state can never be placed into an invalid configuration. By preventing floating-point types for monetary values and making state immutable, concurrent operations require zero locks.',
    codeSnippet: 'class Money {\n  private final long cents;\n  private final Currency currency;\n\n  public Money(long cents, Currency currency) {\n    if (cents < 0) throw new IllegalArgumentException("Amount cannot be negative");\n    this.cents = cents;\n    this.currency = Objects.requireNonNull(currency);\n  }\n  public Money add(Money other) {\n    if (!this.currency.equals(other.currency)) throw new CurrencyMismatchException();\n    return new Money(this.cents + other.cents, this.currency);\n  }\n}'
  },
  {
    dayNumber: 2,
    id: 'oops_day2',
    title: 'Polymorphism & Strategy: Payment Processing Engine',
    difficulty: 'Medium',
    pillar: 'Polymorphism',
    pattern: 'Strategy Pattern',
    scenario: 'Build a flexible payment processor supporting CreditCard, PayPal, and Crypto without violating Open/Closed Principle when adding ApplePay or UPI.',
    requirements: [
      'Define a common PaymentStrategy interface with pay(amount) contract.',
      'Implement concrete strategies with provider-specific parameters.',
      'PaymentProcessor delegates to strategy at runtime without conditional switch statements.'
    ],
    designExplanation: 'Runtime polymorphism decouples the caller from concrete vendor APIs. New payment rails can be introduced by creating a new class implementing the interface without touching existing tested processor code.',
    codeSnippet: 'interface PaymentStrategy {\n  PaymentResult process(Money amount);\n}\nclass CreditCardStrategy implements PaymentStrategy { ... }\nclass PayPalStrategy implements PaymentStrategy { ... }\nclass PaymentProcessor {\n  public void executeTransaction(PaymentStrategy strategy, Money amount) {\n    strategy.process(amount);\n  }\n}'
  },
  {
    dayNumber: 3,
    id: 'oops_day3',
    title: 'Single Responsibility Principle (SRP): Notification Dispatcher',
    difficulty: 'Easy',
    pillar: 'SOLID Principles (SRP)',
    pattern: 'Facade / Service Layer',
    scenario: 'Refactor a monolithic UserService class that creates user records, formats HTML email templates, sends SMTP emails, and writes audit logs.',
    requirements: [
      'Decompose into UserRepository, EmailTemplateRenderer, NotificationSender, and AuditLogger.',
      'Ensure each class has exactly one reason to change.',
      'Coordinate components using dependency injection in a high-level registration service.'
    ],
    designExplanation: 'SRP states that a module should have one, and only one, reason to change. Separating database persistence from template formatting and network I/O ensures changes to email layouts never risk breaking authentication.',
    codeSnippet: 'class UserRegistrationService {\n  private final UserRepository userRepo;\n  private final NotificationDispatcher notifier;\n  public UserRegistrationService(UserRepository repo, NotificationDispatcher notifier) {\n    this.userRepo = repo; this.notifier = notifier;\n  }\n}'
  },
  {
    dayNumber: 4,
    id: 'oops_day4',
    title: 'Liskov Substitution Principle (LSP): Shapes Hierarchy Dilemma',
    difficulty: 'Medium',
    pillar: 'Inheritance & Subtyping',
    pattern: 'Liskov Substitution Principle (LSP)',
    scenario: 'Analyze why Rectangle cannot be safely extended by Square when setWidth() and setHeight() mutate both dimensions, breaking client expectations.',
    requirements: [
      'Demonstrate how Square extending Rectangle violates behavioral contracts.',
      'Refactor hierarchy using a common Shape interface or immutable value objects.',
      'Ensure subtypes fulfill all invariants expected of the supertype.'
    ],
    designExplanation: 'If S is a subtype of T, then objects of type T may be replaced with objects of type S without altering program correctness. Since setting width on a Square alters height, it violates the contract of Rectangle.',
    codeSnippet: 'interface Shape {\n  double area();\n}\nclass Rectangle implements Shape {\n  private final double width, height;\n  public Rectangle(double w, double h) { this.width = w; this.height = h; }\n  public double area() { return width * height; }\n}\nclass Square implements Shape {\n  private final double side;\n  public Square(double s) { this.side = s; }\n  public double area() { return side * side; }\n}'
  },
  {
    dayNumber: 5,
    id: 'oops_day5',
    title: 'Interface Segregation Principle (ISP): Multi-function Printer',
    difficulty: 'Easy',
    pillar: 'Interface Segregation (ISP)',
    pattern: 'Role Interfaces',
    scenario: 'Prevent simple printer clients from being forced to depend on scan(), fax(), and staple() methods.',
    requirements: [
      'Segregate monolithic Machine interface into Printable, Scannable, and Faxable.',
      'Allow basic printers to implement only Printable.',
      'Allow enterprise multi-function devices to implement all three.'
    ],
    designExplanation: 'Clients should not be forced to depend on interfaces they do not use. Narrow role-based interfaces reduce coupling and prevent dummy implementations throwing UnsupportedOperationException.',
    codeSnippet: 'interface Printable { void print(Document doc); }\ninterface Scannable { Document scan(); }\ninterface Faxable { void fax(Document doc); }\n\nclass SimpleLaserPrinter implements Printable {\n  public void print(Document doc) { /* ink output */ }\n}'
  },
  {
    dayNumber: 6,
    id: 'oops_day6',
    title: 'Dependency Inversion Principle (DIP): Notification Engine',
    difficulty: 'Medium',
    pillar: 'Dependency Inversion (DIP)',
    pattern: 'Dependency Injection',
    scenario: 'High-level business order fulfillment logic must not depend directly on concrete TwilioSmsClient or SendGridEmailClient.',
    requirements: [
      'Introduce MessageGateway abstraction.',
      'Invert dependency so low-level vendors depend on domain abstraction.',
      'Inject concrete adapter implementations via constructor injection.'
    ],
    designExplanation: 'High-level modules should not import anything from low-level modules; both should depend on abstractions. This enables seamless mock testing and vendor swapping.',
    codeSnippet: 'interface MessageGateway {\n  void send(String recipient, String message);\n}\nclass OrderAlertManager {\n  private final MessageGateway gateway;\n  public OrderAlertManager(MessageGateway gateway) { this.gateway = gateway; }\n}'
  },
  {
    dayNumber: 7,
    id: 'oops_day7',
    title: 'Creational Patterns: Thread-Safe Singleton & Double-Checked Locking',
    difficulty: 'Medium',
    pillar: 'Object Lifetime',
    pattern: 'Singleton Pattern',
    scenario: 'Design a thread-safe Singleton configuration manager with lazy initialization that avoids synchronization overhead after instantiation.',
    requirements: [
      'Private constructor preventing reflection instantiation.',
      'Volatile instance reference to prevent CPU instruction reordering.',
      'Double-checked locking mechanism or initialization-on-demand holder idiom.'
    ],
    designExplanation: 'The volatile keyword prevents the Java memory model from reordering pointer assignment before object fields have finished initializing.',
    codeSnippet: 'public class DatabaseConnectionPool {\n  private static volatile DatabaseConnectionPool instance;\n  private DatabaseConnectionPool() {}\n  public static DatabaseConnectionPool getInstance() {\n    if (instance == null) {\n      synchronized (DatabaseConnectionPool.class) {\n        if (instance == null) instance = new DatabaseConnectionPool();\n      }\n    }\n    return instance;\n  }\n}'
  },
  {
    dayNumber: 8,
    id: 'oops_day8',
    title: 'Creational Patterns: Builder Pattern for Complex Configurations',
    difficulty: 'Easy',
    pillar: 'Abstraction',
    pattern: 'Builder Pattern',
    scenario: 'Construct an HttpRequest object with 10 optional headers, timeouts, retry counts, and payload formats without telescoping constructors.',
    requirements: [
      'Private constructor on target class accepting Builder instance.',
      'Fluent method chaining (withHeader, withTimeout, withBody).',
      'Validate internal constraints upon calling build().'
    ],
    designExplanation: 'Builder pattern isolates the complex construction of an object from its internal representation and ensures objects are never partially constructed.',
    codeSnippet: 'HttpRequest req = new HttpRequest.Builder("https://api.com")\n  .method("POST")\n  .header("Authorization", "Bearer token")\n  .timeout(5000)\n  .build();'
  },
  {
    dayNumber: 9,
    id: 'oops_day9',
    title: 'Creational Patterns: Factory Method vs Abstract Factory',
    difficulty: 'Medium',
    pillar: 'Polymorphism',
    pattern: 'Abstract Factory',
    scenario: 'Design a cross-platform UI toolkit that instantiates consistent families of controls (Button, Checkbox, TextField) for Windows and macOS.',
    requirements: [
      'GUIFactory declaring creation methods for each UI component.',
      'WindowsFactory and MacFactory concrete families.',
      'Client application rendered strictly through abstract component interfaces.'
    ],
    designExplanation: 'Abstract Factory provides an interface for creating families of related or dependent objects without specifying their concrete classes.',
    codeSnippet: 'interface GUIFactory {\n  Button createButton();\n  Checkbox createCheckbox();\n}\nclass MacFactory implements GUIFactory { ... }\nclass WinFactory implements GUIFactory { ... }'
  },
  {
    dayNumber: 10,
    id: 'oops_day10',
    title: 'Structural Patterns: Adapter for Legacy Third-Party Integration',
    difficulty: 'Easy',
    pillar: 'Structural Composition',
    pattern: 'Adapter Pattern',
    scenario: 'Integrate an XML-based legacy analytics vendor into a modern application expecting a JSON/Object-based MetricsTracker interface.',
    requirements: [
      'Target interface expected by current client application.',
      'Adaptee class holding incompatible legacy third-party interface.',
      'Adapter class wrapping Adaptee and translating invocation parameters.'
    ],
    designExplanation: 'Adapter acts as a wrapper between two objects, converting the interface of a class into another interface clients expect.',
    codeSnippet: 'class LegacyXmlReporterAdapter implements ModernMetricsTracker {\n  private final LegacyXmlVendorService legacyService;\n  public void trackEvent(Event event) {\n    String xml = convertToXml(event);\n    legacyService.sendXmlPayload(xml);\n  }\n}'
  },
  {
    dayNumber: 11,
    id: 'oops_day11',
    title: 'Structural Patterns: Decorator for Logging, Caching & Metrics',
    difficulty: 'Medium',
    pillar: 'Composition over Inheritance',
    pattern: 'Decorator Pattern',
    scenario: 'Add transparent caching, execution time metrics, and authentication checks to a UserRepository without modifying the database access class.',
    requirements: [
      'Base interface UserRepository shared by concrete component and decorators.',
      'Abstract UserRepositoryDecorator delegating to wrapped instance.',
      'Stackable decorators: new MetricsDecorator(new CachingDecorator(new SqlUserRepository())).'
    ],
    designExplanation: 'Decorator attaches additional responsibilities to an object dynamically, conforming to Single Responsibility and avoiding class proliferation.',
    codeSnippet: 'class CachingUserRepository implements UserRepository {\n  private final UserRepository delegate;\n  private final Cache<String, User> cache;\n  public User findById(String id) {\n    return cache.get(id, () -> delegate.findById(id));\n  }\n}'
  },
  {
    dayNumber: 12,
    id: 'oops_day12',
    title: 'Structural Patterns: Composite for Hierarchical File Systems',
    difficulty: 'Medium',
    pillar: 'Polymorphism',
    pattern: 'Composite Pattern',
    scenario: 'Build a file system representation where Directories can contain both Files and other Directories, supporting uniform size calculation.',
    requirements: [
      'Common FileSystemNode interface with getSize() and printHierarchy() methods.',
      'Leaf node File returning static file byte size.',
      'Composite node Directory aggregating child nodes and computing recursive sums.'
    ],
    designExplanation: 'Composite lets clients treat individual objects and compositions of objects uniformly.',
    codeSnippet: 'interface FSNode { long getSize(); }\nclass File implements FSNode { private long size; public long getSize() { return size; } }\nclass Directory implements FSNode {\n  private List<FSNode> children = new ArrayList<>();\n  public long getSize() { return children.stream().mapToLong(FSNode::getSize).sum(); }\n}'
  },
  {
    dayNumber: 13,
    id: 'oops_day13',
    title: 'Structural Patterns: Proxy for Lazy Loading & Access Control',
    difficulty: 'Easy',
    pillar: 'Encapsulation & Protection',
    pattern: 'Proxy Pattern',
    scenario: 'Design a Virtual Proxy for high-resolution image rendering that delays loading multi-megabyte bitmap bytes from disk until render() is called.',
    requirements: [
      'Shared Graphic interface.',
      'RealImage performing expensive disk I/O on initialization.',
      'ProxyImage storing only file path and lazily constructing RealImage upon render.'
    ],
    designExplanation: 'Proxy provides a surrogate or placeholder for another object to control access to it.',
    codeSnippet: 'class LazyImageProxy implements Graphic {\n  private final String path;\n  private RealImage realImage;\n  public void render() {\n    if (realImage == null) realImage = new RealImage(path);\n    realImage.render();\n  }\n}'
  },
  {
    dayNumber: 14,
    id: 'oops_day14',
    title: 'Behavioral Patterns: Observer Pattern for Event-Driven Systems',
    difficulty: 'Medium',
    pillar: 'Decoupling',
    pattern: 'Observer Pattern',
    scenario: 'Design an in-process StockTicker where MarketObservers (UI widgets, algorithmic traders, audit logs) register to receive real-time price updates.',
    requirements: [
      'Subject interface with attach(Observer), detach(Observer), and notifyObservers().',
      'Thread-safe subscriber list handling concurrent registration.',
      'Observers receive immutable PriceChangedEvent.'
    ],
    designExplanation: 'Observer defines a one-to-many dependency between objects so that when one object changes state, all its dependents are notified automatically.',
    codeSnippet: 'interface StockObserver { void onPriceChanged(String symbol, double price); }\nclass StockTicker {\n  private final List<StockObserver> observers = new CopyOnWriteArrayList<>();\n  public void updatePrice(String symbol, double price) {\n    observers.forEach(o -> o.onPriceChanged(symbol, price));\n  }\n}'
  },
  {
    dayNumber: 15,
    id: 'oops_day15',
    title: 'Behavioral Patterns: State Pattern for Order Lifecycle Machine',
    difficulty: 'Medium',
    pillar: 'Polymorphism over Conditionals',
    pattern: 'State Pattern',
    scenario: 'Model an e-commerce order transition: Created -> Paid -> Shipped -> Delivered / Cancelled without huge switch-case statements.',
    requirements: [
      'OrderState interface defining transition actions: pay(), ship(), cancel().',
      'Concrete state classes encapsulating valid next state transitions and rejecting invalid ones.',
      'Order context delegating state transitions to active state.'
    ],
    designExplanation: 'State pattern allows an object to alter its behavior when its internal state changes. The object will appear to change its class.',
    codeSnippet: 'interface OrderState {\n  void pay(Order order);\n  void ship(Order order);\n  void cancel(Order order);\n}\nclass PaidState implements OrderState {\n  public void pay(Order o) { throw new IllegalStateException("Already paid"); }\n  public void ship(Order o) { o.setState(new ShippedState()); }\n  public void cancel(Order o) { o.setState(new RefundedState()); }\n}'
  },
  {
    dayNumber: 16,
    id: 'oops_day16',
    title: 'Behavioral Patterns: Command Pattern with Undo/Redo Support',
    difficulty: 'Hard',
    pillar: 'Encapsulation of Actions',
    pattern: 'Command Pattern',
    scenario: 'Design a collaborative text document editor supporting execution, undo, and redo of formatting operations (InsertText, DeleteText, BoldText).',
    requirements: [
      'Command interface declaring execute() and undo().',
      'CommandHistory stack managing history for undo operations and redo stack.',
      'Commands capture necessary delta state to revert precisely.'
    ],
    designExplanation: 'Command encapsulates a request as an object, thereby letting you parameterize clients with different requests, queue or log requests, and support undoable operations.',
    codeSnippet: 'interface EditorCommand {\n  void execute();\n  void undo();\n}\nclass InsertTextCommand implements EditorCommand {\n  private final Document doc; private final String text; private final int position;\n  public void execute() { doc.insert(position, text); }\n  public void undo() { doc.delete(position, text.length()); }\n}'
  },
  {
    dayNumber: 17,
    id: 'oops_day17',
    title: 'Behavioral Patterns: Chain of Responsibility for Middleware Filters',
    difficulty: 'Medium',
    pillar: 'Loose Coupling',
    pattern: 'Chain of Responsibility',
    scenario: 'Build an HTTP request handler pipeline passing incoming requests through AuthenticationFilter -> RateLimitFilter -> ValidationFilter.',
    requirements: [
      'Abstract Handler holding reference to successor in chain.',
      'Each handler decides whether to process, terminate with error, or forward to successor.',
      'Pipeline composition configured at application bootstrap.'
    ],
    designExplanation: 'Avoids coupling the sender of a request to its receiver by giving more than one object a chance to handle the request.',
    codeSnippet: 'abstract class RequestFilter {\n  private RequestFilter next;\n  public RequestFilter setNext(RequestFilter next) { this.next = next; return next; }\n  public void handle(HttpRequest req) {\n    if (next != null) next.handle(req);\n  }\n}'
  },
  {
    dayNumber: 18,
    id: 'oops_day18',
    title: 'LLD: Design a Thread-Safe In-Memory LRU Cache',
    difficulty: 'Hard',
    pillar: 'Object Composition & Concurrency',
    pattern: 'Doubly Linked List + Hash Map',
    scenario: 'Implement a high-performance in-memory Least Recently Used (LRU) Cache supporting get(key) and put(key, value) in O(1) time.',
    requirements: [
      'Bounded maximum capacity.',
      'Node class for Doubly Linked List keeping track of access order.',
      'ReentrantReadWriteLock or synchronized eviction mechanisms for thread safety.'
    ],
    designExplanation: 'Hash map gives O(1) key lookups; doubly linked list allows O(1) removals and moves to head upon read/write.',
    codeSnippet: 'class LruCache<K, V> {\n  private final int capacity;\n  private final Map<K, Node<K, V>> map = new ConcurrentHashMap<>();\n  private final ReentrantLock lock = new ReentrantLock();\n  private final DoublyLinkedList<K, V> list = new DoublyLinkedList<>();\n  public V get(K key) {\n    lock.lock();\n    try {\n      Node<K, V> node = map.get(key);\n      if (node == null) return null;\n      list.moveToHead(node);\n      return node.value;\n    } finally { lock.unlock(); }\n  }\n}'
  },
  {
    dayNumber: 19,
    id: 'oops_day19',
    title: 'LLD: Design a Multi-Level Parking Garage System',
    difficulty: 'Medium',
    pillar: 'Class Hierarchy & Domain Modeling',
    pattern: 'Domain-Driven LLD',
    scenario: 'Model a parking garage with multiple levels, distinct spot sizes (Motorcycle, Compact, Large), hourly pricing, and entrance ticket issuance.',
    requirements: [
      'Vehicle hierarchy: Motorcycle, Car, Bus.',
      'ParkingSpot hierarchy enforcing size assignment rules.',
      'Level class aggregating spots; ParkingGarage orchestrating entry and checkout payment calculation.'
    ],
    designExplanation: 'Clean object models assign responsibilities to the entities that possess the information: Level tracks available spot counts; Spot checks whether vehicle fits.',
    codeSnippet: 'enum SpotSize { MOTORCYCLE, COMPACT, LARGE }\nabstract class Vehicle { abstract SpotSize getRequiredSize(); }\nclass ParkingSpot {\n  private final SpotSize size; private Vehicle currentVehicle;\n  public boolean canFit(Vehicle v) { return currentVehicle == null && v.getRequiredSize().ordinal() <= size.ordinal(); }\n}'
  },
  {
    dayNumber: 20,
    id: 'oops_day20',
    title: 'LLD: Design an Elevator Management System',
    difficulty: 'Hard',
    pillar: 'State & Scheduling Strategy',
    pattern: 'State & Strategy Pattern',
    scenario: 'Design a bank of N elevators servicing M floors handling hall calls (Up/Down) and car calls (Floor selection) with SCAN/LOOK dispatch algorithms.',
    requirements: [
      'ElevatorCar tracking currentFloor, Direction (UP, DOWN, IDLE), and floor requests queue.',
      'ElevatorController dispatching nearest suitable elevator.',
      'Prevent starvation by picking optimal directional elevator.'
    ],
    designExplanation: 'Separates the physical state machine of the car from the elevator dispatch policy (Strategy pattern).',
    codeSnippet: 'enum Direction { UP, DOWN, IDLE }\nclass ElevatorCar {\n  private int currentFloor;\n  private Direction direction = Direction.IDLE;\n  private final TreeSet<Integer> upStops = new TreeSet<>();\n  private final TreeSet<Integer> downStops = new TreeSet<>(Collections.reverseOrder());\n}'
  },
  {
    dayNumber: 21,
    id: 'oops_day21',
    title: 'LLD: Design a Rate Limiter with Token Bucket Algorithm',
    difficulty: 'Medium',
    pillar: 'Concurrency & Abstraction',
    pattern: 'Token Bucket',
    scenario: 'Build an object-oriented TokenBucket rate limiter tracking token refills based on elapsed time without requiring background timer threads.',
    requirements: [
      'Parameters: capacity, refillRatePerSecond.',
      'Atomic / synchronized allowRequest(tokens) calculation.',
      'Lazy token refill calculation: tokensToAdd = (now - lastRefillTime) * rate.'
    ],
    designExplanation: 'Instead of running background daemon threads that increment tokens every millisecond, compute tokens lazily on arrival of requests.',
    codeSnippet: 'class TokenBucket {\n  private final long capacity;\n  private final double refillRatePerNano;\n  private double tokens;\n  private long lastRefillTimestamp;\n  public synchronized boolean allowRequest() {\n    refill();\n    if (tokens >= 1) { tokens -= 1; return true; }\n    return false;\n  }\n}'
  },
  {
    dayNumber: 22,
    id: 'oops_day22',
    title: 'LLD: Design a Pub-Sub Message Broker (Kafka/EventBus in Miniature)',
    difficulty: 'Hard',
    pillar: 'Decoupling & Concurrency',
    pattern: 'Publish-Subscribe Pattern',
    scenario: 'Design a multi-topic in-memory message broker where publishers produce messages and asynchronous subscribers consume at independent offsets.',
    requirements: [
      'Topic containing an append-only list of messages.',
      'ConsumerGroup maintaining partition offsets per subscriber.',
      'Thread-safe message dispatching with non-blocking enqueue.'
    ],
    designExplanation: 'Decouples producer and consumer lifecycles. Topics buffer immutable messages, and consumer groups manage their own consumption pointers.',
    codeSnippet: 'class Topic {\n  private final String name;\n  private final List<Message> messages = new CopyOnWriteArrayList<>();\n  public void publish(Message msg) { messages.add(msg); }\n  public Message getAt(int offset) { return messages.get(offset); }\n}'
  },
  {
    dayNumber: 23,
    id: 'oops_day23',
    title: 'LLD: Design a Vending Machine with Coin & Note Slots',
    difficulty: 'Medium',
    pillar: 'State Machine & Inventory Management',
    pattern: 'State Pattern',
    scenario: 'Model a vending machine with states: Idle -> HasMoney -> Dispensing -> SoldOut, handling change calculation and inventory restocking.',
    requirements: [
      'States: IdleState, AcceptingCoinsState, DispensingProductState.',
      'Inventory manager with product item slots and stock counts.',
      'CashRegister validating denominations and returning exact change.'
    ],
    designExplanation: 'State pattern prevents invalid transitions (e.g. dispensing before inserting sufficient balance) and cleanly isolates money acceptance from product dropping.',
    codeSnippet: 'interface VendingState {\n  void insertCoin(int cents);\n  void selectItem(String code);\n  void dispense();\n  void cancel();\n}'
  },
  {
    dayNumber: 24,
    id: 'oops_day24',
    title: 'LLD: Design a Splitwise / Group Expense Sharing System',
    difficulty: 'Hard',
    pillar: 'Domain Modeling & Strategy',
    pattern: 'Strategy Pattern for Split Calculation',
    scenario: 'Build an expense sharing engine where groups add expenses divided EQUAL, EXACT, or PERCENTAGE, computing minimal balance settlements.',
    requirements: [
      'SplitStrategy interface: EqualSplit, ExactSplit, PercentageSplit.',
      'BalanceSheet tracking net balances between user pairs.',
      'Debt simplification algorithm using priority queues to minimize cash transfers.'
    ],
    designExplanation: 'Splitting rules vary dynamically and are encapsulated via Strategy. Balance settlements represent a directed debt graph reduced to minimum transactions.',
    codeSnippet: 'interface SplitCalculator {\n  List<Split> calculate(double totalAmount, List<User> participants, List<Double> values);\n}\nclass EqualSplitCalculator implements SplitCalculator { ... }'
  },
  {
    dayNumber: 25,
    id: 'oops_day25',
    title: 'LLD: Design an In-Memory Key-Value Store with Transactions',
    difficulty: 'Hard',
    pillar: 'Encapsulation & Command/Memento',
    pattern: 'Memento / Unit of Work',
    scenario: 'Implement a key-value store supporting SET, GET, DELETE, and transactional boundaries: BEGIN, COMMIT, and ROLLBACK with nested support.',
    requirements: [
      'Global storage map for committed values.',
      'Stack of transaction frames storing write-ahead changes or undo logs.',
      'ROLLBACK discards the top transaction frame; COMMIT merges updates downward.'
    ],
    designExplanation: 'Transaction isolation is modeled with a stack of hash maps. Reads inspect the stack top-down; writes record deltas into the active transaction frame.',
    codeSnippet: 'class TransactionalKVStore {\n  private final Map<String, String> globalStore = new HashMap<>();\n  private final Deque<Map<String, String>> transactionStack = new ArrayDeque<>();\n  public void begin() { transactionStack.push(new HashMap<>()); }\n  public void rollback() { if (!transactionStack.isEmpty()) transactionStack.pop(); }\n}'
  },
  {
    dayNumber: 26,
    id: 'oops_day26',
    title: 'LLD: Design a Snake and Ladder Board Game',
    difficulty: 'Medium',
    pillar: 'Object Modeling & Game Loop',
    pattern: 'Observer / Game Controller',
    scenario: 'Build an interactive multi-player Snake and Ladder game with customizable board size, variable dice faces, snakes, and ladders.',
    requirements: [
      'Board entity containing Cell array; Cells can host Jumper (Snake or Ladder).',
      'Dice entity with roll() returning random values between 1 and K.',
      'Game orchestrator managing Player turns in queue until a winner hits 100.'
    ],
    designExplanation: 'Snakes and Ladders are unified under an abstract Jumper class with start and end positions, simplifying movement logic.',
    codeSnippet: 'class Jumper {\n  private final int start, end;\n  public Jumper(int start, int end) { this.start = start; this.end = end; }\n  public int getEnd() { return end; }\n}\nclass Board {\n  private final Map<Integer, Jumper> jumpers = new HashMap<>();\n}'
  },
  {
    dayNumber: 27,
    id: 'oops_day27',
    title: 'LLD: Design a Pluggable Notification System',
    difficulty: 'Medium',
    pillar: 'Abstraction & Template Method',
    pattern: 'Template Method & Strategy',
    scenario: 'Build a notification router sending messages across SMS, Email, and Push with rate limiting, retry backoff, and user quiet-hour filtering.',
    requirements: [
      'AbstractNotificationSender defining template method: sendNotification().',
      'Steps in template: validatePayload() -> checkUserPreferences() -> send() -> recordAnalytics().',
      'Concrete subclasses implement network transport (SmsSender, PushSender).'
    ],
    designExplanation: 'Template Method enforces common invariant steps (validation, audit logging, rate checks) while allowing subclasses to plug in vendor protocols.',
    codeSnippet: 'abstract class NotificationChannel {\n  public final void dispatch(Notification n) {\n    if (validate(n) && checkQuietHours(n)) {\n      doSend(n);\n      logSuccess(n);\n    }\n  }\n  protected abstract void doSend(Notification n);\n}'
  },
  {
    dayNumber: 28,
    id: 'oops_day28',
    title: 'LLD: Design a Logging Framework (Mini Log4j)',
    difficulty: 'Medium',
    pillar: 'Chain of Responsibility & Composite',
    pattern: 'Chain of Responsibility + Strategy',
    scenario: 'Design a logging library supporting log levels (DEBUG, INFO, WARN, ERROR) and multiple output appenders (Console, File, Network).',
    requirements: [
      'Logger hierarchy checking configured minimum log level.',
      'LogAppender interface with write(LogRecord).',
      'LogFormatter interface translating records to JSON or formatted strings.'
    ],
    designExplanation: 'Decouples message generation from output routing. A Logger holds multiple Appenders, each formatting and writing to its designated target.',
    codeSnippet: 'enum LogLevel { DEBUG, INFO, WARN, ERROR }\ninterface LogAppender { void append(LogRecord record); }\nclass Logger {\n  private LogLevel level;\n  private final List<LogAppender> appenders = new ArrayList<>();\n  public void log(LogLevel lvl, String msg) {\n    if (lvl.ordinal() >= level.ordinal()) {\n      LogRecord rec = new LogRecord(lvl, msg, Instant.now());\n      appenders.forEach(a -> a.append(rec));\n    }\n  }\n}'
  },
  {
    dayNumber: 29,
    id: 'oops_day29',
    title: 'LLD: Design a Ride-Sharing Matching Engine (Uber/Lyft Core)',
    difficulty: 'Hard',
    pillar: 'Domain Modeling & Strategy',
    pattern: 'Strategy Pattern for Matching & Pricing',
    scenario: 'Model rider trip booking: matching riders with nearest available driver within radius R and dynamic surge pricing calculation.',
    requirements: [
      'Rider and Driver entities with GeoCoordinates.',
      'PricingStrategy: StandardPricing vs SurgePricing based on demand-to-supply ratio.',
      'DriverMatchingService finding closest driver via spatial indexing or sorting.'
    ],
    designExplanation: 'Strategy pattern isolates pricing algorithms and dispatch policies so geographic matching can be swapped or tested in isolation.',
    codeSnippet: 'interface PricingStrategy {\n  Money calculateFare(TripMetadata trip);\n}\nclass SurgePricingStrategy implements PricingStrategy {\n  private final double multiplier;\n  public Money calculateFare(TripMetadata trip) { return trip.getBaseFare().multiply(multiplier); }\n}'
  },
  {
    dayNumber: 30,
    id: 'oops_day30',
    title: 'LLD: Capstone Design of a Distributed Task Scheduler',
    difficulty: 'Hard',
    pillar: 'Complete Object-Oriented Architecture',
    pattern: 'Worker Pool & Priority Queue',
    scenario: 'Design a local task scheduling engine supporting one-off and recurring cron tasks with thread pool workers and priority queues.',
    requirements: [
      'ScheduledTask wrapper encapsulating execution time, frequency, Priority, and Runnable.',
      'DelayQueue / PriorityBlockingQueue for upcoming task wakeups.',
      'WorkerThreadPool executing tasks without blocking scheduler leader thread.'
    ],
    designExplanation: 'Scheduler thread monitors the queue head using timed waits; upon task maturity, task is dispatched to an executor pool, separating scheduling from execution.',
    codeSnippet: 'class TaskScheduler {\n  private final PriorityBlockingQueue<ScheduledTask> queue = new PriorityBlockingQueue<>();\n  private final ExecutorService workerPool = Executors.newFixedThreadPool(8);\n  public void schedule(Runnable job, long delayMs) {\n    queue.offer(new ScheduledTask(job, System.currentTimeMillis() + delayMs));\n  }\n}'
  }
];

// Target directories
const targetDirs = [
  path.resolve('./data/curriculum'),
  path.resolve('./frontend/src/data/curriculum')
];

for (const dir of targetDirs) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const sqlPath = path.join(dir, 'sql_daily.json');
  fs.writeFileSync(sqlPath, JSON.stringify(sqlQuestions, null, 2), 'utf-8');
  console.log(`Wrote ${sqlQuestions.length} SQL questions to: ${sqlPath}`);

  const oopsPath = path.join(dir, 'oops_daily.json');
  fs.writeFileSync(oopsPath, JSON.stringify(oopsQuestions, null, 2), 'utf-8');
  console.log(`Wrote ${oopsQuestions.length} OOP questions to: ${oopsPath}`);
}

console.log('Successfully generated daily SQL and OOP datasets!');
