const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testSearch() {
  const stations = await prisma.station.findMany();
  console.log("All stations in DB:", stations.map(s => ({ name: s.name, lat: s.latitude, lng: s.longitude })));

  // Try a query that mimics the finder
  const lat = 23.2599; // Bhopal
  const lng = 77.4126;
  const radius = 100;
  
  const rawStations = await prisma.$queryRaw`
      SELECT * FROM (
          SELECT *, 
              (6371 * acos(cos(radians(${lat})) * cos(radians(latitude)) * cos(radians(longitude) - radians(${lng})) + sin(radians(${lat})) * sin(radians(latitude)))) AS distance
          FROM "Station"
      ) AS subquery
      WHERE distance <= ${radius}
      ORDER BY distance;
  `;
  console.log(`\nStations near lat=${lat}, lng=${lng} within ${radius}km:`, rawStations.length);
  for (const s of rawStations) {
    console.log(`- ${s.name} (${s.distance} km)`);
  }
}

testSearch().catch(console.error).finally(() => prisma.$disconnect());
