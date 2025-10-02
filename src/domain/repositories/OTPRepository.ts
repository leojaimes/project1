// Repository Interface: OTP Repository
import { OTP } from '../entities/OTP';

export interface IOTPRepository {
  save(otp: OTP): void;
  findByOrderId(orderId: string): OTP | null;
  delete(orderId: string): void;
}
