import { label } from "@/components/requests-view";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { priorities, teams, type RequestFilters } from "@/lib/requests";

/** A GET form, so the filters live in the URL and it works without client JS. */
export function RequestsFilter({ filters }: { filters: RequestFilters }) {
  return (
    <form method="get" action="/requests" className="mb-6 flex flex-wrap items-end gap-4">
      <div className="grid gap-2">
        <Label htmlFor="filter-team">Team</Label>
        <NativeSelect id="filter-team" name="team" defaultValue={filters.team ?? ""}>
          <NativeSelectOption value="">All teams</NativeSelectOption>
          {teams.map((team) => (
            <NativeSelectOption key={team} value={team}>
              {label(team)}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="filter-priority">Priority</Label>
        <NativeSelect id="filter-priority" name="priority" defaultValue={filters.priority ?? ""}>
          <NativeSelectOption value="">All priorities</NativeSelectOption>
          {priorities.map((priority) => (
            <NativeSelectOption key={priority} value={priority}>
              {label(priority)}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      <Button type="submit" variant="outline">
        Apply
      </Button>
    </form>
  );
}
