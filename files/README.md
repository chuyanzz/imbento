# Inventory Management System
A simple and modern inventory system built with React and PHP.

## Features
- ✅ Add, Edit, Delete inventory items
- ✅ View all inventory items in a table
- ✅ Track product name, description, quantity, and price
- ✅ Calculate total inventory value
- ✅ Color-coded quantity indicators (low/medium/high stock)
- ✅ Responsive design with Tailwind CSS
- ✅ RESTful API with PHP backend
- ✅ MySQL database for data persistence

## Prerequisites
- PHP 7.4 or higher
- MySQL 5.7 or higher
- Node.js and npm (for React development)
- Web server (Apache/Nginx) or PHP built-in server

## Installation

### 1. Database Setup
1. Create the database and table:
   ```bash
   mysql -u root -p < setup.sql
   ```
   
   Or manually execute the SQL commands:
   - Create database: `inventory_db`
   - Create table: `inventory`
   - The setup.sql file includes sample data

2. Update database credentials in `api.php` if needed:
   ```php
   $host = 'localhost';
   $dbname = 'inventory_db';
   $username = 'root';
   $password = '';
   ```

### 2. PHP Backend Setup
1. Place `api.php` in your web server directory:
   ```
   /var/www/html/inventory/api.php  (Linux/Apache)
   C:\xampp\htdocs\inventory\api.php  (Windows/XAMPP)
   ```

2. Start your web server or use PHP built-in server:
   ```bash
   php -S localhost:8000
   ```

3. Test the API:
   ```
   http://localhost/inventory/api.php
   ```

### 3. React Frontend Setup

#### Option A: Using Create React App (Recommended for development)
1. Create a new React app:
   ```bash
   npx create-react-app inventory-frontend
   cd inventory-frontend
   ```

2. Install Lucide icons:
   ```bash
   npm install lucide-react
   ```

3. Copy `InventorySystem.jsx` to `src/InventorySystem.jsx`

4. Update `src/App.js`:
   ```jsx
   import InventorySystem from './InventorySystem';
   
   function App() {
     return <InventorySystem />;
   }
   
   export default App;
   ```

5. Update the API URL in `InventorySystem.jsx` to match your backend:
   ```javascript
   const API_URL = 'http://localhost/inventory/api.php';
   // or for PHP built-in server:
   // const API_URL = 'http://localhost:8000/api.php';
   ```

6. Start the development server:
   ```bash
   npm start
   ```

#### Option B: Using Vite (Faster alternative)
1. Create a new Vite project:
   ```bash
   npm create vite@latest inventory-frontend -- --template react
   cd inventory-frontend
   npm install
   npm install lucide-react
   ```

2. Follow the same steps as Option A to copy and configure files

3. Start development:
   ```bash
   npm run dev
   ```

## API Endpoints

### GET /api.php
Get all inventory items
```bash
curl http://localhost/inventory/api.php
```

### GET /api.php/{id}
Get a specific item
```bash
curl http://localhost/inventory/api.php/1
```

### POST /api.php
Create a new item
```bash
curl -X POST http://localhost/inventory/api.php \
  -H "Content-Type: application/json" \
  -d '{"name":"New Item","description":"Description","quantity":10,"price":29.99}'
```

### PUT /api.php/{id}
Update an existing item
```bash
curl -X PUT http://localhost/inventory/api.php/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Item","description":"New Description","quantity":15,"price":39.99}'
```

### DELETE /api.php/{id}
Delete an item
```bash
curl -X DELETE http://localhost/inventory/api.php/1
```

## Project Structure
```
inventory-system/
├── api.php              # PHP backend API
├── setup.sql            # Database setup script
├── InventorySystem.jsx  # React frontend component
└── README.md            # This file
```

## Database Schema
```sql
inventory (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    quantity INT NOT NULL DEFAULT 0,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
)
```

## Configuration

### CORS Settings
The API includes CORS headers to allow cross-origin requests. If you need to restrict access, modify the headers in `api.php`:
```php
header('Access-Control-Allow-Origin: http://localhost:3000');
```

### API URL
Make sure to update the API_URL constant in `InventorySystem.jsx` to match your backend location:
```javascript
const API_URL = 'http://localhost/inventory/api.php';
```

## Troubleshooting

### CORS Errors
- Ensure CORS headers are properly set in `api.php`
- Check that the API URL in the React app matches your backend

### Database Connection Issues
- Verify MySQL is running
- Check database credentials in `api.php`
- Ensure the database and table exist

### 404 Errors on API Calls
- Check Apache mod_rewrite is enabled
- Verify the API file path is correct
- For PHP built-in server, use: `php -S localhost:8000 api.php`

### React Build Issues
- Clear npm cache: `npm cache clean --force`
- Delete node_modules and reinstall: `rm -rf node_modules package-lock.json && npm install`

## Production Deployment

### Backend
1. Use a production web server (Apache/Nginx)
2. Enable HTTPS
3. Restrict CORS to your frontend domain
4. Use environment variables for database credentials
5. Add authentication/authorization

### Frontend
1. Build the React app:
   ```bash
   npm run build
   ```
2. Deploy the `build` folder to your web server
3. Update API_URL to production endpoint

## Security Considerations
⚠️ This is a simple example system. For production use, consider:
- Adding authentication and authorization
- Using prepared statements (already implemented)
- Validating and sanitizing all inputs
- Implementing rate limiting
- Using HTTPS
- Storing sensitive credentials in environment variables
- Adding logging and monitoring

## Future Enhancements
- User authentication
- Search and filter functionality
- Export to CSV/PDF
- Image uploads for products
- Barcode scanning
- Low stock alerts
- Multi-user support with roles

## License
Free to use for learning and personal projects.

## Support
For issues or questions, please review the troubleshooting section or check the code comments.
