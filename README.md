# KnowledgeMap-System

A web-based multimodal mind mapping note system that allows embedding text, images, videos, and various file types (PDF, Word, Excel, etc.) into nodes, integrating knowledge structuring with file management.

KnowledgeMap is a modern web-based mind mapping note system designed to go beyond traditional tools.

Unlike conventional mind mapping software, each node in KnowledgeMap acts as a container that can store:

- Rich text notes
- Images
- Videos
- Documents (PDF, Word, Excel, etc.)
- External links

This project aims to integrate knowledge structuring with file management, providing a more powerful and flexible way to organize information.

---

## Tech Stack

### Frontend
- **React 18** - Modern React with Hooks
- **Vite** - Fast build tool and dev server
- **TailwindCSS** - Utility-first CSS framework
- **React Flow** - Interactive node-based UI library for mind mapping
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Lucide React** - Icon library

### Backend
- **Node.js** + **Express** - Server framework
- **MongoDB** + **Mongoose** - Database and ODM
- **JWT** - Authentication
- **Bcrypt.js** - Password hashing
- **Multer** - File upload handling
- **Express Validator** - Request validation

---

## Project Structure

```
KnowledgeMap-System/
├── client/                          # Frontend React application
│   ├── src/
│   │   ├── components/             # Reusable components
│   │   │   └── CustomNode.jsx      # Custom node for React Flow
│   │   ├── pages/                  # Page components
│   │   │   ├── Login.jsx           # Login page
│   │   │   ├── Register.jsx        # Registration page
│   │   │   ├── MindMapList.jsx     # Mind map list/dashboard
│   │   │   └── MindMapEditor.jsx   # Main editor with React Flow
│   │   ├── services/               # API services
│   │   │   └── api.js              # Axios configuration and API calls
│   │   ├── utils/                  # Utility functions
│   │   │   └── auth.js             # Auth helpers and utilities
│   │   ├── App.jsx                 # Main App with routing
│   │   ├── main.jsx                # React entry point
│   │   └── index.css               # Global styles with Tailwind
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── server/                          # Backend Express application
│   ├── src/
│   │   ├── models/                 # Mongoose models
│   │   │   ├── User.js             # User model
│   │   │   └── MindMap.js          # MindMap and Node models
│   │   ├── routes/                 # API routes
│   │   │   ├── auth.js             # Authentication routes (login/register)
│   │   │   ├── mindmaps.js         # MindMap CRUD routes
│   │   │   └── files.js            # File upload routes
│   │   ├── middleware/             # Express middleware
│   │   │   ├── auth.js             # JWT authentication middleware
│   │   │   └── errorHandler.js     # Global error handler
│   │   └── index.js                # Express server entry point
│   ├── uploads/                     # File storage directory
│   ├── package.json
│   └── .env                         # Environment variables
│
├── .gitignore
└── README.md
```

---

## Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (running locally or MongoDB Atlas connection string)

---

## Installation

### 1. Clone or navigate to the project

```bash
cd KnowledgeMap-System
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Install frontend dependencies

```bash
cd ../client
npm install
```

### 4. Configure environment variables

Navigate to the server directory and configure the `.env` file:

```bash
cd ../server
```

The `.env` file already exists with default values. Update it if needed:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/knowledgemap
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

**Important:** 
- Change `JWT_SECRET` to a secure random string in production
- Update `MONGODB_URI` if your MongoDB is running on a different host/port or using MongoDB Atlas

---

## Running the Application

### Start MongoDB

Make sure MongoDB is running locally. If you have MongoDB installed as a service, it should already be running.

Or start MongoDB manually:

```bash
mongod
```

### Start the Backend Server

```bash
cd server
npm run dev
```

The server will start on `http://localhost:5000`

You should see:
- "Connected to MongoDB successfully"
- "Server is running on port 5000"

### Start the Frontend Development Server

Open a new terminal window/tab:

```bash
cd client
npm run dev
```

The frontend will start on `http://localhost:3000`

---

## Access the Application

1. Open your browser and go to `http://localhost:3000`
2. You will be redirected to the login page
3. Click "Sign up" to create a new account
4. After registration, you'll be redirected to the mind maps dashboard
5. Click "New Map" to create your first mind map
6. Start creating nodes and adding content!

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info (protected)

### Mind Maps
- `GET /api/mindmaps` - Get all mind maps for user (protected)
- `POST /api/mindmaps` - Create a new mind map (protected)
- `GET /api/mindmaps/:id` - Get single mind map by ID (protected)
- `PUT /api/mindmaps/:id` - Update mind map (protected)
- `DELETE /api/mindmaps/:id` - Delete mind map (protected)

### Files
- `POST /api/files/upload` - Upload single file (protected)
- `POST /api/files/upload-multiple` - Upload multiple files (protected)
- `DELETE /api/files/:filename` - Delete file (protected)
- `GET /uploads/:filename` - Access uploaded files (public)

---

## Features

### User Authentication
- User registration with username, email, and password
- User login with JWT token authentication
- Protected routes that require valid JWT token

### Mind Map Management
- Create new mind maps with title and description
- View all mind maps in a dashboard
- Edit existing mind maps
- Delete mind maps

### Node Operations
- Create nodes with titles
- Add child nodes to any node
- Delete nodes (with all descendants)
- Drag nodes around the canvas
- Connect nodes visually

### Node Content
Each node can contain:
- **Text notes** - Rich text content
- **Files** - Upload images, PDFs, documents, etc.
  - Images displayed directly
  - PDFs shown in iframe
  - Other files provide download links
- **Links** - External web links

### Visualization
- Interactive canvas powered by React Flow
- Mini map for navigation
- Zoom controls
- Grid background
- Selected node highlighting

---

## Data Model Design

### User Model
```javascript
{
  username: String,    // Unique, 3-30 chars
  email: String,       // Unique, valid email format
  password: String     // Hashed with bcrypt, min 6 chars
}
```

### MindMap Model
```javascript
{
  userId: ObjectId,    // Reference to User
  title: String,       // Mind map title, max 100 chars
  description: String, // Optional description, max 500 chars
  nodes: Map,          // Key-value map of Node objects
  rootNodeId: String   // ID of root node
}
```

### Node Structure (stored in MindMap.nodes Map)
```javascript
{
  id: String,                    // Unique node ID
  title: String,                 // Node display title
  position: { x: Number, y: Number },  // Canvas coordinates
  children: [String],            // Array of child node IDs
  content: {
    text: String,                // Text notes
    files: [{                     // Array of attached files
      id: String,
      name: String,
      url: String,
      type: String,              // MIME type
      size: Number,              // File size in bytes
      uploadedAt: Date
    }],
    links: [{                     // Array of external links
      id: String,
      title: String,
      url: String
    }]
  }
}
```

---

## Development

### Backend Development
The backend uses Nodemon for auto-reload during development. Any changes to server files will automatically restart the server.

```bash
cd server
npm run dev
```

### Frontend Development
Vite provides hot module replacement (HMR), so changes to frontend files are reflected instantly in the browser.

```bash
cd client
npm run dev
```

### Building for Production

#### Build Backend
The backend doesn't require building - just deploy the `server` directory.

#### Build Frontend
```bash
cd client
npm run build
```

This creates an optimized `dist` folder that can be served by any static file server.

---

## Important Notes

1. **Security**: The default `JWT_SECRET` in `.env` is for development only. Change it to a secure random string in production.

2. **File Uploads**: Files are stored locally in `server/uploads/`. For production, consider using cloud storage (S3, etc.) instead.

3. **CORS**: The backend is configured to accept requests from `http://localhost:3000`. Update the CORS origin in `server/src/index.js` for production.

4. **MongoDB**: The default connection string is `mongodb://localhost:27017/knowledgemap`. Update this if using a remote MongoDB instance.

5. **Upload Limits**: Maximum file size is set to 50MB. Adjust in `server/src/routes/files.js` if needed.

---

## Troubleshooting

### MongoDB Connection Issues
- Make sure MongoDB is running
- Check if MongoDB is running on the default port (27017)
- Verify your `MONGODB_URI` in `.env`

### Port Already in Use
- If port 5000 or 3000 is already in use:
  - For backend: Change `PORT` in `.env`
  - For frontend: Change `port` in `vite.config.js` and update CORS in backend

### File Upload Issues
- Check that `server/uploads/` directory exists and is writable
- Verify file size doesn't exceed 50MB limit
- Check that the file type is allowed

---

## License

MIT License
