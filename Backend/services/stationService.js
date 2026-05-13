const prisma = require("../config/database");

class StationService {
  // Create a new station
  async createStation(data) {
    const {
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
      contact,
      user,
    } = data;
    const newStation = await prisma.station.create({
      data: {
        name,
        companyName,
        ownerType,
        ownerId: user.userId,
        address,
        city,
        state,
        zipCode,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        totalSlots: Number(totalSlots),
        availableSlots: Number(totalSlots),
        contact,
        isVerified: false, // Explicitly ensure pending status
      },
    });
    return newStation;
  }

  // Helper method to populate charger types for a list of stations
  async _populateChargerTypes(stations) {
    if (!stations || stations.length === 0) return [];
    const stationIds = stations.map(s => s.id);
    const slots = await prisma.chargingSlot.findMany({
        where: { stationId: { in: stationIds } },
        select: { stationId: true, type: true }
    });
    
    const slotsMap = {};
    slots.forEach(slot => {
        if (!slotsMap[slot.stationId]) slotsMap[slot.stationId] = new Set();
        slotsMap[slot.stationId].add(slot.type);
    });
    
    return stations.map(s => ({
        ...s,
        chargerType: slotsMap[s.id] ? Array.from(slotsMap[s.id]) : []
    }));
  }

  // Get all verified stations for public views
  async getAllStations() {
    const stations = await prisma.station.findMany({
      where: { isVerified: true }
    });
    return await this._populateChargerTypes(stations);
  }

  // Get stations belonging to a specific owner
  async getStationsByOwner(ownerId) {
    const stations = await prisma.station.findMany({
      where: { ownerId: ownerId },
      orderBy: { createdAt: 'desc' }
    });
    return await this._populateChargerTypes(stations);
  }

  // Get all pending unverified stations for Admin dashboard
  async getPendingStations() {
    const stations = await prisma.station.findMany({
      where: { isVerified: false },
      orderBy: { createdAt: 'desc' },
      include: {
        owner: {
          select: { name: true, email: true, contactNumber: true }
        }
      }
    });
    return await this._populateChargerTypes(stations);
  }

  // Verify/approve a station
  async verifyStation(id) {
    const updatedStation = await prisma.station.update({
      where: { id: id },
      data: { isVerified: true, isActive: true }
    });
    return updatedStation;
  }

  // Get a station by ID
  async getStationById(id) {
    const station = await prisma.station.findUnique({
      where: { id: id },
      include: { chargingSlots: true }
    });
    return station;
  }

  // Update a station
  async updateStation(id, updatedData) {
    const updatedStation = await prisma.station.update({
      where: { id: id },
      data: updatedData,
    });
    return updatedStation;
  }

  // Delete a station
  async deleteStation(id) {
    // Rely on database-level onDelete: Cascade to prevent process crashes from missing models

    const deletedStation = await prisma.station.delete({
      where: { id: id },
    });
    return deletedStation;
  }

  // Search verified stations by location (latitude, longitude, radius) and/or text search
  async searchStations(latitude, longitude, radius, searchQuery) {
    let rawStations = [];
    
    // 1. Search by location radius (only verified stations)
    if (latitude && longitude && radius) {
      rawStations = await prisma.$queryRaw`
            SELECT * FROM (
                SELECT *, 
                    (6371 * acos(cos(radians(${latitude})) * cos(radians(latitude)) * cos(radians(longitude) - radians(${longitude})) + sin(radians(${latitude})) * sin(radians(latitude)))) AS distance
                FROM "Station"
                WHERE "isVerified" = true
            ) AS subquery
            WHERE distance <= ${radius}
            ORDER BY distance;
        `;
    }

    // 2. Search by text (only verified stations)
    let textStations = [];
    if (searchQuery && searchQuery.trim().length > 0) {
       textStations = await prisma.station.findMany({
         where: {
           isVerified: true,
           OR: [
             { name: { contains: searchQuery, mode: 'insensitive' } },
             { address: { contains: searchQuery, mode: 'insensitive' } },
             { city: { contains: searchQuery, mode: 'insensitive' } },
             { companyName: { contains: searchQuery, mode: 'insensitive' } }
           ]
         }
       });
    }

    // Combine and deduplicate
    const stationMap = new Map();
    rawStations.forEach(s => stationMap.set(s.id, s));
    textStations.forEach(s => {
       if (!stationMap.has(s.id)) {
           s.distance = null; // No distance metric available for text matches
           stationMap.set(s.id, s);
       }
    });

    const combinedStations = Array.from(stationMap.values());
    return await this._populateChargerTypes(combinedStations);
  }
}

module.exports = new StationService();
