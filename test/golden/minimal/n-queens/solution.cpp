// N-Queens — https://leetcode.com/problems/n-queens/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class Solution {
public:
    vector<vector<string>> solveNQueens(int n) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run(&Solution::solveNQueens, argc, argv);
}
#endif
