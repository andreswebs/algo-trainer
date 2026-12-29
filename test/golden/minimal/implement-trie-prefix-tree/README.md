# Implement Trie (Prefix Tree)

A trie, or prefix tree, stores strings so that words with a common beginning share the same path. It is used for autocomplete and spell checking, for example.

Implement `Trie`:

- `Trie()` creates an empty trie.
- `insert(word)` adds `word`.
- `search(word)` returns `true` if `word` was inserted before.
- `startsWith(prefix)` returns `true` if a word that was inserted before starts with `prefix`.

## Examples

Example 1:
Input: operations = ["Trie","insert","search","search","startsWith","insert","search"], arguments = [[],["apple"],["apple"],["app"],["app"],["app"],["app"]]
Output: [null,null,true,false,true,null,true]

## Constraints

- 1 <= word.length, prefix.length <= 2000
- word and prefix consist only of lowercase English letters.
- At most 3 * 10^4 calls in total will be made to insert, search, and startsWith.
