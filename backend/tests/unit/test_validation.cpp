#include <iostream>
#include <string>

// Простая проверка даты
bool IsValidDate(const std::string& s) {
    return s.length() >= 10 && s[4] == '-' && s[7] == '-';
}

// Проверка длины UTF-8 строки (кириллица = 2 байта на символ)
size_t Utf8Length(const std::string& s) {
    size_t n = 0;
    for (unsigned char c : s) {
        if ((c & 0xC0) != 0x80) ++n;
    }
    return n;
}

int main() {
    // ТЕСТ 1: Проверка даты
    if (IsValidDate("2026-12-31")) {
        std::cout << "Unit Test 1 PASSED: Дата корректна\n";
    } else {
        std::cout << "Unit Test 1 FAILED\n";
        return 1;
    }

    // ТЕСТ 2: Проверка кириллицы (6 букв "привет" = 6 символов, но 12 байт)
    if (Utf8Length("привет") == 6) {
        std::cout << "Unit Test 2 PASSED: Кириллица считается правильно\n";
    } else {
        std::cout << "Unit Test 2 FAILED\n";
        return 1;
    }

    return 0;
}