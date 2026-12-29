# Course Schedule

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | depth-first-search, breadth-first-search, graph, topological-sort |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/course-schedule/ |
| **Date Started** | 2026-01-01 |

## Problem Description

There are `numCourses` courses, numbered from `0` to `numCourses - 1`. In the array `prerequisites`, the pair `[a_i, b_i]` means that you have to take course `b_i` before course `a_i`.

Return `true` if it is possible to finish all courses, and `false` otherwise.

## Examples

Example 1:
Input: numCourses = 2, prerequisites = [[1,0]]
Output: true
Explanation: Take course 0, then course 1.

Example 2:
Input: numCourses = 2, prerequisites = [[1,0],[0,1]]
Output: false
Explanation: Each course requires the other.

## Constraints

- 1 <= numCourses <= 2000
- 0 <= prerequisites.length <= 5000
- prerequisites[i].length == 2
- 0 <= a_i, b_i < numCourses
- All the pairs prerequisites[i] are unique.

## Solution Approach

### Initial Thoughts

<!-- What's your first impression of the problem? What patterns do you recognize? -->

### Approach 1: [Name]

**Idea:** TODO

**Algorithm:**
1. TODO
2. TODO
3. TODO

**Complexity:**
- Time: O(?)
- Space: O(?)

### Approach 2: [Alternative] (Optional)

**Idea:** TODO

**Trade-offs compared to Approach 1:**
- Pros: TODO
- Cons: TODO

## Implementation Notes

<!-- Any implementation details, gotchas, or learnings -->

## Hints Used

1. Draw the courses as a directed graph. What makes it impossible to finish?
2. It is impossible exactly if the graph has a cycle. A topological sort finds out.
3. Count the open prerequisites of each course, and start with the courses that have none. Taking a course lowers the count of those that need it. Check whether you got to all of them.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
