# Services Directory

This folder contains isolated core business logic functions, database transaction executions, data operations, and interactions with external resources.
This ensures APIs are clean routing controllers and do not write to database sessions directly.

Examples:
- `auth_service.py`: Password hashing, verifying, and JWT token issue.
- `crm_service.py`: Managing visits, physician assignments, and representative schedules.
