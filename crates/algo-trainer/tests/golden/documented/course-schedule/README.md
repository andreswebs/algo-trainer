# Course Schedule

**Difficulty:** medium  
**Tags:** depth-first-search, breadth-first-search, graph, topological-sort  
**LeetCode:** https://leetcode.com/problems/course-schedule/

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

## Hints

1. Draw the courses as a directed graph. What makes it impossible to finish?
2. It is impossible exactly if the graph has a cycle. A topological sort finds out.
3. Count the open prerequisites of each course, and start with the courses that have none. Taking a course lowers the count of those that need it. Check whether you got to all of them.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
