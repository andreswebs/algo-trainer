cmake_minimum_required(VERSION 3.20)
project(longest-word-in-dictionary LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(longest-word-in-dictionary solution.cpp)
target_compile_definitions(longest-word-in-dictionary PRIVATE LC_LOCAL)
target_compile_options(longest-word-in-dictionary PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(longest-word-in-dictionary PRIVATE
    -fsanitize=address,undefined
)
