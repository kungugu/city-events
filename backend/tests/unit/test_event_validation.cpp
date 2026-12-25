// Из backend: g++ -std=c++23 tests/unit/test_event_validation.cpp -ldrogon -ltrantor -ljsoncpp -pthread -o unit
// Функции находятся в анонимном пространстве имён. Подключаем реализацию
// в этот отдельный тестовый файл. Не линкуйте EventController.cpp повторно.
#include "../../src/controllers/EventController.cpp"
#include <iostream>
#include <set>
#include <stdexcept>

namespace {
int total = 0, failed = 0;

template<class F>
void test(const std::string& name, F run) {
    ++total;
    try {
        if (!run()) throw std::runtime_error("unexpected result");
    } catch (const std::exception& e) {
        ++failed;
        std::cerr << "FAIL " << name << ": " << e.what() << '\n';
    }
}

Json::Value valid() {
    Json::Value j;
    j["title"] = "Джаз";
    j["place"] = "Зал 2";
    j["category_id"] = 7;
    j["starts_at"] = "2028-02-29T18:30:00+03:00";
    return j;
}

using Fields = std::set<std::string>;

void checkInput(std::string name, Json::Value j, Fields expected = {}) {
    test(name, [&] {
        EventInput out;
        std::vector<FieldError> errors;
        bool ok = ParseEvent(j, out, errors);
        Fields actual;
        for (const auto& error : errors) {
            if (error.message.empty() || !actual.insert(error.field).second) return false;
        }
        if (ok != expected.empty() || actual != expected) return false;
        if (!ok) return true;
        return out.title == j["title"].asString() && out.place == j["place"].asString()
            && out.category_id == j["category_id"].asInt()
            && out.starts_at == j["starts_at"].asString()
            && out.description == (j["description"].isNull() ? "" : j["description"].asString());
    });
}
}

int main() {
    for (auto date : {"2026-01-01", "2026-12-31", "2024-02-29", "2000-02-29",
                      "2026-04-30", "2026-02-28 18:00", "2026-03-01T10:00:00Z"})
        test(std::string("accept ") + date, [&] { return IsValidDate(date); });
    for (auto date : {"", "2026-1-01", "2026/01/01", "202a-01-01", "2026-00-01",
                      "2026-13-01", "2026-01-00", "2026-01-32", "2026-04-31",
                      "2026-02-29", "1900-02-29", "2100-02-29", "2024-02-30",
                      "2026-01-01X12:00"})
        test(std::string("reject date [") + date + "]", [&] { return !IsValidDate(date); });

    test("empty UTF-8", [] { return Utf8Length("") == 0; });
    test("mixed UTF-8", [] { return Utf8Length("AЯ界🎵") == 4; });
    test("blank", [] { return IsBlank(" \t\r\n"); });
    test("nonblank", [] { return !IsBlank("\tЯ "); });

    checkInput("minimal", valid());
    auto j = valid();
    j["description"] = Json::nullValue;
    checkInput("nullable description", j);
    j["description"] = "Вход свободный";
    checkInput("full", j);
    j["description"] = false;
    checkInput("boolean description", j, {"description"});

    Fields required{"title", "place", "starts_at", "category_id"};
    checkInput("all missing", Json::Value(Json::objectValue), required);
    for (const auto& field : required) {
        j = valid();
        j.removeMember(field);
        checkInput("missing " + field, j, {field});
        j[field] = Json::nullValue;
        checkInput("null " + field, j, {field});
        j[field] = Json::arrayValue;
        checkInput("array " + field, j, {field});
        j[field] = "";
        checkInput("empty " + field, j, {field});
    }
    for (std::string field : {"title", "place", "description"}) {
        const int limit = field == "description" ? 2000 : 200;
        std::string text;
        for (int i = 0; i < limit; ++i) text += "Я";
        j = valid();
        j[field] = text;
        checkInput("limit " + field, j);
        j[field] = text + "🎵";
        checkInput("over limit " + field, j, {field});
    }
    j = valid();
    j["category_id"] = 1.5;
    checkInput("fractional category", j, {"category_id"});
    j["category_id"] = "7";
    j["title"] = "  ";
    j["place"] = "\t\n";
    j["starts_at"] = "2026-11-31";
    j["description"] = 42;
    checkInput("all invalid", j, {"title", "place", "starts_at", "category_id", "description"});
    std::cout << "Unit: " << total - failed << "/" << total << " passed\n";
    return failed ? 1 : 0;
}
