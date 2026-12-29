/*
 * {{PROBLEM_TITLE}}
 *
 * ## Difficulty
 * {{PROBLEM_DIFFICULTY}}
 *
 * ## Tags
 * {{TAGS}}
 *
 * ## Companies
 * {{COMPANIES}}
 *
 * ## Constraints
 * {{CONSTRAINTS}}
 *
 * ## Problem
 * {{PROBLEM_DESCRIPTION}}
 *
 * See: {{LEETCODE_URL}}
 * Date: {{DATE}}
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/{{PROBLEM_SLUG}} input.txt
 *
 * The {{CLASS_NAME}} class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 */

using namespace std;

#ifdef LC_LOCAL
{{HARNESS_INCLUDE}}
#else
#define dbg(...)
#endif

class {{CLASS_NAME}} {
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
    {{METHODS}}
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    {{RUN_CALL}}
}
#endif
