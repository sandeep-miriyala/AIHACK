// OCR mode picker: yuktai UI's Autocomplete (was react-select).
import { Autocomplete, TextField } from "@yuktishaalaa/yuktai/ui";
import type { ModeOption } from "../types/types";

type ModeSelectProps = {
  mode: ModeOption;
  onModeChange: (option: ModeOption | null) => void;
  modeOptions: ModeOption[];
  selectProps?: { inputId?: string; instanceId?: string };
};

export function ModeSelectComponent({ mode, onModeChange, modeOptions, selectProps }: ModeSelectProps) {
  const id = selectProps?.inputId || "mode-select";
  return (
    <div className="mode-select-wrapper is-5843fe1">
      <label htmlFor={id} className="is-27e8d1b">
        Select OCR Mode:
      </label>
      <div className="is-a7667d4">
        <Autocomplete
          id={id}
          value={mode}
          options={modeOptions}
          disableClearable
          getOptionLabel={(o: ModeOption) => o?.label ?? ""}
          isOptionEqualToValue={(a: ModeOption, b: ModeOption) => a?.value === b?.value}
          onChange={(_e: unknown, v: ModeOption | null) => onModeChange(v ?? null)}
          renderInput={(params: Record<string, unknown>) => <TextField {...params} size="small" />}
        />
      </div>
    </div>
  );
}
