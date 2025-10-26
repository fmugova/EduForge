
import Stripe from 'stripe';
import { storage } from './storage';

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('STRIPE_SECRET_KEY not set - Stripe functionality will be disabled');
}

const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2024-12-18.acacia',
    })
  : null;

export const PRICE_ID = process.env.STRIPE_PRICE_ID || '';
const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || '';

export async function createCustomer(email: string, userId: string) {
  if (!stripe) throw new Error('Stripe not configured');
  
  const customer = await stripe.customers.create({
    email,
    metadata: { userId }
  });
  
  return customer.id;
}

export async function createCheckoutSession(userId: string, email: string, customerId?: string) {
  if (!stripe) throw new Error('Stripe not configured');
  
  let customer = customerId;
  if (!customer) {
    customer = await createCustomer(email, userId);
  }

  const session = await stripe.checkout.sessions.create({
    customer,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: PRICE_ID,
        quantity: 1,
      },
    ],
    success_url: `${process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}/dashboard?subscription=success`,
    cancel_url: `${process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}/dashboard?subscription=cancelled`,
    metadata: { userId },
  });

  return session;
}

export async function createBillingPortalSession(customerId: string) {
  if (!stripe) throw new Error('Stripe not configured');
  
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${process.env.REPLIT_DOMAINS?.split(',')[0] || 'http://localhost:5000'}/dashboard`,
  });

  return session;
}

export async function handleWebhook(payload: string | Buffer, signature: string) {
  if (!stripe) throw new Error('Stripe not configured');
  
  const event = stripe.webhooks.constructEvent(payload, signature, WEBHOOK_SECRET);

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;
      
      if (userId && session.customer) {
        await storage.updateUserSubscription(userId, {
          stripeCustomerId: session.customer as string,
          stripeSubscriptionId: session.subscription as string,
          subscriptionStatus: 'active',
        });
      }
      break;
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer as string;
      
      const user = await storage.getUserByStripeCustomerId(customerId);
      if (user) {
        const endDate = new Date(subscription.current_period_end * 1000);
        await storage.updateUserSubscription(user.id, {
          subscriptionStatus: subscription.status === 'active' ? 'active' : 'expired',
          subscriptionEndsAt: endDate,
        });
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer as string;
      
      const user = await storage.getUserByStripeCustomerId(customerId);
      if (user) {
        await storage.updateUserSubscription(user.id, {
          subscriptionStatus: 'cancelled',
        });
      }
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      const customerId = invoice.customer as string;
      
      const user = await storage.getUserByStripeCustomerId(customerId);
      if (user) {
        await storage.updateUserSubscription(user.id, {
          subscriptionStatus: 'past_due',
        });
      }
      break;
    }
  }

  return { received: true };
}
