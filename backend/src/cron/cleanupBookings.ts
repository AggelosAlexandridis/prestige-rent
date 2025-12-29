import cron from 'node-cron';
import { prismaClient } from '../utils/db';
import { appEvents } from '../events/emitter';

cron.schedule('* * * * *', async () => {
  try {
    await prismaClient.$transaction(async tx => {
      const expiredBookings = await tx.bookings.findMany({
        where: {
          to_date: {
            lte: new Date(),
          },
          deleted: false,
        },
      });

      if (expiredBookings.length === 0) return;

      const bookingIds = expiredBookings.map(item => item.id);
      const carIds = expiredBookings.map(item => item.car_id);

      await tx.bookings.updateMany({
        where: {
          //@ts-ignore
          id: { in: bookingIds },
        },
        data: {
          deleted: true,
        },
      });

      if (carIds.length === 0) return;

      await tx.car.updateMany({
        where: {
          //@ts-ignore
          id: { in: carIds },
          bookings: {
            none: {
              deleted: false,
              to_date: { gt: new Date() },
            },
          },
        },
        data: {
          available: true,
        },
      });
      console.log('[CRON] Emitting availability-updated');
      appEvents.emit('availability-updated');
      console.log(`{CRON} Deleted ${bookingIds.length} bookings and freed ${carIds.length} cars`);
    });
  } catch (err) {
    console.log('{CRON} Booking cleanup failed: ', err);
  }
});
