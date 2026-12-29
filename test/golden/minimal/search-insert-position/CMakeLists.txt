cmake_minimum_required(VERSION 3.20)
project(search-insert-position LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(search-insert-position solution.cpp)
target_compile_definitions(search-insert-position PRIVATE LC_LOCAL)
target_compile_options(search-insert-position PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(search-insert-position PRIVATE
    -fsanitize=address,undefined
)
