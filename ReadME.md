# WINTERTHON | Master Writer

WINTERTHON | Master Writer is a minimal, distraction-free web-based writing application designed to help users write with focus, clarity, and continuity. The project is built with a strong emphasis on simplicity, autosave reliability, and secure session-based writing, making it suitable for long answers, exam preparation, and serious content drafting.

---

## Features

### User Management
- Secure user registration and login
- Passwords stored using hashed encryption
- Unique username and email enforcement

### Writing Sessions
- Create multiple writing documents per user
- Each document includes:
  - Title
  - Content
  - Creation timestamp
  - Update timestamp
- Autosave while typing
- Manual save support
- Open existing documents
- Delete documents with confirmation
- Optional open by document ID

### Editor Experience
- Clean, elegant, distraction-free editor
- Text formatting support
- Table support with row and column controls
- Alignment, spacing, and border controls
- Stylish popup-based document selector

### Tracking and Security
- Device information tracking
- IP address logging
- Session-based authentication
- Users can access only their own documents

---

## Tech Stack

### Frontend
- HTML5
- CSS3
- Vanilla JavaScript
- Remix Icons

### Backend
- Java (Servlets)
- JDBC
- Apache Tomcat

### Database
- MySQL 8+

---

## Database Schema

### users
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

### writing_sessions
```sql
CREATE TABLE writing_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) DEFAULT 'Untitled',
  content LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  device_info VARCHAR(255),
  ip_address VARCHAR(45),
  is_active TINYINT(1) DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```
###Directory Structure
```
winterthon/
│
├── src/main/java/
│   ├── com.winterthon.servlet/
│   │   ├── LoginServlet.java
│   │   ├── RegisterServlet.java
│   │   ├── SaveDocumentServlet.java
│   │   ├── LoadDocumentServlet.java
│   │   ├── DeleteDocumentServlet.java
│   │
│   ├── com.winterthon.dao/
│   │   ├── UserDAO.java
│   │   ├── WritingSessionDAO.java
│   │
│   ├── com.winterthon.model/
│   │   ├── User.java
│   │   ├── WritingSession.java
│
├── webapp/
│   ├── editor.html
│   ├── login.html
│   ├── register.html
│   ├── css/
│   │   └── editor.css
│   ├── js/
│   │   └── editor.js
│
└── README.md
```
###Team members
1. Chilakamarri Krishna Panchajanya
2. Diviti Nagaraju
3. Bethi Akhil
4. Karampuri Sathyanarayana
