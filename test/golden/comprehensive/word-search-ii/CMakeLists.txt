cmake_minimum_required(VERSION 3.20)
project(word-search-ii LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(word-search-ii solution.cpp)
target_compile_definitions(word-search-ii PRIVATE LC_LOCAL)
target_compile_options(word-search-ii PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(word-search-ii PRIVATE
    -fsanitize=address,undefined
)
