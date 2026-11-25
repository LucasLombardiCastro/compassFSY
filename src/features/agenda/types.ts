// Agenda event view model passed to the agenda components (calendar/card views,
// plan editor, PDF export). Lives in the agenda feature so those components do
// not import from `app/` (which would break the acyclic import layering).

export interface AgendaEventData {
  id: string;
  title: string;
  start_time: string;
  end_time: string;
  location: string;
  color_code: string;
  is_separated: boolean;
  requires_planning: boolean;
  target_roles: string[];
  plans: {
    consultantIndex: number;
    planningText: string;
    isCompleted: boolean;
  }[];
}
