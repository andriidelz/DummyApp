import pytest

pytestmark = pytest.mark.asyncio


async def test_create_user(client):
    response = await client.post(
        "/api/users",
        json={
            "first_name": "John",
            "last_name": "Doe",
            "username": "johndoe",
            "email": "john@example.com",
            "phone": "+1234567890",
            "age": 30,
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["username"] == "johndoe"
    assert data["email"] == "john@example.com"
    assert data["id"] is not None


async def test_create_user_duplicate_username(client):
    payload = {
        "first_name": "Alice",
        "last_name": "Smith",
        "username": "alice_dup",
        "email": "alice_dup@example.com",
    }
    await client.post("/api/users", json=payload)
    response = await client.post(
        "/api/users",
        json={**payload, "email": "alice2@example.com"},
    )
    assert response.status_code == 400


async def test_list_users(client):
    response = await client.get("/api/users")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data


async def test_get_user(client):
    create_resp = await client.post(
        "/api/users",
        json={
            "first_name": "Bob",
            "last_name": "Builder",
            "username": "bobbuilder_get",
            "email": "bob_get@example.com",
        },
    )
    user_id = create_resp.json()["id"]
    response = await client.get(f"/api/users/{user_id}")
    assert response.status_code == 200
    assert response.json()["id"] == user_id


async def test_get_user_not_found(client):
    response = await client.get("/api/users/999999")
    assert response.status_code == 404


async def test_update_user(client):
    create_resp = await client.post(
        "/api/users",
        json={
            "first_name": "Update",
            "last_name": "Me",
            "username": "updateme_user",
            "email": "updateme@example.com",
        },
    )
    user_id = create_resp.json()["id"]
    response = await client.patch(f"/api/users/{user_id}", json={"first_name": "Updated"})
    assert response.status_code == 200
    assert response.json()["first_name"] == "Updated"


async def test_delete_user(client):
    create_resp = await client.post(
        "/api/users",
        json={
            "first_name": "Del",
            "last_name": "Me",
            "username": "deleteme_user",
            "email": "deleteme@example.com",
        },
    )
    user_id = create_resp.json()["id"]
    del_resp = await client.delete(f"/api/users/{user_id}")
    assert del_resp.status_code == 204
    get_resp = await client.get(f"/api/users/{user_id}")
    assert get_resp.status_code == 404


async def test_list_users_sorting(client):
    response = await client.get("/api/users?sort_by=first_name&sort_order=desc")
    assert response.status_code == 200


async def test_list_users_pagination(client):
    response = await client.get("/api/users?skip=0&limit=5")
    assert response.status_code == 200
    data = response.json()
    assert len(data["items"]) <= 5
