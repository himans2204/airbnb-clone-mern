# Next Steps

Milestone 10: testing and bug fixing

1. Run npm run build and npm run lint in client/ and fix anything they report.
2. Add server/scripts/runAllTests.sh that runs every test script in turn and prints a summary (start with the server running).
3. Add server/scripts/cleanTestData.js that deletes the test users (and their properties, bookings and Cloudinary images) created by the test scripts and the browser tests, so the database is clean before the demo. It must only touch accounts whose emails match the test patterns, and it must ask for confirmation or print what it would delete first.
4. Create the Postman collection (docs/StayinYourRoom.postman_collection.json) with every endpoint, a baseUrl variable and a token variable that the login request fills in. Add docs/API.md with the endpoints, parameters and example responses.
5. Check the client by hand: phone, tablet and desktop widths on every page, the empty and error states (server stopped, unknown property id, invalid search), the 404 page, and the logged-out redirects.
6. Fix every bug found. Update PROGRESS.md, commit and push. Milestone 10 is then complete.
7. Milestone 11: final documentation (README with setup and run instructions, API testing documentation, project report notes, viva preparation if the student asks for it).
8. Milestone 12: deployment (MongoDB Atlas allowed IPs for the host, backend on a Node host such as Render, client on Vercel or Netlify, environment variables, CORS for the deployed client address).

Before deployment: reset the Atlas database user password, because it was shown in a chat screenshot. Update server/.env and restart the server. Also confirm that JWT_SECRET was replaced.
