# Shared configuration

Settings that must be the same for every TypeScript or JavaScript project in the repository.

| Export                                       | Used by                                         |
| -------------------------------------------- | ----------------------------------------------- |
| `@playbook/shared-config/prettier`           | The `prettier` field in the root `package.json` |
| `@playbook/shared-config/tsconfig.base.json` | `extends` in `apps/frontend/tsconfig.json`      |

Add a setting here only when every project should share it. ESLint configuration stays in the frontend,
because it is about React.
