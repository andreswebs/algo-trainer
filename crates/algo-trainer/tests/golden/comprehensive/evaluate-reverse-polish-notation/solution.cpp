/*
 * Evaluate Reverse Polish Notation
 *
 * ## Difficulty
 * medium
 *
 * ## Tags
 * array, math, stack
 *
 * ## Companies
 * None
 *
 * ## Constraints
 * - 1 <= tokens.length <= 10^4
- tokens[i] is either an operator: "+", "-", "*", or "/", or an integer in the range [-200, 200].
 *
 * ## Problem
 * You are given an array of strings `tokens` that is an arithmetic expression in Reverse Polish Notation, where each operator comes after its two operands. Evaluate the expression and return its value.

- The operators are `+`, `-`, `*` and `/`.
- Division truncates toward zero.
- The expression is valid, there is no division by zero, and every intermediate result fits in a 32-bit integer.
 *
 * See: https://leetcode.com/problems/evaluate-reverse-polish-notation/
 * Date: 2026-01-01
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/evaluate-reverse-polish-notation input.txt
 *
 * The Solution class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 */

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Solution {
public:
    /*
     * ## Approach
     * TODO: Describe your approach in detail
     *
     * ## Algorithm
     * 1. TODO: Step 1
     * 2. TODO: Step 2
     *
     * ## Complexity Analysis
     * - Time:  O(?) — TODO: explain
     * - Space: O(?) — TODO: explain
     */
    int evalRPN(vector<string>& tokens) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::evalRPN, argc, argv);
}
#endif
