cmake_minimum_required(VERSION 3.20)
project(permutations LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(permutations solution.cpp)
target_compile_definitions(permutations PRIVATE LC_LOCAL)
target_compile_options(permutations PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(permutations PRIVATE
    -fsanitize=address,undefined
)
