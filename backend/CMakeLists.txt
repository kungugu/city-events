
cmake_minimum_required(VERSION 3.24)

project(CityEventsBackend LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(Drogon CONFIG REQUIRED)

add_executable(backend
    src/main.cpp
    src/controllers/EventController.cpp
)

target_link_libraries(backend PRIVATE Drogon::Drogon)

enable_testing()

add_executable(unit_tests
    tests/unit/test_event_validation.cpp
)

target_link_libraries(unit_tests PRIVATE Drogon::Drogon)

add_test(NAME UnitTests COMMAND unit_tests)
