# Valid Parentheses

| Property | Value |
|----------|-------|
| **Difficulty** | easy |
| **Tags** | string, stack |
| **Companies** | Amazon, Google, Facebook, Microsoft, Bloomberg |
| **LeetCode** | https://leetcode.com/problems/valid-parentheses/ |
| **Date Started** | 2026-01-01 |

## Problem Description

Given a string `s` containing just the characters `'('`, `')'`, `'{'`, `'}'`, `'['` and `']'`, determine if the input string is valid.

An input string is valid if:

1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

## Examples

Example 1:
Input: s = "()"
Output: true

Example 2:
Input: s = "()[]{}"
Output: true

Example 3:
Input: s = "(]"
Output: false

Example 4:
Input: s = "([)]"
Output: false

Example 5:
Input: s = "{[]}"
Output: true

## Constraints

- 1 <= s.length <= 10^4
- s consists of parentheses only '()[]{}'.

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

1. Think about using a stack data structure. What should you do when you encounter an opening bracket vs a closing bracket?
2. When you see an opening bracket, push it onto the stack. When you see a closing bracket, check if it matches the top of the stack.
3. Don't forget to handle edge cases: what if the stack is empty when you need to pop? What should the stack look like at the end?

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
