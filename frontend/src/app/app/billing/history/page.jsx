import { redirect } from 'next/navigation';

export default function BillingHistoryRedirectPage() {
  redirect('/app/billing/credits?tab=history');
}
