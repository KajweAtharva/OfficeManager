# OfficeHub

OfficeHub is a full-stack office management system built with Node.js, Express, MongoDB, and EJS.  
It allows organizations to manage departments and employees with authentication, authorization, and a clean UI.

---

## Features

### Authentication & Authorization
- User registration and login
- Session-based authentication
- Only logged-in users can:
  - Create
  - Edit
  - Delete departments and employees
- Non-logged-in users can view data only

---

### Departments
- Create, edit, and delete departments
- View:
  - Department name
  - Description
  - Number of employees
- Click a department to view all employees under it

---

### Employees
- Create, edit, and delete employees
- Assign:
  - Department
  - Supervisor (optional)
- Store location details:
  - Country
  - State
  - City
- Search employees
- Pagination support
- Supervisor field supports null values

---

### User Interface
- EJS templating
- Reusable partials
- Pagination UI (Previous / Next)
- Search and filters
- Custom SVG logo
- Responsive layout using CSS

---

## Tech Stack

- Backend: Node.js, Express
- Frontend: EJS, CSS
- Database: MongoDB with Mongoose
- Authentication: express-session, connect-mongo
- Other tools:
  - method-override
  - dotenv
  - MongoDB Atlas

---

## Project Structure

```txt
officemanager1/
│
├── models/          # Mongoose models
├── routes/          # API and UI routes
├── views/           # EJS templates
│   ├── departments/
│   ├── employees/
│   ├── auth/
│   └── partials/
├── public/
│   └── stylesheets/
├── middleware/
├── db.js
├── app.js
└── README.md
