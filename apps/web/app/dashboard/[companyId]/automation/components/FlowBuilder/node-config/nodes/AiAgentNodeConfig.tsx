"use client";

import AiAgentConfigEditor from "../../AiAgentConfigEditor";

interface AiAgentNodeConfigProps {
  config: Record<string, any>;
  setConfig: (config: any) => void;
  availableCompanyTags?: string[];
  availableCompanyStatuses?: string[];
}

export function AiAgentNodeConfig({
  config,
  setConfig,
  availableCompanyTags = [],
  availableCompanyStatuses = [],
}: AiAgentNodeConfigProps) {
  return (
    <AiAgentConfigEditor
            config={config}
            setConfig={setConfig}
            availableCompanyTags={availableCompanyTags || []}
            availableCompanyStatuses={availableCompanyStatuses || []}
          />
  );
}
