# Interview Vault

A personal interview-preparation library for saving questions and rich-text answers by category, then searching and revisiting them later. The UI is served by Spring Boot, and PostgreSQL stores categories and questions.

## Requirements

- Java 21
- Docker Desktop (or a PostgreSQL 16 server)

Make sure `JAVA_HOME` points to your JDK 21 installation. For example, in PowerShell:

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
```

## Run locally

1. Start PostgreSQL:

   ```powershell
   docker compose up -d
   ```

   The local database is `interview_vault`, with username `root` and password `root`.

2. Start the app from the repository root:

   ```powershell
   .\mvnw.cmd spring-boot:run
   ```

3. Open [http://localhost:8080](http://localhost:8080).

The database schema is created/updated by Hibernate when the application starts. To connect to another database, set `DATABASE_URL`, `DATABASE_USERNAME`, and `DATABASE_PASSWORD` before starting Spring Boot.

## Features

- Create topic categories such as Java, Angular, and Spring Boot.
- Create, edit, search, filter, and delete interview questions.
- Write formatted answers with the built-in HTML editor.
- Keep saved answers in PostgreSQL for later revision.
- Sanitize answer HTML before it is stored and served.

## Build and test

```powershell
.\mvnw.cmd test
.\mvnw.cmd package
```

## API

- `GET/POST /api/categories`
- `PUT/DELETE /api/categories/{id}`
- `GET /api/questions?categoryId={id}&search={term}`
- `GET/POST /api/questions`
- `PUT/DELETE /api/questions/{id}`
