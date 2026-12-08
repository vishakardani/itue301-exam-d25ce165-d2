const { setTimeout: delay } = require('node:timers/promises');
const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async (booking) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = booking;
    const visitDate = date.toISOString().slice(0, 10);

    console.log(
      `[REMINDER] start ${new Date().toISOString()} ${appointmentNo} ${doctorName} ${visitDate} ${timeSlot}`,
    );

    await delay(2000);

    console.log(`[REMINDER] done ${new Date().toISOString()} ${appointmentNo}`);
  } catch (error) {
    console.error(`[REMINDER] failed ${new Date().toISOString()} ${error.message}`);
  }
});