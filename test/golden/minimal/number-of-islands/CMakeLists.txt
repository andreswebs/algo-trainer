cmake_minimum_required(VERSION 3.20)
project(number-of-islands LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(number-of-islands solution.cpp)
target_compile_definitions(number-of-islands PRIVATE LC_LOCAL)
target_compile_options(number-of-islands PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(number-of-islands PRIVATE
    -fsanitize=address,undefined
)
