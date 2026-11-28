export type Lang = "en" | "hi" | "te";

export interface TopPrediction {
  disease: string;
  confidence: number;
}

export interface DiseaseKnowledge {
  disease_name: string;
  description: string | null;
  symptoms: string | null;
  causes: string | null;
  prevention: string | null;
  verified_recommendations: string | null;
  source_name: string | null;
  source_url: string | null;
  last_verified_at: string | null;
}

export interface PredictionResult {
  success: boolean;
  predicted_disease: string;
  confidence: number;
  top_predictions: TopPrediction[];
  requires_expert_confirmation: boolean;
  disclaimer: string;
  detection_id: string | null;
  knowledge: DiseaseKnowledge | null;
}

export interface Detection {
  id: string;
  crop_id: string | null;
  image_url: string;
  signed_image_url: string | null;
  predicted_disease: string;
  confidence: number;
  prediction_status: "confident" | "needs_expert_confirmation";
  created_at: string;
  knowledge: DiseaseKnowledge | null;
}

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  preferred_language: Lang;
  location: string | null;
  created_at: string;
}

export interface Crop {
  id: string;
  user_id: string;
  crop_name: string;
  variety: string | null;
  planting_date: string | null;
  location: string | null;
  created_at: string;
}

export interface ChatReply {
  conversation_id: string;
  reply: string;
  language: Lang;
  used_knowledge_base: boolean;
}

export interface VoiceReply {
  conversation_id: string;
  transcript: string;
  reply: string;
  language: Lang;
  audio_chunks_base64: string[];
  audio_mime: string;
}

export interface ReportResult {
  report_id: string;
  report_url: string;
}
