/*
 * {{PROBLEM_TITLE}} ({{PROBLEM_DIFFICULTY}})
 * Tags: {{TAGS}}
 * See: {{LEETCODE_URL}}
 * Date: {{DATE}}
 *
 * The {{CLASS_NAME}} class below is paste-compatible with the LeetCode editor.
 * The harness around it (leetcode.hpp + main) is local-only and stripped
 * out by the LC_LOCAL guard when submitting.
 *
 * Run locally:
 *   cmake -S . -B build && cmake --build build
 *   ./bin/{{PROBLEM_SLUG}} input.txt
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
     * TODO: Describe your approach here
     *
     * ## Complexity
     * - Time: O(?)
     * - Space: O(?)
     */
    {{METHODS}}
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    {{RUN_CALL}}
}
#endif
