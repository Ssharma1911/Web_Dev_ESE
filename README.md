# CampusConnect

## Run on Windows

1. Install Node.js and MongoDB Community Server.
2. Make sure the MongoDB service is running.
3. Extract the project folder.
4. Double-click `run.bat`.
5. Wait for the browser to open at http://localhost:5173.

On first run, the launcher installs the project dependencies and creates the local server configuration if it is missing. Keep both terminal windows open while using the app. Close those windows to stop it.

To make a smaller shareable archive, double-click `package-for-sharing.bat`, send `FindIt-share.zip`, and have your friend extract it and double-click `run.bat`. The archive excludes dependencies, generated files, local environment files, and uploaded files.

The backend uses the local MongoDB database `findit` at `mongodb://127.0.0.1:27017/findit`. Each computer stores its own data unless it is configured to connect to a shared database.

To use the administrator pages, create an admin account once: open a terminal in `server`, run `npm run create-admin`, and follow the prompts. Students can create their own accounts from the website.

For manual startup, copy `server\.env.example` to `server\.env`, then run `npm start` in `server` and `npm run dev` in `client`.
