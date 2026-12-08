const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async (appointment) => {
  const timestamp = () => new Date().toISOString();

  try {
    console.log(`[REMINDER] start ${timestamp()} ${appointment.appointmentNo} for ${appointment.doctorName}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`[REMINDER] done ${timestamp()} ${appointment.appointmentNo}`);
  } catch (error) {
    console.error(`[REMINDER] error ${timestamp()} ${error.message}`);
  }
});
