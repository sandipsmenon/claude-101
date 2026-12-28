# Thin wrappers around the root package.json scripts, so that Windows users
# without make can run the same commands with `npm run`.
.DEFAULT_GOAL := help
.PHONY: help install dev frontend backend build test test-frontend test-backend \
	lint format contracts validate check docker-up docker-down clean

help: ## List the available commands
	@awk 'BEGIN {FS = ":.*## "} /^[a-z-]+:.*## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## Install all dependencies and create .env
	@bash scripts/setup.sh

dev: ## Run the frontend and backend together
	@npm run --silent dev

frontend: ## Run only the frontend (http://localhost:5173)
	@npm run --silent dev:frontend

backend: ## Run only the backend (http://localhost:8000/docs)
	@npm run --silent dev:backend

build: ## Build the frontend for production
	@npm run --silent build

test: ## Run every test
	@npm run --silent test

test-frontend: ## Run the frontend tests
	@npm run --silent test:frontend

test-backend: ## Run the backend tests
	@npm run --silent test:backend

lint: ## Check linting, types, and formatting without changing files
	@npm run --silent lint

format: ## Format all code and apply safe lint fixes
	@npm run --silent format

contracts: ## Regenerate the API contract and TypeScript types
	@npm run --silent contracts:generate

validate: ## Check the Claude Code configuration, docs links, and repository structure
	@bash scripts/validate-repo.sh

check: lint test validate ## Run everything that CI runs
	@npm run --silent contracts:check
	@npm run --silent build

docker-up: ## Build and run both applications in containers
	docker compose up --build

docker-down: ## Stop the containers
	docker compose down

clean: ## Delete build output and caches (keeps dependencies and .env)
	rm -rf apps/frontend/dist apps/frontend/coverage
	rm -rf apps/backend/.pytest_cache apps/backend/.mypy_cache apps/backend/.ruff_cache
	find apps/backend -name __pycache__ -type d -not -path '*/.venv/*' -prune -exec rm -rf {} +
