import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Persists a newsletter subscription to Supabase when configured,
 * and always maintains a clean local backup in localStorage.
 */
export async function saveNewsletterEmail(email) {
  const normalized = email.trim().toLowerCase();
  const key = 'klara_newsletter_emails';
  const existing = JSON.parse(localStorage.getItem(key) || '[]');
  if (!existing.includes(normalized)) {
    localStorage.setItem(key, JSON.stringify([...existing, normalized]));
  }

  if (supabase) {
    try {
      await supabase.from('newsletter_subscribers').upsert({ email: normalized }, { onConflict: 'email' });
    } catch {
      // Graceful fallback — local storage already captured subscription
    }
  }
  return { ok: true, email: normalized };
}

/**
 * Persists a demonstration order record to Supabase (if configured) and localStorage.
 */
export async function persistOrder(order) {
  const key = 'klara_orders';
  const existing = JSON.parse(localStorage.getItem(key) || '[]');
  localStorage.setItem(key, JSON.stringify([order, ...existing]));

  if (supabase) {
    try {
      await supabase.from('orders').insert({
        order_number: order.orderNumber,
        customer_name: order.customer.fullName,
        customer_email: order.customer.email,
        total_inr: order.total,
        status: order.paymentStatus,
        items: order.items,
        shipping: order.shipping,
      });
    } catch {
      // Graceful fallback
    }
  }
  return order;
}
