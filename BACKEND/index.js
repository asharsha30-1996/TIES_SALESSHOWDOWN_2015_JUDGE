// // Import required modules
// const express = require('express');
// const bodyParser = require('body-parser');
// const mongodb = require('mongodb');
// const path=require('path');
// const dotenv=require('dotenv')
// const cors = require('cors');
// // Create an instance of Express
// const app = express();

// // Middleware for parsing JSON request bodies
// app.use(bodyParser.json());
// app.use(cors());
// app.use((req, res, next) => {
//   res.setHeader('Access-Control-Allow-Origin', '*'); // Allow requests from any origin
//   res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
//   res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
//   next();
// });

// // Establish connection to MongoDB
// const url = "mongodb+srv://asharshavardhana96:$SaiMurugan1996@cluster0.um7863l.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
// const dbName = "test"; // Replace with your database name
// mongodb.MongoClient.connect(url, { useUnifiedTopology: true })
//   .then(client => {
//     console.log('MongoDB connected successfully');
//     const db = client.db(dbName);
    
//     // Pass the database connection to routes
//     app.use('/api', require('./routes/roomRoutes')(db)); // Pass db connection to roomRoutes
//     app.use('/api', require('./routes/studentRoutes')(db)); // Pass db connection to studentRoutes
//   })
//   .catch(error => {
//     console.error('Error connecting to MongoDB:', error);
//   });

//   //deployment

//   //__dirname=path.resolve();
//   if (process.env.NODE_ENV=='production'){
//     app.use(express.static(path.join(__dirname, '..', 'FRONTEND', 'build')));

//     app.get('*',(req,res)=>{
//      res.sendFile(path.resolve(__dirname, '..', 'FRONTEND', 'build', 'index.html'))
//     });
//   }

// // Start the server
// const PORT = process.env.PORT || 4000;
// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });

// Import required modules
const express = require('express');
const bodyParser = require('body-parser');
const mongodb = require('mongodb');
const path = require('path');
const dotenv = require('dotenv');
const cors = require('cors');

// Create an instance of Express
const app = express();

// Middleware for parsing JSON request bodies
app.use(bodyParser.json());
app.use(cors());
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

// Establish connection to MongoDB
const url = process.env.MONGODB_URI || "mongodb+srv://asharshavardhana96:$SaiMurugan1996@cluster0.um7863l.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
const dbName = "test";

mongodb.MongoClient.connect(url, { useUnifiedTopology: true })
  .then(client => {
    console.log('MongoDB connected successfully');
    const db = client.db(dbName);
    
    // ===== API ROUTES MUST COME FIRST =====
    app.use('/api', require('./routes/roomRoutes')(db));
    app.use('/api', require('./routes/studentRoutes')(db));
    
    // ===== STATIC FILES COME AFTER API ROUTES =====
    // deployment
    if (process.env.NODE_ENV === 'production') {
      app.use(express.static(path.join(__dirname, '..', 'FRONTEND', 'build')));
      
      app.get('*', (req, res) => {
        res.sendFile(path.resolve(__dirname, '..', 'FRONTEND', 'build', 'index.html'));
      });
    }
    
    // Start the server AFTER routes are set up
    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch(error => {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1); // Exit if can't connect to DB
  });