"""Invitation lifecycle tests: drafts, health check, template switching, duplication."""
from conftest import auth_client, create_published_ready_invitation, valid_content


def test_create_draft_and_health_clean():
    c = auth_client()
    inv = create_published_ready_invitation(c)
    r = c.post(f"/api/invitations/{inv['id']}/health")
    report = r.json()["report"]
    assert report["blockingCount"] == 0
    assert report["publishEligible"] is True


def test_health_blocks_missing_venue():
    c = auth_client("h2@example.com")
    r = c.post("/api/invitations", json={"category": "wedding", "template_id": "wedding-01"})
    inv_id = r.json()["invitation"]["id"]
    content = valid_content()
    content["venues"] = []
    content["ceremonies"][0]["venueId"] = None
    c.patch(f"/api/invitations/{inv_id}", json={"content": content})
    report = c.post(f"/api/invitations/{inv_id}/health").json()["report"]
    assert report["publishEligible"] is False
    assert any(i["ruleId"] == "HC-04" for i in report["issues"])


def test_template_switch_preserves_content():
    c = auth_client("h3@example.com")
    inv = create_published_ready_invitation(c)
    r = c.post(f"/api/invitations/{inv['id']}/switch", json={"template_id": "wedding-02"})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["invitation"]["templateId"] == "wedding-02"
    content = body["invitation"]["content"]
    assert content["title"] == "Karthik & Priya"
    assert len(content["ceremonies"]) == 2
    # Switch back
    r = c.post(f"/api/invitations/{inv['id']}/switch", json={"template_id": "wedding-01"})
    assert r.status_code == 200
    assert r.json()["invitation"]["templateId"] == "wedding-01"


def test_cross_category_switch_preview_warns_but_allows_pre_purchase():
    c = auth_client("h4@example.com")
    inv = create_published_ready_invitation(c)
    r = c.post(f"/api/invitations/{inv['id']}/switch-preview", json={"template_id": "birthday-01"})
    assert r.status_code == 200
    preview = r.json()["preview"]
    assert preview["crossCategory"] is True
    assert preview["blockedPostPayment"] is False


def test_duplicate_is_free_and_unpublished():
    c = auth_client("h5@example.com")
    inv = create_published_ready_invitation(c)
    r = c.post(f"/api/invitations/{inv['id']}/duplicate")
    assert r.status_code == 200
    dup = r.json()["invitation"]
    assert dup["status"] == "draft"
    assert dup["content"]["title"] == "Karthik & Priya"
    assert dup["id"] != inv["id"]


def test_delete_is_irreversible():
    c = auth_client("h6@example.com")
    inv = create_published_ready_invitation(c)
    assert c.delete(f"/api/invitations/{inv['id']}").status_code == 200
    assert c.get(f"/api/invitations/{inv['id']}").status_code == 404


def test_health_v2_invalid_map_link_and_horizon():
    c = auth_client("h7@example.com")
    r = c.post("/api/invitations", json={"category": "wedding", "template_id": "wedding-01"})
    inv_id = r.json()["invitation"]["id"]
    content = valid_content()
    content["venues"][0]["mapLink"] = "invalid-link"
    content["ceremonies"][0]["date"] = "2030-01-01"
    c.patch(f"/api/invitations/{inv_id}", json={"content": content})
    report = c.post(f"/api/invitations/{inv_id}/health").json()["report"]
    assert any(i["ruleId"] == "HC-08" and i["severity"] == "warning" for i in report["issues"])
    assert any(i["ruleId"] == "HC-17" and i["severity"] == "warning" for i in report["issues"])


def test_ai_cultural_assist_fallback_and_auth_required(client):
    assert client.post("/api/assist/suggest", json={"category": "wedding"}).status_code == 401
    c = auth_client("assist@example.com")
    r = c.post(
        "/api/assist/suggest",
        json={
            "category": "wedding",
            "names_en": "Arun & Meera",
            "names_ta": "அருண் & மீரா",
            "tone": "traditional",
            "ceremony_names": ["Muhurtham"],
        },
    )
    assert r.status_code == 200
    s = r.json()["suggestion"]
    assert s["requiresUserReview"] is True
    assert s["greeting"]["en"]
    assert s["greeting"]["ta"]
    assert "Arun & Meera" in s["titleSuggestion"]


def test_expanded_template_catalog_categories_and_design_systems():
    c = auth_client("catalog@example.com")
    r = c.get("/api/templates")
    assert r.status_code == 200
    templates = r.json()["templates"]
    assert len(templates) >= 80

    celebration = next((t for t in templates if t["id"] == "celebration-01"), None)
    assert celebration is not None
    assert celebration["category"] == "anniversary"

    categories = {t["category"] for t in templates}
    expected_categories = {
        "wedding", "engagement", "birthday", "anniversary", "housewarming",
        "baby-shower", "naming-ceremony", "ear-piercing", "half-saree", "reception",
        "religious", "festival", "retirement", "graduation", "college",
        "corporate", "inauguration", "reunion", "conference", "sports",
    }
    assert expected_categories.issubset(categories)

    systems = {t.get("designSystem") for t in templates}
    assert {"tamil-heritage", "modern-editorial", "joyful-celebrations", "royal-luxury"}.issubset(systems)
