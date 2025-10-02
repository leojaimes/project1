// Infrastructure: In-Memory OTP Repository Implementation
import { OTP } from '../../domain/entities/OTP';
import { IOTPRepository } from '../../domain/repositories/OTPRepository';

export class InMemoryOTPRepository implements IOTPRepository {
  private otps: Map<string, OTP>;

  constructor() {
    this.otps = new Map();
  }

  save(otp: OTP): void {
    this.otps.set(otp.orderId, otp);
  }

  findByOrderId(orderId: string): OTP | null {
    return this.otps.get(orderId) || null;
  }

  delete(orderId: string): void {
    this.otps.delete(orderId);
  }

  clear(): void {
    this.otps.clear();
  }
}
