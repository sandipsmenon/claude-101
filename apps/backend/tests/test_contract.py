"""Guards the contract shared with the frontend."""

from scripts.export_openapi import CONTRACT_PATH, render_contract


def test_committed_contract_matches_the_application() -> None:
    committed = CONTRACT_PATH.read_text(encoding="utf-8")

    assert committed == render_contract(), "The API changed. Run `make contracts` and commit."
