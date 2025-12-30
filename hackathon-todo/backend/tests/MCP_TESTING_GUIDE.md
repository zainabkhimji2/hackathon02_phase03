# MCP Tool Testing Guide

## Quick Start

This guide helps developers understand and use the MCP tool validation tests.

## Prerequisites

```bash
cd backend
pip install -r requirements.txt
```

Required packages:
- pytest
- pytest-asyncio
- fastapi
- sqlmodel
- python-jose (JWT)

## Running Tests

### Run all MCP tests:
```bash
pytest tests/test_mcp_tools.py -v
```

### Run specific test suite:
```bash
# Integration tests
pytest tests/test_mcp_tools.py::TestMCPToolCRUDIntegration -v

# User isolation tests
pytest tests/test_mcp_tools.py::TestMCPToolUserIsolation -v

# Data consistency tests
pytest tests/test_mcp_tools.py::TestMCPToolDataConsistency -v

# Validation tests
pytest tests/test_mcp_tools.py::TestMCPToolValidation -v

# Performance tests
pytest tests/test_mcp_tools.py::TestMCPToolPerformance -v

# Edge case tests
pytest tests/test_mcp_tools.py::TestMCPToolEdgeCases -v
```

### Run with verbose output:
```bash
pytest tests/test_mcp_tools.py -v -s
```

### Run with coverage:
```bash
pytest tests/test_mcp_tools.py --cov=routes --cov=models --cov-report=html
open htmlcov/index.html
```

## Test Structure

### 1. Tool-to-CRUD Integration Tests

**What they test**: MCP tools use the same business logic as REST API endpoints

**Example**:
```python
def test_add_task_mcp_matches_rest_api(client, auth_headers):
    # Create task via REST API
    rest_response = client.post(
        "/api/v1/tasks/",
        json={"title": "Test Task", "priority": "high"},
        headers=auth_headers
    )

    # Verify REST API behavior
    assert rest_response.status_code == 200
    assert rest_response.json()["title"] == "Test Task"

    # TODO: When MCP server is implemented, compare with MCP tool
```

**Why it matters**: Ensures MCP tools don't duplicate logic and maintain consistency

### 2. User Isolation Tests

**What they test**: MCP tools cannot access other users' tasks

**Example**:
```python
def test_mcp_tools_enforce_user_isolation(client, auth_headers, second_user_headers):
    # User 1 creates task
    user1_task = client.post(
        "/api/v1/tasks/",
        json={"title": "User 1 Task"},
        headers=auth_headers
    ).json()

    # User 2 tries to access User 1's task
    user2_response = client.get(
        f"/api/v1/tasks/{user1_task['id']}",
        headers=second_user_headers
    )

    # Should return 404 (not found)
    assert user2_response.status_code == 404
```

**Why it matters**: Prevents security vulnerabilities and data leaks

### 3. Data Consistency Tests

**What they test**: Data consistency between MCP tools and REST API

**Example**:
```python
def test_task_created_via_mcp_appears_in_rest_api(client, auth_headers):
    # Create task via REST API (simulating MCP)
    task = client.post(
        "/api/v1/tasks/",
        json={"title": "MCP Task"},
        headers=auth_headers
    ).json()

    # Verify task appears in REST API list
    tasks = client.get("/api/v1/tasks/", headers=auth_headers).json()
    assert any(t["id"] == task["id"] for t in tasks)
```

**Why it matters**: Ensures seamless switching between chat and traditional UI

### 4. Validation Tests

**What they test**: MCP tools enforce same validation rules as REST API

**Example**:
```python
def test_mcp_add_task_requires_title(client, auth_headers):
    # Try to create task without title
    response = client.post(
        "/api/v1/tasks/",
        json={"description": "No title"},
        headers=auth_headers
    )

    # Should fail validation
    assert response.status_code == 422
```

**Why it matters**: Maintains data quality and prevents invalid data

### 5. Performance Tests

**What they test**: MCP tools have acceptable performance

**Example**:
```python
def test_mcp_add_task_performance(client, auth_headers):
    start_time = time.time()

    response = client.post(
        "/api/v1/tasks/",
        json={"title": "Performance Test"},
        headers=auth_headers
    )

    elapsed_time = time.time() - start_time

    assert response.status_code == 200
    assert elapsed_time < 1.0  # Should complete within 1 second
```

**Why it matters**: Ensures good user experience and meets SLA requirements

## Using Test Fixtures

### Basic Fixtures

```python
def test_example(client, auth_headers):
    # client: FastAPI TestClient with database
    # auth_headers: Authenticated user's JWT token headers

    response = client.post(
        "/api/v1/tasks/",
        json={"title": "Test Task"},
        headers=auth_headers
    )
    assert response.status_code == 200
```

### Multiple User Fixtures

```python
def test_user_isolation(client, auth_headers, second_user_headers):
    # auth_headers: First user's headers
    # second_user_headers: Second user's headers

    # User 1 creates task
    task = client.post(
        "/api/v1/tasks/",
        json={"title": "User 1 Task"},
        headers=auth_headers
    ).json()

    # User 2 cannot access it
    response = client.get(
        f"/api/v1/tasks/{task['id']}",
        headers=second_user_headers
    )
    assert response.status_code == 404
```

### Sample Task Fixture

```python
def test_with_sample_task(client, auth_headers, sample_task):
    # sample_task: Pre-created task for testing

    task_id = sample_task["id"]

    # Update the task
    response = client.put(
        f"/api/v1/tasks/{task_id}",
        json={"title": "Updated"},
        headers=auth_headers
    )
    assert response.status_code == 200
```

## Writing New Tests

### Template for New MCP Tool Test

```python
def test_my_new_mcp_feature(client, auth_headers):
    """
    Test description: What this test validates

    Steps:
    1. Setup test data
    2. Perform operation via REST API (simulating MCP)
    3. Verify expected behavior
    4. TODO: When MCP server is implemented, compare with actual MCP tool
    """
    # Arrange
    setup_data = {"title": "Test Task"}

    # Act
    response = client.post(
        "/api/v1/tasks/",
        json=setup_data,
        headers=auth_headers
    )

    # Assert
    assert response.status_code == 200
    task = response.json()
    assert task["title"] == setup_data["title"]

    # TODO: Add MCP tool comparison when implemented
```

### Best Practices

1. **Descriptive Test Names**: Use clear, descriptive test names that explain what is being tested
2. **Arrange-Act-Assert**: Structure tests in clear sections
3. **Test One Thing**: Each test should validate one specific behavior
4. **Use Fixtures**: Reuse common setup code via fixtures
5. **Add Comments**: Explain complex logic or expected behavior
6. **TODO Comments**: Mark areas that need MCP server implementation

## Common Test Patterns

### Pattern 1: Create and Verify

```python
def test_create_and_verify(client, auth_headers):
    # Create resource
    create_response = client.post(
        "/api/v1/tasks/",
        json={"title": "Test Task"},
        headers=auth_headers
    )
    task = create_response.json()

    # Verify it exists
    get_response = client.get(
        f"/api/v1/tasks/{task['id']}",
        headers=auth_headers
    )
    assert get_response.status_code == 200
    assert get_response.json()["title"] == "Test Task"
```

### Pattern 2: Update and Verify

```python
def test_update_and_verify(client, auth_headers, sample_task):
    task_id = sample_task["id"]

    # Update resource
    update_response = client.put(
        f"/api/v1/tasks/{task_id}",
        json={"title": "Updated Title"},
        headers=auth_headers
    )
    assert update_response.status_code == 200

    # Verify update persisted
    get_response = client.get(
        f"/api/v1/tasks/{task_id}",
        headers=auth_headers
    )
    assert get_response.json()["title"] == "Updated Title"
```

### Pattern 3: Delete and Verify

```python
def test_delete_and_verify(client, auth_headers, sample_task):
    task_id = sample_task["id"]

    # Delete resource
    delete_response = client.delete(
        f"/api/v1/tasks/{task_id}",
        headers=auth_headers
    )
    assert delete_response.status_code == 200

    # Verify deletion
    get_response = client.get(
        f"/api/v1/tasks/{task_id}",
        headers=auth_headers
    )
    assert get_response.status_code == 404
```

### Pattern 4: Negative Test (Should Fail)

```python
def test_operation_should_fail(client, auth_headers):
    # Attempt invalid operation
    response = client.post(
        "/api/v1/tasks/",
        json={"title": ""},  # Empty title should fail
        headers=auth_headers
    )

    # Verify it fails with correct error
    assert response.status_code == 422
    assert "title" in response.json()["detail"][0]["loc"]
```

## Debugging Failed Tests

### View detailed output:
```bash
pytest tests/test_mcp_tools.py::test_name -v -s
```

### Use pytest debugger:
```python
def test_debug_example(client, auth_headers):
    response = client.post(
        "/api/v1/tasks/",
        json={"title": "Debug Task"},
        headers=auth_headers
    )

    # Add breakpoint
    import pdb; pdb.set_trace()

    assert response.status_code == 200
```

### Print debug information:
```python
def test_with_debug_output(client, auth_headers):
    response = client.post(
        "/api/v1/tasks/",
        json={"title": "Debug Task"},
        headers=auth_headers
    )

    print(f"\nResponse status: {response.status_code}")
    print(f"Response body: {response.json()}")

    assert response.status_code == 200
```

## Integration with CI/CD

### GitHub Actions Example

```yaml
name: MCP Tool Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
    - uses: actions/checkout@v2

    - name: Set up Python
      uses: actions/setup-python@v2
      with:
        python-version: '3.11'

    - name: Install dependencies
      run: |
        cd backend
        pip install -r requirements.txt

    - name: Run MCP tool tests
      run: |
        cd backend
        pytest tests/test_mcp_tools.py -v --cov=routes --cov=models
```

## Updating Tests When MCP Server is Implemented

When the actual MCP server is implemented (`backend/mcp_server.py`), update tests:

### Before (Current - REST API only):
```python
def test_add_task_mcp_matches_rest_api(client, auth_headers):
    rest_response = client.post(
        "/api/v1/tasks/",
        json={"title": "Test Task"},
        headers=auth_headers
    )
    assert rest_response.status_code == 200
    # TODO: Add MCP tool comparison
```

### After (With MCP server):
```python
def test_add_task_mcp_matches_rest_api(client, auth_headers, mcp_server):
    # Create task via REST API
    rest_response = client.post(
        "/api/v1/tasks/",
        json={"title": "REST Task"},
        headers=auth_headers
    )
    rest_task = rest_response.json()

    # Create task via MCP tool
    mcp_task = await mcp_server.call_tool(
        "add_task",
        {"title": "MCP Task"},
        user_id=get_user_id_from_token(auth_headers)
    )

    # Verify both use same logic (same fields, same structure)
    assert rest_task.keys() == mcp_task.keys()
    assert rest_task["title"] == "REST Task"
    assert mcp_task["title"] == "MCP Task"
```

## Resources

- **Test File**: `tests/test_mcp_tools.py`
- **Summary**: `tests/MCP_TOOL_TESTS_SUMMARY.md`
- **Existing Tests**: `tests/test_tasks.py`, `tests/test_auth.py`
- **Task Routes**: `routes/tasks.py`
- **Task Schemas**: `schemas/task.py`
- **Task Models**: `models.py`

## Getting Help

If tests fail or you need help:

1. Check the test output for specific error messages
2. Review the test summary document
3. Compare with existing tests in `test_tasks.py`
4. Verify database setup in `conftest.py`
5. Check authentication in `test_auth.py`

## Contributing

When adding new MCP tool tests:

1. Follow existing test patterns
2. Add clear docstrings
3. Use descriptive test names
4. Include TODO comments for MCP server integration
5. Update this guide if adding new patterns
6. Run all tests before committing

```bash
pytest tests/test_mcp_tools.py -v
```
