const axios = require('axios');
const prisma = require('./config/database');

async function debugBooking() {
    try {
        // Find a real user and station to test
        const user = await prisma.user.findFirst();
        const station = await prisma.station.findFirst();
        
        if (!user || !station) {
            console.log("Missing user or station in DB");
            return;
        }

        console.log(`Using user: ${user.id}, station: ${station.id}`);
        
        // This is exactly what the frontend does, calling the controller
        // First we need a token for the user to bypass auth middleware.
        // For testing, we can just call the service directly like the controller does.
        
        const bookingService = require('./services/bookingService');
        const slotId = `P1-${Date.now()}`;
        
        console.log("Calling bookingService.createBooking with:");
        console.log({
            userId: user.id,
            stationId: station.id,
            evId: null,
            slotId: slotId,
            startTime: new Date(Date.now() + 1 * 60 * 1000).toISOString(),
            endTime: new Date(Date.now() + 31 * 60 * 1000).toISOString(),
            additionalData: {
                estimatedCost: 100,
                batteryLevel: 20,
                portType: 'CCS'
            }
        });

        const booking = await bookingService.createBooking(
            user.id,
            station.id,
            null,
            slotId,
            new Date(Date.now() + 1 * 60 * 1000).toISOString(),
            new Date(Date.now() + 31 * 60 * 1000).toISOString(),
            {
                estimatedCost: 100,
                batteryLevel: 20,
                portType: 'CCS'
            }
        );

        console.log("Success!", booking.id);
        
        // Clean up
        await prisma.booking.delete({ where: { id: booking.id }});
    } catch (e) {
        console.error("Error from bookingService:");
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

debugBooking();
