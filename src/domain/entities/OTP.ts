// Domain Entity: OTP
export class OTP {
  public readonly orderId: string;
  public readonly code: string;
  public readonly expiresAt: Date;
  public readonly createdAt: Date;

  constructor(orderId: string, code: string, expiresAt: Date) {
    this.orderId = orderId;
    this.code = code;
    this.expiresAt = expiresAt;
    this.createdAt = new Date();
  }

  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  isValid(codeToValidate: string): boolean {
    return this.code === codeToValidate && !this.isExpired();
  }
}
