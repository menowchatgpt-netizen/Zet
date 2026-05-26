/** Profile + onboarding persistence. */
import type { OnboardingAnswers, UserProfile } from '@/types/user';
import { supabase } from './client';

export const profiles = {
  async getById(userId: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      email: data.email,
      full_name: data.full_name,
      avatar_url: data.avatar_url,
      created_at: data.created_at,
      onboarded: data.onboarded,
      units: data.units,
    };
  },

  async update(userId: string, patch: Partial<UserProfile>): Promise<void> {
    const { error } = await supabase.from('profiles').update(patch).eq('id', userId);
    if (error) throw error;
  },

  async saveOnboarding(userId: string, answers: OnboardingAnswers): Promise<void> {
    const { error: upsertError } = await supabase.from('onboarding_answers').upsert({
      user_id: userId,
      gender: answers.gender,
      age: answers.age,
      height_cm: answers.height_cm,
      weight_kg: answers.weight_kg,
      goal: answers.goal,
      experience: answers.experience,
      injuries: answers.injuries,
      equipment: answers.equipment,
      location: answers.location,
      days_per_week: answers.days_per_week,
      style: answers.style,
      disliked_exercises: answers.disliked_exercises,
      dietary: answers.dietary,
      updated_at: new Date().toISOString(),
    });
    if (upsertError) throw upsertError;

    const { error: profileError } = await supabase
      .from('profiles')
      .update({ onboarded: true, units: answers.units })
      .eq('id', userId);
    if (profileError) throw profileError;
  },

  async getOnboarding(userId: string): Promise<OnboardingAnswers | null> {
    const { data, error } = await supabase
      .from('onboarding_answers')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      gender: data.gender,
      age: data.age,
      height_cm: Number(data.height_cm),
      weight_kg: Number(data.weight_kg),
      goal: data.goal,
      experience: data.experience,
      injuries: data.injuries,
      equipment: data.equipment as OnboardingAnswers['equipment'],
      location: data.location,
      days_per_week: data.days_per_week,
      style: data.style,
      disliked_exercises: data.disliked_exercises,
      dietary: data.dietary as OnboardingAnswers['dietary'],
      units: 'metric', // joined from profiles in real call; default safe
    };
  },
};
