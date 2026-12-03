// OCR language picker: yuktai UI's Autocomplete (was react-select). Type to
// filter the 34+ languages. One language at a time (the page uses isMulti={false}).
import { Autocomplete, TextField } from "@yuktishaalaa/yuktai/ui";

export type LangOption = {
  value: string;
  label: string;
};

type LangSelectComponentProps = {
  lang: LangOption[];
  onLangChange: (val: LangOption | LangOption[] | null) => void;
  allLangs: LangOption[];
  loading: boolean;
  isMulti: boolean;
  selectProps?: { inputId?: string; instanceId?: string };
};

export function LangSelectComponent({ lang, onLangChange, allLangs, loading, selectProps }: LangSelectComponentProps) {
  return (
    <Autocomplete
      id={selectProps?.inputId}
      value={lang[0] ?? null}
      options={allLangs}
      loading={loading}
      getOptionLabel={(o: LangOption) => o?.label ?? ""}
      isOptionEqualToValue={(a: LangOption, b: LangOption) => a?.value === b?.value}
      onChange={(_e: unknown, v: LangOption | null) => onLangChange(v)}
      renderInput={(params: Record<string, unknown>) => <TextField {...params} size="small" placeholder="Type a language" />}
    />
  );
}
