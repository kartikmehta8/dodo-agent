/** Convert a Dodo customer object into the CLI/tool summary shape. */
export function buildCustomerSummary(customer) {
  if (!customer) {
    return null;
  }

  return {
    customerId: customer.customer_id,
    email: customer.email,
    name: customer.name,
    phoneNumber: customer.phone_number ?? null,
    createdAt: customer.created_at,
    metadata: customer.metadata ?? {},
  };
}

/** Convert a Dodo payment object into the CLI/tool summary shape. */
export function buildPaymentSummary(payment) {
  return {
    paymentId: payment.payment_id,
    createdAt: payment.created_at,
    status: payment.status,
    currency: payment.currency,
    totalAmountMinorUnits: payment.total_amount,
    customerId: payment.customer?.customer_id ?? null,
    customerEmail: payment.customer?.email ?? null,
    customerName: payment.customer?.name ?? null,
    subscriptionId: payment.subscription_id ?? null,
    brandId: payment.brand_id ?? null,
    invoiceId: payment.invoice_id ?? null,
    invoiceUrl: payment.invoice_url ?? null,
    paymentMethod: payment.payment_method ?? null,
    paymentMethodType: payment.payment_method_type ?? null,
    refundStatus: payment.refund_status ?? null,
    disputeStatus: payment.dispute_status ?? null,
    delivered: payment.digital_products_delivered ?? null,
    hasLicenseKey: payment.has_license_key ?? null,
    metadata: payment.metadata ?? {},
  };
}

/** Convert a Dodo subscription object into the CLI/tool summary shape. */
export function buildSubscriptionSummary(subscription) {
  return {
    subscriptionId: subscription.subscription_id,
    createdAt: subscription.created_at,
    status: subscription.status,
    currency: subscription.currency,
    customerId: subscription.customer?.customer_id ?? null,
    customerEmail: subscription.customer?.email ?? null,
    customerName: subscription.customer?.name ?? null,
    productId: subscription.product_id ?? null,
    productName: subscription.product_name ?? null,
    quantity: subscription.quantity ?? null,
    recurringPreTaxAmountMinorUnits: subscription.recurring_pre_tax_amount ?? null,
    nextBillingDate: subscription.next_billing_date ?? null,
    previousBillingDate: subscription.previous_billing_date ?? null,
    cancelAtNextBillingDate: subscription.cancel_at_next_billing_date ?? null,
    cancelledAt: subscription.cancelled_at ?? null,
    onDemand: subscription.on_demand ?? null,
    paymentFrequencyCount: subscription.payment_frequency_count ?? null,
    paymentFrequencyInterval: subscription.payment_frequency_interval ?? null,
    metadata: subscription.metadata ?? {},
  };
}

/** Convert a Dodo payout object into the CLI/tool summary shape. */
export function buildPayoutSummary(payout) {
  return {
    payoutId: payout.payout_id,
    createdAt: payout.created_at,
    updatedAt: payout.updated_at,
    status: payout.status,
    currency: payout.currency,
    amountMinorUnits: payout.amount,
    feeMinorUnits: payout.fee ?? null,
    taxMinorUnits: payout.tax ?? null,
    refundsMinorUnits: payout.refunds ?? null,
    chargebacksMinorUnits: payout.chargebacks ?? null,
    paymentMethod: payout.payment_method ?? null,
    name: payout.name ?? null,
    remarks: payout.remarks ?? null,
    payoutDocumentUrl: payout.payout_document_url ?? null,
  };
}

/** Convert a Dodo usage event into the CLI/tool summary shape. */
export function buildEventSummary(event) {
  return {
    eventId: event.event_id,
    eventName: event.event_name,
    customerId: event.customer_id ?? null,
    businessId: event.business_id ?? null,
    timestamp: event.timestamp,
    metadata: event.metadata ?? null,
  };
}
