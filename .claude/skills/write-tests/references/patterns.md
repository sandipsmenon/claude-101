# Test patterns

Copy the pattern that matches the behaviour. Each one is used in this repository.

## Backend: HTTP response

Compare the whole body, so that an extra or missing field fails. Example: `tests/test_items.py`.

```python
def test_get_health_returns_service_identity(client: TestClient) -> None:
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "service": "backend", "version": "1.0.0"}
```

## Backend: replace a collaborator

Example: `tests/test_dashboard.py`. The `app` fixture is new for every test, so nothing leaks.

```python
app.dependency_overrides[get_items_service] = EmptyItemsService
```

## Backend: several invalid inputs

Give each case an ID, so that a failure names the problem. Example: `app/tests/test_schemas.py`.

```python
@pytest.mark.parametrize(
    "override",
    [{"id": 0}, {"name": ""}],
    ids=["id-below-one", "empty-name"],
)
def test_item_rejects_invalid_values(override: dict[str, object]) -> None: ...
```

## Frontend: loading

`neverResponds` keeps the request pending. Example: `src/tests/components/HealthPanel.test.tsx`.

```tsx
mockApi({ '/api/v1/health': neverResponds });
renderWithProviders(<HealthPanel />);

expect(screen.getByRole('status')).toHaveTextContent('Loading API health');
```

## Frontend: error, then recovery

```tsx
mockApi({ '/api/v1/health': () => new Response('', { status: 500 }) });
renderWithProviders(<HealthPanel />);

expect(await screen.findByRole('alert')).toHaveTextContent('status 500');
```

## Frontend: find elements as a user would

Prefer `getByRole` with a name, then `getByLabelText`, then `getByText`. Use a test ID only when none of
them can work. Use `findBy…` for anything that appears later, and `userEvent` rather than `fireEvent`.
