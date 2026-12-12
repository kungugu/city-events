#include "EventController.h"

#include <drogon/drogon.h>
#include <jsoncpp/json/json.h>

#include <functional>
#include <string>
#include <vector>

namespace {

using Callback = std::function<void(const drogon::HttpResponsePtr&)>;

const char* kSelectEvent =
    "SELECT e.id, e.title, e.description, e.place, e.category_id, "
    "c.name AS category, e.starts_at, e.created_at "
    "FROM events e LEFT JOIN categories c ON c.id = e.category_id ";

struct FieldError {
    std::string field;
    std::string message;
};

struct EventInput {
    std::string title, description, place, starts_at;
    int category_id = 0;
};

void SendError(const Callback& cb, drogon::HttpStatusCode code,
               const std::string& message) {
    Json::Value j;
    j["error"] = message;
    auto resp = drogon::HttpResponse::newHttpJsonResponse(j);
    resp->setStatusCode(code);
    cb(resp);
}

void SendValidationError(const Callback& cb,
                         const std::vector<FieldError>& errors) {
    Json::Value j;
    j["code"] = "validation_error";
    j["errors"] = Json::Value(Json::arrayValue);
    for (const auto& e : errors) {
        Json::Value item;
        item["field"] = e.field;
        item["message"] = e.message;
        j["errors"].append(item);
    }
    auto resp = drogon::HttpResponse::newHttpJsonResponse(j);
    resp->setStatusCode(drogon::k400BadRequest);
    cb(resp);
}

// Ошибки Postgres: проблемы ввода -> 400, остальное -> 500 без подробностей наружу
void HandleDbError(const Callback& cb,
                   const drogon::orm::DrogonDbException& ex) {
    if (auto* sql = dynamic_cast<const drogon::orm::SqlError*>(&ex.base())) {
        std::string state = sql->sqlState();
        if (state == "23503") {
            SendValidationError(
                cb, std::vector<FieldError>{{"category_id", "категории не существует"}});
            return;
        }
        if (state.rfind("22", 0) == 0) {
            SendValidationError(
                cb, std::vector<FieldError>{{"request", "некорректное значение параметра"}});
            return;
        }
    }
    LOG_ERROR << ex.base().what();
    SendError(cb, drogon::k500InternalServerError, "internal error");
}

// Длина в символах, а не в байтах (кириллица в UTF-8 занимает 2 байта)
size_t Utf8Length(const std::string& s) {
    size_t n = 0;
    for (unsigned char c : s) {
        if ((c & 0xC0) != 0x80) ++n;
    }
    return n;
}

bool IsBlank(const std::string& s) {
    return s.find_first_not_of(" \t\r\n") == std::string::npos;
}

// Проверяет, что строка начинается с существующей даты YYYY-MM-DD
// (время после неё, если есть, проверит БД)
bool IsValidDate(const std::string& s) {
    if (s.size() < 10) return false;
    for (int i = 0; i < 10; ++i) {
        if (i == 4 || i == 7) {
            if (s[i] != '-') return false;
        } else if (s[i] < '0' || s[i] > '9') {
            return false;
        }
    }
    if (s.size() > 10 && s[10] != 'T' && s[10] != ' ') return false;
    int y = std::stoi(s.substr(0, 4));
    int m = std::stoi(s.substr(5, 2));
    int d = std::stoi(s.substr(8, 2));
    if (m < 1 || m > 12 || d < 1) return false;
    static const int days[] = {31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    bool leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    return d <= days[m - 1] + (m == 2 && leap ? 1 : 0);
}

bool ParseEvent(const Json::Value& j, EventInput& out,
                std::vector<FieldError>& errors) {
    auto requireString = [&](const char* name, size_t max, std::string& dst) {
        if (!j.isMember(name) || !j[name].isString() ||
            IsBlank(j[name].asString())) {
            errors.push_back({name, "обязательное поле"});
            return;
        }
        dst = j[name].asString();
        if (Utf8Length(dst) > max) {
            errors.push_back(
                {name, "не более " + std::to_string(max) + " символов"});
        }
    };
    requireString("title", 200, out.title);
    requireString("place", 200, out.place);

    if (j.isMember("description") && !j["description"].isNull()) {
        if (!j["description"].isString()) {
            errors.push_back({"description", "должно быть строкой"});
        } else {
            out.description = j["description"].asString();
            if (Utf8Length(out.description) > 2000) {
                errors.push_back({"description", "не более 2000 символов"});
            }
        }
    }

    if (!j.isMember("starts_at") || !j["starts_at"].isString()) {
        errors.push_back({"starts_at", "обязательное поле"});
    } else {
        out.starts_at = j["starts_at"].asString();
        if (!IsValidDate(out.starts_at)) {
            errors.push_back(
                {"starts_at", "некорректная дата (ожидается ГГГГ-ММ-ДД)"});
        }
    }

    if (!j.isMember("category_id") || !j["category_id"].isInt()) {
        errors.push_back(
            {"category_id", "обязательное поле (целое число)"});
    } else {
        out.category_id = j["category_id"].asInt();
    }
    return errors.empty();
}

Json::Value RowToJson(const drogon::orm::Row& row) {
    Json::Value e;
    e["id"] = row["id"].as<int>();
    e["title"] = row["title"].as<std::string>();
    e["description"] = row["description"].as<std::string>();
    e["place"] = row["place"].as<std::string>();
    e["category"] = row["category"].as<std::string>();
    e["starts_at"] = row["starts_at"].as<std::string>();
    e["created_at"] = row["created_at"].as<std::string>();
    if (!row["category_id"].isNull()) {
        e["category_id"] = row["category_id"].as<int>();
    }
    return e;
}

}  // namespace

// GET /api/events?category=&from=&to=&upcoming=true&sort=asc|desc
void EventController::GetEvents(
        const drogon::HttpRequestPtr& req,
        std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
    std::string category = req->getParameter("category");
    std::string from = req->getParameter("from");
    std::string to = req->getParameter("to");
    std::string upcoming = req->getParameter("upcoming");
    std::string order = req->getParameter("sort") == "desc" ? "DESC" : "ASC";

    std::string sql = std::string(kSelectEvent) +
        "WHERE (NULLIF($1,'') IS NULL OR e.category_id = NULLIF($1,'')::int) "
        "AND (NULLIF($2,'') IS NULL OR "
        "     (e.starts_at AT TIME ZONE 'Europe/Moscow')::date >= NULLIF($2,'')::date) "
        "AND (NULLIF($3,'') IS NULL OR "
        "     (e.starts_at AT TIME ZONE 'Europe/Moscow')::date <= NULLIF($3,'')::date) "
        "AND ($4 <> 'true' OR "
        "     (e.starts_at AT TIME ZONE 'Europe/Moscow')::date >= "
        "     (now() AT TIME ZONE 'Europe/Moscow')::date) "
        "ORDER BY e.starts_at " + order + ", e.id";

    drogon::app().getDbClient()->execSqlAsync(
        sql,
        [callback](const drogon::orm::Result& rows) {
            Json::Value events(Json::arrayValue);
            for (const auto& row : rows) {
                events.append(RowToJson(row));
            }
            Json::Value response;
            response["events"] = events;
            callback(drogon::HttpResponse::newHttpJsonResponse(response));
        },
        [callback](const drogon::orm::DrogonDbException& ex) {
            HandleDbError(callback, ex);
        },
        category, from, to, upcoming);
}

// POST /api/events
void EventController::PostEvent(
        const drogon::HttpRequestPtr& req,
        std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
    auto json = req->getJsonObject();
    if (!json || !json->isObject()) {
        SendValidationError(
            callback, std::vector<FieldError>{{"body", "ожидается JSON-объект"}});
        return;
    }
    EventInput in;
    std::vector<FieldError> errors;
    if (!ParseEvent(*json, in, errors)) {
        SendValidationError(callback, errors);
        return;
    }

    drogon::app().getDbClient()->execSqlAsync(
        "INSERT INTO events (title, description, place, category_id, starts_at) "
        "VALUES ($1, $2, $3, $4, $5::timestamptz) RETURNING id",
        [callback](const drogon::orm::Result& rows) {
            Json::Value out;
            out["id"] = rows[0]["id"].as<int>();
            auto resp = drogon::HttpResponse::newHttpJsonResponse(out);
            resp->setStatusCode(drogon::k201Created);
            callback(resp);
        },
        [callback](const drogon::orm::DrogonDbException& ex) {
            HandleDbError(callback, ex);
        },
        in.title,
        in.description,
        in.place,
        in.category_id,
        in.starts_at);
}

// GET /api/events/{id}
void EventController::GetEventById(
        const drogon::HttpRequestPtr& req,
        std::function<void(const drogon::HttpResponsePtr&)>&& callback,
        int event_id) {
    drogon::app().getDbClient()->execSqlAsync(
        std::string(kSelectEvent) + "WHERE e.id = $1",
        [callback](const drogon::orm::Result& rows) {
            if (rows.empty()) {
                SendError(callback, drogon::k404NotFound, "event not found");
                return;
            }
            callback(drogon::HttpResponse::newHttpJsonResponse(RowToJson(rows[0])));
        },
        [callback](const drogon::orm::DrogonDbException& ex) {
            HandleDbError(callback, ex);
        },
        event_id);
}

// PUT /api/events/{id}  (полная замена полей)
void EventController::EditEventById(
        const drogon::HttpRequestPtr& req,
        std::function<void(const drogon::HttpResponsePtr&)>&& callback,
        int event_id) {
    auto json = req->getJsonObject();
    if (!json || !json->isObject()) {
        SendValidationError(
            callback, std::vector<FieldError>{{"body", "ожидается JSON-объект"}});
        return;
    }
    EventInput in;
    std::vector<FieldError> errors;
    if (!ParseEvent(*json, in, errors)) {
        SendValidationError(callback, errors);
        return;
    }

    drogon::app().getDbClient()->execSqlAsync(
        "UPDATE events SET title = $1, description = $2, place = $3, "
        "category_id = $4, starts_at = $5::timestamptz "
        "WHERE id = $6 RETURNING id",
        [callback](const drogon::orm::Result& rows) {
            if (rows.empty()) {
                SendError(callback, drogon::k404NotFound, "event not found");
                return;
            }
            Json::Value out;
            out["id"] = rows[0]["id"].as<int>();
            callback(drogon::HttpResponse::newHttpJsonResponse(out));
        },
        [callback](const drogon::orm::DrogonDbException& ex) {
            HandleDbError(callback, ex);
        },
        in.title,
        in.description,
        in.place,
        in.category_id,
        in.starts_at,
        event_id);
}

// DELETE /api/events/{id}
void EventController::RemoveEventById(
        const drogon::HttpRequestPtr& req,
        std::function<void(const drogon::HttpResponsePtr&)>&& callback,
        int event_id) {
    drogon::app().getDbClient()->execSqlAsync(
        "DELETE FROM events WHERE id = $1 RETURNING id",
        [callback](const drogon::orm::Result& rows) {
            if (rows.empty()) {
                SendError(callback, drogon::k404NotFound, "event not found");
                return;
            }
            auto resp = drogon::HttpResponse::newHttpResponse();
            resp->setStatusCode(drogon::k204NoContent);
            callback(resp);
        },
        [callback](const drogon::orm::DrogonDbException& ex) {
            HandleDbError(callback, ex);
        },
        event_id);
}

// GET /api/categories
void EventController::GetCategories(
        const drogon::HttpRequestPtr& req,
        std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
    drogon::app().getDbClient()->execSqlAsync(
        "SELECT id, name FROM categories ORDER BY name",
        [callback](const drogon::orm::Result& rows) {
            Json::Value list(Json::arrayValue);
            for (const auto& row : rows) {
                Json::Value c;
                c["id"] = row["id"].as<int>();
                c["name"] = row["name"].as<std::string>();
                list.append(c);
            }
            Json::Value response;
            response["categories"] = list;
            callback(drogon::HttpResponse::newHttpJsonResponse(response));
        },
        [callback](const drogon::orm::DrogonDbException& ex) {
            HandleDbError(callback, ex);
        });
}