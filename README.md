# NoteHub - AWS Powered Student Notes Sharing Platform

A modern, responsive, full-stack web application designed for students to seamlessly share and download study materials. Featuring a premium user interface and a robust cloud architecture, this platform leverages Amazon Web Services (AWS) for secure, scalable file storage and MySQL for structured data management.

## 🚀 Features

- **Dynamic Dashboard**: A visually stunning grid layout that displays uploaded study materials with micro-animations and responsive design natively built with HTML and Tailwind CSS.
- **Search & Advanced Filtering**: Instantly search notes by typing or clicking dedicated subject categories (e.g., C++, SQL, Java, Python).
- **Secure File Uploads via AWS S3**: Integrated with `@aws-sdk/client-s3`. Uploaded files are piped through Node.js Express memory storage directly onto Amazon S3, ensuring hyper-fast, CDN-powered downloads and saving local disk space.
- **Persistent MySQL Database**: Implements `mysql2` to securely manage note metadata (Titles, Subjects, Timestamps, and Public S3 File URLs) across an Amazon RDS instance.

## 🛠 Tech Stack

**Frontend:**
- HTML5
- Tailwind CSS (via CDN)
- Vanilla JavaScript
- Phosphor Icons

**Backend:**
- Node.js & Express.js
- Multer (in-memory file buffering)
- MySQL2 (Database queries)
- AWS SDK v3 (`@aws-sdk/client-s3`)

---

## 🏗 Project Architecture

- `index.html`: The core structure and Tailwind classes. Defines the Hero section, Search inputs, Grid layout, and the Upload Modal.
- `style.css`: Contains custom scrollbars and hover-animation CSS utilities.
- `main.js`: The Vanilla JS logic. It executes `fetch` API calls to our backend endpoints to dynamically hydrate the interface, parses S3 URLs to deduce file extensions, and handles FormData submission on upload. 
- `server.js`: The Express backend. Handles static file mapping, connects to the AWS S3 SDK for direct-cloud streaming, executes SQL commands via the `mysql2` connection pool, and coordinates the API responses.
- `schema.sql`: Contains the precise `CREATE TABLE` command required to set up the relational database on Amazon RDS.

---

## 💻 Local Setup & Installation

Follow these steps to run the platform locally or prepare it for a final deployment. 

### 1. Initialize the Environment
Clone the repository and install the Node server dependencies:
\`\`\`bash
npm install
\`\`\`

### 2. Configure AWS & Database Variables
Copy the provided `.env.example` file and rename it to `.env`:
\`\`\`bash
cp .env.example .env
\`\`\`
Inside the `.env` file, populate it with your active AWS IAM User keys, S3 Bucket name, and Amazon RDS credentials. Ensure your IAM user has `s3:PutObject` permissions.

### 3. Initialize the SQL Database
Using your preferred SQL Client (e.g., MySQL Workbench, DBeaver, or via the terminal), connect to your SQL (RDS) instance and execute the schema initialization:
\`\`\`sql
CREATE TABLE IF NOT EXISTS notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    subject VARCHAR(100) NOT NULL,
    file_url TEXT NOT NULL,
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 4. Run the Server
Launch the backend server:
\`\`\`bash
node server.js
\`\`\`
Once running, navigate to `http://localhost:3000` in your browser. 

---

## 📡 API Reference

### `GET /api/notes`
Fetches all uploaded notes from the database, ordered chronologically. Returns detailed JSON containing note IDs, Titles, Subjects, Upload Dates, and their dynamically generated Public AWS S3 URLs.

### `POST /api/upload`
Expects `multipart/form-data` containing:
- `title` (String)
- `subject` (String)
- `file` (File object)

**Workflow**: 
1. `multer` intercepts the file into an RAM memory buffer.
2. The buffer is injected into the AWS S3 bucket via `PutObjectCommand`.
3. An S3 Public URL is formatted.
4. The URL and Metadata are `INSERT` injected into the AWS RDS MySQL database.
5. Returns a `201 Created` confirmation.

---

## 💡 Notes for final deployment
* Make sure your Amazon S3 bucket policy is configured for `PublicRead` or you have configured appropriate CORS settings to allow file downloads if hosting outside localhost.
* During production, remember to change any static HTTP references to HTTPS to prevent mixed content warnings on secure domains.
