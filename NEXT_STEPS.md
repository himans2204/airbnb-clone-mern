# Next Steps

Milestone 9: account management

Backend:
1. PUT /api/auth/me (protected): change name and email. The email must stay unique (return 400 with a clear message if it is taken), and a non-string value is rejected. Return the updated user without the password.
2. PUT /api/auth/password (protected): needs currentPassword and newPassword (at least 6 characters). Return 401 if the current password is wrong. The new password is hashed by the User model's pre-save hook, so change it through user.save(), not an update query.
3. Write scripts/testAccount.sh (same style as the other test scripts) and run it. Update PROGRESS.md, commit and push.

Client:
4. Add an Account page (route /dashboard/account, inside ProtectedRoute) with a form for name and email and a form for the password, with loading, error and success messages. After a successful change, update the user in AuthContext and in localStorage. Link to it from the Dashboard and the Navbar.
5. Test in the browser, update the docs, commit and push. Milestone 9 is then complete.
6. Start Milestone 10: testing and bug fixing (Postman collection and API documentation, responsive check at phone, tablet and desktop widths, error and empty states, clean up test data).

Optional: check the Home page grid at tablet width (should show 2 columns), the "This property does not exist." page, and the error message on the Home page when the server is stopped.

Before deployment: reset the Atlas database user password, because it was shown in a chat screenshot. Update server/.env and restart the server.
