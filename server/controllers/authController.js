import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const MIN_PASSWORD_LENGTH = 6;

function fail(res, status, message) {
  res.status(status);
  throw new Error(message);
}

function buildUserData(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function buildUserResponse(user) {
  return { ...buildUserData(user), token: generateToken(user._id) };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body || {};

    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      fail(res, 400, 'Name, email and password are required');
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      fail(res, 400, 'Please enter a valid email address');
    }

    const existingUser = await User.findOne({ email: email.trim().toLowerCase() });
    if (existingUser) {
      fail(res, 400, 'An account with this email already exists');
    }

    const user = await User.create({ name, email, password, role });
    res.status(201).json(buildUserResponse(user));
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string') {
      fail(res, 400, 'Email and password are required');
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user || !(await user.matchPassword(password))) {
      fail(res, 401, 'Invalid email or password');
    }

    res.json(buildUserResponse(user));
  } catch (error) {
    next(error);
  }
}

export function getMe(req, res) {
  res.json(req.user);
}

// Changes the name and/or the email. The role cannot be changed here.
export async function updateMe(req, res, next) {
  try {
    const { name, email } = req.body || {};

    if ((name !== undefined && typeof name !== 'string') || (email !== undefined && typeof email !== 'string')) {
      fail(res, 400, 'Name and email must be text');
    }
    if (name === undefined && email === undefined) {
      fail(res, 400, 'Nothing to update');
    }

    const user = await User.findById(req.user._id);

    if (name !== undefined) {
      if (name.trim() === '') {
        fail(res, 400, 'Name cannot be empty');
      }
      user.name = name.trim();
    }

    if (email !== undefined) {
      const newEmail = email.trim().toLowerCase();

      if (!EMAIL_PATTERN.test(newEmail)) {
        fail(res, 400, 'Please enter a valid email address');
      }

      if (newEmail !== user.email) {
        const emailTaken = await User.exists({ email: newEmail, _id: { $ne: user._id } });
        if (emailTaken) {
          fail(res, 400, 'An account with this email already exists');
        }
        user.email = newEmail;
      }
    }

    await user.save();
    res.json(buildUserData(user));
  } catch (error) {
    next(error);
  }
}

// The new password is hashed by the User model before it is saved.
export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
      fail(res, 400, 'Current password and new password are required');
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      fail(res, 400, `New password must be at least ${MIN_PASSWORD_LENGTH} characters`);
    }

    const user = await User.findById(req.user._id);

    if (!(await user.matchPassword(currentPassword))) {
      fail(res, 400, 'Current password is incorrect');
    }
    if (newPassword === currentPassword) {
      fail(res, 400, 'New password must be different from the current one');
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated' });
  } catch (error) {
    next(error);
  }
}
