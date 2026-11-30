# Next Steps

Milestone 8: bookings

First, decide with the student how a booking is confirmed (the Booking status defaults to pending, and only confirmed bookings block dates):
- Option A: instant booking. A booking is confirmed as soon as it is created, and guests or hosts can cancel it. Simplest.
- Option B: host approval. A booking starts as pending and the host confirms or declines it. More realistic, more work.
Record the choice in PROJECT_CONTEXT.md.

Backend:
1. bookingController and bookingRoutes under /api/bookings. Create a booking (property, checkIn, checkOut, guests): validate the dates (real dates, checkOut after checkIn, not in the past), check the guest count against maxGuests, reject a host booking their own property, check that no confirmed booking overlaps, calculate totalPrice = nights x pricePerNight, and save it.
2. List my bookings (as a guest) and list the bookings on my properties (as a host). Cancel a booking (the guest or the host). With option B, also confirm and decline.
3. When a property is deleted, delete or cancel its bookings.
4. Write scripts/testBookings.sh (same style as the other test scripts), including overlapping bookings, the day-boundary cases and the 401, 403 and 404 cases, and run it. Re-run scripts/testSearch.sh so the date filter is checked with real bookings.
5. Update PROGRESS.md, commit and push.

Client:
6. On the property details page: a booking box with check-in, check-out and guests. Show the number of nights and the total price, the server's error message (for example "dates not available"), and a link to the dashboard after a successful booking. Guests who are not logged in are sent to the login page.
7. Dashboard: "My bookings" for guests (with status and a Cancel button) and "Bookings on my properties" for hosts.
8. Test in the browser, update the docs, commit and push. Milestone 8 is then complete.
9. Start Milestone 9: user dashboard polish and account information (view and edit name and email, change password).

Optional: check the Home page grid at tablet width (should show 2 columns), the "This property does not exist." page, and the error message on the Home page when the server is stopped.

Before deployment: reset the Atlas database user password, because it was shown in a chat screenshot. Update server/.env and restart the server.
