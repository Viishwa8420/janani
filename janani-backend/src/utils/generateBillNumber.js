const Bill = require('../models/Bill');

const generateBillNumber = async () => {
  const year = new Date().getFullYear();

  // Is saal ka last bill dhundo
  const lastBill = await Bill.findOne({
    billNumber: { $regex: `^JAN-${year}-` }
  }).sort({ createdAt: -1 });

  let nextNumber = 1;

  if (lastBill) {
    // JAN-2026-0045 → 45 nikalo → 46 banao
    const lastNumber = parseInt(lastBill.billNumber.split('-')[2]);
    nextNumber = lastNumber + 1;
  }

  // 1 → 0001, 45 → 0045
  const padded = String(nextNumber).padStart(4, '0');

  return `JAN-${year}-${padded}`;
};

module.exports = generateBillNumber;