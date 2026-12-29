cmake_minimum_required(VERSION 3.20)
project(course-schedule LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_RUNTIME_OUTPUT_DIRECTORY ${CMAKE_SOURCE_DIR}/bin)

add_executable(course-schedule solution.cpp)
target_compile_definitions(course-schedule PRIVATE LC_LOCAL)
target_compile_options(course-schedule PRIVATE
    -g
    -fsanitize=address,undefined
    -fno-omit-frame-pointer
    -Wall
    -Wextra
)
target_link_options(course-schedule PRIVATE
    -fsanitize=address,undefined
)
