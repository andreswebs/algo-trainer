// Range Sum Query 2D - Immutable — https://leetcode.com/problems/range-sum-query-2d-immutable/

using namespace std;

#ifdef LC_LOCAL
#include "leetcode.hpp"
#else
#define dbg(...)
#endif

class NumMatrix {
public:
    NumMatrix(vector<vector<int>>& matrix) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }

    int sumRegion(int row1, int col1, int row2, int col2) {
        // TODO: Implement your solution here
        throw std::runtime_error("Not implemented");
    }
};

#ifdef LC_LOCAL
int main(int argc, char **argv) {
    run_design(lc::Design<NumMatrix(vector<vector<int>>& matrix)>{}
        .method("sumRegion", &NumMatrix::sumRegion),
        argc, argv);
}
#endif
