const stationService = require('../services/stationService');

class StationController {
    // Create a new station
    async createStation(req, res) {
        try {
            const { name, companyName, ownerType, address, city, state, zipCode, latitude, longitude, totalSlots, contact } = req.body;
            console.log("Request body:", req.body);
            const newStation = await stationService.createStation({
                name,
                companyName,
                ownerType,
                address,
                city,
                state,
                zipCode,
                latitude,
                longitude,
                totalSlots,
                availableSlots: totalSlots,
                contact,
                user: req.user
            });
            return res.status(201).json({ success: true, message: 'Station created successfully', data: newStation });
        } catch (error) {
            return res.status(400).json({ success: false, message: error.message });
        }
    }

    // Get all stations
    async getAllStations(req, res) {
        try {
            const stations = await stationService.getAllStations();
            return res.status(200).json({ success: true, message: 'Stations retrieved successfully', data: stations });
        } catch (error) {
            return res.status(400).json({ success: false, message: error.message });
        }
    }

    // Get a station by ID
    async getStationById(req, res) {
        try {
            const { id } = req.params;
            const station = await stationService.getStationById(id);
            if (!station) {
                return res.status(404).json({ success: false, message: 'Station not found' });
            }
            return res.status(200).json({ success: true, message: 'Station retrieved successfully', data: station });
        } catch (error) {
            return res.status(400).json({ success: false, message: error.message });
        }
    }

    // Update a station
    async updateStation(req, res) {
        try {
            const { id } = req.params;
            const updatedData = req.body;
            const updatedStation = await stationService.updateStation(id, updatedData);
            if (!updatedStation) {
                return res.status(404).json({ message: 'Station not found' });
            }
            return res.status(200).json({ message: 'Station updated successfully', data: updatedStation });
        } catch (error) {
            return res.status(400).json({ message: error.message });
        }
    }

    // Delete a station
    async deleteStation(req, res) {
        try {
            const { id } = req.params;
            const deletedStation = await stationService.deleteStation(id);
            if (!deletedStation) {
                return res.status(404).json({ message: 'Station not found' });
            }
            return res.status(200).json({ message: 'Station deleted successfully' });
        } catch (error) {
            return res.status(400).json({ message: error.message });
        }
    }

    // Get stations by location (latitude and longitude) and text search
    async getStationsByLocation(req, res) {
        try {
            console.log("Request body:", req.body);
            const { latitude, longitude, radius, searchQuery } = req.body;
            // If neither location nor searchQuery is provided, return empty
            if (!latitude && !longitude && !searchQuery) {
                return res.status(400).json({ success: false, message: 'Location or search term is required' });
            }
            const stations = await stationService.searchStations(latitude, longitude, radius || 100, searchQuery);
            return res.status(200).json({ success: true, message: 'Stations retrieved successfully', data: stations });
        } catch (error) {
            return res.status(400).json({ success: false, message: error.message });
        }
    }

    // Get stations belonging to logged-in owner
    async getOwnerStations(req, res) {
        try {
            const ownerId = req.user.userId;
            const stations = await stationService.getStationsByOwner(ownerId);
            return res.status(200).json({ success: true, message: 'Owner stations retrieved successfully', data: stations });
        } catch (error) {
            return res.status(400).json({ success: false, message: error.message });
        }
    }

    // Get pending unverified stations for Admin
    async getPendingStations(req, res) {
        try {
            const stations = await stationService.getPendingStations();
            return res.status(200).json({ success: true, message: 'Pending stations retrieved successfully', data: stations });
        } catch (error) {
            return res.status(400).json({ success: false, message: error.message });
        }
    }

    // Admin verifies/approves a station
    async verifyStation(req, res) {
        try {
            const { id } = req.params;
            const verifiedStation = await stationService.verifyStation(id);
            if (!verifiedStation) {
                return res.status(404).json({ success: false, message: 'Station not found' });
            }
            return res.status(200).json({ success: true, message: 'Station verified successfully', data: verifiedStation });
        } catch (error) {
            return res.status(400).json({ success: false, message: error.message });
        }
    }
}

module.exports = new StationController();