import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

export const requestFormFields = ["title", "details", "team", "priority"] as const;
export type RequestFormField = (typeof requestFormFields)[number];

/** What the form shows: the values to put in the fields and one error per invalid field. */
export type RequestFormState = {
  values: Record<RequestFormField, string>;
  errors: Partial<Record<RequestFormField, string>>;
};

type RequestFormFieldsProps = {
  state: RequestFormState;
  // The options come in as props so this file, which also runs in the browser,
  // does not import the request store.
  teams: readonly string[];
  priorities: readonly string[];
};

function optionLabel(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1).replaceAll("_", " ");
}

function FieldError({ field, state }: { field: RequestFormField; state: RequestFormState }) {
  const message = state.errors[field];
  if (!message) return null;

  return (
    <p id={`${field}-error`} className="text-sm text-destructive">
      {message}
    </p>
  );
}

/** The id of the field's error message, for aria-describedby, when it has one. */
function errorId(field: RequestFormField, state: RequestFormState) {
  return state.errors[field] ? `${field}-error` : undefined;
}

export function RequestFormFields({ state, teams, priorities }: RequestFormFieldsProps) {
  const { values, errors } = state;

  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          defaultValue={values.title}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errorId("title", state)}
        />
        <FieldError field="title" state={state} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="details">Details</Label>
        <Textarea
          id="details"
          name="details"
          rows={5}
          defaultValue={values.details}
          aria-invalid={Boolean(errors.details)}
          aria-describedby={errorId("details", state)}
        />
        <FieldError field="details" state={state} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="team">Team</Label>
        {/* The key remounts the select, so it shows the submitted value after a failed submit. */}
        <NativeSelect
          key={values.team}
          id="team"
          name="team"
          className="w-full"
          defaultValue={values.team}
          aria-invalid={Boolean(errors.team)}
          aria-describedby={errorId("team", state)}
        >
          <NativeSelectOption value="">Select a team</NativeSelectOption>
          {teams.map((team) => (
            <NativeSelectOption key={team} value={team}>
              {optionLabel(team)}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <FieldError field="team" state={state} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="priority">Priority</Label>
        <NativeSelect
          key={values.priority}
          id="priority"
          name="priority"
          className="w-full"
          defaultValue={values.priority}
          aria-invalid={Boolean(errors.priority)}
          aria-describedby={errorId("priority", state)}
        >
          {priorities.map((priority) => (
            <NativeSelectOption key={priority} value={priority}>
              {optionLabel(priority)}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <FieldError field="priority" state={state} />
      </div>
    </div>
  );
}
