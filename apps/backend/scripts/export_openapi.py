"""Write the OpenAPI document that the frontend's types are generated from.

Run through `make contracts`, or from apps/backend:

    python -m scripts.export_openapi
"""

import json
from pathlib import Path

from app.core.config import Settings
from app.main import create_app

CONTRACT_PATH = Path(__file__).resolve().parents[3] / "packages/api-contracts/openapi.json"


def render_contract() -> str:
    """Return the contract as formatted JSON, independent of the local environment."""
    # Ignore the local .env file, so developer settings never reach the contract.
    app = create_app(Settings(_env_file=None))
    return json.dumps(app.openapi(), indent=2) + "\n"


def main() -> None:
    """Overwrite the committed contract."""
    CONTRACT_PATH.write_text(render_contract(), encoding="utf-8")


if __name__ == "__main__":
    main()
