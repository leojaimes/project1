// Domain Entity: OTP
class OTP {
  constructor(orderId, code, expiresAt) {
    this.orderId = orderId;
    this.code = code;
    this.expiresAt = expiresAt;
    this.createdAt = new Date();
  }

  isExpired() {
    return new Date() > this.expiresAt;
  }

  isValid(codeToValidate) {
    return this.code === codeToValidate && !this.isExpired();
  }
}

module.exports = OTP;
