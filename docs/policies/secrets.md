# Secret and Credential Policy

Do not commit secrets, credentials, API keys, signing material, keystores, service-account files, developer tokens, or production configuration. Use environment injection or approved secret storage when the future project is configured.

Secret-like paths are ignored in `.gitignore`, but ignore rules are not a substitute for scanning. Future CI should add secret scanning and dependency auditing. Never invent credentials for tests or documentation.
