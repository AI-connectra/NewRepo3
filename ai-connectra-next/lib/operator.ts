export function operatorDetails() {
  const rawEmail = process.env.SUPPORT_EMAIL?.trim() ?? '';
  const email = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(rawEmail) ? rawEmail : '';
  const policy = (name: string) => {
    try {
      const url = new URL(process.env[name] ?? '');
      return url.protocol === 'https:' ? url.href : '';
    } catch { return ''; }
  };
  return {email, privacy: policy('PRIVACY_POLICY_URL'), terms: policy('ENROLLMENT_TERMS_URL'), refund: policy('REFUND_POLICY_URL')};
}

export function enrollmentConfigured() {
  const {email, privacy, terms, refund} = operatorDetails();
  return Boolean(email && privacy && terms && refund && process.env.BILLING_ENABLED === '1' &&
    process.env.STRIPE_PRICE_ID && process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
}
