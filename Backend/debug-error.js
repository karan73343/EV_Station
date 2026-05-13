const axios = require('axios');
const prisma = require('./config/database');

async function debugError() {
    try {
        console.log("Fetching station and user...");
        const user = await prisma.user.findFirst();
        const station = await prisma.station.findFirst({
            include: { chargingSlots: true }
        });

        if (!user || !station) {
            console.log("Missing user or station in DB");
            return;
        }
        
        let slotId = station.chargingSlots?.[0]?.id;
        if (!slotId) {
            // Create a fake one based on what BookSlotPage does
            slotId = `P1-${Date.now()}`;
        }

        console.log(`Using station ${station.id} and slot ${slotId}`);

        const payload = {
            stationId: station.id,
            evId: null,
            slotId: slotId,
            startTime: new Date(Date.now() + 1 * 60 * 1000).toISOString(),
            endTime: new Date(Date.now() + (30 + 1) * 60 * 1000).toISOString(),
            estimatedCost: 100,
            batteryLevel: 20,
            portType: "CCS"
        };

        console.log("Sending payload:", payload);

        // We can't use axios directly because we need a token.
        // Instead, let's just call the service directly with mock req.user!
        const bookingService = require('./services/bookingService');
        
        console.log("Calling bookingService.createBooking...");
        const result = await bookingService.createBooking(
            user.id,
            payload.stationId,
            payload.evId,
            payload.slotId,
            payload.startTime,
            payload.endTime,
            {
                estimatedCost: payload.estimatedCost,
                batteryLevel: payload.batteryLevel,
                portType: payload.portType
            }
        );
        
        console.log("Booking created successfully!", result.id);
    } catch (e) {
        console.error("FAILED WITH ERROR:");
        console.error(e);
        console.error(e.stack);
    }
}

debugError().finally(() => process.exit(0));
