// Infrastructure: In-Memory OTP Repository Implementation
const OTPRepository = require('../../domain/repositories/OTPRepository');

class InMemoryOTPRepository extends OTPRepository {
  constructor() {
    super();
    this.otps = new Map();
  }

  save(otp) {
    this.otps.set(otp.orderId, otp);
  }

  findByOrderId(orderId) {
    return this.otps.get(orderId) || null;
  }

  delete(orderId) {
    this.otps.delete(orderId);
  }

  clear() {
    this.otps.clear();
  }
}

module.exports = InMemoryOTPRepository;
