cmake_minimum_required(VERSION 3.20)
project(valid-parentheses LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(valid-parentheses solution.cpp)
target_compile_definitions(valid-parentheses PRIVATE LC_LOCAL)
target_compile_options(valid-parentheses PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(valid-parentheses PRIVATE
    -fsanitize=address,undefined
)
