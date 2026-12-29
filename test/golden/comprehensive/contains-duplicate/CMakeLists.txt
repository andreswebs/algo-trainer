cmake_minimum_required(VERSION 3.20)
project(contains-duplicate LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(contains-duplicate solution.cpp)
target_compile_definitions(contains-duplicate PRIVATE LC_LOCAL)
target_compile_options(contains-duplicate PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(contains-duplicate PRIVATE
    -fsanitize=address,undefined
)
