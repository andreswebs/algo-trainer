// Validate Binary Search Tree — https://leetcode.com/problems/validate-binary-search-tree/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Solution {
public:
    bool isValidBST(TreeNode* root) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::isValidBST, argc, argv);
}
#endif
