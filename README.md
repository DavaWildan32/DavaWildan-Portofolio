# Portfolio Backend API System

Welcome to the backend system for your personal portfolio website! This project is a production-ready, highly secure, and well-commented Node.js & Express.js backend. It handles contact form submissions, saves them to a MongoDB database, sends automatic email notifications/auto-replies via Nodemailer, enforces rate-limiting, and sanitizes input data to prevent security vulnerabilities.

---

## Folder Structure

The project follows a clean MVC-style design pattern to keep the codebase modular, easy to understand, and easy to maintain:

```text
portfolio-backend/
├── config/
│   ├── db.js                 # MongoDB connection logic using Mongoose
│   └── mailer.js             # Nodemailer configuration and email templates
├── controllers/
│   └── contactController.js  # Main route handling logic for database writes & email triggers
├── middleware/
│   ├── errorHandler.js       # Centralized handler for catching and formatting application errors
│   ├── rateLimiter.js        # Restricts requests from specific IPs to prevent automated spam
│   └── validator.js          # Input validations and XSS sanitizations
├── models/
│   └── ContactMessage.js     # MongoDB schema definition for form messages
├── routes/
│   └── api.js                # Maps GET/POST HTTP endpoints to controller functions
├── .env.example              # Template containing all configurable environment variables
├── package.json              # List of dependencies, versions, and runner scripts
├── server.js                 # Initial entrypoint that mounts and boots the server
└── README.md                 # Complete documentation and deployment guide
```

---

## Local Setup & Quick Start Guide

Follow these simple steps to run the backend server locally on your development machine.

### Prerequisites
- [Node.js](https://nodejs.org/) installed (v16.0.0 or higher is recommended)
- [MongoDB](https://www.mongodb.com/) installed and running locally, or a free [MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database) cloud database.

### Step 1: Install Dependencies
Open your terminal, navigate into the project directory, and run:
```bash
npm install
```

### Step 2: Set Up Environment Variables
Create a file named `.env` in the root of the project and copy the template values from `.env.example`:
```bash
cp .env.example .env
```
Open the `.env` file and customize the variables:
- **`MONGODB_URI`**: Set to `mongodb://127.0.0.1:27017/portfolio` for a local MongoDB database.
- **`SMTP_USER`** and **`SMTP_PASS`**: Fill in your email SMTP authentication details if you want real emails to be sent. If left as default, the backend will **automatically generate a temporary Ethereal test SMTP account** and print a clickable web link in the console to inspect sent emails!

### Step 3: Run the Server
You can run the server in development mode (which automatically restarts the application whenever you make code changes) using:
```bash
npm run dev
```

Alternatively, you can run in production mode using:
```bash
npm start
```

Your server will boot and be accessible at: `http://localhost:5000`

---

## API Endpoints

### 1. API Health Check
- **Endpoint**: `GET /api/health`
- **Description**: Verifies if the backend is operating, calculates system uptime, and reports the state of your database connection.
- **Response**:
```json
{
  "success": true,
  "status": "Healthy",
  "timestamp": "2026-05-26T13:45:00.000Z",
  "uptime": "12.45s",
  "database": "Connected",
  "environment": "development"
}
```

### 2. Contact Form Submission
- **Endpoint**: `POST /api/contact`
- **Headers**: `Content-Type: application/json`
- **Body**:
```json
{
  "name": "Alex Mercer",
  "email": "alex@example.com",
  "message": "Hi, I would love to collaborate on a new project!"
}
```
- **Response (Success)**:
```json
{
  "success": true,
  "message": "Your message has been sent successfully. We will be in touch shortly!",
  "data": {
    "id": "6440f3b49...",
    "name": "Alex Mercer",
    "createdAt": "2026-05-26T13:45:05.123Z"
  }
}
```

---

## Connecting Your Frontend to the Backend

Integrating your HTML/CSS/JS frontend contact form with this API is simple. Use the modern JavaScript standard `fetch` API. Here is a complete code snippet:

```html
<!-- HTML contact form -->
<form id="contactForm">
  <input type="text" id="name" placeholder="Your Name" required>
  <input type="email" id="email" placeholder="Your Email Address" required>
  <textarea id="message" placeholder="Your Message" required></textarea>
  <button type="submit" id="submitBtn">Send Message</button>
  <div id="statusMessage"></div>
</form>

<script>
  const contactForm = document.getElementById('contactForm');
  const statusMessage = document.getElementById('statusMessage');
  const submitBtn = document.getElementById('submitBtn');

  // Configure target URL (change to your production URL after deployment)
  const API_URL = 'http://localhost:5000/api/contact';

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Clear previous status
    statusMessage.innerText = '';
    submitBtn.disabled = true;
    submitBtn.innerText = 'Sending...';

    const formData = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      message: document.getElementById('message').value
    };

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        statusMessage.style.color = '#00aa55';
        statusMessage.innerText = result.message;
        contactForm.reset();
      } else {
        // Handle validation errors or server errors returned by our backend
        statusMessage.style.color = '#ff3333';
        if (result.errors) {
          // If express-validator errors exist, display the first error message
          statusMessage.innerText = `Error: ${result.errors[0].message}`;
        } else {
          statusMessage.innerText = `Error: ${result.message || 'Failed to send message.'}`;
        }
      }
    } catch (err) {
      statusMessage.style.color = '#ff3333';
      statusMessage.innerText = 'Unable to connect to the backend server. Please try again later.';
      console.error('Connection error:', err);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerText = 'Send Message';
    }
  });
</script>
```

---

## How to Create Clickable Social Buttons

Dynamic communication links let your portfolio visitors contact you instantly on their favorite messaging platform without completing a form.

### 1. Dynamic WhatsApp Button
To let users initiate a WhatsApp chat with you, use the `https://wa.me/` standard. You can pre-fill the message they will send to you to make it even easier!
* **Link Structure**: `https://wa.me/<country-code><phonenumber>?text=<url-encoded-message>`
* **Rule**: Do NOT include leading zeros, plus signs, brackets, or hyphens in the phone number.
* **Example**:
  - Phone: `+1 (555) 019-2834` (US Country Code `1`)
  - URL-safe pre-filled message: `"Hi! I viewed your portfolio and would like to connect."`
  - Resulting link:
    ```html
    <a href="https://wa.me/15550192834?text=Hi!%20I%20viewed%20your%20portfolio%20and%20would%20like%20to%20connect." target="_blank" rel="noopener noreferrer">
      Chat on WhatsApp
    </a>
    ```

### 2. Gmail / Email Button
To let users compose an email directly using their default desktop or web-based email program, use a `mailto:` link. You can pre-fill the subject and body.
* **Link Structure**: `mailto:<email-address>?subject=<url-encoded-subject>&body=<url-encoded-body>`
* **Example**:
  - Email: `example@email.com`
  - Pre-filled Subject: `"Inquiry from Portfolio"`
  - Resulting link:
    ```html
    <a href="mailto:example@email.com?subject=Inquiry%20from%20Portfolio&body=Hello,%20I'd%20love%20to%20get%20in%20touch!" class="gmail-btn">
      Email Me directly
    </a>
    ```

---

## Deployment Steps

When ready, you can host your backend on several popular platforms for free or very low costs.

### Render Deployment (Recommended for backend servers)
1. Sign up on [Render](https://render.com/) and connect your GitHub repository.
2. Click **New** > **Web Service**.
3. Choose your repository.
4. Set the following configurations:
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Click **Advanced** and add your environment variables:
   - `PORT`: `5000` (Render will automatically override this)
   - `MONGODB_URI`: Connect your MongoDB Atlas Connection String.
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `OWNER_EMAIL`, `SENDER_EMAIL`.
   - `FRONTEND_URL`: Set this to your frontend URL (e.g. `https://myportfolio.com`) for secure CORS.
6. Click **Deploy Web Service**.

### Vercel Deployment (Serverless Functions)
Vercel is primarily built for static frontends, but can host serverless API endpoints.
1. Create a `vercel.json` file in the root folder:
   ```json
   {
     "version": 2,
     "builds": [
       { "src": "server.js", "use": "@vercel/node" }
     ],
     "routes": [
       { "src": "/(.*)", "dest": "server.js" }
     ]
   }
   ```
2. Ensure MongoDB connection is initialized outside of server boot or uses a shared pool, since serverless boots on demand.
3. Install Vercel CLI locally via `npm i -g vercel` or import the GitHub repository in the Vercel Dashboard.
4. Add environment variables in the project settings on Vercel.
5. Deploy.

### Railway Deployment (Quick and robust)
1. Sign up on [Railway.app](https://railway.app/).
2. Create a **New Project** and select **Deploy from GitHub repo**.
3. Add your repository.
4. Go to **Variables** tab of the service and click **Bulk Import** to copy-paste the contents of `.env` directly.
5. Railway will automatically detect the `package.json` file, install dependencies, and run `npm start`.

---

## Future Expansions & Advanced Features

### 1. Spam Prevention Ideas
If you experience a large volume of spam submissions despite our rate limiter, consider adding these techniques:
* **Honeypot Field**: Add an invisible input field in your frontend HTML contact form using CSS (e.g. `display: none;`). Real users will not see it, so they will leave it blank. Automated spam bots will fill it in. On the backend, if `req.body.honeypot` contains any content, instantly return a 200 OK success message but **silently discard** the request without storing or sending email notification.
* **Google reCAPTCHA / Cloudflare Turnstile**: Integrate a free reCAPTCHA widget in your frontend. Upon form submission, verify the token returned by the widget by making a server-to-server request from the backend to the Google reCAPTCHA API before storing the message.

### 2. Admin Dashboard Suggestions
As your portfolio grows, you may want an admin dashboard to manage your inquiries:
* **Admin Login Route**: Create dynamic JWT authentication (JSON Web Tokens) or session cookies for security.
* **Secure GET `/api/admin/messages`**: Add a route that returns a list of all contact form messages stored in MongoDB, sorted by the latest submission.
* **Status Updates**: Add an option in MongoDB (e.g. `status: { type: String, default: 'unread' }`) so you can mark messages as 'read', 'archived', or 'replied' directly from the panel.
