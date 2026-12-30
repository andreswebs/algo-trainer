cmake_minimum_required(VERSION 3.20)
project(implement-trie-prefix-tree LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(implement-trie-prefix-tree solution.cpp)
target_compile_definitions(implement-trie-prefix-tree PRIVATE LC_LOCAL)
target_compile_options(implement-trie-prefix-tree PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(implement-trie-prefix-tree PRIVATE
    -fsanitize=address,undefined
)
