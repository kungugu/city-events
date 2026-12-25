"""Из backend: python tests/e2e/test_events_api.py
Нужен запущенный backend с отдельной тестовой БД из db/schema.sql.
"""

import unittest
from datetime import datetime

import requests


class EventsApiTests(unittest.TestCase):
    base_url = "http://127.0.0.1:8080/api"

    def setUp(self):
        self.created = set()
        self.session = requests.Session()
        self.addCleanup(self.session.close)
        self.categories = self.request("GET", "/categories")["categories"]
        self.assertIsInstance(self.categories, list)
        self.assertGreaterEqual(len(self.categories), 2, "Нужны две категории")
        self.a, self.b = (c["id"] for c in self.categories[:2])

    def request(self, method, path, status=200, **kwargs):
        response = self.session.request(
            method, self.base_url + path, timeout=5, allow_redirects=False, **kwargs
        )
        # Регистрируем очистку даже при неожиданном успехе отрицательного теста.
        if method == "POST" and response.status_code == 201:
            event_id = response.json()["id"]
            self.assertIs(type(event_id), int)
            self.created.add(event_id)
            self.addCleanup(self.remove, event_id)
        self.assertEqual(
            response.status_code, status,
            f"{method} {path}: {response.status_code} {response.text[:400]}",
        )
        if status == 204:
            self.assertEqual(response.content, b"")
            return None
        data = response.json()
        self.assertIsInstance(data, dict)
        if status == 404:
            self.assertEqual(data["error"], "event not found")
        return data

    def event(self, starts_at="2090-06-10T12:00:00Z", **changes):
        return {
            "title": "Джаз 🎵",
            "place": "Зал №1",
            "description": "Вход по приглашению",
            "category_id": self.a,
            "starts_at": starts_at,
            **changes,
        }

    def create(self, data):
        event_id = self.request("POST", "/events", 201, json=data)["id"]
        self.assertGreater(event_id, 0)
        return event_id

    def remove(self, event_id):
        if event_id in self.created:
            self.request("DELETE", f"/events/{event_id}", 204)
            self.created.remove(event_id)

    def verify(self, event_id, expected):
        row = self.request("GET", f"/events/{event_id}")
        self.assertEqual(row["id"], event_id)
        for key in ("title", "place", "category_id"):
            self.assertEqual(row[key], expected[key])
        self.assertEqual(row["description"], expected.get("description", ""))
        names = {c["id"]: c["name"] for c in self.categories}
        self.assertEqual(row["category"], names[expected["category_id"]])
        self.assertTrue(row["created_at"])
        # PostgreSQL может вернуть то же время с другим смещением UTC.
        def timestamp(value):
            if value.endswith("Z"):
                value = value[:-1] + "+00:00"
            if value[-3] in "+-":
                value += ":00"
            return datetime.fromisoformat(value)

        self.assertEqual(timestamp(row["starts_at"]), timestamp(expected["starts_at"]))

    def invalid(self, body, fields, path="/events", method="POST"):
        data = self.request(method, path, 400, json=body)
        self.assertEqual(data["code"], "validation_error")
        self.assertCountEqual([e["field"] for e in data["errors"]], fields)
        for error in data["errors"]:
            self.assertIsInstance(error["message"], str)
            self.assertTrue(error["message"].strip())

    def check_list(self, sample, expected, **params):
        rows = self.request("GET", "/events", params=params)["events"]
        self.assertIsInstance(rows, list)
        # Сравниваем только свои записи, независимо от чужих мероприятий в БД.
        self.assertEqual([r["id"] for r in rows if r["id"] in sample], expected)

    def test_categories(self):
        ids = [c["id"] for c in self.categories]
        self.assertEqual(len(ids), len(set(ids)))
        for category in self.categories:
            self.assertIs(type(category["id"]), int)
            self.assertTrue(category["name"].strip())

    def test_create_read_replace_delete(self):
        original = self.event()
        event_id = self.create(original)
        path = f"/events/{event_id}"
        self.verify(event_id, original)
        self.check_list([event_id], [event_id])
        edit = self.event("2090-06-11T12:00:00Z", title="Кино", place="Парк", category_id=self.b)
        del edit["description"]
        self.assertEqual(self.request("PUT", path, json=edit)["id"], event_id)
        self.verify(event_id, edit)
        self.remove(event_id)
        self.check_list([event_id], [])
        self.request("GET", path, 404)
        self.request("PUT", path, 404, json=edit)
        self.request("DELETE", path, 404)

    def test_non_object(self):
        self.invalid([], ["body"])

    def test_missing_fields(self):
        self.invalid({}, ["title", "place", "category_id", "starts_at"])

    def test_multiple_errors(self):
        bad = self.event("2026-02-29", title="\t", place=" ", category_id="1", description=42)
        self.invalid(bad, ["title", "place", "category_id", "starts_at", "description"])

    def test_unicode_limits(self):
        data = self.event(title="Я" * 200, description="x" * 2000)
        self.verify(self.create(data), data)
        data["title"] += "Я"
        data["description"] += "x"
        self.invalid(data, ["title", "description"])

    def test_invalid_update_preserves_event(self):
        path = f"/events/{self.create(self.event())}"
        before = self.request("GET", path)
        self.invalid(self.event(title="Изменено", place=""), ["place"], path, "PUT")
        self.invalid([], ["body"], path, "PUT")
        self.assertEqual(self.request("GET", path), before)

    def test_category_filter(self):
        x = self.create(self.event())
        y = self.create(self.event(category_id=self.b))
        self.check_list([x, y], [x], category=self.a)
        self.check_list([x, y], [y], category=self.b)

    def test_moscow_date_boundaries_and_category(self):
        before, first, last, after = [
            self.create(self.event(t)) for t in (
                "2090-06-09T20:59:59Z", "2090-06-09T21:00:00Z",
                "2090-06-10T20:59:59Z", "2090-06-10T21:00:00Z",
            )
        ]
        other = self.create(self.event(category_id=self.b))
        self.check_list(
            [before, first, last, after, other], [first, last],
            category=self.a, **{"from": "2090-06-10", "to": "2090-06-10"},
        )

    def test_sort_by_start_then_id(self):
        x = self.create(self.event())
        y = self.create(self.event("2090-06-09T12:00:00Z"))
        z = self.create(self.event())
        self.check_list([x, y, z], [y, x, z])
        self.check_list([x, y, z], [y, x, z], sort="asc")
        self.check_list([x, y, z], [x, z, y], sort="desc")

    def test_upcoming(self):
        past = self.create(self.event("2001-01-01T10:00:00Z"))
        future = self.create(self.event())
        self.check_list([past, future], [past, future], upcoming="false")
        self.check_list([past, future], [future], upcoming="true")


if __name__ == "__main__":
    unittest.main(verbosity=2)
