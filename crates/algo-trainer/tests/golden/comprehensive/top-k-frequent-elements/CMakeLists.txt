cmake_minimum_required(VERSION 3.20)
project(top-k-frequent-elements LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(top-k-frequent-elements solution.cpp)
target_compile_definitions(top-k-frequent-elements PRIVATE LC_LOCAL)
target_compile_options(top-k-frequent-elements PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(top-k-frequent-elements PRIVATE
    -fsanitize=address,undefined
)
