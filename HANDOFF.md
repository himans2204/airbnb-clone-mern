# Handoff for the Next AI Assistant

Do not assume you remember any earlier conversation. Everything you need is in this repository.

## Read these first, in this order
1. PROJECT_CONTEXT.md
2. PROGRESS.md
3. NEXT_STEPS.md
4. README.md

## Before doing anything
- Run git status and git log --oneline to see the real state of the repository.
- Do not overwrite or delete existing work without checking it.

## How to work with the student
- The student is learning full-stack development and must defend this project in a college viva.
- For every command: say where to run it (Terminal on macOS), give the exact command, explain what it does, and describe the expected output. Wait for confirmation when the student has to act.
- Explain important code in simple language.
- Write clean, readable code and plain technical English. No exaggerated or corporate wording, no comments that only repeat the code.
- Never ask for passwords or API keys in chat. Explain how to obtain them and where to put them (.env).
- Never commit .env files or secrets. Check before every push.
- Work milestone by milestone and test before moving on.

## After every major task
Update PROGRESS.md and NEXT_STEPS.md, record modified files, test results and known bugs, then commit and push.

## Current state
See PROGRESS.md. Last updated at the end of project setup.

## Latest handoff note
Milestone 7 (search and filters) is complete and tested. Start with the decision at the top of NEXT_STEPS.md (how bookings are confirmed), then the Milestone 8 steps. The student prefers small, easy steps, one at a time, short replies, and no viva talking points. Helper scripts are written for the student to download and run (for example bash ~/Downloads/script.sh from the project root), each tested in a temporary folder first and with a guard that stops it outside the project root. Never read or print server/.env or client/.env.

## Note on Milestone 8
The booking backend (instant booking) is complete and tested with server/scripts/testBookings.sh. The booking pages in the client are in progress. Check git status and NEXT_STEPS.md (Milestone 8, step 6 onward).
