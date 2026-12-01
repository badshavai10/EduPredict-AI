import supabaseAdmin from '@/lib/supabase-admin';

export class RecommendationService {
  public static async getStudentRecommendations(studentId: string) {
    try {
      const { data, error } = await supabaseAdmin
        .from('recommendations')
        .select('*')
        .eq('studentId', studentId)
        .order('createdAt', { ascending: false });

      if (error || !data) return [];
      return data;
    } catch {
      return [];
    }
  }

  public static async getAllRecommendations() {
    try {
      const { data, error } = await supabaseAdmin
        .from('recommendations')
        .select('*, students(*)')
        .order('createdAt', { ascending: false })
        .limit(50);

      if (error || !data) return [];
      return data;
    } catch {
      return [];
    }
  }
}
