const parseTime = (hour, minute, meridiem) => {
  let hour24 = Number(hour) % 12;

  if (meridiem.toUpperCase() === "PM") {
    hour24 += 12;
  }

  return hour24 * 60 + Number(minute);
};

const getBookingEndTime = (booking) => {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(
    booking?.bookingDate || ""
  );

  if (!dateMatch) {
    return null;
  }

  const [, year, month, day] = dateMatch;
  const bookingEnd = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    23,
    59,
    59,
    999
  );
  let latestEndMinutes = -1;

  for (const slot of booking.timeSlots || []) {
    const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)\s*-\s*(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(
      slot
    );

    if (!match) {
      continue;
    }

    const startMinutes = parseTime(match[1], match[2], match[3]);
    let endMinutes = parseTime(match[4], match[5], match[6]);

    if (endMinutes <= startMinutes) {
      endMinutes += 24 * 60;
    }

    latestEndMinutes = Math.max(latestEndMinutes, endMinutes);
  }

  if (latestEndMinutes >= 0) {
    bookingEnd.setDate(bookingEnd.getDate() + Math.floor(latestEndMinutes / (24 * 60)));
    const minutesInDay = latestEndMinutes % (24 * 60);
    bookingEnd.setHours(
      Math.floor(minutesInDay / 60),
      minutesInDay % 60,
      0,
      0
    );
  }

  return bookingEnd;
};

const isBookingCompleted = (booking, now = new Date()) => {
  const bookingEnd = getBookingEndTime(booking);
  return Boolean(bookingEnd && bookingEnd <= now);
};

const checkAndUpdateCompletedBooking = async (
  booking,
  now = new Date()
) => {
  if (
    booking?.status === "Confirmed" &&
    isBookingCompleted(booking, now)
  ) {
    booking.status = "Completed";
    await booking.save();
  }

  return booking;
};

const updateCompletedBookings = async () => {
  const bookings = await require("../models/Booking").find({
    status: "Confirmed",
  });

  await Promise.all(bookings.map(checkAndUpdateCompletedBooking));
};

module.exports = {
  checkAndUpdateCompletedBooking,
  updateCompletedBookings,
};