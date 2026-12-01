# Project Context

## Purpose
Airbnb-inspired booking platform, built as a B.Tech CSE capstone (Module 8). The student must be able to explain every part of the code in a viva, so code is kept simple and readable.

## Stack and decisions
- Monorepo with two folders: client/ (React) and server/ (Express API).
- Frontend: React with Vite (Create React App is deprecated), React Router, Axios, Tailwind CSS.
- Backend: Node.js, Express, Mongoose.
- Database: MongoDB Atlas free tier, so no local MongoDB install is needed and the same database can be used when deployed.
- Auth: JWT for sessions, bcrypt for password hashing.
- Images: Multer for receiving uploads, Cloudinary for storage.
- Secrets live in .env files that are never committed. A .env.example documents the variables.
- Node version in use: 24 (LTS). npm 11.

## Required features
1. Authentication: register, login, logout, protected routes, user roles
2. Property listings: create, edit, delete, multiple images, details page
3. Search and filters: location, price range, property type, guest capacity, available dates
4. Bookings: dates, guests, availability check, no overlapping confirmed bookings, total price, view and manage bookings
5. Dashboard: own bookings, own listings, booking status, account info
6. Responsive UI with loading and error states

## Business rules
- Only confirmed bookings block a property's dates.
- Total price = nightly price x number of nights.

## Milestones
1. Environment and project setup
2. Frontend architecture and UI
3. Backend setup and API structure
4. MongoDB connection and models
5. Authentication
6. Property listing management
7. Search and filtering
8. Booking system
9. User dashboard
10. Testing and bug fixing
11. Final documentation
12. Deployment

## Not decided yet
- Final project name and branding
- Exact role names and permissions (to be settled in the authentication milestone)

## Setup notes
- The server runs on port 5001 because macOS uses port 5000 for AirPlay Receiver.
- Atlas: the project reuses an existing free cluster. This app uses its own database, airbnb_clone.
- Environment variables (in server/.env, not committed): PORT, MONGO_URI, JWT_SECRET. Cloudinary variables will be added later.
- The server uses ES modules ("type": "module" in server/package.json).
- Client: Vite (create-vite 9.x) with React and JavaScript, ESLint for linting, Tailwind CSS v4 through the @tailwindcss/vite plugin (no tailwind.config.js or PostCSS file).
- The client dev server runs on port 5173 and the API on port 5001.

## Frontend structure
- client/src/main.jsx wraps the app in BrowserRouter. App.jsx holds the route table.
- layouts/MainLayout.jsx renders Navbar, the current page (through Outlet) and Footer.
- pages/: Home, Login, Register, PropertyDetails, Dashboard, NotFound.
- components/: Navbar, Footer, PropertyCard.
- data/sampleProperties.js: temporary sample data, to be replaced by API data.
- services/ is reserved for Axios calls to the API.
- Routes: / (home), /login, /register, /properties/:id, /dashboard, anything else shows the 404 page.
- Brand name comes from config.js (APP_NAME). Colours come from the @theme block in index.css, used as classes like bg-brand-600 and bg-sand-100.
- Prices are shown in rupees.

## Backend structure
- server/server.js loads the environment variables, connects to MongoDB and starts the server.
- server/app.js creates the Express app, adds cors and express.json, mounts the routes, then the notFound and errorHandler middleware.
- config/db.js holds the MongoDB connection (connectDB).
- routes/ maps URLs to controller functions. controllers/ holds the request handlers. middleware/ holds shared code such as error handling. models/ will hold the Mongoose models (Milestone 4).
- Current route: GET /api/health.
- Errors are returned as JSON: {"message": "..."} with a suitable status code.

## Data models
- User: name, email (unique, lowercase), password (hashed with bcrypt in a pre-save hook), role (guest or host), timestamps. Method matchPassword compares a plain password with the stored hash.
- Property: host (ref User), title, description, location, propertyType (Apartment, House, Cottage, Room, Houseboat, Villa), pricePerNight, maxGuests, amenities (array of strings), images (array of url and publicId, for Cloudinary), timestamps.
- Booking: property (ref Property), guest (ref User), checkIn, checkOut (must be after checkIn), guests, totalPrice, status (pending, confirmed or cancelled, default pending), timestamps. Indexed on property, checkIn and checkOut for the availability check.
- Roles: guest and host. A host is a user who lists properties.
- server/scripts/testModels.js checks the models against the real database and deletes the data it creates. Run it from server/ with: node scripts/testModels.js

## Authentication
- POST /api/auth/register takes name, email, password and an optional role (guest or host). It returns id, name, email, role and a token.
- POST /api/auth/login takes email and password. A wrong email and a wrong password give the same message (401), so it does not reveal which one was wrong.
- GET /api/auth/me needs the header Authorization: Bearer <token> and returns the user without the password.
- The token is a JWT signed with JWT_SECRET and expires in 7 days. The payload holds only the user id.
- The register and login controllers reject an email or password that is not a string, which blocks NoSQL injection such as {"email": {"$gt": ""}}.
- protect (middleware/authMiddleware.js) verifies the token and puts the user in req.user. restrictTo('host') blocks other roles with 403.
- Errors use res.status(...) and next(error), and the errorHandler sends {"message": "..."}.
- server/scripts/testAuth.sh checks all of this. Run it inside server/ while the server is running: bash scripts/testAuth.sh

## Frontend authentication
- services/api.js is an Axios instance. The base URL comes from VITE_API_URL in client/.env (see client/.env.example). A request interceptor adds the saved token as a Bearer token.
- context/authContext.js holds the context and the useAuth hook. context/AuthProvider.jsx keeps the user, and has login, register and logout. The token and the user are saved in localStorage so a refresh keeps the login. (The trade-off: JavaScript on the page can read localStorage. httpOnly cookies are the more secure option in production.)
- AuthProvider wraps App in main.jsx, inside BrowserRouter.
- components/ProtectedRoute.jsx sends visitors who are not logged in to /login and remembers the page they wanted, so Login can return them there. It is used for /dashboard.
- Login and Register show the server's error message from err.response.data.message.
- The Navbar shows Log in and Sign up when logged out, and Dashboard, the user's name and Log out when logged in.

## Property API
- GET /api/properties lists all properties, newest first, with the host's name. Public.
- GET /api/properties/:id returns one property with the host's name. Public. An invalid or unknown id gives 404.
- GET /api/properties/mine lists the logged-in host's properties. It is defined before /:id so that "mine" is not read as an id.
- POST /api/properties creates a property. Needs login and the host role.
- PUT /api/properties/:id and DELETE /api/properties/:id need login and the host role, and only the host who created the property may use them (403 for anyone else).
- Status codes: 401 not logged in, 403 logged in but not allowed (a guest, or another host's listing), 404 not found, 400 missing or invalid fields.
- The controller copies only an allowed list of fields from the request (title, description, location, propertyType, pricePerNight, maxGuests, amenities). The host always comes from the login token, so a client cannot set it. This prevents mass assignment.
- Images (the images array on Property) are not handled yet. They come with Cloudinary and Multer.
- server/scripts/testProperties.sh checks all of this. Run it inside server/ while the server is running: bash scripts/testProperties.sh

## Listing pages in the client
- Home loads GET /api/properties and shows a loading message, an error message, an empty message or the grid of PropertyCard components. PropertyDetails loads GET /api/properties/:id and separates "not found" (404) from "server not reachable".
- Pages load data in useEffect with an ignore flag, so an old response cannot update the page after it has changed or unmounted.
- components/PropertyForm.jsx is used by AddProperty and EditProperty. It turns the price and guest inputs into numbers and the comma-separated amenities into an array before submitting. EditProperty loads the property first and only then renders the form, so the form starts with the saved values.
- Routes (all inside ProtectedRoute): /dashboard, /dashboard/properties/new and /dashboard/properties/:id/edit.
- The Dashboard shows "My listings" (GET /api/properties/mine) for hosts, with View, Edit and Delete (confirm first). Guests see a short message. The server enforces ownership, so editing someone else's listing returns 403.
- Prices are shown in rupees (en-IN formatting). Property fields in the client use the API names: propertyType, maxGuests, pricePerNight, and _id for the id.

## Image uploads
- Images are stored on Cloudinary. The credentials are in one setting, CLOUDINARY_URL, in server/.env (see server/.env.example for the format). The cloudinary package reads it from the environment, so config/cloudinary.js only sets secure: true. server.js loads dotenv before anything else so the variable is set before the package loads.
- middleware/uploadMiddleware.js uses Multer with memory storage: images only, up to 5 files, 5 MB each, field name "images". Files are never written to the server's disk.
- In the routes, protect and restrictTo run before uploadImages, so only logged-in hosts can send files.
- utils/cloudinaryUpload.js has uploadImageBuffer (uploads to the folder stayinyourroom and returns url and publicId) and deleteImage.
- propertyController: create and update accept multipart form data or plain JSON. Text fields are validated before any upload. If an upload or the save fails, the pictures already uploaded are removed. Update accepts new files in "images" and a JSON list of publicIds in "removeImages", with a limit of 5 pictures in total. Delete also removes the pictures from Cloudinary.
- Property.images is an array of { url, publicId } without _id.
- Multer errors and rejected files return 400 through the error handler.
- Client: PropertyForm builds a FormData with a photo picker (previews, remove and undo, same limits as the server). The Axios instance does not set a Content-Type, so the browser sets the multipart boundary.

## Search and filters
- GET /api/properties query parameters: location (case-insensitive partial match, regex characters are escaped), minPrice, maxPrice, propertyType (one of the model's allowed types), guests (maxGuests greater than or equal), checkIn and checkOut (YYYY-MM-DD, given together, checkOut after checkIn, checkIn not in the past) and sort (newest, price_asc or price_desc).
- server/utils/propertyFilters.js (buildPropertyQuery) reads and validates the values and returns a MongoDB filter and a sort order. A value that is not a string (for example a repeated parameter) or a bad value throws an error with status 400.
- Date filter: properties with a confirmed booking where booking.checkIn < checkOut and booking.checkOut > checkIn are left out. A guest can check in on the day another booking ends, and check out on the day another starts. Pending and cancelled bookings do not block dates.
- Tests: scripts/testSearch.sh (HTTP, server running), scripts/testAvailability.js (inserts and deletes its own bookings in the database).

## Search form in the client
- components/SearchForm.jsx has the fields (location, check-in, check-out, guests, property type, min and max price, sort). It checks that both dates are given, that check-out is after check-in and that the minimum price is not above the maximum, then calls onSearch with only the filled fields.
- pages/Home.jsx keeps the filters in the URL with useSearchParams and sends them to GET /api/properties. The form is given key={queryString}, so it resets when the URL changes (for example after Clear filters). The page keeps one state object { query, properties, error } and treats "loading" as "the stored query is not the current query", which avoids setting state at the start of the effect.
- The server's 400 messages are shown on the page.

## Bookings
- Decision: instant booking. A booking is confirmed when it is created. The guest or the host can cancel it. The model's pending status is not used.
- POST /api/bookings (any logged-in user) takes propertyId, checkIn, checkOut (YYYY-MM-DD) and guests. It rejects bad dates, dates in the past, more guests than maxGuests, and a host booking their own property. It returns 409 when a confirmed booking overlaps. totalPrice = nights x pricePerNight.
- Overlap rule: a confirmed booking overlaps when booking.checkIn < newCheckOut and booking.checkOut > newCheckIn. Checking in on the day another booking ends, or out on the day another starts, is allowed.
- Two guests booking at the same moment: after creating, the controller looks for an overlapping confirmed booking with a smaller _id. If one exists, the new booking is deleted and the guest gets 409, so only the first stays.
- GET /api/bookings/mine (guest view), GET /api/bookings/host (host only, with guest name and email), PATCH /api/bookings/:id/cancel (the guest or the host of the property; not for past or already cancelled bookings).
- A property with upcoming confirmed bookings cannot be deleted (400). When it is deleted, its bookings are deleted too.
- The date filter in the search (Milestone 7) uses these bookings.
- Client: components/BookingBox.jsx (on the property page: login prompt, own-property message, dates, guests, nights and total, server errors), components/BookingItem.jsx, hooks/useApiData.js (loads a list and tracks loading and error), and the Dashboard sections My bookings, Bookings on my properties and My listings.
- server/scripts/testBookings.sh checks all of this. Run it inside server/ while the server is running: bash scripts/testBookings.sh

## Account management
- PUT /api/auth/me (protected) changes the name and/or the email. Values must be text, the name cannot be empty, the email must look like an email and must not belong to another user (400 otherwise). The role cannot be changed here, and the password is never returned. The response is { id, name, email, role } without a token, because the token only holds the user id and stays valid.
- PUT /api/auth/password (protected) needs currentPassword and newPassword (at least 6 characters, different from the current one). A wrong current password returns 400, not 401. The new password is set with user.save(), so the User model's pre-save hook hashes it.
- POST /api/auth/register now also rejects an email that does not look like an email.
- Client: pages/Account.jsx has a form for name and email and a form for the password (the new password is typed twice). AuthProvider has updateUser(newData), which merges the new data into the user, saves it in localStorage and updates the state, so the Navbar shows the new name straight away. The route /dashboard/account is inside ProtectedRoute and the Navbar has an Account link.
- server/scripts/testAccount.sh checks the API. Run it inside server/ while the server is running: bash scripts/testAccount.sh
