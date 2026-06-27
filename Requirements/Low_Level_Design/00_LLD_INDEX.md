# Low Level Design — Index

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026

---

## Documents

| # | File | What it covers |
|---|---|---|
| 01 | [UI Mockups](01_UI_Mockups.md) | Screen-by-screen ASCII wireframes — Login, Register, Inbox, Today, Add Task form, Detail panel, Mobile, Search, Toast |
| 02 | [MCP Server Design](02_MCP_Server.md) | AI tool layer — 8 tools, 4 resources, 2 prompts, server implementation, Claude Desktop config |
| 03 | [Database Design](03_Database_Design.md) | ER diagram, full PostgreSQL DDL, Prisma schema, 12 indexes, query patterns, seed script |
| 04 | [Authentication Design](04_Authentication.md) | JWT two-token flow, bcrypt hashing, middleware, Axios interceptor, Zustand auth store, security checklist |
| 05 | [System Architecture](05_System_Architecture.md) | Full stack diagram, request lifecycle, token refresh lifecycle, port map, error handling |
| 06 | [API Design](06_API_Design.md) | All 17 REST endpoints with request/response bodies, error codes, middleware pipeline, controller pattern |
| 07 | [Frontend Components](07_Frontend_Components.md) | Full component tree, page/component specs, custom hooks, Zustand stores, TypeScript types, routing |
| 08 | [Project Setup](08_Project_Setup.md) | Complete folder structure, package.json for client & server, Vite/TS configs, env files, first-run commands, Docker Compose |

---

## Design Document Traceability

| High-Level Design Section | LLD Document(s) |
|---|---|
| §4 UI/UX Design Strategy | [01_UI_Mockups](01_UI_Mockups.md), [07_Frontend_Components](07_Frontend_Components.md) |
| §5.1 System Architecture | [05_System_Architecture](05_System_Architecture.md) |
| §5.2 Technology Stack | [08_Project_Setup](08_Project_Setup.md) |
| §5.3 Folder Structure | [08_Project_Setup](08_Project_Setup.md) |
| §6 Data Model | [03_Database_Design](03_Database_Design.md) |
| §7 API Design | [06_API_Design](06_API_Design.md) |
| §8 Security | [04_Authentication](04_Authentication.md) |
| MCP / AI layer | [02_MCP_Server](02_MCP_Server.md) |
