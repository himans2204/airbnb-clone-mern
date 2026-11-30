import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Property from '../models/Property.js';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function fail(res, status, message) {
  res.status(status);
  throw new Error(message);
}

function todayUtc() {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return today;
}

function parseDate(value, name, res) {
  const isDateText = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = isDateText ? new Date(`${value}T00:00:00.000Z`) : null;

  if (!date || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    fail(res, 400, `${name} must be a date like 2027-01-31`);
  }

  return date;
}

function parseGuests(value, res) {
  const isNumberLike = typeof value === 'number' || typeof value === 'string';
  const guests = isNumberLike && value !== '' ? Number(value) : NaN;

  if (!Number.isInteger(guests) || guests < 1) {
    fail(res, 400, 'guests must be a whole number of at least 1');
  }

  return guests;
}

// A booking overlaps when it starts before the new check-out and ends after the new check-in.
// Checking out on the day another booking starts (or in on the day one ends) is allowed.
function overlapFilter(propertyId, checkIn, checkOut) {
  return {
    property: propertyId,
    status: 'confirmed',
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  };
}

export async function createBooking(req, res, next) {
  try {
    const { propertyId, checkIn: checkInText, checkOut: checkOutText, guests: guestsValue } = req.body || {};

    const checkIn = parseDate(checkInText, 'checkIn', res);
    const checkOut = parseDate(checkOutText, 'checkOut', res);
    const guests = parseGuests(guestsValue, res);

    if (checkOut <= checkIn) {
      fail(res, 400, 'checkOut must be after checkIn');
    }
    if (checkIn < todayUtc()) {
      fail(res, 400, 'checkIn cannot be in the past');
    }

    const property = mongoose.isValidObjectId(propertyId) ? await Property.findById(propertyId) : null;
    if (!property) {
      fail(res, 404, 'Property not found');
    }
    if (property.host.toString() === req.user._id.toString()) {
      fail(res, 400, 'You cannot book your own property');
    }
    if (guests > property.maxGuests) {
      fail(res, 400, `This property allows at most ${property.maxGuests} guests`);
    }

    if (await Booking.exists(overlapFilter(property._id, checkIn, checkOut))) {
      fail(res, 409, 'These dates are not available');
    }

    const nights = Math.round((checkOut - checkIn) / DAY_IN_MS);

    const booking = await Booking.create({
      property: property._id,
      guest: req.user._id,
      checkIn,
      checkOut,
      guests,
      totalPrice: nights * property.pricePerNight,
      status: 'confirmed',
    });

    // Two guests can pass the check above at the same moment. If another confirmed booking that
    // was created before this one overlaps, this booking is removed, so only the first one stays.
    const earlierBooking = await Booking.exists({
      ...overlapFilter(property._id, checkIn, checkOut),
      _id: { $lt: booking._id },
    });
    if (earlierBooking) {
      await booking.deleteOne();
      fail(res, 409, 'These dates are not available');
    }

    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
}

export async function getMyBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ guest: req.user._id })
      .populate('property', 'title location pricePerNight images')
      .sort({ checkIn: -1 });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
}

export async function getHostBookings(req, res, next) {
  try {
    const propertyIds = await Property.find({ host: req.user._id }).distinct('_id');
    const bookings = await Booking.find({ property: { $in: propertyIds } })
      .populate('property', 'title location')
      .populate('guest', 'name email')
      .sort({ checkIn: -1 });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
}

export async function cancelBooking(req, res, next) {
  try {
    const booking = mongoose.isValidObjectId(req.params.id) ? await Booking.findById(req.params.id) : null;
    if (!booking) {
      fail(res, 404, 'Booking not found');
    }

    const property = await Property.findById(booking.property);
    const isGuest = booking.guest.toString() === req.user._id.toString();
    const isHost = property && property.host.toString() === req.user._id.toString();

    if (!isGuest && !isHost) {
      fail(res, 403, 'You can only cancel your own bookings');
    }
    if (booking.status === 'cancelled') {
      fail(res, 400, 'This booking is already cancelled');
    }
    if (booking.checkOut < todayUtc()) {
      fail(res, 400, 'Past bookings cannot be cancelled');
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json(booking);
  } catch (error) {
    next(error);
  }
}
