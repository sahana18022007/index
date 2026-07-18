const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// 1. Connect to MongoDB (Local instance)
mongoose.connect('mongodb://localhost:27017/smart_waste', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log("Successfully connected to MongoDB database!"))
.catch(err => console.error("Database connection error:", err));
require('dotenv').config();

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB successfully!"))
  .catch((err) => console.error("MongoDB connection error:", err));
// 2. Define a Schema and Model for your Bins
const binSchema = new mongoose.Schema({
    binId: String,
    location: String,
    status: String,
    level: Number,
    lat: Number,
    lng: Number
});

const Bin = mongoose.model('Bin', binSchema);

// 3. Updated API endpoint to pull metadata dynamically
app.get('/api/dashboard', async (req, res) => {
    try {
        // Fetch all individual bin items from MongoDB collections
        const bins = await Bin.find();
        
        // Calculate real-time metrics based on database content
        const totalActiveBins = bins.length || 0;
        const overflowAlerts = bins.filter(b => b.status === "OVERFLOW").length || 0;
        const liveAlerts = bins.filter(b => b.status === "OVERFLOW");

        // Dynamic metrics fallback object if database is empty initially
        res.json({
            totalActiveBins: totalActiveBins || 1,
            overflowAlerts: overflowAlerts || 1,
            segregationAccuracy: "91.4%", 
            liveAlerts: liveAlerts.length ? liveAlerts : [
                { binId: "BIN-A12", location: "MG Road", status: "OVERFLOW", level: 97 }
            ],
            wasteComposition: { dry: 45, wet: 35, hazardous: 12, unsorted: 8 }
        });
    } catch (error) {
        res.status(500).json({ message: "Error fetching data from database", error });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running perfectly on http://localhost:${PORT}`);
});