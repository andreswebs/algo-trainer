cmake_minimum_required(VERSION 3.20)
project(palindrome-number LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(palindrome-number solution.cpp)
target_compile_definitions(palindrome-number PRIVATE LC_LOCAL)
target_compile_options(palindrome-number PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(palindrome-number PRIVATE
    -fsanitize=address,undefined
)
