# Implementation Status

## Foundation included in this repository

- [x] Next.js App Router shell
- [x] TypeScript domain types
- [x] Supabase browser/server client factories
- [x] Zod language preference schema
- [x] Minimal async Linguistic Engine contract
- [x] Initial SQL schema for profile/language foundation
- [x] Environment example and Git ignore rules
- [x] Architecture and decision summaries

## Not yet implemented

- [ ] Complete authentication screens and callback flow
- [ ] Complete schema and all database migrations
- [ ] Full RLS policy review and automated security tests
- [ ] Storage bucket policies and signed upload/download flow
- [ ] Server-side 30-day audio cleanup job
- [ ] Reading, Listening, Writing, Speaking workflows
- [ ] IndexedDB persistence and offline sync manager
- [ ] Treatment and assessment engines
- [ ] Language DNA dashboard
- [ ] Dataset and annotation tooling
- [ ] Research analytics
- [ ] Privacy controls, export, and account deletion workflow

## Release rule

Do not deploy as a production service or store sensitive real-user data until database policies, authentication, storage access, deletion, and backup/restore procedures have been reviewed and tested.
