export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      accuracy_metrics: {
        Row: {
          computed_at: string
          computed_by: string
          metric_code: string
          metric_id: string
          metric_value: number
          sample_size: number
          validation_session_id: string
        }
        Insert: {
          computed_at?: string
          computed_by: string
          metric_code: string
          metric_id?: string
          metric_value: number
          sample_size: number
          validation_session_id: string
        }
        Update: {
          computed_at?: string
          computed_by?: string
          metric_code?: string
          metric_id?: string
          metric_value?: number
          sample_size?: number
          validation_session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "accuracy_metrics_computed_by_fkey"
            columns: ["computed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "accuracy_metrics_validation_session_id_fkey"
            columns: ["validation_session_id"]
            isOneToOne: false
            referencedRelation: "validation_sessions"
            referencedColumns: ["validation_session_id"]
          },
        ]
      }
      age_estimations: {
        Row: {
          age_estimation_id: string
          assumptions: string
          confidence_score: number | null
          created_at: string
          error_years: number | null
          estimated_age_years: number
          ground_truth_age_years: number | null
          growth_model_id: string
          height_estimation_id: string
          is_final: boolean
          max_age_years: number | null
          min_age_years: number | null
          model_run_id: string | null
          tree_observation_id: string
        }
        Insert: {
          age_estimation_id?: string
          assumptions: string
          confidence_score?: number | null
          created_at?: string
          error_years?: number | null
          estimated_age_years: number
          ground_truth_age_years?: number | null
          growth_model_id: string
          height_estimation_id: string
          is_final?: boolean
          max_age_years?: number | null
          min_age_years?: number | null
          model_run_id?: string | null
          tree_observation_id: string
        }
        Update: {
          age_estimation_id?: string
          assumptions?: string
          confidence_score?: number | null
          created_at?: string
          error_years?: number | null
          estimated_age_years?: number
          ground_truth_age_years?: number | null
          growth_model_id?: string
          height_estimation_id?: string
          is_final?: boolean
          max_age_years?: number | null
          min_age_years?: number | null
          model_run_id?: string | null
          tree_observation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "age_estimations_growth_model_id_fkey"
            columns: ["growth_model_id"]
            isOneToOne: false
            referencedRelation: "species_growth_models"
            referencedColumns: ["growth_model_id"]
          },
          {
            foreignKeyName: "age_estimations_height_estimation_id_fkey"
            columns: ["height_estimation_id"]
            isOneToOne: false
            referencedRelation: "canopy_height_estimations"
            referencedColumns: ["height_estimation_id"]
          },
          {
            foreignKeyName: "age_estimations_model_run_id_fkey"
            columns: ["model_run_id"]
            isOneToOne: false
            referencedRelation: "model_runs"
            referencedColumns: ["model_run_id"]
          },
          {
            foreignKeyName: "age_estimations_tree_observation_id_fkey"
            columns: ["tree_observation_id"]
            isOneToOne: false
            referencedRelation: "tree_observations"
            referencedColumns: ["tree_observation_id"]
          },
        ]
      }
      ai_inference_results: {
        Row: {
          bounding_box: Json | null
          capability: string
          classification_result_id: string | null
          created_at: string
          detection_confidence: number | null
          detection_index: number | null
          flight_session_id: string
          frame_number: number | null
          inference_result_id: string
          media_type: string
          mission_id: string
          model_run_id: string | null
          organization_id: string
          predicted_species_name: string | null
          processing_job_id: string
          request_id: string
          result_metadata: Json
          source_media_id: string | null
          species_confidence: number | null
          tree_observation_id: string | null
          validation_status: string
        }
        Insert: {
          bounding_box?: Json | null
          capability: string
          classification_result_id?: string | null
          created_at?: string
          detection_confidence?: number | null
          detection_index?: number | null
          flight_session_id: string
          frame_number?: number | null
          inference_result_id?: string
          media_type: string
          mission_id: string
          model_run_id?: string | null
          organization_id: string
          predicted_species_name?: string | null
          processing_job_id: string
          request_id: string
          result_metadata?: Json
          source_media_id?: string | null
          species_confidence?: number | null
          tree_observation_id?: string | null
          validation_status?: string
        }
        Update: {
          bounding_box?: Json | null
          capability?: string
          classification_result_id?: string | null
          created_at?: string
          detection_confidence?: number | null
          detection_index?: number | null
          flight_session_id?: string
          frame_number?: number | null
          inference_result_id?: string
          media_type?: string
          mission_id?: string
          model_run_id?: string | null
          organization_id?: string
          predicted_species_name?: string | null
          processing_job_id?: string
          request_id?: string
          result_metadata?: Json
          source_media_id?: string | null
          species_confidence?: number | null
          tree_observation_id?: string | null
          validation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_inference_results_classification_result_id_fkey"
            columns: ["classification_result_id"]
            isOneToOne: false
            referencedRelation: "species_classification_results"
            referencedColumns: ["classification_result_id"]
          },
          {
            foreignKeyName: "ai_inference_results_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "ai_inference_results_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "ai_inference_results_model_run_id_fkey"
            columns: ["model_run_id"]
            isOneToOne: false
            referencedRelation: "model_runs"
            referencedColumns: ["model_run_id"]
          },
          {
            foreignKeyName: "ai_inference_results_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "ai_inference_results_processing_job_id_fkey"
            columns: ["processing_job_id"]
            isOneToOne: false
            referencedRelation: "processing_jobs"
            referencedColumns: ["processing_job_id"]
          },
          {
            foreignKeyName: "ai_inference_results_source_media_id_fkey"
            columns: ["source_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["media_id"]
          },
          {
            foreignKeyName: "ai_inference_results_tree_observation_id_fkey"
            columns: ["tree_observation_id"]
            isOneToOne: false
            referencedRelation: "tree_observations"
            referencedColumns: ["tree_observation_id"]
          },
        ]
      }
      ai_model_versions: {
        Row: {
          accuracy: number | null
          artifact_path: string | null
          created_at: string
          created_by: string | null
          deployed_at: string | null
          external_metadata: Json
          external_version: string | null
          f1_score: number | null
          input_size: Json | null
          last_synchronized_at: string | null
          metrics: Json
          model_id: string
          precision_score: number | null
          recall_score: number | null
          rmse: number | null
          runtime: string | null
          status: string
          supported_classes: Json
          training_dataset_id: string | null
          version: string
          version_id: string
        }
        Insert: {
          accuracy?: number | null
          artifact_path?: string | null
          created_at?: string
          created_by?: string | null
          deployed_at?: string | null
          external_metadata?: Json
          external_version?: string | null
          f1_score?: number | null
          input_size?: Json | null
          last_synchronized_at?: string | null
          metrics?: Json
          model_id: string
          precision_score?: number | null
          recall_score?: number | null
          rmse?: number | null
          runtime?: string | null
          status?: string
          supported_classes?: Json
          training_dataset_id?: string | null
          version: string
          version_id?: string
        }
        Update: {
          accuracy?: number | null
          artifact_path?: string | null
          created_at?: string
          created_by?: string | null
          deployed_at?: string | null
          external_metadata?: Json
          external_version?: string | null
          f1_score?: number | null
          input_size?: Json | null
          last_synchronized_at?: string | null
          metrics?: Json
          model_id?: string
          precision_score?: number | null
          recall_score?: number | null
          rmse?: number | null
          runtime?: string | null
          status?: string
          supported_classes?: Json
          training_dataset_id?: string | null
          version?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_model_versions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ai_model_versions_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "ai_models"
            referencedColumns: ["model_id"]
          },
          {
            foreignKeyName: "ai_model_versions_training_dataset_id_fkey"
            columns: ["training_dataset_id"]
            isOneToOne: false
            referencedRelation: "training_datasets"
            referencedColumns: ["training_dataset_id"]
          },
        ]
      }
      ai_models: {
        Row: {
          created_at: string
          created_by: string | null
          deployment_metadata: Json
          description: string
          external_name: string | null
          framework: string | null
          input_size: Json | null
          last_synchronized_at: string | null
          model_id: string
          name: string
          organization_id: string
          runtime: string | null
          service_id: string | null
          status: string
          supported_classes: Json
          task_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          deployment_metadata?: Json
          description?: string
          external_name?: string | null
          framework?: string | null
          input_size?: Json | null
          last_synchronized_at?: string | null
          model_id?: string
          name: string
          organization_id: string
          runtime?: string | null
          service_id?: string | null
          status?: string
          supported_classes?: Json
          task_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          deployment_metadata?: Json
          description?: string
          external_name?: string | null
          framework?: string | null
          input_size?: Json | null
          last_synchronized_at?: string | null
          model_id?: string
          name?: string
          organization_id?: string
          runtime?: string | null
          service_id?: string | null
          status?: string
          supported_classes?: Json
          task_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_models_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ai_models_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "ai_models_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "ai_services"
            referencedColumns: ["service_id"]
          },
        ]
      }
      ai_service_capabilities: {
        Row: {
          capability_code: string
          capability_id: string
          discovered_at: string
          enabled: boolean
          endpoint_path: string
          service_id: string
        }
        Insert: {
          capability_code: string
          capability_id?: string
          discovered_at?: string
          enabled?: boolean
          endpoint_path: string
          service_id: string
        }
        Update: {
          capability_code?: string
          capability_id?: string
          discovered_at?: string
          enabled?: boolean
          endpoint_path?: string
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_service_capabilities_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "ai_services"
            referencedColumns: ["service_id"]
          },
        ]
      }
      ai_services: {
        Row: {
          authentication_type: string
          base_url: string
          created_at: string
          created_by: string
          credential_ciphertext: string
          enabled: boolean
          environment: string
          health_status: string
          last_health_check_at: string | null
          last_health_error: string | null
          last_health_failure_at: string | null
          last_health_success_at: string | null
          last_model_sync_at: string | null
          models_loaded: Json
          organization_id: string
          service_id: string
          service_name: string
          service_version: string | null
          updated_at: string
          uptime_seconds: number | null
        }
        Insert: {
          authentication_type?: string
          base_url: string
          created_at?: string
          created_by: string
          credential_ciphertext: string
          enabled?: boolean
          environment?: string
          health_status?: string
          last_health_check_at?: string | null
          last_health_error?: string | null
          last_health_failure_at?: string | null
          last_health_success_at?: string | null
          last_model_sync_at?: string | null
          models_loaded?: Json
          organization_id: string
          service_id?: string
          service_name: string
          service_version?: string | null
          updated_at?: string
          uptime_seconds?: number | null
        }
        Update: {
          authentication_type?: string
          base_url?: string
          created_at?: string
          created_by?: string
          credential_ciphertext?: string
          enabled?: boolean
          environment?: string
          health_status?: string
          last_health_check_at?: string | null
          last_health_error?: string | null
          last_health_failure_at?: string | null
          last_health_success_at?: string | null
          last_model_sync_at?: string | null
          models_loaded?: Json
          organization_id?: string
          service_id?: string
          service_name?: string
          service_version?: string | null
          updated_at?: string
          uptime_seconds?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_services_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ai_services_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          audit_id: number
          new_values: Json | null
          occurred_at: string
          old_values: Json | null
          record_id: string | null
          table_name: string
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          audit_id?: never
          new_values?: Json | null
          occurred_at?: string
          old_values?: Json | null
          record_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          audit_id?: never
          new_values?: Json | null
          occurred_at?: string
          old_values?: Json | null
          record_id?: string | null
          table_name?: string
        }
        Relationships: []
      }
      battery_packs: {
        Row: {
          asset_code: string
          battery_id: string
          created_at: string
          cycle_count: number
          health_percent: number | null
          organization_id: string
          serial_number: string | null
          status: string
          updated_at: string
        }
        Insert: {
          asset_code: string
          battery_id?: string
          created_at?: string
          cycle_count?: number
          health_percent?: number | null
          organization_id: string
          serial_number?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          asset_code?: string
          battery_id?: string
          created_at?: string
          cycle_count?: number
          health_percent?: number | null
          organization_id?: string
          serial_number?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "battery_packs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
        ]
      }
      battery_usage_logs: {
        Row: {
          battery_id: string
          battery_usage_id: string
          created_at: string
          end_percent: number
          flight_session_id: string
          notes: string | null
          recorded_by: string
          start_percent: number
          usage_minutes: number | null
        }
        Insert: {
          battery_id: string
          battery_usage_id?: string
          created_at?: string
          end_percent: number
          flight_session_id: string
          notes?: string | null
          recorded_by: string
          start_percent: number
          usage_minutes?: number | null
        }
        Update: {
          battery_id?: string
          battery_usage_id?: string
          created_at?: string
          end_percent?: number
          flight_session_id?: string
          notes?: string | null
          recorded_by?: string
          start_percent?: number
          usage_minutes?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "battery_usage_logs_battery_id_fkey"
            columns: ["battery_id"]
            isOneToOne: false
            referencedRelation: "battery_packs"
            referencedColumns: ["battery_id"]
          },
          {
            foreignKeyName: "battery_usage_logs_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "battery_usage_logs_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      canopy_height_estimations: {
        Row: {
          confidence_score: number | null
          created_at: string
          error_m: number | null
          ground_truth_height_m: number | null
          height_estimation_id: string
          height_m: number
          is_final: boolean
          method: string
          model_run_id: string | null
          notes: string | null
          source_dataset_id: string | null
          source_product_id: string | null
          tree_observation_id: string
        }
        Insert: {
          confidence_score?: number | null
          created_at?: string
          error_m?: number | null
          ground_truth_height_m?: number | null
          height_estimation_id?: string
          height_m: number
          is_final?: boolean
          method: string
          model_run_id?: string | null
          notes?: string | null
          source_dataset_id?: string | null
          source_product_id?: string | null
          tree_observation_id: string
        }
        Update: {
          confidence_score?: number | null
          created_at?: string
          error_m?: number | null
          ground_truth_height_m?: number | null
          height_estimation_id?: string
          height_m?: number
          is_final?: boolean
          method?: string
          model_run_id?: string | null
          notes?: string | null
          source_dataset_id?: string | null
          source_product_id?: string | null
          tree_observation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "canopy_height_estimations_model_run_id_fkey"
            columns: ["model_run_id"]
            isOneToOne: false
            referencedRelation: "model_runs"
            referencedColumns: ["model_run_id"]
          },
          {
            foreignKeyName: "canopy_height_estimations_source_dataset_id_fkey"
            columns: ["source_dataset_id"]
            isOneToOne: false
            referencedRelation: "sensor_datasets"
            referencedColumns: ["sensor_dataset_id"]
          },
          {
            foreignKeyName: "canopy_height_estimations_source_product_id_fkey"
            columns: ["source_product_id"]
            isOneToOne: false
            referencedRelation: "photogrammetry_products"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "canopy_height_estimations_tree_observation_id_fkey"
            columns: ["tree_observation_id"]
            isOneToOne: false
            referencedRelation: "tree_observations"
            referencedColumns: ["tree_observation_id"]
          },
        ]
      }
      confidence_review_flags: {
        Row: {
          assigned_to: string | null
          confidence_score: number | null
          created_at: string
          dismissed_reason: string | null
          flag_id: string
          flagged_at: string
          flagged_by: string
          flight_session_id: string | null
          mission_id: string | null
          reason: string | null
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          result_type: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          source_result_id: string | null
          status: string
          threshold_used: number | null
          tree_observation_id: string | null
          updated_at: string
          validation_session_id: string | null
        }
        Insert: {
          assigned_to?: string | null
          confidence_score?: number | null
          created_at?: string
          dismissed_reason?: string | null
          flag_id?: string
          flagged_at?: string
          flagged_by: string
          flight_session_id?: string | null
          mission_id?: string | null
          reason?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          result_type: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_result_id?: string | null
          status?: string
          threshold_used?: number | null
          tree_observation_id?: string | null
          updated_at?: string
          validation_session_id?: string | null
        }
        Update: {
          assigned_to?: string | null
          confidence_score?: number | null
          created_at?: string
          dismissed_reason?: string | null
          flag_id?: string
          flagged_at?: string
          flagged_by?: string
          flight_session_id?: string | null
          mission_id?: string | null
          reason?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          result_type?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_result_id?: string | null
          status?: string
          threshold_used?: number | null
          tree_observation_id?: string | null
          updated_at?: string
          validation_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "confidence_review_flags_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "confidence_review_flags_flagged_by_fkey"
            columns: ["flagged_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "confidence_review_flags_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "confidence_review_flags_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "confidence_review_flags_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "confidence_review_flags_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "confidence_review_flags_tree_observation_id_fkey"
            columns: ["tree_observation_id"]
            isOneToOne: false
            referencedRelation: "tree_observations"
            referencedColumns: ["tree_observation_id"]
          },
          {
            foreignKeyName: "confidence_review_flags_validation_session_id_fkey"
            columns: ["validation_session_id"]
            isOneToOne: false
            referencedRelation: "validation_sessions"
            referencedColumns: ["validation_session_id"]
          },
        ]
      }
      drone_sensors: {
        Row: {
          asset_code: string
          created_at: string
          drone_id: string | null
          manufacturer: string | null
          model: string | null
          name: string
          organization_id: string
          sensor_id: string
          sensor_type: string
          serial_number: string | null
          status: string
          updated_at: string
        }
        Insert: {
          asset_code: string
          created_at?: string
          drone_id?: string | null
          manufacturer?: string | null
          model?: string | null
          name: string
          organization_id: string
          sensor_id?: string
          sensor_type: string
          serial_number?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          asset_code?: string
          created_at?: string
          drone_id?: string | null
          manufacturer?: string | null
          model?: string | null
          name?: string
          organization_id?: string
          sensor_id?: string
          sensor_type?: string
          serial_number?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "drone_sensors_drone_id_fkey"
            columns: ["drone_id"]
            isOneToOne: false
            referencedRelation: "drones"
            referencedColumns: ["drone_id"]
          },
          {
            foreignKeyName: "drone_sensors_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
        ]
      }
      drones: {
        Row: {
          asset_code: string
          created_at: string
          drone_id: string
          manufacturer: string | null
          model: string | null
          name: string
          organization_id: string
          serial_number: string | null
          status: string
          updated_at: string
        }
        Insert: {
          asset_code: string
          created_at?: string
          drone_id?: string
          manufacturer?: string | null
          model?: string | null
          name: string
          organization_id: string
          serial_number?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          asset_code?: string
          created_at?: string
          drone_id?: string
          manufacturer?: string | null
          model?: string | null
          name?: string
          organization_id?: string
          serial_number?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "drones_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
        ]
      }
      exported_files: {
        Row: {
          export_id: string
          export_type: string
          exported_at: string
          exported_by: string
          file_name: string
          file_size_bytes: number | null
          mission_id: string | null
          report_id: string | null
          storage_path: string
        }
        Insert: {
          export_id?: string
          export_type: string
          exported_at?: string
          exported_by: string
          file_name: string
          file_size_bytes?: number | null
          mission_id?: string | null
          report_id?: string | null
          storage_path: string
        }
        Update: {
          export_id?: string
          export_type?: string
          exported_at?: string
          exported_by?: string
          file_name?: string
          file_size_bytes?: number | null
          mission_id?: string | null
          report_id?: string | null
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "exported_files_exported_by_fkey"
            columns: ["exported_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "exported_files_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "exported_files_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["report_id"]
          },
        ]
      }
      flight_checklist_templates: {
        Row: {
          checklist_type: string
          created_at: string
          created_by: string | null
          is_active: boolean
          items: Json
          name: string
          organization_id: string
          template_code: string
          template_id: string
          updated_at: string
          version: number
        }
        Insert: {
          checklist_type: string
          created_at?: string
          created_by?: string | null
          is_active?: boolean
          items?: Json
          name: string
          organization_id: string
          template_code: string
          template_id?: string
          updated_at?: string
          version?: number
        }
        Update: {
          checklist_type?: string
          created_at?: string
          created_by?: string | null
          is_active?: boolean
          items?: Json
          name?: string
          organization_id?: string
          template_code?: string
          template_id?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "flight_checklist_templates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "flight_checklist_templates_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
        ]
      }
      flight_checklists: {
        Row: {
          battery_ok: boolean
          camera_ok: boolean
          checked_by: string
          checklist_id: string
          checklist_type: string
          client_generated_id: string | null
          created_at: string
          depth_sensor_ok: boolean
          flight_session_id: string
          gps_ok: boolean
          overall_status: string
          remarks: string | null
          responses: Json
          revision: number
          storage_ok: boolean
          template_id: string | null
          updated_at: string
          weather_ok: boolean
        }
        Insert: {
          battery_ok: boolean
          camera_ok: boolean
          checked_by: string
          checklist_id?: string
          checklist_type: string
          client_generated_id?: string | null
          created_at?: string
          depth_sensor_ok: boolean
          flight_session_id: string
          gps_ok: boolean
          overall_status: string
          remarks?: string | null
          responses?: Json
          revision?: number
          storage_ok: boolean
          template_id?: string | null
          updated_at?: string
          weather_ok: boolean
        }
        Update: {
          battery_ok?: boolean
          camera_ok?: boolean
          checked_by?: string
          checklist_id?: string
          checklist_type?: string
          client_generated_id?: string | null
          created_at?: string
          depth_sensor_ok?: boolean
          flight_session_id?: string
          gps_ok?: boolean
          overall_status?: string
          remarks?: string | null
          responses?: Json
          revision?: number
          storage_ok?: boolean
          template_id?: string | null
          updated_at?: string
          weather_ok?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "flight_checklists_checked_by_fkey"
            columns: ["checked_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "flight_checklists_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "flight_checklists_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "flight_checklist_templates"
            referencedColumns: ["template_id"]
          },
        ]
      }
      flight_environment_logs: {
        Row: {
          environment_log_id: string
          flight_session_id: string
          humidity_percent: number | null
          notes: string | null
          recorded_at: string
          recorded_by: string
          temperature_c: number | null
          visibility_status: string | null
          weather_condition: string
          wind_speed_mps: number | null
        }
        Insert: {
          environment_log_id?: string
          flight_session_id: string
          humidity_percent?: number | null
          notes?: string | null
          recorded_at?: string
          recorded_by: string
          temperature_c?: number | null
          visibility_status?: string | null
          weather_condition: string
          wind_speed_mps?: number | null
        }
        Update: {
          environment_log_id?: string
          flight_session_id?: string
          humidity_percent?: number | null
          notes?: string | null
          recorded_at?: string
          recorded_by?: string
          temperature_c?: number | null
          visibility_status?: string | null
          weather_condition?: string
          wind_speed_mps?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "flight_environment_logs_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "flight_environment_logs_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      flight_sessions: {
        Row: {
          actual_avg_altitude_m: number | null
          approved_revision: number | null
          completed_by: string | null
          coverage_geom: unknown
          created_at: string
          created_by: string
          download_revision: number | null
          downloaded_at: string | null
          downloaded_by: string | null
          drone_id: string | null
          duration_minutes: number | null
          ended_at: string | null
          flight_session_id: string
          landing_location: unknown
          mission_id: string
          notes: string | null
          objective: string
          pilot_user_id: string | null
          planned_altitude_m: number | null
          planned_route: unknown
          planned_start: string | null
          quality_status: string
          recapture_of_flight_id: string | null
          rejection_reason: string | null
          requested_changes: string | null
          review_notes: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          revision: number
          sortie_code: string
          started_at: string | null
          status: string
          submitted_for_review_at: string | null
          takeoff_location: unknown
          updated_at: string
        }
        Insert: {
          actual_avg_altitude_m?: number | null
          approved_revision?: number | null
          completed_by?: string | null
          coverage_geom?: unknown
          created_at?: string
          created_by: string
          download_revision?: number | null
          downloaded_at?: string | null
          downloaded_by?: string | null
          drone_id?: string | null
          duration_minutes?: number | null
          ended_at?: string | null
          flight_session_id?: string
          landing_location?: unknown
          mission_id: string
          notes?: string | null
          objective?: string
          pilot_user_id?: string | null
          planned_altitude_m?: number | null
          planned_route?: unknown
          planned_start?: string | null
          quality_status?: string
          recapture_of_flight_id?: string | null
          rejection_reason?: string | null
          requested_changes?: string | null
          review_notes?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          revision?: number
          sortie_code: string
          started_at?: string | null
          status?: string
          submitted_for_review_at?: string | null
          takeoff_location?: unknown
          updated_at?: string
        }
        Update: {
          actual_avg_altitude_m?: number | null
          approved_revision?: number | null
          completed_by?: string | null
          coverage_geom?: unknown
          created_at?: string
          created_by?: string
          download_revision?: number | null
          downloaded_at?: string | null
          downloaded_by?: string | null
          drone_id?: string | null
          duration_minutes?: number | null
          ended_at?: string | null
          flight_session_id?: string
          landing_location?: unknown
          mission_id?: string
          notes?: string | null
          objective?: string
          pilot_user_id?: string | null
          planned_altitude_m?: number | null
          planned_route?: unknown
          planned_start?: string | null
          quality_status?: string
          recapture_of_flight_id?: string | null
          rejection_reason?: string | null
          requested_changes?: string | null
          review_notes?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          revision?: number
          sortie_code?: string
          started_at?: string | null
          status?: string
          submitted_for_review_at?: string | null
          takeoff_location?: unknown
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "flight_sessions_completed_by_fkey"
            columns: ["completed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "flight_sessions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "flight_sessions_downloaded_by_fkey"
            columns: ["downloaded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "flight_sessions_drone_id_fkey"
            columns: ["drone_id"]
            isOneToOne: false
            referencedRelation: "drones"
            referencedColumns: ["drone_id"]
          },
          {
            foreignKeyName: "flight_sessions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "flight_sessions_pilot_user_id_fkey"
            columns: ["pilot_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "flight_sessions_recapture_of_flight_id_fkey"
            columns: ["recapture_of_flight_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "flight_sessions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      flight_waypoints: {
        Row: {
          altitude_m: number | null
          created_at: string
          flight_session_id: string
          sequence_no: number
          waypoint_id: string
          waypoint_location: unknown
        }
        Insert: {
          altitude_m?: number | null
          created_at?: string
          flight_session_id: string
          sequence_no: number
          waypoint_id?: string
          waypoint_location: unknown
        }
        Update: {
          altitude_m?: number | null
          created_at?: string
          flight_session_id?: string
          sequence_no?: number
          waypoint_id?: string
          waypoint_location?: unknown
        }
        Relationships: [
          {
            foreignKeyName: "flight_waypoints_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
        ]
      }
      ground_truth_tree_records: {
        Row: {
          age_notes: string | null
          client_generated_id: string | null
          corrected_geometry: unknown
          crown_diameter_m: number | null
          diameter_cm: number | null
          estimated_age_years: number | null
          field_code: string
          ground_location: unknown
          ground_truth_id: string
          health_status: string | null
          height_m: number | null
          is_tree: boolean | null
          notes: string | null
          photo_path: string | null
          recorded_at: string
          recorded_by: string
          species_id: string | null
          updated_at: string
          validation_session_id: string
        }
        Insert: {
          age_notes?: string | null
          client_generated_id?: string | null
          corrected_geometry?: unknown
          crown_diameter_m?: number | null
          diameter_cm?: number | null
          estimated_age_years?: number | null
          field_code: string
          ground_location: unknown
          ground_truth_id?: string
          health_status?: string | null
          height_m?: number | null
          is_tree?: boolean | null
          notes?: string | null
          photo_path?: string | null
          recorded_at?: string
          recorded_by: string
          species_id?: string | null
          updated_at?: string
          validation_session_id: string
        }
        Update: {
          age_notes?: string | null
          client_generated_id?: string | null
          corrected_geometry?: unknown
          crown_diameter_m?: number | null
          diameter_cm?: number | null
          estimated_age_years?: number | null
          field_code?: string
          ground_location?: unknown
          ground_truth_id?: string
          health_status?: string | null
          height_m?: number | null
          is_tree?: boolean | null
          notes?: string | null
          photo_path?: string | null
          recorded_at?: string
          recorded_by?: string
          species_id?: string | null
          updated_at?: string
          validation_session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ground_truth_tree_records_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ground_truth_tree_records_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "mangrove_species"
            referencedColumns: ["species_id"]
          },
          {
            foreignKeyName: "ground_truth_tree_records_validation_session_id_fkey"
            columns: ["validation_session_id"]
            isOneToOne: false
            referencedRelation: "validation_sessions"
            referencedColumns: ["validation_session_id"]
          },
        ]
      }
      mangrove_species: {
        Row: {
          common_name: string | null
          created_at: string
          description: string
          is_active: boolean
          local_name: string | null
          scientific_name: string
          species_id: string
          typical_growth_rate: number | null
          updated_at: string
        }
        Insert: {
          common_name?: string | null
          created_at?: string
          description?: string
          is_active?: boolean
          local_name?: string | null
          scientific_name: string
          species_id?: string
          typical_growth_rate?: number | null
          updated_at?: string
        }
        Update: {
          common_name?: string | null
          created_at?: string
          description?: string
          is_active?: boolean
          local_name?: string | null
          scientific_name?: string
          species_id?: string
          typical_growth_rate?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      mangrove_tree_entities: {
        Row: {
          created_at: string
          current_status: string
          first_detected_mission_id: string | null
          initial_location: unknown
          persistent_tree_code: string
          site_id: string
          tree_entity_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_status?: string
          first_detected_mission_id?: string | null
          initial_location: unknown
          persistent_tree_code: string
          site_id: string
          tree_entity_id?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_status?: string
          first_detected_mission_id?: string | null
          initial_location?: unknown
          persistent_tree_code?: string
          site_id?: string
          tree_entity_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mangrove_tree_entities_first_detected_mission_id_fkey"
            columns: ["first_detected_mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "mangrove_tree_entities_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "survey_sites"
            referencedColumns: ["site_id"]
          },
        ]
      }
      media_assets: {
        Row: {
          altitude_m: number | null
          capture_location: unknown
          captured_at: string | null
          checksum_sha256: string | null
          client_generated_id: string | null
          created_at: string
          file_name: string
          file_size_bytes: number | null
          file_type: string
          flight_session_id: string
          media_id: string
          metadata: Json
          mime_type: string | null
          processing_status: string
          quality_score: number | null
          quality_status: string
          readiness_block_code: string | null
          readiness_block_message: string | null
          readiness_details: Json
          readiness_evaluated_at: string | null
          sensor_id: string | null
          storage_path: string
          updated_at: string
          upload_status: string
          uploaded_by: string | null
        }
        Insert: {
          altitude_m?: number | null
          capture_location?: unknown
          captured_at?: string | null
          checksum_sha256?: string | null
          client_generated_id?: string | null
          created_at?: string
          file_name: string
          file_size_bytes?: number | null
          file_type?: string
          flight_session_id: string
          media_id?: string
          metadata?: Json
          mime_type?: string | null
          processing_status?: string
          quality_score?: number | null
          quality_status?: string
          readiness_block_code?: string | null
          readiness_block_message?: string | null
          readiness_details?: Json
          readiness_evaluated_at?: string | null
          sensor_id?: string | null
          storage_path: string
          updated_at?: string
          upload_status?: string
          uploaded_by?: string | null
        }
        Update: {
          altitude_m?: number | null
          capture_location?: unknown
          captured_at?: string | null
          checksum_sha256?: string | null
          client_generated_id?: string | null
          created_at?: string
          file_name?: string
          file_size_bytes?: number | null
          file_type?: string
          flight_session_id?: string
          media_id?: string
          metadata?: Json
          mime_type?: string | null
          processing_status?: string
          quality_score?: number | null
          quality_status?: string
          readiness_block_code?: string | null
          readiness_block_message?: string | null
          readiness_details?: Json
          readiness_evaluated_at?: string | null
          sensor_id?: string | null
          storage_path?: string
          updated_at?: string
          upload_status?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "media_assets_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "media_assets_sensor_id_fkey"
            columns: ["sensor_id"]
            isOneToOne: false
            referencedRelation: "drone_sensors"
            referencedColumns: ["sensor_id"]
          },
          {
            foreignKeyName: "media_assets_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      mission_battery_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string
          assignment_id: string
          battery_id: string
          mission_id: string
          notes: string | null
          unassigned_at: string | null
        }
        Insert: {
          assigned_at?: string
          assigned_by: string
          assignment_id?: string
          battery_id: string
          mission_id: string
          notes?: string | null
          unassigned_at?: string | null
        }
        Update: {
          assigned_at?: string
          assigned_by?: string
          assignment_id?: string
          battery_id?: string
          mission_id?: string
          notes?: string | null
          unassigned_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mission_battery_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mission_battery_assignments_battery_id_fkey"
            columns: ["battery_id"]
            isOneToOne: false
            referencedRelation: "battery_packs"
            referencedColumns: ["battery_id"]
          },
          {
            foreignKeyName: "mission_battery_assignments_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
        ]
      }
      mission_coverage_areas: {
        Row: {
          area_hectares: number | null
          coverage_geom: unknown
          coverage_type: string
          created_at: string
          created_by: string
          flight_session_id: string | null
          mission_coverage_id: string
          mission_id: string
          source: string
          updated_at: string
        }
        Insert: {
          area_hectares?: number | null
          coverage_geom: unknown
          coverage_type: string
          created_at?: string
          created_by: string
          flight_session_id?: string | null
          mission_coverage_id?: string
          mission_id: string
          source?: string
          updated_at?: string
        }
        Update: {
          area_hectares?: number | null
          coverage_geom?: unknown
          coverage_type?: string
          created_at?: string
          created_by?: string
          flight_session_id?: string | null
          mission_coverage_id?: string
          mission_id?: string
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_coverage_areas_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mission_coverage_areas_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "mission_coverage_areas_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
        ]
      }
      mission_drone_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string
          assignment_id: string
          drone_id: string
          mission_id: string
          notes: string | null
          unassigned_at: string | null
        }
        Insert: {
          assigned_at?: string
          assigned_by: string
          assignment_id?: string
          drone_id: string
          mission_id: string
          notes?: string | null
          unassigned_at?: string | null
        }
        Update: {
          assigned_at?: string
          assigned_by?: string
          assignment_id?: string
          drone_id?: string
          mission_id?: string
          notes?: string | null
          unassigned_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mission_drone_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mission_drone_assignments_drone_id_fkey"
            columns: ["drone_id"]
            isOneToOne: false
            referencedRelation: "drones"
            referencedColumns: ["drone_id"]
          },
          {
            foreignKeyName: "mission_drone_assignments_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
        ]
      }
      mission_plot_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string
          mission_id: string
          plot_id: string
        }
        Insert: {
          assigned_at?: string
          assigned_by: string
          mission_id: string
          plot_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string
          mission_id?: string
          plot_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_plot_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mission_plot_assignments_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "mission_plot_assignments_plot_id_fkey"
            columns: ["plot_id"]
            isOneToOne: false
            referencedRelation: "monitoring_plots"
            referencedColumns: ["plot_id"]
          },
        ]
      }
      mission_sensor_assignments: {
        Row: {
          assigned_at: string
          assigned_by: string
          assignment_id: string
          mission_id: string
          notes: string | null
          sensor_id: string
          unassigned_at: string | null
        }
        Insert: {
          assigned_at?: string
          assigned_by: string
          assignment_id?: string
          mission_id: string
          notes?: string | null
          sensor_id: string
          unassigned_at?: string | null
        }
        Update: {
          assigned_at?: string
          assigned_by?: string
          assignment_id?: string
          mission_id?: string
          notes?: string | null
          sensor_id?: string
          unassigned_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mission_sensor_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mission_sensor_assignments_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "mission_sensor_assignments_sensor_id_fkey"
            columns: ["sensor_id"]
            isOneToOne: false
            referencedRelation: "drone_sensors"
            referencedColumns: ["sensor_id"]
          },
        ]
      }
      mission_team_members: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          mission_id: string
          team_role: string
          user_id: string
        }
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          mission_id: string
          team_role?: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          mission_id?: string
          team_role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_team_members_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mission_team_members_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "mission_team_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      mobile_download_events: {
        Row: {
          client_metadata: Json
          download_event_id: string
          downloaded_at: string
          event_key: string
          flight_revision: number
          flight_session_id: string
          last_synchronized_at: string | null
          mission_id: string
          mission_revision: number
          organization_id: string
          user_id: string
        }
        Insert: {
          client_metadata?: Json
          download_event_id?: string
          downloaded_at?: string
          event_key: string
          flight_revision: number
          flight_session_id: string
          last_synchronized_at?: string | null
          mission_id: string
          mission_revision: number
          organization_id: string
          user_id: string
        }
        Update: {
          client_metadata?: Json
          download_event_id?: string
          downloaded_at?: string
          event_key?: string
          flight_revision?: number
          flight_session_id?: string
          last_synchronized_at?: string | null
          mission_id?: string
          mission_revision?: number
          organization_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mobile_download_events_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "mobile_download_events_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "mobile_download_events_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "mobile_download_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      model_runs: {
        Row: {
          completed_at: string | null
          created_at: string
          endpoint_path: string | null
          error_message: string | null
          input_dataset_id: string | null
          input_media_id: string | null
          model_run_id: string
          model_version_id: string
          output_summary: Json
          parameters: Json
          processing_job_id: string
          processing_time_ms: number | null
          request_id: string | null
          response_metadata: Json
          run_status: string
          run_type: string
          service_id: string | null
          started_at: string | null
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          endpoint_path?: string | null
          error_message?: string | null
          input_dataset_id?: string | null
          input_media_id?: string | null
          model_run_id?: string
          model_version_id: string
          output_summary?: Json
          parameters?: Json
          processing_job_id: string
          processing_time_ms?: number | null
          request_id?: string | null
          response_metadata?: Json
          run_status?: string
          run_type: string
          service_id?: string | null
          started_at?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          endpoint_path?: string | null
          error_message?: string | null
          input_dataset_id?: string | null
          input_media_id?: string | null
          model_run_id?: string
          model_version_id?: string
          output_summary?: Json
          parameters?: Json
          processing_job_id?: string
          processing_time_ms?: number | null
          request_id?: string | null
          response_metadata?: Json
          run_status?: string
          run_type?: string
          service_id?: string | null
          started_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "model_runs_input_dataset_id_fkey"
            columns: ["input_dataset_id"]
            isOneToOne: false
            referencedRelation: "sensor_datasets"
            referencedColumns: ["sensor_dataset_id"]
          },
          {
            foreignKeyName: "model_runs_input_media_id_fkey"
            columns: ["input_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["media_id"]
          },
          {
            foreignKeyName: "model_runs_model_version_id_fkey"
            columns: ["model_version_id"]
            isOneToOne: false
            referencedRelation: "ai_model_versions"
            referencedColumns: ["version_id"]
          },
          {
            foreignKeyName: "model_runs_processing_job_id_fkey"
            columns: ["processing_job_id"]
            isOneToOne: false
            referencedRelation: "processing_jobs"
            referencedColumns: ["processing_job_id"]
          },
          {
            foreignKeyName: "model_runs_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "ai_services"
            referencedColumns: ["service_id"]
          },
        ]
      }
      monitoring_plots: {
        Row: {
          area_square_meters: number | null
          created_at: string
          created_by: string | null
          description: string | null
          name: string
          plot_code: string
          plot_geom: unknown
          plot_id: string
          site_id: string
          updated_at: string
        }
        Insert: {
          area_square_meters?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          name: string
          plot_code: string
          plot_geom: unknown
          plot_id?: string
          site_id: string
          updated_at?: string
        }
        Update: {
          area_square_meters?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          name?: string
          plot_code?: string
          plot_geom?: unknown
          plot_id?: string
          site_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "monitoring_plots_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "monitoring_plots_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "survey_sites"
            referencedColumns: ["site_id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_route: string | null
          actor_user_id: string | null
          created_at: string
          event_key: string
          flight_session_id: string | null
          media_id: string | null
          message: string
          metadata: Json
          mission_id: string | null
          notification_id: string
          notification_type: string
          organization_id: string
          processing_job_id: string | null
          read_at: string | null
          recipient_user_id: string
          title: string
          validation_session_id: string | null
        }
        Insert: {
          action_route?: string | null
          actor_user_id?: string | null
          created_at?: string
          event_key: string
          flight_session_id?: string | null
          media_id?: string | null
          message: string
          metadata?: Json
          mission_id?: string | null
          notification_id?: string
          notification_type: string
          organization_id: string
          processing_job_id?: string | null
          read_at?: string | null
          recipient_user_id: string
          title: string
          validation_session_id?: string | null
        }
        Update: {
          action_route?: string | null
          actor_user_id?: string | null
          created_at?: string
          event_key?: string
          flight_session_id?: string | null
          media_id?: string | null
          message?: string
          metadata?: Json
          mission_id?: string | null
          notification_id?: string
          notification_type?: string
          organization_id?: string
          processing_job_id?: string | null
          read_at?: string | null
          recipient_user_id?: string
          title?: string
          validation_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "notifications_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "notifications_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["media_id"]
          },
          {
            foreignKeyName: "notifications_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "notifications_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "notifications_processing_job_id_fkey"
            columns: ["processing_job_id"]
            isOneToOne: false
            referencedRelation: "processing_jobs"
            referencedColumns: ["processing_job_id"]
          },
          {
            foreignKeyName: "notifications_recipient_user_id_fkey"
            columns: ["recipient_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "notifications_validation_session_id_fkey"
            columns: ["validation_session_id"]
            isOneToOne: false
            referencedRelation: "validation_sessions"
            referencedColumns: ["validation_session_id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          name: string
          organization_id: string
          slug: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          name: string
          organization_id?: string
          slug: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          name?: string
          organization_id?: string
          slug?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      permissions: {
        Row: {
          code: string
          created_at: string
          description: string
          permission_id: string
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          description?: string
          permission_id?: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          permission_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      photogrammetry_products: {
        Row: {
          bounding_geom: unknown
          created_at: string
          file_format: string | null
          file_name: string
          mission_id: string
          processing_job_id: string | null
          product_id: string
          product_type: string
          resolution_cm_per_pixel: number | null
          spatial_reference: string | null
          storage_path: string
          updated_at: string
        }
        Insert: {
          bounding_geom?: unknown
          created_at?: string
          file_format?: string | null
          file_name: string
          mission_id: string
          processing_job_id?: string | null
          product_id?: string
          product_type: string
          resolution_cm_per_pixel?: number | null
          spatial_reference?: string | null
          storage_path: string
          updated_at?: string
        }
        Update: {
          bounding_geom?: unknown
          created_at?: string
          file_format?: string | null
          file_name?: string
          mission_id?: string
          processing_job_id?: string | null
          product_id?: string
          product_type?: string
          resolution_cm_per_pixel?: number | null
          spatial_reference?: string | null
          storage_path?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "photogrammetry_products_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "photogrammetry_products_processing_job_id_fkey"
            columns: ["processing_job_id"]
            isOneToOne: false
            referencedRelation: "processing_jobs"
            referencedColumns: ["processing_job_id"]
          },
        ]
      }
      processing_jobs: {
        Row: {
          annotated_output_path: string | null
          annotated_output_url: string | null
          attempt_number: number
          capability: string | null
          completed_at: string | null
          created_at: string
          created_by: string
          endpoint_path: string | null
          error_code: string | null
          error_message: string | null
          flight_session_id: string | null
          input_summary: Json
          job_status: string
          job_type: string
          media_type: string | null
          mission_id: string
          output_summary: Json
          persistence_error: string | null
          processing_job_id: string
          processing_time_ms: number | null
          request_id: string | null
          response_metadata: Json
          result_persistence_status: string
          retry_of_job_id: string | null
          service_id: string | null
          source_media_id: string | null
          started_at: string | null
          updated_at: string
        }
        Insert: {
          annotated_output_path?: string | null
          annotated_output_url?: string | null
          attempt_number?: number
          capability?: string | null
          completed_at?: string | null
          created_at?: string
          created_by: string
          endpoint_path?: string | null
          error_code?: string | null
          error_message?: string | null
          flight_session_id?: string | null
          input_summary?: Json
          job_status?: string
          job_type: string
          media_type?: string | null
          mission_id: string
          output_summary?: Json
          persistence_error?: string | null
          processing_job_id?: string
          processing_time_ms?: number | null
          request_id?: string | null
          response_metadata?: Json
          result_persistence_status?: string
          retry_of_job_id?: string | null
          service_id?: string | null
          source_media_id?: string | null
          started_at?: string | null
          updated_at?: string
        }
        Update: {
          annotated_output_path?: string | null
          annotated_output_url?: string | null
          attempt_number?: number
          capability?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string
          endpoint_path?: string | null
          error_code?: string | null
          error_message?: string | null
          flight_session_id?: string | null
          input_summary?: Json
          job_status?: string
          job_type?: string
          media_type?: string | null
          mission_id?: string
          output_summary?: Json
          persistence_error?: string | null
          processing_job_id?: string
          processing_time_ms?: number | null
          request_id?: string | null
          response_metadata?: Json
          result_persistence_status?: string
          retry_of_job_id?: string | null
          service_id?: string | null
          source_media_id?: string | null
          started_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "processing_jobs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "processing_jobs_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "processing_jobs_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "processing_jobs_retry_of_job_id_fkey"
            columns: ["retry_of_job_id"]
            isOneToOne: false
            referencedRelation: "processing_jobs"
            referencedColumns: ["processing_job_id"]
          },
          {
            foreignKeyName: "processing_jobs_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "ai_services"
            referencedColumns: ["service_id"]
          },
          {
            foreignKeyName: "processing_jobs_source_media_id_fkey"
            columns: ["source_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["media_id"]
          },
        ]
      }
      public_map_shares: {
        Row: {
          access_count: number
          created_at: string
          created_by: string
          expires_at: string
          last_accessed_at: string | null
          mission_id: string | null
          organization_id: string
          report_id: string | null
          revoked_at: string | null
          share_id: string
          share_scope: Json
          site_id: string | null
          token_hash: string
          updated_at: string
        }
        Insert: {
          access_count?: number
          created_at?: string
          created_by: string
          expires_at: string
          last_accessed_at?: string | null
          mission_id?: string | null
          organization_id: string
          report_id?: string | null
          revoked_at?: string | null
          share_id?: string
          share_scope?: Json
          site_id?: string | null
          token_hash: string
          updated_at?: string
        }
        Update: {
          access_count?: number
          created_at?: string
          created_by?: string
          expires_at?: string
          last_accessed_at?: string | null
          mission_id?: string | null
          organization_id?: string
          report_id?: string | null
          revoked_at?: string | null
          share_id?: string
          share_scope?: Json
          site_id?: string | null
          token_hash?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "public_map_shares_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "public_map_shares_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "public_map_shares_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "public_map_shares_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "reports"
            referencedColumns: ["report_id"]
          },
          {
            foreignKeyName: "public_map_shares_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "survey_sites"
            referencedColumns: ["site_id"]
          },
        ]
      }
      reports: {
        Row: {
          audience: string | null
          completeness_details: Json | null
          completeness_score: number | null
          created_at: string
          flight_ids: Json | null
          formats: Json | null
          generated_at: string
          generated_by: string
          interpretation: string | null
          limitations: string | null
          maps_charts: Json | null
          mission_id: string | null
          organization_id: string
          recommendations: string | null
          report_id: string
          report_type: string
          sections: Json | null
          site_id: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          audience?: string | null
          completeness_details?: Json | null
          completeness_score?: number | null
          created_at?: string
          flight_ids?: Json | null
          formats?: Json | null
          generated_at?: string
          generated_by: string
          interpretation?: string | null
          limitations?: string | null
          maps_charts?: Json | null
          mission_id?: string | null
          organization_id: string
          recommendations?: string | null
          report_id?: string
          report_type: string
          sections?: Json | null
          site_id?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          audience?: string | null
          completeness_details?: Json | null
          completeness_score?: number | null
          created_at?: string
          flight_ids?: Json | null
          formats?: Json | null
          generated_at?: string
          generated_by?: string
          interpretation?: string | null
          limitations?: string | null
          maps_charts?: Json | null
          mission_id?: string | null
          organization_id?: string
          recommendations?: string | null
          report_id?: string
          report_type?: string
          sections?: Json | null
          site_id?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_generated_by_fkey"
            columns: ["generated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "reports_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "reports_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "reports_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "survey_sites"
            referencedColumns: ["site_id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          granted_at: string
          permission_id: string
          role_id: string
        }
        Insert: {
          granted_at?: string
          permission_id: string
          role_id: string
        }
        Update: {
          granted_at?: string
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["permission_id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "role_access_profiles"
            referencedColumns: ["role_id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["role_id"]
          },
        ]
      }
      roles: {
        Row: {
          code: string
          created_at: string
          display_name: string
          is_system: boolean
          role_id: string
          updated_at: string
        }
        Insert: {
          code: string
          created_at?: string
          display_name: string
          is_system?: boolean
          role_id?: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          display_name?: string
          is_system?: boolean
          role_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      sensor_calibrations: {
        Row: {
          calibrated_at: string
          calibrated_by: string
          calibration_id: string
          created_at: string
          file_path: string | null
          is_valid: boolean
          method: string
          notes: string | null
          sensor_id: string
          updated_at: string
          valid_until: string | null
        }
        Insert: {
          calibrated_at: string
          calibrated_by: string
          calibration_id?: string
          created_at?: string
          file_path?: string | null
          is_valid?: boolean
          method: string
          notes?: string | null
          sensor_id: string
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          calibrated_at?: string
          calibrated_by?: string
          calibration_id?: string
          created_at?: string
          file_path?: string | null
          is_valid?: boolean
          method?: string
          notes?: string | null
          sensor_id?: string
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sensor_calibrations_sensor_id_fkey"
            columns: ["sensor_id"]
            isOneToOne: false
            referencedRelation: "drone_sensors"
            referencedColumns: ["sensor_id"]
          },
        ]
      }
      sensor_datasets: {
        Row: {
          created_at: string
          dataset_type: string
          file_format: string | null
          file_name: string
          flight_session_id: string
          metadata: Json
          quality_status: string
          sensor_dataset_id: string
          sensor_id: string
          spatial_reference: string
          storage_path: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          dataset_type: string
          file_format?: string | null
          file_name: string
          flight_session_id: string
          metadata?: Json
          quality_status?: string
          sensor_dataset_id?: string
          sensor_id: string
          spatial_reference?: string
          storage_path: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          dataset_type?: string
          file_format?: string | null
          file_name?: string
          flight_session_id?: string
          metadata?: Json
          quality_status?: string
          sensor_dataset_id?: string
          sensor_id?: string
          spatial_reference?: string
          storage_path?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sensor_datasets_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "sensor_datasets_sensor_id_fkey"
            columns: ["sensor_id"]
            isOneToOne: false
            referencedRelation: "drone_sensors"
            referencedColumns: ["sensor_id"]
          },
        ]
      }
      site_access_permissions: {
        Row: {
          access_permission_id: string
          created_at: string
          document_path: string | null
          issuing_agency: string
          permit_number: string | null
          permit_title: string
          site_id: string
          status: string
          updated_at: string
          valid_from: string | null
          valid_until: string | null
        }
        Insert: {
          access_permission_id?: string
          created_at?: string
          document_path?: string | null
          issuing_agency: string
          permit_number?: string | null
          permit_title: string
          site_id: string
          status?: string
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          access_permission_id?: string
          created_at?: string
          document_path?: string | null
          issuing_agency?: string
          permit_number?: string | null
          permit_title?: string
          site_id?: string
          status?: string
          updated_at?: string
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "site_access_permissions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "survey_sites"
            referencedColumns: ["site_id"]
          },
        ]
      }
      site_boundaries: {
        Row: {
          boundary_geom: unknown
          boundary_id: string
          boundary_type: string
          created_at: string
          created_by: string | null
          name: string
          notes: string | null
          site_id: string
          source: string
          updated_at: string
        }
        Insert: {
          boundary_geom: unknown
          boundary_id?: string
          boundary_type?: string
          created_at?: string
          created_by?: string | null
          name: string
          notes?: string | null
          site_id: string
          source?: string
          updated_at?: string
        }
        Update: {
          boundary_geom?: unknown
          boundary_id?: string
          boundary_type?: string
          created_at?: string
          created_by?: string | null
          name?: string
          notes?: string | null
          site_id?: string
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_boundaries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "site_boundaries_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "survey_sites"
            referencedColumns: ["site_id"]
          },
        ]
      }
      spatial_ref_sys: {
        Row: {
          auth_name: string | null
          auth_srid: number | null
          proj4text: string | null
          srid: number
          srtext: string | null
        }
        Insert: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid: number
          srtext?: string | null
        }
        Update: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid?: number
          srtext?: string | null
        }
        Relationships: []
      }
      species_classification_results: {
        Row: {
          classification_basis: Json
          classification_result_id: string
          confidence_score: number
          corrected_species_id: string | null
          created_at: string
          is_final: boolean
          model_run_id: string
          predicted_species_id: string | null
          predicted_species_name: string | null
          rank_no: number
          tree_observation_id: string
          validation_status: string
        }
        Insert: {
          classification_basis?: Json
          classification_result_id?: string
          confidence_score: number
          corrected_species_id?: string | null
          created_at?: string
          is_final?: boolean
          model_run_id: string
          predicted_species_id?: string | null
          predicted_species_name?: string | null
          rank_no: number
          tree_observation_id: string
          validation_status?: string
        }
        Update: {
          classification_basis?: Json
          classification_result_id?: string
          confidence_score?: number
          corrected_species_id?: string | null
          created_at?: string
          is_final?: boolean
          model_run_id?: string
          predicted_species_id?: string | null
          predicted_species_name?: string | null
          rank_no?: number
          tree_observation_id?: string
          validation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "species_classification_results_corrected_species_id_fkey"
            columns: ["corrected_species_id"]
            isOneToOne: false
            referencedRelation: "mangrove_species"
            referencedColumns: ["species_id"]
          },
          {
            foreignKeyName: "species_classification_results_model_run_id_fkey"
            columns: ["model_run_id"]
            isOneToOne: false
            referencedRelation: "model_runs"
            referencedColumns: ["model_run_id"]
          },
          {
            foreignKeyName: "species_classification_results_predicted_species_id_fkey"
            columns: ["predicted_species_id"]
            isOneToOne: false
            referencedRelation: "mangrove_species"
            referencedColumns: ["species_id"]
          },
          {
            foreignKeyName: "species_classification_results_tree_observation_id_fkey"
            columns: ["tree_observation_id"]
            isOneToOne: false
            referencedRelation: "tree_observations"
            referencedColumns: ["tree_observation_id"]
          },
        ]
      }
      species_growth_models: {
        Row: {
          coefficients: Json
          confidence_notes: string | null
          created_at: string
          formula_type: string
          growth_model_id: string
          max_height_m: number | null
          min_height_m: number | null
          model_name: string
          source_reference: string | null
          species_id: string
          updated_at: string
        }
        Insert: {
          coefficients?: Json
          confidence_notes?: string | null
          created_at?: string
          formula_type: string
          growth_model_id?: string
          max_height_m?: number | null
          min_height_m?: number | null
          model_name: string
          source_reference?: string | null
          species_id: string
          updated_at?: string
        }
        Update: {
          coefficients?: Json
          confidence_notes?: string | null
          created_at?: string
          formula_type?: string
          growth_model_id?: string
          max_height_m?: number | null
          min_height_m?: number | null
          model_name?: string
          source_reference?: string | null
          species_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "species_growth_models_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "mangrove_species"
            referencedColumns: ["species_id"]
          },
        ]
      }
      survey_missions: {
        Row: {
          actual_end: string | null
          actual_start: string | null
          approved_by: string | null
          approved_revision: number | null
          coverage_completed_ha: number
          coverage_target_ha: number | null
          created_at: string
          created_by: string
          mission_code: string
          mission_id: string
          notes: string
          objective: string
          organization_id: string
          planned_end: string
          planned_start: string
          priority: string
          rejection_reason: string | null
          requested_changes: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          revision: number
          site_id: string
          status: string
          submitted_at: string | null
          submitted_by: string | null
          title: string
          updated_at: string
        }
        Insert: {
          actual_end?: string | null
          actual_start?: string | null
          approved_by?: string | null
          approved_revision?: number | null
          coverage_completed_ha?: number
          coverage_target_ha?: number | null
          created_at?: string
          created_by: string
          mission_code: string
          mission_id?: string
          notes?: string
          objective?: string
          organization_id: string
          planned_end: string
          planned_start: string
          priority?: string
          rejection_reason?: string | null
          requested_changes?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          revision?: number
          site_id: string
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          actual_end?: string | null
          actual_start?: string | null
          approved_by?: string | null
          approved_revision?: number | null
          coverage_completed_ha?: number
          coverage_target_ha?: number | null
          created_at?: string
          created_by?: string
          mission_code?: string
          mission_id?: string
          notes?: string
          objective?: string
          organization_id?: string
          planned_end?: string
          planned_start?: string
          priority?: string
          rejection_reason?: string | null
          requested_changes?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          revision?: number
          site_id?: string
          status?: string
          submitted_at?: string | null
          submitted_by?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_missions_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "survey_missions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "survey_missions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "survey_missions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "survey_missions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "survey_sites"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "survey_missions_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      survey_sites: {
        Row: {
          access_notes: string | null
          area_hectares: number | null
          barangay: string | null
          center_point: unknown
          city_municipality: string | null
          country: string | null
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: string
          environment_type: string | null
          geometry_source: string | null
          name: string
          organization_id: string
          province: string | null
          site_code: string
          site_id: string
          status: string
          updated_at: string
        }
        Insert: {
          access_notes?: string | null
          area_hectares?: number | null
          barangay?: string | null
          center_point: unknown
          city_municipality?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string
          environment_type?: string | null
          geometry_source?: string | null
          name: string
          organization_id: string
          province?: string | null
          site_code: string
          site_id?: string
          status?: string
          updated_at?: string
        }
        Update: {
          access_notes?: string | null
          area_hectares?: number | null
          barangay?: string | null
          center_point?: unknown
          city_municipality?: string | null
          country?: string | null
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: string
          environment_type?: string | null
          geometry_source?: string | null
          name?: string
          organization_id?: string
          province?: string | null
          site_code?: string
          site_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "survey_sites_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "survey_sites_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
        ]
      }
      training_dataset_items: {
        Row: {
          content_hash: string | null
          created_at: string
          dataset_split: string
          review_notes: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          species_id: string | null
          storage_path: string
          training_dataset_id: string
          training_dataset_item_id: string
          updated_at: string
        }
        Insert: {
          content_hash?: string | null
          created_at?: string
          dataset_split?: string
          review_notes?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          species_id?: string | null
          storage_path: string
          training_dataset_id: string
          training_dataset_item_id?: string
          updated_at?: string
        }
        Update: {
          content_hash?: string | null
          created_at?: string
          dataset_split?: string
          review_notes?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          species_id?: string | null
          storage_path?: string
          training_dataset_id?: string
          training_dataset_item_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_dataset_items_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "training_dataset_items_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "mangrove_species"
            referencedColumns: ["species_id"]
          },
          {
            foreignKeyName: "training_dataset_items_training_dataset_id_fkey"
            columns: ["training_dataset_id"]
            isOneToOne: false
            referencedRelation: "training_datasets"
            referencedColumns: ["training_dataset_id"]
          },
        ]
      }
      training_datasets: {
        Row: {
          created_at: string
          created_by: string | null
          dataset_name: string
          dataset_type: string
          description: string | null
          organization_id: string
          required_approved_items: number
          source: string
          status: string
          training_dataset_id: string
          updated_at: string
          version_label: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          dataset_name: string
          dataset_type: string
          description?: string | null
          organization_id: string
          required_approved_items?: number
          source?: string
          status?: string
          training_dataset_id?: string
          updated_at?: string
          version_label: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          dataset_name?: string
          dataset_type?: string
          description?: string | null
          organization_id?: string
          required_approved_items?: number
          source?: string
          status?: string
          training_dataset_id?: string
          updated_at?: string
          version_label?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_datasets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "training_datasets_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
        ]
      }
      tree_count_summaries: {
        Row: {
          count_confidence_score: number | null
          created_at: string
          estimated_density_per_hectare: number | null
          mission_id: string
          model_run_id: string | null
          processing_job_id: string | null
          site_id: string
          species_id: string | null
          total_detected_trees: number
          tree_count_summary_id: string
          updated_at: string
          validated_tree_count: number
        }
        Insert: {
          count_confidence_score?: number | null
          created_at?: string
          estimated_density_per_hectare?: number | null
          mission_id: string
          model_run_id?: string | null
          processing_job_id?: string | null
          site_id: string
          species_id?: string | null
          total_detected_trees: number
          tree_count_summary_id?: string
          updated_at?: string
          validated_tree_count?: number
        }
        Update: {
          count_confidence_score?: number | null
          created_at?: string
          estimated_density_per_hectare?: number | null
          mission_id?: string
          model_run_id?: string | null
          processing_job_id?: string | null
          site_id?: string
          species_id?: string | null
          total_detected_trees?: number
          tree_count_summary_id?: string
          updated_at?: string
          validated_tree_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "tree_count_summaries_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "tree_count_summaries_model_run_id_fkey"
            columns: ["model_run_id"]
            isOneToOne: false
            referencedRelation: "model_runs"
            referencedColumns: ["model_run_id"]
          },
          {
            foreignKeyName: "tree_count_summaries_processing_job_id_fkey"
            columns: ["processing_job_id"]
            isOneToOne: false
            referencedRelation: "processing_jobs"
            referencedColumns: ["processing_job_id"]
          },
          {
            foreignKeyName: "tree_count_summaries_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "survey_sites"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "tree_count_summaries_species_id_fkey"
            columns: ["species_id"]
            isOneToOne: false
            referencedRelation: "mangrove_species"
            referencedColumns: ["species_id"]
          },
        ]
      }
      tree_observations: {
        Row: {
          accepted_species_id: string | null
          bounding_box: Json | null
          created_at: string
          crown_polygon: unknown
          detection_confidence: number | null
          detection_index: number | null
          final_estimated_age_years: number | null
          final_height_m: number | null
          flight_session_id: string | null
          frame_number: number | null
          mission_id: string | null
          model_run_id: string | null
          model_version_id: string | null
          organization_id: string
          predicted_species_id: string | null
          request_id: string | null
          site_id: string
          source_media_id: string | null
          tree_code: string
          tree_entity_id: string | null
          tree_location: unknown
          tree_observation_id: string
          updated_at: string
          validation_status: string
        }
        Insert: {
          accepted_species_id?: string | null
          bounding_box?: Json | null
          created_at?: string
          crown_polygon?: unknown
          detection_confidence?: number | null
          detection_index?: number | null
          final_estimated_age_years?: number | null
          final_height_m?: number | null
          flight_session_id?: string | null
          frame_number?: number | null
          mission_id?: string | null
          model_run_id?: string | null
          model_version_id?: string | null
          organization_id: string
          predicted_species_id?: string | null
          request_id?: string | null
          site_id: string
          source_media_id?: string | null
          tree_code: string
          tree_entity_id?: string | null
          tree_location?: unknown
          tree_observation_id?: string
          updated_at?: string
          validation_status?: string
        }
        Update: {
          accepted_species_id?: string | null
          bounding_box?: Json | null
          created_at?: string
          crown_polygon?: unknown
          detection_confidence?: number | null
          detection_index?: number | null
          final_estimated_age_years?: number | null
          final_height_m?: number | null
          flight_session_id?: string | null
          frame_number?: number | null
          mission_id?: string | null
          model_run_id?: string | null
          model_version_id?: string | null
          organization_id?: string
          predicted_species_id?: string | null
          request_id?: string | null
          site_id?: string
          source_media_id?: string | null
          tree_code?: string
          tree_entity_id?: string | null
          tree_location?: unknown
          tree_observation_id?: string
          updated_at?: string
          validation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "tree_observations_accepted_species_id_fkey"
            columns: ["accepted_species_id"]
            isOneToOne: false
            referencedRelation: "mangrove_species"
            referencedColumns: ["species_id"]
          },
          {
            foreignKeyName: "tree_observations_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "tree_observations_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "tree_observations_model_run_id_fkey"
            columns: ["model_run_id"]
            isOneToOne: false
            referencedRelation: "model_runs"
            referencedColumns: ["model_run_id"]
          },
          {
            foreignKeyName: "tree_observations_model_version_id_fkey"
            columns: ["model_version_id"]
            isOneToOne: false
            referencedRelation: "ai_model_versions"
            referencedColumns: ["version_id"]
          },
          {
            foreignKeyName: "tree_observations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "tree_observations_predicted_species_id_fkey"
            columns: ["predicted_species_id"]
            isOneToOne: false
            referencedRelation: "mangrove_species"
            referencedColumns: ["species_id"]
          },
          {
            foreignKeyName: "tree_observations_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "survey_sites"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "tree_observations_source_media_id_fkey"
            columns: ["source_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["media_id"]
          },
          {
            foreignKeyName: "tree_observations_tree_entity_id_fkey"
            columns: ["tree_entity_id"]
            isOneToOne: false
            referencedRelation: "mangrove_tree_entities"
            referencedColumns: ["tree_entity_id"]
          },
        ]
      }
      user_roles: {
        Row: {
          assigned_at: string
          assigned_by: string | null
          role_id: string
          user_id: string
        }
        Insert: {
          assigned_at?: string
          assigned_by?: string | null
          role_id: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          assigned_by?: string | null
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "role_access_profiles"
            referencedColumns: ["role_id"]
          },
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["role_id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string
          deleted_at: string | null
          display_name: string
          email: string
          last_login_at: string | null
          organization_id: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          display_name: string
          email: string
          last_login_at?: string | null
          organization_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          display_name?: string
          email?: string
          last_login_at?: string | null
          organization_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "users_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
        ]
      }
      validation_matches: {
        Row: {
          accepted_age_years: number | null
          accepted_height_m: number | null
          accepted_is_tree: boolean | null
          accepted_species_id: string | null
          age_error_years: number | null
          corrected_geometry: unknown
          decision: string
          distance_error_m: number | null
          ground_truth_id: string | null
          height_error_m: number | null
          matched_at: string
          matched_by: string
          notes: string | null
          original_prediction: Json
          species_correct: boolean | null
          tree_observation_id: string | null
          updated_at: string
          validation_evidence: Json
          validation_match_id: string
          validation_session_id: string | null
        }
        Insert: {
          accepted_age_years?: number | null
          accepted_height_m?: number | null
          accepted_is_tree?: boolean | null
          accepted_species_id?: string | null
          age_error_years?: number | null
          corrected_geometry?: unknown
          decision: string
          distance_error_m?: number | null
          ground_truth_id?: string | null
          height_error_m?: number | null
          matched_at?: string
          matched_by: string
          notes?: string | null
          original_prediction?: Json
          species_correct?: boolean | null
          tree_observation_id?: string | null
          updated_at?: string
          validation_evidence?: Json
          validation_match_id?: string
          validation_session_id?: string | null
        }
        Update: {
          accepted_age_years?: number | null
          accepted_height_m?: number | null
          accepted_is_tree?: boolean | null
          accepted_species_id?: string | null
          age_error_years?: number | null
          corrected_geometry?: unknown
          decision?: string
          distance_error_m?: number | null
          ground_truth_id?: string | null
          height_error_m?: number | null
          matched_at?: string
          matched_by?: string
          notes?: string | null
          original_prediction?: Json
          species_correct?: boolean | null
          tree_observation_id?: string | null
          updated_at?: string
          validation_evidence?: Json
          validation_match_id?: string
          validation_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "validation_matches_accepted_species_id_fkey"
            columns: ["accepted_species_id"]
            isOneToOne: false
            referencedRelation: "mangrove_species"
            referencedColumns: ["species_id"]
          },
          {
            foreignKeyName: "validation_matches_ground_truth_id_fkey"
            columns: ["ground_truth_id"]
            isOneToOne: false
            referencedRelation: "ground_truth_tree_records"
            referencedColumns: ["ground_truth_id"]
          },
          {
            foreignKeyName: "validation_matches_matched_by_fkey"
            columns: ["matched_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "validation_matches_tree_observation_id_fkey"
            columns: ["tree_observation_id"]
            isOneToOne: false
            referencedRelation: "tree_observations"
            referencedColumns: ["tree_observation_id"]
          },
          {
            foreignKeyName: "validation_matches_validation_session_id_fkey"
            columns: ["validation_session_id"]
            isOneToOne: false
            referencedRelation: "validation_sessions"
            referencedColumns: ["validation_session_id"]
          },
        ]
      }
      validation_sessions: {
        Row: {
          assigned_to: string | null
          completed_at: string | null
          completion_notes: string | null
          created_at: string
          created_by: string
          flight_session_id: string | null
          mission_id: string | null
          notes: string | null
          organization_id: string
          plot_id: string | null
          processing_job_id: string | null
          revision: number
          session_name: string | null
          site_id: string
          source_media_id: string | null
          status: string
          updated_at: string
          validation_date: string | null
          validation_method: string | null
          validation_session_id: string
          validation_state: string
        }
        Insert: {
          assigned_to?: string | null
          completed_at?: string | null
          completion_notes?: string | null
          created_at?: string
          created_by: string
          flight_session_id?: string | null
          mission_id?: string | null
          notes?: string | null
          organization_id: string
          plot_id?: string | null
          processing_job_id?: string | null
          revision?: number
          session_name?: string | null
          site_id: string
          source_media_id?: string | null
          status?: string
          updated_at?: string
          validation_date?: string | null
          validation_method?: string | null
          validation_session_id?: string
          validation_state?: string
        }
        Update: {
          assigned_to?: string | null
          completed_at?: string | null
          completion_notes?: string | null
          created_at?: string
          created_by?: string
          flight_session_id?: string | null
          mission_id?: string | null
          notes?: string | null
          organization_id?: string
          plot_id?: string | null
          processing_job_id?: string | null
          revision?: number
          session_name?: string | null
          site_id?: string
          source_media_id?: string | null
          status?: string
          updated_at?: string
          validation_date?: string | null
          validation_method?: string | null
          validation_session_id?: string
          validation_state?: string
        }
        Relationships: [
          {
            foreignKeyName: "validation_sessions_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "validation_sessions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "validation_sessions_flight_session_id_fkey"
            columns: ["flight_session_id"]
            isOneToOne: false
            referencedRelation: "flight_sessions"
            referencedColumns: ["flight_session_id"]
          },
          {
            foreignKeyName: "validation_sessions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "survey_missions"
            referencedColumns: ["mission_id"]
          },
          {
            foreignKeyName: "validation_sessions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "validation_sessions_plot_id_fkey"
            columns: ["plot_id"]
            isOneToOne: false
            referencedRelation: "monitoring_plots"
            referencedColumns: ["plot_id"]
          },
          {
            foreignKeyName: "validation_sessions_processing_job_id_fkey"
            columns: ["processing_job_id"]
            isOneToOne: false
            referencedRelation: "processing_jobs"
            referencedColumns: ["processing_job_id"]
          },
          {
            foreignKeyName: "validation_sessions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "survey_sites"
            referencedColumns: ["site_id"]
          },
          {
            foreignKeyName: "validation_sessions_source_media_id_fkey"
            columns: ["source_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["media_id"]
          },
        ]
      }
      workflow_approval_history: {
        Row: {
          approval_history_id: string
          created_at: string
          decided_at: string | null
          entity_id: string
          entity_type: string
          event_key: string
          event_type: string
          new_status: string
          notes: string | null
          organization_id: string
          previous_status: string
          reviewer_id: string | null
          revision: number
          submitted_at: string | null
          submitted_by: string | null
        }
        Insert: {
          approval_history_id?: string
          created_at?: string
          decided_at?: string | null
          entity_id: string
          entity_type: string
          event_key: string
          event_type: string
          new_status: string
          notes?: string | null
          organization_id: string
          previous_status: string
          reviewer_id?: string | null
          revision: number
          submitted_at?: string | null
          submitted_by?: string | null
        }
        Update: {
          approval_history_id?: string
          created_at?: string
          decided_at?: string | null
          entity_id?: string
          entity_type?: string
          event_key?: string
          event_type?: string
          new_status?: string
          notes?: string | null
          organization_id?: string
          previous_status?: string
          reviewer_id?: string | null
          revision?: number
          submitted_at?: string | null
          submitted_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workflow_approval_history_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["organization_id"]
          },
          {
            foreignKeyName: "workflow_approval_history_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "workflow_approval_history_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Views: {
      geography_columns: {
        Row: {
          coord_dimension: number | null
          f_geography_column: unknown
          f_table_catalog: unknown
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        Relationships: []
      }
      geometry_columns: {
        Row: {
          coord_dimension: number | null
          f_geometry_column: unknown
          f_table_catalog: string | null
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        Insert: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Update: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Relationships: []
      }
      role_access_profiles: {
        Row: {
          code: string | null
          display_name: string | null
          is_system: boolean | null
          permission_codes: string[] | null
          role_id: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      _postgis_deprecate: {
        Args: { newname: string; oldname: string; version: string }
        Returns: undefined
      }
      _postgis_index_extent: {
        Args: { col: string; tbl: unknown }
        Returns: unknown
      }
      _postgis_pgsql_version: { Args: never; Returns: string }
      _postgis_scripts_pgsql_version: { Args: never; Returns: string }
      _postgis_selectivity: {
        Args: { att_name: string; geom: unknown; mode?: string; tbl: unknown }
        Returns: number
      }
      _postgis_stats: {
        Args: { ""?: string; att_name: string; tbl: unknown }
        Returns: string
      }
      _st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_crosses: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      _st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_intersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      _st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      _st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      _st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_sortablehash: { Args: { geom: unknown }; Returns: number }
      _st_touches: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_voronoi: {
        Args: {
          clip?: unknown
          g1: unknown
          return_polygons?: boolean
          tolerance?: number
        }
        Returns: unknown
      }
      _st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      addauth: { Args: { "": string }; Returns: boolean }
      addgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              new_dim: number
              new_srid_in: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
      assert_researcher_analysis_access: {
        Args: { p_mission_id: string }
        Returns: undefined
      }
      assert_researcher_validation_access: {
        Args: { p_mission_id: string; p_permission: string }
        Returns: undefined
      }
      assert_researcher_workflow_permission: {
        Args: { p_permission: string }
        Returns: undefined
      }
      assign_user_role: {
        Args: { p_role_code: string; p_user_id: string }
        Returns: undefined
      }
      can_access_media_asset: { Args: { p_media: string }; Returns: boolean }
      can_access_media_storage_path: {
        Args: { p_name: string }
        Returns: boolean
      }
      can_view_mission: { Args: { p_mission: string }; Returns: boolean }
      check_report_completeness: {
        Args: { p_mission_id: string; p_site_id: string }
        Returns: Json
      }
      complete_validation_task: {
        Args: {
          p_expected_revision: number
          p_notes: string
          p_validation_session: string
        }
        Returns: Json
      }
      compute_validation_match_errors: {
        Args: { p_validation_match_id: string }
        Returns: Json
      }
      create_assigned_flight: {
        Args: {
          p_altitude: number
          p_drone: string
          p_mission: string
          p_sortie_code: string
        }
        Returns: string
      }
      create_processing_job_for_flight: {
        Args: { p_flight: string; p_input?: Json; p_job_type: string }
        Returns: string
      }
      create_researcher_ground_truth_record: {
        Args: { p_payload: Json }
        Returns: Json
      }
      create_researcher_mission_journey: {
        Args: { p_payload: Json }
        Returns: Json
      }
      create_researcher_mission_journey_v2: {
        Args: { p_payload: Json }
        Returns: Json
      }
      create_researcher_monitoring_plot: {
        Args: { p_payload: Json }
        Returns: Json
      }
      create_researcher_site_boundary: {
        Args: { p_payload: Json }
        Returns: Json
      }
      create_researcher_survey_site: {
        Args: { p_payload: Json }
        Returns: Json
      }
      create_researcher_validation_session: {
        Args: { p_payload: Json }
        Returns: Json
      }
      create_workflow_notification: {
        Args: {
          p_action_route?: string
          p_actor?: string
          p_event_key: string
          p_flight?: string
          p_media?: string
          p_message: string
          p_metadata?: Json
          p_mission?: string
          p_processing_job?: string
          p_recipient: string
          p_title: string
          p_type: string
          p_validation?: string
        }
        Returns: string
      }
      current_app_user_id: { Args: never; Returns: string }
      current_user_organization_id: { Args: never; Returns: string }
      disablelongtransactions: { Args: never; Returns: string }
      dropgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { column_name: string; table_name: string }; Returns: string }
      dropgeometrytable:
        | {
            Args: {
              catalog_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { schema_name: string; table_name: string }; Returns: string }
        | { Args: { table_name: string }; Returns: string }
      enablelongtransactions: { Args: never; Returns: string }
      equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      finalize_processing_lifecycle: {
        Args: {
          p_error?: string
          p_media: string
          p_processing_job: string
          p_succeeded: boolean
        }
        Returns: Json
      }
      find_tree_observations_near_point: {
        Args: {
          p_latitude: number
          p_longitude: number
          p_mission_id?: string
          p_radius_meters: number
        }
        Returns: {
          accepted_species_id: string | null
          bounding_box: Json | null
          created_at: string
          crown_polygon: unknown
          detection_confidence: number | null
          detection_index: number | null
          final_estimated_age_years: number | null
          final_height_m: number | null
          flight_session_id: string | null
          frame_number: number | null
          mission_id: string | null
          model_run_id: string | null
          model_version_id: string | null
          organization_id: string
          predicted_species_id: string | null
          request_id: string | null
          site_id: string
          source_media_id: string | null
          tree_code: string
          tree_entity_id: string | null
          tree_location: unknown
          tree_observation_id: string
          updated_at: string
          validation_status: string
        }[]
        SetofOptions: {
          from: "*"
          to: "tree_observations"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      geometry: { Args: { "": string }; Returns: unknown }
      geometry_above: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_below: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_cmp: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_contained_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_distance_box: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_distance_centroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_eq: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_ge: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_gt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_le: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_left: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_lt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overabove: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overbelow: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overleft: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overright: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_right: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_within: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geomfromewkt: { Args: { "": string }; Returns: unknown }
      get_admin_dashboard_snapshot: { Args: never; Returns: Json }
      get_age_analysis: {
        Args: {
          p_confidence_max?: number
          p_confidence_min?: number
          p_date_from?: string
          p_date_to?: string
          p_flight_id?: string
          p_mission_id: string
          p_model_version_id?: string
          p_page?: number
          p_page_size?: number
          p_validation_status?: string
        }
        Returns: Json
      }
      get_age_approximation_geojson: {
        Args: { p_flight?: string; p_mission: string }
        Returns: Json
      }
      get_ai_management_overview: { Args: never; Returns: Json }
      get_approval_work_item: {
        Args: { p_entity: string; p_entity_type: string }
        Returns: Json
      }
      get_canopy_height_analysis: {
        Args: {
          p_confidence_max?: number
          p_confidence_min?: number
          p_date_from?: string
          p_date_to?: string
          p_flight_id?: string
          p_mission_id: string
          p_model_version_id?: string
          p_page?: number
          p_page_size?: number
          p_validation_status?: string
        }
        Returns: Json
      }
      get_canopy_height_geojson: {
        Args: { p_flight?: string; p_mission: string }
        Returns: Json
      }
      get_confidence_review_queue: {
        Args: {
          p_flight_id?: string
          p_mission_id: string
          p_page?: number
          p_page_size?: number
          p_result_type?: string
          p_severity?: string
          p_status?: string
        }
        Returns: Json
      }
      get_current_authorization: {
        Args: never
        Returns: {
          email: string
          name: string
          organization: string
          permissions: string[]
          role_code: string
          status: string
          user_id: string
        }[]
      }
      get_development_seed_verification: { Args: never; Returns: Json }
      get_flight_route_geojson: {
        Args: { p_flight_session_id: string }
        Returns: Json
      }
      get_flight_route_map: { Args: { p_flight: string }; Returns: Json }
      get_flight_workspace: { Args: { p_flight: string }; Returns: Json }
      get_flights_pending_review: { Args: never; Returns: Json[] }
      get_media_processing_readiness: {
        Args: { p_media: string }
        Returns: Json
      }
      get_mission_ai_results: { Args: { p_mission: string }; Returns: Json }
      get_mission_coverage_geojson: {
        Args: { p_mission_id: string }
        Returns: Json
      }
      get_mission_map: { Args: { p_mission: string }; Returns: Json }
      get_mission_workspace: { Args: { p_mission: string }; Returns: Json }
      get_mobile_assigned_mission_packages: {
        Args: { p_mission_id?: string }
        Returns: Json
      }
      get_mobile_assigned_mission_packages_base: {
        Args: { p_mission_id?: string }
        Returns: Json
      }
      get_mobile_assigned_mission_packages_unfiltered: {
        Args: { p_mission_id?: string }
        Returns: Json
      }
      get_operational_lifecycle_dashboard: { Args: never; Returns: Json }
      get_researcher_analysis_payload: {
        Args: {
          p_confidence_max?: number
          p_confidence_min?: number
          p_date_from?: string
          p_date_to?: string
          p_flight_id?: string
          p_kind: string
          p_mission_id: string
          p_model_version_id?: string
          p_page?: number
          p_page_size?: number
          p_validation_status?: string
        }
        Returns: Json
      }
      get_researcher_analysis_scopes: { Args: never; Returns: Json }
      get_researcher_mission_planning_options: {
        Args: { p_site_id?: string }
        Returns: Json
      }
      get_researcher_validation_scopes: { Args: never; Returns: Json }
      get_role_dashboard_summary: { Args: never; Returns: Json }
      get_species_analysis: {
        Args: {
          p_confidence_max?: number
          p_confidence_min?: number
          p_date_from?: string
          p_date_to?: string
          p_flight_id?: string
          p_mission_id: string
          p_model_version_id?: string
          p_page?: number
          p_page_size?: number
          p_validation_status?: string
        }
        Returns: Json
      }
      get_species_distribution_geojson: {
        Args: { p_flight?: string; p_mission: string }
        Returns: Json
      }
      get_survey_site_map: { Args: { p_site: string }; Returns: Json }
      get_tree_detection_analysis: {
        Args: {
          p_confidence_max?: number
          p_confidence_min?: number
          p_date_from?: string
          p_date_to?: string
          p_flight_id?: string
          p_mission_id: string
          p_model_version_id?: string
          p_page?: number
          p_page_size?: number
          p_validation_status?: string
        }
        Returns: Json
      }
      get_tree_detection_geojson: {
        Args: { p_flight?: string; p_mission: string }
        Returns: Json
      }
      get_tree_result_detail: { Args: { p_tree: string }; Returns: Json }
      get_validation_matches_geojson: {
        Args: { p_validation: string }
        Returns: Json
      }
      get_validation_workspace: {
        Args: { p_validation_session_id: string }
        Returns: Json
      }
      gettransactionid: { Args: never; Returns: unknown }
      has_permission: { Args: { p_code: string }; Returns: boolean }
      has_role: { Args: { p_role: string }; Returns: boolean }
      is_assigned_to_mission: { Args: { p_mission: string }; Returns: boolean }
      list_users_with_roles: {
        Args: never
        Returns: {
          email: string
          last_login_at: string
          name: string
          organization: string
          role_code: string
          status: string
          user_id: string
        }[]
      }
      longtransactionsenabled: { Args: never; Returns: boolean }
      manage_admin_record: {
        Args: {
          p_action: string
          p_entity: string
          p_id?: string
          p_payload?: Json
        }
        Returns: string
      }
      mark_notification_read: {
        Args: { p_notification?: string }
        Returns: number
      }
      mobile_can_access_flight: { Args: { p_flight: string }; Returns: boolean }
      mobile_can_access_mission: {
        Args: { p_mission: string }
        Returns: boolean
      }
      mobile_media_path_is_authorized: {
        Args: { p_name: string }
        Returns: boolean
      }
      owns_flight: { Args: { p_flight: string }; Returns: boolean }
      populate_geometry_columns:
        | { Args: { tbl_oid: unknown; use_typmod?: boolean }; Returns: number }
        | { Args: { use_typmod?: boolean }; Returns: string }
      postgis_constraint_dims: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_srid: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_type: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: string
      }
      postgis_extensions_upgrade: { Args: never; Returns: string }
      postgis_full_version: { Args: never; Returns: string }
      postgis_geos_version: { Args: never; Returns: string }
      postgis_lib_build_date: { Args: never; Returns: string }
      postgis_lib_revision: { Args: never; Returns: string }
      postgis_lib_version: { Args: never; Returns: string }
      postgis_libjson_version: { Args: never; Returns: string }
      postgis_liblwgeom_version: { Args: never; Returns: string }
      postgis_libprotobuf_version: { Args: never; Returns: string }
      postgis_libxml_version: { Args: never; Returns: string }
      postgis_proj_version: { Args: never; Returns: string }
      postgis_scripts_build_date: { Args: never; Returns: string }
      postgis_scripts_installed: { Args: never; Returns: string }
      postgis_scripts_released: { Args: never; Returns: string }
      postgis_svn_version: { Args: never; Returns: string }
      postgis_type_name: {
        Args: {
          coord_dimension: number
          geomname: string
          use_new_name?: boolean
        }
        Returns: string
      }
      postgis_version: { Args: never; Returns: string }
      postgis_wagyu_version: { Args: never; Returns: string }
      recompute_validation_accuracy: {
        Args: { p_validation_session_id: string }
        Returns: Json
      }
      record_mobile_mission_download: {
        Args: { p_client_metadata?: Json; p_mission: string }
        Returns: Json
      }
      refresh_media_processing_readiness: {
        Args: { p_media: string; p_notify?: boolean }
        Returns: Json
      }
      register_mobile_media_asset: { Args: { p_payload: Json }; Returns: Json }
      researcher_polygon: { Args: { p_geojson: Json }; Returns: unknown }
      resolve_public_map_share: { Args: { p_token: string }; Returns: Json }
      review_flight: {
        Args: { p_decision: string; p_flight: string; p_notes: string }
        Returns: undefined
      }
      review_flight_approval: {
        Args: {
          p_decision: string
          p_expected_revision: number
          p_flight: string
          p_notes: string
        }
        Returns: Json
      }
      review_mission_approval: {
        Args: {
          p_decision: string
          p_expected_revision: number
          p_mission: string
          p_notes: string
        }
        Returns: Json
      }
      save_researcher_validation_decision: {
        Args: { p_payload: Json }
        Returns: Json
      }
      site_boundary_area_hectares: {
        Args: { p_boundary_id: string }
        Returns: number
      }
      st_3dclosestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3ddistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_3dlongestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmakebox: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmaxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dshortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_addpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_angle:
        | { Args: { line1: unknown; line2: unknown }; Returns: number }
        | {
            Args: { pt1: unknown; pt2: unknown; pt3: unknown; pt4?: unknown }
            Returns: number
          }
      st_area:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_asencodedpolyline: {
        Args: { geom: unknown; nprecision?: number }
        Returns: string
      }
      st_asewkt: { Args: { "": string }; Returns: string }
      st_asgeojson:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: {
              geom_column?: string
              maxdecimaldigits?: number
              pretty_bool?: boolean
              r: Record<string, unknown>
            }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_asgml:
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
            }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
      st_askml:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_aslatlontext: {
        Args: { geom: unknown; tmpl?: string }
        Returns: string
      }
      st_asmarc21: { Args: { format?: string; geom: unknown }; Returns: string }
      st_asmvtgeom: {
        Args: {
          bounds: unknown
          buffer?: number
          clip_geom?: boolean
          extent?: number
          geom: unknown
        }
        Returns: unknown
      }
      st_assvg:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_astext: { Args: { "": string }; Returns: string }
      st_astwkb:
        | {
            Args: {
              geom: unknown
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown[]
              ids: number[]
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
      st_asx3d: {
        Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
        Returns: string
      }
      st_azimuth:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: number }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_boundingdiagonal: {
        Args: { fits?: boolean; geom: unknown }
        Returns: unknown
      }
      st_buffer:
        | {
            Args: { geom: unknown; options?: string; radius: number }
            Returns: unknown
          }
        | {
            Args: { geom: unknown; quadsegs: number; radius: number }
            Returns: unknown
          }
      st_centroid: { Args: { "": string }; Returns: unknown }
      st_clipbybox2d: {
        Args: { box: unknown; geom: unknown }
        Returns: unknown
      }
      st_closestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_collect: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_concavehull: {
        Args: {
          param_allow_holes?: boolean
          param_geom: unknown
          param_pctconvex: number
        }
        Returns: unknown
      }
      st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_coorddim: { Args: { geometry: unknown }; Returns: number }
      st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_crosses: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_curvetoline: {
        Args: { flags?: number; geom: unknown; tol?: number; toltype?: number }
        Returns: unknown
      }
      st_delaunaytriangles: {
        Args: { flags?: number; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_difference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_disjoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_distance:
        | {
            Args: { geog1: unknown; geog2: unknown; use_spheroid?: boolean }
            Returns: number
          }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_distancesphere:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
        | {
            Args: { geom1: unknown; geom2: unknown; radius: number }
            Returns: number
          }
      st_distancespheroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_expand:
        | { Args: { box: unknown; dx: number; dy: number }; Returns: unknown }
        | {
            Args: { box: unknown; dx: number; dy: number; dz?: number }
            Returns: unknown
          }
        | {
            Args: {
              dm?: number
              dx: number
              dy: number
              dz?: number
              geom: unknown
            }
            Returns: unknown
          }
      st_force3d: { Args: { geom: unknown; zvalue?: number }; Returns: unknown }
      st_force3dm: {
        Args: { geom: unknown; mvalue?: number }
        Returns: unknown
      }
      st_force3dz: {
        Args: { geom: unknown; zvalue?: number }
        Returns: unknown
      }
      st_force4d: {
        Args: { geom: unknown; mvalue?: number; zvalue?: number }
        Returns: unknown
      }
      st_generatepoints:
        | { Args: { area: unknown; npoints: number }; Returns: unknown }
        | {
            Args: { area: unknown; npoints: number; seed: number }
            Returns: unknown
          }
      st_geogfromtext: { Args: { "": string }; Returns: unknown }
      st_geographyfromtext: { Args: { "": string }; Returns: unknown }
      st_geohash:
        | { Args: { geog: unknown; maxchars?: number }; Returns: string }
        | { Args: { geom: unknown; maxchars?: number }; Returns: string }
      st_geomcollfromtext: { Args: { "": string }; Returns: unknown }
      st_geometricmedian: {
        Args: {
          fail_if_not_converged?: boolean
          g: unknown
          max_iter?: number
          tolerance?: number
        }
        Returns: unknown
      }
      st_geometryfromtext: { Args: { "": string }; Returns: unknown }
      st_geomfromewkt: { Args: { "": string }; Returns: unknown }
      st_geomfromgeojson:
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": string }; Returns: unknown }
      st_geomfromgml: { Args: { "": string }; Returns: unknown }
      st_geomfromkml: { Args: { "": string }; Returns: unknown }
      st_geomfrommarc21: { Args: { marc21xml: string }; Returns: unknown }
      st_geomfromtext: { Args: { "": string }; Returns: unknown }
      st_gmltosql: { Args: { "": string }; Returns: unknown }
      st_hasarc: { Args: { geometry: unknown }; Returns: boolean }
      st_hausdorffdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_hexagon: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_hexagongrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_interpolatepoint: {
        Args: { line: unknown; point: unknown }
        Returns: number
      }
      st_intersection: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_intersects:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_isvaliddetail: {
        Args: { flags?: number; geom: unknown }
        Returns: Database["public"]["CompositeTypes"]["valid_detail"]
        SetofOptions: {
          from: "*"
          to: "valid_detail"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      st_length:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_letters: { Args: { font?: Json; letters: string }; Returns: unknown }
      st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      st_linefromencodedpolyline: {
        Args: { nprecision?: number; txtin: string }
        Returns: unknown
      }
      st_linefromtext: { Args: { "": string }; Returns: unknown }
      st_linelocatepoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_linetocurve: { Args: { geometry: unknown }; Returns: unknown }
      st_locatealong: {
        Args: { geometry: unknown; leftrightoffset?: number; measure: number }
        Returns: unknown
      }
      st_locatebetween: {
        Args: {
          frommeasure: number
          geometry: unknown
          leftrightoffset?: number
          tomeasure: number
        }
        Returns: unknown
      }
      st_locatebetweenelevations: {
        Args: { fromelevation: number; geometry: unknown; toelevation: number }
        Returns: unknown
      }
      st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makebox2d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makeline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makevalid: {
        Args: { geom: unknown; params: string }
        Returns: unknown
      }
      st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_minimumboundingcircle: {
        Args: { inputgeom: unknown; segs_per_quarter?: number }
        Returns: unknown
      }
      st_mlinefromtext: { Args: { "": string }; Returns: unknown }
      st_mpointfromtext: { Args: { "": string }; Returns: unknown }
      st_mpolyfromtext: { Args: { "": string }; Returns: unknown }
      st_multilinestringfromtext: { Args: { "": string }; Returns: unknown }
      st_multipointfromtext: { Args: { "": string }; Returns: unknown }
      st_multipolygonfromtext: { Args: { "": string }; Returns: unknown }
      st_node: { Args: { g: unknown }; Returns: unknown }
      st_normalize: { Args: { geom: unknown }; Returns: unknown }
      st_offsetcurve: {
        Args: { distance: number; line: unknown; params?: string }
        Returns: unknown
      }
      st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_perimeter: {
        Args: { geog: unknown; use_spheroid?: boolean }
        Returns: number
      }
      st_pointfromtext: { Args: { "": string }; Returns: unknown }
      st_pointm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
        }
        Returns: unknown
      }
      st_pointz: {
        Args: {
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_pointzm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_polyfromtext: { Args: { "": string }; Returns: unknown }
      st_polygonfromtext: { Args: { "": string }; Returns: unknown }
      st_project: {
        Args: { azimuth: number; distance: number; geog: unknown }
        Returns: unknown
      }
      st_quantizecoordinates: {
        Args: {
          g: unknown
          prec_m?: number
          prec_x: number
          prec_y?: number
          prec_z?: number
        }
        Returns: unknown
      }
      st_reduceprecision: {
        Args: { geom: unknown; gridsize: number }
        Returns: unknown
      }
      st_relate: { Args: { geom1: unknown; geom2: unknown }; Returns: string }
      st_removerepeatedpoints: {
        Args: { geom: unknown; tolerance?: number }
        Returns: unknown
      }
      st_segmentize: {
        Args: { geog: unknown; max_segment_length: number }
        Returns: unknown
      }
      st_setsrid:
        | { Args: { geog: unknown; srid: number }; Returns: unknown }
        | { Args: { geom: unknown; srid: number }; Returns: unknown }
      st_sharedpaths: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_shortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_simplifypolygonhull: {
        Args: { geom: unknown; is_outer?: boolean; vertex_fraction: number }
        Returns: unknown
      }
      st_split: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_square: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_squaregrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_srid:
        | { Args: { geog: unknown }; Returns: number }
        | { Args: { geom: unknown }; Returns: number }
      st_subdivide: {
        Args: { geom: unknown; gridsize?: number; maxvertices?: number }
        Returns: unknown[]
      }
      st_swapordinates: {
        Args: { geom: unknown; ords: unknown }
        Returns: unknown
      }
      st_symdifference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_symmetricdifference: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_tileenvelope: {
        Args: {
          bounds?: unknown
          margin?: number
          x: number
          y: number
          zoom: number
        }
        Returns: unknown
      }
      st_touches: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_transform:
        | {
            Args: { from_proj: string; geom: unknown; to_proj: string }
            Returns: unknown
          }
        | {
            Args: { from_proj: string; geom: unknown; to_srid: number }
            Returns: unknown
          }
        | { Args: { geom: unknown; to_proj: string }; Returns: unknown }
      st_triangulatepolygon: { Args: { g1: unknown }; Returns: unknown }
      st_union:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
        | {
            Args: { geom1: unknown; geom2: unknown; gridsize: number }
            Returns: unknown
          }
      st_voronoilines: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_voronoipolygons: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_wkbtosql: { Args: { wkb: string }; Returns: unknown }
      st_wkttosql: { Args: { "": string }; Returns: unknown }
      st_wrapx: {
        Args: { geom: unknown; move: number; wrap: number }
        Returns: unknown
      }
      submit_flight_for_approval: {
        Args: { p_expected_revision: number; p_flight: string }
        Returns: Json
      }
      submit_flight_for_review: {
        Args: { p_flight: string }
        Returns: undefined
      }
      submit_mission_for_approval: {
        Args: { p_expected_revision: number; p_mission: string }
        Returns: Json
      }
      transition_mobile_flight: { Args: { p_payload: Json }; Returns: Json }
      unlockrows: { Args: { "": string }; Returns: number }
      updategeometrysrid: {
        Args: {
          catalogn_name: string
          column_name: string
          new_srid_in: number
          schema_name: string
          table_name: string
        }
        Returns: string
      }
      upsert_confidence_review_flag: {
        Args: { p_payload: Json }
        Returns: Json
      }
      upsert_mobile_flight_checklist: {
        Args: { p_payload: Json }
        Returns: Json
      }
      upsert_mobile_ground_truth_record: {
        Args: { p_payload: Json }
        Returns: Json
      }
      write_workflow_audit: {
        Args: {
          p_action: string
          p_actor?: string
          p_new: Json
          p_old: Json
          p_record: string
          p_table: string
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      geometry_dump: {
        path: number[] | null
        geom: unknown
      }
      valid_detail: {
        valid: boolean | null
        reason: string | null
        location: unknown
      }
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
