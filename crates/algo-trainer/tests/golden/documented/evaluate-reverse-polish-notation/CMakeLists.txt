cmake_minimum_required(VERSION 3.20)
project(evaluate-reverse-polish-notation LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(evaluate-reverse-polish-notation solution.cpp)
target_compile_definitions(evaluate-reverse-polish-notation PRIVATE LC_LOCAL)
target_compile_options(evaluate-reverse-polish-notation PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(evaluate-reverse-polish-notation PRIVATE
    -fsanitize=address,undefined
)
