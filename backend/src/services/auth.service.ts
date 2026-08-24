import { UserService } from './user.service.js';
import { comparePassword, generateToken } from '../utils/auth.utils.js';
import { AuthResponseData, SafeUser, sanitizeUser } from '../models/user.model.js';

export class AuthService {
  /**
   * Authenticate a user by email & password
   */
  public static async login(
    email: string,
    plainPassword: string
  ): Promise<AuthResponseData> {
    const normalizedEmail = email.toLowerCase().trim();

    // 1. Fetch user from database
    const user = await UserService.findByEmail(normalizedEmail);
    if (!user) {
      // Intentionally generic error to prevent user enumeration
      const error: any = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    // 2. Check if account is active
    if (!user.is_active) {
      const error: any = new Error('Your account has been deactivated. Please contact an administrator.');
      error.statusCode = 403;
      throw error;
    }

    // 3. Verify bcrypt password hash
    const isPasswordValid = await comparePassword(plainPassword, user.password_hash);
    if (!isPasswordValid) {
      const error: any = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    // 4. Generate signed JWT token
    const token = generateToken({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    });

    const safeUser: SafeUser = sanitizeUser(user);

    return {
      token,
      user: safeUser,
    };
  }

  /**
   * Retrieve current user profile by user ID
   */
  public static async getCurrentUser(userId: number): Promise<SafeUser> {
    const user = await UserService.findById(userId);
    if (!user) {
      const error: any = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    if (!user.is_active) {
      const error: any = new Error('Your account has been deactivated');
      error.statusCode = 403;
      throw error;
    }

    return user;
  }
}
