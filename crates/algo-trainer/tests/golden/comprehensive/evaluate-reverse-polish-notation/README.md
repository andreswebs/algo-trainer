# Evaluate Reverse Polish Notation

| Property | Value |
|----------|-------|
| **Difficulty** | medium |
| **Tags** | array, math, stack |
| **Companies** | None |
| **LeetCode** | https://leetcode.com/problems/evaluate-reverse-polish-notation/ |
| **Date Started** | 2026-01-01 |

## Problem Description

You are given an array of strings `tokens` that is an arithmetic expression in Reverse Polish Notation, where each operator comes after its two operands. Evaluate the expression and return its value.

- The operators are `+`, `-`, `*` and `/`.
- Division truncates toward zero.
- The expression is valid, there is no division by zero, and every intermediate result fits in a 32-bit integer.

## Examples

Example 1:
Input: tokens = ["2","1","+","3","*"]
Output: 9
Explanation: (2 + 1) * 3 = 9

Example 2:
Input: tokens = ["4","13","5","/","+"]
Output: 6
Explanation: 4 + (13 / 5) = 6

Example 3:
Input: tokens = ["10","6","9","3","+","-11","*","/","*","17","+","5","+"]
Output: 22

## Constraints

- 1 <= tokens.length <= 10^4
- tokens[i] is either an operator: "+", "-", "*", or "/", or an integer in the range [-200, 200].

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

1. When you read an operator, which operands does it apply to?
2. Use a stack: push numbers, and let each operator take the top two values.
3. The first value you pop is the **right** operand. Push the result back. The last value on the stack is the answer.

## Related Problems

<!-- Links to similar problems for practice -->

## Resources

<!-- Helpful articles, videos, or documentation -->

## Reflection

<!-- What did you learn? What would you do differently next time? -->
