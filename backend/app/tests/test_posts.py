import pytest

pytestmark = pytest.mark.asyncio


async def _create_user(client, suffix: str) -> int:
    resp = await client.post(
        "/api/users",
        json={
            "first_name": "Test",
            "last_name": "User",
            "username": f"testuser_{suffix}",
            "email": f"testuser_{suffix}@example.com",
        },
    )
    assert resp.status_code == 201
    return resp.json()["id"]


async def test_create_post(client):
    user_id = await _create_user(client, "post_create")
    response = await client.post(
        "/api/posts",
        json={
            "title": "Hello World",
            "body": "This is the body of the post.",
            "tags": "tech, python",
            "reactions": 5,
            "user_id": user_id,
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Hello World"
    assert data["user_id"] == user_id


async def test_create_post_invalid_user(client):
    response = await client.post(
        "/api/posts",
        json={
            "title": "No User",
            "body": "Body text",
            "user_id": 999999,
        },
    )
    assert response.status_code == 404


async def test_list_posts(client):
    response = await client.get("/api/posts")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data


async def test_get_post(client):
    user_id = await _create_user(client, "post_get")
    create_resp = await client.post(
        "/api/posts",
        json={"title": "Get Post", "body": "Body", "user_id": user_id},
    )
    post_id = create_resp.json()["id"]
    response = await client.get(f"/api/posts/{post_id}")
    assert response.status_code == 200
    assert response.json()["id"] == post_id


async def test_get_post_not_found(client):
    response = await client.get("/api/posts/999999")
    assert response.status_code == 404


async def test_update_post(client):
    user_id = await _create_user(client, "post_update")
    create_resp = await client.post(
        "/api/posts",
        json={"title": "Old Title", "body": "Old body", "user_id": user_id},
    )
    post_id = create_resp.json()["id"]
    response = await client.patch(f"/api/posts/{post_id}", json={"title": "New Title"})
    assert response.status_code == 200
    assert response.json()["title"] == "New Title"


async def test_delete_post(client):
    user_id = await _create_user(client, "post_delete")
    create_resp = await client.post(
        "/api/posts",
        json={"title": "Delete Me", "body": "Body", "user_id": user_id},
    )
    post_id = create_resp.json()["id"]
    del_resp = await client.delete(f"/api/posts/{post_id}")
    assert del_resp.status_code == 204
    get_resp = await client.get(f"/api/posts/{post_id}")
    assert get_resp.status_code == 404


async def test_filter_posts_by_user(client):
    user_id = await _create_user(client, "post_filter")
    await client.post("/api/posts", json={"title": "P1", "body": "B1", "user_id": user_id})
    await client.post("/api/posts", json={"title": "P2", "body": "B2", "user_id": user_id})
    response = await client.get(f"/api/posts?user_id={user_id}")
    assert response.status_code == 200
    data = response.json()
    assert all(p["user_id"] == user_id for p in data["items"])


async def test_list_posts_sorting(client):
    response = await client.get("/api/posts?sort_by=reactions&sort_order=desc")
    assert response.status_code == 200
