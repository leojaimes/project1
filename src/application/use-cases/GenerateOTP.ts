// Use Case: Generate OTP for Order Delivery
import { OTP } from '../../domain/entities/OTP';
import { IOTPRepository } from '../../domain/repositories/OTPRepository';

export class GenerateOTP {
  constructor(private readonly otpRepository: IOTPRepository) {}

  execute(orderId: string, validityMinutes: number = 15): string {
    // Generate random 4-6 digit OTP
    const digits = Math.floor(Math.random() * 3) + 4; // 4, 5, or 6 digits
    const maxValue = Math.pow(10, digits) - 1;
    const minValue = Math.pow(10, digits - 1);
    const code = String(Math.floor(Math.random() * (maxValue - minValue + 1)) + minValue);

    // Calculate expiration time
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + validityMinutes);

    // Create OTP entity
    const otp = new OTP(orderId, code, expiresAt);

    // Save to repository
    this.otpRepository.save(otp);

    return code;
  }
}
