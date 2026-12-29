# Evaluate Reverse Polish Notation

**Difficulty:** medium  
**Tags:** array, math, stack  
**LeetCode:** https://leetcode.com/problems/evaluate-reverse-polish-notation/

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

## Hints

1. When you read an operator, which operands does it apply to?
2. Use a stack: push numbers, and let each operator take the top two values.
3. The first value you pop is the **right** operand. Push the result back. The last value on the stack is the answer.

## Solution

### Approach

TODO: Describe your approach here

### Complexity Analysis

- **Time Complexity:** O(?)
- **Space Complexity:** O(?)

## Notes

<!-- Add any personal notes, learnings, or alternative approaches here -->
