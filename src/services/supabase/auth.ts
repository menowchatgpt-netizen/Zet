/**
 * Auth service — thin wrapper around supabase.auth + Expo Auth Session
 * for Google OAuth.
 *
 * Flow:
 *   - Email: signInWithPassword / signUp / sendPasswordReset
 *   - Google: open Expo Auth proxy, get id_token, exchange via signInWithIdToken
 */
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

import { env } from '@/config/env';
import { supabase } from './client';

WebBrowser.maybeCompleteAuthSession();

export const auth = {
  /** Email + password sign in. */
  async signInWithEmail(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signUpWithEmail(email: string, password: string, fullName?: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) throw error;
    return data;
  },

  async sendPasswordReset(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  },

  /**
   * Google OAuth via Expo. Pops a system browser, gets an id_token,
   * and exchanges it with Supabase. No deep-linking glue required for the
   * happy path because we use the Expo proxy in dev and id_token flow in prod.
   */
  async signInWithGoogle() {
    const redirectUri = AuthSession.makeRedirectUri({
      scheme: 'zet',
      path: 'auth/callback',
    });

    const discovery = {
      authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenEndpoint: 'https://oauth2.googleapis.com/token',
      revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
    };

    const clientId = env.google.webClientId; // works for Expo Go via proxy
    if (!clientId) {
      throw new Error('Google client ID not configured. See .env.example.');
    }

    const request = new AuthSession.AuthRequest({
      clientId,
      scopes: ['openid', 'profile', 'email'],
      redirectUri,
      responseType: AuthSession.ResponseType.IdToken,
      extraParams: { nonce: Math.random().toString(36).slice(2) },
    });

    const result = await request.promptAsync(discovery);
    if (result.type !== 'success' || !result.params['id_token']) {
      throw new Error('Google sign-in was cancelled or failed.');
    }

    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: result.params['id_token'] as string,
    });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  },
};
