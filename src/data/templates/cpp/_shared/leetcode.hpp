#pragma once

#include <iostream>
#include <string>
#include <vector>
#include <queue>
#include <tuple>
#include <concepts>
#include <type_traits>
#include <stdexcept>
#include <utility>
#include <ranges>
#include <algorithm>
#include <cstddef>
#include <exception>
#include <fstream>
#include <functional>
#include <memory>
#include <optional>
#include <unordered_map>
#include <unordered_set>

// Not used below. LeetCode provides these without an include, so solutions rely on them.
#include <array>
#include <bit>
#include <bitset>
#include <climits>
#include <cmath>
#include <cstring>
#include <deque>
#include <iomanip>
#include <list>
#include <map>
#include <numeric>
#include <random>
#include <set>
#include <sstream>
#include <stack>

using namespace std;

// Nodes built from the input are never freed, and LeetCode does not check solutions for leaks.
// Without this, LeakSanitizer makes every list or tree problem fail on Linux.
extern "C" __attribute__((weak, used)) const char *__asan_default_options()
{
    return "detect_leaks=0";
}

// As on LeetCode, a node does not own the nodes it points to. An owning destructor would break
// correct solutions that delete one node or keep a dummy head on the stack.
struct TreeNode
{
    int val;
    TreeNode *left = nullptr;
    TreeNode *right = nullptr;
    TreeNode() : val(0), left(nullptr), right(nullptr) {}
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
    TreeNode(int x, TreeNode *left, TreeNode *right)
        : val(x), left(left), right(right) {}
};
struct ListNode
{
    int val;
    ListNode *next = nullptr;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};

// Harness types live in a namespace so that solutions can declare their own `Node` and the like.
namespace lc
{
// A list whose last node links back to the node at a given index, or to nothing for -1.
// Input: `[3,2,0,-4] 1`.
struct CyclicList
{
    ListNode *head = nullptr;
    operator ListNode *() const { return head; }
};

// LeetCode calls this type `Node`: write `using Node = lc::GraphNode;` before the solution.
// Input and output: `[[2],[1]]`, where the first list holds the neighbors of node 1.
struct GraphNode
{
    int val;
    vector<GraphNode *> neighbors;
    GraphNode() : val(0) {}
    GraphNode(int x) : val(x) {}
    GraphNode(int x, vector<GraphNode *> neighbors) : val(x), neighbors(std::move(neighbors)) {}
};

inline vector<GraphNode *> reachable(GraphNode *start)
{
    vector<GraphNode *> nodes;
    if (!start)
        return nodes;
    unordered_set<GraphNode *> seen{start};
    nodes.push_back(start);
    for (size_t i = 0; i < nodes.size(); i++)
        for (GraphNode *neighbor : vector<GraphNode *>(nodes[i]->neighbors))
            if (neighbor && seen.insert(neighbor).second)
                nodes.push_back(neighbor);
    return nodes;
}
} // namespace lc

template <typename T>
concept has_to_string = requires(T t) {
    { t.to_string() } -> same_as<std::string>;
};
template <typename T>
concept tuple_like = requires(T t) { typename tuple_size<T>::type; };

template <typename T>
void print_impl(ostream &os, const T &val, bool write_newline)
{
    if constexpr (same_as<T, char>)
        os << '"' << val << '"';
    else if constexpr (same_as<T, bool>)
        os << (val ? "true" : "false");
    else if constexpr (same_as<T, string>)
        os << '"' << val << '"';
    else if constexpr (is_arithmetic_v<T>)
        os << val;
    else if constexpr (has_to_string<T>)
        os << '"' << val.to_string() << '"';
    else if constexpr (same_as<T, TreeNode *>)
    {
        // Note: this BFS print emits trailing `null` slots for the leaves
        // on the last level (e.g. `[1,2,3,null,null,null,null]`). LeetCode
        // tolerates the same on input, and round-tripping through `parse`
        // produces an identical tree. The output is intentionally noisier
        // than the canonical LeetCode form — do not "fix" it.
        queue<TreeNode *> q;
        os << '[';
        if (val)
        {
            q.push(val);
            os << val->val;
        }
        while (!q.empty())
        {
            auto cur = q.front();
            q.pop();
            if (cur->left)
            {
                q.push(cur->left);
                os << ',' << cur->left->val;
            }
            else
                os << ",null";
            if (cur->right)
            {
                q.push(cur->right);
                os << ',' << cur->right->val;
            }
            else
                os << ",null";
        }
        os << ']';
    }
    else if constexpr (tuple_like<T>)
    {
        os << '{';
        apply(
            [&, c = 0](auto &&...args) mutable
            {
                ((c++ ? os << ',' : os, print_impl(os, args, false)), ...);
            },
            val);
        os << '}';
    }
    else if constexpr (same_as<T, ListNode *>)
    {
        auto cur = val;
        unordered_set<const ListNode *> seen;
        os << '[';
        while (cur)
        {
            if (cur != val)
                os << ',';
            if (!seen.insert(cur).second)
            {
                os << "...";
                break;
            }
            os << cur->val;
            cur = cur->next;
        }
        os << ']';
    }
    else if constexpr (same_as<T, lc::CyclicList>)
        print_impl(os, val.head, false);
    else if constexpr (same_as<T, lc::GraphNode *>)
    {
        auto nodes = lc::reachable(val);
        ranges::stable_sort(nodes, {}, &lc::GraphNode::val);
        vector<vector<int>> neighbors;
        for (auto node : nodes)
        {
            neighbors.emplace_back();
            for (auto neighbor : node->neighbors)
                if (neighbor)
                    neighbors.back().push_back(neighbor->val);
        }
        print_impl(os, neighbors, false);
    }
    else if constexpr (ranges::range<T>)
    {
        os << '[';
        for (auto it = val.begin(); it != val.end(); it++)
        {
            if (it != val.begin())
                os << ',';
            // vector<bool> yields a proxy reference, not bool&. Materialize
            // a real bool so the static dispatch in print_impl matches.
            if constexpr (same_as<typename T::value_type, bool>)
            {
                bool b = *it;
                print_impl(os, b, false);
            }
            else
                print_impl(os, *it, false);
        }
        os << ']';
    }
    else
        static_assert(false, "printing for type not supported");
    if (write_newline)
        os << '\n';
}

#define CONCAT_IMPL(x, y) x##y
#define CONCAT(x, y) CONCAT_IMPL(x, y)
#define NUM_ARGS_IMPL(_1, _2, _3, _4, _5, _6, _7, _8, _9, _10, N, ...) N
#define NUM_ARGS(...) NUM_ARGS_IMPL(__VA_ARGS__, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1)
#define DBG_VAL(x) \
    [&]() {                                                                      \
    auto val = x;                                                              \
    cerr << "[" << #x << " = ";                                                \
    print_impl(cerr, val, false);                                              \
    cerr << "] "; }()
#define DBG_1(x) DBG_VAL(x)
#define DBG_2(x, ...) DBG_VAL(x), DBG_1(__VA_ARGS__)
#define DBG_3(x, ...) DBG_VAL(x), DBG_2(__VA_ARGS__)
#define DBG_4(x, ...) DBG_VAL(x), DBG_3(__VA_ARGS__)
#define DBG_5(x, ...) DBG_VAL(x), DBG_4(__VA_ARGS__)
#define DBG_6(x, ...) DBG_VAL(x), DBG_5(__VA_ARGS__)
#define DBG_7(x, ...) DBG_VAL(x), DBG_6(__VA_ARGS__)
#define DBG_8(x, ...) DBG_VAL(x), DBG_7(__VA_ARGS__)
#define DBG_9(x, ...) DBG_VAL(x), DBG_8(__VA_ARGS__)
#define DBG_10(x, ...) DBG_VAL(x), DBG_9(__VA_ARGS__)

// supports up to 10 arguments debugging at one time
#define dbg(...) CONCAT(DBG_, NUM_ARGS(__VA_ARGS__))(__VA_ARGS__)

template <typename T>
T parse(istream &is)
{
    T ans;
    char ch;
    is >> ws;
    if constexpr (same_as<T, char>)
    {
        if (!(is >> ch) || ch != '"')
            throw runtime_error("Expected '\"' before char");
        if (!(is >> ans))
            throw runtime_error("Failed to parse char");
        if (!(is >> ch) || ch != '"')
            throw runtime_error("Expected '\"' after char");
    }
    else if constexpr (same_as<T, bool>)
    {
        // Read alpha chars only so that a trailing ',' or ']' (e.g. inside
        // `[true,false]`) does not get glued onto the token by `is >> s`.
        string s;
        char c;
        while (is && isalpha(static_cast<unsigned char>(is.peek())))
        {
            is.get(c);
            s += c;
        }
        if (s.empty())
            throw runtime_error("Failed to parse bool");
        if (s != "true" && s != "false")
            throw runtime_error("Expected 'true' or 'false' for bool, got: " + s);
        ans = (s == "true");
    }
    else if constexpr (same_as<T, string>)
    {
        if (!(is >> ch) || ch != '"')
            throw runtime_error("Expected '\"' before string");
        if (!getline(is, ans, '"'))
            throw runtime_error("Failed to parse string or missing closing '\"'");
    }
    else if constexpr (is_arithmetic_v<T>)
    {
        if (!(is >> ans))
            throw runtime_error("Failed to parse numeric value");
    }
    else if constexpr (same_as<T, TreeNode *>)
    {
        // Level-order parse using a queue of "open" parents waiting to have
        // their children filled. A dummy node seeds the queue so the very
        // first token attaches as `dummy->right`, which then becomes the
        // real root (returned via `dummy->right`). The `right` flag tracks
        // which slot of `q.front()` we're filling next: it starts true (we
        // are filling the dummy's right slot, i.e. the root) and then
        // alternates left, right, left, right, ... for every subsequent
        // parent in BFS order. We pop the parent from the queue once its
        // right slot has been processed (whether or not the slot held
        // `null`). A `null` token consumes a slot — toggling `right` and
        // possibly popping — but does not create a node and does not
        // enqueue.
        if (!(is >> ch) || ch != '[')
            throw runtime_error("Expected '[' at start of TreeNode array");
        is >> ws;
        if (is.peek() == ']')
        {
            is >> ch;
            ans = nullptr;
        }
        else
        {
            bool right = true;
            auto dummy = new TreeNode{};
            queue<TreeNode *> q;
            q.push(dummy);

            try
            {
                while (is && is.peek() != ']')
                {
                    is >> ws;
                    string token;
                    char c;
                    while (is && (c = is.peek()) != ',' && c != ']')
                    {
                        token += c;
                        is.get();
                    }
                    if (token.empty())
                        throw runtime_error("Empty token in TreeNode array");

                    if (token != "null")
                    {
                        int val;
                        try
                        {
                            val = stoi(token);
                        }
                        catch (...)
                        {
                            throw runtime_error("Invalid integer in TreeNode array: " +
                                                token);
                        }
                        auto new_node = new TreeNode{val};
                        if (right)
                            q.front()->right = new_node;
                        else
                            q.front()->left = new_node;
                        q.push(new_node);
                    }
                    if (right)
                        q.pop();
                    right = !right;

                    if (is.peek() == ',')
                        is >> ch;
                }
                if (!is || is.peek() != ']')
                    throw runtime_error("Expected ']' at end of TreeNode array");
                is >> ch; // skip ']'
                ans = dummy->right;
                dummy->right = nullptr;
                delete dummy;
            }
            catch (...)
            {
                dummy->right = nullptr;
                delete dummy;
                throw;
            }
        }
    }
    else if constexpr (same_as<T, ListNode *>)
    {
        // The dummy/sentinel lets us append uniformly via `cur->next = ...`
        // without special-casing the empty list: returning `dummy->next`
        // yields `nullptr` for `[]` and the real head otherwise.
        auto dummy = new ListNode{};
        auto cur = dummy;
        if (!(is >> ch) || ch != '[')
            throw runtime_error("Expected '[' at start of ListNode array");
        is >> ws;
        if (is.peek() != ']')
        {
            try
            {
                while (true)
                {
                    cur->next = new ListNode{parse<int>(is)};
                    cur = cur->next;
                    is >> ws;
                    if (is.peek() == ']')
                        break;
                    if (!(is >> ch) || ch != ',')
                        throw runtime_error("Expected ',' between ListNode elements");
                }
            }
            catch (...)
            {
                dummy->next = nullptr;
                delete dummy;
                throw;
            }
        }
        if (!(is >> ch) || ch != ']')
            throw runtime_error("Expected ']' at end of ListNode array");
        ans = dummy->next;
        dummy->next = nullptr;
        delete dummy;
    }
    else if constexpr (same_as<T, lc::CyclicList>)
    {
        ans.head = parse<ListNode *>(is);
        int position = parse<int>(is);
        ListNode *target = nullptr;
        ListNode *last = nullptr;
        int index = 0;
        for (auto cur = ans.head; cur; cur = cur->next, index++)
        {
            if (index == position)
                target = cur;
            last = cur;
        }
        if (position != -1 && !target)
            throw runtime_error("Cycle position out of range: " + to_string(position));
        if (last)
            last->next = target;
    }
    else if constexpr (same_as<T, lc::GraphNode *>)
    {
        auto neighbors = parse<vector<vector<int>>>(is);
        vector<lc::GraphNode *> nodes;
        for (size_t i = 0; i < neighbors.size(); i++)
            nodes.push_back(new lc::GraphNode(static_cast<int>(i) + 1));
        for (size_t i = 0; i < neighbors.size(); i++)
            for (int val : neighbors[i])
            {
                if (val < 1 || val > static_cast<int>(nodes.size()))
                    throw runtime_error("Neighbor out of range: " + to_string(val));
                nodes[i]->neighbors.push_back(nodes[val - 1]);
            }
        ans = nodes.empty() ? nullptr : nodes[0];
    }
    else if constexpr (ranges::range<T>)
    {
        if (!(is >> ch) || ch != '[')
            throw runtime_error("Expected '[' at start of array");
        is >> ws;
        if (is.peek() != ']')
        {
            while (true)
            {
                if (!is || is.peek() == EOF)
                    throw runtime_error("Unexpected EOF in array");
                ans.emplace_back(parse<typename T::value_type>(is));
                is >> ws;
                if (!is)
                    throw runtime_error("Stream error while parsing array");
                if (is.peek() == ']')
                    break;
                if (!(is >> ch) || ch != ',')
                    throw runtime_error("Expected ',' between array elements");
            }
        }
        if (!(is >> ch) || ch != ']')
            throw runtime_error("Expected ']' at end of array");
    }
    else if constexpr (tuple_like<T>)
    {
        char ch;
        if (!(is >> ch) || ch != '{')
            throw runtime_error("Expected '{' at start of tuple");
        ans = [&]<size_t... Idx>(index_sequence<Idx...>)
        {
            T result;
            ((Idx > 0 ? (void)(is >> ws, is >> ch) : (void)0,
              get<Idx>(result) = parse<tuple_element_t<Idx, T>>(is)),
             ...);
            return result;
        }(make_index_sequence<tuple_size_v<T>>{});
        if (!(is >> ch) || ch != '}')
            throw runtime_error("Expected '}' at end of tuple");
    }
    else
        static_assert(false, "parsing for type not supported");
    return ans;
}

namespace lc
{
// Parses and executes test cases until the input ends. A case is parsed completely before it runs,
// so that an input error is not confused with an exception thrown by the solution.
template <typename Parse, typename Execute>
void for_each_case(int argc, char **argv, Parse parse_case, Execute execute)
{
    ifstream file_stream;
    if (argc > 1)
    {
        file_stream.open(argv[1]);
        if (!file_stream)
        {
            cerr << "Error: could not open input file: " << argv[1] << endl;
            return;
        }
    }
    istream &is = file_stream.is_open() ? file_stream : cin;

    int test_num = 0;
    while (is >> ws && !is.eof())
    {
        test_num++;
        optional<decltype(parse_case(is))> test_case;
        try
        {
            test_case.emplace(parse_case(is));
        }
        catch (const exception &e)
        {
            cerr << "Error (test " << test_num << "): " << e.what() << endl;
            return;
        }
        if (test_num > 1)
            cout << "---\n";
        execute(*test_case);
    }
}

template <typename... Inputs>
tuple<Inputs...> parse_inputs(istream &is)
{
    // Braced initialization evaluates left to right, unlike function arguments.
    return tuple<Inputs...>{parse<Inputs>(is)...};
}

inline void expect(istream &is, char expected)
{
    char ch;
    if (!(is >> ws >> ch) || ch != expected)
        throw runtime_error(string("Expected '") + expected + "'");
}

// Parses `[a,b]` into values of different types.
template <typename... Args>
tuple<decay_t<Args>...> parse_arguments(istream &is)
{
    tuple<decay_t<Args>...> args;
    expect(is, '[');
    [&]<size_t... Idx>(index_sequence<Idx...>)
    {
        (((Idx > 0 ? expect(is, ',') : void()),
          get<Idx>(args) = parse<decay_t<Args>>(is)),
         ...);
    }(index_sequence_for<Args...>{});
    expect(is, ']');
    return args;
}

template <typename Solution, typename R, typename... Ts, typename... Inputs>
void run_inputs(R (Solution::*fn)(Ts...), tuple<Inputs...> &inputs)
{
    Solution solution;
    auto call = [&](auto &...args) -> R { return (solution.*fn)(args...); };

    if constexpr (same_as<R, void>)
    {
        apply(call, inputs);
        [&]<size_t... Idx>(index_sequence<Idx...>)
        {
            ((cout << (sizeof...(Inputs) > 1 ? "#" + to_string(Idx + 1) + ": " : ""),
              print_impl(cout, get<Idx>(inputs), true)),
             ...);
        }(index_sequence_for<Inputs...>{});
    }
    else if constexpr (same_as<R, GraphNode *>)
    {
        // Printing alone cannot tell a copy of a graph from the graph itself.
        unordered_set<GraphNode *> originals;
        auto collect = [&](auto &input)
        {
            if constexpr (same_as<decay_t<decltype(input)>, GraphNode *>)
                for (GraphNode *node : reachable(input))
                    originals.insert(node);
        };
        apply([&](auto &...input) { (collect(input), ...); }, inputs);
        auto result = apply(call, inputs);
        if (ranges::any_of(reachable(result), [&](auto node) { return originals.contains(node); }))
            cout << "\"the returned graph shares nodes with the input\"\n";
        else
            print_impl(cout, result, true);
    }
    else
    {
        auto result = apply(call, inputs);
        print_impl(cout, result, true);
    }
}

// Describes a class that LeetCode tests through a list of calls. `Signature` has the form of the
// constructor, for example `MinStack()` or `NumArray(vector<int> &)`.
template <typename Signature>
class Design;

template <typename Class, typename... CtorArgs>
class Design<Class(CtorArgs...)>
{
public:
    struct TestCase
    {
        tuple<decay_t<CtorArgs>...> ctor_args;
        vector<function<void(Class &)>> calls;
    };

    template <typename R, typename... Args>
    Design &method(const string &name, R (Class::*fn)(Args...))
    {
        methods[name] = [fn](istream &is) -> function<void(Class &)>
        {
            return [fn, args = parse_arguments<Args...>(is)](Class &object) mutable
            {
                auto call = [&](auto &...arg) -> R { return (object.*fn)(arg...); };
                if constexpr (same_as<R, void>)
                {
                    apply(call, args);
                    cout << "null";
                }
                else
                {
                    auto result = apply(call, args);
                    print_impl(cout, result, false);
                }
            };
        };
        return *this;
    }

    TestCase parse_case(istream &is) const
    {
        auto names = parse<vector<string>>(is);
        if (names.empty())
            throw runtime_error("Expected the constructor as the first call");
        expect(is, '[');
        TestCase test_case{parse_arguments<CtorArgs...>(is), {}};
        for (size_t i = 1; i < names.size(); i++)
        {
            auto found = methods.find(names[i]);
            if (found == methods.end())
                throw runtime_error("Unknown method: " + names[i]);
            expect(is, ',');
            test_case.calls.push_back(found->second(is));
        }
        expect(is, ']');
        return test_case;
    }

    void execute(TestCase &test_case) const
    {
        auto object = apply([](auto &...args) { return make_unique<Class>(args...); },
                            test_case.ctor_args);
        cout << "[null";
        for (auto &call : test_case.calls)
        {
            cout << ',';
            call(*object);
        }
        cout << "]\n";
    }

private:
    unordered_map<string, function<function<void(Class &)>(istream &)>> methods;
};
} // namespace lc

// Calls the solution for every test case and prints what it returns, or its arguments if it
// returns nothing.
template <typename Solution, typename R, typename... Ts>
void run(R (Solution::*fn)(Ts...), int argc = 0, char **argv = nullptr)
{
    if constexpr (sizeof...(Ts) == 0)
    {
        Solution s;
        if constexpr (same_as<R, void>)
            (s.*fn)();
        else
            print_impl(cout, (s.*fn)(), true);
    }
    else
        lc::for_each_case(argc, argv, lc::parse_inputs<decay_t<Ts>...>,
                          [&](auto &inputs) { lc::run_inputs(fn, inputs); });
}

// Like `run`, for inputs that the parameter types do not describe. Each input type must convert to
// the parameter: `run_as<lc::CyclicList>(&Solution::hasCycle)`.
template <typename... Inputs, typename Solution, typename R, typename... Ts>
void run_as(R (Solution::*fn)(Ts...), int argc = 0, char **argv = nullptr)
{
    static_assert(sizeof...(Inputs) == sizeof...(Ts), "run_as needs one input type per parameter");
    lc::for_each_case(argc, argv, lc::parse_inputs<Inputs...>,
                      [&](auto &inputs) { lc::run_inputs(fn, inputs); });
}

// For methods that edit their first argument and return its new length: prints the elements up to
// that length, because LeetCode ignores the rest.
template <typename Solution, typename T, typename... Ts>
void run_in_place(int (Solution::*fn)(vector<T> &, Ts...), int argc = 0, char **argv = nullptr)
{
    lc::for_each_case(
        argc, argv, lc::parse_inputs<vector<T>, decay_t<Ts>...>,
        [&](auto &inputs)
        {
            Solution solution;
            int length = apply([&](auto &...args) { return (solution.*fn)(args...); }, inputs);
            vector<T> &values = get<0>(inputs);
            if (length < 0 || length > static_cast<int>(values.size()))
                cout << "\"returned length out of range: " << length << "\"\n";
            else
                print_impl(cout, vector<T>(values.begin(), values.begin() + length), true);
        });
}

// For classes that LeetCode tests through a list of calls. Input:
// `["NumArray","sumRange"] [[[1,2,3]],[0,2]]`. Output: `[null,6]`.
template <typename Signature>
void run_design(const lc::Design<Signature> &design, int argc = 0, char **argv = nullptr)
{
    lc::for_each_case(
        argc, argv, [&](istream &is) { return design.parse_case(is); },
        [&](auto &test_case) { design.execute(test_case); });
}
