import { apiFetch, uploadWithProgress } from "@/lib/api";
import { getSupabase } from "@/lib/supabase";
import type { ChatReply, Crop, Detection, Lang, PredictionResult, Profile, ReportResult, VoiceReply } from "@/types";

export const predictImage = (file: File, opts: { save: boolean; cropId?: string }, onProgress: (f: number) => void) => {
  const form = new FormData();
  form.append("file", file);
  form.append("save", String(opts.save));
  if (opts.cropId) form.append("crop_id", opts.cropId);
  return uploadWithProgress<PredictionResult>("/api/predict", form, onProgress);
};

export const listDetections = () => apiFetch<{ items: Detection[] }>("/api/detections").then((r) => r.items);
export const getDetection = (id: string) => apiFetch<Detection>(`/api/detections/${id}`);

export const getProfile = () => apiFetch<Profile>("/api/farmer/profile");
export const updateProfile = (patch: Partial<Pick<Profile, "full_name" | "phone" | "location" | "preferred_language">>) =>
  apiFetch<Profile>("/api/farmer/profile", { method: "PUT", body: JSON.stringify(patch) });

export const sendChat = (body: {
  message: string;
  language: Lang;
  conversation_id?: string;
  detection_id?: string;
}) => apiFetch<ChatReply>("/api/assistant/chat", { method: "POST", body: JSON.stringify(body) });

export const sendVoice = (
  audio: Blob,
  body: { language: Lang; conversation_id?: string; detection_id?: string },
) => {
  const form = new FormData();
  form.append("audio", audio, "speech.wav");
  form.append("language", body.language);
  if (body.conversation_id) form.append("conversation_id", body.conversation_id);
  if (body.detection_id) form.append("detection_id", body.detection_id);
  return apiFetch<VoiceReply>("/api/assistant/voice", { method: "POST", body: form });
};

export const createReport = (detection_id: string) =>
  apiFetch<ReportResult>("/api/reports", { method: "POST", body: JSON.stringify({ detection_id }) });

export interface ExplainDetectionResult {
  explanation_text: string;
  audio_chunks_base64: string[];
  audio_mime: string;
  language: Lang;
}

export const explainDetection = (body: {
  disease: string;
  confidence: number;
  language: Lang;
  requires_expert?: boolean;
}) => apiFetch<ExplainDetectionResult>("/api/assistant/explain-detection", { method: "POST", body: JSON.stringify(body) });

// Crops go straight to Supabase; Row Level Security limits rows to the signed-in farmer.
export async function listCrops(): Promise<Crop[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase.from("crops").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data as Crop[];
}

export async function addCrop(input: {
  user_id: string;
  crop_name: string;
  variety?: string;
  planting_date?: string;
  location?: string;
}): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase is not configured.");
  const clean = Object.fromEntries(Object.entries(input).filter(([, v]) => v !== "" && v !== undefined));
  const { error } = await supabase.from("crops").insert(clean);
  if (error) throw new Error(error.message);
}

export async function deleteCrop(id: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("crops").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
