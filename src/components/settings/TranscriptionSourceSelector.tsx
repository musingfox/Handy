import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TranscriptionSource } from "@/bindings";
import { useSettings } from "@/hooks/useSettings";
import { Dropdown, type DropdownOption } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { SettingContainer } from "@/components/ui/SettingContainer";

interface TranscriptionSourceSelectorProps {
  descriptionMode?: "tooltip" | "inline";
  grouped?: boolean;
}

export const TranscriptionSourceSelector: React.FC<
  TranscriptionSourceSelectorProps
> = ({ descriptionMode = "tooltip", grouped = false }) => {
  const { t } = useTranslation();
  const { getSetting, updateSetting, isUpdating } = useSettings();
  const source = getSetting("transcription_source") ?? "local";
  const remoteUrl = getSetting("remote_base_url") ?? "http://127.0.0.1:8080";

  // The backend validates the URL as a whole, so persisting per keystroke would
  // reject every partial value on the way in. Edit a draft and commit it on
  // blur; the effect re-syncs whenever the persisted value changes — a rejected
  // update rolling back, or the backend normalizing what was saved.
  const [urlDraft, setUrlDraft] = useState(remoteUrl);
  useEffect(() => {
    setUrlDraft(remoteUrl);
  }, [remoteUrl]);

  const options = useMemo<DropdownOption[]>(
    () => [
      { value: "local", label: t("settings.advanced.source.options.local") },
      { value: "remote", label: t("settings.advanced.source.options.remote") },
    ],
    [t],
  );

  return (
    <>
      <SettingContainer
        title={t("settings.advanced.source.title")}
        description={t("settings.advanced.source.description")}
        descriptionMode={descriptionMode}
        grouped={grouped}
        layout="horizontal"
      >
        <Dropdown
          options={options}
          selectedValue={source}
          onSelect={(value) =>
            updateSetting("transcription_source", value as TranscriptionSource)
          }
          disabled={isUpdating("transcription_source")}
        />
      </SettingContainer>

      {source === "remote" && (
        <SettingContainer
          title={t("settings.advanced.source.remoteUrl.title")}
          description={t("settings.advanced.source.remoteUrl.description")}
          descriptionMode={descriptionMode}
          grouped={grouped}
          layout="horizontal"
        >
          <Input
            type="url"
            value={urlDraft}
            onChange={(event) => setUrlDraft(event.target.value)}
            onBlur={() => {
              if (urlDraft !== remoteUrl) {
                updateSetting("remote_base_url", urlDraft);
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.currentTarget.blur();
              }
            }}
            variant="compact"
            disabled={isUpdating("remote_base_url")}
            className="min-w-64"
          />
        </SettingContainer>
      )}
    </>
  );
};
