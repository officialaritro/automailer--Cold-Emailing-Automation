import { useState, useCallback } from "react";
import { campaigns, contacts as contactsApi } from "../services/api";
import type { Contact } from "../types/Contact";

interface UseCampaignFlowState {
  campaignId: string | null;
  step: "create" | "upload" | "review" | "template" | "preview" | "settings" | "launch";
  contacts: Contact[];
  subjectTemplate: string;
  bodyTemplate: string;
  provider: "GMAIL" | "OUTLOOK";
  delaySeconds: number;
  isLoading: boolean;
  error: string | null;
}

export function useCampaignFlow() {
  const [state, setState] = useState<UseCampaignFlowState>({
    campaignId: null,
    step: "create",
    contacts: [],
    subjectTemplate: "",
    bodyTemplate: "",
    provider: "GMAIL",
    delaySeconds: 5,
    isLoading: false,
    error: null,
  });

  const createCampaign = useCallback(async (name: string) => {
    setState((s) => ({ ...s, isLoading: true, error: null }));
    try {
      const { campaign } = await campaigns.create({
        name,
        provider: state.provider,
        delaySeconds: state.delaySeconds,
        subjectTemplate: state.subjectTemplate || "Hello from {company}",
        bodyTemplate: state.bodyTemplate || "Hi {name},\n\nBest regards.",
      });
      setState((s) => ({ ...s, campaignId: campaign.id, step: "upload", isLoading: false }));
      return campaign.id;
    } catch (err) {
      setState((s) => ({ ...s, isLoading: false, error: err instanceof Error ? err.message : "Failed to create campaign" }));
      return null;
    }
  }, [state.provider, state.delaySeconds, state.subjectTemplate, state.bodyTemplate]);

  const uploadContacts = useCallback(async (uploadedContacts: Contact[]) => {
    if (!state.campaignId) return;
    setState((s) => ({ ...s, isLoading: true, error: null }));
    try {
      await contactsApi.upload(state.campaignId, {
        contacts: uploadedContacts.map(({ name, email, title, company }) => ({ name, email, title, company })),
      });
      setState((s) => ({ ...s, contacts: uploadedContacts, step: "review", isLoading: false }));
    } catch (err) {
      setState((s) => ({ ...s, isLoading: false, error: err instanceof Error ? err.message : "Failed to upload contacts" }));
    }
  }, [state.campaignId]);

  const updateTemplate = useCallback((subject: string, body: string) => {
    setState((s) => ({ ...s, subjectTemplate: subject, bodyTemplate: body }));
  }, []);

  const updateSettings = useCallback((provider: "GMAIL" | "OUTLOOK", delaySeconds: number) => {
    setState((s) => ({ ...s, provider, delaySeconds }));
  }, []);

  const launchCampaign = useCallback(async () => {
    if (!state.campaignId) return;
    setState((s) => ({ ...s, isLoading: true, error: null }));
    try {
      await campaigns.launch(state.campaignId);
      setState((s) => ({ ...s, step: "launch", isLoading: false }));
    } catch (err) {
      setState((s) => ({ ...s, isLoading: false, error: err instanceof Error ? err.message : "Failed to launch campaign" }));
    }
  }, [state.campaignId]);

  const reset = useCallback(() => {
    setState({
      campaignId: null,
      step: "create",
      contacts: [],
      subjectTemplate: "",
      bodyTemplate: "",
      provider: "GMAIL",
      delaySeconds: 5,
      isLoading: false,
      error: null,
    });
  }, []);

  return {
    state,
    createCampaign,
    uploadContacts,
    updateTemplate,
    updateSettings,
    launchCampaign,
    reset,
  };
}
