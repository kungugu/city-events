#include "EventController.h"

#include <drogon/drogon.h>
#include <jsoncpp/json/json.h>

#include <string>

namespace {

using Callback = std::function<void(const drogon::HttpResponsePtr&)>;

const char* kSelectEvent =
    "SELECT e.id, e.title, e.description, e.place, e.category_id, "
    "c.name AS category, e.starts_at, e.created_at "
    "FROM events e LEFT JOIN categories c ON c.id = e.category_id ";

void SendError(const Callback& cb, drogon::HttpStatusCode code,
               const std::string& message) {
    Json::Value j;
    j["error"] = message;
    auto resp = drogon::HttpResponse::newHttpJsonResponse(j);
    resp->setStatusCode(code);
    cb(resp);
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
        "AND (NULLIF($2,'') IS NULL OR e.starts_at >= NULLIF($2,'')::timestamptz) "
        "AND (NULLIF($3,'') IS NULL OR e.starts_at <= NULLIF($3,'')::timestamptz) "
        "AND ($4 <> 'true' OR e.starts_at >= now()) "
        "ORDER BY e.starts_at " + order;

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
            SendError(callback, drogon::k500InternalServerError, ex.base().what());
        },
        category, from, to, upcoming);
}

// POST /api/events
void EventController::PostEvent(
        const drogon::HttpRequestPtr& req,
        std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
    auto json = req->getJsonObject();
    if (!json || !json->isMember("title") || !json->isMember("starts_at")) {
        SendError(callback, drogon::k400BadRequest,
                  "title and starts_at are required");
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
            SendError(callback, drogon::k500InternalServerError, ex.base().what());
        },
        (*json)["title"].asString(),
        json->get("description", "").asString(),
        json->get("place", "").asString(),
        json->get("category_id", 1).asInt(),
        (*json)["starts_at"].asString());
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
            SendError(callback, drogon::k500InternalServerError, ex.base().what());
        },
        event_id);
}

// PUT /api/events/{id}  (полная замена полей)
void EventController::EditEventById(
        const drogon::HttpRequestPtr& req,
        std::function<void(const drogon::HttpResponsePtr&)>&& callback,
        int event_id) {
    auto json = req->getJsonObject();
    if (!json || !json->isMember("title") || !json->isMember("starts_at")) {
        SendError(callback, drogon::k400BadRequest,
                  "title and starts_at are required");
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
            SendError(callback, drogon::k500InternalServerError, ex.base().what());
        },
        (*json)["title"].asString(),
        json->get("description", "").asString(),
        json->get("place", "").asString(),
        json->get("category_id", 1).asInt(),
        (*json)["starts_at"].asString(),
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
            SendError(callback, drogon::k500InternalServerError, ex.base().what());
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
            SendError(callback, drogon::k500InternalServerError, ex.base().what());
        });
}