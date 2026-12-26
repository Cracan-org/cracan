import {getApp} from 'firebase/app';
import {getFunctions, httpsCallable} from 'firebase/functions';

export type Subscription = {subscribed: boolean; email: string; eligible: boolean};

export async function call<T>(region: string, name: string, request: Record<string, unknown>) {
  const endpoint = import.meta.env.MODE === 'test'
    ? `http://127.0.0.1:5001/demo-four-sites/${region}`
    : region;
  const result = await httpsCallable<Record<string, unknown>, T>(getFunctions(getApp(), endpoint), name)(request);
  return result.data;
}

export function readSubscription(region: string) {
  return call<Subscription>(region, 'newsletterSubscription', {action: 'status'});
}
