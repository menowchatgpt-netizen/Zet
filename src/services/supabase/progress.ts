/** Body progress + recovery tracking. */
import { supabase } from './client';

export interface BodyProgressEntry {
  id: string;
  weight_kg: number | null;
  body_fat_pct: number | null;
  waist_cm: number | null;
  chest_cm: number | null;
  arms_cm: number | null;
  thigh_cm: number | null;
  photo_url: string | null;
  measured_at: string;
}

export const progress = {
  async listBody(userId: string, limit = 90): Promise<BodyProgressEntry[]> {
    const { data, error } = await supabase
      .from('body_progress')
      .select('*')
      .eq('user_id', userId)
      .order('measured_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []).map((r) => ({
      id: r.id,
      weight_kg: r.weight_kg !== null ? Number(r.weight_kg) : null,
      body_fat_pct: r.body_fat_pct !== null ? Number(r.body_fat_pct) : null,
      waist_cm: r.waist_cm !== null ? Number(r.waist_cm) : null,
      chest_cm: r.chest_cm !== null ? Number(r.chest_cm) : null,
      arms_cm: r.arms_cm !== null ? Number(r.arms_cm) : null,
      thigh_cm: r.thigh_cm !== null ? Number(r.thigh_cm) : null,
      photo_url: r.photo_url,
      measured_at: r.measured_at,
    }));
  },

  async logBody(userId: string, entry: Omit<BodyProgressEntry, 'id' | 'measured_at'>) {
    const { error } = await supabase.from('body_progress').insert({
      user_id: userId,
      ...entry,
    });
    if (error) throw error;
  },

  async upsertRecovery(
    userId: string,
    muscleGroup: string,
    soreness: number,
    fatigue: number,
  ) {
    const { error } = await supabase.from('recovery_tracking').upsert(
      {
        user_id: userId,
        muscle_group: muscleGroup,
        soreness_level: soreness,
        fatigue_score: fatigue,
        last_trained_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,muscle_group' },
    );
    if (error) throw error;
  },

  async getRecovery(userId: string) {
    const { data, error } = await supabase
      .from('recovery_tracking')
      .select('*')
      .eq('user_id', userId);
    if (error) throw error;
    return data ?? [];
  },
};
